
'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Droplets,
  Flower2,
  Grid2X2,
  Heart,
  Leaf,
  Library,
  Search,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { useFetch } from '@/lib/client';
import { ErrorNote, Spinner } from '@/components/ui';

type Plant = {
  _id: string;
  slug: string;
  name: string;
  scientificName?: string;
  category?: string;
  description?: string;
  imageUrl?: string;
  mlPlant?: string;
};

type LibraryResponse = {
  plants: Plant[];
  categories: string[];
};

const card =
  'rounded-[20px] border border-[#dce7d6] bg-white shadow-[0_5px_16px_rgba(25,55,30,0.07)] dark:border-[#385541] dark:bg-[#20392b]';

const categoryIcons = [
  Leaf,
  Flower2,
  Sprout,
  Heart,
  Flower2,
  Sprout,
];

const categoryColors = [
  '#edf8e7',
  '#fff3ed',
  '#fff6e1',
  '#eef8e9',
  '#f1f8e9',
  '#eaf5e6',
];

export default function LibraryPage() {
  const { data, error, loading } =
    useFetch<LibraryResponse>('/api/plants');

  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  const plants = data?.plants || [];
  const categories = data?.categories || [];

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return plants.filter(p => {
      const matchesSearch =
        !query ||
        [
          p.name,
          p.scientificName,
          p.category,
          p.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        !category || p.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [plants, search, category]);

  const withDoctor = plants.filter(p => p.mlPlant).length;

  function resetFilters() {
    setSearch('');
    setCategory('');
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f8fbf4] px-4 py-4 text-[#123b25] dark:bg-[#14291c] dark:text-[#f0f6ec] sm:px-5 lg:px-6">

      {/* DECORATIVE TOP LEAVES */}
      <img
        src="/garden-decor/corner-leaves.svg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 w-[260px] opacity-80 sm:w-[340px] lg:w-[390px]"
      />

      <div className="relative z-10 mx-auto max-w-[1550px]">

        {/* HEADER */}
        <header className="relative mb-5">
          <h1 className="flex items-center gap-3 font-serif text-[30px] font-bold leading-tight tracking-tight sm:text-[34px]">
            Plant Library
            <Sprout
              size={29}
              strokeWidth={2.3}
              className="text-[#249247]"
            />
          </h1>

          <p className="mt-1.5 text-sm text-[#718273] dark:text-[#b9cbb9]">
            Explore plants, learn their benefits, and find the right care for each one.
          </p>
        </header>

        <ErrorNote message={error} />

        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">

          {/* MAIN COLUMN */}
          <main className="min-w-0">

            {/* SUMMARY CARDS */}
            <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                {
                  label: 'Plants',
                  value: plants.length,
                  Icon: Sprout,
                  bg: '#f0f9e9',
                  iconBg: '#e1f3cc',
                  color: '#218641',
                },
                {
                  label: 'Categories',
                  value: categories.length,
                  Icon: Heart,
                  bg: '#f0faed',
                  iconBg: '#daf5d6',
                  color: '#19843b',
                },
                {
                  label: 'Care Guides',
                  value: 'Available',
                  Icon: BookOpen,
                  bg: '#fff9e9',
                  iconBg: '#fff0c7',
                  color: '#e18c0c',
                },
                {
                  label: 'Plant Doctor',
                  value: withDoctor,
                  Icon: Sparkles,
                  bg: '#fff2f2',
                  iconBg: '#ffe0e3',
                  color: '#e24959',
                },
              ].map(({ label, value, Icon, bg, iconBg, color }) => (
                <div
                  key={label}
                  className="relative flex min-h-[82px] items-center gap-3 overflow-hidden rounded-[20px] border border-[#e0e9d7] p-3 shadow-[0_5px_12px_rgba(32,65,30,0.07)]"
                  style={{ backgroundColor: bg }}
                >
                  <img
                    src="/garden-decor/leaf-accent.svg"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-5 -right-5 h-20 w-20 rotate-[-18deg] opacity-30"
                  />

                  <div
                    className="relative z-10 flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-[15px]"
                    style={{
                      backgroundColor: iconBg,
                      color,
                    }}
                  >
                    <Icon size={24} />
                  </div>

                  <div className="relative z-10 min-w-0">
                    <div className="font-serif text-[23px] font-bold leading-none text-[#123b25]">
                      {value}
                    </div>

                    <p className="mt-1.5 text-[11px] font-medium text-[#34563c]">
                      {label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* PLANT GRID HEADING */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-[23px] font-bold">
                <Leaf size={25} className="text-[#208e43]" />
                Plants in Library
              </h2>

              <span className="flex items-center gap-2 text-xs text-[#718573] dark:text-[#c0d0bc]">
                <Grid2X2 size={15} />
                Showing {filtered.length} of {plants.length}
              </span>
            </div>

            {/* ACTIVE SEARCH / CATEGORY */}
            {(search || category) && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {search && (
                  <span className="rounded-full bg-[#e5f3df] px-3 py-1.5 text-xs text-[#256a37]">
                    Search: {search}
                  </span>
                )}

                {category && (
                  <span className="rounded-full bg-[#e5f3df] px-3 py-1.5 text-xs text-[#256a37]">
                    Category: {category}
                  </span>
                )}

                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#287b3d] underline"
                >
                  <X size={13} />
                  Clear filters
                </button>
              </div>
            )}

            {/* PLANT CARDS */}
            {loading && !data ? (
              <Spinner />
            ) : error ? (
              <ErrorNote message={error} />
            ) : filtered.length === 0 ? (
              <div className={`${card} p-10 text-center`}>
                <img
                  src="/garden-decor/potted-plant.svg"
                  alt=""
                  className="mx-auto mb-3 h-28 w-28"
                />

                <h3 className="font-serif text-xl font-bold">
                  No plants found
                </h3>

                <p className="mt-2 text-sm text-[#7b8e7c]">
                  Try another search or select a different category.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-4 text-sm font-semibold text-[#248744] underline"
                >
                  Show all plants
                </button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map(p => {
                  const photoUrl =
                    p.imageUrl ||
                    `/plants/${p.slug}.jpg`;

                  return (
                    <article
                      key={p._id}
                      className={`${card} group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_25px_rgba(25,60,35,0.14)]`}
                    >
                      {/* PLANT IMAGE */}
                      <div className="relative h-[130px] overflow-hidden bg-[#e3f0dc]">
                        <img
                          src={photoUrl}
                          alt={`${p.name} plant`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={e => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              '/plant-placeholder.svg';
                          }}
                        />

                        {p.category && (
                          <span className="absolute right-3 top-3 rounded-full border border-white/70 bg-[#eff8e7]/95 px-3 py-1 text-[11px] font-semibold text-[#244c2d] shadow-sm">
                            {p.category}
                          </span>
                        )}
                      </div>

                      {/* PLANT DETAILS */}
                      <div className="relative px-4 pb-3 pt-3">
                        <img
                          src="/garden-decor/leaf-accent.svg"
                          alt=""
                          aria-hidden="true"
                          className="pointer-events-none absolute right-3 top-2 h-10 w-10 opacity-60"
                        />

                        <h3 className="relative z-10 truncate pr-10 font-serif text-[19px] font-bold leading-tight">
                          {p.name}
                        </h3>

                        <p className="mt-1 truncate pr-7 text-xs italic text-[#738576] dark:text-[#c1d1c0]">
                          {p.scientificName || 'Plant information'}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <Link
                            href={`/library/${p.slug}`}
                            className="inline-flex items-center gap-2 text-xs font-bold text-[#167438] hover:text-[#0d5227]"
                          >
                            View details
                            <ArrowRight size={15} />
                          </Link>

                          {p.mlPlant && (
                            <span
                              title="Supported by Plant Doctor"
                              className="text-[#2d9550]"
                            >
                              <Check size={15} />
                            </span>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-4">

            {/* EXPLORE AND LEARN */}
            <section className="relative overflow-hidden rounded-[22px] border border-[#d4e6bf] bg-gradient-to-br from-[#f0f9e5] to-[#e6f5d2] p-4 shadow-[0_5px_15px_rgba(40,80,35,0.09)] dark:border-[#466646] dark:from-[#294b34] dark:to-[#25442f]">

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
                    alt=""
                    className="h-[82px] w-[82px] object-contain"
                  />
                </div>

                <div>
                  <h2 className="font-serif text-[21px] font-bold leading-tight">
                    Explore & Learn
                  </h2>

                  <p className="mt-2 text-xs leading-5 text-[#647d67] dark:text-[#c8d9c4]">
                    Discover plants, their benefits, care, and growing tips.
                  </p>
                </div>
              </div>

              {/* ORANGE SEARCH BUTTON */}
              <button
                onClick={() => setShowSearch(true)}
                className="relative mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ff9d0d] to-[#f38300] px-4 py-3 text-sm font-bold text-white shadow-[0_3px_0_#d87805] transition hover:brightness-105"
              >
                <Search size={18} />
                Search Plants
              </button>
            </section>

            {/* CATEGORIES */}
            <section className={`${card} p-4`}>
              <h2 className="mb-4 flex items-center gap-2 font-serif text-[21px] font-bold">
                <Leaf size={21} className="text-[#208d45]" />
                Categories
              </h2>

              {categories.length === 0 ? (
                <p className="text-sm text-[#7b8e7c]">
                  Categories will appear when plants load.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2.5">
                  {categories.map((c, i) => {
                    const Icon =
                      categoryIcons[i % categoryIcons.length];

                    const selected = category === c;

                    return (
                      <button
                        key={c}
                        onClick={() =>
                          setCategory(selected ? '' : c)
                        }
                        className={`flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-[16px] border px-1 py-2 text-center transition hover:-translate-y-0.5 ${
                          selected
                            ? 'border-[#4a9b59] ring-2 ring-[#70b47a]/30'
                            : 'border-transparent'
                        }`}
                        style={{
                          backgroundColor:
                            categoryColors[i % categoryColors.length],
                        }}
                      >
                        <Icon
                          size={24}
                          className="text-[#398f4c]"
                        />

                        <span className="break-words text-[11px] font-semibold leading-tight text-[#254d30]">
                          {c}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {category && (
                <button
                  onClick={() => setCategory('')}
                  className="mt-3 text-xs font-semibold text-[#277f42] underline"
                >
                  View all categories
                </button>
              )}
            </section>

            {/* CARE GUIDE */}
            <section className={`${card} relative overflow-hidden p-5`}>
              <h2 className="flex items-center gap-2 font-serif text-[21px] font-bold">
                <Droplets
                  size={23}
                  className="text-[#2599c5]"
                />
                Care Guide
              </h2>

              <p className="relative z-10 mt-3 pr-3 text-sm leading-6 text-[#667e6c] dark:text-[#c3d1bf]">
                Learn the right care for your plants:
                watering, sunlight, soil, and more.
              </p>

              <Link
                href="/care"
                className="relative z-10 mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#167638]"
              >
                Open Care Guide
                <ArrowRight size={17} />
              </Link>

              <img
                src="/garden-decor/leaf-accent.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-7 -right-7 h-28 w-28 opacity-40"
              />
            </section>
          </aside>
        </div>
      </div>

      {/* SEARCH MODAL */}
      {showSearch && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#102b1b]/70 p-4 backdrop-blur-sm"
          onClick={() => setShowSearch(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search Plants"
            className="w-full max-w-[520px] rounded-[24px] bg-white p-6 text-[#173d28] shadow-2xl dark:bg-[#20392b] dark:text-white"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <div>
                <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
                  <Search className="text-[#268e45]" />
                  Search Plants
                </h2>

                <p className="mt-1 text-xs text-[#829383]">
                  Find plants by name, scientific name, or description.
                </p>
              </div>

              <button
                type="button"
                aria-label="Close search"
                onClick={() => setShowSearch(false)}
                className="rounded-lg p-2 hover:bg-[#edf5e9]"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={e => {
                e.preventDefault();
                setShowSearch(false);
              }}
            >
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#426e50]"
                />

                <input
                  autoFocus
                  aria-label="Search plant names"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="e.g. Mint, Aloe Vera, Tomato..."
                  className="w-full rounded-[16px] border border-[#d7e2d1] bg-[#f8fbf5] py-3 pl-12 pr-4 text-sm outline-none focus:border-[#64a86b] dark:border-[#47614d] dark:bg-[#173023] dark:text-white"
                />
              </div>

              <p className="mt-3 text-xs text-[#728674]">
                {filtered.length} matching plants
              </p>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('');
                  }}
                  className="flex-1 rounded-xl border border-[#d9e5d4] px-4 py-3 text-sm font-semibold"
                >
                  Clear
                </button>

                <button
                  type="submit"
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1e783e] px-4 py-3 text-sm font-bold text-white"
                >
                  <Search size={17} />
                  Show Results
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
