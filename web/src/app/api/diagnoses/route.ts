import { Diagnosis } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  const user = await requireUser();
  const items = await Diagnosis.find({ user: user._id }).sort({ createdAt: -1 }).limit(50).populate({ path: 'garden', select: 'nickname' }).lean();
  return json({ items });
});
