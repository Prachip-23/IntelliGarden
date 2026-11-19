 'use client';
import { useEffect, useState } from 'react';
import { Check, Plus, SkipForward, Trash2 } from 'lucide-react';
import { api, fmtDate, toInputDate, useFetch } from '@/lib/client';
import { Empty, ErrorNote, Field, Notice, PageHeader, Spinner } from '@/components/ui';

const TYPES = ['watering', 'fertilizer', 'pruning', 'other'];

export default function RemindersPage() {
  const pending = useFetch<{ items: any[] }>('/api/reminders?status=pending');
  const done = useFetch<{ items: any[] }>('/api/reminders?status=done');
  const garden = useFetch<{ items: any[] }>('/api/garden');

  const [show, setShow] = useState(false);
  const [f, setF] = useState({
    gardenId: '',
    type: 'watering',
    title: '',
    dueDate: toInputDate(new Date()),
    repeatEveryDays: 0,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const reloadAll = () => {
    pending.reload();
    done.reload();
  };

  useEffect(() => {
    let active = true;

    async function syncReminders() {
      try {
        await api('/api/reminders/sync', { method: 'POST' });
        if (active) reloadAll();
      } catch (err: any) {
        if (active) setError(err.message || 'Could not sync reminders.');
      }
    }

    syncReminders();

    return () => {
      active = false;
    };
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      await api('/api/reminders', { json: f });
      setShow(false);
      setF({
        gardenId: '',
        type: 'watering',
        title: '',
        dueDate: toInputDate(new Date()),
        repeatEveryDays: 0,
      });
      reloadAll();
    } catch (err: any) {
      setError(err.message || 'Could not create the reminder.');
    } finally {
      setBusy(false);
    }
  }

  async function setStatus(id: string, status: string) {
    setError('');

    try {
      await api(`/api/reminders/${id}`, {
        method: 'PATCH',
        json: { status },
      });
      reloadAll();
    } catch (err: any) {
      setError(err.message || 'Could not update the reminder.');
    }
  }

  async function remove(id: string) {
    setError('');

    try {
      await api(`/api/reminders/${id}`, { method: 'DELETE' });
      reloadAll();
    } catch (err: any) {
      setError(err.message || 'Could not delete the reminder.');
    }
  }

  return (
    <div>
      <PageHeader
        title="Smart Reminders"
        subtitle="Care tasks for your plants. Watering reminders flag when rain makes them skippable."
        action={
          <button
            className="btn-primary"
            onClick={() => setShow(!show)}
            disabled={!garden.data?.items.length}
          >
            <Plus className="h-4 w-4" aria-hidden />
            New reminder
          </button>
        }
      />

      <div className="mb-4">
        <ErrorNote message={error} />
      </div>

      {garden.data && garden.data.items.length === 0 && (
        <div className="mb-4">
          <Notice>
            Add a plant to your garden first. Reminders belong to a plant, and
            starter reminders are created automatically when you add one.
          </Notice>
        </div>
      )}

      {show && (
        <form
          onSubmit={create}
          className="card mb-6 grid gap-3 p-4 sm:grid-cols-2"
        >
          <Field label="Plant">
            <select
              className="input"
              required
              value={f.gardenId}
              onChange={(e) =>
                setF({ ...f, gardenId: e.target.value })
              }
            >
              <option value="">Choose a plant</option>
              {garden.data?.items.map((g: any) => (
                <option key={g._id} value={g._id}>
                  {g.nickname || g.plant?.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Type">
            <select
              className="input"
              value={f.type}
              onChange={(e) => setF({ ...f, type: e.target.value })}
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t[0].toUpperCase() + t.slice(1)}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Title (optional)">
            <input
              className="input"
              maxLength={120}
              value={f.title}
              onChange={(e) => setF({ ...f, title: e.target.value })}
            />
          </Field>

          <Field label="Due date">
            <input
              className="input"
              type="date"
              required
              value={f.dueDate}
              onChange={(e) => setF({ ...f, dueDate: e.target.value })}
            />
          </Field>

          <Field
            label="Repeat every (days)"
            hint="Leave at 0 for a one-off reminder."
          >
            <input
              className="input"
              type="number"
              min={0}
              max={365}
              value={f.repeatEveryDays}
              onChange={(e) =>
                setF({ ...f, repeatEveryDays: Number(e.target.value) })
              }
            />
          </Field>

          <div className="flex items-end gap-2">
            <button className="btn-primary" disabled={busy}>
              {busy ? 'Saving…' : 'Save reminder'}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setShow(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <h2 className="mb-3 text-xl font-semibold">Coming up</h2>

      {pending.loading && !pending.data ? (
        <Spinner />
      ) : pending.data?.items.length === 0 ? (
        <Empty title="You're all caught up" />
      ) : (
        <ul className="space-y-3">
          {pending.data?.items.map((r: any) => (
            <li
              key={r._id}
              className="card flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <p className="font-medium">{r.title}</p>
                <p
                  className={`text-sm ${
                    r.overdue ? 'text-berry-ink' : 'text-bark'
                  }`}
                >
                  {r.overdue ? 'Overdue, was due ' : 'Due '}
                  {fmtDate(r.dueDate)}
                  {r.repeatEveryDays > 0
                    ? ` · repeats every ${r.repeatEveryDays} days`
                    : ''}
                </p>
                {r.weatherNote && (
                  <p className="mt-1 text-sm text-amber-ink">
                    {r.weatherNote}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  className="btn-primary btn-sm"
                  onClick={() => setStatus(r._id, 'done')}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden />
                  Done
                </button>
                <button
                  className="btn-ghost btn-sm"
                  onClick={() => setStatus(r._id, 'skipped')}
                >
                  <SkipForward className="h-3.5 w-3.5" aria-hidden />
                  Skip
                </button>
                <button
                  className="btn-ghost btn-sm"
                  aria-label={`Delete ${r.title}`}
                  onClick={() => remove(r._id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {done.data && done.data.items.length > 0 && (
        <details className="mt-8">
          <summary className="cursor-pointer text-sm text-bark">
            Completed ({done.data.items.length})
          </summary>
          <ul className="mt-3 space-y-2">
            {done.data.items.slice(0, 20).map((r: any) => (
              <li
                key={r._id}
                className="flex justify-between text-sm text-bark"
              >
                <span>{r.title}</span>
                <span>{fmtDate(r.updatedAt)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}