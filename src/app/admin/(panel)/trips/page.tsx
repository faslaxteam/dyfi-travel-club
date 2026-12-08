import Link from 'next/link';
import { formatDateRange, formatINR } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import DeleteTripButton from './DeleteTripButton';

export const dynamic = 'force-dynamic';

const chip: Record<string, string> = {
  draft: 'bg-slate-200 text-slate-700',
  published: 'bg-emerald/15 text-deep',
  closed: 'bg-gold/30 text-deep',
  archived: 'bg-slate-200 text-slate-500',
};

export default async function TripsPage() {
  const supabase = await createClient();
  const { data: trips } = await supabase
    .from('trips')
    .select('id,title,destination,start_date,end_date,price_per_seat,capacity,status')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl">Trips</h1>
        <Link href="/admin/trips/new" className="btn-primary">New trip</Link>
      </div>

      {(trips ?? []).length === 0 && <p className="card text-slate-600">No trips yet.</p>}

      {(trips ?? []).map((t) => (
        <div key={t.id} className="card flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-semibold text-deep">{t.title}</div>
            <div className="text-sm text-slate-600">
              {t.destination} · {formatDateRange(t.start_date, t.end_date)} · {formatINR(t.price_per_seat)} · {t.capacity} seats
            </div>
            <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${chip[t.status]}`}>
              {t.status}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/admin/trips/${t.id}`} className="btn-secondary !min-h-[40px] !px-4">
              Bookings
            </Link>
            <Link
              href={`/admin/trips/${t.id}/report`}
              className="inline-flex min-h-[40px] items-center rounded-xl bg-mist px-4 text-sm font-semibold text-deep hover:bg-slate-200"
            >
              Passenger PDF
            </Link>
            <Link
              href={`/admin/trips/${t.id}/edit`}
              className="inline-flex min-h-[40px] items-center rounded-xl border border-ocean px-4 text-sm font-semibold text-ocean"
            >
              Edit
            </Link>
            <DeleteTripButton tripId={t.id} tripTitle={t.title} />
          </div>
        </div>
      ))}
    </div>
  );
}