import type { ReviewState } from '@/types';
import ReviewForm from './ReviewForm';
import Stars from './Stars';

export default function ReviewSection({
  state,
  reference,
}: {
  state: ReviewState | null;
  reference: string;
}) {
  if (!state || state.cancelled) return null;

  if (state.reviewed) {
    return (
      <section className="card text-center">
        <p className="font-semibold text-emerald-600">Thank you for reviewing your trip!</p>
        <div className="mt-2 flex justify-center">
          <Stars value={state.rating ?? 0} />
        </div>
        {state.comment && <p className="mt-2 whitespace-pre-line text-slate-600">{state.comment}</p>}
      </section>
    );
  }

  if (state.can_review) {
    return (
      <section className="card space-y-3">
        <h2 className="text-lg font-semibold text-deep">Rate Your Trip</h2>
        <ReviewForm reference={reference} />
      </section>
    );
  }

  return (
    <section className="card text-center text-sm text-slate-500">
      You can review this trip after it is completed.
    </section>
  );
}