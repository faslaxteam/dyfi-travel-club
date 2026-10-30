'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { formatINR } from '@/lib/format';
import type { AdminBooking } from '@/types';
import { cancelBooking, markPaid, reinstateBooking, undoPaid, type Res } from './actions';

type Filter = 'active' | 'paid' | 'pending' | 'cancelled' | 'all';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Paid' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'all', label: 'All' },
];

function matches(b: AdminBooking, f: Filter) {
  if (f === 'all') return true;
  if (f === 'active') return b.status !== 'cancelled';
  if (f === 'pending') return b.status === 'confirmed';
  return b.status === f;
}

export default function BookingsManager({ tripId, bookings }: { tripId: string; bookings: AdminBooking[] }) {
  const [filter, setFilter] = useState<Filter>('active');
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return bookings.filter(
      (b) =>
        matches(b, filter) &&
        (!needle ||
          [b.booker_name, b.place, b.phone, b.reference].some((v) => v.toLowerCase().includes(needle)) ||
          b.participants.some((p) => p.name.toLowerCase().includes(needle))),
    );
  }, [bookings, filter, q]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`min-h-[40px] rounded-full px-4 text-sm font-semibold ${
              filter === f.key ? 'bg-ocean text-white' : 'bg-white text-deep shadow-card'
            }`}>
            {f.label}
          </button>
        ))}
      </div>
      <input className="input" placeholder="Search name, place, phone or reference"
        value={q} onChange={(e) => setQ(e.target.value)} />

      {rows.length === 0 && <p className="card text-slate-600">No bookings found.</p>}
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((b) => <BookingCard key={b.id} tripId={tripId} b={b} />)}
      </div>
    </section>
  );
}

function BookingCard({ tripId, b }: { tripId: string; b: AdminBooking }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [panel, setPanel] = useState<null | 'pay' | 'cancel'>(null);
  const [error, setError] = useState<string | null>(null);
  const [amount, setAmount] = useState(String(b.amount_due));
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [receipt, setReceipt] = useState('');

  function run(fn: () => Promise<Res>) {
    setError(null);
    start(async () => {
      const res = await fn();
      if (!res.ok) { setError(res.error); return; }
      setPanel(null);
      router.refresh();
    });
  }

  const wa = `https://wa.me/91${b.phone}`;
  const family = b.participants.filter((p) => !p.is_main).sort((x, y) => x.sort_order - y.sort_order);

  const chip =
    b.status === 'paid' ? { t: 'Paid', c: 'bg-emerald/15 text-deep' }
    : b.status === 'cancelled'
      ? { t: b.cancel_reason === 'unpaid' ? 'Cancelled - Unpaid' : 'Cancelled - Member', c: 'bg-slate-200 text-slate-600' }
      : { t: 'Pending payment', c: 'bg-gold/30 text-deep' };

  return (
    <article className={`card space-y-2 ${b.status === 'cancelled' ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-semibold text-deep">{b.booker_name} ({b.age})</div>
          <div className="text-sm text-slate-600">{b.place} · {b.phone}</div>
        </div>
        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${chip.c}`}>{chip.t}</span>
      </div>

      <div className="text-sm text-slate-600">
        {b.reference} · {b.headcount} travellers · {b.seats_used} seats
        {b.infant_count > 0 && ` · ${b.infant_count} on lap`} · {formatINR(b.amount_due)}
        {b.source === 'secretary' && ' · Added by Secretary'}
      </div>
      {family.length > 0 && (
        <div className="text-sm text-slate-500">
          {family.map((p) => `${p.name} (${p.age})`).join(', ')}
        </div>
      )}
      {b.status === 'paid' && (
        <div className="text-sm text-slate-500">
          Paid {formatINR(b.paid_amount ?? b.amount_due)} on {b.paid_date}
          {b.receipt_number && ` · Receipt ${b.receipt_number}`}
        </div>
      )}

      <div className="flex flex-wrap gap-2 pt-1 text-sm">
        <a href={`tel:+91${b.phone}`} className="rounded-lg bg-mist px-3 py-2 font-semibold text-ocean">Call</a>
        <a href={wa} target="_blank" rel="noopener noreferrer"
          className="rounded-lg bg-whatsapp px-3 py-2 font-semibold text-white">WhatsApp</a>

        {b.status === 'confirmed' && (
          <button onClick={() => setPanel(panel === 'pay' ? null : 'pay')}
            className="rounded-lg bg-emerald px-3 py-2 font-semibold text-white">Mark Paid</button>
        )}
        {b.status === 'paid' && (
          <button disabled={pending} onClick={() => run(() => undoPaid(tripId, b.id))}
            className="rounded-lg bg-slate-200 px-3 py-2 font-semibold text-deep">Undo paid</button>
        )}
        {b.status !== 'cancelled' && (
          <button onClick={() => setPanel(panel === 'cancel' ? null : 'cancel')}
            className="rounded-lg bg-red-100 px-3 py-2 font-semibold text-red-700">Cancel</button>
        )}
        {b.status === 'cancelled' && (
          <button disabled={pending} onClick={() => run(() => reinstateBooking(tripId, b.id))}
            className="rounded-lg bg-ocean px-3 py-2 font-semibold text-white">Reinstate</button>
        )}
      </div>

      {panel === 'pay' && (
        <div className="space-y-2 rounded-xl bg-mist p-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Amount received</label>
              <input className="input" inputMode="numeric" value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} />
            </div>
            <div>
              <label className="label">Date</label>
              <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Receipt number (optional)</label>
            <input className="input" value={receipt} onChange={(e) => setReceipt(e.target.value)} />
          </div>
          <button disabled={pending} className="btn-secondary w-full"
            onClick={() => run(() => markPaid(tripId, b.id, Number(amount), date, receipt))}>
            {pending ? 'Saving...' : 'Confirm payment'}
          </button>
        </div>
      )}

      {panel === 'cancel' && (
        <div className="space-y-2 rounded-xl bg-red-50 p-3">
          <p className="text-sm text-red-700">Cancelling frees the seats immediately. Reason:</p>
          <div className="flex gap-2">
            <button disabled={pending} className="min-h-[44px] flex-1 rounded-xl bg-red-600 font-semibold text-white"
              onClick={() => run(() => cancelBooking(tripId, b.id, 'unpaid'))}>Unpaid</button>
            <button disabled={pending} className="min-h-[44px] flex-1 rounded-xl bg-slate-700 font-semibold text-white"
              onClick={() => run(() => cancelBooking(tripId, b.id, 'member_cancelled'))}>Member cancelled</button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </article>
  );
}