'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  BellRing,
  CalendarDays,
  Check,
  CheckCircle2,
  Cloud,
  CloudRain,
  CloudSun,
  Droplets,
  Leaf,
  MapPin,
  Plus,
  Scissors,
  Send,
  SkipForward,
  Sprout,
  Sun,
  Thermometer,
  Trash2,
  Wind,
  X,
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
    latitude?: number;
    longitude?: number;
  } | null;
  weather: Weather | null;
  advice: string[];
};

const TYPES = ['watering', 'fertilizer', 'pruning', 'other'];

function TaskIcon({ type }: { type?: string }) {
  if (type === 'watering') return <Droplets size={23} />;
  if (type === 'fertilizer') return <Sprout size={23} />;
  if (type === 'pruning') return <Scissors size={23} />;
  return <Leaf size={23} />;
}

function WeatherIcon({ condition }: { condition: string }) {
  const value = condition.toLowerCase();

  if (
    value.includes('rain') ||
    value.includes('drizzle') ||
    value.includes('shower') ||
    value.includes('thunder')
  ) {
    return <CloudRain size={53} strokeWidth={1.5} />;
  }

  if (value.includes('clear') || value.includes('sun')) {
    return <Sun size={53} strokeWidth={1.5} />;
  }

  if (value.includes('cloud') || value.includes('overcast')) {
    return <CloudSun size={53} strokeWidth={1.5} />;
  }

  return <Cloud size={53} strokeWidth={1.5} />;
}

export default function RemindersPage() {
  const pending = useFetch<{ items: Reminder[] }>(
    '/api/reminders?status=pending'
  );
  const done = useFetch<{ items: Reminder[] }>(
    '/api/reminders?status=done'
  );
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

    async function syncReminders() {
      try {
        await api('/api/reminders/sync', { method: 'POST' });
        if (active) {
          pending.reload();
          done.reload();
        }
      } catch (err: unknown) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Could not sync reminders.'
          );
        }
      }
    }

    void syncReminders();

    return () => {
      active = false;
    };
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
      setError(
        err instanceof Error
          ? err.message
          : 'Could not create the reminder.'
      );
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
      setError(
        err instanceof Error
          ? err.message
          : 'Could not update the reminder.'
      );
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
      setError(
        err instanceof Error
          ? err.message
          : 'Could not delete the reminder.'
      );
    } finally {
      setActionId(null);
    }
  }

  const upcoming = pending.data?.items ?? [];
  const completed = done.data?.items ?? [];
  const overdueCount = upcoming.filter(r => r.overdue).length;
  const currentWeather = weather.data?.weather;
  const location = weather.data?.location;
  const advice = weather.data?.advice ?? [];

  const locationName = [
    location?.city,
    location?.region,
  ].filter(Boolean).join(', ') || 'Your saved location';

  return (
    <div className="min-h-screen pb-10 text-[#193c28] dark:text-[#edf6e9]">

      {/* Botanical page heading */}
      <header className="relative mb-5 overflow-hidden rounded-[26px] border border-[#e4ead8] bg-[#fbfaec] px-5 py-5 shadow-sm dark:border-[#4d694f] dark:bg-[#294331] sm:px-7">
        <div className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full bg-[#dceec7]/70 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[#e1f3ce] text-[#19823c] dark:bg-[#3b6043] dark:text-[#c1ecae]">
              <BellRing size={27} />
            </div>

            <div>
              <h1 className="font-serif text-[29px] font-bold leading-tight tracking-tight sm:text-[36px]">
                Reminders & Weather
              </h1>
              <p className="mt-1 text-sm text-[#718671] dark:text-[#cadcc8]">
                Your garden care planner with real weather insights.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShow(!show)}
            disabled={!garden.data?.items.length}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#22623c] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#174d30] disabled:opacity-50"
          >
            {show ? <X size={18} /> : <Plus size={18} />}
            {show ? 'Close form' : 'New reminder'}
          </button>
        </div>
      </header>

      <div className="mb-4">
        <ErrorNote message={error} />
      </div>

      {garden.data && garden.data.items.length === 0 && (
        <div className="mb-5">
          <Notice>
            Add a plant to My Garden first. Reminders belong to a plant,
            and starter reminders are created automatically.
          </Notice>
        </div>
      )}

      {/* Weather overview */}
      <div className="mb-5 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <section className="relative flex min-h-[215px] flex-col justify-between overflow-hidden rounded-[25px] bg-gradient-to-br from-[#2475a4] via-[#48a7cf] to-[#9ed5e6] p-5 text-white shadow-md sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 right-8 h-44 w-44 rounded-full bg-[#e6f6f1]/20 blur-3xl" />

          <div className="relative flex items-center gap-2 text-sm font-semibold">
            <MapPin size={16} />
            {locationName}
          </div>

          {weather.loading && !weather.data ? (
            <div className="relative py-7 text-sm">
              Loading your local weather...
            </div>
          ) : currentWeather ? (
            <>
              <div className="relative flex items-center gap-5">
                <WeatherIcon condition={currentWeather.condition} />
                <div>
                  <div className="text-[49px] font-bold leading-none tracking-tight sm:text-[58px]">
                    {currentWeather.temperature}°C
                  </div>
                  <p className="mt-2 text-sm font-medium">
                    {currentWeather.condition}
                  </p>
                </div>
              </div>

              <div className="relative grid grid-cols-3 gap-3 border-t border-white/30 pt-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <Droplets size={18} />
                  <span>Humidity {currentWeather.humidity}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wind size={18} />
                  <span>Wind {currentWeather.windKph} km/h</span>
                </div>
                <div className="flex items-center gap-2">
                  <CloudRain size={18} />
                  <span>
                    Rain {currentWeather.rainChanceToday == null
                      ? 'N/A'
                      : `${currentWeather.rainChanceToday}%`}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="relative space-y-2 py-5">
              <CloudSun size={40} />
              <p className="font-semibold">
                Weather is currently unavailable
              </p>
              <p className="text-sm text-white/85">
                Set your location in My Profile or try again later.
              </p>
            </div>
          )}
        </section>

        {/* Real weather detail cards */}
        <section className="rounded-[25px] border border-[#e6eadc] bg-[#fffdf3] p-5 shadow-sm dark:border-[#4e694f] dark:bg-[#294331]">
          <div className="mb-4 flex items-center gap-2">
            <Sun size={21} className="text-[#d49a24]" />
            <h2 className="font-serif text-xl font-bold">
              Today's Conditions
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'High temperature',
                value: currentWeather?.maxToday == null
                  ? '—'
                  : `${currentWeather.maxToday}°C`,
                Icon: Thermometer,
              },
              {
                label: 'Low temperature',
                value: currentWeather?.minToday == null
                  ? '—'
                  : `${currentWeather.minToday}°C`,
                Icon: Cloud,
              },
              {
                label: 'Rain today',
                value: currentWeather
                  ? `${currentWeather.rainTodayMm} mm`
                  : '—',
                Icon: CloudRain,
              },
              {
                label: 'Humidity',
                value: currentWeather
                  ? `${currentWeather.humidity}%`
                  : '—',
                Icon: Droplets,
              },
            ].map(({ label, value, Icon }) => (
              <div
                key={label}
                className="rounded-[18px] border border-[#e6eddd] bg-[#f1f7e9] p-4 dark:border-[#547057] dark:bg-[#36543e]"
              >
                <Icon size={21} className="mb-3 text-[#248449]" />
                <p className="text-xs text-[#718772] dark:text-[#c5d8c5]">
                  {label}
                </p>
                <p className="mt-1 text-xl font-bold">{value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Care overview */}
      <section className="mb-5">
        <h2 className="mb-3 font-serif text-2xl font-bold">
          Garden Care Overview
        </h2>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-[20px] bg-[#e9f4df] p-5 dark:bg-[#304e38]">
            <CalendarDays size={29} className="text-[#278749]" />
            <div>
              <p className="text-3xl font-bold">{upcoming.length}</p>
              <p className="text-sm text-[#52785a] dark:text-[#c8ddc8]">
                Upcoming
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-[20px] bg-[#fff0df] p-5 dark:bg-[#554133]">
            <AlertTriangle size={29} className="text-[#d08a39]" />
            <div>
              <p className="text-3xl font-bold">{overdueCount}</p>
              <p className="text-sm text-[#9b7550] dark:text-[#f0d6bd]">
                Overdue
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-[20px] bg-[#e8f3e5] p-5 dark:bg-[#304e38]">
            <CheckCircle2 size={29} className="text-[#29994a]" />
            <div>
              <p className="text-3xl font-bold">{completed.length}</p>
              <p className="text-sm text-[#52785a] dark:text-[#c8ddc8]">
                Completed
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* New reminder form */}
      {show && (
        <form
          onSubmit={create}
          className="mb-5 grid gap-4 rounded-[25px] border border-[#e0e9d8] bg-[#fffdf4] p-5 shadow-sm dark:border-[#4e694f] dark:bg-[#294331] sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <h2 className="font-serif text-2xl font-bold">
              Create a New Reminder
            </h2>
            <p className="mt-1 text-sm text-[#718772] dark:text-[#c5d8c5]">
              Schedule a care task for one of your plants.
            </p>
          </div>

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
              onChange={e => setF({ ...f, title: e.target.value })}
              placeholder="e.g. Water my Mint"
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

          <Field
            label="Repeat every (days)"
            hint="Use 0 for a one-time reminder."
          >
            <input
              className="input"
              type="number"
              min={0}
              max={365}
              value={f.repeatEveryDays}
              onChange={e =>
                setF({ ...f, repeatEveryDays: Number(e.target.value) })
              }
            />
          </Field>

          <div className="flex items-end gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#23643c] px-5 py-3 text-sm font-bold text-white hover:bg-[#174e2d] disabled:opacity-50"
            >
              {busy ? 'Saving...' : 'Save reminder'}
            </button>
            <button
              type="button"
              onClick={() => setShow(false)}
              className="rounded-xl border border-[#d6e4d0] px-5 py-3 text-sm font-semibold dark:border-[#58735a]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Reminders and insight */}
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
        <section className="min-w-0 rounded-[25px] border border-[#e5eadc] bg-[#fffdf4] p-4 shadow-sm dark:border-[#4e694f] dark:bg-[#294331] sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-serif text-xl font-bold sm:text-2xl">
              Upcoming Reminders
            </h2>
            <span className="rounded-full bg-[#e8f3df] px-3 py-1 text-xs font-semibold text-[#317444] dark:bg-[#3e6044] dark:text-white">
              {upcoming.length} tasks
            </span>
          </div>

          {pending.loading && !pending.data ? (
            <Spinner />
          ) : upcoming.length === 0 ? (
            <Empty title="You're all caught up" />
          ) : (
            <ul className="space-y-3">
              {upcoming.map(r => (
                <li
                  key={r._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[#e7ebdf] bg-[#fafbf5] p-3 transition hover:border-[#b9d6b5] dark:border-[#547057] dark:bg-[#36513c]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e3f2d8] text-[#218443] dark:bg-[#466a4a] dark:text-[#d3efd0]">
                      <TaskIcon type={r.type} />
                    </div>

                    <div className="min-w-0">
                      <p className="font-semibold">{r.title}</p>
                      <p
                        className={`mt-1 text-xs ${
                          r.overdue
                            ? 'font-semibold text-[#bc4d3d]'
                            : 'text-[#718772] dark:text-[#c5d8c5]'
                        }`}
                      >
                        {r.overdue ? 'Overdue · Was due ' : 'Due '}
                        {fmtDate(r.dueDate)}
                        {r.repeatEveryDays && r.repeatEveryDays > 0
                          ? ` · Every ${r.repeatEveryDays} days`
                          : ''}
                      </p>

                      {r.weatherNote && (
                        <p className="mt-2 flex items-start gap-1 text-xs text-[#a57828] dark:text-[#f0d49a]">
                          <CloudRain size={14} className="shrink-0" />
                          {r.weatherNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void setStatus(r._id, 'done')}
                      disabled={actionId !== null}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#24633c] px-3 py-2 text-xs font-bold text-white hover:bg-[#174b2d] disabled:opacity-50"
                    >
                      <Check size={15} />
                      Done
                    </button>

                    <button
                      type="button"
                      onClick={() => void setStatus(r._id, 'skipped')}
                      disabled={actionId !== null}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#d7e3d0] px-3 py-2 text-xs font-semibold hover:bg-[#e9f4e0] disabled:opacity-50 dark:border-[#648066] dark:hover:bg-[#47664c]"
                    >
                      <SkipForward size={15} />
                      Skip
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${r.title}`}
                      onClick={() => void remove(r._id)}
                      disabled={actionId !== null}
                      className="rounded-xl border border-[#d7e3d0] p-2 text-[#51765a] hover:bg-[#fff0ec] hover:text-red-600 disabled:opacity-50 dark:border-[#648066] dark:text-white"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Garden insight */}
        <aside className="overflow-hidden rounded-[25px] border border-[#dce9d4] bg-gradient-to-br from-[#e9f5df] to-[#d4edd1] p-5 shadow-sm dark:border-[#4e694f] dark:from-[#35563c] dark:to-[#294331]">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/65 text-[#27864a] dark:bg-[#476b4d] dark:text-[#c7eebc]">
            <Sprout size={27} />
          </div>

          <h2 className="font-serif text-2xl font-bold">
            Garden Insight
          </h2>

          <div className="mt-3 space-y-3">
            {weather.loading && !weather.data ? (
              <p className="text-sm">Loading plant-care advice...</p>
            ) : advice.length > 0 ? (
              advice.map((tip, index) => (
                <p
                  key={index}
                  className="flex items-start gap-2 text-sm leading-6 text-[#466c4e] dark:text-[#d3e6d1]"
                >
                  <Leaf size={16} className="mt-1 shrink-0" />
                  {tip}
                </p>
              ))
            ) : currentWeather ? (
              <p className="text-sm leading-6 text-[#466c4e] dark:text-[#d3e6d1]">
                No special weather warnings from the care advisor
                right now. Follow your regular plant-care schedule.
              </p>
            ) : (
              <p className="text-sm leading-6 text-[#466c4e] dark:text-[#d3e6d1]">
                Save your location in My Profile to receive
                weather-based gardening advice.
              </p>
            )}
          </div>

          {currentWeather && (
            <div className="mt-5 border-t border-[#bad8b7] pt-4 text-xs text-[#577b5e] dark:border-[#608267] dark:text-[#d3e6d1]">
              Based on your latest available weather data.
            </div>
          )}
        </aside>
      </div>

      {/* Completed history */}
      {completed.length > 0 && (
        <details className="mt-5 rounded-[23px] border border-[#e0e9da] bg-[#f5f9ef] p-5 dark:border-[#4e694f] dark:bg-[#294331]">
          <summary className="cursor-pointer font-semibold text-[#2e6540] dark:text-[#d3efd0]">
            Completed Tasks ({completed.length})
          </summary>

          <ul className="mt-4 space-y-2">
            {completed.slice(0, 20).map(r => (
              <li
                key={r._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 text-sm dark:bg-[#36513c]"
              >
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-[#2b9650]" />
                  {r.title}
                </span>
                <span className="text-[#718772] dark:text-[#c5d8c5]">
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
