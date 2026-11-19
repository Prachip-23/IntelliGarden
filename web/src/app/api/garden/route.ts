import { NextRequest } from 'next/server';
import { Plant, UserGarden, Reminder, isId } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireUser } from '@/lib/auth';

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  const user = await requireUser();
  const items = await UserGarden.find({ user: user._id }).populate('plant').sort({ createdAt: -1 }).lean();
  return json({ items });
});

export const POST = handler(async (req: NextRequest) => {
  const user = await requireUser();
  const b = await readJson(req);
  if (!isId(b.plantId)) throw new ApiError(400, 'Choose a plant to add.');
  const plant: any = await Plant.findById(b.plantId);
  if (!plant) throw new ApiError(404, 'We could not find that plant.');

  const planted = b.plantedDate ? new Date(b.plantedDate) : new Date();
  if (Number.isNaN(planted.getTime())) throw new ApiError(400, 'The planted date is not valid.');

  const label = str(b.nickname, 60) || plant.name;
  const item = await UserGarden.create({ user: user._id, plant: plant._id, nickname: label, plantedDate: planted, notes: str(b.notes, 1000) });

  // Starter reminders based on the plant's care schedule.
  const now = new Date();
  const reminders: any[] = [];
  if (plant.wateringIntervalDays > 0) {
    reminders.push({ user: user._id, garden: item._id, type: 'watering', title: `Water ${label}`, dueDate: addDays(now, plant.wateringIntervalDays), repeatEveryDays: plant.wateringIntervalDays });
  }
  if (plant.fertilizerIntervalDays > 0) {
    reminders.push({ user: user._id, garden: item._id, type: 'fertilizer', title: `Feed ${label}`, dueDate: addDays(now, plant.fertilizerIntervalDays), repeatEveryDays: plant.fertilizerIntervalDays });
  }
  if (reminders.length) await Reminder.insertMany(reminders);

  const populated = await UserGarden.findById(item._id).populate('plant').lean();
  return json({ item: populated }, 201);
});
