'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type TripFormState = { error?: string; saved?: boolean } | undefined;

const txt = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? '').trim();
  return v === '' ? null : v;
};

export async function saveTrip(_prev: TripFormState, f: FormData): Promise<TripFormState> {
  const id = String(f.get('id') ?? '');
  const title = txt(f, 'title');
  const destination = txt(f, 'destination');
  const price = Number(f.get('price_per_seat'));
  const capacity = Number(f.get('capacity'));
  const status = String(f.get('status') ?? 'draft');
  const start = txt(f, 'start_date');
  const end = txt(f, 'end_date');
  const link = txt(f, 'whatsapp_group_link');

  if (!title || !destination) return { error: 'Title and destination are required.' };
  if (!(price >= 0)) return { error: 'Enter a valid price per seat.' };
  if (!Number.isInteger(capacity) || capacity < 1) return { error: 'Capacity must be a whole number of 1 or more.' };
  if (!['draft', 'published', 'closed', 'archived'].includes(status)) return { error: 'Invalid status.' };
  if (start && end && end < start) return { error: 'End date cannot be before the start date.' };
  if (link && !/^https:\/\//.test(link)) return { error: 'The group link must start with https://' };

  const row = {
    title,
    destination,
    start_date: start,
    end_date: end,
    itinerary: txt(f, 'itinerary'),
    inclusions: txt(f, 'inclusions'),
    exclusions: txt(f, 'exclusions'),
    boarding_point: txt(f, 'boarding_point'),
    boarding_time: txt(f, 'boarding_time'),
    rules: txt(f, 'rules'),
    price_per_seat: price,
    capacity,
    whatsapp_group_link: link,
    status,
  };

  const supabase = await createClient();

  if (!id) {
    const { data, error } = await supabase.from('trips').insert(row).select('id').single();
    if (error || !data) return { error: 'Could not create the trip.' };
    revalidatePath('/admin/trips');
    redirect(`/admin/trips/${data.id}/edit`); // continue to photo upload
  }

  const { data: used } = await supabase
    .from('bookings').select('seats_used').eq('trip_id', id).neq('status', 'cancelled');
  const booked = (used ?? []).reduce((a, b) => a + b.seats_used, 0);
  if (capacity < booked) return { error: `Capacity cannot be below the ${booked} seats already booked.` };

  const { error } = await supabase.from('trips').update(row).eq('id', id);
  if (error) return { error: 'Could not save the trip.' };

  revalidatePath('/admin/trips');
  revalidatePath(`/admin/trips/${id}`);
  return { saved: true };
}