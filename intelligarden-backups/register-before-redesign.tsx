'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/lib/client';
import { ErrorNote, Field } from '@/components/ui';

export default function RegisterPage() {
  const [f, setF] = useState({ name: '', email: '', password: '', city: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/api/auth/register', { json: f });
      window.location.href = '/dashboard';
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="mt-1 text-sm text-bark">It takes a minute, and you only enter your location once.</p>
      </div>
      <ErrorNote message={error} />
      <Field label="Name"><input className="input" autoComplete="name" required value={f.name} onChange={set('name')} /></Field>
      <Field label="Email"><input className="input" type="email" autoComplete="email" required value={f.email} onChange={set('email')} /></Field>
      <Field label="Password" hint="At least 8 characters."><input className="input" type="password" autoComplete="new-password" minLength={8} required value={f.password} onChange={set('password')} /></Field>
      <Field label="Your city" hint="Used for local weather advice. You can change it later in your profile."><input className="input" autoComplete="address-level2" required value={f.city} onChange={set('city')} /></Field>
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      <p className="text-center text-sm text-bark">Already registered? <Link href="/login" className="font-medium text-moss underline">Log in</Link></p>
    </form>
  );
}
