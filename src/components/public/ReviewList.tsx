import type { ReviewsData } from '@/types';
import Stars from './Stars';

type Props = { data: ReviewsData | null; showTrip?: boolean };

export default function ReviewList({ data, showTrip = false }: Props) {
  if (!data || data.count === 0) return null;

  return (
    <section className="card space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-deep">Reviews & Ratings</h2>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <Stars value={data.average ?? 0} />
          <span className="font-semibold text-deep">{data.average?.toFixed(1)} / 5</span>
          <span className="text-sm text-slate-500">
            Based on {data.count} {data.count === 1 ? 'review' : 'reviews'}
          </span>
        </div>
      </div>

      <ul className="divide-y divide-slate-100">
        {data.reviews.map((r, i) => (
          <li key={i} className="py-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-deep">{r.name}</span>
              <Stars value={r.rating} size="sm" />
            </div>
            {showTrip && <p className="text-xs text-slate-500">{r.trip_title}</p>}
            {r.comment && <p className="mt-1 text-sm text-slate-700 whitespace-pre-line">{r.comment}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}