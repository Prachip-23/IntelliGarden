'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Bot,
  Droplets,
  Leaf,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Trash2,
} from 'lucide-react';
import { api, useFetch } from '@/lib/client';
import { ErrorNote, Spinner } from '@/components/ui';

type Msg = {
  role: 'user' | 'assistant';
  content: string;
  mode?: string;
};

type GardenItem = {
  _id: string;
  nickname?: string;
  plant?: { name?: string };
};

const suggestions = [
  {
    Icon: Droplets,
    text: 'How often should I water my plants this week?',
  },
  {
    Icon: Leaf,
    text: 'Why are my plant leaves turning yellow?',
  },
  {
    Icon: ShieldCheck,
    text: 'What should I do about fungal disease in humid weather?',
  },
];

function Rich({ text }: { text: string }) {
  const inline = (value: string) =>
    value.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('_') && part.endsWith('_')) {
        return <em key={index}>{part.slice(1, -1)}</em>;
      }
      return <span key={index}>{part}</span>;
    });

  return (
    <div className="space-y-2 text-[13px] leading-relaxed sm:text-sm">
      {text.split(/\n{2,}/).map((block, index) => {
        const lines = block.split('\n');
        if (lines.every(line => /^\s*[-*]\s+/.test(line))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, i) => (
                <li key={i}>
                  {inline(line.replace(/^\s*[-*]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            {lines.map((line, i) => (
              <span key={i}>
                {inline(line)}
                {i < lines.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export default function AssistantPage() {
  const history = useFetch<{ messages: Msg[] }>('/api/assistant');
  const garden = useFetch<{ items: GardenItem[] }>('/api/garden');

  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [gardenId, setGardenId] = useState('');
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (history.data) setMsgs(history.data.messages || []);
  }, [history.data]);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [msgs, busy]);

  async function send(question: string) {
    const message = question.trim();
    if (!message || busy || clearing || history.loading) return;

    setText('');
    setError('');
    setMsgs(previous => [
      ...previous,
      { role: 'user', content: message },
    ]);
    setBusy(true);

    try {
      const result = await api<{ reply: string; mode: string }>(
        '/api/assistant',
        {
          json: {
            message,
            gardenId: gardenId || undefined,
          },
        }
      );

      setMsgs(previous => [
        ...previous,
        {
          role: 'assistant',
          content: result.reply,
          mode: result.mode,
        },
      ]);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to send message.'
      );
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    if (busy || clearing) return;
    setClearing(true);
    setError('');

    try {
      await api('/api/assistant', { method: 'DELETE' });
      setMsgs([]);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to clear chat.'
      );
    } finally {
      setClearing(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(text);
  }

  return (
    <div className="relative isolate flex h-[100dvh] min-h-[520px] w-full flex-col overflow-hidden bg-[#3c7627] text-[#143b24] dark:bg-[#102b1c] dark:text-[#f1f7e8]">

      {/* Full-bleed leafy background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://img.freepik.com/premium-photo/water-droplets-glisten-green-plants_961875-35560.jpg')",
        }}
      />

      {/* Gentle green tint */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#2b651e]/15 via-transparent to-[#143d18]/25 dark:from-[#071e10]/60 dark:to-[#102b19]/65" />

      {/* Floating main panel */}
      <div className="mx-auto my-auto flex h-[min(84dvh,760px)] min-h-0 w-[calc(100%-28px)] max-w-[1280px] flex-col rounded-[30px] border border-white/90 bg-[#f8f8e9] p-3 shadow-[0_24px_65px_rgba(14,52,20,0.28)] dark:border-[#6b876c]/40 dark:bg-[#203a29] sm:w-[calc(100%-60px)] sm:p-5 lg:p-6">

        {/* Header */}
        <header className="mb-4 flex shrink-0 items-start gap-3 px-1 sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8f6d9] text-[#078b36] dark:bg-[#31583d] dark:text-[#a3e9a8]">
            <Sparkles size={29} strokeWidth={1.9} />
          </div>

          <div>
            <h1 className="font-serif text-[25px] font-bold leading-tight tracking-tight text-[#103b24] dark:text-[#f1f7e8] sm:text-[34px]">
              AI Plant Assistant
            </h1>
            <p className="mt-1 text-xs leading-5 text-[#48674e] dark:text-[#c8d9c5] sm:text-sm">
              Ask about watering, pests, seasons or a plant in your garden.
              {' '}Answers use your plants and local weather.
            </p>
          </div>
        </header>

        {/* Chat surface */}
        <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[26px] border border-[#e5eadb] bg-[#fffdf3] shadow-[0_8px_30px_rgba(34,67,27,0.10)] dark:border-[#49634b] dark:bg-[#294331]">

          {/* Clear chat */}
          {msgs.length > 0 && (
            <div className="absolute right-4 top-3 z-10">
              <button
                type="button"
                onClick={() => void clear()}
                disabled={busy || clearing}
                className="inline-flex items-center gap-2 rounded-full border border-[#e4ead8] bg-[#f8fbef] px-4 py-2 text-xs font-semibold text-[#24492c] shadow-sm transition hover:bg-[#e9f4dc] disabled:opacity-50 dark:border-[#527155] dark:bg-[#34513c] dark:text-white"
              >
                <Trash2 size={15} />
                {clearing ? 'Clearing...' : 'Clear chat'}
              </button>
            </div>
          )}

          {/* Scrollable conversation */}
          <div
            className="min-h-0 flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-5"
            aria-live="polite"
          >
            {history.loading && (
              <div className="flex justify-center py-10">
                <Spinner />
              </div>
            )}

            {!history.loading && msgs.length === 0 && (
              <div className="flex min-h-full flex-col items-center justify-center gap-5 py-3">

                {/* Plant bot illustration */}
                <div className="relative flex h-[100px] w-[100px] shrink-0 items-center justify-center rounded-[35px] border border-[#cde9b9] bg-gradient-to-br from-[#f0fbdc] via-[#def4c8] to-[#c7eeb6] text-[#00892f] shadow-[0_12px_28px_rgba(31,119,48,0.16)] dark:bg-[#385d3d] dark:text-[#b3efaa] sm:h-[115px] sm:w-[115px]">
                  <Bot size={67} strokeWidth={1.8} />
                  <Sprout
                    size={33}
                    className="absolute -top-4 left-1/2 -translate-x-1/2 text-[#078e34]"
                  />
                  <Sparkles
                    size={25}
                    className="absolute -right-4 top-3 text-[#efbb14]"
                  />
                  <Sparkles
                    size={20}
                    className="absolute -left-4 bottom-4 text-[#efbb14]"
                  />
                </div>

                <div className="text-center">
                  <h2 className="font-serif text-[23px] font-bold leading-tight text-[#103b24] dark:text-[#f1f7e8] sm:text-[32px]">
                    How can I help your garden today?
                  </h2>
                  <p className="mx-auto mt-3 max-w-[600px] text-sm leading-6 text-[#66836b] dark:text-[#c8d9c5]">
                    Your friendly gardening companion is here to help your
                    plants grow and thrive.
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#4b8052] dark:text-[#a5d8a9]">
                    <span className="h-2 w-2 rounded-full bg-[#22b45a] shadow-[0_0_0_4px_rgba(34,180,90,0.12)]" />
                    Ready to help your garden
                  </div>
                </div>

                {/* Suggested questions */}
                <div className="grid w-full gap-3 pt-2 md:grid-cols-3">
                  {suggestions.map(({ Icon, text: question }) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void send(question)}
                      disabled={busy || clearing}
                      className="group flex min-h-[92px] items-center gap-4 rounded-[22px] border border-[#e7f0d8] bg-gradient-to-br from-[#f1f8df] to-[#eaf6d4] px-4 py-4 text-left text-sm font-semibold leading-6 text-[#173d26] transition duration-200 hover:-translate-y-1 hover:border-[#b5d5a1] hover:shadow-lg disabled:opacity-50 dark:border-[#4c6d4c] dark:from-[#36563b] dark:to-[#2c4c36] dark:text-[#eaf6e6] sm:px-5"
                    >
                      <Icon
                        size={29}
                        strokeWidth={1.9}
                        className="shrink-0 text-[#078a31] transition group-hover:scale-110 dark:text-[#a5e6a2]"
                      />
                      <span>{question}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Existing conversation */}
            <div className="space-y-5">
              {msgs.map((message, index) => (
                <div
                  key={index}
                  className={`flex items-end gap-3 ${
                    message.role === 'user'
                      ? 'justify-end'
                      : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e3f3d6] text-[#078a31] dark:bg-[#3a5b40] dark:text-[#b4eab0]">
                      <Bot size={24} />
                    </div>
                  )}

                  <div
                    className={`max-w-[88%] rounded-[20px] px-4 py-3 shadow-sm sm:max-w-[78%] ${
                      message.role === 'user'
                        ? 'rounded-br-md bg-[#07872f] text-white'
                        : 'rounded-bl-md border border-[#e7eadb] bg-[#f7f8e9] text-[#263e2a] dark:border-[#4e6c50] dark:bg-[#36543d] dark:text-[#f1f7e8]'
                    }`}
                  >
                    {message.role === 'user' ? (
                      <p className="whitespace-pre-wrap text-sm leading-6">
                        {message.content}
                      </p>
                    ) : (
                      <Rich text={message.content} />
                    )}
                  </div>
                </div>
              ))}

              {busy && (
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e3f3d6] text-[#078a31] dark:bg-[#3a5b40]">
                    <Bot size={24} />
                  </div>
                  <div className="rounded-2xl bg-[#edf5e4] px-5 py-3 text-sm text-[#507157] dark:bg-[#36543d] dark:text-[#d2e8d0]">
                    <span className="animate-pulse">
                      Thinking...
                    </span>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          {/* Chat composer */}
          <div className="shrink-0 border-t border-[#e6e9db] bg-[#fffdf3] p-3 dark:border-[#4d6a50] dark:bg-[#294331]">
            <ErrorNote message={error} />

            <form
              onSubmit={submit}
              className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap"
            >
              {garden.data && garden.data.items.length > 0 && (
                <div className="relative w-full sm:w-[190px] sm:shrink-0">
                  <Sprout
                    size={19}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#078a31]"
                  />
                  <select
                    aria-label="Ask about a plant in your garden"
                    value={gardenId}
                    onChange={event => setGardenId(event.target.value)}
                    className="h-12 w-full rounded-2xl border border-[#e1e9d8] bg-[#f1f8e8] pl-10 pr-3 text-xs font-semibold text-[#24482c] outline-none focus:border-[#5da36b] dark:border-[#56775b] dark:bg-[#36543d] dark:text-white"
                  >
                    <option value="">All my plants</option>
                    {garden.data.items.map(item => (
                      <option key={item._id} value={item._id}>
                        {item.nickname || item.plant?.name || 'My plant'}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <input
                aria-label="Your question"
                value={text}
                onChange={event => setText(event.target.value)}
                maxLength={1000}
                placeholder="Ask a gardening question..."
                className="h-12 min-w-0 flex-1 rounded-2xl border border-[#e0e6dc] bg-white px-4 text-sm text-[#23442c] shadow-sm outline-none placeholder:text-[#8a9b8c] focus:border-[#4b9a61] dark:border-[#58755c] dark:bg-[#243d2e] dark:text-white"
              />

              <button
                type="submit"
                disabled={busy || clearing || history.loading || !text.trim()}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#008b2e] to-[#08743a] px-6 text-sm font-bold text-white shadow-[0_4px_12px_rgba(0,117,43,0.18)] transition hover:bg-[#006e24] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={19} />
                Send
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}



