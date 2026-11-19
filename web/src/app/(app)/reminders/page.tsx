'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle, BellRing, CalendarDays, Check,
  CheckCircle2, Cloud, CloudRain, CloudSun,
  Droplets, Info, Leaf, MapPin, Plus, Scissors,
  SkipForward, Sprout, Sun, Thermometer,
  Trash2, Wind, X
} from 'lucide-react';
import { api, fmtDate, toInputDate, useFetch } from '@/lib/client';
import { Empty, ErrorNote, Field, Notice, Spinner } from '@/components/ui';

type Reminder = {
  _id: string;
  title: string;
  type?: string;
  dueDate: string;
  updatedAt?: string;
  overdue?: boolean;
  repeatEveryDays?: number;
  weatherNote?: string;
};

type GardenItem = {
  _id: string;
  nickname?: string;
  plant?: { name?: string };
};

type Weather = {
  temperature: number;
  humidity: number;
  rainfallMm: number;
  rainTodayMm: number;
  rainChanceToday: number | null;
  maxToday: number | null;
  minToday: number | null;
  windKph: number;
  condition: string;
  fetchedAt: string;
};

type WeatherResponse = {
  location: {
    city?: string;
    region?: string;
    country?: string;
  } | null;
  weather: Weather | null;
  advice: string[];
};

const TYPES = ['watering', 'fertilizer', 'pruning', 'other'];

function TaskIcon({ type }: { type?: string }) {
  if (type === 'watering') return <Droplets size={22} />;
  if (type === 'fertilizer') return <Sprout size={22} />;
  if (type === 'pruning') return <Scissors size={22} />;
  return <Leaf size={22} />;
}

function WeatherIcon({ condition }: { condition: string }) {
  const c = condition.toLowerCase();
  if (/rain|drizzle|shower|thunder/.test(c))
    return <CloudRain size={51} className="text-[#d8f2ff]" />;
  if (/clear|sun/.test(c))
    return <Sun size={51} className="text-[#ffdc40]" />;
  if (/cloud|overcast/.test(c))
    return <CloudSun size={51} className="text-[#ffe57a]" />;
  return <Cloud size={51} />;
}

export default function RemindersPage() {
  const pending = useFetch<{ items: Reminder[] }>('/api/reminders?status=pending');
  const done = useFetch<{ items: Reminder[] }>('/api/reminders?status=done');
  const garden = useFetch<{ items: GardenItem[] }>('/api/garden');
  const weather = useFetch<WeatherResponse>('/api/weather');

  const [show, setShow] = useState(false);
  const [f, setF] = useState({
    gardenId: '',
    type: 'watering',
    title: '',
    dueDate: toInputDate(new Date()),
    repeatEveryDays: 0,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const reloadAll = () => {
    pending.reload();
    done.reload();
  };

  useEffect(() => {
    let active = true;
    async function sync() {
      try {
        await api('/api/reminders/sync', { method: 'POST' });
        if (active) {
          pending.reload();
          done.reload();
        }
      } catch (err: unknown) {
        if (active) setError(
          err instanceof Error ? err.message : 'Could not sync reminders.'
        );
      }
    }
    void sync();
    return () => { active = false; };
  }, []);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/reminders', { json: f });
      setShow(false);
      setF({
        gardenId: '',
        type: 'watering',
        title: '',
        dueDate: toInputDate(new Date()),
        repeatEveryDays: 0,
      });
      reloadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not create reminder.');
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id: string, status: string) {
    setError('');
    setActionId(id);
    try {
      await api(`/api/reminders/${id}`, {
        method: 'PATCH',
        json: { status },
      });
      reloadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update reminder.');
    } finally {
      setActionId(null);
    }
  }

  async function remove(id: string) {
    setError('');
    setActionId(id);
    try {
      await api(`/api/reminders/${id}`, { method: 'DELETE' });
      reloadAll();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not delete reminder.');
    } finally {
      setActionId(null);
    }
  }

  const upcoming = pending.data?.items ?? [];
  const completed = done.data?.items ?? [];
  const overdue = upcoming.filter(r => r.overdue).length;
  const w = weather.data?.weather;
  const advice = weather.data?.advice ?? [];
  const loc = weather.data?.location;
  const locationName = [loc?.city, loc?.region].filter(Boolean).join(', ') || 'Your saved location';

  const card = 'rounded-[22px] border border-[#e1e8d6] bg-[#fffdf5] shadow-[0_7px_18px_rgba(27,59,29,0.09)] dark:border-[#49654b] dark:bg-[#294331]';
  const heading = 'font-serif font-bold tracking-tight text-[#173b27] dark:text-[#f1f7e9]';

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f9f9ef] px-0 pb-5 text-[#173b27] dark:bg-[#192d20] dark:text-[#f1f7e9]">

      {/* Botanical corner decoration */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-12 -top-12 rotate-[-25deg] text-[100px] opacity-35">
        🍃
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 rotate-[30deg] text-[100px] opacity-35">
        🍃
      </div>

      {/* Compact header */}
      <header className="relative mb-4 flex flex-wrap items-center justify-between gap-3 px-2 py-2 sm:px-3">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e3f1d0] text-[#178338] shadow-sm">
            <BellRing size={30} />
          </div>
          <div>
            <h1 className={`${heading} text-[27px] sm:text-[35px]`}>
              Reminders & Weather
            </h1>
            <p className="text-xs text-[#5d785e] dark:text-[#c6d7c3] sm:text-sm">
              Your garden care planner with real weather insights.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={!garden.data?.items.length}
          onClick={() => setShow(!show)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#276e43] to-[#104b29] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
        >
          {show ? <X size={17} /> : <Plus size={17} />}
          {show ? 'Close form' : 'New reminder'}
        </button>
      </header>

      <ErrorNote message={error} />

      {garden.data && garden.data.items.length === 0 && (
        <div className="my-3">
          <Notice>
            Add a plant to My Garden first. Starter reminders are created automatically.
          </Notice>
        </div>
      )}

      {/* Top row: weather + statistics */}
      <div className="relative mb-3 grid gap-3 lg:grid-cols-[1.12fr_1fr]">

        {/* Botanical weather */}
        <section className="relative flex min-h-[195px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#164e2a] p-5 text-white shadow-lg">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-90 saturate-125"
            style={{ backgroundImage: "url('/plants/mint.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#073c20]/95 via-[#124f29]/65 to-[#14542a]/10" />

          <div className="relative flex items-center gap-2 text-sm font-bold">
            <MapPin size={17} />
            {locationName}
          </div>

          {weather.loading && !weather.data ? (
            <p className="relative py-8 text-sm">Loading local weather...</p>
          ) : w ? (
            <>
              <div className="relative flex flex-wrap items-center gap-4 py-3">
                <WeatherIcon condition={w.condition} />
                <div>
                  <p className="text-[42px] font-bold leading-none sm:text-[48px]">
                    {w.temperature}°C
                  </p>
                  <p className="mt-1 text-sm">{w.condition}</p>
                </div>

                <div className="ml-auto flex gap-3 border-l border-white/30 pl-4 text-sm">
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5">
                      <Thermometer size={17} className="text-[#ffdf6c]" />
                      {w.maxToday == null ? '—' : `${w.maxToday}°C`} High
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Thermometer size={17} className="text-[#c6eafc]" />
                      {w.minToday == null ? '—' : `${w.minToday}°C`} Low
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative grid grid-cols-3 gap-2 border-t border-white/30 pt-3 text-xs sm:text-sm">
                <span className="flex items-center gap-1.5">
                  <Droplets size={17} />
                  Humidity {w.humidity}%
                </span>
                <span className="flex items-center gap-1.5">
                  <Wind size={17} />
                  Wind {w.windKph} km/h
                </span>
                <span className="flex items-center gap-1.5">
                  <CloudRain size={17} />
                  Rain {w.rainTodayMm} mm
                </span>
              </div>
            </>
          ) : (
            <div className="relative py-7">
              <CloudSun size={38} />
              <p className="mt-2 font-semibold">Weather unavailable</p>
              <p className="mt-1 text-xs text-white/80">
                Set your location in My Profile or try again later.
              </p>
            </div>
          )}
        </section>

        {/* Overview next to weather */}
        <section className={`${card} relative flex flex-col justify-center overflow-hidden p-4`}>
          <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-6 text-6xl opacity-20">
            🍃
          </div>

          <h2 className={`${heading} relative mb-4 flex items-center gap-2 text-[22px]`}>
            <Sprout size={24} className="text-[#318a2b]" />
            Garden Care Overview
          </h2>

          <div className="relative grid grid-cols-3 gap-2.5">
            <div className="rounded-[18px] bg-[#edf6df] px-3 py-5 text-center dark:bg-[#3b5a3f]">
              <CalendarDays size={27} className="mx-auto mb-2 text-[#27812e]" />
              <p className="text-3xl font-bold">{upcoming.length}</p>
              <p className="text-xs">Upcoming</p>
            </div>

            <div className="rounded-[18px] bg-[#fff0e0] px-3 py-5 text-center text-[#633d18] dark:bg-[#634c36] dark:text-white">
              <AlertTriangle size={27} className="mx-auto mb-2 text-[#d58b15]" />
              <p className="text-3xl font-bold">{overdue}</p>
              <p className="text-xs">Overdue</p>
            </div>

            <div className="rounded-[18px] bg-[#eaf5df] px-3 py-5 text-center dark:bg-[#3b5a3f]">
              <CheckCircle2 size={27} className="mx-auto mb-2 text-[#268a35]" />
              <p className="text-3xl font-bold">{completed.length}</p>
              <p className="text-xs">Completed</p>
            </div>
          </div>
        </section>
      </div>

      {/* New reminder */}
      {show && (
        <form
          onSubmit={create}
          className={`${card} mb-4 grid gap-3 p-5 sm:grid-cols-2`}
        >
          <h2 className={`${heading} sm:col-span-2 text-xl`}>
            Create a New Reminder
          </h2>

          <Field label="Plant">
            <select
              className="input"
              required
              value={f.gardenId}
              onChange={e => setF({ ...f, gardenId: e.target.value })}
            >
              <option value="">Choose a plant</option>
              {garden.data?.items.map(g => (
                <option key={g._id} value={g._id}>
                  {g.nickname || g.plant?.name || 'My plant'}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Type">
            <select
              className="input"
              value={f.type}
              onChange={e => setF({ ...f, type: e.target.value })}
            >
              {TYPES.map(type => (
                <option key={type} value={type}>
                  {type[0].toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Title (optional)">
            <input
              className="input"
              maxLength={120}
              value={f.title}
              placeholder="e.g. Water Mint"
              onChange={e => setF({ ...f, title: e.target.value })}
            />
          </Field>

          <Field label="Due date">
            <input
              className="input"
              type="date"
              required
              value={f.dueDate}
              onChange={e => setF({ ...f, dueDate: e.target.value })}
            />
          </Field>

          <Field label="Repeat every (days)" hint="0 means one-time.">
            <input
              className="input"
              type="number"
              min={0}
              max={365}
              value={f.repeatEveryDays}
              onChange={e => setF({
                ...f,
                repeatEveryDays: Number(e.target.value)
              })}
            />
          </Field>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#22643b] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              {busy ? 'Saving...' : 'Save reminder'}
            </button>
            <button
              type="button"
              onClick={() => setShow(false)}
              className="rounded-xl border border-[#cddbc5] px-4 py-2.5 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Main content */}
      <div className="relative grid items-start gap-3 xl:grid-cols-[minmax(0,1.55fr)_minmax(270px,0.95fr)]">

        {/* Reminder list */}
        <section className={`${card} min-w-0 p-4`}>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className={`${heading} flex items-center gap-2 text-[22px] sm:text-[25px]`}>
              <CalendarDays size={26} className="text-[#328d27]" />
              Upcoming Reminders
            </h2>
            <span className="rounded-full bg-[#e9f4d8] px-3 py-1 text-xs font-bold text-[#366e34]">
              {upcoming.length} tasks
            </span>
          </div>

          {pending.loading && !pending.data ? (
            <Spinner />
          ) : upcoming.length === 0 ? (
            <Empty title="You're all caught up" />
          ) : (
            <ul className="space-y-2">
              {upcoming.map(r => (
                <li
                  key={r._id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-[17px] border px-3 py-2.5 ${
                    r.overdue
                      ? 'border-[#f3deda] bg-[#fff0ed] dark:bg-[#59413d]'
                      : 'border-[#e7eadc] bg-[#fafaf2] dark:border-[#587059] dark:bg-[#38503c]'
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-[#e7f2d7] text-[#22812d]">
                      <TaskIcon type={r.type} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-bold">{r.title}</p>
                      <p className={`mt-0.5 text-xs ${
                        r.overdue ? 'text-red-600' : 'text-[#5f765f] dark:text-[#d4e4ce]'
                      }`}>
                        {r.overdue ? 'Overdue · Was due ' : 'Due '}
                        {fmtDate(r.dueDate)}
                        {r.repeatEveryDays && r.repeatEveryDays > 0
                          ? ` · Every ${r.repeatEveryDays} days`
                          : ''}
                      </p>
                      {r.weatherNote && (
                        <p className="mt-1 text-xs text-[#a36e21] dark:text-[#f3d69d]">
                          {r.weatherNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={actionId !== null}
                      onClick={() => void setStatus(r._id, 'done')}
                      className="inline-flex items-center gap-1 rounded-full bg-gradient-to-b from-[#32813f] to-[#14502b] px-3 py-1.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
                    >
                      <Check size={14} />
                      Done
                    </button>

                    <button
                      type="button"
                      disabled={actionId !== null}
                      onClick={() => void setStatus(r._id, 'skipped')}
                      className="inline-flex items-center gap-1 rounded-full border border-[#cdd9c4] bg-[#fffdf6] px-3 py-1.5 text-xs font-semibold text-[#24442b] disabled:opacity-50"
                    >
                      <SkipForward size={14} />
                      Skip
                    </button>

                    <button
                      type="button"
                      disabled={actionId !== null}
                      aria-label={`Delete ${r.title}`}
                      onClick={() => void remove(r._id)}
                      className="rounded-full border border-[#cdd9c4] bg-[#fffdf6] p-1.5 text-[#24442b] disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Botanical insight */}
        <aside className="relative min-h-[230px] overflow-hidden rounded-[22px] border border-[#d6e7c8] bg-gradient-to-br from-[#f2f8e4] via-[#f7faeb] to-[#dcefc8] p-5 shadow-sm dark:border-[#4f7050] dark:from-[#31513b] dark:to-[#294331]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-6 -top-7 rotate-[20deg] text-[95px] opacity-40">
            🍃
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-4 rotate-[-30deg] text-[105px] opacity-45">
            🍃
          </div>

          <h2 className={`${heading} relative mb-4 flex items-center gap-2 text-[24px]`}>
            <Sprout size={26} className="text-[#328d27]" />
            Garden Insight
          </h2>

          <div className="relative rounded-[18px] border border-white/80 bg-[#fffdf5]/80 p-4 text-[#28462e] shadow-sm dark:border-[#557459] dark:bg-[#36523c] dark:text-white">
            {weather.loading && !weather.data ? (
              <p className="text-sm">Loading weather advice...</p>
            ) : advice.length ? (
              <div className="space-y-3">
                {advice.map((tip, i) => (
                  <p key={i} className="flex items-start gap-2 text-sm leading-6">
                    <Check size={18} className="mt-1 shrink-0 text-[#27843c]" />
                    {tip}
                  </p>
                ))}
              </div>
            ) : (
              <p className="flex items-start gap-2 text-sm leading-6">
                <Check size={19} className="mt-1 shrink-0 text-[#27843c]" />
                {w
                  ? 'No special weather warnings from the care advisor right now. Follow your regular plant-care schedule.'
                  : 'Set your location in My Profile to receive weather-based garden advice.'}
              </p>
            )}

            {w && (
              <p className="mt-4 flex items-center gap-2 border-t border-[#dce6d5] pt-3 text-xs text-[#6a8169] dark:text-[#d3e5cf]">
                <Info size={15} />
                Based on your latest available weather data.
              </p>
            )}
          </div>
        </aside>
      </div>

      {/* Compact completed section */}
      {completed.length > 0 && (
        <details className={`${card} relative mt-4 overflow-hidden px-5 py-4`}>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-9 right-5 text-7xl opacity-20">
            🍃
          </div>

          <summary className="relative cursor-pointer text-sm font-bold text-[#245e34] dark:text-[#d7f0ce]">
            Completed Tasks ({completed.length})
          </summary>

          <ul className="relative mt-4 space-y-2">
            {completed.slice(0, 20).map(r => (
              <li
                key={r._id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4f8ed] px-4 py-2.5 text-sm dark:bg-[#3a553f]"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-[#248e3c]" />
                  {r.title}
                </span>
                <span className="text-xs text-[#71846b] dark:text-[#d4e4ce]">
                  {r.updatedAt ? fmtDate(r.updatedAt) : ''}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

