import { Plant, KnowledgeEntry } from './models';

const STOP = new Set(['the', 'and', 'for', 'are', 'with', 'what', 'how', 'why', 'when', 'can', 'should', 'does', 'this', 'that', 'have', 'has', 'was', 'you', 'your', 'from', 'about', 'into', 'out', 'any', 'not', 'but', 'its', 'too', 'much', 'many', 'get', 'got', 'did', 'will', 'plant', 'plants']);

export const tokens = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => t.length > 2 && !STOP.has(t));

export function plantSummary(p: any): string {
  const c = p.care || {};
  const parts = [
    `${p.name}${p.scientificName ? ` (${p.scientificName})` : ''}`,
    c.watering && `Watering: ${c.watering}`,
    c.sunlight && `Sunlight: ${c.sunlight}`,
    c.soil && `Soil: ${c.soil}`,
    c.temperature && `Temperature: ${c.temperature}`,
    c.humidity && `Humidity: ${c.humidity}`,
    c.fertilizer && `Fertilizer: ${c.fertilizer}`,
    c.seasonalCare && `Seasonal care: ${c.seasonalCare}`,
  ].filter(Boolean);
  return parts.join('. ');
}

export type KbHit = { title: string; text: string; kind: 'plant' | 'knowledge'; score: number };

// Keyword retrieval over the plant library and admin-managed knowledge entries.
export async function retrieve(query: string, limit = 4, boostNames: string[] = []): Promise<KbHit[]> {
  const q = new Set(tokens(query));
  const boost = new Set(boostNames.map((n) => n.toLowerCase()));
  const [plants, entries] = await Promise.all([Plant.find().lean(), KnowledgeEntry.find().lean()]);
  const hits: KbHit[] = [];

  for (const p of plants as any[]) {
    const nameTokens = tokens(`${p.name} ${p.scientificName || ''}`);
    let score = 0;
    for (const t of nameTokens) if (q.has(t)) score += 6;
    if (boost.has(p.name.toLowerCase())) score += 4;
    const diseaseText = (p.diseases || []).map((d: any) => `${d.name} ${d.symptoms || ''}`).join(' ');
    const body = new Set(tokens(`${p.category} ${plantSummary(p)} ${diseaseText}`));
    for (const t of q) if (body.has(t)) score += 1;
    if (score >= 3) {
      const diseases = (p.diseases || []).map((d: any) => `${d.name}: ${d.symptoms || ''} Treatment: ${d.treatment || ''}`);
      hits.push({ title: p.name, kind: 'plant', score, text: [plantSummary(p), ...diseases].join('\n') });
    }
  }
  for (const e of entries as any[]) {
    const body = new Set(tokens(`${e.title} ${e.content} ${(e.tags || []).join(' ')}`));
    let score = 0;
    for (const t of q) if (body.has(t)) score += 2;
    for (const t of tokens(e.title)) if (q.has(t)) score += 2;
    if (score >= 4) hits.push({ title: e.title, kind: 'knowledge', score, text: e.content });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
