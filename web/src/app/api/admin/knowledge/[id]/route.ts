import { NextRequest } from 'next/server';
import { KnowledgeEntry, isId } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const PUT = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  await requireAdmin();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const b = await readJson(req);
  const title = str(b.title, 120);
  const content = str(b.content, 4000);
  if (!title || !content) throw new ApiError(400, 'Enter a title and the content.');
  const tags = (typeof b.tags === 'string' ? b.tags.split(',') : Array.isArray(b.tags) ? b.tags : []).map((t: unknown) => str(t, 40).toLowerCase()).filter(Boolean);
  const entry = await KnowledgeEntry.findByIdAndUpdate(params.id, { title, content, tags }, { new: true }).lean();
  if (!entry) throw new ApiError(404, 'We could not find that entry.');
  return json({ entry });
});

export const DELETE = handler(async (_req: Request, { params }: { params: { id: string } }) => {
  await requireAdmin();
  if (!isId(params.id)) throw new ApiError(400, 'Invalid id.');
  const r = await KnowledgeEntry.findByIdAndDelete(params.id);
  if (!r) throw new ApiError(404, 'We could not find that entry.');
  return json({ ok: true });
});
