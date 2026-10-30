'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export default function AccountForm({ email }: { email: string }) {
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState<{ t: string; ok: boolean } | null>(null);

  async function changeEmail() {
    const { error } = await createClient().auth.updateUser({ email: newEmail });
    setMsg(error ? { t: error.message, ok: false } : { t: 'Check both inboxes to confirm the change.', ok: true });
  }

  async function changePassword() {
    if (password.length < 10) { setMsg({ t: 'Password must be at least 10 characters.', ok: false }); return; }
    const { error } = await createClient().auth.updateUser({ password });
    setMsg(error ? { t: error.message, ok: false } : { t: 'Password updated.', ok: true });
    if (!error) setPassword('');
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-lg">Account</h2>
      <p className="text-sm text-slate-500">Signed in as {email}. Use this at handover to a new Secretary.</p>

      <div className="flex gap-2">
        <input className="input" type="email" placeholder="New email" value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)} />
        <button onClick={changeEmail} disabled={!newEmail} className="btn-secondary">Change</button>
      </div>
      <div className="flex gap-2">
        <input className="input" type="password" placeholder="New password" value={password}
          onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        <button onClick={changePassword} disabled={!password} className="btn-secondary">Change</button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? 'text-emerald' : 'text-red-600'}`}>{msg.t}</p>}
    </section>
  );
}