import { Diagnosis, KnowledgeEntry, Plant, Reminder, User, UserGarden } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  await requireAdmin();
  const week = new Date(Date.now() - 7 * 86400000);
  const [users, newUsers, plants, knowledge, gardens, diagnoses, byStatus, topDiseases, remindersByStatus, byCategory] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: week } }),
    Plant.countDocuments(),
    KnowledgeEntry.countDocuments(),
    UserGarden.countDocuments(),
    Diagnosis.countDocuments(),
    Diagnosis.aggregate([{ $group: { _id: '$healthStatus', count: { $sum: 1 } } }]),
    Diagnosis.aggregate([
      { $match: { healthStatus: 'diseased' } },
      { $group: { _id: { plant: '$plantPrediction', disease: '$diseasePrediction' }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Reminder.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Plant.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
  ]);
  return json({
    totals: { users, newUsers, plants, knowledge, gardens, diagnoses },
    diagnosesByStatus: byStatus.map((r: any) => ({ status: r._id, count: r.count })),
    topDiseases: topDiseases.map((r: any) => ({ plant: r._id.plant, disease: r._id.disease, count: r.count })),
    remindersByStatus: remindersByStatus.map((r: any) => ({ status: r._id, count: r.count })),
    plantsByCategory: byCategory.map((r: any) => ({ category: r._id, count: r.count })),
  });
});
