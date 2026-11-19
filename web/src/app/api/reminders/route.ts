import { NextRequest } from 'next/server';
import { Reminder, UserGarden, isId } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { getWeather, rainExpected } from '@/lib/weather';

const endOfToday = () => {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
};

export const dynamic = 'force-dynamic';
export const GET = handler(async (req: NextRequest) => {
  const user = await requireUser();
  const status = req.nextUrl.searchParams.get('status') || 'pending';
  const filter: Record<string, any> = { user: user._id };
  if (['pending', 'done', 'skipped'].includes(status)) filter.status = status;

  const rows: any[] = await Reminder.find(filter)
    .sort(status === 'pending' ? { dueDate: 1 } : { updatedAt: -1 })
    .limit(100)
    .populate({ path: 'garden', select: 'nickname plant', populate: { path: 'plant', select: 'name' } })
    .lean();

  const today = endOfToday();
  const needsWeather = status === 'pending' && rows.some((r) => r.type === 'watering' && new Date(r.dueDate) <= today);
  const weather = needsWeather && user.location?.latitude != null ? await getWeather(user.location.latitude, user.location.longitude) : null;
  const rain = rainExpected(weather);

  const items = rows.map((r) => {
    const due = new Date(r.dueDate);
    const overdue = r.status === 'pending' && due.getTime() < new Date().setHours(0, 0, 0, 0);
    const weatherNote =
      r.status === 'pending' && r.type === 'watering' && due <= today && rain
        ? `Rain is expected today (about ${Math.round(weather!.rainTodayMm)} mm). Check the soil first; you may be able to skip this one.`
        : undefined;
    return { ...r, overdue, weatherNote };
  });
  return json({ items });
});

export const POST = handler(async (req: NextRequest) => {
  const user = await requireUser();
  const b = await readJson(req);
  if (!isId(b.gardenId)) throw new ApiError(400, 'Choose which plant this reminder is for.');
  const garden = await UserGarden.findOne({ _id: b.gardenId, user: user._id });
  if (!garden) throw new ApiError(404, 'We could not find that plant in your garden.');
  const due = new Date(b.dueDate);
  if (!b.dueDate || Number.isNaN(due.getTime())) throw new ApiError(400, 'Choose a due date.');
  const type = ['watering', 'fertilizer', 'pruning', 'other'].includes(b.type) ? b.type : 'other';
  const title = str(b.title, 120) || `${type[0].toUpperCase()}${type.slice(1)} ${garden.nickname || ''}`.trim();
  const repeat = Math.max(0, Math.min(365, Math.floor(Number(b.repeatEveryDays) || 0)));
  const item = await Reminder.create({ user: user._id, garden: garden._id, type, title, dueDate: due, repeatEveryDays: repeat, notes: str(b.notes, 500) });
  return json({ item }, 201);
});
