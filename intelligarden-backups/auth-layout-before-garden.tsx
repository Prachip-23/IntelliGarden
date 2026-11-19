import { Leaf } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[5fr_6fr]">
      <div className="hidden flex-col justify-between bg-moss p-10 text-white md:flex">
        <div className="flex items-center gap-2 font-display text-xl font-semibold"><Leaf className="h-5 w-5" aria-hidden /> IntelliGarden</div>
        <div>
          <p className="font-display text-3xl leading-snug">Photograph a sick leaf. Know what to do before the weekend.</p>
          <p className="mt-4 max-w-sm text-sm text-white/80">Plant diagnosis, care advice that follows your local weather, and reminders so nothing in your garden gets forgotten.</p>
        </div>
        <p className="text-xs text-white/60">AI diagnoses are a starting point. Confirm with a local expert before treating.</p>
      </div>
      <div className="flex items-center justify-center px-4 py-10">{children}</div>
    </div>
  );
}
