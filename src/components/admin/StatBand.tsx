import { formatINR } from '@/lib/format';
import type { Stats } from '@/lib/stats';

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-white p-3 shadow-card">
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-xl font-bold text-deep">{value}</div>
    </div>
  );
}

export default function StatBand({ s }: { s: Stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Card label="Seats filled" value={`${s.seatsUsed} / ${s.capacity}`} />
      <Card label="Seats left" value={s.seatsLeft} />
      <Card label="Headcount" value={`${s.headcount} (${s.infants} on lap)`} />
      <Card label="Paid / Unpaid" value={`${s.paidCount} / ${s.unpaidCount}`} />
      <Card label="Collected" value={formatINR(s.collected)} />
      <Card label="Pending" value={formatINR(s.pendingAmount)} />
    </div>
  );
}