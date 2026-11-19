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
    'relative overflow-hidden rounded-[25px] border border-[#e1e9d8] bg-[#fffdf5] shadow-[0_7px_22px_rgba(30,63,35,0.08)] dark:border-[#4d6851] dark:bg-[#294331]';

  const input =
    'mt-2 w-full rounded-xl border border-[#ccdcc7] bg-[#fafcf7] px-4 py-3 text-sm text-[#183c27] outline-none transition focus:border-[#278d48] focus:ring-2 focus:ring-[#b3dca9]/50 dark:border-[#608064] dark:bg-[#36533e] dark:text-white';

  return (
    <div className="relative min-h-[calc(100dvh-110px)] text-[#153b26] dark:text-[#edf7e9]">

      {/* HEADER */}
      <header className="relative mb-5 flex min-h-[112px] items-center overflow-hidden rounded-[25px] border border-[#edf0e5] bg-[#fffdf5] px-6 py-5 dark:border-[#4d6851] dark:bg-[#294331]">
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-[45%] bg-contain bg-right-top bg-no-repeat opacity-90"
          style={{ backgroundImage: "url('/profile/profile-leaves.png')" }}
        />

        <div className="relative z-10 flex items-center gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e4f3cf] text-[#168b38]">
            <UserRound size={34} />
          </span>

          <div>
            <h1 className="font-serif text-4xl font-bold tracking-tight">
              My Profile
            </h1>
            <p className="mt-1 text-sm text-[#58745e] dark:text-[#d5e7d2]">
              Manage your account and personalize your garden.
            </p>
          </div>
        </div>
      </header>

      <div className="mb-3 space-y-2">
        <ErrorNote message={error} />
        {saved && (
          <Notice tone="mint">
            Your changes are saved. Reload the page to see your updated name in the sidebar.
          </Notice>
        )}
      </div>

      <form onSubmit={submit}>
        <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(235px,0.9fr)_minmax(0,1.85fr)_minmax(275px,1.05fr)]">

          {/* LEFT — PROFILE + REAL PLANT */}
          <aside className="relative flex min-h-[570px] flex-col items-center overflow-hidden rounded-[25px] bg-gradient-to-b from-[#f2f9de] via-[#edf7d8] to-[#c9e99a] px-4 pt-11 text-center shadow-sm dark:from-[#31543a] dark:to-[#426847]">

            <div
              className="pointer-events-none absolute left-0 top-0 h-[180px] w-[180px] bg-contain bg-left-top bg-no-repeat"
              style={{ backgroundImage: "url('/profile/profile-leaves.png')" }}
            />

            <div className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#2d9b26] to-[#08601f] text-[46px] font-bold text-white shadow-lg">
              {(name.trim() || user.name || 'U').charAt(0).toUpperCase()}
            </div>

            <h2 className="relative z-10 mt-5 font-serif text-[32px] font-bold">
              {name || user.name}
            </h2>

            <div className="relative z-10 mt-3 flex max-w-full items-center gap-2 text-xs text-[#315c3b] dark:text-white">
              <Mail size={16} className="shrink-0" />
              <span className="break-all">{user.email}</span>
            </div>

            <span className="relative z-10 mt-5 inline-flex items-center gap-2 rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-[#1b6630]">
              <MapPin size={16} />
              {city || 'Add your city'}
            </span>

            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[275px] bg-contain bg-bottom bg-no-repeat"
              style={{ backgroundImage: "url('/profile/profile-plant.png')" }}
            />
          </aside>

          {/* CENTER — FORM */}
          <section className={`${card} flex flex-col p-5 sm:p-6`}>

            <div
              className="pointer-events-none absolute right-0 top-0 h-24 w-36 bg-contain bg-right-top bg-no-repeat opacity-70"
              style={{ backgroundImage: "url('/profile/profile-leaves.png')" }}
            />

            <div className="relative z-10 flex items-center gap-3">
              <span className="rounded-xl bg-[#e5f3d8] p-3 text-[#218940]">
                <UserRound size={23} />
              </span>
              <div>
                <h2 className="font-serif text-[26px] font-bold">
                  Personal Information
                </h2>
                <p className="text-xs text-[#6c856d] dark:text-[#d5e7d2]">
                  Your basic account details
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Full name
                <input
                  className={input}
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </label>

              <label className="block text-sm font-semibold">
                City
                <input
                  className={input}
                  required
                  value={city}
                  onChange={e => setCity(e.target.value)}
                />
              </label>
            </div>

            <div className="relative z-10 mt-5 flex items-center gap-3 rounded-xl bg-[#eaf6dc] p-4 text-xs leading-5 text-[#315f39] dark:bg-[#395b40] dark:text-white">
              <MapPin size={19} className="shrink-0 text-[#1a913e]" />
              Your saved city is used for local weather and personalized plant-care advice.
            </div>

            <div className="my-6 border-t border-[#e0e8d7] dark:border-[#557058]" />

            <div className="relative z-10 flex items-center gap-3">
              <span className="rounded-xl bg-[#e5f3d8] p-3 text-[#218940]">
                <ShieldCheck size={23} />
              </span>
              <div>
                <h2 className="font-serif text-[26px] font-bold">
                  Account Security
                </h2>
                <p className="text-xs text-[#6c856d] dark:text-[#d5e7d2]">
                  Change your password when needed
                </p>
              </div>
            </div>

            <div className="relative z-10 mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Current password
                <div className="relative">
                  <LockKeyhole size={17} className="pointer-events-none absolute left-3 top-[23px] text-[#79927a]" />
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
                  <KeyRound size={17} className="pointer-events-none absolute left-3 top-[23px] text-[#79927a]" />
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

            <p className="relative z-10 mt-5 text-xs leading-6 text-[#617a63] dark:text-[#d5e7d2]">
              Leave both password fields empty if you only want to update your name or city.
              New passwords must contain at least 8 characters.
            </p>

            <div className="mt-auto flex justify-end pt-5">
              <button
                type="submit"
                disabled={busy}
                className="relative z-10 inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#16852f] to-[#075321] px-7 py-3 font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
              >
                <Save size={18} />
                {busy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

            <div
              className="pointer-events-none absolute bottom-0 left-0 h-20 w-32 bg-contain bg-bottom bg-no-repeat opacity-70"
              style={{ backgroundImage: "url('/profile/profile-leaves.png')" }}
            />
          </section>

          {/* RIGHT — GARDEN + WATERING CAN */}
          <aside className="relative min-h-[570px] overflow-hidden rounded-[25px] border border-[#e1e9d8] bg-gradient-to-b from-[#fffef6] via-[#f2f9df] to-[#d3edaa] p-6 shadow-sm dark:border-[#4d6851] dark:from-[#294331] dark:to-[#426847]">

            <div
              className="pointer-events-none absolute right-0 top-0 h-36 w-40 bg-contain bg-right-top bg-no-repeat"
              style={{ backgroundImage: "url('/profile/profile-leaves.png')" }}
            />

            <div className="relative z-10">
              <span className="inline-flex rounded-xl bg-[#e5f3d8] p-3 text-[#188b38]">
                <Sprout size={26} />
              </span>

              <h2 className="mt-5 max-w-[260px] font-serif text-[28px] font-bold leading-tight">
                Why Keep Your Profile Updated?
              </h2>

              <div className="mt-8 space-y-6 text-sm font-medium">
                {[
                  'Get accurate local weather',
                  'Receive personalized plant care',
                  'Keep track of garden reminders',
                ].map(item => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="flex shrink-0 rounded-full bg-[#208b3b] p-1 text-white">
                      <Check size={15} />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[255px] bg-contain bg-bottom bg-no-repeat"
              style={{ backgroundImage: "url('/profile/profile-watering-can.png')" }}
            />
          </aside>
        </div>

        {/* BOTTOM FEATURE STRIP */}
        <div className="relative mt-5 flex flex-wrap items-center gap-x-9 gap-y-3 overflow-hidden rounded-[22px] border border-[#e1e9d8] bg-[#fffdf5] px-6 py-4 text-sm font-semibold shadow-sm dark:border-[#4d6851] dark:bg-[#294331]">
          <span className="relative z-10 flex items-center gap-3">
            <CloudSun size={21} className="text-[#439b36]" />
            Local weather
          </span>
          <span className="relative z-10 flex items-center gap-3">
            <Leaf size={21} className="text-[#439b36]" />
            Personalized care
          </span>
          <span className="relative z-10 flex items-center gap-3">
            <Sprout size={21} className="text-[#439b36]" />
            Smarter garden planning
          </span>

          <div
            className="pointer-events-none absolute bottom-0 right-0 h-full w-44 bg-contain bg-right-bottom bg-no-repeat"
            style={{ backgroundImage: "url('/profile/profile-leaves.png')" }}
          />
        </div>
      </form>
    </div>
  );
}
