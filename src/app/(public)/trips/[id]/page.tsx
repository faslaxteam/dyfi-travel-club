import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDateRange, formatINR, photoUrl, seatState } from '@/lib/format';
import { getReviews, getTripDetail } from '@/lib/trips';
import SeatBadge from '@/components/public/SeatBadge';
import ReviewList from '@/components/public/ReviewList';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const data = await getTripDetail(id);
  if (!data) return {};
  const { trip } = data;
  const title = `${trip.title} | DYFI Travel Club`;
  const description = `${trip.destination} · ${formatDateRange(trip.start_date, trip.end_date)} · ${formatINR(trip.price_per_seat)}`;
  const cover = photoUrl(trip.cover_image_path);
  return { title, description, openGraph: { title, description, images: cover ? [cover] : [] } };
}

function Section({ title, text }: { title: string; text: string | null }) {
  if (!text) return null;
  return (
    <section className="card">
      <h2 className="mb-2 text-lg">{title}</h2>
      <p className="whitespace-pre-line">{text}</p>
    </section>
  );
}

export default async function TripPage({ params }: Props) {
  const { id } = await params;
  const data = await getTripDetail(id);
  if (!data) notFound();
  const { trip, photos, seatsLeft } = data;
  const reviews = await getReviews(trip.id, 10);

  const cover = photoUrl(trip.cover_image_path);
  // Explicit type `any` added to fix implicit any warning
  const gallery = photos.map((p: any) => photoUrl(p)!).filter(Boolean);
  const full = seatState(seatsLeft) === 'full';
  const boarding = [trip.boarding_point, trip.boarding_time].filter(Boolean).join(' · ');

  return (
    <>
      <main className="mx-auto max-w-xl space-y-4 px-4 pb-6 pt-4">
        <Link href="/" className="text-sm text-ocean underline">← Back to trips</Link>

        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="h-56 w-full rounded-card object-cover shadow-card" />
        )}

        <div>
          <h1 className="text-2xl">{trip.title}</h1>
          <p className="mt-1 text-slate-600">
            {trip.destination} · {formatDateRange(trip.start_date, trip.end_date)}
          </p>
          <div className="mt-2"><SeatBadge left={seatsLeft} /></div>
        </div>

        {gallery.length > 0 && (
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1">
            {gallery.map((src: string) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" loading="lazy"
                className="h-40 w-64 flex-none snap-start rounded-xl object-cover" />
            ))}
          </div>
        )}

        <Section title="Itinerary" text={trip.itinerary} />
        <Section title="Inclusions" text={trip.inclusions} />
        <Section title="Exclusions" text={trip.exclusions} />
        <Section title="Boarding Point & Time" text={boarding || null} />
        <Section title="Rules & Guidelines" text={trip.rules} />
        <ReviewList data={reviews} />
      </main>

      {/* Fixed Book Now bar. The WhatsApp button sits above it (bottom-24). */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white p-3 shadow-card">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <div className="text-lg font-semibold text-deep">{formatINR(trip.price_per_seat)}</div>
            <div className="text-xs text-slate-500">Per seat</div>
          </div>
          {full ? (
            <span className="rounded-xl bg-red-100 px-5 py-3 font-semibold text-red-700">Sold Out</span>
          ) : (
            <Link href={`/trips/${trip.id}/book`} className="btn-primary">Book Now</Link>
          )}
        </div>
      </div>
    </>
  );
}