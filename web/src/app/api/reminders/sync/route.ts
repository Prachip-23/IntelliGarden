import { Reminder, UserGarden } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

export const dynamic = 'force-dynamic';

export const POST = handler(async () => {
  const user = await requireUser();

  const gardens: any[] = await UserGarden.find({ user: user._id })
    .populate('plant')
    .lean();

  let created = 0;

  for (const garden of gardens) {
    const plant: any = garden.plant;
    if (!plant) continue;

    const label = garden.nickname || plant.name || 'Plant';

    const existing = await Reminder.find({
      user: user._id,
      garden: garden._id,
    })
      .select('type status')
      .lean();

    const hasWateringReminder = existing.some(
      (reminder: any) => reminder.type === 'watering'
    );

    const hasFertilizerReminder = existing.some(
      (reminder: any) => reminder.type === 'fertilizer'
    );

    const reminders: any[] = [];
    const now = new Date();

    if (
      !hasWateringReminder &&
      Number(plant.wateringIntervalDays) > 0
    ) {
      const interval = Number(plant.wateringIntervalDays);

      reminders.push({
        user: user._id,
        garden: garden._id,
        type: 'watering',
        title: `Water ${label}`,
        dueDate: addDays(now, interval),
        repeatEveryDays: interval,
      });
    }

    if (
      !hasFertilizerReminder &&
      Number(plant.fertilizerIntervalDays) > 0
    ) {
      const interval = Number(plant.fertilizerIntervalDays);

      reminders.push({
        user: user._id,
        garden: garden._id,
        type: 'fertilizer',
        title: `Feed ${label}`,
        dueDate: addDays(now, interval),
        repeatEveryDays: interval,
      });
    }

    if (reminders.length > 0) {
      await Reminder.insertMany(reminders);
      created += reminders.length;
    }
  }

  return json({
    ok: true,
    created,
    plantsChecked: gardens.length,
    message: created
      ? `Created ${created} missing reminder(s).`
      : 'All plants already have their starter reminders.',
  });
});