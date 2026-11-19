'use client';
import { useState } from 'react';
import { api } from '@/lib/client';
import { useUser } from '@/components/AppShell';
import { ErrorNote, Field, Notice, PageHeader } from '@/components/ui';

export default function ProfilePage() {
  const user = useUser();
  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.location?.city || '');
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      await api('/api/profile', { method: 'PUT', json: { name, city, currentPassword, newPassword } });
      setCurrent('');
      setNew('');
      setSaved(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-lg">
      <PageHeader title="Profile" subtitle={user.email} />
      <form onSubmit={submit} className="card space-y-4 p-5">
        <ErrorNote message={error} />
        {saved && <Notice tone="mint">Your changes are saved. Reload the page to see your new name in the menu.</Notice>}
        <Field label="Name"><input className="input" required value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="City" hint="Used for local weather and care advice."><input className="input" required value={city} onChange={(e) => setCity(e.target.value)} /></Field>
        <fieldset className="space-y-3 border-t border-sage/60 pt-4">
          <legend className="mb-1 text-sm font-medium">Change password (optional)</legend>
          <Field label="Current password"><input className="input" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} /></Field>
          <Field label="New password" hint="At least 8 characters."><input className="input" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(e) => setNew(e.target.value)} /></Field>
        </fieldset>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>
    </div>
  );
}
