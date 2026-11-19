'use client';
import { useEffect, useRef, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import { api, useFetch } from '@/lib/client';
import { ErrorNote, PageHeader, Spinner } from '@/components/ui';

type Msg = { role: 'user' | 'assistant'; content: string; mode?: string };

// Minimal renderer for **bold**, "- " lists and paragraphs in assistant replies.
function Rich({ text }: { text: string }) {
  const inline = (s: string) => s.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((p, i) =>
    p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('_') && p.endsWith('_') && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : <span key={i}>{p}</span>);
  return (
    <div className="prose-chat text-sm">
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split('\n');
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) return <ul key={i} className="mb-2 list-disc space-y-1 pl-5">{lines.map((l, j) => <li key={j}>{inline(l.replace(/^\s*[-*]\s+/, ''))}</li>)}</ul>;
        return <p key={i}>{lines.map((l, j) => <span key={j}>{inline(l)}{j < lines.length - 1 && <br />}</span>)}</p>;
      })}
    </div>
  );
}

const SUGGESTIONS = ['How often should I water my plants this week?', 'Why are my plant leaves turning yellow?', 'What should I do about fungal disease in humid weather?'];

export default function AssistantPage() {
  const history = useFetch<{ messages: Msg[] }>('/api/assistant');
  const garden = useFetch<{ items: any[] }>('/api/garden');
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [gardenId, setGardenId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => { if (history.data) setMsgs(history.data.messages); }, [history.data]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  async function send(q: string) {
    const message = q.trim();
    if (!message || busy) return;
    setText('');
    setError('');
    setMsgs((m) => [...m, { role: 'user', content: message }]);
    setBusy(true);
    try {
      const r = await api<{ reply: string; mode: string }>('/api/assistant', { json: { message, gardenId: gardenId || undefined } });
      setMsgs((m) => [...m, { role: 'assistant', content: r.reply, mode: r.mode }]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    await api('/api/assistant', { method: 'DELETE' }).catch(() => {});
    setMsgs([]);
  }

  return (
    <div className="flex h-[calc(100vh-9rem)] min-h-[28rem] flex-col md:h-[calc(100vh-7rem)]">
      <PageHeader title="AI Plant Assistant" subtitle="Ask about watering, pests, seasons or a plant in your garden. Answers use your plants and local weather."
        action={msgs.length > 0 ? <button className="btn-ghost btn-sm" onClick={clear}><Trash2 className="h-3.5 w-3.5" aria-hidden /> Clear chat</button> : undefined} />

      <div className="card flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {history.loading && <Spinner />}
        {!history.loading && msgs.length === 0 && (
          <div className="py-6 text-center">
            <p className="font-display text-lg">What would you like to know?</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => <button key={s} onClick={() => send(s)} className="btn-ghost btn-sm">{s}</button>)}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex'}>
            <div className={`max-w-[85%] rounded-lg px-3.5 py-2.5 ${m.role === 'user' ? 'bg-moss text-white' : 'bg-mint'}`}>
              {m.role === 'user' ? <p className="whitespace-pre-wrap text-sm">{m.content}</p> : <Rich text={m.content} />}
            </div>
          </div>
        ))}
        {busy && <div className="text-sm text-bark">Thinking…</div>}
        <div ref={end} />
      </div>

      <div className="mt-3"><ErrorNote message={error} /></div>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        {garden.data && garden.data.items.length > 0 && (
          <select aria-label="Ask about a plant in your garden" className="input sm:w-48" value={gardenId} onChange={(e) => setGardenId(e.target.value)}>
            <option value="">All my plants</option>
            {garden.data.items.map((g) => <option key={g._id} value={g._id}>{g.nickname || g.plant?.name}</option>)}
          </select>
        )}
        <input aria-label="Your question" className="input min-w-0 flex-1" placeholder="Ask a gardening question" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn-primary" disabled={busy || !text.trim()}><Send className="h-4 w-4" aria-hidden /> Send</button>
      </form>
    </div>
  );
}
