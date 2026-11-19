
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CloudSun,
  Droplets,
  Flower2,
  HeartPulse,
  Leaf,
  Lightbulb,
  Sprout,
  Sun,
  Thermometer,
  Wind,
  Layers,
} from 'lucide-react';
import { useFetch } from '@/lib/client';
import { Empty, ErrorNote, Spinner, StatusBadge } from '@/components/ui';

type Tab = 'care' | 'seasonal' | 'tips';

type GardenItem = {
  _id: string;
  nickname?: string;
  healthStatus?: string;
  plant?: {
    _id: string;
    slug: string;
    name: string;
    scientificName?: string;
    category?: string;
    description?: string;
    imageUrl?: string;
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
  };
};

const CARE_FIELDS = [
  {
    key: 'watering',
    label: 'Watering',
    Icon: Droplets,
    background: 'bg-[#edf7e8]',
    iconColor: 'text-[#1598b5]',
  },
  {
    key: 'sunlight',
    label: 'Sunlight',
    Icon: Sun,
    background: 'bg-[#fff7e6]',
    iconColor: 'text-[#e9a000]',
  },
  {
    key: 'soil',
    label: 'Soil',
    Icon: Layers,
    background: 'bg-[#edf7e8]',
    iconColor: 'text-[#299447]',
  },
  {
    key: 'temperature',
    label: 'Temperature',
    Icon: Thermometer,
    background: 'bg-[#fff7e9]',
    iconColor: 'text-[#e56c43]',
  },
  {
    key: 'humidity',
    label: 'Humidity',
    Icon: Wind,
    background: 'bg-[#eef7f4]',
    iconColor: 'text-[#129bb6]',
  },
  {
    key: 'fertilizer',
    label: 'Fertilizer',
    Icon: Flower2,
    background: 'bg-[#f2f7e9]',
    iconColor: 'text-[#299447]',
  },
] as const;

function formatTemperature(value: string) {
  return value
    .replace(/Ã‚(?=°)/g, '')
    .replace(/Â(?=°)/g, '')
    .replace(/(\d)\s*[-–]\s*(\d)/g, '$1–$2');
}
function plantImage(item: GardenItem) {
  const plant = item.plant;

  if (plant?.imageUrl) return plant.imageUrl;

  // Uses the existing plant-image endpoint as a fallback.
  if (plant?.slug) {
    return `/api/plant-image?slug=${encodeURIComponent(plant.slug)}`;
  }

  return '/plant-placeholder.svg';
}

function BotanicalLeaves() {
  return (
    <svg
      viewBox="0 0 250 160"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-0 h-[125px] w-[200px] opacity-75"
    >
      <path
        d="M90 150C119 105 160 69 236 10"
        stroke="#4b8b51"
        strokeWidth="3"
      />
      <path
        d="M145 84C110 37 72 35 50 40C60 82 97 105 145 84Z"
        fill="#a8d58c"
        stroke="#4b8b51"
        strokeWidth="2"
      />
      <path
        d="M172 60C161 15 174 4 190 3C211 28 207 48 172 60Z"
        fill="#91c879"
        stroke="#4b8b51"
        strokeWidth="2"
      />
      <path
        d="M192 48C223 38 241 50 246 75C216 83 195 74 192 48Z"
        fill="#a8d58c"
        stroke="#4b8b51"
        strokeWidth="2"
      />
      <path d="M55 43L145 84M190 5L172 60M244 73L192 48" stroke="#e2f3d5" strokeWidth="2" />
    </svg>
  );
}

export default function CarePage() {
  const garden = useFetch<{ items: GardenItem[] }>('/api/garden');
  const weather = useFetch<{ advice: string[]; weather: any }>('/api/weather');

  const [selectedId, setSelectedId] = useState('');
  const [tab, setTab] = useState<Tab>('care');

  const items = garden.data?.items ?? [];

  useEffect(() => {
    if (!items.length) return;

    if (!items.some((item) => item._id === selectedId)) {
      setSelectedId(items[0]._id);
    }
  }, [garden.data, selectedId]);

  const selected =
    items.find((item) => item._id === selectedId) ?? items[0];

  const plant = selected?.plant;
  const care = plant?.care;

  const healthy = items.filter(
    (item) => item.healthStatus === 'healthy'
  ).length;

  const needsAttention = items.filter(
    (item) =>
      item.healthStatus === 'needs_attention' ||
      item.healthStatus === 'diseased'
  ).length;

  function selectPlant(id: string) {
    setSelectedId(id);
    setTab('care');
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fbf4] px-3 py-3 text-[#123b25] dark:bg-[#14291c] dark:text-[#f0f6ec] sm:px-4 lg:px-5">
      <BotanicalLeaves />

      <div className="relative z-10 mx-auto max-w-[1550px] space-y-4">
        {/* Page heading */}
        <header className="pr-24">
          <div className="flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-[#238c49]" />
            <h1 className="font-serif text-[30px] font-bold leading-tight sm:text-[34px]">
              Plant Care Guide
            </h1>
            <Leaf className="h-5 w-5 text-[#238c49]" />
          </div>
          <p className="mt-1 text-sm text-[#68806c] dark:text-[#c3d3c1]">
            Personalized care instructions for the plants in your garden.
          </p>
        </header>

        <ErrorNote message={garden.error} />

        {garden.loading && !garden.data ? (
          <Spinner />
        ) : items.length === 0 ? (
          <div className="rounded-[20px] border border-[#dce8d5] bg-white p-8 text-center dark:border-[#3c5944] dark:bg-[#203b2a]">
            <Empty title="No plants to show yet">
              Add plants to your garden to see their personalized care instructions.
            </Empty>
            <Link
              href="/library"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#205c36] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Explore Plant Library <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            {/* Compact garden summary */}
            <div className="grid grid-cols-3 gap-2.5">
              {[
                {
                  label: 'Garden Plants',
                  value: items.length,
                  Icon: Sprout,
                  color: 'text-[#258b45]',
                  bg: 'bg-[#edf7e7]',
                },
                {
                  label: 'Healthy',
                  value: healthy,
                  Icon: HeartPulse,
                  color: 'text-[#258b45]',
                  bg: 'bg-[#e7f6e5]',
                },
                {
                  label: 'Needs Attention',
                  value: needsAttention,
                  Icon: Leaf,
                  color: 'text-[#d98c18]',
                  bg: 'bg-[#fff5e3]',
                },
              ].map(({ label, value, Icon, color, bg }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-[16px] border border-[#dce8d5] bg-white p-3 shadow-sm dark:border-[#3c5944] dark:bg-[#203b2a]"
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${bg}`}>
                    <Icon className={`h-5 w-5 ${color}`} />
                  </span>
                  <div>
                    <p className="font-serif text-[23px] font-bold leading-none">
                      {value}
                    </p>
                    <p className="mt-1 text-xs text-[#617665] dark:text-[#c2d1c0]">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Main focused layout */}
            <div className="grid items-start gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
              {/* Left plant selector */}
              <aside className="rounded-[19px] border border-[#dce8d5] bg-white p-3 shadow-sm dark:border-[#3c5944] dark:bg-[#203b2a]">
                <div className="mb-3 flex items-center gap-2 px-1">
                  <Sprout size={19} className="text-[#278e48]" />
                  <h2 className="font-serif text-lg font-bold">
                    My Garden Plants
                  </h2>
                </div>

                <div className="space-y-2">
                  {items.map((item) => {
                    const active = selected?._id === item._id;

                    return (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => selectPlant(item._id)}
                        className={`flex w-full items-center gap-3 rounded-[13px] border p-2 text-left transition ${
                          active
                            ? 'border-[#4caa66] bg-[#edf8e8] dark:bg-[#31523a]'
                            : 'border-[#e2ebdd] bg-[#fbfdf8] hover:bg-[#f0f7eb] dark:border-[#426047] dark:bg-[#294432] dark:hover:bg-[#35533d]'
                        }`}
                      >
                        <img
                          src={plantImage(item)}
                          alt={item.plant?.name || 'Plant'}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/plant-placeholder.svg';
                          }}
                          className="h-[57px] w-[57px] shrink-0 rounded-[10px] object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold">
                            {item.nickname || item.plant?.name || 'Plant'}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-[#6d806f] dark:text-[#c6d3c2]">
                            {item.plant?.scientificName || item.plant?.name}
                          </p>
                          <div className="mt-1.5">
                            <StatusBadge status={item.healthStatus || 'unknown'} />
                          </div>
                        </div>

                        {active && (
                          <Check size={16} className="shrink-0 text-[#278e48]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <Link
                  href="/garden"
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#edf7e7] px-3 py-2.5 text-xs font-semibold text-[#246b38] hover:bg-[#e1f0d8]"
                >
                  View My Garden <ArrowRight size={14} />
                </Link>
              </aside>

              {/* Right focused detail */}
              {selected && (
                <main className="min-w-0 space-y-3">
                  <section className="overflow-hidden rounded-[19px] border border-[#dce8d5] bg-white shadow-sm dark:border-[#3c5944] dark:bg-[#203b2a]">
                    {/* Plant banner */}
                    <div className="relative h-[130px] overflow-hidden bg-[#eaf4e3] sm:h-[150px]">
                      <img
                        src={plantImage(selected)}
                        alt={plant?.name || 'Selected plant'}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/plant-placeholder.svg';
                        }}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#102c1d]/60 to-transparent" />
                      <div className="absolute bottom-3 left-4 text-white">
                        <p className="font-serif text-[27px] font-bold leading-tight">
                          {selected.nickname || plant?.name}
                        </p>
                        <p className="text-xs italic text-white/90">
                          {plant?.scientificName}
                        </p>
                      </div>
                      <div className="absolute right-3 top-3">
                        <StatusBadge status={selected.healthStatus || 'unknown'} />
                      </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex flex-wrap items-center gap-2 border-b border-[#e1eadc] px-4 py-3 dark:border-[#426047]">
                      {[
                        { id: 'care', label: 'Care Guide', Icon: BookOpen },
                        { id: 'seasonal', label: 'Seasonal Care', Icon: CalendarDays },
                        { id: 'tips', label: 'Tips & Weather', Icon: Lightbulb },
                      ].map(({ id, label, Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTab(id as Tab)}
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                            tab === id
                              ? 'bg-[#205c36] text-white'
                              : 'bg-[#f0f6ec] text-[#386448] hover:bg-[#e2efd9] dark:bg-[#31503a] dark:text-[#e0ecda]'
                          }`}
                        >
                          <Icon size={15} />
                          {label}
                        </button>
                      ))}

                      {plant?.slug && (
                        <Link
                          href={`/library/${plant.slug}`}
                          className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#dce8d5] px-3 py-2 text-xs font-semibold text-[#246b38] hover:bg-[#edf7e7] dark:text-[#c6ebc5]"
                        >
                          Full Guide <ArrowRight size={14} />
                        </Link>
                      )}
                    </div>

                    <div className="p-4">
                      {/* Care guide tab */}
                      {tab === 'care' && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {CARE_FIELDS.map(({ key, label, Icon, background, iconColor }) => {
                            const value = care?.[key];

                            if (!value) return null;

                            return (
                              <article
                                key={key}
                                className={`flex min-h-[105px] gap-3 rounded-[15px] p-3.5 ${background} dark:bg-[#294432]`}
                              >
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/65">
                                  <Icon className={`h-5 w-5 ${iconColor}`} />
                                </span>

                                <div>
                                  <h3 className="font-serif text-[17px] font-bold">
                                    {label}
                                  </h3>
                                  <p className="mt-1 text-xs leading-5 text-[#4d6753] dark:text-[#d2dfcd]">
                                    {key === 'temperature' ? formatTemperature(value) : value}
                                  </p>
                                </div>
                              </article>
                            );
                          })}

                          {!CARE_FIELDS.some(({ key }) => care?.[key]) && (
                            <p className="col-span-full text-sm text-[#6d806f]">
                              Care instructions are not available for this plant yet.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Seasonal care tab */}
                      {tab === 'seasonal' && (
                        <div className="space-y-4">
                          <div className="flex gap-3 rounded-[15px] bg-[#edf7e8] p-4 dark:bg-[#294432]">
                            <CalendarDays
                              size={23}
                              className="shrink-0 text-[#278e48]"
                            />
                            <div>
                              <h3 className="font-serif text-lg font-bold">
                                Through the Seasons
                              </h3>
                              <p className="mt-2 text-sm leading-6 text-[#4d6753] dark:text-[#d2dfcd]">
                                {care?.seasonalCare ||
                                  'Seasonal care instructions are not available yet.'}
                              </p>
                            </div>
                          </div>

                          {!!care?.growthStages?.length && (
                            <div>
                              <h3 className="mb-3 flex items-center gap-2 font-serif text-lg font-bold">
                                <Sprout size={19} className="text-[#278e48]" />
                                Growth Stages
                              </h3>
                              <div className="flex flex-wrap gap-2">
                                {care.growthStages.map((stage, index) => (
                                  <span
                                    key={`${stage}-${index}`}
                                    className="rounded-full border border-[#dce8d5] bg-[#f6faf2] px-3 py-2 text-xs font-medium dark:border-[#426047] dark:bg-[#294432]"
                                  >
                                    {index + 1}. {stage}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Tips and weather tab */}
                      {tab === 'tips' && (
                        <div className="space-y-4">
                          <div className="rounded-[15px] bg-[#edf7e8] p-4 dark:bg-[#294432]">
                            <h3 className="flex items-center gap-2 font-serif text-lg font-bold">
                              <Lightbulb size={19} className="text-[#278e48]" />
                              Plant Care Tips
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-[#4d6753] dark:text-[#d2dfcd]">
                              {plant?.description ||
                                'Follow the watering, sunlight and soil guidance for this plant.'}
                            </p>

                            {care?.watering && (
                              <p className="mt-3 text-xs leading-5">
                                <strong>Watering:</strong> {care.watering}
                              </p>
                            )}

                            {care?.sunlight && (
                              <p className="mt-2 text-xs leading-5">
                                <strong>Sunlight:</strong> {care.sunlight}
                              </p>
                            )}
                          </div>

                          <div className="rounded-[15px] border border-[#dce8d5] bg-[#fbfdf8] p-4 dark:border-[#426047] dark:bg-[#294432]">
                            <h3 className="flex items-center gap-2 font-serif text-lg font-bold">
                              <CloudSun size={20} className="text-[#d99518]" />
                              Today's Weather Advice
                            </h3>

                            {weather.loading && !weather.data ? (
                              <p className="mt-2 text-sm">Loading weather advice...</p>
                            ) : weather.data?.advice?.length ? (
                              <ul className="mt-3 space-y-2">
                                {weather.data.advice.map((advice, index) => (
                                  <li
                                    key={index}
                                    className="flex items-start gap-2 text-sm leading-6 text-[#4d6753] dark:text-[#d2dfcd]"
                                  >
                                    <Check
                                      size={16}
                                      className="mt-1 shrink-0 text-[#278e48]"
                                    />
                                    {advice}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-2 text-sm text-[#6d806f] dark:text-[#c2d1c0]">
                                No weather-based advice is available right now.
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </section>

                  {/* Bottom quick links */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-[#dce8d5] bg-[#edf7e8] px-4 py-3 dark:border-[#426047] dark:bg-[#294432]">
                    <div className="flex items-center gap-2">
                      <Leaf size={18} className="text-[#278e48]" />
                      <p className="text-xs font-medium">
                        A little care every day helps your garden thrive.
                      </p>
                    </div>

                    <Link
                      href="/reminders"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#246b38] dark:text-[#c6ebc5]"
                    >
                      View Care Reminders <ArrowRight size={14} />
                    </Link>
                  </div>
                </main>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

