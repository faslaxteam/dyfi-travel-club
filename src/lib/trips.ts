import { createClient } from '@/lib/supabase/server';
import { UUID_RE } from '@/lib/format';
import { DEFAULT_LIMITS, type Limits } from '@/lib/rules';
import type { ReviewsData, Trip } from '@/types';

const TRIP_COLS =
  'id,title,destination,start_date,end_date,itinerary,inclusions,exclusions,boarding_point,boarding_time,rules,price_per_seat,capacity,cover_image_path,status,created_at';

export function isTripCompleted(trip: Pick<Trip, 'start_date' | 'end_date'>): boolean {
  const refDateStr = trip.end_date || trip.start_date;
  if (!refDateStr) return false;
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  return refDateStr < todayIST;
}

export async function getPublishedTrips() {
  const supabase = await createClient();
  const { data: trips } = await supabase
    .from('trips')
    .select(TRIP_COLS)
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  const list = (trips ?? []) as (Trip & { created_at?: string })[];
  const tripIds = list.map((t) => t.id);

  const [{ data: seats }, { data: photos }] = await Promise.all([
    supabase.from('trip_seat_summary').select('trip_id, seats_left'),
    tripIds.length > 0
      ? supabase
          .from('trip_photos')
          .select('trip_id, storage_path, sort_order')
          .in('trip_id', tripIds)
          .order('sort_order', { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  const left = new Map<string, number>((seats ?? []).map((s) => [s.trip_id, s.seats_left]));
  const firstPhoto = new Map<string, string>();
  for (const p of photos ?? []) {
    if (!firstPhoto.has(p.trip_id) && p.storage_path) {
      firstPhoto.set(p.trip_id, p.storage_path);
    }
  }

  const enriched = list.map((trip) => {
    const resolvedCover = trip.cover_image_path || firstPhoto.get(trip.id) || null;
    return {
      trip: { ...trip, cover_image_path: resolvedCover },
      seatsLeft: left.get(trip.id) ?? trip.capacity,
      completed: isTripCompleted(trip),
    };
  });

  // Keep active/upcoming trips first (latest added on top), followed by completed trips
  const active = enriched.filter((item) => !item.completed);
  const completed = enriched.filter((item) => item.completed);

  return [...active, ...completed];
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

  const photoPaths = (photos ?? []).map((p) => p.storage_path as string);
  const resolvedCover = trip.cover_image_path || photoPaths[0] || null;

  return {
    trip: { ...(trip as Trip), cover_image_path: resolvedCover },
    photos: photoPaths,
    seatsLeft: (seat?.seats_left ?? trip.capacity) as number,
    completed: isTripCompleted(trip as Trip),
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

export async function getReviews(tripId?: string, limit = 6): Promise<ReviewsData | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_reviews', {
    p_trip_id: tripId ?? null,
    p_limit: limit,
  });
  return error ? null : (data as ReviewsData);
}