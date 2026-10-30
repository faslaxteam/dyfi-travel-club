import { notFound } from 'next/navigation';
import StatBand from '@/components/admin/StatBand';
import { formatDateRange, formatINR, UUID_RE } from '@/lib/format';
import { computeStats } from '@/lib/stats';
import { createClient } from '@/lib/supabase/server';
import type { AdminBooking } from '@/types';
import PrintControls from './PrintControls';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ show?: string; orient?: string }>;
};

const ink = { WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' } as React.CSSProperties;

export default async function ReportPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!UUID_RE.test(id)) notFound();

  const show = ['active', 'paid', 'pending', 'all'].includes(sp.show ?? '') ? sp.show! : 'active';
  const orient = sp.orient === 'landscape' ? 'landscape' : 'portrait';

  const supabase = await createClient();
  const { data: trip } = await supabase.from('trips').select('*').eq('id', id).maybeSingle();
  if (!trip) notFound();

  const { data: settings } = await supabase.from('settings').select('contact_details').eq('id', 1).maybeSingle();
  const { data } = await supabase
    .from('bookings')
    .select('*, participants(name,age,needs_seat,is_main,sort_order)')
    .eq('trip_id', id)
    .order('created_at', { ascending: true });
  const all = (data ?? []) as AdminBooking[];

  const stats = computeStats(trip.capacity, all);
  const bookings = all.filter((b) =>
    show === 'all' ? true
    : show === 'paid' ? b.status === 'paid'
    : show === 'pending' ? b.status === 'confirmed'
    : b.status !== 'cancelled',
  );

  let serial = 0;
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="space-y-4">
      <style>{`@page { size: A4 ${orient}; margin: 12mm; }
        thead { display: table-header-group; }
        tr { break-inside: avoid; }
        @media print { .no-print { display: none !important; } }`}</style>

      <div className="no-print">
        <PrintControls tripId={id} show={show} orient={orient} />
      </div>

      <header className="flex items-center justify-between rounded-xl bg-ocean p-4 text-white" style={ink}>
        <div>
          <div className="text-sm opacity-90">Mekhala Committee · DYFI Travel Club</div>
          <div className="text-xl font-bold">{trip.title}</div>
          <div className="text-sm">{trip.destination} · {formatDateRange(trip.start_date, trip.end_date)}</div>
        </div>
        <div className="text-right text-sm">Generated {today}</div>
      </header>

      <StatBand s={stats} />

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-ocean text-left text-white" style={ink}>
            {['#', 'Name', 'Age', 'Gender', 'Place', 'Phone', 'Seat/Lap', 'Payment'].map((h) => (
              <th key={h} className="px-2 py-2">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bookings.map((b, bi) =>
            [...b.participants].sort((x, y) => x.sort_order - y.sort_order).map((p) => {
              serial++;
              const payment =
                !p.is_main ? ''
                : b.status === 'paid' ? 'Paid'
                : b.status === 'cancelled' ? 'Cancelled'
                : `Pending ${formatINR(b.amount_due)}`;
              return (
                <tr key={`${b.id}-${p.sort_order}`}
                  className={`border-b border-slate-200 ${bi % 2 ? 'bg-mist' : ''} ${p.is_main ? '' : 'text-slate-600'}`}
                  style={ink}>
                  <td className="px-2 py-1">{serial}</td>
                  <td className={`px-2 py-1 ${p.is_main ? 'font-semibold' : 'pl-5'}`}>{p.name}</td>
                  <td className="px-2 py-1">{p.age}</td>
                  <td className="px-2 py-1 capitalize">{p.is_main ? b.gender : ''}</td>
                  <td className="px-2 py-1">{p.is_main ? b.place : ''}</td>
                  <td className="px-2 py-1">{p.is_main ? b.phone : ''}</td>
                  <td className="px-2 py-1">{p.needs_seat ? 'Seat' : 'Lap'}</td>
                  <td className="px-2 py-1">{payment}</td>
                </tr>
              );
            }),
          )}
        </tbody>
      </table>

      {bookings.length === 0 && <p className="text-slate-600">No bookings match this filter.</p>}

      <footer className="border-t border-slate-300 pt-2 text-xs text-slate-500">
        {settings?.contact_details ?? 'Mekhala Committee'}
      </footer>
    </div>
  );
}