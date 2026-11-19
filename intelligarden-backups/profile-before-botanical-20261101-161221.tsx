'use client';

import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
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
      setError(
        err instanceof Error ? err.message : 'Could not update profile.'
      );
    } finally {
      setBusy(false);
    }
  }

  const card =
    'rounded-[23px] border border-[#e2e9d9] bg-[#fffdf5] shadow-[0_5px_18px_rgba(28,64,31,0.06)] dark:border-[#4e6b50] dark:bg-[#294331]';

  const input =
    'mt-2 w-full rounded-[13px] border border-[#cdddc7] bg-[#fafcf6] px-4 py-3 text-sm text-[#183e28] outline-none transition focus:border-[#348b4e] focus:ring-2 focus:ring-[#a9d7a8]/50 dark:border-[#608064] dark:bg-[#36533e] dark:text-white';

  return (
    <div className="relative min-h-screen overflow-hidden pb-7 text-[#173b27] dark:text-[#edf7e9]">

      {/* Page heading */}
      <header className="relative mb-5 flex flex-wrap items-center justify-between gap-4 rounded-[23px] border border-[#e2e9d9] bg-[#fffdf4] px-6 py-5 dark:border-[#4e6b50] dark:bg-[#294331]">
        <div className="pointer-events-none absolute right-4 top-0 opacity-15">
          <Leaf size={100} className="rotate-[-25deg] text-[#278b42]" />
        </div>

        <div className="relative flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-[#e4f2d5] text-[#25863f] dark:bg-[#46694a] dark:text-[#d5f0c7]">
            <UserRound size={34} />
          </div>

          <div>
            <h1 className="font-serif text-[30px] font-bold leading-tight sm:text-[37px]">
              My Profile
            </h1>
            <p className="mt-1 text-sm text-[#718672] dark:text-[#d1e2cd]">
              Manage your account and personalize your garden.
            </p>
          </div>
        </div>

        <div className="relative flex items-center gap-3 rounded-2xl bg-[#edf6e5] px-4 py-3 dark:bg-[#3a5941]">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#23663c] text-lg font-bold text-white">
            {(name.trim() || user.name || 'U').charAt(0).toUpperCase()}
          </div>

          <div className="min-w-0">
            <p className="font-bold">{name || user.name}</p>
            <p className="max-w-[230px] truncate text-xs text-[#64816b] dark:text-[#d1e2cd]">
              {user.email}
            </p>
          </div>
        </div>
      </header>

      <div className="mb-4">
        <ErrorNote message={error} />
        {saved && (
          <Notice tone="mint">
            Your changes are saved. Reload the page to see your new
            name in the sidebar.
          </Notice>
        )}
      </div>

      <form onSubmit={submit}>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(290px,0.85fr)]">

          {/* Main form */}
          <div className="space-y-4">
            <section className={`${card} p-5 sm:p-6`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5f2d9] text-[#278447]">
                  <UserRound size={22} />
                </div>

                <div>
                  <h2 className="font-serif text-[23px] font-bold">
                    Personal Information
                  </h2>
                  <p className="text-xs text-[#718672] dark:text-[#d1e2cd]">
                    Your basic account details
                  </p>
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

              <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[#eff6e7] p-3 text-xs leading-5 text-[#537558] dark:bg-[#3b5941] dark:text-[#d1e2cd]">
                <MapPin size={17} className="shrink-0 text-[#258747]" />
                Your saved city is used for local weather and
                personalized plant-care advice.
              </div>
            </section>

            <section className={`${card} p-5 sm:p-6`}>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5f2d9] text-[#278447]">
                  <ShieldCheck size={23} />
                </div>

                <div>
                  <h2 className="font-serif text-[23px] font-bold">
                    Account Security
                  </h2>
                  <p className="text-xs text-[#718672] dark:text-[#d1e2cd]">
                    Change your password when needed
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Current password
                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="pointer-events-none absolute left-3 top-[23px] text-[#7a947c]"
                    />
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
                    <KeyRound
                      size={17}
                      className="pointer-events-none absolute left-3 top-[23px] text-[#7a947c]"
                    />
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

              <p className="mt-3 text-xs text-[#718672] dark:text-[#d1e2cd]">
                Leave both password fields empty if you only want
                to update your name or city. New passwords must
                contain at least 8 characters.
              </p>
            </section>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b from-[#2d7847] to-[#185330] px-7 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
            >
              {busy ? (
                'Saving...'
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>

          {/* Right botanical column */}
          <aside className="space-y-4">
            <section className="relative overflow-hidden rounded-[23px] bg-gradient-to-br from-[#174d30] to-[#387b49] p-6 text-white shadow-lg">
              <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25"
                style={{ backgroundImage: "url('/plants/mint.jpg')" }}
              />

              <div className="relative">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                  <Sprout size={28} />
                </div>

                <h2 className="font-serif text-[25px] font-bold">
                  Your Garden, Your Space
                </h2>

                <p className="mt-3 text-sm leading-7 text-white/85">
                  Keep your profile updated to make your IntelliGarden
                  experience more personal and helpful.
                </p>

                <div className="mt-6 space-y-3 border-t border-white/20 pt-5">
                  <div className="flex items-center gap-3 text-sm">
                    <CloudSun size={20} />
                    Location-based weather
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Leaf size={20} />
                    Personalized care guidance
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <CheckCircle2 size={20} />
                    Smarter garden reminders
                  </div>
                </div>
              </div>
            </section>

            <section className={`${card} p-5`}>
              <div className="mb-3 flex items-center gap-2">
                <Mail size={20} className="text-[#278447]" />
                <h2 className="font-serif text-xl font-bold">
                  Account Email
                </h2>
              </div>

              <p className="break-all rounded-xl bg-[#f1f6ea] px-4 py-3 text-sm text-[#3e6046] dark:bg-[#38543e] dark:text-[#e1efdc]">
                {user.email}
              </p>

              <p className="mt-3 text-xs text-[#718672] dark:text-[#d1e2cd]">
                This email identifies your IntelliGarden account.
              </p>
            </section>
          </aside>
        </div>
      </form>
    </div>
  );
}
