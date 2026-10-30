import { createClient } from '@/lib/supabase/server';
import { UUID_RE } from '@/lib/format';
import { DEFAULT_LIMITS, type Limits } from '@/lib/rules';
import type { ReviewsData, Trip } from '@/types';

const TRIP_COLS =
  'id,title,destination,start_date,end_date,itinerary,inclusions,exclusions,boarding_point,boarding_time,rules,price_per_seat,capacity,cover_image_path,status';

export async function getPublishedTrips() {
  const supabase = await createClient();
  const { data: trips } = await supabase
    .from('trips')
    .select(TRIP_COLS)
    .eq('status', 'published')
    .order('start_date', { ascending: true, nullsFirst: false });

  const { data: seats } = await supabase.from('trip_seat_summary').select('trip_id, seats_left');
  const left = new Map<string, number>((seats ?? []).map((s) => [s.trip_id, s.seats_left]));

  return ((trips ?? []) as Trip[]).map((trip) => ({
    trip,
    seatsLeft: left.get(trip.id) ?? trip.capacity,
  }));
}

export async function getTripDetail(id: string) {
  if (!UUID_RE.test(id)) return null;
  const supabase = await createClient();

  const { data: trip } = await supabase
    .from('trips')
    .select(TRIP_COLS)
    .eq('id', id)
    .eq('status', 'published')
    .maybeSingle();
  if (!trip) return null;

  const [{ data: photos }, { data: seat }] = await Promise.all([
    supabase.from('trip_photos').select('storage_path').eq('trip_id', id).order('sort_order'),
    supabase.from('trip_seat_summary').select('seats_left').eq('trip_id', id).maybeSingle(),
  ]);

  return {
    trip: trip as Trip,
    photos: (photos ?? []).map((p) => p.storage_path as string),
    seatsLeft: (seat?.seats_left ?? trip.capacity) as number,
  };
}

export async function getPublicConfig(): Promise<{
  limits: Limits;
  whatsapp: string | null;
  contactDetails: string | null;
}> {
  const supabase = await createClient();
  const { data } = await supabase.rpc('get_public_settings');
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return { limits: DEFAULT_LIMITS, whatsapp: null, contactDetails: null };
  return {
    whatsapp: row.whatsapp_number ?? null,
    contactDetails: row.contact_details ?? null,
    limits: {
      infantMaxAge: row.infant_max_age,
      upperAgeLimit: row.upper_age_limit,
      maxInfantsPerAdult: row.max_infants_per_adult,
    },
  };
}

// tripId undefined = latest reviews across all trips
export async function getReviews(tripId?: string, limit = 6): Promise<ReviewsData | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_reviews', {
    p_trip_id: tripId ?? null,
    p_limit: limit,
  });
  return error ? null : (data as ReviewsData);
}