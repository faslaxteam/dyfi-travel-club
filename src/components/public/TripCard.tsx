import Link from 'next/link';
import { formatDateRange, formatINR, photoUrl } from '@/lib/format';
import type { Trip } from '@/types';
import SeatBadge from './SeatBadge';

type Props = {
  trip: Trip;
  seatsLeft: number;
  completed?: boolean;
};

export default function TripCard({ trip, seatsLeft, completed = false }: Props) {
  const cover = photoUrl(trip.cover_image_path);

  return (
    <Link
      href={`/trips/${trip.id}`}
      className={`card group relative block overflow-hidden !p-0 transition hover:shadow-md ${
        completed ? 'opacity-90' : ''
      }`}
    >
      <div className="relative h-48 w-full overflow-hidden">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={trip.title}
            loading="lazy"
            className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${
              completed ? 'grayscale-[35%]' : ''
            }`}
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-ocean to-teal" />
        )}

        {completed && (
          <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-slate-900/85 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
            <span>Trip Completed</span>
            <span className="text-gold">Share Review &amp; Photos</span>
          </div>
        )}
      </div>

      <div className="space-y-2 p-4">
        <h2 className="text-lg font-semibold text-deep">{trip.title}</h2>
        <p className="text-sm text-slate-600">
          {trip.destination} · {formatDateRange(trip.start_date, trip.end_date)}
        </p>
        <div className="flex items-center justify-between pt-1">
          <span className="font-semibold text-ocean">
            {formatINR(trip.price_per_seat)}{' '}
            <span className="text-sm font-normal text-slate-500">per seat</span>
          </span>
          {completed ? (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              Completed
            </span>
          ) : (
            <SeatBadge left={seatsLeft} />
          )}
        </div>
      </div>
    </Link>
  );
}