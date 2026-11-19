'use client';

function cleanPlantText(value: string) {
  return value
    .replace(/Ã‚(?=°)/g, '')
    .replace(/Â(?=°)/g, '')
    .replace(/(\d)\s*[-–]\s*(\d)/g, '$1–$2');
}

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Droplets,
  Flower2,
  Leaf,
  Plus,
  ShieldAlert,
  Sprout,
  Sun,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { api, toInputDate, useFetch } from '@/lib/client';
import { ErrorNote, Field, Spinner } from '@/components/ui';

type Disease = {
  name: string;
  symptoms?: string;
  treatment?: string;
};

type Plant = {
  _id: string;
  slug: string;
  name: string;
  scientificName?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  fertilizerIntervalDays?: number;
  care?: {
    watering?: string;
    sunlight?: string;
    soil?: string;
    temperature?: string;
    humidity?: string;
    fertilizer?: string;
    seasonalCare?: string;
    growthStages?: string[];
  };
  diseases?: Disease[];
};

const panel =
  'rounded-[18px] border border-[#dce8d7] bg-white shadow-[0_6px_20px_rgba(25,55,30,0.07)] dark:border-[#395743] dark:bg-[#20392b]';

const careItems = [
  {
    key: 'watering',
    label: 'Watering',
    Icon: Droplets,
    background: '#f0f8e9',
    iconBackground: '#e1f4c9',
    color: '#169bb2',
  },
  {
    key: 'sunlight',
    label: 'Sunlight',
    Icon: Sun,
    background: '#fff9ec',
    iconBackground: '#fff0c4',
    color: '#efa400',
  },
  {
    key: 'soil',
    label: 'Soil',
    Icon: Sprout,
    background: '#f0f8e9',
    iconBackground: '#e4f3cb',
    color: '#369441',
  },
  {
    key: 'temperature',
    label: 'Temperature',
    Icon: Thermometer,
    background: '#fff8eb',
    iconBackground: '#fff0ce',
    color: '#e34b44',
  },
  {
    key: 'humidity',
    label: 'Humidity',
    Icon: Wind,
    background: '#f0f8ed',
    iconBackground: '#dff4e9',
    color: '#198fb7',
  },
  {
    key: 'fertilizer',
    label: 'Fertilizer',
    Icon: Flower2,
    background: '#fff9ec',
    iconBackground: '#fff1c9',
    color: '#319447',
  },
] as const;

function fixTemperature(value: string) {
  return value
    .replace(/(?:Ã‚|Â)(?=°)/g, '')
    .replace(/(\d)\s*[-–]\s*(\d)/g, '$1–$2');
}
export default function PlantPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();

  const { data, error, loading } = useFetch<{ plant: Plant }>(
    `/api/plants/${slug}`
  );

  const [adding, setAdding] = useState(false);
  const [nickname, setNickname] = useState('');
  const [date, setDate] = useState(toInputDate(new Date()));
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const plant = data?.plant;
    if (!plant || busy) return;

    setBusy(true);
    setErr('');

    try {
      await api('/api/garden', {
        json: {
          plantId: plant._id,
          nickname,
          plantedDate: date,
        },
      });

      router.push('/garden');
    } catch (e: unknown) {
      setErr(
        e instanceof Error ? e.message : 'Could not add the plant.'
      );
      setBusy(false);
    }
  }

  if (loading && !data) {
    return (
      <div className="p-6">
        <Spinner />
      </div>
    );
  }

  if (error) return <ErrorNote message={error} />;

  const p = data?.plant;

  if (!p) {
    return (
      <div className="p-6">
        <ErrorNote message="Plant not found." />
      </div>
    );
  }

  const photoUrl =
    p.imageUrl || `/plants/${p.slug}.jpg`;

  const stages = p.care?.growthStages || [];
  const diseases = p.diseases || [];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fbf4] px-3 py-3 text-[#123b25] dark:bg-[#14291c] dark:text-[#f0f6ec] sm:px-4 lg:px-5">

      {/* Decorative botanical leaves */}
      <img
        src="/garden-decor/corner-leaves.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 w-[240px] opacity-75 sm:w-[320px]"
      />

      <div className="relative z-10 mx-auto max-w-[1550px] space-y-3">

        {/* Back link */}
        <Link
          href="/library"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#28763f] hover:underline dark:text-[#9bd6a4]"
        >
          <ArrowLeft size={17} />
          Plant Library
        </Link>

        {/* Hero section */}
        <section className="grid items-center gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">

          {/* Plant photo */}
          <div className="relative h-[165px] overflow-hidden rounded-[18px] border border-[#dce7d7] bg-[#e8f1e0] shadow-[0_6px_18px_rgba(30,60,35,0.09)] sm:h-[175px]">
            <img
              src={photoUrl}
              alt={`${p.name} plant`}
              className="h-full w-full object-cover"
              onError={e => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/plant-placeholder.svg';
              }}
            />

            {p.category && (
              <span className="absolute bottom-3 left-3 rounded-full bg-[#eff8e5]/95 px-3 py-1.5 text-xs font-semibold text-[#265936] shadow-sm">
                {p.category}
              </span>
            )}
          </div>

          {/* Plant identity */}
          <div className="min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4">

              <div className="min-w-0">
                <h1 className="flex flex-wrap items-center gap-3 font-serif text-[27px] font-bold leading-tight tracking-tight sm:text-[32px]">
                  {p.name}
                  <Sprout
                    size={29}
                    className="text-[#218f46]"
                  />
                </h1>

                {p.scientificName && (
                  <p className="mt-1 text-sm italic text-[#6c826e] dark:text-[#bed0bb]">
                    {p.scientificName}
                  </p>
                )}
              </div>

              {!adding && (
                <button
                  type="button"
                  onClick={() => setAdding(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#205c36] px-5 py-3 text-sm font-bold text-white shadow-[0_5px_12px_rgba(20,75,35,0.15)] transition hover:bg-[#174b2c]"
                >
                  <Plus size={18} />
                  Add to My Garden
                </button>
              )}
            </div>

            <p className="mt-2 max-w-[800px] text-sm leading-7 text-[#405e48] dark:text-[#d0dfcd]">
              {p.description || 'Explore this plant and its care requirements.'}
            </p>
          </div>
        </section>

        {/* Add to Garden form */}
        {adding && (
          <section className={`${panel} max-w-[600px] p-5`}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold">
                <Sprout size={22} className="text-[#258f45]" />
                Add {p.name} to Your Garden
              </h2>

              <button
                type="button"
                aria-label="Close form"
                onClick={() => {
                  setAdding(false);
                  setErr('');
                }}
                className="rounded-lg p-1.5 hover:bg-[#edf5e8]"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={add} className="space-y-4">
              <ErrorNote message={err} />

              <Field
                label="Nickname (optional)"
                hint="For example: Balcony tomato"
              >
                <input
                  className="input"
                  value={nickname}
                  maxLength={60}
                  onChange={e => setNickname(e.target.value)}
                  placeholder={`My ${p.name}`}
                />
              </Field>

              <Field label="Planted on">
                <input
                  className="input"
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
              </Field>

              <p className="text-xs leading-5 text-[#738674] dark:text-[#c1d1c0]">
                We&apos;ll set up watering
                {Number(p.fertilizerIntervalDays) > 0
                  ? ' and feeding'
                  : ''}{' '}
                reminders based on this plant&apos;s schedule.
              </p>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#205c36] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  {busy ? (
                    'Addingâ€¦'
                  ) : (
                    <>
                      <Check size={17} />
                      Add Plant
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="rounded-xl border border-[#dce6d6] px-5 py-2.5 text-sm font-medium dark:border-[#55715b]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* CARE GUIDE */}
        <section className={`${panel} p-3 sm:p-4`}>
          <h2 className="mb-3 flex items-center gap-2 font-serif text-[21px] font-bold">
            <Sprout
              size={26}
              className="text-[#269044]"
            />
            Care Guide
          </h2>

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {careItems.map(item => {
              const rawValue = p.care?.[item.key];

              const value =
                item.key === 'temperature' && rawValue
                  ? rawValue
                      .replace(/\u00c3\u201a/g, '')
                      .replace(/\u00c2/g, '')
                      .replace(/(\d)\s*[-\u2013]\s*(\d)/g, '$1\u2013$2')
                  : rawValue;

              if (!value) return null;

              const Icon = item.Icon;

              return (
                <article
                  key={item.key}
                  className="flex min-h-[90px] items-start gap-3 rounded-[14px] p-3"
                  style={{
                    backgroundColor: item.background,
                  }}
                >
                  <div
                    className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[12px]"
                    style={{
                      backgroundColor: item.iconBackground,
                      color: item.color,
                    }}
                  >
                    <Icon size={22} strokeWidth={2} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-serif text-[17px] font-bold text-[#173d28]">
                      {item.label}
                    </h3>

                    <p className="mt-1 text-[13px] leading-[1.6] text-[#405746]">
                      {value}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SEASONS + GROWTH STAGES */}
        <div className="grid items-stretch gap-4 lg:grid-cols-2">

          {/* Seasonal care */}
          <section className={`${panel} relative overflow-hidden p-4`}>
            <h2 className="flex items-center gap-2 font-serif text-[20px] font-bold">
              <Leaf
                size={25}
                className="text-[#2b984d]"
              />
              Through the Seasons
            </h2>

            <div className="relative z-10 mt-4 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e7f5de] text-[#2b9348]">
                <CalendarDays size={24} />
              </div>

              <p className="text-sm leading-7 text-[#4d6652] dark:text-[#d0dfcb]">
                {p.care?.seasonalCare ||
                  'Seasonal care information is not available for this plant yet.'}
              </p>
            </div>

            <img
              src="/garden-decor/leaf-accent.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-9 -right-7 h-32 w-32 opacity-40"
            />
          </section>

          {/* Growth stages */}
          <section className={`${panel} p-4`}>
            <h2 className="flex items-center gap-2 font-serif text-[20px] font-bold">
              <Sprout
                size={25}
                className="text-[#269146]"
              />
              Growth Stages
            </h2>

            {stages.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-start justify-center gap-2 sm:flex-nowrap">
                {stages.map((stage, index) => (
                  <div
                    key={`${stage}-${index}`}
                    className="flex min-w-0 flex-1 items-center gap-2"
                  >
                    <div className="flex min-w-[78px] flex-1 flex-col items-center text-center">
                      <div className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#e7f4dc] text-[#2e9449]">
                        {index === 0 ? (
                          <Leaf size={26} />
                        ) : index === stages.length - 1 ? (
                          <Flower2 size={26} />
                        ) : (
                          <Sprout size={26} />
                        )}
                      </div>

                      <p className="mt-2 text-[12px] font-medium leading-4 text-[#34553b] dark:text-[#d0dfcb]">
                        {stage}
                      </p>
                    </div>

                    {index < stages.length - 1 && (
                      <ArrowRight
                        size={17}
                        className="mb-5 shrink-0 text-[#468c52]"
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-[#6d826f]">
                Growth stage information is not available yet.
              </p>
            )}
          </section>
        </div>

        {/* COMMON DISEASES */}
        {diseases.length > 0 && (
          <section className={`${panel} p-4`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-[20px] font-bold">
                <ShieldAlert
                  size={25}
                  className="text-[#df8a24]"
                />
                Common Diseases & Problems
              </h2>

              <span className="rounded-full bg-[#f1f7e9] px-3 py-1.5 text-xs font-semibold text-[#4a7850]">
                {diseases.length} listed
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {diseases.map((d, index) => (
                <article
                  key={`${d.name}-${index}`}
                  className="rounded-[17px] border border-[#e3e8d9] bg-[#fbfcf7] p-4 dark:border-[#47614c] dark:bg-[#294432]"
                >
                  <h3 className="font-serif text-[16px] font-bold">
                    {d.name}
                  </h3>

                  {d.symptoms && (
                    <p className="mt-3 text-[13px] leading-6 text-[#4c6552] dark:text-[#d2dfd0]">
                      <span className="font-bold text-[#c47a23]">
                        Signs:
                      </span>{' '}
                      {d.symptoms}
                    </p>
                  )}

                  {d.treatment && (
                    <p className="mt-2 text-[13px] leading-6 text-[#4c6552] dark:text-[#d2dfd0]">
                      <span className="font-bold text-[#258648]">
                        What to do:
                      </span>{' '}
                      {d.treatment}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Footer navigation */}
        <div className="flex justify-start pb-3">
          <Link
            href="/library"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#257d42] hover:underline"
          >
            <ArrowLeft size={17} />
            Back to Plant Library
          </Link>
        </div>
      </div>
    </div>
  );
}





