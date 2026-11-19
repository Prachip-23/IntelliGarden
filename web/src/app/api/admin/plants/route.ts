import { NextRequest } from 'next/server';
import { Plant } from '@/lib/models';
import { handler, json, readJson } from '@/lib/http';
import { plantFromBody, slugify } from '@/lib/plantInput';
import { requireAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const POST = handler(async (req: NextRequest) => {
  await requireAdmin();
  const data = plantFromBody(await readJson(req));
  let slug = slugify(data.name);
  if (await Plant.exists({ slug })) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const plant = await Plant.create({ ...data, slug });
  return json({ plant }, 201);
});
