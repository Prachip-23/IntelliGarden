
'use client';

import { useEffect, useRef, useState, type DragEvent } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  CloudUpload,
  Droplets,
  ImagePlus,
  Leaf,
  Search,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api, fmtDate, useFetch } from '@/lib/client';
import {
  ConfidenceBar,
  Empty,
  ErrorNote,
  Notice,
  Spinner,
  StatusBadge,
} from '@/components/ui';

const panel =
  'rounded-[18px] border border-[#dce8d7] bg-white shadow-[0_6px_20px_rgba(25,55,30,0.06)] dark:border-[#395743] dark:bg-[#20392b]';

const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

export default function DoctorPage() {
  const garden = useFetch<{ items: any[] }>('/api/garden');
  const history = useFetch<{ items: any[] }>('/api/diagnoses');

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [gardenId, setGardenId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [dragging, setDragging] = useState(false);

  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function pick(f: File | undefined) {
    setResult(null);
    setError('');

    if (!f) return;

    if (!acceptedTypes.includes(f.type)) {
      setError('Use a JPG, PNG or WebP photo.');
      return;
    }

    if (f.size > 8 * 1024 * 1024) {
      setError('That photo is larger than 8 MB. Use a smaller one.');
      return;
    }

    setFile(f);
  }

  function clearPhoto() {
    setFile(null);
    setResult(null);
    setError('');

    if (input.current) {
      input.current.value = '';
    }
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);

    if (busy) return;

    pick(e.dataTransfer.files?.[0]);
  }

  async function analyse() {
    if (!file || busy) return;

    setBusy(true);
    setError('');
    setResult(null);

    try {
      const fd = new FormData();

      fd.append('file', file);

      if (gardenId) {
        fd.append('gardenId', gardenId);
      }

      const r = await api<{ diagnosis: any }>('/api/diagnose', {
        method: 'POST',
        body: fd,
      });

      setResult(r.diagnosis);
      history.reload();
      garden.reload();
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : 'Could not analyse the photo.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    try {
      await api(`/api/diagnoses/${id}`, {
        method: 'DELETE',
      });

      history.reload();
    } catch (e: unknown) {
      setError(
        e instanceof Error ? e.message : 'Could not delete this check.'
      );
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fbf4] px-3 py-3 text-[#123b25] dark:bg-[#14291c] dark:text-[#f0f6ec] sm:px-4 lg:px-5">

      {/* Botanical corner decoration */}
      <img
        src="/garden-decor/corner-leaves.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 w-[240px] opacity-75 sm:w-[320px]"
      />

      <div className="relative z-10 mx-auto max-w-[1550px] space-y-4">

        {/* Header */}
        <header>
          <h1 className="flex items-center gap-3 font-serif text-[32px] font-bold leading-tight tracking-tight sm:text-[36px]">
            <Stethoscope size={32} className="text-[#248747]" />
            Plant Doctor
            <Leaf size={25} className="text-[#2c9850]" />
          </h1>

          <p className="mt-1 text-sm text-[#718774] dark:text-[#bed0bb]">
            Identify your plant and detect diseases with AI.
          </p>
        </header>

        {/* Main workspace */}
        <section className={`${panel} p-4 sm:p-5`}>
          <div className="mb-4 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f5da] text-[#268d46]">
              <Search size={20} />
            </span>

            <div>
              <h2 className="font-serif text-[21px] font-bold">
                Plant Identification & Disease Detection
              </h2>
              <p className="text-xs text-[#718774] dark:text-[#bed0bb]">
                Upload a clear image to check your plant&apos;s health.
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">

            {/* Upload column */}
            <div className="space-y-3">
              <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                className="sr-only"
                id="doctor-photo"
                onChange={e => pick(e.target.files?.[0])}
              />

              <div
                onDragOver={e => {
                  e.preventDefault();
                  if (!busy) setDragging(true);
                }}
                onDragLeave={e => {
                  e.preventDefault();
                  setDragging(false);
                }}
                onDrop={handleDrop}
                className={`relative flex min-h-[175px] flex-col items-center justify-center overflow-hidden rounded-[17px] border-2 border-dashed px-4 py-5 text-center transition-colors ${
                  dragging
                    ? 'border-[#248747] bg-[#e3f5d9]'
                    : 'border-[#87b78b] bg-[#f7fbf4] dark:bg-[#294432]'
                }`}
              >
                {preview ? (
                  <>
                    <img
                      src={preview}
                      alt="Selected plant photo"
                      className="max-h-[185px] w-full rounded-xl object-contain"
                    />

                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => input.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#e5f4dc] px-3 py-2 text-xs font-semibold text-[#245f36] disabled:opacity-50"
                      >
                        <ImagePlus size={16} />
                        Change Photo
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={clearPhoto}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#fff0ef] px-3 py-2 text-xs font-semibold text-[#c44343] disabled:opacity-50"
                      >
                        <X size={16} />
                        Remove
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e6f5dd] text-[#267b40]">
                      <CloudUpload size={35} strokeWidth={1.8} />
                    </div>

                    <h3 className="mt-3 font-serif text-[22px] font-bold">
                      Upload a plant photo
                    </h3>

                    <p className="mt-1 max-w-[370px] text-[13px] leading-5 text-[#718774] dark:text-[#bed0bb]">
                      Choose a clear image of a leaf, stem, or affected part.
                    </p>

                    <button
                      type="button"
                      onClick={() => input.current?.click()}
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#205c36] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#174b2c]"
                    >
                      <ImagePlus size={17} />
                      Choose Image
                    </button>

                    <p className="mt-2 text-xs text-[#718774] dark:text-[#bed0bb]">
                      Or drag and drop here
                    </p>

                    <p className="mt-1 text-[11px] text-[#879789] dark:text-[#bed0bb]">
                      JPG, PNG or WebP Â· Maximum 8 MB
                    </p>
                  </>
                )}
              </div>

              {/* Optional garden association */}
              {garden.data && garden.data.items.length > 0 && (
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-[#355c40] dark:text-[#d5e6d1]">
                    Which plant is this? (optional)
                  </span>

                  <select
                    className="input"
                    value={gardenId}
                    onChange={e => setGardenId(e.target.value)}
                  >
                    <option value="">
                      Not in my garden / not sure
                    </option>

                    {garden.data.items.map(g => (
                      <option key={g._id} value={g._id}>
                        {g.nickname || g.plant?.name}
                      </option>
                    ))}
                  </select>

                  <span className="mt-1 block text-[11px] text-[#718774] dark:text-[#bed0bb]">
                    Linking a photo updates that plant&apos;s health status.
                  </span>
                </label>
              )}

              <div className="rounded-[14px] bg-[#edf7e8] px-4 py-3 dark:bg-[#294432]">
                <p className="flex items-center gap-2 text-xs font-bold text-[#2c6b3b] dark:text-[#c6ebc5]">
                  <Camera size={17} />
                  Tips for best results
                </p>

                <p className="mt-1 text-xs leading-5 text-[#4d7355] dark:text-[#d0dfcd]">
                  Use natural daylight, focus on the affected area, and keep the background plain.
                </p>
              </div>

              <ErrorNote message={error} />

              <button
                type="button"
                disabled={!file || busy}
                onClick={analyse}
                className="flex w-full items-center justify-center gap-2 rounded-[13px] bg-[#205c36] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#174b2c] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy ? (
                  'Analysing photoâ€¦'
                ) : (
                  <>
                    <Search size={18} />
                    Check My Plant
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>

            {/* Information column */}
            <div className="relative flex flex-col justify-center overflow-hidden rounded-[18px] bg-[#f2f9ed] p-4 dark:bg-[#294432]">
              <div className="mx-auto flex h-[105px] w-[105px] items-center justify-center rounded-full bg-[#e0f2d4] text-[#27884b]">
                <div className="relative">
                  <Leaf size={94} strokeWidth={1.4} />
                  <Search
                    size={49}
                    className="absolute -bottom-2 -right-6 text-[#235f38]"
                    strokeWidth={2.4}
                  />
                </div>
              </div>

              <h3 className="mt-3 text-center font-serif text-[20px] font-bold">
                Your Plant Health Assistant
              </h3>

              <p className="mt-2 text-center text-xs leading-6 text-[#6b816d] dark:text-[#d0dfcd]">
                Upload a plant photo and let IntelliGarden analyse what the model detects.
              </p>

              <div className="mt-2 space-y-1">
                {[
                  'Identify the plant',
                  'Detect possible diseases',
                  'View prediction confidence',
                  'Get practical care guidance',
                ].map(item => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-[13px] text-[#355c40] dark:text-[#e0efdc]"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#d9f0d0] text-[#258347]">
                      <Check size={15} />
                    </span>

                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Analysis result */}
        <section aria-live="polite" className={`${panel} p-4 sm:p-5`}>
          <h2 className="mb-3 flex items-center gap-2 font-serif text-[22px] font-bold">
            <Leaf size={23} className="text-[#278e47]" />
            Analysis Result
          </h2>

          {busy && (
            <Spinner label="Looking at your plant. This can take up to 30 seconds." />
          )}

          {!busy && !result && (
            <div className="rounded-[15px] bg-[#f4f9ef] p-5 text-center dark:bg-[#294432]">
              <Sprout
                size={30}
                className="mx-auto text-[#329452]"
              />
              <p className="mt-2 text-sm font-semibold">
                Your result will appear here
              </p>
              <p className="mt-1 text-xs text-[#718774] dark:text-[#bed0bb]">
                Add a photo and select Check My Plant to start.
              </p>
            </div>
          )}

          {!busy && result && (
            <div className="space-y-3">

              {result.demo && (
                <Notice>
                  Demo mode: the ML service is returning placeholder results, not real predictions.
                </Notice>
              )}

              <div className="grid gap-4 lg:grid-cols-2">

                {/* Diagnosis */}
                <div className="rounded-[16px] bg-[#f5f9f0] p-4 dark:bg-[#294432]">
                  <div className="flex items-start gap-4">

                    {preview && (
                      <img
                        src={preview}
                        alt="Analysed plant"
                        className="h-[90px] w-[90px] shrink-0 rounded-[13px] object-cover"
                      />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#718774] dark:text-[#bed0bb]">
                        {result.healthStatus === 'uncertain'
                          ? 'Best guess'
                          : 'Identified plant'}
                      </p>

                      <h3 className="mt-1 font-serif text-[22px] font-bold">
                        {result.plantPrediction}
                      </h3>

                      {result.healthStatus === 'diseased' && (
                        <p className="mt-1 text-sm font-semibold text-[#c94d43]">
                          {result.diseasePrediction}
                        </p>
                      )}

                      <div className="mt-2">
                        <StatusBadge status={result.healthStatus} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <ConfidenceBar value={result.confidence} />
                  </div>

                  {result.explanation && (
                    <div className="mt-4">
                      <h4 className="text-sm font-bold">
                        What We See
                      </h4>

                      <p className="mt-1 text-[13px] leading-6 text-[#4d6853] dark:text-[#d0dfcd]">
                        {result.explanation}
                      </p>
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div className="rounded-[16px] bg-[#f5f9f0] p-4 dark:bg-[#294432]">
                  <h3 className="flex items-center gap-2 font-serif text-[20px] font-bold">
                    <Sprout size={23} className="text-[#278e47]" />
                    Care Recommendations
                  </h3>

                  <p className="mt-3 whitespace-pre-line text-[13px] leading-7 text-[#4d6853] dark:text-[#d0dfcd]">
                    {result.recommendation ||
                      'No additional recommendation is available.'}
                  </p>

                  {result.weatherNotes?.length > 0 && (
                    <div className="mt-4 border-t border-[#dce8d7] pt-3 dark:border-[#55715b]">
                      <h4 className="flex items-center gap-2 text-sm font-bold">
                        <Droplets size={17} className="text-[#1e9bb8]" />
                        With Today&apos;s Weather
                      </h4>

                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-6">
                        {result.weatherNotes.map((note: string, i: number) => (
                          <li key={i}>{note}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {result.alternatives?.length > 1 && (
                <details className="rounded-[14px] border border-[#dce8d7] p-3 text-sm dark:border-[#55715b]">
                  <summary className="cursor-pointer font-semibold">
                    Other Possible Predictions
                  </summary>

                  <ul className="mt-2 space-y-1">
                    {result.alternatives.slice(1).map((a: any, i: number) => (
                      <li
                        key={i}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <span>
                          {a.plant}: {a.disease}
                        </span>

                        <span className="font-semibold text-[#2d8a47]">
                          {Math.round(a.confidence * 100)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          )}
        </section>

        {/* Diagnosis history */}
        <section className={`${panel} p-4 sm:p-5`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 font-serif text-[22px] font-bold">
              <ShieldCheck size={23} className="text-[#278e47]" />
              Past Plant Checks
            </h2>

            {history.data && (
              <span className="rounded-full bg-[#edf7e8] px-3 py-1 text-xs font-semibold text-[#377648]">
                {history.data.items.length} checks
              </span>
            )}
          </div>

          {history.loading && !history.data ? (
            <Spinner />
          ) : history.data?.items.length === 0 ? (
            <Empty title="No checks yet">
              Your previous plant diagnoses will appear here.
            </Empty>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {history.data?.items.map(d => (
                <li
                  key={d._id}
                  className="flex gap-3 rounded-[15px] border border-[#e0e9db] bg-[#fafcf7] p-3 dark:border-[#55715b] dark:bg-[#294432]"
                >
                  {d.imagePath ? (
                    <img
                      src={`/api/diagnoses/${d._id}/image`}
                      alt=""
                      className="h-[58px] w-[58px] shrink-0 rounded-[11px] object-cover"
                    />
                  ) : (
                    <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[11px] bg-[#e6f3dc] text-[#2c8d49]">
                      <Leaf size={26} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">
                      {d.plantPrediction}
                      {d.healthStatus === 'diseased'
                        ? `: ${d.diseasePrediction}`
                        : ''}
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[#718774] dark:text-[#bed0bb]">
                      {fmtDate(d.createdAt)}
                      {d.garden?.nickname
                        ? ` Â· ${d.garden.nickname}`
                        : ''}
                      {' Â· '}
                      {Math.round((d.confidence || 0) * 100)}%
                    </p>

                    <div className="mt-1">
                      <StatusBadge status={d.healthStatus} />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => remove(d._id)}
                    aria-label="Delete this check"
                    className="self-start rounded-lg p-1.5 text-[#c84b4b] hover:bg-[#ffeceb]"
                  >
                    <Trash2 size={17} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

