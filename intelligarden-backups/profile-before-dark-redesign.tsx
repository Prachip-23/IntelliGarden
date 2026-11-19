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
  Droplets,
  Flower2,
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

  const card = 'rounded-[24px] border border-[#e1e9d9] bg-[#fffdf5] shadow-[0_8px_26px_rgba(30,63,35,0.07)] dark:border-[#4e6b50] dark:bg-[#294331]';
  const input = 'mt-2 w-full rounded-xl border border-[#ccdcc7] bg-[#fafcf7] px-4 py-3 text-sm text-[#183c27] outline-none focus:border-[#278d48] focus:ring-2 focus:ring-[#b3dca9]/50 dark:border-[#608064] dark:bg-[#36533e] dark:text-white';

  return (
    <div className="relative pb-5 text-[#173b27] dark:text-[#edf7e9]">
      <header className={`${card} relative mb-4 flex items-center gap-4 overflow-hidden px-6 py-5`}>
        
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e4f2d9] text-[#218b44]">
          <UserRound size={28} />
        </div>
        <div className="relative">
          <h1 className="font-serif text-[34px] font-bold">My Profile</h1>
          <p className="text-sm text-[#6d846d] dark:text-[#d0e1cc]">
            Manage your account and personalize your garden.
          </p>
        </div>
      </header>

      <div className="mb-3 space-y-2">
        <ErrorNote message={error} />
        {saved && <Notice tone="mint">Your changes are saved. Reload the page to see your updated name in the sidebar.</Notice>}
      </div>

      <form onSubmit={submit}>
        <div className="grid items-stretch gap-4 xl:grid-cols-[minmax(220px,0.9fr)_minmax(0,1.85fr)_minmax(250px,1fr)]">
          {/* Profile identity */}
          <aside className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[24px] border border-[#d9e8ca] bg-gradient-to-b from-[#f2f9e8] via-[#e6f3d8] to-[#c9e6ad] p-5 text-center shadow-[0_10px_28px_rgba(25,65,35,0.07)] dark:border-[#46684e] dark:from-[#2d4936] dark:via-[#35583f] dark:to-[#416b49]">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/30 blur-3xl dark:bg-[#78bd74]/10" />
            <div className="pointer-events-none absolute -left-10 bottom-12 h-40 w-40 rounded-full bg-[#91c877]/25 blur-3xl" />

            <div className="relative z-10">
              <div className="mx-auto flex h-[86px] w-[86px] items-center justify-center rounded-full bg-gradient-to-br from-[#2e9a41] to-[#12612c] text-[38px] font-bold text-white shadow-lg">
                {(name.trim() || user.name || 'U').charAt(0).toUpperCase()}
              </div>

              <h2 className="mt-3 font-serif text-[28px] font-bold">
                {name || user.name}
              </h2>

              <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[#54725b] dark:text-[#d7e9d5]">
                <Mail size={14} className="shrink-0" />
                <span className="break-all">{user.email}</span>
              </div>

              <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs font-semibold text-[#24643a] dark:bg-[#e4f2d8]">
                <MapPin size={14} />
                {city || 'Add your city'}
              </span>
            </div>

            <div className="relative z-10 mt-auto pt-5">
              <div className="relative overflow-hidden rounded-[20px] border border-white/60 bg-white/45 p-4 text-left backdrop-blur-sm dark:border-[#719277]/35 dark:bg-[#183b29]/45">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#d8edc5] text-[#18883b] dark:bg-[#466e4b] dark:text-[#c5efb6]">
                    <Sprout size={28} />
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-bold">My Garden Space</h3>
                    <p className="text-xs text-[#5e7d60] dark:text-[#c8ddc4]">
                      Every little plant deserves care.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-[#e6f3d6]/80 px-3 py-3 dark:bg-[#41694a]/70">
                  <div className="flex items-center gap-2 text-xs font-medium">
                    <Leaf size={17} className="text-[#168c3b] dark:text-[#a6e6a2]" />
                    Grow something beautiful
                  </div>
                  <Flower2 size={23} className="text-[#6ba85b] dark:text-[#a8d994]" />
                </div>

                <a href="/garden" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b7139] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#145b2d] dark:bg-[#8ccf7a] dark:text-[#153b24] dark:hover:bg-[#b0e59d]">
                  <Sprout size={17} />
                  Explore My Garden
                </a>
              </div>
            </div>
          </aside>


          {/* Main form */}
          <section className={`${card} relative flex flex-col overflow-hidden p-5 sm:p-6`}>
            
            <div className="mb-3 flex items-center gap-3">
              <span className="rounded-xl bg-[#e4f2d9] p-2.5 text-[#278748]"><UserRound size={21} /></span>
              <div>
                <h2 className="font-serif text-[24px] font-bold">Personal Information</h2>
                <p className="text-xs text-[#6d846d] dark:text-[#d0e1cc]">Your basic account details</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Full name
                <input className={input} required value={name} onChange={e => setName(e.target.value)} />
              </label>
              <label className="block text-sm font-semibold">
                City
                <input className={input} required value={city} onChange={e => setCity(e.target.value)} />
              </label>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#eaf5df] p-3 text-xs leading-5 text-[#416b47] dark:bg-[#3b5941] dark:text-[#d8ead2]">
              <MapPin size={17} className="shrink-0 text-[#278b45]" />
              Your saved city is used for local weather and personalized plant-care advice.
            </div>

            <div className="my-3 border-t border-[#e2ead9] dark:border-[#527056]" />

            <div className="mb-3 flex items-center gap-3">
              <span className="rounded-xl bg-[#e4f2d9] p-2.5 text-[#278748]"><ShieldCheck size={21} /></span>
              <div>
                <h2 className="font-serif text-[24px] font-bold">Account Security</h2>
                <p className="text-xs text-[#6d846d] dark:text-[#d0e1cc]">Change your password when needed</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Current password
                <div className="relative">
                  <LockKeyhole size={16} className="pointer-events-none absolute left-3 top-[23px] text-[#7b947c]" />
                  <input className={`${input} pl-10`} type="password" autoComplete="current-password" value={currentPassword} onChange={e => setCurrent(e.target.value)} placeholder="Current password" />
                </div>
              </label>
              <label className="block text-sm font-semibold">
                New password
                <div className="relative">
                  <KeyRound size={16} className="pointer-events-none absolute left-3 top-[23px] text-[#7b947c]" />
                  <input className={`${input} pl-10`} type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={e => setNew(e.target.value)} placeholder="New password" />
                </div>
              </label>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#728572] dark:text-[#d0e1cc]">
              Leave both password fields empty to update only your name or city. New passwords must contain at least 8 characters.
            </p>

            <div className="mt-auto flex justify-end pt-4">
              <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#277b43] to-[#14542e] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-50">
                <Save size={17} />
                {busy ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </section>
          {/* Botanical benefits */}
          <aside className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[24px] border border-[#d9e8ca] bg-gradient-to-b from-[#fffdf5] via-[#f0f8e6] to-[#d8eebd] p-5 shadow-[0_10px_28px_rgba(25,65,35,0.07)] dark:border-[#46684e] dark:from-[#304b38] dark:via-[#355840] dark:to-[#456d4b]">
            <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#c3e8a8]/50 blur-3xl dark:bg-[#8dcf85]/10" />

            <div className="relative z-10">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dff1d1] text-[#16883a] dark:bg-[#527b54] dark:text-[#d6f5c6]">
                <Sprout size={26} />
              </span>

              <h2 className="mt-4 font-serif text-[25px] font-bold leading-tight">
                Grow Better With IntelliGarden
              </h2>

              <p className="mt-2 text-xs leading-5 text-[#648068] dark:text-[#d1e6ce]">
                Your personal gardening companion for healthier, happier plants.
              </p>

              <div className="mt-5 space-y-3">
                {[
                  'Accurate local weather',
                  'Personalized plant care',
                  'Smarter garden reminders',
                ].map(item => (
                  <div key={item} className="flex items-center gap-3 text-sm font-medium">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#258c43] text-white dark:bg-[#8dd17e] dark:text-[#153b24]">
                      <Check size={14} />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-auto pt-5">
              <div className="rounded-[20px] border border-white/65 bg-white/50 p-4 backdrop-blur-sm dark:border-[#789779]/35 dark:bg-[#193b2b]/45">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dcefcf] text-[#16863b] dark:bg-[#456f4c] dark:text-[#b4e7aa]">
                    <Flower2 size={27} />
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-bold">Explore & Learn</h3>
                    <p className="text-xs leading-5 text-[#617d61] dark:text-[#c8dfc4]">
                      Discover plants and their growing tips.
                    </p>
                  </div>
                </div>

                <a href="/plants" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b7139] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#145b2d] dark:bg-[#8ccf7a] dark:text-[#153b24] dark:hover:bg-[#b0e59d]">
                  <Leaf size={17} />
                  Explore Plant Library
                </a>
              </div>
            </div>
          </aside>
        </div>
      </form>

      <div className={`${card} mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 px-5 py-3 text-xs font-medium`}>
        <span className="flex items-center gap-2"><CloudSun size={17} className="text-[#278b45]" /> Local weather</span>
        <span className="flex items-center gap-2"><Leaf size={17} className="text-[#278b45]" /> Personalized care</span>
        <span className="flex items-center gap-2"><Sprout size={17} className="text-[#278b45]" /> Smarter garden planning</span>
      </div>
    </div>
  );
}




