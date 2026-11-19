import { ApiError } from './http';

export type MlResult = {
  plant: string;
  disease: string;
  healthy: boolean;
  confidence: number;
  top: { plant: string; disease: string; healthy: boolean; confidence: number }[];
  model_version?: string;
  demo?: boolean;
};

export async function predictImage(file: Blob, filename: string): Promise<MlResult> {
  const base = process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000';
  const form = new FormData();
  form.append('file', file, filename);
  let res: Response;
  try {
    res = await fetch(`${base}/predict`, { method: 'POST', body: form, signal: AbortSignal.timeout(45000) });
  } catch {
    throw new ApiError(503, 'The plant analysis service is not reachable right now. Start the ML service and try again.');
  }
  if (!res.ok) {
    const j: any = await res.json().catch(() => ({}));
    const detail = typeof j?.detail === 'string' ? j.detail : '';
    if (res.status === 422) throw new ApiError(422, detail || 'That file could not be read as a plant photo. Try a clear JPG or PNG.');
    if (res.status === 503) throw new ApiError(503, detail || 'The plant model is not loaded yet.');
    throw new ApiError(502, 'The plant analysis service returned an error. Try again in a moment.');
  }
  return (await res.json()) as MlResult;
}
