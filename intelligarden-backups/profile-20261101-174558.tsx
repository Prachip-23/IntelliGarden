'use client';

import { useState, type FormEvent } from 'react';
import {
  Check, CloudSun, KeyRound, Leaf, LockKeyhole,
  Mail, MapPin, Save, ShieldCheck, Sprout, UserRound
} from 'lucide-react';
import { api } from '@/lib/client';
import { useUser } from '@/components/AppShell';
import { ErrorNote, Notice } from '@/components/ui';

const asset = '/profile-assets';

function BotanicalBranch({ position = 'right' }: { position?: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 z-0 h-28 w-44 opacity-90 ${
        position === 'right' ? 'right-0' : 'left-0 -scale-x-100'
      }`}
    >
      <svg viewBox="0 0 180 115" className="h-full w-full">
        <path d="M182 0 C143 20 125 35 90 50 C63 62 42 68 12 91" fill="none" stroke="#83a83e" strokeWidth="3" />
        {[
          [143, 20, -35], [120, 36, 35], [100, 44, -35],
          [79, 57, 35], [59, 66, -35], [37, 79, 35],
        ].map(([x, y, r], i) => (
          <ellipse
            key={i}
            cx={x} cy={y} rx="13" ry="25"
            transform={`rotate(${r} ${x} ${y})`}
            fill={i % 2 ? '#76b62d' : '#a7d848'}
            stroke="#4c8c31" strokeWidth="1.2"
          />
        ))}
      </svg>
    </div>
  );
}

function PlantArtwork() {
  return (
    <svg viewBox="0 0 300 235" className="h-full w-full" aria-hidden="true">
      <ellipse cx="150" cy="218" rx="103" ry="12" fill="#163b20" opacity=".18" />
      <path d="M147 153 Q123 95 93 49 M150 156 Q163 89 202 39 M148 155 Q140 77 151 22 M152 151 Q188 108 242 94 M145 154 Q109 111 57 105"
        fill="none" stroke="#3a853a" strokeWidth="6" strokeLinecap="round" />
      {[
        [86, 57, -38, 36, 18], [196, 49, 36, 42, 20],
        [151, 43, 0, 49, 20], [222, 100, 60, 42, 19],
        [67, 111, -60, 43, 21], [112, 96, -25, 38, 18],
        [182, 104, 35, 38, 19]
      ].map(([x, y, r, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry}
          transform={`rotate(${r} ${x} ${y})`}
          fill={i % 2 ? '#47a43c' : '#75c64b'}
          stroke="#287d38" strokeWidth="2"
        />
      ))}
      <path d="M103 156 L198 156 L183 211 Q150 222 119 211 Z"
        fill="#e9d7ad" stroke="#d2b887" strokeWidth="3" />
      <ellipse cx="150" cy="157" rx="49" ry="11" fill="#fff2d4" />
      <ellipse cx="150" cy="158" rx="39" ry="7" fill="#654b31" />
      <path d="M120 171 L130 205" stroke="#fff7df" strokeWidth="8" opacity=".55" />
    </svg>
  );
}

function WateringArtwork() {
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
      <ellipse cx="169" cy="220" rx="131" ry="12" fill="#143a20" opacity=".16" />
      <g stroke="#338044" strokeWidth="5" strokeLinecap="round">
        <path d="M75 180 Q55 135 50 108 M77 177 Q82 120 105 83 M86 177 Q115 126 150 112" fill="none" />
      </g>
      {[[45,112,-35],[65,131,30],[100,91,35],[122,120,60]].map(([x,y,r],i)=>(
        <ellipse key={i} cx={x} cy={y} rx="13" ry="27"
          transform={`rotate(${r} ${x} ${y})`}
          fill={i%2 ? '#8cc95d' : '#55aa45'} />
      ))}
      <g>
        <path d="M122 114 Q130 60 173 66 Q211 71 211 117" fill="none" stroke="#74b96a" strokeWidth="11" />
        <path d="M118 112 Q127 62 171 69 Q207 75 207 115" fill="none" stroke="#235f36" strokeWidth="3" />
        <path d="M115 116 L220 116 L211 206 Q166 225 125 206 Z"
          fill="#378b51" stroke="#1d6539" strokeWidth="4" />
        <ellipse cx="167" cy="116" rx="53" ry="12" fill="#76b76d" />
        <path d="M221 140 Q284 118 282 165 Q281 199 225 183"
          fill="none" stroke="#327e46" strokeWidth="16" strokeLinecap="round" />
        <path d="M121 141 L56 120 L43 139 L122 170 Z"
          fill="#63ac76" stroke="#287647" strokeWidth="4" />
        <ellipse cx="43" cy="130" rx="15" ry="7" transform="rotate(-25 43 130)"
          fill="#a2d6a0" stroke="#287647" strokeWidth="3" />
        <path d="M143 143 Q152 164 144 191" stroke="#9bd29a" strokeWidth="8" opacity=".6" fill="none" />
      </g>
      {[ [51,166], [39,183], [60,191] ].map(([x,y],i)=>(
        <path key={i} d={`M${x} ${y-10} Q${x-9} ${y+2} ${x} ${y+7} Q${x+9} ${y+2} ${x} ${y-10}`}
          fill="#79cbe3" />
      ))}
      {[[72,105,'#fff5cb'],[93,91,'#ffe79b'],[109,119,'#fef2ca']].map(([x,y,c],i)=>(
        <g key={i}>
          {[0,72,144,216,288].map((r)=>(
            <ellipse key={r} cx={Number(x)} cy={Number(y)-12} rx="6" ry="12"
              transform={`rotate(${r} ${x} ${y})`} fill={String(c)} />
          ))}
          <circle cx={Number(x)} cy={Number(y)} r="7" fill="#e6a52c" />
        </g>
      ))}
    </svg>
  );
}

export default function ProfilePage() {
  const user = useUser();
  const [name, setName] = useState(user.name || '');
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
      setError(err instanceof Error ? err.message : 'Unable to save changes.');
    } finally {
      setBusy(false);
    }
  }

  const panel = 'relative overflow-hidden rounded-[27px] border border-[#4c7655]/60 bg-gradient-to-br from-[#254a35] via-[#21422f] to-[#183a2a] text-[#f5faee] shadow-[0_15px_35px_rgba(0,0,0,0.16)] dark:border-[#5d8767]/50';
  const inputClass = 'w-full min-w-0 rounded-xl border border-[#73937b]/65 bg-[#365d44]/75 px-4 py-3 text-[15px] text-white outline-none placeholder:text-[#c3d1c6]/70 focus:border-[#a8d987] focus:ring-2 focus:ring-[#a8d987]/20';

  return (
    <div className="relative min-h-screen space-y-5 bg-[#10271b] p-4 text-[#f5faee] sm:p-6 lg:p-7">
      <header className={`${panel} flex min-h-[125px] items-center gap-5 px-6 py-5`}>
        <BotanicalBranch />
        <div className="relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e6f4d8] text-[#168341]">
          <UserRound size={31} />
        </div>
        <div className="relative z-10">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-[42px]">My Profile</h1>
          <p className="mt-1 text-sm text-[#d6e4d4] sm:text-base">
            Manage your account and personalize your garden.
          </p>
        </div>
      </header>

      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(230px,0.95fr)_minmax(420px,1.9fr)_minmax(250px,1fr)]">
        <aside className={`${panel} flex min-h-[560px] flex-col items-center px-5 pt-12 text-center`}>
          <BotanicalBranch position="left" />
          <div className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#1aa143] to-[#05702b] text-5xl font-bold text-white shadow-xl">
            {(name.trim() || user.name || 'G').charAt(0).toUpperCase()}
          </div>
          <h2 className="relative z-10 mt-5 break-words font-serif text-4xl font-bold">{name || user.name}</h2>
          <p className="relative z-10 mt-3 flex max-w-full items-center gap-2 break-all text-sm text-[#e0eae0]">
            <Mail size={17} className="shrink-0" /> {user.email}
          </p>
          <span className="relative z-10 mt-5 inline-flex items-center gap-2 rounded-full bg-[#eaf4e2] px-5 py-2 text-sm font-semibold text-[#1c5836]">
            <MapPin size={16} /> {city || 'Set your city'}
          </span>
          <div className="relative mt-auto w-full max-w-[310px] pt-10">
            <div className="absolute inset-x-0 bottom-0 h-32 rounded-full bg-[#8fbf54]/20 blur-3xl" />
            <div className="relative mx-auto h-[220px] max-w-[300px]">
              <PlantArtwork />
            </div>
          </div>
        </aside>

        <form onSubmit={submit} className={`${panel} flex min-h-[560px] flex-col gap-4 p-6 lg:p-7`}>
          <BotanicalBranch />
          <div className="relative z-10 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e6f4d8] text-[#168341]">
              <UserRound size={26} />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold sm:text-[30px]">Personal Information</h2>
              <p className="text-sm text-[#cbdccb]">Your basic account details</p>
            </div>
          </div>

          <ErrorNote message={error} />
          {saved && <Notice tone="mint">Your changes are saved. Reload the page to update your name in the menu.</Notice>}

          <div className="relative z-10 grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="block text-sm font-semibold">Full name</span>
              <input className={inputClass} required value={name} onChange={e => setName(e.target.value)} />
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-semibold">City</span>
              <input className={inputClass} required value={city} onChange={e => setCity(e.target.value)} />
            </label>
          </div>

          <div className="relative z-10 flex items-start gap-3 rounded-xl bg-[#376748]/75 px-4 py-3 text-sm text-[#e5f1e2]">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[#8cda9b]" />
            Your saved city is used for local weather and personalized plant-care advice.
          </div>

          <div className="my-1 border-t border-[#7da084]/35" />

          <div className="relative z-10 flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e6f4d8] text-[#168341]">
              <ShieldCheck size={27} />
            </span>
            <div>
              <h2 className="font-serif text-2xl font-bold sm:text-[30px]">Account Security</h2>
              <p className="text-sm text-[#cbdccb]">Change your password when needed</p>
            </div>
          </div>

          <div className="relative z-10 grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="block text-sm font-semibold">Current password</span>
              <span className="relative block">
                <LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#b9d1bc]" />
                <input className={`${inputClass} pl-10`} type="password" autoComplete="current-password" placeholder="Current password" value={currentPassword} onChange={e => setCurrent(e.target.value)} />
              </span>
            </label>
            <label className="space-y-2">
              <span className="block text-sm font-semibold">New password</span>
              <span className="relative block">
                <KeyRound size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#b9d1bc]" />
                <input className={`${inputClass} pl-10`} type="password" autoComplete="new-password" minLength={8} placeholder="New password" value={newPassword} onChange={e => setNew(e.target.value)} />
              </span>
            </label>
          </div>

          <p className="text-sm leading-6 text-[#d6e4d4]">
            Leave both password fields empty to update only your name or city.
            New passwords must contain at least 8 characters.
          </p>

          <div className="relative z-10 mt-auto flex justify-end pt-3">
            <button disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#1b9b47] to-[#087137] px-7 py-3.5 font-semibold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60">
              <Save size={19} /> {busy ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <aside className={`${panel} flex min-h-[560px] flex-col p-6 lg:p-7`}>
          <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6f4d8] text-[#168341]">
            <Sprout size={29} />
          </div>
          <h2 className="relative z-10 mt-5 font-serif text-3xl font-bold leading-tight">
            Grow Better With IntelliGarden
          </h2>
          <p className="relative z-10 mt-3 text-sm leading-6 text-[#d9e7d6]">
            A little personalization makes every plant-care day easier.
          </p>
          <div className="relative z-10 mt-6 space-y-4">
            {['Accurate local weather', 'Personalized plant care', 'Smarter garden reminders'].map(item => (
              <div key={item} className="flex items-center gap-3 text-sm font-medium">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#239d51]">
                  <Check size={17} />
                </span>
                {item}
              </div>
            ))}
          </div>
          <div className="relative mt-auto min-h-[220px] pt-6">
            <div className="absolute inset-x-0 bottom-0 h-36 rounded-full bg-[#9fcb5d]/20 blur-3xl" />
            <div className="relative h-[220px] w-full">
              <WateringArtwork />
            </div>
          </div>
        </aside>
      </div>

      <footer className={`${panel} flex flex-wrap items-center gap-x-10 gap-y-3 px-6 py-4 text-sm font-medium`}>
        <span className="flex items-center gap-2"><CloudSun size={20} className="text-[#8bd48b]" /> Local weather</span>
        <span className="flex items-center gap-2"><Leaf size={20} className="text-[#8bd48b]" /> Personalized care</span>
        <span className="flex items-center gap-2"><Sprout size={20} className="text-[#8bd48b]" /> Smarter garden planning</span>
      </footer>
    </div>
  );
}
