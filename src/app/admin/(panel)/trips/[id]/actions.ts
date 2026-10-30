'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export type Res = { ok: true } | { ok: false; error: string };

function refresh(tripId: string) {
  revalidatePath(`/admin/trips/${tripId}`);
  revalidatePath('/admin/dashboard');
}

export async function markPaid(
  tripId: string, bookingId: string, amount: number, paidDate: string, receipt: string,
): Promise<Res> {
  if (!(amount >= 0) || !/^\d{4}-\d{2}-\d{2}$/.test(paidDate)) {
    return { ok: false, error: 'Enter a valid amount and date.' };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'paid', paid_amount: amount, paid_date: paidDate, receipt_number: receipt.trim() || null })
    .eq('id', bookingId)
    .neq('status', 'cancelled')
    .select('id');
  if (error || !data?.length) return { ok: false, error: 'Could not update the booking.' };
  refresh(tripId);
  return { ok: true };
}

export async function undoPaid(tripId: string, bookingId: string): Promise<Res> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'confirmed', paid_amount: null, paid_date: null, receipt_number: null })
    .eq('id', bookingId)
    .eq('status', 'paid')
    .select('id');
  if (error || !data?.length) return { ok: false, error: 'Could not update the booking.' };
  refresh(tripId);
  return { ok: true };
}

// Seats are derived from non-cancelled bookings, so this frees them instantly.
export async function cancelBooking(
  tripId: string, bookingId: string, reason: 'unpaid' | 'member_cancelled',
): Promise<Res> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'cancelled', cancel_reason: reason })
    .eq('id', bookingId)
    .neq('status', 'cancelled')
    .select('id');
  if (error || !data?.length) return { ok: false, error: 'Could not cancel the booking.' };
  refresh(tripId);
  return { ok: true };
}

export async function reinstateBooking(tripId: string, bookingId: string): Promise<Res> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('reinstate_booking', { p_booking_id: bookingId });
  if (error || !data) return { ok: false, error: 'Could not reinstate the booking.' };
  if (!data.ok) {
    return {
      ok: false,
      error: data.code === 'not_enough_seats'
        ? `Not enough free seats. ${data.short} more seat(s) needed.`
        : 'This booking is not cancelled.',
    };
  }
  refresh(tripId);
  return { ok: true };
}

export type AddInput = {
  name: string; place: string; age: number;
  gender: 'male' | 'female' | 'other'; phone: string;
  members: { name: string; age: number }[];
};

export async function addBooking(tripId: string, input: AddInput): Promise<Res> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('admin_create_booking', {
    p_trip_id: tripId,
    p_name: input.name,
    p_place: input.place,
    p_age: input.age,
    p_gender: input.gender,
    p_phone: input.phone,
    p_members: input.members,
  });
  if (error || !data) return { ok: false, error: 'Could not add the booking.' };
  if (!data.ok) {
    const map: Record<string, string> = {
      invalid_input: 'Check all fields. Phone must be 10 digits.',
      trip_unavailable: 'This trip is not open for booking.',
      infant_without_adult: 'Infants need at least one adult in the party.',
      too_many_infants: 'Too many infants for the number of adults.',
      not_enough_seats: `Only ${data.seats_left} seat(s) left.`,
    };
    return { ok: false, error: map[data.code] ?? 'Could not add the booking.' };
  }
  refresh(tripId);
  return { ok: true };
}