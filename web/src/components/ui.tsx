import { AlertTriangle, Loader2 } from 'lucide-react';
import type { ReactNode } from 'react';

export const HEALTH_LABEL: Record<string, string> = {
  healthy: 'Healthy',
  needs_attention: 'Needs attention',
  diseased: 'Diseased',
  unknown: 'Not checked yet',
  uncertain: 'Not sure',
};

const TONE: Record<string, string> = {
  healthy: 'bg-mint text-moss-dark',
  needs_attention: 'bg-amber-soft text-amber-ink',
  uncertain: 'bg-amber-soft text-amber-ink',
  diseased: 'bg-berry-soft text-berry-ink',
  unknown: 'bg-stone-100 text-bark',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[status] || TONE.unknown}`}>
      {HEALTH_LABEL[status] || status}
    </span>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-8 text-sm text-bark" role="status">
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> {label}
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2 rounded-md bg-berry-soft px-3 py-2 text-sm text-berry-ink">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  );
}

export function Notice({ children, tone = 'amber' }: { children: ReactNode; tone?: 'amber' | 'mint' }) {
  return (
    <div className={`rounded-md px-3 py-2 text-sm ${tone === 'amber' ? 'bg-amber-soft text-amber-ink' : 'bg-mint text-moss-dark'}`}>{children}</div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-sage bg-white/60 px-6 py-10 text-center">
      <p className="font-display text-lg">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-bark">{children}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-bark">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="hint block">{hint}</span>}
    </label>
  );
}

export function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-bark"><span>Confidence</span><span>{pct}%</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-mint" role="img" aria-label={`Confidence ${pct} percent`}>
        <div className={`h-full rounded-full ${pct >= 60 ? 'bg-moss' : 'bg-amber-ink'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
