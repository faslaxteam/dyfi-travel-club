import { getPublishedTrips, getReviews } from '@/lib/trips';
import TripCard from '@/components/public/TripCard';
import ReviewList from '@/components/public/ReviewList';
import { MyBookingLink } from '@/components/public/BookingMemory';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [trips, reviews] = await Promise.all([getPublishedTrips(), getReviews(undefined, 6)]);

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <section className="rounded-card bg-gradient-to-br from-ocean to-teal p-6 text-center shadow-card">
        <h1 className="text-2xl font-bold text-white">Explore together, create memories.</h1>
      </section>

      <div className="mx-auto max-w-xl">
        <MyBookingLink />
      </div>

      <div id="trips" className="scroll-mt-28">
        {trips.length === 0 ? (
          <section className="card mx-auto max-w-xl text-center">
            <p className="text-lg text-deep">No upcoming trips at the moment. Please check back later!</p>
          </section>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {trips.map(({ trip, seatsLeft }) => (
              <TripCard key={trip.id} trip={trip} seatsLeft={seatsLeft} />
            ))}
          </div>
        )}
      </div>

      <div className="mx-auto max-w-xl">
        <ReviewList data={reviews} showTrip />
      </div>
    </main>
  );
}