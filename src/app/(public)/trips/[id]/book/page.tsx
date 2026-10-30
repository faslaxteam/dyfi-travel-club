import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicConfig, getTripDetail } from '@/lib/trips';
import BookingForm from './BookingForm';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function BookPage({ params }: Props) {
  const { id } = await params;
  const [data, config] = await Promise.all([getTripDetail(id), getPublicConfig()]);
  if (!data) notFound();
  const { trip, seatsLeft } = data;

  return (
    <main className="mx-auto max-w-xl space-y-4 px-4 pb-32 pt-4">
      <Link href={`/trips/${trip.id}`} className="text-sm text-ocean underline">← Back to {trip.title}</Link>
      <h1 className="text-xl font-bold">Book Your Seats</h1>

      {seatsLeft <= 0 ? (
        <p className="card text-center font-semibold text-red-700">Sorry, this trip is fully booked (Sold Out).</p>
      ) : (
        <BookingForm
          tripId={trip.id}
          price={trip.price_per_seat}
          seatsLeft={seatsLeft}
          limits={config.limits}
          supportNumber={config.whatsapp}
        />
      )}
    </main>
  );
}