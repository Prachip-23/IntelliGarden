'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight, Eye, EyeOff, Leaf, LockKeyhole, Mail, Sprout
} from 'lucide-react';
import { api } from '@/lib/client';
import { ErrorNote } from '@/components/ui';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');

    try {
      await api('/api/auth/login', {
        json: { email, password }
      });
      window.location.href = '/dashboard';
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to log in. Please try again.'
      );
      setBusy(false);
    }
  }

  return (
    <main className="ig-login">
      <div className="ig-login-bg" aria-hidden="true" />

      <header className="ig-topbar">
        <Link href="/login" className="ig-topbrand">
          <Leaf size={25} />
          <span>IntelliGarden</span>
        </Link>

        <span className="ig-topline">
          <Sprout size={17} />
          YOUR GARDEN, YOUR JOURNEY
        </span>
      </header>

      <div className="ig-layout">
        <section className="ig-login-card">
          <div className="ig-card-cover">
            <span className="ig-cover-label">
              <Leaf size={15} />
              YOUR GARDEN, YOUR JOURNEY
            </span>
          </div>

          <div className="ig-card-content">
            <div className="ig-card-brand">
              <span className="ig-logo">
                <Leaf size={27} />
              </span>
              <h1>IntelliGarden</h1>
              <p>GROW WITH INTELLIGENCE</p>
            </div>

            <div className="ig-heading">
              <p className="ig-eyebrow">WELCOME BACK</p>
              <h2>
                Let&apos;s grow
                <br />
                <span>together.</span>
              </h2>
              <p className="ig-subtitle">
                Sign in to continue your growing journey.
              </p>
            </div>

            <ErrorNote message={error} />

            <form onSubmit={submit} className="ig-form">
              <label htmlFor="login-email">Email address</label>
              <div className="ig-field">
                <Mail size={20} />
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <label htmlFor="login-password">Password</label>
              <div className="ig-field">
                <LockKeyhole size={20} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="ig-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              <button
                type="submit"
                className="ig-submit"
                disabled={busy}
              >
                {busy ? 'Logging in…' : 'Log in to your garden'}
                {!busy && <ArrowRight size={20} />}
              </button>
            </form>

            <p className="ig-signup">
              New to IntelliGarden?{' '}
              <Link href="/register">Create an account</Link>
            </p>

            <div className="ig-bottom-decoration">
              <span />
              <Sprout size={20} />
              <span />
            </div>

            <p className="ig-bottom-text">
              Nurture thoughtfully. Grow beautifully.
            </p>
          </div>
        </section>
      </div>

      <style jsx global>{`
        .ig-login {
          position: relative;
          isolation: isolate;
          min-height: 100vh;
          min-height: 100svh;
          overflow-x: hidden;
          background: #dce6d8;
          color: #173d29;
          font-family: Arial, Helvetica, sans-serif;
        }

        .ig-login *,
        .ig-login *::before,
        .ig-login *::after {
          box-sizing: border-box;
        }

        .ig-login-bg {
          position: fixed;
          inset: 0;
          z-index: -2;
          background-image:
            linear-gradient(
              90deg,
              rgba(232, 240, 230, 0.25),
              rgba(237, 244, 235, 0.06) 60%,
              rgba(17, 48, 28, 0.15)
            ),
            url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=2400&q=90');
          background-position: center;
          background-size: cover;
        }

        .ig-login-bg::after {
          position: absolute;
          inset: 0;
          content: '';
          background: rgba(17, 44, 25, 0.12);
        }

        .ig-topbar {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 26px clamp(20px, 4vw, 65px);
        }

        .ig-topbrand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: white;
          text-decoration: none;
          font-family: Georgia, serif;
          font-size: 26px;
          font-weight: bold;
          text-shadow: 0 2px 10px rgba(0,0,0,.25);
        }

        .ig-topline {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 1.4px;
          text-shadow: 0 2px 10px rgba(0,0,0,.25);
        }

        .ig-layout {
          display: flex;
          min-height: 100vh;
          min-height: 100svh;
          align-items: center;
          justify-content: flex-end;
          padding: 90px clamp(24px, 9vw, 180px) 35px 24px;
        }

        .ig-login-card {
          width: min(100%, 480px);
          flex-shrink: 0;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 26px;
          background: #fffdf8;
          box-shadow: 0 30px 90px rgba(12,39,22,.24);
        }

        .ig-card-cover {
          position: relative;
          height: 105px;
          padding: 18px 22px;
          background:
            linear-gradient(110deg, rgba(12,62,29,.4), transparent),
            url('https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1200&q=85')
            center 45% / cover;
        }

        .ig-card-cover::after {
          position: absolute;
          right: -5%;
          bottom: -40px;
          left: -5%;
          height: 62px;
          border-radius: 50% 50% 0 0;
          background: #fffdf8;
          content: '';
        }

        .ig-cover-label {
          position: relative;
          z-index: 1;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 12px;
          border-radius: 30px;
          background: rgba(255,255,255,.22);
          color: white;
          font-size: 10px;
          font-weight: bold;
          letter-spacing: 1px;
          backdrop-filter: blur(6px);
        }

        .ig-card-content {
          position: relative;
          padding: 0 42px 28px;
        }

        .ig-card-brand {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-top: -12px;
          text-align: center;
        }

        .ig-logo {
          display: grid;
          width: 52px;
          height: 52px;
          place-items: center;
          border: 1px solid #d3e8cc;
          border-radius: 16px;
          background: #e7f3e0;
          color: #21713d;
        }

        .ig-card-brand h1 {
          margin: 9px 0 0;
          font-family: Georgia, serif;
          font-size: 29px;
          font-weight: bold;
        }

        .ig-card-brand p {
          margin: 5px 0 0;
          color: #7e977c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .ig-heading {
          margin-top: 27px;
        }

        .ig-eyebrow {
          margin: 0 0 12px;
          color: #21733d;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2.5px;
        }

        .ig-heading h2 {
          margin: 0;
          font-family: Georgia, serif;
          font-size: clamp(40px, 4vw, 50px);
          font-weight: bold;
          line-height: 1.05;
          letter-spacing: -1.4px;
        }

        .ig-heading h2 span {
          color: #609d58;
        }

        .ig-subtitle {
          margin: 13px 0 23px;
          color: #788b7a;
          font-size: 14px;
          line-height: 1.6;
        }

        .ig-form {
          display: flex;
          flex-direction: column;
          gap: 11px;
        }

        .ig-form label {
          color: #254d33;
          font-size: 13px;
          font-weight: 700;
        }

        .ig-field {
          display: flex;
          height: 55px;
          align-items: center;
          gap: 12px;
          padding: 0 15px;
          border: 1px solid #d6e7d0;
          border-radius: 15px;
          background: #eff5eb;
          color: #568666;
        }

        .ig-field:focus-within {
          border-color: #62a36c;
          box-shadow: 0 0 0 3px rgba(73,150,80,.12);
        }

        .ig-field input {
          width: 100%;
          min-width: 0;
          height: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #193e2b;
          font-size: 14px;
        }

        .ig-field input::placeholder {
          color: #92a194;
        }

        .ig-eye {
          display: grid;
          width: 32px;
          height: 34px;
          flex-shrink: 0;
          place-items: center;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #5a8064;
          cursor: pointer;
        }

        .ig-eye:hover {
          background: #e1eddd;
        }

        .ig-submit {
          display: flex;
          min-height: 55px;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 13px;
          padding: 12px 18px;
          border: 0;
          border-radius: 99px;
          background: linear-gradient(110deg, #196a39, #247b45);
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: transform .2s, box-shadow .2s;
        }

        .ig-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(20,100,45,.2);
        }

        .ig-submit:disabled {
          opacity: .65;
          cursor: wait;
        }

        .ig-signup {
          margin: 21px 0 0;
          color: #7b8d7b;
          text-align: center;
          font-size: 13px;
          line-height: 1.7;
        }

        .ig-signup a {
          color: #206e3c;
          font-weight: 800;
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .ig-bottom-decoration {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          margin-top: 24px;
          color: #6d9e69;
        }

        .ig-bottom-decoration span {
          width: 48px;
          height: 1px;
          background: #d5e5ce;
        }

        .ig-bottom-text {
          margin: 13px 0 0;
          color: #92a08f;
          text-align: center;
          font-size: 11px;
        }

        @media (max-width: 760px) {
          .ig-topbar {
            justify-content: center;
            padding: 20px 15px;
          }

          .ig-topline {
            display: none;
          }

          .ig-layout {
            justify-content: center;
            padding: 92px 15px 28px;
          }

          .ig-login-card {
            max-width: 460px;
          }
        }

        @media (max-width: 480px) {
          .ig-card-content {
            padding: 0 24px 25px;
          }

          .ig-heading h2 {
            font-size: 41px;
          }

          .ig-card-cover {
            height: 95px;
          }

          .ig-card-brand h1 {
            font-size: 26px;
          }
        }

        @media (max-height: 800px) and (min-width: 761px) {
          .ig-layout {
            padding-top: 75px;
            padding-bottom: 20px;
          }

          .ig-card-cover {
            height: 78px;
          }

          .ig-heading {
            margin-top: 17px;
          }

          .ig-subtitle {
            margin-bottom: 14px;
          }

          .ig-bottom-decoration {
            margin-top: 14px;
          }

          .ig-card-content {
            padding-bottom: 20px;
          }
        }
      `}</style>
    </main>
  );
}
