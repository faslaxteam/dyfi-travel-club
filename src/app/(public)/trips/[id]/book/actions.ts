'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type BookingInput = {
  tripId: string;
  name: string;
  place: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  phone: string;
  members: { name: string; age: number }[];
  website?: string; // honeypot: real users leave this empty
};

export type BookingResult = { ok: false; code: string; seatsLeft?: number };

export async function submitBooking(input: BookingInput): Promise<BookingResult> {
  if (input.website) return { ok: false, code: 'invalid_input' };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('create_booking', {
    p_trip_id: input.tripId,
    p_name: input.name,
    p_place: input.place,
    p_age: input.age,
    p_gender: input.gender,
    p_phone: input.phone,
    p_members: input.members,
  });

  if (error || !data) return { ok: false, code: 'invalid_input' };
  if (!data.ok) return { ok: false, code: data.code, seatsLeft: data.seats_left };

  redirect(`/booking/${data.reference}`);
}