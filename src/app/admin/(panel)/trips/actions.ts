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
  const uploadedUrlsRaw = String(f.get('uploaded_urls') ?? '[]');

  let uploadedUrls: string[] = [];
  try {
    uploadedUrls = JSON.parse(uploadedUrlsRaw);
  } catch {
    uploadedUrls = [];
  }

  if (!title || !destination) return { error: 'Title and destination are required.' };
  if (!(price >= 0)) return { error: 'Enter a valid price per seat.' };
  if (!Number.isInteger(capacity) || capacity < 1) return { error: 'Capacity must be a whole number of 1 or more.' };
  if (!['draft', 'published', 'closed', 'archived'].includes(status)) return { error: 'Invalid status.' };
  if (start && end && end < start) return { error: 'End date cannot be before the start date.' };
  if (link && !/^https:\/\//.test(link)) return { error: 'The group link must start with https://' };

  const row: Record<string, unknown> = {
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

  if (uploadedUrls.length > 0) {
    row.cover_image_path = uploadedUrls[0];
  }

  const supabase = await createClient();

  if (!id) {
    const { data, error } = await supabase.from('trips').insert(row).select('id').single();
    if (error || !data) return { error: 'Could not create the trip.' };

    if (uploadedUrls.length > 0) {
      const photoRows = uploadedUrls.map((url, index) => ({
        trip_id: data.id,
        storage_path: url,
        sort_order: index,
      }));
      await supabase.from('trip_photos').insert(photoRows);
    }

    revalidatePath('/admin/trips');
    redirect('/admin/trips');
  }

  const { data: used } = await supabase
    .from('bookings').select('seats_used').eq('trip_id', id).neq('status', 'cancelled');
  const booked = (used ?? []).reduce((a, b) => a + b.seats_used, 0);
  if (capacity < booked) return { error: `Capacity cannot be below the ${booked} seats already booked.` };

  const { error } = await supabase.from('trips').update(row).eq('id', id);
  if (error) return { error: 'Could not save the trip.' };

  if (uploadedUrls.length > 0) {
    const { data: existingPhotos } = await supabase
      .from('trip_photos')
      .select('sort_order')
      .eq('trip_id', id)
      .order('sort_order', { ascending: false })
      .limit(1);

    const startOrder = (existingPhotos?.[0]?.sort_order ?? -1) + 1;
    const photoRows = uploadedUrls.map((url, index) => ({
      trip_id: id,
      storage_path: url,
      sort_order: startOrder + index,
    }));
    await supabase.from('trip_photos').insert(photoRows);
  }

  revalidatePath('/admin/trips');
  revalidatePath(`/admin/trips/${id}`);
  return { saved: true };
}

export async function deleteTripWithBookings(tripId: string): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();

  // 1. Fetch all booking IDs for this trip to clean up participants safely
  const { data: bookings, error: fetchError } = await supabase
    .from('bookings')
    .select('id')
    .eq('trip_id', tripId);

  if (fetchError) {
    return { ok: false, error: 'Failed to fetch associated bookings.' };
  }

  const bookingIds = (bookings ?? []).map((b) => b.id);

  // 2. Delete participants linked to those bookings
  if (bookingIds.length > 0) {
    const { error: partError } = await supabase
      .from('participants')
      .delete()
      .in('booking_id', bookingIds);

    if (partError) {
      return { ok: false, error: 'Failed to delete booking participants.' };
    }

    // 3. Delete all bookings in a single batch query
    const { error: bookError } = await supabase
      .from('bookings')
      .delete()
      .eq('trip_id', tripId);

    if (bookError) {
      return { ok: false, error: 'Failed to delete associated bookings.' };
    }
  }

  // 4. Delete associated trip photos
  await supabase.from('trip_photos').delete().eq('trip_id', tripId);

  // 5. Delete the trip itself
  const { error: tripError } = await supabase
    .from('trips')
    .delete()
    .eq('id', tripId);

  if (tripError) {
    return { ok: false, error: 'Failed to delete the trip.' };
  }

  revalidatePath('/admin/trips');
  revalidatePath('/admin/dashboard');
  return { ok: true };
}

export async function deleteTripPhoto(photoId: string, tripId: string): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const { error } = await supabase.from('trip_photos').delete().eq('id', photoId);
  if (error) return { ok: false };
  revalidatePath(`/admin/trips/${tripId}/edit`);
  return { ok: true };
}