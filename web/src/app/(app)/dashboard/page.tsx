
'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  CloudSun,
  Droplets,
  Leaf,
  MessageCircle,
  Plus,
  Sprout,
  Stethoscope,
} from 'lucide-react';
import { api, fmtDate, useFetch } from '@/lib/client';
import { ErrorNote, Spinner, StatusBadge } from '@/components/ui';

const STATUS: Record<string, { label: string; color: string }> = {
  healthy: { label: 'Healthy', color: '#69be60' },
  needs_attention: { label: 'Needs attention', color: '#ffb52c' },
  diseased: { label: 'Diseased', color: '#e56559' },
  unknown: { label: 'Not checked', color: '#aab5aa' },
};

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?w=500&fit=crop',
  'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?w=500&fit=crop',
  'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500&fit=crop',
];

const panel =
  'rounded-[22px] border border-[#e5ebe2] bg-white shadow-[0_4px_20px_rgba(22,52,31,0.055)] dark:border-[#385340] dark:bg-[#203729]';

const heading =
  'font-serif text-[20px] font-bold tracking-tight text-[#193c28] dark:text-[#f4f7ee]';

function plantName(plant: any) {
  return plant?.nickname || plant?.plant?.name || 'My Plant';
}

function plantImage(plant: any, index: number) {
  return (
    plant?.imageUrl ||
    plant?.image ||
    plant?.photo ||
    plant?.plant?.imageUrl ||
    FALLBACK_IMAGES[index % FALLBACK_IMAGES.length]
  );
}

function plantStatus(status: string) {
  return STATUS[status] || STATUS.unknown;
}

function PlantArtwork() {
  return (
    <svg
      viewBox="0 0 300 190"
      className="mx-auto h-[170px] w-full max-w-[290px]"
      role="img"
      aria-label="Illustration of a leafy green plant in a decorative pot"
    >
      <circle cx="150" cy="90" r="85" fill="#d4e7c9" />
      <ellipse cx="150" cy="174" rx="91" ry="8" fill="#b4cba8" opacity=".5" />

      <g fill="none" stroke="#397d3e" strokeWidth="4" strokeLinecap="round">
        <path d="M150 132 Q149 70 150 28" />
        <path d="M150 125 Q109 80 85 62" />
        <path d="M150 112 Q185 67 214 50" />
        <path d="M150 98 Q112 55 112 30" />
        <path d="M150 104 Q181 48 185 24" />
      </g>

      <g fill="#4c9a47" stroke="#30763b" strokeWidth="1.5">
        <path d="M150 62 Q108 52 124 10 Q155 17 150 62Z" />
        <path d="M150 72 Q163 20 205 14 Q210 55 150 72Z" />
        <path d="M139 96 Q88 96 68 53 Q108 34 139 96Z" />
        <path d="M158 100 Q186 52 233 64 Q226 106 158 100Z" />
        <path d="M142 119 Q91 124 75 96 Q108 77 142 119Z" />
        <path d="M159 120 Q188 90 224 110 Q206 140 159 120Z" />
      </g>

      <g fill="#8ac16f" opacity=".65">
        <path d="M150 62 Q125 35 124 10 Q155 17 150 62Z" />
        <path d="M150 72 Q180 28 205 14 Q210 55 150 72Z" />
        <path d="M139 96 Q99 66 68 53 Q108 34 139 96Z" />
      </g>

      <path d="M106 126 L194 126 L183 176 Q150 189 117 176Z" fill="#e5b77d" />
      <ellipse cx="150" cy="127" rx="44" ry="9" fill="#f3d5a9" />
      <ellipse cx="150" cy="128" rx="35" ry="5" fill="#71543b" />
      <path
        d="M119 145 L133 158 L149 145 L164 158 L180 145"
        fill="none"
        stroke="#c58e55"
        strokeWidth="3"
        opacity=".75"
      />

      <g fill="#d7a349">
        <path d="M54 36 L57 45 L66 48 L57 51 L54 60 L51 51 L42 48 L51 45Z" />
        <path d="M248 36 L250 43 L257 45 L250 48 L248 55 L245 48 L238 45 L245 43Z" />
      </g>

      <g transform="translate(225 125) rotate(25)">
        <rect x="0" y="0" width="9" height="44" rx="4" fill="#b77c3c" />
        <path d="M-4 0 L-8 -24 Q4 -39 17 -24 L13 0Z" fill="#455c55" />
      </g>

      <path d="M65 171 Q80 157 93 171 Q79 182 65 171Z" fill="#65a85a" />
      <path d="M206 173 Q222 154 239 170 Q222 182 206 173Z" fill="#65a85a" />
    </svg>
  );
}

export default function Dashboard() {
  const { data, loading, error, reload } =
    useFetch<any>('/api/dashboard');

  const [selectedId, setSelectedId] = useState('');
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorNote message={error} />;
  if (!data) return null;

  const plants: any[] = Array.isArray(data.plants)
    ? data.plants
    : [];

  const reminders: any[] = data.reminders || [];
  const diagnoses: any[] = data.recentDiagnoses || [];
  const health = data.health || {};
  const weather = data.weather;

  const selected =
    plants.find((p) => String(p._id) === selectedId) ||
    plants[0] ||
    null;

  const selectedIndex = Math.max(
    0,
    plants.findIndex((p) => String(p._id) === String(selected?._id))
  );

  const total = data.totals?.plants || 0;
  const healthy = health.healthy || 0;
  const pending = data.totals?.pendingReminders || 0;

  const percent = total
    ? Math.round((healthy / total) * 100)
    : 0;

  const firstName =
    (data.user?.name || 'Gardener').trim().split(' ')[0];

  const date = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const currentStatus = plantStatus(
    selected?.healthStatus || 'unknown'
  );

  const selectedReminder = selected
    ? reminders.find(
        (r: any) =>
          String(r.garden?._id || r.garden) ===
          String(selected._id)
      )
    : null;

  async function markDone(id: string) {
    setBusyId(id);
    setActionError('');

    try {
      await api(`/api/reminders/${id}`, {
        method: 'PATCH',
        json: { status: 'done' },
      });
      reload();
    } catch {
      setActionError('Unable to update reminder. Please try again.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div className="mx-auto max-w-[1600px] pb-5">

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_350px]">

        {/* MAIN CONTENT */}
        <main className="min-w-0 space-y-4">

          {/* SINGLE WELCOME HEADER */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
            <div>
              <h1 className="font-serif text-[27px] font-bold leading-tight text-[#193c28] dark:text-white sm:text-[32px]">
                Welcome Back,{' '}
                <span className="text-[#538d50]">
                  {firstName}!
                </span>{' '}
                <span aria-hidden="true">👋</span>
              </h1>

              <p className="mt-2 flex items-center gap-2 text-xs text-[#7c8c7c] dark:text-[#b6c9b5]">
                <CalendarDays className="h-4 w-4" />
                {date}
              </p>
            </div>

            <Link
              href="/reminders"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#e3eae0] bg-white text-[#315b39] dark:border-[#426047] dark:bg-[#263f2f] dark:text-white"
              aria-label="Open care reminders"
            >
              <Bell className="h-5 w-5" />
              {pending > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-[#df7056] px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {pending > 9 ? '9+' : pending}
                </span>
              )}
            </Link>
          </div>

          {/* FEATURED PLANT */}
          <section className={`${panel} relative overflow-hidden p-4`}>
            <Leaf
              className="pointer-events-none absolute -right-6 -top-9 h-36 w-36 rotate-[-25deg] text-[#dcebd7] opacity-60 dark:opacity-10"
              strokeWidth={0.7}
              aria-hidden="true"
            />

            <div className="relative flex flex-col gap-4 sm:flex-row">
              <div className="h-[170px] w-full shrink-0 overflow-hidden rounded-[18px] bg-[#e8f0e3] sm:w-[185px]">
                {selected ? (
                  <img
                    src={plantImage(selected, selectedIndex)}
                    alt={plantName(selected)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Sprout className="h-16 w-16 text-[#669663]" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#71966b]">
                  Featured plant
                </p>

                <h2 className="mt-1 font-serif text-[24px] font-bold text-[#193c28] dark:text-white">
                  {selected ? plantName(selected) : 'Your Garden'}
                </h2>

                <p className="truncate text-xs italic text-[#849084] dark:text-[#b6c8b5]">
                  {selected?.plant?.scientificName ||
                    selected?.plant?.name ||
                    'Add your first plant'}
                </p>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="flex min-h-[100px] flex-col items-center justify-center rounded-2xl bg-[#153e2c] p-2 text-center text-white">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#4d914a]">
                      <Sprout className="h-5 w-5" />
                    </span>
                    <p className="mt-2 text-[11px] font-bold leading-tight">
                      {selected ? currentStatus.label : 'No plants'}
                    </p>
                    <p className="mt-1 text-[10px] text-white/75">
                      Plant status
                    </p>
                  </div>

                  <div className="flex min-h-[100px] flex-col items-center justify-center rounded-2xl bg-[#edf4e9] p-2 text-center dark:bg-[#304b38]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d9eff8] text-[#348cb0]">
                      <Droplets className="h-5 w-5" />
                    </span>
                    <p className="mt-2 text-[11px] font-bold text-[#1e422c] dark:text-white">
                      {selectedReminder
                        ? fmtDate(selectedReminder.dueDate)
                        : 'No task'}
                    </p>
                    <p className="mt-1 text-[10px] text-[#758774] dark:text-[#d0dfcc]">
                      Next care task
                    </p>
                  </div>

                  <div className="flex min-h-[100px] flex-col items-center justify-center rounded-2xl bg-[#edf4e9] p-2 text-center dark:bg-[#304b38]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff3d2] text-[#e1a02c]">
                      <CloudSun className="h-5 w-5" />
                    </span>
                    <p className="mt-2 text-sm font-bold text-[#1e422c] dark:text-white">
                      {weather
                        ? `${Math.round(weather.temperature)}°C`
                        : '—'}
                    </p>
                    <p className="mt-1 text-[10px] text-[#758774] dark:text-[#d0dfcc]">
                      Local weather
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* HEALTH + REMINDERS */}
          <div className="grid gap-4 lg:grid-cols-2">

            <section className={`${panel} p-4`}>
              <h2 className={`${heading} flex items-center gap-2`}>
                <Leaf className="h-5 w-5 text-[#518e4e]" />
                Garden Health
              </h2>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
                <div
                  className="flex h-[125px] w-[125px] shrink-0 items-center justify-center rounded-full p-[10px]"
                  style={{
                    background: `conic-gradient(#579854 ${percent}%, #e3eddd ${percent}% 100%)`,
                  }}
                  role="img"
                  aria-label={`${percent}% of your plants are healthy`}
                >
                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white dark:bg-[#203729]">
                    <span className="font-serif text-[31px] font-bold text-[#193c28] dark:text-white">
                      {percent}%
                    </span>
                    <span className="text-[10px] text-[#799177]">
                      Healthy
                    </span>
                  </div>
                </div>

                <div className="min-w-[125px] flex-1 space-y-3">
                  {Object.entries(STATUS).map(([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex items-center gap-2 text-[#708170] dark:text-[#d0dfcc]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: value.color }}
                        />
                        {value.label}
                      </span>
                      <span className="font-bold text-[#244b30] dark:text-white">
                        {health[key] || 0}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <p className="mt-4 rounded-xl bg-[#eaf3e4] px-3 py-2.5 text-[11px] text-[#417443] dark:bg-[#35543c] dark:text-[#d9f0d2]">
                {total === 0
                  ? 'Add your first plant to track its health.'
                  : `${healthy} of ${total} plants are healthy.`}
              </p>
            </section>

            <section className={`${panel} p-4`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className={`${heading} flex items-center gap-2`}>
                  <Bell className="h-5 w-5 text-[#518e4e]" />
                  Care Reminders
                </h2>

                <Link
                  href="/reminders"
                  className="flex items-center gap-1 text-xs font-semibold text-[#376c3d] dark:text-[#d4edce]"
                >
                  View All
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {actionError && (
                <p role="alert" className="mt-2 text-xs text-red-600">
                  {actionError}
                </p>
              )}

              <div className="mt-4 space-y-2">
                {reminders.length === 0 ? (
                  <p className="rounded-xl bg-[#f1f6ee] p-4 text-xs text-[#738573] dark:bg-[#304b38] dark:text-[#d5e7d1]">
                    No upcoming reminders.
                  </p>
                ) : (
                  reminders.slice(0, 3).map((r: any) => (
                    <div
                      key={String(r._id)}
                      className="flex items-center gap-2 rounded-xl bg-[#f2f6ef] p-2.5 dark:bg-[#304b38]"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dfefd7] text-[#4b9149]">
                        <Droplets className="h-5 w-5" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#1e422c] dark:text-white">
                          {r.title}
                        </p>
                        <p className={`mt-1 text-[10px] ${
                          r.overdue
                            ? 'text-red-600 dark:text-red-300'
                            : 'text-[#7e8e7e] dark:text-[#d0dfcc]'
                        }`}>
                          {r.overdue ? 'Overdue · ' : 'Due '}
                          {fmtDate(r.dueDate)}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={busyId === String(r._id)}
                        onClick={() => markDone(String(r._id))}
                        className="flex shrink-0 items-center gap-1 rounded-full bg-[#e0edc4] px-3 py-2 text-[11px] font-semibold text-[#315d35] transition hover:bg-[#d1e6ae] disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Done
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* RECENT CHECKS + QUICK ACTIONS */}
          <div className="grid gap-4 lg:grid-cols-2">

            <section className={`${panel} p-4`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className={`${heading} flex items-center gap-2`}>
                  <Stethoscope className="h-5 w-5 text-[#518e4e]" />
                  Recent Plant Checks
                </h2>

                <Link
                  href="/doctor"
                  className="flex items-center gap-1 text-xs font-semibold text-[#376c3d] dark:text-[#d4edce]"
                >
                  Plant Doctor
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-3 space-y-2">
                {diagnoses.length === 0 ? (
                  <p className="rounded-xl bg-[#f2f6ef] p-4 text-xs text-[#758675] dark:bg-[#304b38] dark:text-[#d5e7d1]">
                    No plant checks yet.
                  </p>
                ) : (
                  diagnoses.slice(0, 3).map((d: any) => (
                    <div
                      key={String(d._id)}
                      className="flex items-center gap-2.5 rounded-xl bg-[#f3f7f0] p-2 dark:bg-[#304b38]"
                    >
                      {d.imagePath ? (
                        <img
                          src={`/api/diagnoses/${d._id}/image`}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e0efd9]">
                          <Leaf className="h-5 w-5 text-[#528f50]" />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#20442d] dark:text-white">
                          {d.plantPrediction || 'Plant check'}
                        </p>
                        <p className="mt-1 text-[10px] text-[#849484] dark:text-[#c6d9c3]">
                          {fmtDate(d.createdAt)}
                        </p>
                      </div>

                      <StatusBadge status={d.healthStatus} />
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className={`${panel} p-4`}>
              <h2 className={`${heading} flex items-center gap-2`}>
                <Sprout className="h-5 w-5 text-[#518e4e]" />
                Quick Actions
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {[
                  {
                    href: '/doctor',
                    label: 'Plant Doctor',
                    icon: Stethoscope,
                  },
                  {
                    href: '/assistant',
                    label: 'AI Assistant',
                    icon: MessageCircle,
                  },
                  {
                    href: '/library',
                    label: 'Plant Library',
                    icon: BookOpen,
                  },
                ].map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="flex min-h-[130px] flex-col items-center justify-center gap-3 rounded-2xl bg-[#edf4e8] p-2 text-center transition hover:-translate-y-0.5 hover:bg-[#dfeeda] dark:bg-[#304b38] dark:hover:bg-[#3c5b43]"
                  >
                    <Icon className="h-7 w-7 text-[#3a7b41] dark:text-[#c5e4bd]" />
                    <span className="text-xs font-semibold leading-5 text-[#21472d] dark:text-white">
                      {label}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </main>

        {/* RIGHT PLANT MANAGEMENT PANEL */}
        <aside className="flex min-w-0 flex-col overflow-hidden rounded-[22px] bg-[#e0eed7] dark:bg-[#2a4833]">

          {/* NEW PLANT ILLUSTRATION */}
          <div className="bg-[linear-gradient(145deg,#e8f4df,#d8eacb)] px-5 pb-5 pt-3 dark:bg-none dark:bg-[#35563c]">
            <PlantArtwork />

            <h2 className="text-center font-serif text-[23px] font-bold text-[#1d482d] dark:text-white">
              Grow your green space
            </h2>

            <p className="mt-1 text-center text-xs text-[#6a8765] dark:text-[#d0e6c9]">
              Every new plant is a new beginning.
            </p>

            <Link
              href="/garden"
              className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#ed831c] px-5 text-sm font-bold text-white shadow-[0_5px_14px_rgba(221,122,26,0.16)] transition hover:bg-[#d96e0d]"
            >
              <Plus className="h-5 w-5" />
              Add New Plant
            </Link>
          </div>

          {/* PLANT LIST */}
          <div className="flex min-h-[420px] flex-1 flex-col bg-[#103c28] p-4 text-white dark:bg-[#153d2b]">

            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-[22px] font-bold">
                <Sprout className="h-5 w-5 text-[#a5d89b]" />
                My Plants
              </h2>

              <Link
                href="/garden"
                className="flex items-center gap-1 text-xs font-semibold text-[#ffb13b]"
              >
                See All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {plants.length === 0 ? (
              <div className="rounded-xl border border-white/15 p-5 text-center">
                <Sprout className="mx-auto h-10 w-10 text-[#a5d89b]" />
                <p className="mt-3 text-xs text-white/80">
                  Add your first plant to begin.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {plants.slice(0, 6).map((p: any, index: number) => {
                  const active =
                    String(selected?._id) === String(p._id);

                  const status = plantStatus(p.healthStatus);

                  return (
                    <button
                      key={String(p._id)}
                      type="button"
                      onClick={() => setSelectedId(String(p._id))}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-white/35 bg-white/20'
                          : 'border-white/15 bg-white/[0.055] hover:bg-white/10'
                      }`}
                    >
                      <img
                        src={plantImage(p, index)}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">
                          {plantName(p)}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/80">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: status.color }}
                          />
                          {status.label}
                        </p>
                      </div>

                      <ChevronRight className="h-4 w-4 shrink-0 text-white/70" />
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-auto pt-5">
              <div className="rounded-xl border border-white/15 bg-white/[0.07] p-4">
                <h3 className="flex items-center gap-2 font-serif text-base font-bold">
                  <Leaf className="h-5 w-5 text-[#b2dda8]" />
                  Your green space
                </h3>

                <p className="mt-2 text-xs leading-6 text-white/80">
                  {total} plant{total === 1 ? '' : 's'} in your garden.
                  {' '}
                  {healthy} currently marked healthy.
                </p>

                <Link
                  href="/garden"
                  className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-[#dcefbf]"
                >
                  Manage Garden
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
