'use client';

import Link from 'next/link';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  Mail,
  MapPin,
  UserRound,
  UserRoundPlus,
} from 'lucide-react';
import { api } from '@/lib/client';
import { ErrorNote } from '@/components/ui';

type RegisterForm = {
  name: string;
  email: string;
  password: string;
  city: string;
};

export default function RegisterPage() {
  const [f, setF] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    city: '',
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const set =
    (key: keyof RegisterForm) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      setF((prev) => ({ ...prev, [key]: e.target.value }));
    };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (busy) return;

    setBusy(true);
    setError('');

    try {
      await api('/api/auth/register', {
        json: f,
      });

      window.location.href = '/dashboard';
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create your account. Please try again.'
      );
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
      <section className="relative z-10 w-full max-w-[465px] rounded-[28px] border border-[#e1e9d9] bg-[#fffef7]/95 px-7 py-7 shadow-[0_20px_60px_rgba(30,70,35,0.17)] backdrop-blur-sm sm:px-10 sm:py-8">
        <div className="mb-2 flex items-center justify-center gap-3">
          <Leaf size={21} className="-rotate-45 text-[#71b84c]" />

          <h1 className="font-serif text-[32px] font-bold text-[#153e28]">
            Create Account
          </h1>

          <Leaf size={21} className="rotate-45 text-[#71b84c]" />
        </div>

        <p className="mb-6 text-center text-sm text-[#607766]">
          Start your smart gardening journey
        </p>

        <ErrorNote message={error} />

        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-xs font-semibold text-[#365d43]"
            >
              Full Name
            </label>

            <div className="flex h-[49px] items-center gap-3 rounded-xl border border-[#d9e6d4] bg-white px-4 focus-within:border-[#2d954b]">
              <UserRound size={18} className="shrink-0 text-[#4a8061]" />

              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                required
                value={f.name}
                onChange={set('name')}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#183e2a] outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-xs font-semibold text-[#365d43]"
            >
              Email Address
            </label>

            <div className="flex h-[49px] items-center gap-3 rounded-xl border border-[#d9e6d4] bg-white px-4 focus-within:border-[#2d954b]">
              <Mail size={18} className="shrink-0 text-[#4a8061]" />

              <input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                required
                value={f.email}
                onChange={set('email')}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#183e2a] outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-semibold text-[#365d43]"
            >
              Password
            </label>

            <div className="flex h-[49px] items-center gap-3 rounded-xl border border-[#d9e6d4] bg-white px-4 focus-within:border-[#2d954b]">
              <LockKeyhole
                size={18}
                className="shrink-0 text-[#4a8061]"
              />

              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Create a strong password"
                minLength={8}
                required
                value={f.password}
                onChange={set('password')}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#183e2a] outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="shrink-0 text-[#4a8061]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <p className="mt-1 text-[11px] text-[#718775]">
              At least 8 characters
            </p>
          </div>

          <div>
            <label
              htmlFor="register-city"
              className="mb-1.5 block text-xs font-semibold text-[#365d43]"
            >
              Your City
            </label>

            <div className="flex h-[49px] items-center gap-3 rounded-xl border border-[#d9e6d4] bg-white px-4 focus-within:border-[#2d954b]">
              <MapPin size={18} className="shrink-0 text-[#4a8061]" />

              <input
                id="register-city"
                type="text"
                autoComplete="address-level2"
                placeholder="Enter your city"
                required
                value={f.city}
                onChange={set('city')}
                className="min-w-0 flex-1 bg-transparent text-sm text-[#183e2a] outline-none"
              />
            </div>

            <p className="mt-1 text-[11px] text-[#718775]">
              Used for local weather and plant-care recommendations
            </p>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex h-[51px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#319d4d] to-[#0b6e34] font-bold text-white shadow-lg transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            <UserRoundPlus size={19} />
            {busy ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#718775]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-bold text-[#13743b] hover:underline"
          >
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}
