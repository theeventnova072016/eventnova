'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import './login.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();
  const supabaseConfigured = isSupabaseConfigured();

  const supabase = useMemo(() => {
    return supabaseConfigured ? createClient() : null;
  }, [supabaseConfigured]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!supabase) {
      setErrorMsg('Supabase client failed to load.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        setLoading(false);
      } else {
        router.push('/admin');
        router.refresh();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'An unexpected error occurred.'
      );
      setLoading(false);
    }
  };

  return (
    <main className="eventnova-login">
      <section className="login-card">
        <aside className="login-welcome">
          <Link className="login-brand" href="/" aria-label="EventNova home"><span>E</span> EventNova</Link>
          <div className="login-welcome-copy"><p>YOUR EVENT WORKSPACE</p><h1>Make every detail feel effortless.</h1><span>Manage invitations, orders and the moments your clients are looking forward to.</span></div>
          <div className="login-orbit login-orbit-one" /><div className="login-orbit login-orbit-two" />
          <div className="login-welcome-foot"><span className="login-status-dot" /> A thoughtful way to bring people together</div>
        </aside>
        <div className="login-form-panel">
          <div className="login-form-heading"><p>WELCOME BACK</p><h2>Sign in to EventNova</h2><span>Enter your account details to continue.</span></div>
          {!supabaseConfigured && <div className="login-setup"><strong>Login needs Supabase setup</strong><p>Add your project URL and publishable key to <code>.env.local</code>, then restart the development server.</p></div>}
          <form onSubmit={handleLogin}>
            {errorMsg && <div className="login-error" role="alert">{errorMsg}</div>}
            <label>Email address<input type="email" autoComplete="username" required disabled={!supabaseConfigured} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
            <label>Password<input type="password" autoComplete="current-password" required disabled={!supabaseConfigured} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" /></label>
            <button type="submit" disabled={loading || !supabaseConfigured}>{loading ? 'Signing in…' : 'Sign in'} <span aria-hidden="true">↗</span></button>
          </form>
          <p className="login-security-note"><span aria-hidden="true">◈</span> Your account is protected with secure authentication.</p>
          <Link className="login-back-link" href="/">← Back to EventNova</Link>
        </div>
      </section>
    </main>
  );
}
