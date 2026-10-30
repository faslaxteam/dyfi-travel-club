'use server';

import { redirect } from 'next/navigation';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export type FormState = { error?: string } | undefined;

export async function createAdmin(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm') ?? '');
  const code = String(formData.get('code') ?? '');

  if (!process.env.SETUP_CODE || code !== process.env.SETUP_CODE) {
    return { error: 'Invalid setup code.' };
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: 'Enter a valid email address.' };
  if (password.length < 10) return { error: 'Password must be at least 10 characters.' };
  if (password !== confirm) return { error: 'Passwords do not match.' };

  const admin = createAdminClient();

  const { data: done } = await admin.rpc('is_setup_complete');
  if (done) return { error: 'Setup is already complete.' };

  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error || !created.user) return { error: error?.message ?? 'Could not create account.' };

  // Atomic one-time lock; if someone else won the race, undo our user.
  const { data: claimed, error: claimErr } = await admin.rpc('claim_setup', {
    p_user: created.user.id,
  });
  if (claimErr || !claimed) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: 'Setup was already completed.' };
  }

  const supabase = await createClient();
  await supabase.auth.signInWithPassword({ email, password });
  redirect('/admin/dashboard');
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/admin');
}