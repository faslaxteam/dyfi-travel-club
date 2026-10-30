import Stars from '@/components/public/Stars';
import { createClient } from '@/lib/supabase/server';
import { setReviewVisible } from './actions';

export const dynamic = 'force-dynamic';

type Row = {
  id: string;
  reviewer_name: string;
  rating: number;
  comment: string | null;
  is_visible: boolean;
  created_at: string;
  trips: { title: string } | null;
};

export default async function ReviewsAdminPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('trip_reviews')
    .select('id,reviewer_name,rating,comment,is_visible,created_at,trips(title)')
    .order('created_at', { ascending: false });
  const rows = (data ?? []) as unknown as Row[];

  return (
    <div className="space-y-4">
      <h1 className="text-xl">Reviews</h1>
      <p className="text-sm text-slate-500">
        Members review from their booking confirmation page after the trip is completed. Hidden reviews
        disappear from the public site but are kept here.
      </p>

      {rows.length === 0 && <p className="card text-slate-600">No reviews yet.</p>}

      {rows.map((r) => (
        <article key={r.id} className={`card space-y-1 ${r.is_visible ? '' : 'opacity-60'}`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="font-semibold text-deep">{r.reviewer_name}</div>
              <div className="text-sm text-slate-500">
                {r.trips?.title} · {new Date(r.created_at).toLocaleDateString('en-IN')}
              </div>
            </div>
            <Stars value={r.rating} size="sm" />
          </div>
          {r.comment && <p className="whitespace-pre-line">{r.comment}</p>}
          <form action={setReviewVisible.bind(null, r.id, !r.is_visible)}>
            <button className={`rounded-lg px-3 py-2 text-sm font-semibold ${
              r.is_visible ? 'bg-red-100 text-red-700' : 'bg-emerald text-white'
            }`}>
              {r.is_visible ? 'Hide from public' : 'Show on public site'}
            </button>
          </form>
        </article>
      ))}
    </div>
  );
}