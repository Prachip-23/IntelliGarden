import { NextRequest } from 'next/server';
import { UserGarden, Reminder, Diagnosis, isId } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireUser } from '@/lib/auth';

async function owned(userId: any, id: string) {
  if (!isId(id)) throw new ApiError(400, 'Invalid id.');
  const item = await UserGarden.findOne({ _id: id, user: userId });
  if (!item) throw new ApiError(404, 'We could not find that plant in your garden.');
  return item;
}

export const dynamic = 'force-dynamic';
export const PUT = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const item = await owned(user._id, params.id);
  const b = await readJson(req);
  if (typeof b.nickname === 'string' && b.nickname.trim()) item.nickname = str(b.nickname, 60);
  if (typeof b.notes === 'string') item.notes = str(b.notes, 1000);
  if (b.plantedDate) {
    const d = new Date(b.plantedDate);
    if (Number.isNaN(d.getTime())) throw new ApiError(400, 'The planted date is not valid.');
    item.plantedDate = d;
  }
  if (['healthy', 'needs_attention', 'diseased', 'unknown'].includes(b.healthStatus)) item.healthStatus = b.healthStatus;
  await item.save();
  return json({ item: await UserGarden.findById(item._id).populate('plant').lean() });
});

export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  const user = await requireUser();
  const item = await owned(user._id, params.id);
  await Promise.all([Reminder.deleteMany({ garden: item._id }), Diagnosis.updateMany({ garden: item._id }, { $unset: { garden: '' } })]);
  await item.deleteOne();
  return json({ ok: true });
});
