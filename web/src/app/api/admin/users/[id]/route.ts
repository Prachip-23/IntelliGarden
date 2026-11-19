import { NextRequest } from 'next/server';
import { AssistantChat, Diagnosis, Reminder, User, UserGarden, isId } from '@/lib/models';
import { ApiError, handler, json, readJson } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const PATCH = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const admin = await requireAdmin();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const b = await readJson(req);
  if (!['user', 'admin'].includes(b.role)) throw new ApiError(400, 'Role must be user or admin.');
  if (String(admin._id) === params.id && b.role !== 'admin') throw new ApiError(400, "You can't remove your own admin access.");
  const u = await User.findByIdAndUpdate(params.id, { role: b.role }, { new: true }).select('-passwordHash').lean();
  if (!u) throw new ApiError(404, 'We could not find that user.');
  return json({ user: u });
});

export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const admin = await requireAdmin();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  if (String(admin._id) === params.id) throw new ApiError(400, "You can't delete your own account here.");
  const u = await User.findById(params.id);
  if (!u) throw new ApiError(404, 'We could not find that user.');
  await Promise.all([
    UserGarden.deleteMany({ user: u._id }),
    Reminder.deleteMany({ user: u._id }),
    Diagnosis.deleteMany({ user: u._id }),
    AssistantChat.deleteMany({ user: u._id }),
  ]);
  await u.deleteOne();
  return json({ ok: true });
});
