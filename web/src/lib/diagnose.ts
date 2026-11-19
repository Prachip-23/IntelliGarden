import { Plant } from './models';
import type { MlResult } from './ml';
import type { Weather } from './weather';
import { weatherAdvice } from './weather';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export async function findPlantForPrediction(mlPlant: string) {
  const key = norm(mlPlant);
  if (!key) return null;
  const plants: any[] = await Plant.find().lean();
  return (
    plants.find((p) => p.mlPlant && norm(p.mlPlant) === key) ||
    plants.find((p) => norm(p.name) === key) ||
    plants.find((p) => norm(p.name).includes(key) || key.includes(norm(p.name))) ||
    null
  );
}

export function findDisease(plant: any, disease: string) {
  const key = norm(disease);
  if (!plant || !key) return null;
  const list: any[] = plant.diseases || [];
  const exact = list.find((d) => norm(d.name) === key);
  if (exact) return exact;
  const part = list.find((d) => norm(d.name).includes(key) || key.includes(norm(d.name)));
  if (part) return part;
  const kt = new Set(key.split(' ').filter((t) => t.length > 3));
  return list.find((d) => norm(d.name).split(' ').some((t) => kt.has(t))) || null;
}

export type Verdict = {
  healthStatus: 'healthy' | 'diseased' | 'uncertain';
  explanation: string;
  recommendation: string;
  weatherNotes: string[];
};

export function buildVerdict(ml: MlResult, plant: any, weather: Weather | null, minConfidence: number): Verdict {
  const pct = Math.round(ml.confidence * 100);
  const weatherNotes = weatherAdvice(weather);
  const plantName = plant?.name || ml.plant;

  if (ml.confidence < minConfidence) {
    return {
      healthStatus: 'uncertain',
      explanation: `The model is only ${pct}% sure, which is too low to name a plant or disease reliably. Its best guess was ${ml.plant} (${ml.disease}).`,
      recommendation:
        'Take another photo in daylight with one affected leaf filling most of the frame, against a plain background. If symptoms keep spreading, ask a local nursery or agriculture extension office to confirm.',
      weatherNotes,
    };
  }

  if (ml.healthy) {
    const care = plant?.care?.watering ? ` Keep following its normal care: ${plant.care.watering}` : '';
    return {
      healthStatus: 'healthy',
      explanation: `${plantName} looks healthy (${pct}% confidence). No sign of the diseases this model knows about.`,
      recommendation: `Nothing to treat.${care}`,
      weatherNotes,
    };
  }

  const d = findDisease(plant, ml.disease);
  const explanation = d?.symptoms
    ? `${plantName} shows signs of ${ml.disease} (${pct}% confidence). ${d.symptoms}`
    : `${plantName} shows signs of ${ml.disease} (${pct}% confidence).`;
  const recommendation = d?.treatment
    ? `${d.treatment} A photo cannot confirm a diagnosis, so check with a local expert before using any chemical treatment.`
    : 'Remove badly affected leaves, avoid wetting the foliage, improve airflow, and ask a local nursery or extension office to confirm the diagnosis before treating.';
  return { healthStatus: 'diseased', explanation, recommendation, weatherNotes };
}
