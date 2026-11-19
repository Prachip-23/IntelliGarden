
'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Droplets,
  Heart,
  HeartPulse,
  LayoutGrid,
  Leaf,
  Pencil,
  Plus,
  Search,
  Sprout,
  Stethoscope,
  Trash2,
  X,
} from 'lucide-react';
import { api, fmtDate, toInputDate, useFetch } from '@/lib/client';
import { ErrorNote, Field, Spinner } from '@/components/ui';

type GardenPlant = {
  _id: string;
  nickname?: string;
  notes?: string;
  plantedDate?: string;
  healthStatus?: string;
  plant?: {
    _id: string;
    name: string;
    scientificName?: string;
    imageUrl?: string;
    slug?: string;
  };
};

type PlantOption = {
  _id: string;
  name: string;
};

type EditForm = {
  nickname: string;
  notes: string;
  healthStatus: string;
};

const newForm = () => ({
  plantId: '',
  nickname: '',
  plantedDate: toInputDate(new Date()),
  notes: '',
});

const statusInfo: Record<string, {
  label: string;
  color: string;
  bg: string;
}> = {
  healthy: {
    label: 'Healthy',
    color: '#17783a',
    bg: '#e1f6d9',
  },
  needs_attention: {
    label: 'Needs Attention',
    color: '#a66b00',
    bg: '#fff0ce',
  },
  diseased: {
    label: 'Diseased',
    color: '#c63c47',
    bg: '#ffe5e7',
  },
  unknown: {
    label: 'Not Checked',
    color: '#415448',
    bg: '#f1f4ef',
  },
};

const card =
  'rounded-[22px] border border-[#dce7d6] bg-white shadow-[0_6px_18px_rgba(25,55,30,0.08)] dark:border-[#385541] dark:bg-[#20392b]';

const input =
  'w-full rounded-[16px] border border-[#d7e2d1] bg-white px-4 py-3 text-sm text-[#173d28] shadow-[0_3px_8px_rgba(25,55,30,0.05)] outline-none transition focus:border-[#64a86b] focus:ring-2 focus:ring-[#64a86b]/20 dark:border-[#47614d] dark:bg-[#20392b] dark:text-white';

export default function GardenPage() {
  const garden = useFetch<{ items: GardenPlant[] }>('/api/garden');
  const plants = useFetch<{ plants: PlantOption[] }>('/api/plants');

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('recent');

  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(newForm);

  const [editing, setEditing] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditForm>({
    nickname: '',
    notes: '',
    healthStatus: 'unknown',
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const items = garden.data?.items || [];

  const total = items.length;
  const healthy = items.filter(
    p => p.healthStatus === 'healthy'
  ).length;
  const attention = items.filter(
    p => p.healthStatus === 'needs_attention'
  ).length;
  const diseased = items.filter(
    p => p.healthStatus === 'diseased'
  ).length;
  const unknown = items.filter(
    p => !p.healthStatus || p.healthStatus === 'unknown'
  ).length;

  const healthPercent = total
    ? Math.round((healthy / total) * 100)
    : 0;

  const visible = useMemo(() => {
    const filtered = items.filter(p => {
      const text = [
        p.nickname,
        p.plant?.name,
        p.plant?.scientificName,
      ].filter(Boolean).join(' ').toLowerCase();

      const matchesSearch = text.includes(
        search.trim().toLowerCase()
      );

      const matchesFilter =
        filter === 'all' ||
        (filter === 'unknown'
          ? !p.healthStatus || p.healthStatus === 'unknown'
          : p.healthStatus === filter);

      return matchesSearch && matchesFilter;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'name') {
        return (a.nickname || a.plant?.name || '').localeCompare(
          b.nickname || b.plant?.name || ''
        );
      }

      const first = new Date(a.plantedDate || 0).getTime();
      const second = new Date(b.plantedDate || 0).getTime();

      return sort === 'oldest'
        ? first - second
        : second - first;
    });
  }, [items, search, filter, sort]);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await api('/api/garden', { json: form });
      setForm(newForm());
      setShowAdd(false);
      garden.reload();
    } catch (err: any) {
      setError(err.message || 'Could not add plant.');
    } finally {
      setBusy(false);
    }
  }

  async function save(id: string) {
    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await api(`/api/garden/${id}`, {
        method: 'PUT',
        json: edit,
      });

      setEditing(null);
      garden.reload();
    } catch (err: any) {
      setError(err.message || 'Could not save plant.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(g: GardenPlant) {
    const name = g.nickname || g.plant?.name || 'this plant';

    if (!confirm(
      `Remove ${name} from your garden? Its reminders will be deleted too.`
    )) return;

    setError('');

    try {
      await api(`/api/garden/${g._id}`, {
        method: 'DELETE',
      });
      garden.reload();
    } catch (err: any) {
      setError(err.message || 'Could not remove plant.');
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fbf4] px-4 py-4 text-[#123b25] dark:bg-[#14291c] dark:text-[#f0f6ec] sm:px-5 lg:px-6">

      {/* DECORATIVE TOP-RIGHT LEAVES */}
      <img
        src="/garden-decor/corner-leaves.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 w-[260px] opacity-80 sm:w-[340px] lg:w-[390px]"
      />

      <div className="relative z-10 mx-auto max-w-[1550px]">

        {/* PAGE HEADING */}
        <header className="relative mb-5">
          <h1 className="flex items-center gap-3 font-serif text-[30px] font-bold leading-tight tracking-tight sm:text-[34px]">
            My Garden
            <Sprout
              size={30}
              strokeWidth={2.3}
              className="text-[#249247]"
            />
          </h1>

          <p className="mt-1.5 text-sm text-[#718273] dark:text-[#b9cbb9]">
            The plants you're growing. Each one gets its own reminders and health status.
          </p>
        </header>

        <ErrorNote message={error} />

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">

          {/* LEFT MAIN CONTENT */}
          <main className="min-w-0">

            {/* BOTANICAL SUMMARY CARDS */}
            <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">

              {[
                {
                  label: 'Total Plants',
                  value: total,
                  Icon: Sprout,
                  bg: '#f0f9e9',
                  iconBg: '#e1f3cc',
                  iconColor: '#218641',
                },
                {
                  label: 'Healthy',
                  value: healthy,
                  Icon: Heart,
                  bg: '#f0faed',
                  iconBg: '#daf5d6',
                  iconColor: '#19843b',
                },
                {
                  label: 'Needs Attention',
                  value: attention,
                  Icon: HeartPulse,
                  bg: '#fff9e9',
                  iconBg: '#fff0c7',
                  iconColor: '#e18c0c',
                },
                {
                  label: 'Diseased',
                  value: diseased,
                  Icon: Stethoscope,
                  bg: '#fff2f2',
                  iconBg: '#ffe0e3',
                  iconColor: '#e24959',
                },
              ].map(({ label, value, Icon, bg, iconBg, iconColor }) => (
                <div
                  key={label}
                  className="relative flex min-h-[82px] items-center gap-3 overflow-hidden rounded-[22px] border border-[#e0e9d7] p-3 shadow-[0_5px_12px_rgba(32,65,30,0.08)] dark:border-[#385541] dark:bg-[#20392b]"
                  style={{ backgroundColor: bg }}
                >
                  {/* LEAF DETAIL */}
                  <img
                    src="/garden-decor/leaf-accent.svg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 -right-5 h-20 w-20 rotate-[-18deg] opacity-30"
                  />

                  <div
                    className="relative z-10 flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-[17px]"
                    style={{
                      backgroundColor: iconBg,
                      color: iconColor,
                    }}
                  >
                    <Icon size={27} strokeWidth={2} />
                  </div>

                  <div className="relative z-10 min-w-0">
                    <div className="font-serif text-[24px] font-bold leading-none text-[#123b25]">
                      {value}
                    </div>
                    <p className="mt-2 text-[11px] font-medium leading-tight text-[#34563c]">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* SEARCH AND FILTERS */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#426e50]"
                />

                <input
                  aria-label="Search your plants"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search your plants..."
                  className={`${input} pl-12`}
                />
              </div>

              <select
                aria-label="Filter plants by health"
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className={`${input} sm:w-[160px]`}
              >
                <option value="all">All Plants</option>
                <option value="healthy">Healthy</option>
                <option value="needs_attention">Needs Attention</option>
                <option value="diseased">Diseased</option>
                <option value="unknown">Not Checked</option>
              </select>

              <select
                aria-label="Sort plants"
                value={sort}
                onChange={e => setSort(e.target.value)}
                className={`${input} sm:w-[165px]`}
              >
                <option value="recent">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A-Z</option>
              </select>
            </div>

            {/* YOUR PLANTS HEADING */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-[24px] font-bold">
                <Leaf
                  size={26}
                  strokeWidth={2.2}
                  className="text-[#208e43]"
                />
                Your Plants
              </h2>

              <span className="flex items-center gap-2 text-xs text-[#718573] dark:text-[#c0d0bc]">
                <LayoutGrid size={15} />
                Showing {visible.length} of {total}
              </span>
            </div>

            {/* PLANT GRID */}
            {garden.loading && !garden.data ? (
              <Spinner />
            ) : garden.error ? (
              <ErrorNote message={String(garden.error)} />
            ) : visible.length === 0 ? (
              <div className={`${card} p-10 text-center`}>
                <img
                  src="/garden-decor/potted-plant.svg"
                  alt=""
                  className="mx-auto mb-3 h-32 w-32"
                />

                <h3 className="font-serif text-xl font-bold">
                  {total ? 'No matching plants' : 'Your garden is waiting'}
                </h3>

                <p className="mt-2 text-sm text-[#7b8e7c]">
                  {total
                    ? 'Try a different search or health filter.'
                    : 'Add your first plant using the orange button.'}
                </p>

                {total > 0 && (
                  <button
                    onClick={() => {
                      setSearch('');
                      setFilter('all');
                    }}
                    className="mt-4 text-sm font-semibold text-[#248744] underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {visible.map(g => {
                  const name =
                    g.nickname || g.plant?.name || 'My Plant';

                  const status =
                    statusInfo[g.healthStatus || 'unknown'] ||
                    statusInfo.unknown;

                  const photoUrl =
                    g.plant?.imageUrl ||
                    (g.plant?.slug
                      ? `/plants/${g.plant.slug}.jpg`
                      : '/plant-placeholder.svg');

                  return (
                    <article
                      key={g._id}
                      className={`${card} group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_25px_rgba(25,60,35,0.15)]`}
                    >

                      {editing === g._id ? (
                        /* EDIT PLANT */
                        <div className="space-y-4 p-5">
                          <h3 className="font-serif text-xl font-bold">
                            Edit Plant
                          </h3>

                          <Field label="Nickname">
                            <input
                              className={input}
                              maxLength={60}
                              value={edit.nickname}
                              onChange={e =>
                                setEdit({
                                  ...edit,
                                  nickname: e.target.value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Notes">
                            <textarea
                              className={input}
                              maxLength={1000}
                              rows={3}
                              value={edit.notes}
                              onChange={e =>
                                setEdit({
                                  ...edit,
                                  notes: e.target.value,
                                })
                              }
                            />
                          </Field>

                          <Field label="Health status">
                            <select
                              className={input}
                              value={edit.healthStatus}
                              onChange={e =>
                                setEdit({
                                  ...edit,
                                  healthStatus: e.target.value,
                                })
                              }
                            >
                              <option value="unknown">Not Checked</option>
                              <option value="healthy">Healthy</option>
                              <option value="needs_attention">
                                Needs Attention
                              </option>
                              <option value="diseased">Diseased</option>
                            </select>
                          </Field>

                          <div className="flex gap-2">
                            <button
                              disabled={busy}
                              onClick={() => save(g._id)}
                              className="rounded-xl bg-[#18512e] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                            >
                              {busy ? 'Saving...' : 'Save Changes'}
                            </button>

                            <button
                              onClick={() => setEditing(null)}
                              className="rounded-xl border border-[#dce6d6] px-4 py-2.5 text-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* LARGE PLANT PHOTOGRAPH */}
                          <div className="relative h-[125px] overflow-hidden bg-[#e3f0dc] sm:h-[135px]">
                            <img
                              src={photoUrl}
                              alt={`${g.plant?.name || name} plant`}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={e => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src =
                                  '/plant-placeholder.svg';
                              }}
                            />

                            {/* STATUS OVER PHOTO */}
                            <span
                              className="absolute right-3 top-3 rounded-full border border-white/70 px-3 py-1.5 text-[11px] font-semibold shadow-md backdrop-blur-sm"
                              style={{
                                color: status.color,
                                backgroundColor: status.bg,
                              }}
                            >
                              {g.healthStatus === 'healthy' && (
                                <Heart
                                  size={12}
                                  className="mr-1 inline-block"
                                />
                              )}
                              {status.label}
                            </span>
                          </div>

                          {/* PLANT INFORMATION */}
                          <div className="relative px-4 pb-3 pt-3">

                            {/* SMALL LEAF ACCENT */}
                            <img
                              src="/garden-decor/leaf-accent.svg"
                              alt=""
                              aria-hidden="true"
                              className="pointer-events-none absolute right-3 top-2 h-11 w-11 opacity-60"
                            />

                            <h3 className="relative z-10 truncate pr-12 font-serif text-[19px] font-bold leading-tight">
                              {name}
                            </h3>

                            <p className="mt-1 truncate pr-10 text-xs italic text-[#738576] dark:text-[#c1d1c0]">
                              {g.plant?.scientificName ||
                                g.plant?.name ||
                                ''}
                            </p>

                            <div className="mt-3 flex items-center gap-2 text-xs text-[#526e58] dark:text-[#c0d0bc]">
                              <CalendarDays size={15} />
                              Planted{' '}
                              {g.plantedDate
                                ? fmtDate(g.plantedDate)
                                : 'date unknown'}
                            </div>

                            {g.notes && (
                              <p className="mt-2 line-clamp-2 text-xs text-[#718574] dark:text-[#c2d1bf]">
                                {g.notes}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between border-t border-[#e6ede1] pt-3 dark:border-[#405b45]">
                              <Link
                                href={
                                  g.plant?.slug
                                    ? `/library/${g.plant.slug}`
                                    : '/library'
                                }
                                className="inline-flex items-center gap-2 text-xs font-bold text-[#167438] transition hover:text-[#0d5227]"
                              >
                                Plant details
                                <ArrowRight size={16} />
                              </Link>

                              <div className="flex items-center gap-1">
                                <button
                                  aria-label={`Edit ${name}`}
                                  title="Edit plant"
                                  onClick={() => {
                                    setEditing(g._id);
                                    setEdit({
                                      nickname: g.nickname || '',
                                      notes: g.notes || '',
                                      healthStatus:
                                        g.healthStatus || 'unknown',
                                    });
                                  }}
                                  className="rounded-lg p-2 text-[#16783b] transition hover:bg-[#e4f3df]"
                                >
                                  <Pencil size={17} />
                                </button>

                                <button
                                  aria-label={`Remove ${name}`}
                                  title="Remove plant"
                                  onClick={() => remove(g)}
                                  className="rounded-lg p-2 text-[#e43e48] transition hover:bg-[#fff0ee]"
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </main>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-4">

            {/* GROW YOUR GREEN SPACE */}
            <section className="relative overflow-hidden rounded-[23px] border border-[#d4e6bf] bg-gradient-to-br from-[#f0f9e5] to-[#e6f5d2] p-4 shadow-[0_5px_15px_rgba(40,80,35,0.09)] dark:border-[#466646] dark:from-[#294b34] dark:to-[#25442f]">

              <img
                src="/garden-decor/leaf-accent.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -right-5 -top-8 h-28 w-28 rotate-12 opacity-25"
              />

              <div className="relative flex items-center gap-3">
                <div className="flex h-[82px] w-[82px] shrink-0 items-center justify-center rounded-full bg-[#e4f5d8] dark:bg-[#3b6546]">
                  <img
                    src="/garden-decor/potted-plant.svg"
                    alt="Decorative potted plant"
                    className="h-[82px] w-[82px] object-contain"
                  />
                </div>

                <div>
                  <h2 className="font-serif text-[19px] font-bold leading-tight">
                    Grow your green space
                  </h2>

                  <p className="mt-2 text-xs leading-5 text-[#647d67] dark:text-[#c8d9c4]">
                    Every new plant is a new beginning.
                  </p>
                </div>
              </div>

              {/* THE ONLY ORANGE ADD BUTTON */}
              <button
                onClick={() => {
                  setError('');
                  setShowAdd(true);
                }}
                className="relative mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ff9d0d] to-[#f38300] px-4 py-3.5 text-sm font-bold text-white shadow-[0_3px_0_#d87805] transition hover:brightness-105"
              >
                <Plus size={20} />
                Add New Plant
              </button>
            </section>

            {/* GARDEN HEALTH */}
            <section className={`${card} p-5`}>
              <h2 className="mb-4 flex items-center gap-2 font-serif text-[21px] font-bold">
                <HeartPulse
                  size={23}
                  className="text-[#208d45]"
                />
                Garden Health
              </h2>

              <div className="flex items-center gap-4">
                {/* HEALTH DONUT */}
                <div
                  className="flex h-[105px] w-[105px] shrink-0 items-center justify-center rounded-full"
                  style={{
                    background: `conic-gradient(#43a15a ${healthPercent}%, #e2efd7 0)`,
                  }}
                >
                  <div className="flex h-[81px] w-[81px] flex-col items-center justify-center rounded-full bg-white text-[#153c26] dark:bg-[#20392b] dark:text-white">
                    <strong className="font-serif text-[28px] leading-none">
                      {healthPercent}%
                    </strong>
                    <span className="mt-1 text-[11px]">
                      Healthy
                    </span>
                  </div>
                </div>

                {/* HEALTH LEGEND */}
                <div className="min-w-0 flex-1 space-y-3">
                  {[
                    {
                      label: 'Healthy',
                      count: healthy,
                      color: '#43a15a',
                    },
                    {
                      label: 'Needs attention',
                      count: attention,
                      color: '#f0a21c',
                    },
                    {
                      label: 'Diseased',
                      count: diseased,
                      color: '#e74c5b',
                    },
                    {
                      label: 'Not checked',
                      count: unknown,
                      color: '#9ead9e',
                    },
                  ].map(item => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-2 text-[11px]"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.label}
                      </span>

                      <strong>{item.count}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-center gap-3 rounded-xl bg-[#edf7df] px-3 py-3 text-xs font-medium text-[#335b39] dark:bg-[#2e4c37] dark:text-[#d0e0cc]">
                <Sprout size={19} className="text-[#278e44]" />
                {total
                  ? `${healthy} of ${total} plants are healthy.`
                  : 'Add a plant to track garden health.'}
              </div>
            </section>

            {/* CARE CORNER */}
            <section className={`${card} relative overflow-hidden p-5`}>
              <h2 className="flex items-center gap-2 font-serif text-[21px] font-bold">
                <Droplets
                  size={23}
                  className="text-[#2599c5]"
                />
                Care Corner
              </h2>

              <p className="relative z-10 mt-3 pr-3 text-sm leading-6 text-[#667e6c] dark:text-[#c3d1bf]">
                Give each plant the right amount of water,
                sunlight, and attention. Regular checks help
                your garden stay healthy.
              </p>

              <Link
                href="/reminders"
                className="relative z-10 mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#167638]"
              >
                View Care Reminders
                <ArrowRight size={17} />
              </Link>

              <img
                src="/garden-decor/leaf-accent.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-7 -right-7 h-28 w-28 opacity-40"
              />
            </section>

            {/* PLANT DOCTOR */}
            <Link
              href="/doctor"
              className={`${card} flex items-center justify-between p-4 transition hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#e5f5d9] text-[#278d43]">
                  <Stethoscope size={23} />
                </div>

                <div>
                  <h2 className="font-serif text-lg font-bold">
                    Plant Doctor
                  </h2>
                  <p className="mt-0.5 text-xs text-[#829383] dark:text-[#c3d1bf]">
                    Check your plant health
                  </p>
                </div>
              </div>

              <ArrowRight size={20} />
            </Link>
          </aside>
        </div>
      </div>

      {/* ADD PLANT MODAL */}
      {showAdd && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102b1b]/70 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!busy) setShowAdd(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add New Plant"
            className="max-h-[90vh] w-full max-w-[500px] overflow-y-auto rounded-[24px] bg-white p-6 text-[#173d28] shadow-2xl dark:bg-[#20392b] dark:text-white"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
                  <Sprout className="text-[#268e45]" />
                  Add New Plant
                </h2>

                <p className="mt-1 text-xs text-[#829383]">
                  Grow your personal garden.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close"
                disabled={busy}
                onClick={() => setShowAdd(false)}
                className="rounded-lg p-2 hover:bg-[#edf5e9]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={add} className="space-y-4">
              <Field label="Plant">
                <select
                  required
                  className={input}
                  value={form.plantId}
                  onChange={e =>
                    setForm({
                      ...form,
                      plantId: e.target.value,
                    })
                  }
                >
                  <option value="">Choose a plant</option>

                  {plants.data?.plants.map(p => (
                    <option key={p._id} value={p._id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Nickname (optional)">
                <input
                  className={input}
                  maxLength={60}
                  placeholder="e.g. My little mint"
                  value={form.nickname}
                  onChange={e =>
                    setForm({
                      ...form,
                      nickname: e.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Planted on">
                <input
                  className={input}
                  type="date"
                  value={form.plantedDate}
                  onChange={e =>
                    setForm({
                      ...form,
                      plantedDate: e.target.value,
                    })
                  }
                />
              </Field>

              <Field label="Notes (optional)">
                <textarea
                  className={input}
                  rows={3}
                  maxLength={1000}
                  placeholder="Anything you'd like to remember..."
                  value={form.notes}
                  onChange={e =>
                    setForm({
                      ...form,
                      notes: e.target.value,
                    })
                  }
                />
              </Field>

              {error && (
                <p className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setShowAdd(false)}
                  className="flex-1 rounded-xl border border-[#d9e5d4] px-4 py-3 text-sm font-semibold"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1e783e] px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Plus size={18} />
                  {busy ? 'Adding...' : 'Add to Garden'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

