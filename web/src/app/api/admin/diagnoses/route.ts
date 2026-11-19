import { Diagnosis } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  await requireAdmin();
  const items = await Diagnosis.find().sort({ createdAt: -1 }).limit(100).populate({ path: 'user', select: 'name email' }).lean();
  return json({ items });
});
