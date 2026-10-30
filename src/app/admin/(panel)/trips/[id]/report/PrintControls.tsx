'use client';

import Link from 'next/link';

const SHOW = [
  { key: 'active', label: 'All active' },
  { key: 'paid', label: 'Paid only' },
  { key: 'pending', label: 'Pending only' },
  { key: 'all', label: 'Include cancelled' },
];

export default function PrintControls({
  tripId, show, orient,
}: { tripId: string; show: string; orient: string }) {
  const base = `/admin/trips/${tripId}/report`;
  const pill = (on: boolean) =>
    `rounded-full px-3 py-2 text-sm font-semibold ${on ? 'bg-ocean text-white' : 'bg-white text-deep shadow-card'}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {SHOW.map((s) => (
          <Link key={s.key} href={`${base}?show=${s.key}&orient=${orient}`} className={pill(show === s.key)}>
            {s.label}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`${base}?show=${show}&orient=portrait`} className={pill(orient === 'portrait')}>Portrait</Link>
        <Link href={`${base}?show=${show}&orient=landscape`} className={pill(orient === 'landscape')}>Landscape</Link>
        <button onClick={() => window.print()} className="btn-primary">Print / Save as PDF</button>
      </div>
      <p className="text-xs text-slate-500">
        In the print dialog choose &quot;Save as PDF&quot; as the destination to download the file.
      </p>
    </div>
  );
}