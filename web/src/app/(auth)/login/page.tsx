'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Leaf, LockKeyhole, LogIn, Mail } from 'lucide-react';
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
        json: { email, password },
      });
      window.location.href = '/dashboard';
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed.');
      setBusy(false);
    }
  }

  return (
    <main
      className="relative isolate flex min-h-[100dvh] w-full items-center justify-center overflow-hidden px-5 py-8 lg:justify-end lg:pr-[9%]"
      style={{
        backgroundColor: '#f3f8e8',
        backgroundImage: "url('/intelligarden-login-bg.png')",
        backgroundSize: '100% 100%',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <section
        className="relative z-10 w-full max-w-[465px] rounded-[28px] border border-[#e1e9d9] bg-[#fffef7]/95 px-7 py-9 shadow-[0_20px_60px_rgba(30,70,35,0.17)] backdrop-blur-sm sm:px-10"
      >
        <div className="mb-2 flex items-center justify-center gap-3">
          <Leaf size={22} className="-rotate-45 text-[#71b84c]" />
          <h1 className="font-serif text-[34px] font-bold text-[#153e28]">
            Welcome Back
          </h1>
          <Leaf size={22} className="rotate-45 text-[#71b84c]" />
        </div>

        <p className="mb-8 text-center text-sm text-[#607766]">
          Login to your IntelliGarden account
        </p>

        <ErrorNote message={error} />

        <form onSubmit={submit} className="space-y-4">
          <label className="flex h-[54px] items-center gap-3 rounded-xl border border-[#d9e6d4] bg-white px-4 focus-within:border-[#2d954b]">
            <Mail size={19} className="shrink-0 text-[#4a8061]" />
            <input
              type="email"
              required
              autoComplete="email"
              aria-label="Email address"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[#183e2a] outline-none"
            />
          </label>

          <label className="flex h-[54px] items-center gap-3 rounded-xl border border-[#d9e6d4] bg-white px-4 focus-within:border-[#2d954b]">
            <LockKeyhole size={19} className="shrink-0 text-[#4a8061]" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              aria-label="Password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[#183e2a] outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-[#4a8061]"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </label>

          <div className="flex items-center justify-between gap-3 py-2 text-xs">
            <label className="flex items-center gap-2 text-[#355842]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-[#19823d]"
              />
              Remember me
            </label>
            <span className="font-semibold text-[#16703b]">
              Forgot password?
            </span>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex h-[54px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#319d4d] to-[#0b6e34] font-bold text-white shadow-lg transition hover:brightness-110 disabled:opacity-60"
          >
            <LogIn size={19} />
            {busy ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-[#718775]">
          Don't have an account?{' '}
          <Link href="/register" className="font-bold text-[#13743b] hover:underline">
            Sign up
          </Link>
        </p>
      </section>
    </main>
  );
}
