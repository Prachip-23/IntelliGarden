'use client';

import { useState, type FormEvent } from 'react';
import {
  Check,
  CloudSun,
  KeyRound,
  Leaf,
  LockKeyhole,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  Sprout,
  UserRound,
} from 'lucide-react';
import { api } from '@/lib/client';
import { useUser } from '@/components/AppShell';
import { ErrorNote, Notice } from '@/components/ui';

export default function ProfilePage() {
  const user = useUser();

  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.location?.city || '');
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);

    try {
      await api('/api/profile', {
        method: 'PUT',
        json: { name, city, currentPassword, newPassword },
      });
      setCurrent('');
      setNew('');
      setSaved(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not update your profile.');
    } finally {
      setBusy(false);
    }
  }

  const card =
    'rounded-[24px] border border-[#e1e9d8] bg-[#fffdf5] shadow-[0_7px_22px_rgba(30,63,35,0.06)] dark:border-[#4d6851] dark:bg-[#294331]';

  const input =
    'mt-2 w-full rounded-xl border border-[#ccdcc7] bg-[#fafcf7] px-4 py-3 text-sm text-[#183c27] outline-none transition focus:border-[#278d48] focus:ring-2 focus:ring-[#b3dca9]/50 dark:border-[#608064] dark:bg-[#36533e] dark:text-white';

  return (
    <div className="relative min-h-[calc(100dvh-100px)] overflow-hidden pb-5 text-[#173b27] dark:text-[#edf7e9]">

      {/* Header */}
      <header className="relative mb-4 flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[24px] bg-[#fffdf4] px-6 py-5 dark:bg-[#294331]">
        <Leaf className="pointer-events-none absolute -right-4 -top-8 rotate-[-35deg] text-[#8dc66c]/30" size={135} />

        <div className="relative flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e5f2d8] text-[#268b45]">
            <UserRound size={29} />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold sm:text-[36px]">My Profile</h1>
            <p className="mt-1 text-sm text-[#6d846d] dark:text-[#d0e1cc]">
              Manage your account and personalize your garden.
            </p>
          </div>
        </div>
      </header>

      <div className="mb-4">
        <ErrorNote message={error} />
        {saved && (
          <Notice tone="mint">
            Your changes are saved. Reload the page to see your updated name in the sidebar.
          </Notice>
        )}
      </div>

      <form onSubmit={submit}>
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(230px,0.75fr)_minmax(0,1.65fr)_minmax(270px,0.9fr)]">

          {/* Left profile identity card */}
          <aside className="relative flex min-h-[440px] flex-col items-center overflow-hidden rounded-[26px] bg-gradient-to-b from-[#f1f9de] via-[#ecf6df] to-[#d8edb7] px-5 py-9 text-center shadow-sm dark:from-[#31543a] dark:to-[#426847]">

            <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#399c36] to-[#14602e] text-4xl font-bold text-white shadow-md">
              {(name.trim() || user.name || 'U').charAt(0).toUpperCase()}
            </div>

            <h2 className="relative z-10 mt-5 font-serif text-[28px] font-bold">
              {name || user.name}
            </h2>

            <div className="relative z-10 mt-3 flex max-w-full items-center gap-2 text-xs text-[#3c6044] dark:text-[#e2f0da]">
              <Mail size={16} className="shrink-0" />
              <span className="break-all">{user.email}</span>
            </div>

            <div className="relative z-10 mt-5 flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-semibold text-[#28643a] dark:bg-[#254830] dark:text-white">
              <MapPin size={14} />
              {city || 'Add your city'}
            </div>

            {/* Botanical illustration */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[185px] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-[#b4d98b]/80 to-transparent" />
              <Sprout className="absolute -bottom-9 left-2 rotate-[-18deg] text-[#398e38]/55" size={170} strokeWidth={1.2} />
              <Leaf className="absolute -bottom-6 right-1 rotate-[30deg] text-[#4b9e42]/60" size={155} strokeWidth={1.3} />
              <Leaf className="absolute bottom-16 right-9 rotate-[-30deg] text-[#77b65a]/65" size={72} strokeWidth={1.4} />
            </div>
          </aside>

          {/* Center settings form */}
          <section className={`${card} p-5 sm:p-6`}>
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-xl bg-[#e4f2d9] p-2.5 text-[#278748]">
                <UserRound size={20} />
              </span>
              <div>
                <h2 className="font-serif text-[23px] font-bold">Personal Information</h2>
                <p className="text-xs text-[#6d846d] dark:text-[#d0e1cc]">Your basic account details</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Full name
                <input
                  className={input}
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your name"
                />
              </label>

              <label className="block text-sm font-semibold">
                City
                <input
                  className={input}
                  required
                  value={city}
                  onChange={e => setCity(e.target.value)}
                  placeholder="Enter your city"
                />
              </label>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#eaf5df] p-3 text-xs leading-5 text-[#416b47] dark:bg-[#3b5941] dark:text-[#d8ead2]">
              <MapPin size={17} className="shrink-0 text-[#278b45]" />
              Your saved city is used for local weather and personalized plant-care advice.
            </div>

            <div className="my-5 border-t border-[#e2ead9] dark:border-[#527056]" />

            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-xl bg-[#e4f2d9] p-2.5 text-[#278748]">
                <ShieldCheck size={20} />
              </span>
              <div>
                <h2 className="font-serif text-[23px] font-bold">Account Security</h2>
                <p className="text-xs text-[#6d846d] dark:text-[#d0e1cc]">
                  Change your password when needed
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Current password
                <div className="relative">
                  <LockKeyhole size={16} className="pointer-events-none absolute left-3 top-[23px] text-[#7b947c]" />
                  <input
                    className={`${input} pl-10`}
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={e => setCurrent(e.target.value)}
                    placeholder="Current password"
                  />
                </div>
              </label>

              <label className="block text-sm font-semibold">
                New password
                <div className="relative">
                  <KeyRound size={16} className="pointer-events-none absolute left-3 top-[23px] text-[#7b947c]" />
                  <input
                    className={`${input} pl-10`}
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={newPassword}
                    onChange={e => setNew(e.target.value)}
                    placeholder="New password"
                  />
                </div>
              </label>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#728572] dark:text-[#d0e1cc]">
              Leave both password fields empty if you only want to update your name or city.
              New passwords must contain at least 8 characters.
            </p>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#277b43] to-[#14542e] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
              >
                <Save size={17} />
                {busy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </section>

          {/* Right garden benefits panel */}
          <aside className="relative min-h-[440px] overflow-hidden rounded-[26px] border border-[#e0ebd3] bg-gradient-to-b from-[#fffdf4] to-[#e4f3cc] p-6 shadow-sm dark:border-[#527056] dark:from-[#294331] dark:to-[#365940]">
            <div className="relative z-10">
              <div className="mb-4 inline-flex rounded-xl bg-[#e5f2d8] p-3 text-[#278748]">
                <Sprout size={24} />
              </div>

              <h2 className="max-w-[240px] font-serif text-[25px] font-bold leading-tight">
                Why Keep Your Profile Updated?
              </h2>

              <div className="mt-6 space-y-5 text-sm font-medium">
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#299046] p-1 text-white"><Check size={14} /></span>
                  Get accurate local weather
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#299046] p-1 text-white"><Check size={14} /></span>
                  Receive personalized plant care
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#299046] p-1 text-white"><Check size={14} /></span>
                  Keep track of garden reminders
                </div>
              </div>
            </div>

            {/* Decorative green foliage */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[165px]">
              <div className="absolute inset-0 bg-gradient-to-t from-[#b5db8e]/45 to-transparent" />
              <Sprout className="absolute -bottom-8 -left-6 rotate-[-15deg] text-[#4a9d43]/65" size={160} strokeWidth={1.2} />
              <Leaf className="absolute -bottom-10 right-1 rotate-[20deg] text-[#4c9a42]/65" size={165} strokeWidth={1.3} />
            </div>
          </aside>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl border border-[#e2ead8] bg-[#fffdf5] px-5 py-3 text-xs text-[#54725a] dark:border-[#527056] dark:bg-[#294331] dark:text-[#d8ead2]">
        <span className="flex items-center gap-2"><CloudSun size={17} /> Local weather</span>
        <span className="flex items-center gap-2"><Leaf size={17} /> Personalized care</span>
        <span className="flex items-center gap-2"><Sprout size={17} /> Smarter garden planning</span>
      </div>
    </div>
  );
}
