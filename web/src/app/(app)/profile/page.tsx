'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Check, CloudSun, KeyRound, Leaf, LockKeyhole,
  Mail, MapPin, Save, ShieldCheck, Sprout, UserRound
} from 'lucide-react';
import { api } from '@/lib/client';
import { useUser } from '@/components/AppShell';
import { ErrorNote, Notice } from '@/components/ui';

function BotanicalBranch({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 140" fill="none" className={className} aria-hidden="true">
      <path d="M240 8C180 20 139 51 93 88 67 107 39 119 4 135" stroke="#638b3b" strokeWidth="3.5" strokeLinecap="round"/>
      {[
        [194,27,-35],[167,45,38],[142,55,-38],[117,76,40],
        [91,89,-36],[67,106,37],[212,13,35],[154,34,-48]
      ].map(([x,y,r],i)=>(
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 0C-21-4-32-20-24-39-6-39 9-24 0 0Z" fill={i%2 ? '#80b84c':'#a7d66a'} stroke="#6da34a" strokeWidth="1.5"/>
          <path d="M0 0-18-30" stroke="#d8efb6" strokeWidth="1.5"/>
        </g>
      ))}
    </svg>
  );
}

function PottedPlant() {
  return (
    <svg viewBox="0 0 300 230" className="h-full w-full" role="img" aria-label="Decorative green potted plant">
      <ellipse cx="150" cy="216" rx="101" ry="10" fill="#5c8d42" opacity=".13"/>
      <path d="M150 160Q116 94 78 55M150 160Q168 86 210 43M150 160Q140 75 151 23M150 160Q106 129 47 110M150 160Q194 118 253 102" fill="none" stroke="#357e43" strokeWidth="6" strokeLinecap="round"/>
      {[
        [79,68,-40],[110,92,-25],[150,42,0],[186,66,30],
        [216,57,48],[55,110,-68],[92,133,-52],[206,119,52],
        [245,110,65],[134,82,-15],[169,104,18]
      ].map(([x,y,r],i)=>(
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 22C-34-5-24-43 0-57 26-37 31-4 0 22Z" fill={i%3===0?'#77be48':i%3===1?'#399849':'#54ad47'} stroke="#297c3b" strokeWidth="2"/>
          <path d="M0 19V-42" stroke="#a5d77a" strokeWidth="2" opacity=".7"/>
        </g>
      ))}
      <path d="M104 165H197L185 210Q150 222 117 210Z" fill="#e9d5a7" stroke="#c8aa78" strokeWidth="3"/>
      <ellipse cx="150" cy="165" rx="47" ry="9" fill="#f5e7c7"/>
      <ellipse cx="150" cy="165" rx="38" ry="5" fill="#765438"/>
      <path d="M121 182L125 201" stroke="#fff4d7" strokeWidth="5" strokeLinecap="round"/>
    </svg>
  );
}

function WateringCan() {
  return (
    <svg viewBox="0 0 320 230" className="h-full w-full" role="img" aria-label="Decorative green watering can and flowers">
      <ellipse cx="180" cy="218" rx="119" ry="9" fill="#57843c" opacity=".13"/>
      <path d="M191 104V65C191 22 254 22 254 70V110" fill="none" stroke="#337c42" strokeWidth="13"/>
      <path d="M191 104V65C191 22 254 22 254 70V110" fill="none" stroke="#9bc975" strokeWidth="6"/>
      <path d="M226 115C277 83 318 119 291 157 278 173 257 164 248 151" fill="none" stroke="#347d48" strokeWidth="16" strokeLinecap="round"/>
      <path d="M95 130L35 106 21 120 95 163Z" fill="#68a877" stroke="#337c48" strokeWidth="4"/>
      <path d="M91 108Q163 90 245 108L229 207Q166 221 111 207Z" fill="#398d57" stroke="#286e43" strokeWidth="4"/>
      <ellipse cx="168" cy="108" rx="77" ry="13" fill="#79bb78" stroke="#2f7945" strokeWidth="4"/>
      <path d="M130 132Q139 159 130 187" fill="none" stroke="#b6dfaa" strokeWidth="7" strokeLinecap="round" opacity=".6"/>
      {[[58,170],[42,191],[71,190]].map(([x,y],i)=><path key={i} d={`M${x} ${y-12}Q${x-10} ${y+4} ${x} ${y+7}Q${x+10} ${y+4} ${x} ${y-12}Z`} fill="#69c7e8"/>)}
      {[[101,68],[135,48],[165,78],[74,88]].map(([x,y],i)=>(
        <g key={i}>
          <path d={`M${x} ${y+40}Q${x+10} ${y+65} 151 104`} stroke="#347c40" strokeWidth="3" fill="none"/>
          {[0,72,144,216,288].map((angle,j)=><ellipse key={j} cx={x} cy={y-10} rx="8" ry="16" transform={`rotate(${angle} ${x} ${y})`} fill={i%2?'#fff4bd':'#fff7e5'}/>)}
          <circle cx={x} cy={y} r="8" fill="#f5bb46"/>
        </g>
      ))}
      <path d="M56 125Q24 101 33 81 62 84 72 116M78 131Q74 92 98 88 105 116 88 137" fill="#5eaa52" stroke="#347f43" strokeWidth="3"/>
    </svg>
  );
}

function IconTile({children}:{children:ReactNode}) {
  return <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e4f2d6] text-[#21863e] dark:bg-[#345b40] dark:text-[#b6e4a7]">{children}</div>;
}

const inputClass = 'w-full rounded-xl border border-[#cbdcc5] bg-[#fafbf6] px-4 py-2.5 text-sm text-[#183d29] outline-none transition placeholder:text-[#97a69b] focus:border-[#3b9951] focus:ring-2 focus:ring-[#3b9951]/15 dark:border-[#56705c] dark:bg-[#304d3a] dark:text-white dark:placeholder:text-[#a4b7a7]';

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
        json: { name, city, currentPassword, newPassword }
      });
      setCurrent('');
      setNew('');
      setSaved(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  }

  const initial = (name.trim() || user.name || 'G').charAt(0).toUpperCase();

  return (
    <div className="relative mx-auto w-full max-w-[1510px] space-y-3 pb-4 text-[#193d29] dark:text-[#f1f8eb]">
      <header className="relative flex min-h-[88px] items-center gap-4 overflow-hidden rounded-[26px] border border-[#e0e9d6] bg-[#fffdf5] px-5 py-3 shadow-[0_10px_30px_rgba(35,67,35,.06)] dark:border-[#45604a] dark:bg-[#243f30]">
        <IconTile><UserRound size={29}/></IconTile>
        <div className="relative z-10">
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-[35px]">My Profile</h1>
          <p className="mt-1 text-sm text-[#69806a] dark:text-[#c1d1bf]">Manage your account and personalize your garden.</p>
        </div>
        <BotanicalBranch className="pointer-events-none absolute -right-4 -top-10 w-52 opacity-80 dark:opacity-50"/>
      </header>

      <div className="grid items-stretch gap-3 lg:grid-cols-[minmax(225px,0.9fr)_minmax(400px,1.85fr)_minmax(245px,1fr)]">
        <aside className="relative flex min-h-[440px] flex-col items-center overflow-hidden rounded-[26px] border border-[#dce9d2] bg-gradient-to-b from-[#f3fae8] via-[#e7f4d5] to-[#cce9a8] px-4 pt-5 text-center shadow-[0_10px_28px_rgba(35,67,35,.05)] dark:border-[#496a4b] dark:from-[#294a35] dark:via-[#315a3c] dark:to-[#3b6543]">
          <BotanicalBranch className="pointer-events-none absolute -left-14 -top-12 w-48 rotate-[110deg] opacity-70"/>
          <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#279b3a] to-[#07632b] text-4xl font-bold text-white shadow-lg">{initial}</div>
          <h2 className="relative z-10 mt-3 break-words font-serif text-[27px] font-bold">{name || user.name}</h2>
          <div className="relative z-10 mt-2 flex max-w-full items-center gap-2 text-xs text-[#456a50] dark:text-[#d2e6cf]">
            <Mail size={15} className="shrink-0"/>
            <span className="truncate">{user.email}</span>
          </div>
          <span className="relative z-10 mt-3 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-medium text-[#326a42] dark:bg-[#dbeccc] dark:text-[#244d31]">
            <MapPin size={14}/>{city || 'Add your city'}
          </span>
          <div className="pointer-events-none relative mt-auto h-[155px] w-full max-w-[290px]">
            <PottedPlant/>
          </div>
        </aside>

        <form onSubmit={submit} className="relative flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-[#e0e8d8] bg-[#fffdf6] p-4 shadow-[0_10px_28px_rgba(35,67,35,.06)] dark:border-[#45604a] dark:bg-[#243f30] sm:p-5">
          <BotanicalBranch className="pointer-events-none absolute -right-8 -top-12 w-48 opacity-75 dark:opacity-40"/>
          <div className="relative z-10 flex items-center gap-3">
            <IconTile><UserRound size={23}/></IconTile>
            <div>
              <h2 className="font-serif text-xl font-bold sm:text-[24px]">Personal Information</h2>
              <p className="text-xs text-[#718673] dark:text-[#bed1bd]">Your basic account details</p>
            </div>
          </div>

          <div className="relative z-10 mt-4 space-y-3">
            <ErrorNote message={error}/>
            {saved && <Notice tone="mint">Your changes are saved. Reload the page to see your updated name in the menu.</Notice>}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-sm font-semibold">Full name</span>
                <input required className={inputClass} value={name} onChange={e=>setName(e.target.value)}/>
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-semibold">City</span>
                <input required className={inputClass} value={city} onChange={e=>setCity(e.target.value)}/>
              </label>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#eaf5de] px-4 py-3 text-xs leading-5 text-[#4a7551] dark:bg-[#345841] dark:text-[#d6e9d1]">
              <MapPin size={18} className="shrink-0 text-[#248d44]"/>
              Your saved city is used for local weather and personalized plant-care advice.
            </div>
          </div>

          <div className="my-4 h-px bg-[#e1e9da] dark:bg-[#48634d]"/>

          <div className="flex items-center gap-3">
            <IconTile><ShieldCheck size={23}/></IconTile>
            <div>
              <h2 className="font-serif text-xl font-bold sm:text-[24px]">Account Security</h2>
              <p className="text-xs text-[#718673] dark:text-[#bed1bd]">Change your password when needed</p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="text-sm font-semibold">Current password</span>
              <div className="relative">
                <LockKeyhole size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#83a28b]"/>
                <input type="password" autoComplete="current-password" className={`${inputClass} pl-10`} placeholder="Current password" value={currentPassword} onChange={e=>setCurrent(e.target.value)}/>
              </div>
            </label>
            <label className="block space-y-2">
              <span className="text-sm font-semibold">New password</span>
              <div className="relative">
                <KeyRound size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#83a28b]"/>
                <input type="password" autoComplete="new-password" minLength={8} className={`${inputClass} pl-10`} placeholder="New password" value={newPassword} onChange={e=>setNew(e.target.value)}/>
              </div>
            </label>
          </div>

          <p className="mt-3 text-xs leading-5 text-[#708471] dark:text-[#c0d1bd]">
            Leave both password fields empty to update only your name or city. New passwords must contain at least 8 characters.
          </p>

          <div className="mt-auto flex justify-end pt-4">
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#27884b] to-[#125c34] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-60">
              <Save size={17}/>{busy ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <aside className="relative flex min-h-[440px] flex-col overflow-hidden rounded-[26px] border border-[#dce9d2] bg-gradient-to-b from-[#fbfdf2] via-[#edf7dd] to-[#d4ecb7] p-5 shadow-[0_10px_28px_rgba(35,67,35,.05)] dark:border-[#496a4b] dark:from-[#294a35] dark:via-[#315a3c] dark:to-[#3b6543]">
          <BotanicalBranch className="pointer-events-none absolute -right-12 -top-11 w-48 opacity-85"/>
          <div className="relative z-10">
            <IconTile><Sprout size={24}/></IconTile>
            <h2 className="mt-3 font-serif text-[24px] font-bold leading-tight">Grow Better With IntelliGarden</h2>
            <p className="mt-2 text-sm leading-5 text-[#668067] dark:text-[#c4d9c2]">A little personalization makes every plant-care day easier.</p>
            <div className="mt-4 space-y-3">
              {['Accurate local weather','Personalized plant care','Smarter garden reminders'].map(item=>(
                <div key={item} className="flex items-center gap-3 text-sm font-medium">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#269349] text-white"><Check size={15}/></span>
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="pointer-events-none relative mt-auto h-[155px] w-full">
            <WateringCan/>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[20px] border border-[#e0e8d8] bg-[#fffdf6] px-5 py-3 text-xs font-medium shadow-sm dark:border-[#45604a] dark:bg-[#243f30]">
        <span className="flex items-center gap-2"><CloudSun size={18} className="text-[#29954a]"/>Local weather</span>
        <span className="flex items-center gap-2"><Leaf size={18} className="text-[#29954a]"/>Personalized care</span>
        <span className="flex items-center gap-2"><Sprout size={18} className="text-[#29954a]"/>Smarter garden planning</span>
      </div>
    </div>
  );
}

