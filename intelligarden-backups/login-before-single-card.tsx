'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight, Eye, EyeOff, Leaf, LockKeyhole,
  Mail, Sprout, Sun, Droplets, Flower2
} from 'lucide-react';
import { api } from '@/lib/client';
import { ErrorNote } from '@/components/ui';

function GardenArtwork() {
  return (
    <svg className="absolute bottom-0 left-0 w-full h-auto max-h-[58%]" viewBox="0 0 750 580" fill="none" aria-hidden="true">
      <ellipse cx="370" cy="535" rx="350" ry="42" fill="#B8D78D" opacity=".45"/>
      <path d="M0 465Q170 405 370 465T750 455V580H0Z" fill="#C9E8A4"/>
      <path d="M0 510Q220 450 410 520T750 505V580H0Z" fill="#A9D383"/>
      <g stroke="#347D39" strokeWidth="8" strokeLinecap="round">
        <path d="M170 475Q160 340 115 250"/>
        <path d="M170 475Q205 330 260 260"/>
        <path d="M170 475Q110 385 62 360"/>
        <path d="M170 475Q230 400 292 385"/>
      </g>
      <g fill="#55A943" stroke="#2F843D" strokeWidth="3">
        <ellipse cx="103" cy="273" rx="31" ry="69" transform="rotate(-32 103 273)"/>
        <ellipse cx="259" cy="267" rx="32" ry="72" transform="rotate(30 259 267)"/>
        <ellipse cx="65" cy="365" rx="29" ry="59" transform="rotate(-60 65 365)"/>
        <ellipse cx="291" cy="385" rx="27" ry="58" transform="rotate(60 291 385)"/>
        <ellipse cx="167" cy="338" rx="32" ry="78"/>
      </g>
      <path d="M104 465H240L221 548Q172 564 125 548Z" fill="#EACB98" stroke="#CBA56B" strokeWidth="5"/>
      <ellipse cx="172" cy="464" rx="69" ry="13" fill="#815E3E"/>
      <path d="M119 487L131 534" stroke="#FFF1C7" strokeWidth="7" strokeLinecap="round"/>
      <g transform="translate(400 325)">
        <path d="M76 150V48Q76 -8 135 -8Q194 -8 194 48V150" stroke="#367E43" strokeWidth="13"/>
        <path d="M40 90L215 90L196 222Q128 242 58 222Z" fill="#45965D" stroke="#267647" strokeWidth="7"/>
        <path d="M43 105L-40 69L-52 90L45 150" fill="#45965D" stroke="#267647" strokeWidth="7"/>
        <path d="M209 120Q289 95 286 154Q283 204 215 180" stroke="#267647" strokeWidth="18" strokeLinecap="round"/>
        <path d="M80 115Q98 163 83 204" stroke="#91CE92" strokeWidth="8" strokeLinecap="round"/>
        <ellipse cx="128" cy="89" rx="85" ry="15" fill="#69B879"/>
        <g fill="#79C8EA">
          <path d="M-33 159Q-46 178 -33 187Q-20 178 -33 159Z"/>
          <path d="M-5 179Q-18 198 -5 207Q8 198 -5 179Z"/>
          <path d="M-57 200Q-70 219 -57 228Q-44 219 -57 200Z"/>
        </g>
      </g>
      <g transform="translate(510 360)">
        <path d="M0 80Q-45 5 -95 -30M0 80Q40 -10 82 -45M0 80V-65" stroke="#3D9348" strokeWidth="7" strokeLinecap="round"/>
        {[
          [-95,-30,"#FFF0AD"],[82,-45,"#FFE8A0"],
          [0,-65,"#FFEBA7"],[-35,15,"#FFF5CA"],[45,12,"#FFF4BC"]
        ].map(([x,y,c],i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0,72,144,216,288].map(a => (
              <ellipse key={a} cy="-18" rx="11" ry="21" fill={String(c)} transform={`rotate(${a})`}/>
            ))}
            <circle r="11" fill="#E9A83C"/>
          </g>
        ))}
      </g>
      <g fill="#3B9B45">
        <ellipse cx="350" cy="505" rx="25" ry="11" transform="rotate(-35 350 505)"/>
        <ellipse cx="320" cy="513" rx="25" ry="11" transform="rotate(35 320 513)"/>
        <ellipse cx="680" cy="490" rx="34" ry="13" transform="rotate(-35 680 490)"/>
      </g>
    </svg>
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await api('/api/auth/login', { json: { email, password } });
      window.location.href = '/dashboard';
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to log in. Please try again.');
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f4f7ed] text-[#193e2b] lg:h-screen lg:overflow-hidden">
      <div className="grid min-h-screen lg:h-full lg:grid-cols-[1.08fr_.92fr]">
        <section className="relative isolate hidden overflow-hidden bg-gradient-to-br from-[#f0f9df] via-[#dff0c6] to-[#b7db91] lg:flex lg:flex-col">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/40 blur-3xl"/>
          <div className="pointer-events-none absolute right-0 top-1/4 h-72 w-72 rounded-full bg-[#7dc16b]/25 blur-3xl"/>
          <div className="relative z-10 flex items-center gap-3 px-12 pt-10 xl:px-16">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#1d6637] text-white shadow-lg"><Sprout size={27}/></span>
            <div>
              <p className="font-serif text-3xl font-bold tracking-tight">IntelliGarden</p>
              <p className="text-[10px] font-bold tracking-[.24em] text-[#5a825b]">GROW WITH INTELLIGENCE</p>
            </div>
          </div>
          <div className="relative z-10 px-12 pt-14 xl:px-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#9ecb85] bg-white/60 px-4 py-2 text-xs font-semibold text-[#347342]">
              <Leaf size={15}/> YOUR GARDEN, YOUR JOURNEY
            </span>
            <h2 className="mt-7 max-w-[560px] font-serif text-[clamp(44px,4.3vw,76px)] font-bold leading-[1.06] tracking-tight text-[#194a2b]">
              Grow a little <span className="text-[#4d9b47]">greener</span> every day.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-[#56765a]">
              A beautiful space to nurture your plants, discover their needs, and watch your garden thrive.
            </p>
            <div className="mt-7 flex flex-wrap gap-3 text-xs font-semibold text-[#336f40]">
              <span className="flex items-center gap-2 rounded-full bg-white/65 px-4 py-2"><Sun size={16}/> Weather insights</span>
              <span className="flex items-center gap-2 rounded-full bg-white/65 px-4 py-2"><Droplets size={16}/> Plant care</span>
              <span className="flex items-center gap-2 rounded-full bg-white/65 px-4 py-2"><Flower2 size={16}/> Grow with care</span>
            </div>
          </div>
          <GardenArtwork/>
        </section>

        <section className="relative flex min-h-screen items-center justify-center bg-[#fffdf7] px-5 py-10 sm:px-10 lg:min-h-0 lg:overflow-y-auto lg:px-12 xl:px-20">
          <div className="pointer-events-none absolute right-0 top-0 h-52 w-52 rounded-bl-[100%] bg-[#eef6e4] opacity-80"/>
          <div className="relative z-10 w-full max-w-[440px]">
            <div className="mb-9 flex items-center gap-3 lg:hidden">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#e3f1d9] text-[#19773c]"><Sprout/></span>
              <div>
                <p className="font-serif text-2xl font-bold">IntelliGarden</p>
                <p className="text-[9px] font-bold tracking-[.2em] text-[#729075]">GROW WITH INTELLIGENCE</p>
              </div>
            </div>

            <div className="mb-8">
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e7f3dc] text-[#238542]">
                <Leaf size={28}/>
              </div>
              <p className="mb-3 text-xs font-extrabold tracking-[.24em] text-[#218041]">WELCOME BACK</p>
              <h1 className="font-serif text-[clamp(43px,4vw,60px)] font-bold leading-[1.04] tracking-tight">
                Let&apos;s grow<br/><span className="text-[#5e9d58]">together.</span>
              </h1>
              <p className="mt-4 text-sm text-[#748778]">Sign in to continue your growing journey.</p>
            </div>

            <ErrorNote message={error}/>

            <form onSubmit={submit} className="space-y-5">
              <div>
                <label htmlFor="login-email" className="mb-2 block text-sm font-semibold">Email address</label>
                <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#d6e7cf] bg-[#f0f6eb] px-4 text-[#548963] transition focus-within:border-[#439c5b] focus-within:ring-2 focus-within:ring-[#439c5b]/15">
                  <Mail size={20}/>
                  <input id="login-email" type="email" autoComplete="email" required placeholder="you@example.com"
                    className="h-full w-full min-w-0 bg-transparent text-sm text-[#193e2b] outline-none placeholder:text-[#91a094]"
                    value={email} onChange={e=>setEmail(e.target.value)}/>
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="mb-2 block text-sm font-semibold">Password</label>
                <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#d6e7cf] bg-[#f0f6eb] px-4 text-[#548963] transition focus-within:border-[#439c5b] focus-within:ring-2 focus-within:ring-[#439c5b]/15">
                  <LockKeyhole size={20}/>
                  <input id="login-password" type={showPassword?'text':'password'} autoComplete="current-password" required
                    placeholder="Enter your password"
                    className="h-full w-full min-w-0 bg-transparent text-sm text-[#193e2b] outline-none placeholder:text-[#91a094]"
                    value={password} onChange={e=>setPassword(e.target.value)}/>
                  <button type="button" aria-label={showPassword?'Hide password':'Show password'}
                    onClick={()=>setShowPassword(!showPassword)} className="rounded-lg p-1 hover:bg-[#e0ecd9]">
                    {showPassword?<EyeOff size={20}/>:<Eye size={20}/>}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={busy}
                className="flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#1e7040] font-bold text-white shadow-[0_8px_20px_rgba(24,93,47,.18)] transition hover:bg-[#165a32] disabled:cursor-wait disabled:opacity-60">
                {busy?'Logging in…':'Log in to your garden'}
                {!busy&&<ArrowRight size={20}/>}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-[#7a8b7a]">
              New to IntelliGarden?{' '}
              <Link href="/register" className="font-bold text-[#1b6e39] underline underline-offset-4">Create an account</Link>
            </p>

            <div className="mt-9 flex items-center justify-center gap-4 text-[#83ae79]">
              <span className="h-px w-14 bg-[#d5e6ce]"/><Sprout size={20}/><span className="h-px w-14 bg-[#d5e6ce]"/>
            </div>
            <p className="mt-4 text-center text-xs text-[#91a18f]">Nurture thoughtfully. Grow beautifully.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
