import { seatState } from '@/lib/format';

export default function SeatBadge({ left }: { left: number }) {
  const state = seatState(left);
  const style = {
    available: 'bg-emerald/15 text-deep',
    few: 'bg-gold/30 text-deep',
    full: 'bg-red-100 text-red-700',
  }[state];
  const label = {
    available: `Seats Available (${left})`,
    few: `Few Seats Left (${left})`,
    full: 'Sold Out',
  }[state];

  return (
    <span className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${style}`}>
      {label}
    </span>
  );
}