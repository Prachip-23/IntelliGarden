import { NextRequest } from 'next/server';
import { KnowledgeEntry } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const GET = handler(async () => {
  await requireAdmin();
  return json({ entries: await KnowledgeEntry.find().sort({ updatedAt: -1 }).lean() });
});

export const POST = handler(async (req: NextRequest) => {
  await requireAdmin();
  const b = await readJson(req);
  const title = str(b.title, 120);
  const content = str(b.content, 4000);
  if (!title || !content) throw new ApiError(400, 'Enter a title and the content.');
  const tags = (typeof b.tags === 'string' ? b.tags.split(',') : Array.isArray(b.tags) ? b.tags : []).map((t: unknown) => str(t, 40).toLowerCase()).filter(Boolean);
  return json({ entry: await KnowledgeEntry.create({ title, content, tags }) }, 201);
});
