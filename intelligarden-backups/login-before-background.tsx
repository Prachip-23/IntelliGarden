'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Check, Eye, EyeOff, Leaf, LockKeyhole,
  LogIn, Mail, Sprout, CloudSun, Droplets
} from 'lucide-react';
import { api } from '@/lib/client';
import { ErrorNote } from '@/components/ui';
import './garden-login.css';

function Branch({ className = '' }: { className?: string }) {
  return (
    <svg className={`botanical-branch ${className}`} viewBox="0 0 330 220" fill="none" aria-hidden="true">
      <path d="M330 0C260 53 192 75 133 112C84 141 42 168 0 215" stroke="#567e30" strokeWidth="5" strokeLinecap="round"/>
      {[
        [267,49,-35],[230,68,42],[193,88,-32],
        [155,109,42],[116,135,-35],[81,161,37],
        [295,27,35],[55,185,-32]
      ].map(([x,y,rotation],i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rotation})`}>
          <path d="M0 0C-34 -9 -44 -37 -26 -59C-4 -55 10 -28 0 0Z" fill={i%2 ? '#83b83d' : '#a8d54f'} stroke="#6b9c35" strokeWidth="1.5"/>
          <path d="M0 0L-25 -49" stroke="#d8ee91" strokeWidth="2"/>
        </g>
      ))}
    </svg>
  );
}

function PlantIllustration() {
  return (
    <svg viewBox="0 0 310 300" className="botanical-pot" aria-hidden="true">
      <ellipse cx="155" cy="280" rx="104" ry="12" fill="#789d4b" opacity=".16"/>
      <g stroke="#428b36" strokeWidth="5" fill="none" strokeLinecap="round">
        <path d="M151 210Q142 110 91 59"/>
        <path d="M153 210Q175 105 231 55"/>
        <path d="M153 210Q153 100 157 22"/>
        <path d="M153 210Q112 147 45 125"/>
        <path d="M153 210Q200 143 266 130"/>
      </g>
      {[
        [87,61,-35,1.1],[112,108,-57,.9],[159,39,0,1.2],
        [226,63,40,1.1],[200,111,56,.95],
        [61,128,-65,1],[247,137,65,1],
        [119,158,-35,.9],[185,162,35,.9]
      ].map(([x,y,r,s],i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
          <path d="M0 45C-47 16 -36 -37 0 -62C36 -37 47 16 0 45Z" fill={['#69b739','#3f9d39','#8cc943'][i%3]} stroke="#2e7f35" strokeWidth="2.5"/>
          <path d="M0 38V-49" stroke="#b4e379" strokeWidth="2" opacity=".7"/>
        </g>
      ))}
      <path d="M106 208H204L194 269Q155 288 116 269Z" fill="#e9c998" stroke="#c49b6a" strokeWidth="3"/>
      <ellipse cx="155" cy="209" rx="50" ry="12" fill="#f8e6be" stroke="#c49b6a" strokeWidth="3"/>
      <ellipse cx="155" cy="211" rx="39" ry="6" fill="#755338"/>
      <path d="M121 232L128 260" stroke="#fff2d5" strokeWidth="6" strokeLinecap="round"/>
    </svg>
  );
}

function Flower({ color = '#fffdf0', size = 42 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 70" aria-hidden="true">
      <path d="M30 43V68M30 58Q10 39 7 55Q13 67 30 62M30 57Q49 38 54 53Q48 65 30 62" stroke="#448f37" strokeWidth="3" fill="#70b946"/>
      {[0,72,144,216,288].map((r) => (
        <ellipse key={r} cx="30" cy="19" rx="9" ry="15" fill={color} transform={`rotate(${r} 30 30)`}/>
      ))}
      <circle cx="30" cy="30" r="8" fill="#f3b53c"/>
    </svg>
  );
}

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
    <main className="botanical-login">
      <div className="botanical-glow" aria-hidden="true" />
      <div className="botanical-hill hill-back" aria-hidden="true" />
      <div className="botanical-hill hill-front" aria-hidden="true" />

      <Branch className="branch-top-center" />
      <Branch className="branch-top-right" />
      <Branch className="branch-left" />

      <div className="botanical-bottom-leaves botanical-bottom-left" aria-hidden="true">
        <Branch />
        <Branch />
      </div>

      <div className="botanical-bottom-leaves botanical-bottom-right" aria-hidden="true">
        <Branch />
      </div>

      <header className="botanical-brand">
        <div className="botanical-brand-mark">
          <Leaf size={24} strokeWidth={2.4} />
        </div>
        <div>
          <strong>IntelliGarden</strong>
          <span>GROW WITH INTELLIGENCE</span>
        </div>
      </header>

      <div className="botanical-content">
        <section className="botanical-intro">
          <span className="botanical-eyebrow">
            <Sprout size={17} /> GROW WITH INTELLIGENCE
          </span>
          <h1>Your Smart<br />Gardening Partner</h1>
          <p className="botanical-description">
            Get personalized plant care, weather<br className="desktop-break" />
            updates, and timely reminders — all in one place.
          </p>

          <div className="botanical-benefits">
            <div><span><Check size={15}/></span>AI-powered plant care</div>
            <div><span><Check size={15}/></span>Local weather insights</div>
            <div><span><Check size={15}/></span>Smart watering reminders</div>
          </div>
        </section>

        <section className="botanical-card">
          <div className="botanical-card-heading">
            <Leaf className="botanical-heading-leaf" size={23} />
            <h2>Welcome Back</h2>
            <Leaf className="botanical-heading-leaf right" size={23} />
          </div>
          <p className="botanical-card-subtitle">
            Login to your IntelliGarden account
          </p>

          <ErrorNote message={error} />

          <form onSubmit={submit} className="botanical-form">
            <label className="botanical-field">
              <Mail size={19} />
              <input
                type="email"
                placeholder="Email address"
                autoComplete="email"
                aria-label="Email address"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </label>

            <label className="botanical-field">
              <LockKeyhole size={19} />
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
                className="botanical-eye"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={19}/> : <Eye size={19}/>}
              </button>
            </label>

            <div className="botanical-options">
              <label className="botanical-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <span className="botanical-forgot">Forgot password?</span>
            </div>

            <button className="botanical-submit" type="submit" disabled={busy}>
              <LogIn size={19}/>
              {busy ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="botanical-signup">
            Don't have an account? <Link href="/register">Sign up</Link>
          </p>
        </section>
      </div>

      <div className="botanical-plant-decoration">
        <PlantIllustration />
      </div>

      <div className="botanical-flowers" aria-hidden="true">
        <Flower color="#fff9e9" size={53}/>
        <Flower color="#ffdf75" size={39}/>
        <Flower color="#fffdf1" size={49}/>
      </div>

      <div className="botanical-flowers botanical-flowers-right" aria-hidden="true">
        <Flower color="#ffda75" size={44}/>
        <Flower color="#fff9e9" size={53}/>
        <Flower color="#f8b2ca" size={38}/>
      </div>

      <div className="botanical-weather" aria-hidden="true">
        <CloudSun size={20} />
        <Droplets size={17} />
        <Sprout size={18} />
      </div>
    </main>
  );
}
