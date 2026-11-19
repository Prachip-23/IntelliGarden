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
      } h-28 w-24 opacity-40`}
    >
      <div className="absolute left-1/2 top-1 h-24 w-[3px] rotate-[28deg] rounded-full bg-[#4f9c5a]" />
      <span className="absolute left-2 top-2 h-10 w-5 rotate-[-35deg] rounded-[100%_0_100%_0] bg-[#77b96b]" />
      <span className="absolute right-2 top-5 h-10 w-5 rotate-[45deg] rounded-[100%_0_100%_0] bg-[#8dc97b]" />
      <span className="absolute left-5 top-12 h-9 w-5 rotate-[-35deg] rounded-[100%_0_100%_0] bg-[#65aa62]" />
      <span className="absolute right-0 top-16 h-9 w-5 rotate-[45deg] rounded-[100%_0_100%_0] bg-[#a5d18a]" />
    </div>
  );
}
function BotanicalPlant() {
  return (
    <svg viewBox="0 0 300 240" fill="none" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="plantLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#9ad66c" />
          <stop offset=".55" stopColor="#3c9b48" />
          <stop offset="1" stopColor="#126235" />
        </linearGradient>
        <linearGradient id="plantPot" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#d6e6c8" />
          <stop offset="1" stopColor="#7ea77e" />
        </linearGradient>
      </defs>

      <ellipse cx="150" cy="226" rx="83" ry="9" fill="#31633b" opacity=".12" />

      <g stroke="#347b43" strokeWidth="4" strokeLinecap="round">
        <path d="M150 160 C145 104 111 72 72 42" />
        <path d="M150 160 C163 99 195 65 233 38" />
        <path d="M150 160 C141 103 139 56 150 17" />
        <path d="M150 160 C113 119 78 112 43 101" />
        <path d="M150 160 C188 124 218 111 259 99" />
      </g>

      <g fill="url(#plantLeaf)" stroke="#277b3c" strokeWidth="1.5">
        <path d="M145 124 C90 121 54 92 47 47 C102 49 135 78 145 124Z" />
        <path d="M154 119 C209 113 245 84 254 43 C199 47 164 74 154 119Z" />
        <path d="M150 108 C115 75 124 36 150 8 C180 38 184 77 150 108Z" />
        <path d="M120 148 C66 156 34 134 22 103 C72 89 106 107 120 148Z" />
        <path d="M177 147 C225 152 264 130 278 99 C226 91 192 111 177 147Z" />
        <path d="M141 142 C103 105 91 73 104 43 C144 65 159 102 141 142Z" />
        <path d="M159 141 C197 105 211 76 200 46 C160 64 144 104 159 141Z" />
      </g>

      <path d="M103 163 H197 L187 220 Q150 233 113 220 Z" fill="url(#plantPot)" stroke="#7b9e79" strokeWidth="2" />
      <rect x="97" y="157" width="106" height="15" rx="7" fill="#b8d5aa" />
      <path d="M123 179 L117 209" stroke="white" strokeWidth="5" strokeLinecap="round" opacity=".25" />
    </svg>
  );
}

function WateringCanArt() {
  return (
    <svg viewBox="0 0 320 245" fill="none" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="canBody" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#b2d9a2" />
          <stop offset=".55" stopColor="#5f9d72" />
          <stop offset="1" stopColor="#286947" />
        </linearGradient>
      </defs>

      <ellipse cx="162" cy="230" rx="103" ry="10" fill="#315f3a" opacity=".12" />

      <g stroke="#448a51" strokeWidth="3" strokeLinecap="round">
        <path d="M157 127 Q130 79 118 34" />
        <path d="M162 125 Q169 64 187 20" />
        <path d="M168 124 Q206 84 239 49" />
        <path d="M150 120 Q104 98 79 72" />
      </g>

      <g fill="#74b65e">
        <ellipse cx="113" cy="61" rx="11" ry="25" transform="rotate(-40 113 61)" />
        <ellipse cx="180" cy="51" rx="12" ry="28" transform="rotate(27 180 51)" />
        <ellipse cx="224" cy="73" rx="12" ry="25" transform="rotate(50 224 73)" />
        <ellipse cx="95" cy="95" rx="12" ry="22" transform="rotate(-65 95 95)" />
      </g>

      <g>
        <circle cx="118" cy="35" r="17" fill="#f4b8a4" />
        <circle cx="118" cy="35" r="7" fill="#e3a13a" />
        <circle cx="188" cy="22" r="19" fill="#f9d16b" />
        <circle cx="188" cy="22" r="8" fill="#b97624" />
        <circle cx="239" cy="48" r="17" fill="#b8a4e7" />
        <circle cx="239" cy="48" r="7" fill="#f4d06c" />
        <circle cx="79" cy="71" r="14" fill="#f6a8b6" />
        <circle cx="79" cy="71" r="6" fill="#f5dc79" />
      </g>

      <path d="M105 118 H220 L207 218 Q160 235 116 218 Z" fill="url(#canBody)" stroke="#397a4f" strokeWidth="3" />
      <ellipse cx="162" cy="119" rx="59" ry="12" fill="#407a4d" />
      <path d="M219 137 C285 121 291 159 266 186 C255 199 236 192 224 179" stroke="#397a4f" strokeWidth="14" strokeLinecap="round" />
      <path d="M106 141 L42 116 L32 126 L102 165Z" fill="#7bad83" stroke="#397a4f" strokeWidth="3" />
      <ellipse cx="34" cy="120" rx="12" ry="8" fill="#a2c99b" stroke="#397a4f" strokeWidth="3" />
      <path d="M132 149 Q146 178 132 209" stroke="white" strokeWidth="6" strokeLinecap="round" opacity=".2" />

      <g fill="#65b8d2">
        <path d="M27 148 Q21 158 27 163 Q33 158 27 148Z" />
        <path d="M46 160 Q40 170 46 175 Q52 170 46 160Z" />
        <path d="M18 176 Q12 186 18 191 Q24 186 18 176Z" />
      </g>
    </svg>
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

  const card = 'rounded-[24px] border border-[#e1e9d9] bg-[#fffdf5] shadow-[0_6px_22px_rgba(30,63,35,0.06)] dark:border-[#4e6b50] dark:bg-[#294331]';
  const input = 'mt-2 w-full rounded-xl border border-[#ccdcc7] bg-[#fafcf7] px-4 py-3 text-sm text-[#183c27] outline-none focus:border-[#278d48] focus:ring-2 focus:ring-[#b3dca9]/50 dark:border-[#608064] dark:bg-[#36533e] dark:text-white';

  return (
    <div className="relative pb-5 text-[#173b27] dark:text-[#edf7e9]">
      <header className={`${card} relative mb-4 flex items-center gap-4 overflow-hidden px-6 py-5`}>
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
          <section className={`${card} flex flex-col p-5 sm:p-6`}>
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

