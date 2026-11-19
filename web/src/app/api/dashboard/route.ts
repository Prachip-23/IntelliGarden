
import { Diagnosis, Reminder, UserGarden } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { getWeather, weatherAdvice } from '@/lib/weather';

export const dynamic = 'force-dynamic';

export const GET = handler(async () => {
  const user = await requireUser();
  const weekAhead = new Date(Date.now() + 7 * 86400000);

  const [garden, reminders, recent, pendingCount, diagnosisCount] =
    await Promise.all([
      UserGarden.find({ user: user._id })
        .populate('plant', 'name slug scientificName imageUrl')
        .sort({ updatedAt: -1 })
        .lean(),

      Reminder.find({
        user: user._id,
        status: 'pending',
        dueDate: { $lte: weekAhead },
      })
        .sort({ dueDate: 1 })
        .limit(8)
        .populate({ path: 'garden', select: 'nickname' })
        .lean(),

      Diagnosis.find({ user: user._id })
        .sort({ createdAt: -1 })
        .limit(4)
        .populate({ path: 'garden', select: 'nickname' })
        .lean(),

      Reminder.countDocuments({
        user: user._id,
        status: 'pending',
      }),

      Diagnosis.countDocuments({ user: user._id }),
    ]);

  const health: Record<string, number> = {
    healthy: 0,
    needs_attention: 0,
    diseased: 0,
    unknown: 0,
  };

  for (const plant of garden as any[]) {
    const status = plant.healthStatus || 'unknown';
    health[status] = (health[status] || 0) + 1;
  }

  const weather =
    user.location?.latitude != null &&
    user.location?.longitude != null
      ? await getWeather(
          user.location.latitude,
          user.location.longitude
        )
      : null;

  const startToday = new Date().setHours(0, 0, 0, 0);

  return json({
    user: {
      name: user.name,
      location: user.location,
    },
    plants: garden,
    weather,
    advice: weatherAdvice(weather),
    totals: {
      plants: garden.length,
      pendingReminders: pendingCount,
      diagnoses: diagnosisCount,
    },
    health,
    attention: (garden as any[])
      .filter(
        (g) =>
          g.healthStatus === 'diseased' ||
          g.healthStatus === 'needs_attention'
      )
      .slice(0, 6),
    reminders: (reminders as any[]).map((r) => ({
      ...r,
      overdue: new Date(r.dueDate).getTime() < startToday,
    })),
    recentDiagnoses: recent,
  });
});

