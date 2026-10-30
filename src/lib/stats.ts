type Row = {
  status: 'confirmed' | 'paid' | 'cancelled';
  seats_used: number;
  infant_count: number;
  headcount: number;
  amount_due: number;
  paid_amount: number | null;
};

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function computeStats(capacity: number, rows: Row[]) {
  const active = rows.filter((r) => r.status !== 'cancelled');
  const paid = active.filter((r) => r.status === 'paid');
  const pending = active.filter((r) => r.status === 'confirmed');
  const seatsUsed = sum(active.map((r) => r.seats_used));
  return {
    capacity,
    seatsUsed,
    seatsLeft: capacity - seatsUsed,
    headcount: sum(active.map((r) => r.headcount)),
    infants: sum(active.map((r) => r.infant_count)),
    paidCount: paid.length,
    unpaidCount: pending.length,
    collected: sum(paid.map((r) => r.paid_amount ?? r.amount_due)),
    pendingAmount: sum(pending.map((r) => r.amount_due)),
  };
}

export type Stats = ReturnType<typeof computeStats>;