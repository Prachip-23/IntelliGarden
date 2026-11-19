import { handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { getWeather, weatherAdvice } from '@/lib/weather';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  const user = await requireUser();
  const loc = user.location;
  const weather = loc?.latitude != null ? await getWeather(loc.latitude, loc.longitude) : null;
  return json({ location: loc, weather, advice: weatherAdvice(weather) });
});
