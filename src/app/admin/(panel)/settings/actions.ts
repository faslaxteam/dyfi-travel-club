'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export type SettingsState = { error?: string; saved?: boolean } | undefined;

export async function saveSettings(_prev: SettingsState, f: FormData): Promise<SettingsState> {
  let wa = String(f.get('whatsapp_number') ?? '').replace(/\D/g, '');
  if (wa.length === 10) wa = `91${wa}`;
  if (wa && (wa.length < 11 || wa.length > 15)) return { error: 'Enter the WhatsApp number with country code, e.g. 919XXXXXXXXX.' };

  const infant = Number(f.get('infant_max_age'));
  const upper = Number(f.get('upper_age_limit'));
  const perAdult = Number(f.get('max_infants_per_adult'));
  if (![infant, upper, perAdult].every(Number.isInteger) || infant < 0 || upper <= infant || perAdult < 1) {
    return { error: 'Check the age limits: the upper age must be higher than the infant age.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('settings').update({
    whatsapp_number: wa || null,
    contact_details: String(f.get('contact_details') ?? '').trim() || null,
    infant_max_age: infant,
    upper_age_limit: upper,
    max_infants_per_adult: perAdult,
  }).eq('id', 1);
  if (error) return { error: 'Could not save settings.' };

  revalidatePath('/admin/settings');
  return { saved: true };
}