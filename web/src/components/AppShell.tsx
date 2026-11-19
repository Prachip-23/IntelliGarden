
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  BookOpen,
  ChevronRight,
  Ellipsis,
  Flower2,
  LayoutDashboard,
  Leaf,
  Library,
  LogOut,
  MessageCircle,
  Moon,
  Settings,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Sun,
  UserRound,
  X,
} from 'lucide-react';

import { api } from '@/lib/client';
import { Spinner } from './ui';

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  location: { city: string; country?: string };
};

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const Ctx = createContext<SessionUser | null>(null);

export const useUser = () => useContext(Ctx)!;

const NAV: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/garden', label: 'My Garden', icon: Sprout },
  { href: '/doctor', label: 'Plant Doctor', icon: Stethoscope },
  { href: '/library', label: 'Plant Library', icon: Library },
  { href: '/care', label: 'Care Guide', icon: BookOpen },
  { href: '/assistant', label: 'AI Assistant', icon: MessageCircle },
  { href: '/reminders', label: 'Reminders', icon: Bell },
  { href: '/profile', label: 'My Profile', icon: UserRound },
];

const MOBILE_NAV = NAV.filter((item) =>
  ['/dashboard', '/garden', '/doctor', '/library'].includes(item.href),
);

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  try {
    return localStorage.getItem('intelligarden-theme') === 'dark'
      ? 'dark'
      : 'light';
  } catch {
    return 'light';
  }
}

function isActivePath(path: string, href: string) {
  return path === href || path.startsWith(`${href}/`);
}

function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'IG'
  );
}

export default function AppShell({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');
  const [themeReady, setThemeReady] = useState(false);

  const path = usePathname();
  const router = useRouter();
  const isAdminPage = path === '/admin' || path.startsWith('/admin/');

  useEffect(() => {
    api<{ user: SessionUser }>('/api/auth/me')
      .then((result) => setUser(result.user))
      .catch(() => router.replace('/login'));
  }, [router]);

  useEffect(() => {
    const savedTheme = getInitialTheme();

    setTheme(savedTheme);

    document.documentElement.classList.toggle(
      'dark',
      savedTheme === 'dark',
    );

    setThemeReady(true);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [path]);

  function toggleTheme() {
    const nextTheme: Theme =
      theme === 'dark' ? 'light' : 'dark';

    setTheme(nextTheme);

    document.documentElement.classList.toggle(
      'dark',
      nextTheme === 'dark',
    );

    try {
      localStorage.setItem('intelligarden-theme', nextTheme);
    } catch {
      // Theme switching also works without browser storage.
    }
  }

  async function logout() {
    await api('/api/auth/logout', {
      method: 'POST',
    }).catch(() => undefined);

    router.replace('/login');
  }

  if (!user || !themeReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7ef] p-8 dark:bg-[#111d16]">
        <Spinner label="Opening your garden..." />
      </div>
    );
  }

  const items: NavItem[] =
    user.role === 'admin'
      ? isAdminPage
        ? [
            { href: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
            { href: '/dashboard', label: 'User Dashboard', icon: LayoutDashboard },
            { href: '/garden', label: 'My Garden', icon: Sprout },
            { href: '/doctor', label: 'Plant Doctor', icon: Stethoscope },
            { href: '/library', label: 'Plant Library', icon: Library },
            { href: '/assistant', label: 'AI Assistant', icon: MessageCircle },
            { href: '/profile', label: 'My Profile', icon: UserRound },
          ]
        : [
            ...NAV,
            { href: '/admin', label: 'Admin Panel', icon: ShieldCheck },
          ]
      : NAV;

  const themeButton = (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5e9df] bg-white text-[#375534] transition hover:bg-[#edf3e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6b9071] dark:border-[#3e5744] dark:bg-[#203628] dark:text-[#dcebcf] dark:hover:bg-[#304b37]"
    >
      {theme === 'dark' ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );

  function Navigation({ mobile = false }: { mobile?: boolean }) {
    return (
      <nav
        className="flex flex-col gap-1.5"
        aria-label="Main navigation"
      >
        {items.map(({ href, label, icon: Icon }) => {
          const active = isActivePath(path, href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`group flex min-h-[47px] items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce3b9] ${
                active
                  ? 'bg-[#e0edce] text-[#203d29] shadow-sm'
                  : 'text-[#d4dfd0] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                  active
                    ? 'bg-white/75 text-[#375534]'
                    : 'text-[#b8cbb2] group-hover:bg-white/10 group-hover:text-white'
                }`}
              >
                <Icon
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                />
              </span>

              <span className="flex-1">{label}</span>

              {active && (
                <ChevronRight
                  className="h-4 w-4 text-[#547b50]"
                  aria-hidden="true"
                />
              )}

              {mobile && href === '/admin' && (
                <span className="rounded-full bg-[#e0edce] px-2 py-0.5 text-[9px] font-bold text-[#203d29]">
                  ADMIN
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  const account = (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dcebcf] text-sm font-bold text-[#29482d]">
        {initials(user.name)}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">
          {user.name}
        </p>
        <p className="truncate text-[11px] text-[#b4c6ae]">
          {user.email}
        </p>
      </div>

      <button
        type="button"
        onClick={logout}
        title="Log out"
        aria-label="Log out"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#c2d0bd] transition hover:bg-white/10 hover:text-white"
      >
        <LogOut className="h-[17px] w-[17px]" />
      </button>
    </div>
  );

  return (
    <Ctx.Provider value={user}>
      <div className="min-h-screen bg-[#f5f7ef] text-[#243d29] antialiased dark:bg-[#111d16] dark:text-[#edf3e7] md:flex">

        {/* Desktop sidebar */}
        <aside className={`sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col px-4 py-6 md:flex ${isAdminPage ? "bg-gradient-to-b from-[#123e2c] via-[#174a33] to-[#0d3022] shadow-[8px_0_35px_rgba(14,52,29,0.16)]" : "bg-[#173923] shadow-[5px_0_25px_rgba(20,49,28,0.06)]"}`}>

          {/* Brand */}
          <Link
            href="/dashboard"
            className="mb-6 flex items-center gap-3 px-2"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#dcebcf] text-[#29482d]">
              <Flower2 className="h-6 w-6" strokeWidth={1.6} />
            </span>

            <span className="min-w-0">
              <span className="block font-serif text-[21px] font-semibold tracking-tight text-white">
                IntelliGarden
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-[#bdd0b6]">
                Grow with intelligence
              </span>
            </span>
          </Link>

          {/* Navigation heading */}
          <div className="mb-3 px-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#90aa89]">
              Workspace
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 pb-4">
            <Navigation />
          </div>

          {/* Small promotional card */}
          <div className={`${isAdminPage ? "hidden" : "my-5"} overflow-hidden rounded-2xl border border-white/10 bg-[#244a30] p-4`}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#dcebcf] text-[#29482d]">
              <Sprout className="h-5 w-5" />
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              Keep growing!
            </p>

            <p className="mt-1 text-[11px] leading-5 text-[#c2d2bd]">
              A little care every day makes a healthier garden.
            </p>
          </div>

          {/* Bottom actions */}
          <div className="space-y-3 border-t border-white/15 pt-4">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-xs font-medium text-[#d4dfd0] transition hover:bg-white/10 hover:text-white"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
              {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            </button>

            <div className="border-t border-white/10 pt-4">
              {account}
            </div>
          </div>
        </aside>


        {/* Main application area */}
        <div className="min-w-0 flex-1">


          {/* Page content */}
          <main className={path === "/assistant" ? "w-full min-h-dvh p-0 overflow-hidden" : isAdminPage ? "w-full min-h-dvh p-3 pb-24 sm:p-5 md:p-6 md:pb-6" : "mx-auto w-full max-w-[1550px] px-4 pb-28 pt-5 sm:px-6 sm:pt-7 md:pb-8 lg:px-8 lg:pt-7"}>
            {children}
          </main>

        </div>


        {/* Mobile bottom navigation */}
        <nav
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#e5ebdf] bg-[#fbfcf8]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-7px_22px_rgba(35,57,39,0.06)] backdrop-blur-xl dark:border-[#2b4032] dark:bg-[#17251c]/96 md:hidden"
          aria-label="Quick navigation"
        >
          {MOBILE_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActivePath(path, href);

            const shortLabel =
              href === '/dashboard'
                ? 'Home'
                : href === '/garden'
                  ? 'Garden'
                  : href === '/doctor'
                    ? 'Doctor'
                    : 'Library';

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium ${
                  active
                    ? 'text-[#375534] dark:text-[#dcebcf]'
                    : 'text-[#849080] dark:text-[#a9b8a7]'
                }`}
              >
                <span
                  className={`flex h-7 w-9 items-center justify-center rounded-full ${
                    active ? 'bg-[#e3eed4] dark:bg-[#34513c]' : ''
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                {shortLabel}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-expanded={mobileMenuOpen}
            aria-label="Open more navigation"
            className="flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium text-[#849080] dark:text-[#a9b8a7]"
          >
            <span className="flex h-7 w-9 items-center justify-center rounded-full">
              <Ellipsis className="h-5 w-5" />
            </span>
            More
          </button>
        </nav>


        {/* Mobile more menu */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="More navigation"
          >
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#102016]/50 backdrop-blur-sm"
            />

            <aside className="absolute inset-x-0 bottom-0 max-h-[85svh] overflow-y-auto rounded-t-[28px] border-t border-[#e2e9dc] bg-[#fbfcf8] px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-5 shadow-2xl dark:border-[#354b3b] dark:bg-[#17251c]">

              <div className="mx-auto mb-5 h-1.5 w-10 rounded-full bg-[#d7e1d1] dark:bg-[#49624d]" />

              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="font-serif text-xl font-semibold text-[#203d29] dark:text-[#f0f4e9]">
                    Explore IntelliGarden
                  </p>
                  <p className="mt-1 text-xs text-[#849080] dark:text-[#a6b4a5]">
                    Everything for your plants
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eef3e9] text-[#375534] dark:bg-[#2a4031] dark:text-[#e3eed4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                {items.map(({ href, label, icon: Icon }) => {
                  const active = isActivePath(path, href);

                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium ${
                        active
                          ? 'bg-[#e3eed4] text-[#29482d]'
                          : 'text-[#536650] hover:bg-[#edf3e8] dark:text-[#d4dfd0]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl bg-[#173923] p-4">
                {account}
              </div>
            </aside>
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}


