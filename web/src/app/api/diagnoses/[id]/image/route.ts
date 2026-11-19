import { promises as fs } from 'fs';
import path from 'path';
import { Diagnosis, isId } from '@/lib/models';
import { ApiError, handler } from '@/lib/http';
import { requireUser } from '@/lib/auth';

const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export const dynamic = 'force-dynamic';
export const GET = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const d: any = await Diagnosis.findById(params.id).lean();
  if (!d || !d.imagePath || (String(d.user) !== String(user._id) && user.role !== 'admin')) throw new ApiError(404, 'Image not found.');
  const file = path.join(process.cwd(), 'storage', 'diagnoses', path.basename(d.imagePath));
  let buf: Buffer;
  try {
    buf = await fs.readFile(file);
  } catch {
    throw new ApiError(404, 'Image not found.');
  }
  return new Response(new Uint8Array(buf), {
    headers: { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'private, max-age=3600' },
  });
});
