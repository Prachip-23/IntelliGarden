import { NextRequest } from 'next/server';
import { connectDB } from '@/lib/db';
import { Plant } from '@/lib/models';
import { handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const dynamic = 'force-dynamic';
export const GET = handler(async (req: NextRequest) => {
  await requireUser();
  await connectDB();
  const q = (req.nextUrl.searchParams.get('q') || '').trim().slice(0, 60);
  const category = (req.nextUrl.searchParams.get('category') || '').trim();
  const filter: Record<string, any> = {};
  if (q) filter.$or = [{ name: new RegExp(esc(q), 'i') }, { scientificName: new RegExp(esc(q), 'i') }, { category: new RegExp(esc(q), 'i') }];
  if (category) filter.category = category;
  const plants = await Plant.find(filter).sort({ name: 1 }).lean();
  const categories = await Plant.distinct('category');
  return json({ plants, categories: categories.sort() });
});
