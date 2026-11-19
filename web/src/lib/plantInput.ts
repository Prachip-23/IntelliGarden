import { ApiError, str } from './http';

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function plantFromBody(b: any) {
  const name = str(b.name, 80);
  if (!name) throw new ApiError(400, 'Enter the plant name.');
  const c = b.care || {};
  const list = (v: unknown) => (Array.isArray(v) ? v : typeof v === 'string' ? v.split('\n') : []).map((x) => str(x, 200)).filter(Boolean);
  const diseases = (Array.isArray(b.diseases) ? b.diseases : [])
    .map((d: any) => ({ name: str(d?.name, 120), symptoms: str(d?.symptoms, 1000), treatment: str(d?.treatment, 1500) }))
    .filter((d: any) => d.name);
  const num = (v: unknown) => Math.max(0, Math.min(365, Math.floor(Number(v) || 0)));
  return {
    name,
    scientificName: str(b.scientificName, 120),
    category: str(b.category, 60) || 'Other',
    description: str(b.description, 1500),
    mlPlant: str(b.mlPlant, 60).toLowerCase(),
    care: {
      watering: str(c.watering, 600), sunlight: str(c.sunlight, 600), soil: str(c.soil, 600), temperature: str(c.temperature, 300),
      humidity: str(c.humidity, 300), fertilizer: str(c.fertilizer, 600), growthStages: list(c.growthStages), seasonalCare: str(c.seasonalCare, 800),
    },
    wateringIntervalDays: num(b.wateringIntervalDays),
    fertilizerIntervalDays: num(b.fertilizerIntervalDays),
    diseases,
  };
}
