import { promises as fs } from 'fs';
import path from 'path';
import { Diagnosis, isId } from '@/lib/models';
import { ApiError, handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const d: any = await Diagnosis.findOne({ _id: params.id, user: user._id });
  if (!d) throw new ApiError(404, 'We could not find that diagnosis.');
  if (d.imagePath) await fs.unlink(path.join(process.cwd(), 'storage', 'diagnoses', path.basename(d.imagePath))).catch(() => {});
  await d.deleteOne();
  return json({ ok: true });
});
