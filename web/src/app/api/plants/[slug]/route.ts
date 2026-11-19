import { connectDB } from '@/lib/db';
import { Plant } from '@/lib/models';
import { ApiError, handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async (_req: Request, { params }: { params: { slug: string } }) => {
  await requireUser();
  await connectDB();
  const plant = await Plant.findOne({ slug: params.slug }).lean();
  if (!plant) throw new ApiError(404, 'We could not find that plant.');
  return json({ plant });
});
