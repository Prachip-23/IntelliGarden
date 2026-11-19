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

function DecorativeLeaves({ position = 'right' }: { position?: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-2 ${
        position === 'right' ? 'right-2' : 'left-2 -scale-x-100'
      } h-28 w-24 opacity-0`}
    >
      <div className="absolute left-1/2 top-1 h-24 w-[3px] rotate-[28deg] rounded-full bg-[#4f9c5a]" />
      <span className="absolute left-2 top-2 h-10 w-5 rotate-[-35deg] rounded-[100%_0_100%_0] bg-[#77b96b]" />
      <span className="absolute right-2 top-5 h-10 w-5 rotate-[45deg] rounded-[100%_0_100%_0] bg-[#8dc97b]" />
      <span className="absolute left-5 top-12 h-9 w-5 rotate-[-35deg] rounded-[100%_0_100%_0] bg-[#65aa62]" />
      <span className="absolute right-0 top-16 h-9 w-5 rotate-[45deg] rounded-[100%_0_100%_0] bg-[#a5d18a]" />
    </div>
  );
}
function BotanicalCorner({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 h-24 w-44 bg-contain bg-right-top bg-no-repeat opacity-75 [mask-image:linear-gradient(to_left,black_55%,transparent_100%)] ${className}`}
      style={{ backgroundImage: "url('/profile-art/profile-leaves.png')" }}
    />
  );
}
function BotanicalPlant() {
  return (
    <img
      src="/profile-art/profile-plant.png"
      alt=""
      className="h-full w-full object-contain object-bottom [mask-image:radial-gradient(ellipse_70%_75%_at_50%_65%,black_48%,transparent_100%)]"
    />
  );
}
function WateringCanArt() {
  return (
    <img
      src="/profile-art/profile-watering-can.png"
      alt=""
      className="h-full w-full object-contain object-bottom [mask-image:radial-gradient(ellipse_70%_75%_at_50%_65%,black_48%,transparent_100%)]"
    />
  );
}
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
        <BotanicalCorner className="right-0 top-0" />
        <div className="pointer-events-none absolute -right-5 -top-7 text-[#b3d6a1]/30">
          <Sprout size={125} strokeWidth={1.1} />
        </div>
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
          <aside className="relative flex min-h-[440px] flex-col items-center overflow-hidden rounded-[24px] border border-[#dcebcf] bg-gradient-to-b from-[#f2f9e6] via-[#e8f4d7] to-[#cbe7aa] px-4 pt-6 text-center dark:border-[#527056] dark:from-[#31543a] dark:to-[#426847]">
            <DecorativeLeaves position="left" />
            <div className="absolute -left-16 -top-12 h-48 w-48 rounded-full bg-white/30 blur-2xl" />
            <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#2d9a3b] to-[#14602e] text-[42px] font-bold text-white shadow-md">
              {(name.trim() || user.name || 'U').charAt(0).toUpperCase()}
            </div>
            <h2 className="relative z-10 mt-4 font-serif text-[30px] font-bold">{name || user.name}</h2>
            <div className="relative z-10 mt-2 flex max-w-full items-center gap-2 text-xs text-[#43684a] dark:text-white">
              <Mail size={15} className="shrink-0" />
              <span className="break-all">{user.email}</span>
            </div>
            <div className="relative z-10 mt-4 flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-semibold text-[#24643a]">
              <MapPin size={14} />
              {city || 'Add your city'}
            </div>
            <div className="pointer-events-none absolute inset-x-2 bottom-0 h-[165px]">
              <BotanicalPlant />
            </div>
          </aside>

          {/* Main form */}
          <section className={`${card} relative flex flex-col overflow-hidden p-5 sm:p-6`}>
            <BotanicalCorner className="right-0 top-0" />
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
          <aside className="relative min-h-[440px] overflow-hidden rounded-[24px] border border-[#dcebcf] bg-gradient-to-b from-[#fffdf5] via-[#eff7df] to-[#d4ecb8] p-6 dark:border-[#527056] dark:from-[#294331] dark:to-[#426847]">
            <DecorativeLeaves position="right" />
            <div className="relative z-10">
              <span className="inline-flex rounded-xl bg-[#e4f2d9] p-3 text-[#278748]"><Sprout size={24} /></span>
              <h2 className="mt-4 font-serif text-[26px] font-bold leading-tight">Grow Better With IntelliGarden</h2>
              <p className="mt-2 text-xs leading-5 text-[#648068] dark:text-[#d0e1cc]">
                A little personalization makes every plant-care day easier.
              </p>
              <div className="mt-4 space-y-3 text-sm font-medium">
                {[
                  'Accurate local weather',
                  'Personalized plant care',
                  'Smarter garden reminders',
                ].map(item => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="rounded-full bg-[#248b44] p-1 text-white"><Check size={14} /></span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[165px]">
              <WateringCanArt />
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



