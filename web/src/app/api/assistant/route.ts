import { NextRequest } from 'next/server';
import { AssistantChat, Diagnosis, UserGarden, isId } from '@/lib/models';
import { ApiError, handler, json, readJson, str } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { getWeather, weatherAdvice, type Weather } from '@/lib/weather';
import { askLLM } from '@/lib/llm';
import { plantSummary, retrieve, type KbHit } from '@/lib/knowledge';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const SYSTEM = `You are the IntelliGarden Plant Assistant, a friendly home-gardening helper.
Answer using the CONTEXT block (plant care knowledge, the user's garden, recent diagnoses and local weather). 
Rules:
- Be practical and concise. Use short paragraphs or a short list. Give specific actions.
- Use the user's own plants, diagnoses and weather when they are relevant. Do not invent facts about the user's garden.
- Diagnoses come from an image model and can be wrong. Never present them as certain; mention the confidence and suggest confirming with a local nursery or agriculture extension office before using chemical treatments.
- If the context does not cover the question, say so and give general, safe gardening advice.
- Do not give medical, legal or financial advice. If asked about eating or using plants medicinally, say you cannot advise on that.`;

function describeWeather(w: Weather | null) {
  if (!w) return 'Weather: not available right now.';
  return `Weather now: ${w.condition}, ${w.temperature}°C, humidity ${w.humidity}%, wind ${w.windKph} km/h. Rain today: ${Math.round(w.rainTodayMm)} mm${w.rainChanceToday != null ? ` (${w.rainChanceToday}% chance)` : ''}.`;
}

function fallbackAnswer(hits: KbHit[], tips: string[]) {
  const parts: string[] = [];
  if (hits.length) {
    parts.push('Here is what the plant library says about this:');
    for (const h of hits.slice(0, 2)) parts.push(`**${h.title}**\n${h.text.length > 900 ? h.text.slice(0, 900).trim() + '…' : h.text}`);
  } else {
    parts.push("I couldn't find anything about that in the plant library. Try asking about a specific plant, for example how often to water it or why its leaves are turning yellow.");
  }
  if (tips.length) parts.push(`**Today's weather**\n${tips.map((t) => `- ${t}`).join('\n')}`);
  parts.push('_The AI service is not connected, so this answer comes straight from the plant library._');
  return parts.join('\n\n');
}

export const GET = handler(async () => {
  const user = await requireUser();
  const rows = await AssistantChat.find({ user: user._id }).sort({ createdAt: -1 }).limit(40).lean();
  return json({ messages: rows.reverse() });
});

export const DELETE = handler(async () => {
  const user = await requireUser();
  await AssistantChat.deleteMany({ user: user._id });
  return json({ ok: true });
});

export const POST = handler(async (req: NextRequest) => {
  const user = await requireUser();
  const b = await readJson(req);
  const message = str(b.message, 1000);
  if (!message) throw new ApiError(400, 'Type a question first.');

  // 5.2 collect context: garden, recent diagnoses, weather, knowledge base
  const garden: any[] = await UserGarden.find({ user: user._id }).populate('plant').limit(30).lean();
  let focus: any = null;
  if (typeof b.gardenId === 'string' && b.gardenId) {
    if (!isId(b.gardenId)) throw new ApiError(400, 'Invalid garden plant.');
    focus = garden.find((g) => String(g._id) === b.gardenId) || null;
  }
  const lower = message.toLowerCase();
  const mentioned = garden.filter((g) => g.plant && (lower.includes(g.plant.name.toLowerCase()) || (g.nickname && lower.includes(g.nickname.toLowerCase())))).map((g) => g.plant.name);
  const names = [...(focus?.plant ? [focus.plant.name] : []), ...mentioned];

  const [diagnoses, weather, hits] = await Promise.all([
    Diagnosis.find({ user: user._id }).sort({ createdAt: -1 }).limit(3).lean(),
    user.location?.latitude != null ? getWeather(user.location.latitude, user.location.longitude) : Promise.resolve(null),
    retrieve(`${message} ${names.join(' ')}`, 4, names),
  ]);
  const tips = weatherAdvice(weather);

  const ctx: string[] = [`User location: ${user.location?.city || 'unknown'}${user.location?.country ? ', ' + user.location.country : ''}.`, describeWeather(weather)];
  if (tips.length) ctx.push(`Weather-based tips: ${tips.join(' ')}`);
  if (garden.length) {
    ctx.push('User garden:\n' + garden.map((g) => `- ${g.nickname || g.plant?.name} (${g.plant?.name}), health: ${g.healthStatus}${g.notes ? `, notes: ${g.notes}` : ''}`).join('\n'));
  } else ctx.push('User garden: empty.');
  if (focus) ctx.push(`The user is asking about: ${focus.nickname || focus.plant?.name} (${focus.plant?.name}). ${focus.plant ? plantSummary(focus.plant) : ''}`);
  if (diagnoses.length) {
    ctx.push('Recent Plant Doctor results (model output, may be wrong):\n' + (diagnoses as any[]).map((d) => `- ${d.plantPrediction}: ${d.healthStatus === 'uncertain' ? 'uncertain result' : d.diseasePrediction} (${Math.round((d.confidence || 0) * 100)}% confidence)`).join('\n'));
  }
  if (hits.length) ctx.push('Plant care knowledge:\n' + hits.map((h) => `## ${h.title}\n${h.text}`).join('\n\n'));

  // 5.3 / 5.4 generate response
  const history = (await AssistantChat.find({ user: user._id }).sort({ createdAt: -1 }).limit(8).lean()).reverse() as any[];
  const turns = [...history.map((h) => ({ role: h.role as 'user' | 'assistant', content: h.content })), { role: 'user' as const, content: message }];
  while (turns.length && turns[0].role !== 'user') turns.shift();

  const llm = await askLLM(`${SYSTEM}\n\nCONTEXT\n${ctx.join('\n\n')}`, turns);
  const reply = llm ?? fallbackAnswer(hits, tips);
  const mode = llm ? 'llm' : 'knowledge-base';

  // 5.5 store
  await AssistantChat.create([
    { user: user._id, role: 'user', content: message },
    { user: user._id, role: 'assistant', content: reply, mode },
  ], { ordered: true });

  return json({ reply, mode });
});
