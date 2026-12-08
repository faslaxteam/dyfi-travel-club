import Link from 'next/link';
import { getPublishedTrips, getReviews } from '@/lib/trips';
import TripCard from '@/components/public/TripCard';
import ReviewList from '@/components/public/ReviewList';
import { MyBookingLink } from '@/components/public/BookingMemory';
import LaunchSplash from '@/components/public/LaunchSplash';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [allTrips, reviews] = await Promise.all([getPublishedTrips(), getReviews(undefined, 6)]);

  const upcomingTrips = allTrips.filter((t) => !t.completed);
  const completedTrips = allTrips.filter((t) => t.completed);

  const todayDisplay = new Date().toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <LaunchSplash />

      <main className="mx-auto w-full max-w-7xl space-y-12 px-4 py-6 sm:px-6 lg:px-8">
        {/* Live Date Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-medium text-slate-600 shadow-sm sm:text-sm">
          <span className="font-semibold text-ocean">DYFI Nayattupara Mekhala Committee</span>
          <span>{todayDisplay}</span>
        </div>

        {/* Hero Section */}
        <section className="rounded-card bg-gradient-to-br from-ocean to-teal px-6 py-12 text-center text-white shadow-card sm:px-12 sm:py-16">
          <p className="inline-block rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-white/95 sm:text-sm">
            Presented by DYFI Nayattupara Mekhala Committee
          </p>
          <h1 className="mx-auto mt-5 max-w-4xl text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            Explore Together, Discover Beyond: Welcome to DYFI Travel Club
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base lg:text-lg">
            Curated leisure journeys, unforgettable memories, and stress-free group adventures
            brought to you by the DYFI Nayattupara Mekhala Committee. Leave the daily routine behind
            and step into a world of seamless exploration under one roof.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/#trips"
              className="rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-ocean shadow-sm transition hover:bg-mist sm:text-base"
            >
              Explore Upcoming Trips
            </Link>
            <Link
              href="/contact"
              className="rounded-xl border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20 sm:text-base"
            >
              Contact Committee
            </Link>
          </div>
        </section>

        <div className="mx-auto max-w-xl">
          <MyBookingLink />
        </div>

        {/* Upcoming Trips Section */}
        <section id="trips" className="scroll-mt-28 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-ocean">Departures</p>
            <h2 className="text-2xl font-bold text-deep sm:text-3xl">Upcoming Trips</h2>
          </div>

          {upcomingTrips.length === 0 ? (
            <div className="card mx-auto max-w-xl text-center">
              <p className="text-lg text-deep">
                No upcoming trips at the moment. Please check back later!
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingTrips.map(({ trip, seatsLeft }) => (
                <TripCard key={trip.id} trip={trip} seatsLeft={seatsLeft} completed={false} />
              ))}
            </div>
          )}
        </section>

        {/* Completed Trips Section */}
        {completedTrips.length > 0 && (
          <section className="space-y-5 pt-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Past Journeys
              </p>
              <h2 className="text-2xl font-bold text-deep sm:text-3xl">
                Completed Trips &amp; Memories
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Traveled with us recently? Open a completed trip to share your review and upload
                photos.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {completedTrips.map(({ trip, seatsLeft }) => (
                <TripCard key={trip.id} trip={trip} seatsLeft={seatsLeft} completed />
              ))}
            </div>
          </section>
        )}

        {/* About Us Section */}
        <section className="card space-y-4 p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-ocean">
            About the Initiative
          </p>
          <h2 className="text-2xl font-bold text-deep sm:text-3xl">
            More Than Just a Journey — A Community on the Move
          </h2>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            <strong className="text-deep">DYFI Travel Club</strong>, an initiative proudly presented
            by the <strong className="text-deep">DYFI Nayattupara Mekhala Committee</strong>, is
            built on a simple belief: travel is the best way to unwind, connect, and experience the
            extraordinary beauty around us.
          </p>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Designed to bring friends, families, and travel enthusiasts from our community together,
            this platform transforms ordinary holidays into well-planned, safe, and budget-friendly
            leisure expeditions. Whether it is a misty hill station escape, a serene coastal
            retreat, or a vibrant cultural tour, every detail—from comfortable transportation to
            curated itineraries—is handled with care. All you need to do is pack your bags and enjoy
            the ride.
          </p>
        </section>

        {/* Why Travel With Us Section */}
        <section className="space-y-5">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-ocean">Why Choose Us</p>
            <h2 className="text-2xl font-bold text-deep sm:text-3xl">
              Crafted for Comfort, Built on Trust
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card space-y-2">
              <h3 className="text-lg font-semibold text-deep">Effortless Online Booking</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Browse upcoming destinations, inspect detailed day-by-day itineraries, check live seat
                availability, and reserve your spot in seconds through our official digital portal.
              </p>
            </div>
            <div className="card space-y-2">
              <h3 className="text-lg font-semibold text-deep">
                Accessible &amp; Transparent Pricing
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Experience thoughtfully curated tour packages designed to be budget-friendly for
                everyone—with crystal-clear pricing, complete inclusions, and zero hidden charges.
              </p>
            </div>
            <div className="card space-y-2">
              <h3 className="text-lg font-semibold text-deep">
                Safe &amp; Professionally Coordinated
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Every expedition is backed by dedicated coordinators from the DYFI Nayattupara
                Mekhala Committee, ensuring reliable transport, safety, punctuality, and peace of
                mind from start to finish.
              </p>
            </div>
            <div className="card space-y-2">
              <h3 className="text-lg font-semibold text-deep">Togetherness &amp; Shared Joy</h3>
              <p className="text-sm leading-relaxed text-slate-600">
                Travel alongside familiar faces, forge new friendships, and celebrate the spirit of
                camaraderie in a warm, inclusive, and energetic group atmosphere.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="card space-y-6 p-6 sm:p-10">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-ocean">How It Works</p>
            <h2 className="text-2xl font-bold text-deep sm:text-3xl">
              Your Next Adventure in Three Simple Steps
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl bg-mist/60 p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ocean text-sm font-bold text-white">
                1
              </span>
              <h3 className="mt-3 text-lg font-semibold text-deep">Discover Your Destination</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Explore our curated lineup of upcoming trips, dates, routes, and package highlights
                right here on the DYFI Travel Club portal.
              </p>
            </div>
            <div className="rounded-xl bg-mist/60 p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ocean text-sm font-bold text-white">
                2
              </span>
              <h3 className="mt-3 text-lg font-semibold text-deep">Reserve Your Seat Online</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Select your preferred trip and complete your booking effortlessly in just a few
                clicks.
              </p>
            </div>
            <div className="rounded-xl bg-mist/60 p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ocean text-sm font-bold text-white">
                3
              </span>
              <h3 className="mt-3 text-lg font-semibold text-deep">Pack &amp; Set Off Together</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Gather at the designated boarding point and embark on a hassle-free, unforgettable
                journey with the crew.
              </p>
            </div>
          </div>
        </section>

        {/* Reviews Section */}
        <div className="mx-auto max-w-3xl">
          <ReviewList data={reviews} showTrip />
        </div>

        {/* Closing Callout */}
        <section className="rounded-card bg-deep px-6 py-10 text-center text-white shadow-card sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to Pack Your Bags?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-white/85 sm:text-base">
            Life is meant for great company and unforgettable destinations. Check out our upcoming
            departures and be part of the next exciting journey with{' '}
            <strong>DYFI Travel Club</strong>, presented by the{' '}
            <strong>DYFI Nayattupara Mekhala Committee</strong>.
          </p>
          <div className="mt-6">
            <Link
              href="/#trips"
              className="inline-block rounded-xl bg-gold px-7 py-3.5 text-sm font-semibold text-deep transition hover:brightness-105 sm:text-base"
            >
              View All Tour Packages
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}