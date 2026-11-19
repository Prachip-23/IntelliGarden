import { NextRequest } from 'next/server';
import { Plant, UserGarden, isId } from '@/lib/models';
import { ApiError, handler, json, readJson } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';
import { plantFromBody } from '@/lib/plantInput';

export const dynamic = 'force-dynamic';
export const PUT = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  await requireAdmin();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const data = plantFromBody(await readJson(req));
  const plant = await Plant.findByIdAndUpdate(params.id, data, { new: true }).lean();
  if (!plant) throw new ApiError(404, 'We could not find that plant.');
  return json({ plant });
});

export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  await requireAdmin();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const inUse = await UserGarden.countDocuments({ plant: params.id });
  if (inUse > 0) throw new ApiError(409, `${inUse} garden${inUse === 1 ? '' : 's'} still use this plant, so it can't be deleted.`);
  const r = await Plant.findByIdAndDelete(params.id);
  if (!r) throw new ApiError(404, 'We could not find that plant.');
  return json({ ok: true });
});
