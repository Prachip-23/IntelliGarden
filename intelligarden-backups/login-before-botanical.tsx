'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Eye, EyeOff, Leaf, LockKeyhole, LogIn,
  Mail, Sprout
} from 'lucide-react';
import { api } from '@/lib/client';
import { ErrorNote } from '@/components/ui';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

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
      setError(err instanceof Error ? err.message : 'Login failed.');
      setBusy(false);
    }
  }

  return (
    <main className="garden-login">
      <div className="garden-sky" aria-hidden="true" />
      <div className="garden-sun" aria-hidden="true" />
      <div className="garden-hills" aria-hidden="true" />

      <div className="garden-tree tree-left" aria-hidden="true">
        <span className="tree-trunk" />
        <span className="tree-crown" />
      </div>

      <div className="garden-tree tree-right" aria-hidden="true">
        <span className="tree-trunk" />
        <span className="tree-crown" />
      </div>

      <div className="garden-fence" aria-hidden="true" />

      <header className="garden-brand">
        <span className="brand-icon"><Leaf size={23} /></span>
        <span>
          <strong>IntelliGarden</strong>
          <small>GROW WITH INTELLIGENCE</small>
        </span>
      </header>

      <section className="garden-intro">
        <h1>
          Care for<br />
          Your Plants<br />
          <span>Smarter</span>
        </h1>
        <p>
          Join IntelliGarden and give<br />
          your garden the care it deserves.
        </p>
      </section>

      <div className="garden-flower-bed flowers-left" aria-hidden="true">
        <span>🌼</span><span>🌻</span><span>🌸</span>
      </div>
      <div className="garden-flower-bed flowers-right" aria-hidden="true">
        <span>🌼</span><span>🌷</span><span>🌼</span>
      </div>

      <div className="garden-watering-can" aria-hidden="true">
        <svg viewBox="0 0 180 145" fill="none">
          <path d="M47 49H133L124 126H58L47 49Z" fill="#237F4C" stroke="#145B35" strokeWidth="5"/>
          <path d="M128 65C176 44 177 114 129 111" stroke="#145B35" strokeWidth="12" strokeLinecap="round"/>
          <path d="M49 71L11 47L4 61L53 93" fill="#2F965A" stroke="#145B35" strokeWidth="5"/>
          <path d="M74 47V26C74 -3 111 -3 111 26V47" stroke="#145B35" strokeWidth="8"/>
          <ellipse cx="90" cy="48" rx="45" ry="11" fill="#3A9C5E" stroke="#145B35" strokeWidth="4"/>
          <path d="M76 72L81 108" stroke="#8ED3A0" strokeWidth="6" strokeLinecap="round"/>
        </svg>
      </div>

      <section className="garden-login-card">
        <div className="garden-card-icon"><Sprout size={29} /></div>

        <h2>Welcome Back</h2>
        <p className="garden-card-subtitle">
          Login to your IntelliGarden account
        </p>

        <ErrorNote message={error} />

        <form onSubmit={submit} className="garden-form">
          <div className="garden-input">
            <Mail size={18} />
            <input
              type="email"
              placeholder="Email address"
              autoComplete="email"
              aria-label="Email address"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div className="garden-input">
            <LockKeyhole size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              autoComplete="current-password"
              aria-label="Password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="garden-eye"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="garden-options">
            <label>
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
              />
              Remember me
            </label>
            <span className="garden-forgot">Forgot password?</span>
          </div>

          <button className="garden-login-button" disabled={busy}>
            <LogIn size={17} />
            {busy ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="garden-signup">
          Don't have an account?{' '}
          <Link href="/register">Sign up</Link>
        </p>
      </section>

      <style jsx global>{`
        .garden-login {
          position: relative;
          isolation: isolate;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100svh;
          overflow: hidden;
          padding: 80px 24px 65px;
          background: linear-gradient(
            180deg,
            #c7effb 0%,
            #e6f8e4 58%,
            #a5d968 100%
          );
          color: #123d27;
          font-family: Arial, sans-serif;
        }

        .garden-login * { box-sizing: border-box; }

        .garden-sun {
          position: absolute;
          top: 10%;
          left: 25%;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: radial-gradient(
            circle,
            rgba(255,255,220,.65),
            transparent 70%
          );
          pointer-events: none;
        }

        .garden-hills {
          position: absolute;
          z-index: -1;
          bottom: -110px;
          left: -10%;
          width: 120%;
          height: 300px;
          border-radius: 50% 50% 0 0;
          background: linear-gradient(#b9e77a, #76c64a);
        }

        .garden-brand {
          position: absolute;
          top: 32px;
          left: 4%;
          display: flex;
          align-items: center;
          gap: 10px;
          z-index: 3;
        }

        .brand-icon {
          display: grid;
          width: 42px;
          height: 42px;
          place-items: center;
          border-radius: 13px;
          background: #12652e;
          color: white;
        }

        .garden-brand strong {
          display: block;
          font: bold 24px Georgia, serif;
        }

        .garden-brand small {
          display: block;
          margin-top: 3px;
          font-size: 9px;
          font-weight: bold;
          letter-spacing: 1.5px;
        }

        .garden-intro {
          position: absolute;
          top: 32%;
          left: 8%;
          z-index: 2;
        }

        .garden-intro h1 {
          margin: 0;
          font: bold clamp(32px, 3.7vw, 54px)/1.06 Georgia, serif;
          letter-spacing: -1px;
        }

        .garden-intro h1 span { color: #177d39; }

        .garden-intro p {
          margin-top: 18px;
          font-size: 15px;
          line-height: 1.6;
        }

        .garden-login-card {
          position: relative;
          z-index: 4;
          width: min(100%, 445px);
          margin-left: 22%;
          padding: 52px 38px 32px;
          border: 1px solid rgba(255,255,255,.9);
          border-radius: 29px;
          background: rgba(255,253,245,.96);
          box-shadow: 0 20px 60px rgba(34,91,42,.18);
          text-align: center;
        }

        .garden-card-icon {
          position: absolute;
          top: -27px;
          left: 50%;
          display: grid;
          width: 55px;
          height: 55px;
          transform: translateX(-50%);
          place-items: center;
          border: 4px solid #fffdf5;
          border-radius: 50%;
          background: #e6f5c6;
          color: #29933e;
        }

        .garden-login-card h2 {
          margin: 0;
          font: bold 31px Georgia, serif;
        }

        .garden-card-subtitle {
          margin: 7px 0 28px;
          font-size: 13px;
        }

        .garden-form {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .garden-input {
          display: flex;
          height: 51px;
          align-items: center;
          gap: 11px;
          padding: 0 15px;
          border: 1px solid #dce5d6;
          border-radius: 12px;
          background: #fffefa;
          color: #47775c;
        }

        .garden-input:focus-within {
          border-color: #68a96d;
          box-shadow: 0 0 0 3px #68a96d20;
        }

        .garden-input input {
          width: 100%;
          min-width: 0;
          height: 100%;
          border: 0;
          outline: 0;
          background: transparent;
          color: #173d29;
          font-size: 14px;
        }

        .garden-eye {
          border: 0;
          background: transparent;
          color: #47775c;
          cursor: pointer;
        }

        .garden-options {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-size: 12px;
        }

        .garden-options label {
          display: flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
        }

        .garden-options input {
          accent-color: #1c873b;
        }

        .garden-forgot {
          color: #246b39;
          font-weight: 600;
        }

        .garden-login-button {
          display: flex;
          height: 51px;
          align-items: center;
          justify-content: center;
          gap: 10px;
          margin-top: 12px;
          border: 0;
          border-radius: 12px;
          background: linear-gradient(120deg,#2b9941,#137032);
          color: white;
          font-size: 15px;
          font-weight: bold;
          cursor: pointer;
          box-shadow: 0 6px 12px #12652e25;
        }

        .garden-login-button:disabled {
          opacity: .6;
          cursor: wait;
        }

        .garden-signup {
          margin: 23px 0 0;
          font-size: 12px;
          color: #6d816d;
        }

        .garden-signup a {
          color: #137032;
          font-weight: bold;
          text-decoration: none;
        }

        .garden-tree {
          position: absolute;
          bottom: 110px;
          width: 160px;
          height: 300px;
          pointer-events: none;
        }

        .tree-left { left: -45px; }
        .tree-right { right: -50px; transform: scaleX(-1); }

        .tree-trunk {
          position: absolute;
          bottom: 0;
          left: 74px;
          width: 18px;
          height: 180px;
          border-radius: 12px;
          background: #94643d;
        }

        .tree-crown {
          position: absolute;
          top: 0;
          left: 0;
          width: 160px;
          height: 190px;
          border-radius: 48% 52% 42% 48%;
          background:
            radial-gradient(circle at 30% 25%, #a7d94d 0 18%, transparent 19%),
            radial-gradient(circle at 65% 30%, #6ab940 0 28%, transparent 29%),
            radial-gradient(circle at 35% 65%, #81c64a 0 33%, transparent 34%),
            #4f9f39;
          box-shadow: inset -12px -10px 0 #348b35;
        }

        .garden-fence {
          position: absolute;
          right: 0;
          bottom: 100px;
          left: 0;
          height: 100px;
          opacity: .65;
          background: repeating-linear-gradient(
            90deg,
            transparent 0 8px,
            #f5e5b3 8px 31px,
            transparent 31px 38px
          );
          mask-image: linear-gradient(to bottom, transparent, black 35%);
        }

        .garden-flower-bed {
          position: absolute;
          z-index: 2;
          bottom: 18px;
          display: flex;
          align-items: end;
          gap: 0;
          font-size: 52px;
          filter: drop-shadow(0 6px 4px #477a3233);
        }

        .flowers-left { left: 3%; }
        .flowers-right { right: 12%; font-size: 34px; }

        .garden-watering-can {
          position: absolute;
          right: 3%;
          bottom: 16px;
          z-index: 2;
          width: 145px;
        }

        @media (max-width: 900px) {
          .garden-intro {
            left: 5%;
          }
          .garden-intro h1 {
            font-size: 30px;
          }
          .garden-login-card {
            margin-left: 25%;
          }
        }

        @media (max-width: 680px) {
          .garden-login {
            padding: 175px 16px 95px;
          }
          .garden-brand {
            top: 20px;
            left: 20px;
          }
          .garden-intro {
            top: 78px;
            left: 20px;
          }
          .garden-intro h1 {
            font-size: 25px;
          }
          .garden-intro p {
            margin-top: 8px;
            font-size: 12px;
          }
          .garden-login-card {
            margin-left: 0;
            padding: 47px 22px 26px;
          }
          .garden-tree {
            opacity: .55;
          }
          .garden-flower-bed {
            font-size: 32px;
          }
          .garden-watering-can {
            width: 85px;
          }
        }
      `}</style>
    </main>
  );
}
