import Link from 'next/link';
import { formatDateRange, formatINR, photoUrl } from '@/lib/format';
import type { Trip } from '@/types';
import SeatBadge from './SeatBadge';

export default function TripCard({ trip, seatsLeft }: { trip: Trip; seatsLeft: number }) {
  const cover = photoUrl(trip.cover_image_path);

  return (
    <Link href={`/trips/${trip.id}`} className="card block overflow-hidden !p-0">
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cover} alt="" loading="lazy" className="h-48 w-full object-cover" />
      ) : (
        <div className="h-48 w-full bg-gradient-to-br from-ocean to-teal" />
      )}
      <div className="space-y-2 p-4">
        <h2 className="text-lg">{trip.title}</h2>
        <p className="text-sm text-slate-600">
          {trip.destination} · {formatDateRange(trip.start_date, trip.end_date)}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-ocean">
            {formatINR(trip.price_per_seat)}{' '}
            <span className="text-sm font-normal text-slate-500">per seat</span>
          </span>
          <SeatBadge left={seatsLeft} />
        </div>
      </div>
    </Link>
  );
}