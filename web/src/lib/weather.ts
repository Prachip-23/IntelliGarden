import { setDefaultResultOrder } from 'node:dns';

setDefaultResultOrder('ipv4first');

export type Weather = {
  temperature: number;
  humidity: number;
  rainfallMm: number; // currently falling
  rainTodayMm: number;
  rainChanceToday: number | null;
  maxToday: number | null;
  minToday: number | null;
  windKph: number;
  condition: string;
  fetchedAt: string;
};

export type GeoResult = { city: string; region?: string; country?: string; latitude: number; longitude: number };

const CODES: Record<number, string> = {
  0: 'Clear sky', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog',
  51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 80: 'Rain showers', 81: 'Rain showers', 82: 'Violent showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Thunderstorm with hail',
};

const cache = new Map<string, { at: number; data: Weather }>();
const TTL = 10 * 60 * 1000;

export async function geocodeCity(city: string): Promise<GeoResult | null> {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const j = await res.json();
    const r = j?.results?.[0];
    if (!r) return null;
    return { city: r.name, region: r.admin1, country: r.country, latitude: r.latitude, longitude: r.longitude };
  } catch {
    return null;
  }
}

// Returns null when the weather service is unavailable so callers can carry on without it.
export async function getWeather(lat: number, lon: number): Promise<Weather | null> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data;
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m` +
      `&daily=precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto&forecast_days=2`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const j = await res.json();
    const c = j.current;
    const d = j.daily;
    const data: Weather = {
      temperature: Math.round(c.temperature_2m * 10) / 10,
      humidity: Math.round(c.relative_humidity_2m),
      rainfallMm: c.precipitation ?? 0,
      rainTodayMm: d?.precipitation_sum?.[0] ?? 0,
      rainChanceToday: d?.precipitation_probability_max?.[0] ?? null,
      maxToday: d?.temperature_2m_max?.[0] ?? null,
      minToday: d?.temperature_2m_min?.[0] ?? null,
      windKph: Math.round(c.wind_speed_10m ?? 0),
      condition: CODES[c.weather_code] ?? 'Unknown',
      fetchedAt: new Date().toISOString(),
    };
    cache.set(key, { at: Date.now(), data });
    return data;
  } catch {
    return null;
  }
}

export function rainExpected(w: Weather | null) {
  return !!w && (w.rainTodayMm >= 3 || w.rainfallMm >= 1);
}

// Plain-language care tips derived from current conditions.
export function weatherAdvice(w: Weather | null): string[] {
  if (!w) return [];
  const tips: string[] = [];
  if (rainExpected(w)) tips.push(`Rain is expected today (about ${Math.round(w.rainTodayMm)} mm). Check the soil before watering outdoor plants.`);
  const hot = Math.max(w.temperature, w.maxToday ?? -99);
  if (hot >= 35) tips.push('It is very hot. Water early in the morning or in the evening and give sensitive plants some shade.');
  const cold = Math.min(w.temperature, w.minToday ?? 99);
  if (cold <= 5) tips.push('Cold night ahead. Cover or bring in frost-tender plants.');
  if (w.humidity >= 80) tips.push('Humidity is high, which favours fungal disease. Avoid wetting leaves and keep air moving around plants.');
  if (w.humidity <= 30) tips.push('The air is very dry. Mulch the soil and check pots more often.');
  if (w.windKph >= 40) tips.push('Strong wind today. Stake tall plants and move light pots to a sheltered spot.');
  return tips;
}
