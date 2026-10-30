import Link from 'next/link';
import StatBand from '@/components/admin/StatBand';
import { computeStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createClient();

  // Active trip: earliest published trip, otherwise the most recent one
  let { data: trip } = await supabase
    .from('trips').select('id,title,destination,capacity')
    .eq('status', 'published').order('start_date', { ascending: true }).limit(1).maybeSingle();
  if (!trip) {
    ({ data: trip } = await supabase
      .from('trips').select('id,title,destination,capacity')
      .order('created_at', { ascending: false }).limit(1).maybeSingle());
  }

  if (!trip) {
    return (
      <section className="card">
        <h1 className="text-xl">Overview</h1>
        <p className="mt-2 text-slate-600">No trips yet.</p>
        <Link href="/admin/trips/new" className="btn-primary mt-4">Create your first trip</Link>
      </section>
    );
  }

  const { data: bookings } = await supabase
    .from('bookings')
    .select('status,seats_used,infant_count,headcount,amount_due,paid_amount')
    .eq('trip_id', trip.id);
  const stats = computeStats(trip.capacity, bookings ?? []);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl">{trip.title}</h1>
        <p className="text-slate-600">{trip.destination}</p>
      </div>
      <StatBand s={stats} />
      <div className="flex gap-3">
        <Link href={`/admin/trips/${trip.id}`} className="btn-secondary">Bookings</Link>
        <Link href="/admin/trips" className="rounded-xl border border-ocean px-5 py-3 font-semibold text-ocean">
          All trips
        </Link>
      </div>
    </div>
  );
}