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
    icon: Droplets,
    question: 'How often should I water my plants this week?',
  },
  {
    icon: Leaf,
    question: 'Why are my plant leaves turning yellow?',
  },
  {
    icon: ShieldCheck,
    question: 'What should I do about fungal disease in humid weather?',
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
    <div className="space-y-2 text-[13px] leading-6 sm:text-sm">
      {text.split(/\n{2,}/).map((block, index) => {
        const lines = block.split('\n');

        if (lines.every(line => /^\s*[-*]\s+/.test(line))) {
          return (
            <ul key={index} className="list-disc space-y-1 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>
                  {inline(line.replace(/^\s*[-*]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {inline(line)}
                {lineIndex < lines.length - 1 && <br />}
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

  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (history.data) {
      setMsgs(history.data.messages || []);
    }
  }, [history.data]);

  useEffect(() => {
    end.current?.scrollIntoView({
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
        err instanceof Error ? err.message : 'Could not send your message.'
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
        err instanceof Error ? err.message : 'Could not clear chat.'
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
    <div
      className="relative isolate flex min-h-[calc(100dvh-1rem)] h-[calc(100dvh-1rem)] flex-col overflow-hidden rounded-none bg-[#80ad50] p-3 text-[#143d25] dark:bg-[#142b1e] dark:text-[#edf7e9] sm:p-0 lg:p-0"
    >
      {/* Botanical background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center opacity-100 dark:opacity-65"
        style={{
          backgroundImage: "url('/plants/mint.jpg')",
        }}
      />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-[#b6db70]/10 via-transparent to-[#39802b]/15 dark:from-[#122b1c]/90 dark:via-[#193b27]/80 dark:to-[#244b31]/80" />

      {/* Main glass panel */}
      <div className="mx-auto my-auto flex h-[min(82vh,780px)] min-h-0 w-[calc(100%-64px)] max-w-[1260px] flex-1 flex-col overflow-hidden rounded-[24px] border border-white/80 bg-[#f9faeb]/88 p-3 shadow-[0_15px_45px_rgba(24,65,30,0.16)] backdrop-blur-sm dark:border-[#55755c]/50 dark:bg-[#1d3829]/85 sm:p-4 lg:p-5">

        {/* Header */}
        <header className="mb-3 flex shrink-0 items-start gap-3 sm:mb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#e4f4d7] text-[#248943] dark:bg-[#31573a] dark:text-[#a8e6a7]">
            <Sparkles size={26} />
          </div>

          <div>
            <h1 className="font-serif text-[24px] font-bold leading-tight sm:text-[30px]">
              AI Plant Assistant
            </h1>
            <p className="mt-1 text-xs leading-5 text-[#4c6852] dark:text-[#c2d6c1] sm:text-sm">
              Ask about watering, pests, seasons or a plant in your garden.
              <span className="hidden sm:inline">
                {' '}Answers use your plants and local weather.
              </span>
            </p>
          </div>
        </header>

        {/* Chat window */}
        <section
          className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-[#e3ebdc] bg-[#fffdf3]/90 shadow-[0_5px_20px_rgba(35,70,40,0.06)] dark:border-[#46654c] dark:bg-[#243e2d]/90"
        >
          <div className="absolute right-3 top-3 z-10">
            {msgs.length > 0 && (
              <button
                type="button"
                onClick={clear}
                disabled={busy || clearing}
                className="inline-flex items-center gap-2 rounded-xl border border-[#e4eadf] bg-[#f7faf3] px-3 py-2 text-xs font-semibold text-[#235b35] shadow-sm transition hover:bg-[#eaf4e4] disabled:opacity-50 dark:border-[#4b6b52] dark:bg-[#34513b] dark:text-[#e1f3df]"
              >
                <Trash2 size={15} />
                {clearing ? 'Clearing...' : 'Clear chat'}
              </button>
            )}
          </div>

          <div
            className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 pb-4 pt-7 sm:px-6"
            aria-live="polite"
          >
            {history.loading && (
              <div className="flex justify-center py-8">
                <Spinner />
              </div>
            )}

            {!history.loading && msgs.length === 0 && (
              <div className="flex flex-col items-center justify-center pb-2 pt-1 text-center sm:pt-2">
                <div className="relative mb-3 flex h-[104px] w-[104px] items-center justify-center rounded-full bg-[#e8f5dc] text-[#16863d] dark:bg-[#31573c] dark:text-[#a6e8a5]">
                  <Bot size={58} strokeWidth={1.8} />
                  <Sprout
                    size={25}
                    className="absolute -top-2 text-[#279c45]"
                  />
                  <Sparkles
                    size={17}
                    className="absolute -right-2 top-3 text-[#e4b927]"
                  />
                </div>

                <h2 className="font-serif text-[24px] font-bold sm:text-[29px]">
                  How can I help your garden today?
                </h2>

                <p className="mt-2 max-w-[470px] text-xs leading-5 text-[#66806a] dark:text-[#c2d6c1] sm:text-sm">
                  Your friendly gardening companion is here to help your
                  plants grow and thrive.
                </p>
              </div>
            )}

            {!history.loading && msgs.length === 0 && (
              <div className="grid gap-3 md:grid-cols-3">
                {suggestions.map(({ icon: Icon, question }) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => void send(question)}
                    disabled={busy || clearing}
                    className="flex min-h-[104px] items-center gap-3 rounded-[17px] border border-[#e6eedf] bg-gradient-to-br from-[#edf7de] to-[#f6fae9] px-4 py-3 text-left text-xs font-medium leading-5 text-[#20462c] transition hover:-translate-y-0.5 hover:shadow-md disabled:opacity-50 dark:border-[#47664c] dark:from-[#31523b] dark:to-[#304636] dark:text-[#edf7e9]"
                  >
                    <Icon
                      size={23}
                      className="shrink-0 text-[#218b45] dark:text-[#a3e5a5]"
                    />
                    <span>{question}</span>
                  </button>
                ))}
              </div>
            )}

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
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6f4dd] text-[#218b45] dark:bg-[#365c40] dark:text-[#a3e5a5]">
                    <Bot size={22} />
                  </div>
                )}

                <div
                  className={`max-w-[88%] rounded-[18px] px-4 py-3 shadow-sm sm:max-w-[75%] ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-gradient-to-r from-[#368f48] to-[#21833c] text-white'
                      : 'rounded-bl-md bg-[#f8f7eb] text-[#263d2a] dark:bg-[#36513b] dark:text-[#edf7e9]'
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
              <div className="flex items-center gap-3 text-sm text-[#5c765f] dark:text-[#c2d6c1]">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e6f4dd] text-[#218b45] dark:bg-[#365c40]">
                  <Bot size={22} />
                </div>
                <div className="rounded-2xl bg-[#f7f7eb] px-4 py-3 dark:bg-[#36513b]">
                  <span className="animate-pulse">Thinking...</span>
                </div>
              </div>
            )}

            <div ref={end} />
          </div>

          {/* Composer */}
          <div className="shrink-0 border-t border-[#e5ecdf] bg-[#f8faed]/90 p-3 dark:border-[#47654d] dark:bg-[#263f2f]/95">
            <ErrorNote message={error} />

            <form
              onSubmit={submit}
              className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
            >
              {garden.data && garden.data.items.length > 0 && (
                <div className="relative w-full sm:w-[180px] sm:shrink-0">
                  <Sprout
                    size={17}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#248943]"
                  />
                  <select
                    aria-label="Ask about a plant in your garden"
                    value={gardenId}
                    onChange={event => setGardenId(event.target.value)}
                    className="h-11 w-full rounded-xl border border-[#dfe9d8] bg-[#f5faef] pl-9 pr-2 text-xs font-medium text-[#235536] outline-none focus:border-[#4d9a60] dark:border-[#54735a] dark:bg-[#34513b] dark:text-white"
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
                placeholder="Ask a gardening question..."
                maxLength={1000}
                className="h-11 min-w-0 flex-1 rounded-xl border border-[#dfe9d8] bg-white px-4 text-sm text-[#20452d] outline-none placeholder:text-[#839487] focus:border-[#4d9a60] dark:border-[#54735a] dark:bg-[#294633] dark:text-white"
              />

              <button
                type="submit"
                disabled={busy || clearing || history.loading || !text.trim()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#07872d] px-5 text-sm font-bold text-white transition hover:bg-[#116b2b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={17} />
                Send
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}



