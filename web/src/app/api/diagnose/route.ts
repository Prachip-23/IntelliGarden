import { NextRequest } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Diagnosis, UserGarden, isId } from '@/lib/models';
import { ApiError, handler, json } from '@/lib/http';
import { requireUser } from '@/lib/auth';
import { predictImage } from '@/lib/ml';
import { getWeather } from '@/lib/weather';
import { buildVerdict, findPlantForPrediction } from '@/lib/diagnose';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_BYTES = 8 * 1024 * 1024;
const STORAGE_DIR = path.join(process.cwd(), 'storage', 'diagnoses');

export const POST = handler(async (req: NextRequest) => {
  const user = await requireUser();

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new ApiError(400, 'Upload the photo as form data.');
  }
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) throw new ApiError(400, 'Choose or take a plant photo first.');
  const ext = TYPES[file.type];
  if (!ext) throw new ApiError(415, 'Use a JPG, PNG or WebP photo.');
  if (file.size > MAX_BYTES) throw new ApiError(413, 'That photo is larger than 8 MB. Use a smaller one.');

  let garden: any = null;
  const gardenId = form.get('gardenId');
  if (typeof gardenId === 'string' && gardenId) {
    if (!isId(gardenId)) throw new ApiError(400, 'Invalid garden plant.');
    garden = await UserGarden.findOne({ _id: gardenId, user: user._id }).populate('plant');
    if (!garden) throw new ApiError(404, 'We could not find that plant in your garden.');
  }

  // 4.2 preprocess happens in the ML service; here we only validate the upload.
  const ml = await predictImage(file, file.name || `photo.${ext}`);
  const plant = await findPlantForPrediction(ml.plant);
  const weather = user.location?.latitude != null ? await getWeather(user.location.latitude, user.location.longitude) : null;
  const minConf = Number(process.env.ML_MIN_CONFIDENCE || 0.6);
  const verdict = buildVerdict(ml, plant, weather, minConf);

  if (garden?.plant?.mlPlant && verdict.healthStatus !== 'uncertain' && garden.plant.mlPlant.toLowerCase() !== ml.plant.toLowerCase()) {
    verdict.explanation += ` Note: you linked this photo to ${garden.nickname || garden.plant.name}, but the model recognised ${ml.plant}. Check that the photo shows the right plant.`;
  }

  const doc = new Diagnosis({
    user: user._id,
    garden: garden?._id,
    plantPrediction: ml.plant,
    diseasePrediction: ml.disease,
    healthStatus: verdict.healthStatus,
    confidence: ml.confidence,
    alternatives: ml.top.slice(0, 3).map((t) => ({ plant: t.plant, disease: t.disease, confidence: t.confidence })),
    explanation: verdict.explanation,
    recommendation: verdict.recommendation,
    weatherNotes: verdict.weatherNotes,
    demo: !!ml.demo,
  });

  try {
    await fs.mkdir(STORAGE_DIR, { recursive: true });
    const name = `${doc._id}.${ext}`;
    await fs.writeFile(path.join(STORAGE_DIR, name), Buffer.from(await file.arrayBuffer()));
    doc.imagePath = name;
  } catch (e) {
    console.error('Could not store diagnosis image', e); // diagnosis still succeeds without a stored image
  }
  await doc.save();

  if (garden && !ml.demo && verdict.healthStatus !== 'uncertain') {
    garden.healthStatus = verdict.healthStatus === 'healthy' ? 'healthy' : 'diseased';
    await garden.save();
  }

  return json({ diagnosis: doc.toObject() }, 201);
});
