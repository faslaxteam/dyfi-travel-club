'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { submitReview } from '@/lib/reviews/actions';

export default function ReviewForm({ reference }: { reference: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) { setError('Please select a star rating.'); return; }
    setError(null);

    start(async () => {
      try {
        const res = await submitReview(reference, rating, comment);
        if (res.ok) { router.refresh(); return; }
        setError(
          res.code === 'already_reviewed' ? 'You have already submitted a review for this booking.'
          : res.code === 'not_completed' ? 'Reviews can only be submitted after the trip is completed.'
          : 'Something went wrong. Please try again.',
        );
      } catch {
        setError('Network error. Please check your connection.');
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-slate-500">Tap a star to rate your trip experience.</p>

      <div className="flex justify-center gap-1" role="group" aria-label="Rate trip">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)}
            aria-label={`${n} / 5`} aria-pressed={rating === n}
            className={`h-12 w-12 text-4xl leading-none transition-colors ${n <= rating ? 'text-gold' : 'text-slate-300'}`}>
            ★
          </button>
        ))}
      </div>

      <div>
        <label htmlFor="comment" className="label">Your Comments (Optional)</label>
        <textarea id="comment" rows={4} maxLength={1000} value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts about the trip..." className="input py-2" />
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}