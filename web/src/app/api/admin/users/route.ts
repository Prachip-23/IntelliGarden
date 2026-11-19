import { User, UserGarden, Diagnosis } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  await requireAdmin();
  const [users, gardens, diagnoses] = await Promise.all([
    User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(500).lean(),
    UserGarden.aggregate([{ $group: { _id: '$user', n: { $sum: 1 } } }]),
    Diagnosis.aggregate([{ $group: { _id: '$user', n: { $sum: 1 } } }]),
  ]);
  const g = new Map(gardens.map((r: any) => [String(r._id), r.n]));
  const d = new Map(diagnoses.map((r: any) => [String(r._id), r.n]));
  return json({ users: (users as any[]).map((u) => ({ ...u, plants: g.get(String(u._id)) || 0, diagnoses: d.get(String(u._id)) || 0 })) });
});
