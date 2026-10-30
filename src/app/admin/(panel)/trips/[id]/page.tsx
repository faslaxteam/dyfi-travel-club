import Link from 'next/link';
import { notFound } from 'next/navigation';
import StatBand from '@/components/admin/StatBand';
import { formatDateRange, formatINR, UUID_RE } from '@/lib/format';
import { computeStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';
import type { AdminBooking } from '@/types';
import AddBookingForm from './AddBookingForm';
import BookingsManager from './BookingsManager';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function TripBookingsPage({ params }: Props) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const { data: trip } = await supabase
    .from('trips')
    .select('id,title,destination,start_date,end_date,price_per_seat,capacity,status')
    .eq('id', id).maybeSingle();
  if (!trip) notFound();

  const { data } = await supabase
    .from('bookings')
    .select('*, participants(name,age,needs_seat,is_main,sort_order)')
    .eq('trip_id', id)
    .order('created_at', { ascending: false });
  const bookings = (data ?? []) as AdminBooking[];
  const stats = computeStats(trip.capacity, bookings);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-xl">{trip.title}</h1>
          <p className="text-sm text-slate-600">
            {trip.destination} · {formatDateRange(trip.start_date, trip.end_date)} · {formatINR(trip.price_per_seat)} / seat · {trip.status}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href={`/admin/trips/${id}/edit`} className="text-ocean underline">Edit trip</Link>
          <Link href={`/admin/trips/${id}/report`} className="text-ocean underline">PDF / Print</Link>
        </div>
      </div>

      <StatBand s={stats} />
      <AddBookingForm tripId={id} />
      <BookingsManager tripId={id} bookings={bookings} />
    </div>
  );
}