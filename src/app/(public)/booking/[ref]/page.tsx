import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDateRange, formatINR } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { BookingView } from '@/types';
import JoinGroupButton from '@/components/public/JoinGroupButton';
import { RememberBooking } from '@/components/public/BookingMemory';
import ReviewSection from '@/components/public/ReviewSection';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { robots: { index: false, follow: false } };

type Props = { params: Promise<{ ref: string }> };

export default async function BookingPage({ params }: Props) {
  const { ref } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc('get_booking_by_ref', { p_ref: ref });
  const booking = data as BookingView | null;
  if (!booking) notFound();

  const { data: reviewState } = await supabase.rpc('get_review_state', { p_ref: ref });

  const statusLabel =
    booking.status === 'paid' ? 'Paid'
    : booking.status === 'cancelled' ? 'Cancelled'
    : 'Pending';
  const statusStyle =
    booking.status === 'paid' ? 'bg-emerald/15 text-deep'
    : booking.status === 'cancelled' ? 'bg-slate-200 text-slate-600'
    : 'bg-gold/30 text-deep';
  const boarding = [booking.boarding_point, booking.boarding_time].filter(Boolean).join(' · ');

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <RememberBooking reference={booking.reference} />

      <div className="text-center">
        <h1 className="text-2xl text-emerald">Booking Confirmed</h1>
        <p className="mt-1 text-slate-600">Booking Reference</p>
        <p className="text-xl font-bold tracking-wider text-deep">{booking.reference}</p>
        <span className={`mt-2 inline-block rounded-full px-3 py-1 text-sm font-semibold ${statusStyle}`}>
          {statusLabel}
        </span>
      </div>

      <section className="card space-y-1">
        <h2 className="text-lg">{booking.trip_title}</h2>
        <p className="text-slate-600">
          {booking.destination} · {formatDateRange(booking.start_date, booking.end_date)}
        </p>
        {boarding && <p className="text-slate-600">Boarding: {boarding}</p>}
      </section>

      <section className="card">
        <h2 className="mb-2 text-lg">Travellers ({booking.headcount})</h2>
        <ul className="divide-y divide-slate-100">
          {booking.participants.map((p, i) => (
            <li key={i} className="flex justify-between py-2">
              <span>{p.name} ({p.age})</span>
              <span className="text-slate-500">{p.needs_seat ? 'Seat' : 'Lap'}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card text-center">
        <p className="text-slate-600">Amount Due</p>
        <p className="text-3xl font-bold text-deep">{formatINR(booking.amount_due)}</p>
        <p className="mt-2 text-sm text-slate-600">Please pay offline as per coordinator instructions.</p>
      </section>

      {booking.group_link && <JoinGroupButton href={booking.group_link} />}

      <ReviewSection state={reviewState} reference={booking.reference} />

      <Link href="/" className="block text-center text-sm text-ocean underline">Back to Trips</Link>
    </main>
  );
}