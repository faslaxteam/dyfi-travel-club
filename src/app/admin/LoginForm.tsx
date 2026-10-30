'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      setMessage({ text: 'Incorrect email or password.', ok: false });
      return;
    }
    router.push('/admin/dashboard');
    router.refresh();
  }

  // Forgot password / passwordless: one-time email link (no new accounts allowed)
  async function sendLink() {
    if (!email) {
      setMessage({ text: 'Enter your email first.', ok: false });
      return;
    }
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    setMessage(
      error
        ? { text: 'Could not send the link. Try again shortly.', ok: false }
        : { text: 'If this email is registered, a sign-in link has been sent.', ok: true },
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" type="email" required autoComplete="email" value={email}
          onChange={(e) => setEmail(e.target.value)} className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" type="password" autoComplete="current-password" value={password}
          onChange={(e) => setPassword(e.target.value)} className="input" />
      </div>
      {message && (
        <p className={`text-sm ${message.ok ? 'text-emerald' : 'text-red-600'}`}>{message.text}</p>
      )}
      <button type="submit" disabled={busy || !password} className="btn-secondary w-full">
        {busy ? 'Please wait...' : 'Sign in'}
      </button>
      <button type="button" onClick={sendLink} disabled={busy}
        className="w-full text-sm text-ocean underline">
        Forgot password? Email me a sign-in link
      </button>
    </form>
  );
}