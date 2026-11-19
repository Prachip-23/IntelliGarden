'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  LogIn,
  Mail
} from 'lucide-react';
import { api } from '@/lib/client';
import { ErrorNote } from '@/components/ui';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await api('/api/auth/login', {
        json: { email, password }
      });

      window.location.href = '/dashboard';
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Login failed.'
      );
      setBusy(false);
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: "url('/intelligarden-login-bg.png')",
          backgroundSize: '100% 100%',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 flex min-h-[100dvh] w-full items-center justify-center px-4 py-8 sm:px-8 lg:justify-end lg:pr-[8%] xl:pr-[11%]">

      <section className="hidden w-full max-w-[490px] rounded-[30px] border border-[#dce8d4] bg-[#fffef7]/95 px-6 py-9 shadow-[0_22px_65px_rgba(24,70,34,0.15)] backdrop-blur-md sm:px-10 sm:py-11">

        <div className="mb-7 flex items-center justify-center gap-3">
          <Leaf className="h-6 w-6 -rotate-25 text-[#65af42]" />

          <h1 className="font-serif text-[clamp(30px,3vw,43px)] font-bold leading-tight text-[#123c25]">
            Welcome Back
          </h1>

          <Leaf className="h-6 w-6 rotate-25 text-[#65af42]" />
        </div>

        <p className="-mt-4 mb-9 text-center text-sm text-[#56745e]">
          Login to your IntelliGarden account
        </p>

        <ErrorNote message={error} />

        <form onSubmit={submit} className="space-y-4">

          <label className="flex h-[57px] items-center gap-3 rounded-2xl border border-[#d7e5d0] bg-[#fffefa] px-4 transition focus-within:border-[#339653] focus-within:ring-2 focus-within:ring-[#339653]/15">
            <Mail size={19} className="shrink-0 text-[#478263]" />

            <input
              type="email"
              placeholder="Email address"
              autoComplete="email"
              aria-label="Email address"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[15px] text-[#173d29] outline-none placeholder:text-[#8b9d92]"
            />
          </label>

          <label className="flex h-[57px] items-center gap-3 rounded-2xl border border-[#d7e5d0] bg-[#fffefa] px-4 transition focus-within:border-[#339653] focus-within:ring-2 focus-within:ring-[#339653]/15">
            <LockKeyhole size={19} className="shrink-0 text-[#478263]" />

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              autoComplete="current-password"
              aria-label="Password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full min-w-0 bg-transparent text-[15px] text-[#173d29] outline-none placeholder:text-[#8b9d92]"
            />

            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
              className="shrink-0 text-[#478263] hover:text-[#126c39]"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </label>

          <div className="flex items-center justify-between gap-3 py-2 text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 text-[#254a35]">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                className="accent-[#18843d]"
              />
              Remember me
            </label>

            <span className="font-semibold text-[#116a36]">
              Forgot password?
            </span>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex h-[59px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#299d48] to-[#08692f] text-[17px] font-bold text-white shadow-[0_10px_20px_rgba(12,92,39,0.18)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn size={20} />
            {busy ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-8 text-center text-[13px] text-[#708476]">
          Don't have an account?{' '}
          <Link
            href="/register"
            className="font-bold text-[#087037] hover:underline"
          >
            Sign up
          </Link>
        </p>
      </section>
    </div>
    </>
  );
}


