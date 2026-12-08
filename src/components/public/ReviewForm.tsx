'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { submitReview } from '@/lib/reviews/actions';
import { createClient } from '@/lib/supabase/client';

type Props = {
  reference?: string;
  tripId?: string;
};

export default function ReviewForm({ reference, tripId }: Props) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [submittedPublic, setSubmittedPublic] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  async function uploadPhotos(selectedFiles: File[]): Promise<string[]> {
    if (selectedFiles.length === 0) return [];
    if (!cloudName || !uploadPreset) {
      throw new Error('Photo upload is not configured.');
    }

    const urls: string[] = [];
    for (const file of selectedFiles.slice(0, 5)) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', uploadPreset);
      formData.append('folder', 'dyfi-travel-club/reviews');

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) throw new Error('Failed to upload one or more photos.');
      const data = await res.json();
      urls.push(data.secure_url as string);
    }
    return urls;
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError('Please select a star rating.');
      return;
    }
    if (!reference && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    setError(null);

    start(async () => {
      try {
        const photoUrls = await uploadPhotos(files);

        if (reference) {
          const res = await submitReview(reference, rating, comment, photoUrls);
          if (res.ok) {
            router.refresh();
            return;
          }
          setError(
            res.code === 'already_reviewed'
              ? 'You have already submitted a review for this booking.'
              : res.code === 'not_completed'
              ? 'Reviews can only be submitted after the trip is completed.'
              : 'Something went wrong. Please try again.'
          );
          return;
        }

        if (tripId) {
          const supabase = createClient();
          const { error: rpcError } = await supabase.rpc('submit_public_review', {
            p_trip_id: tripId,
            p_reviewer_name: name.trim(),
            p_rating: rating,
            p_comment: comment.trim(),
            p_photo_urls: photoUrls,
          });
          if (rpcError) throw rpcError;
          setSubmittedPublic(true);
          router.refresh();
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Network error. Please check your connection.');
      }
    });
  }

  if (submittedPublic) {
    return (
      <div className="rounded-xl bg-emerald-50 p-4 text-center text-emerald-700">
        <p className="font-semibold">Thank you for sharing your review and photos!</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <p className="text-sm text-slate-500">Tap a star to rate your trip experience.</p>

      <div className="flex justify-center gap-1" role="group" aria-label="Rate trip">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} / 5`}
            aria-pressed={rating === n}
            className={`h-12 w-12 text-4xl leading-none transition-colors ${
              n <= rating ? 'text-gold' : 'text-slate-300'
            }`}
          >
            ★
          </button>
        ))}
      </div>

      {!reference && (
        <div>
          <label htmlFor="reviewer-name" className="label">
            Your Name
          </label>
          <input
            id="reviewer-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="input py-2"
          />
        </div>
      )}

      <div>
        <label htmlFor="comment" className="label">
          Your Experience / Comments
        </label>
        <textarea
          id="comment"
          rows={4}
          maxLength={1000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your thoughts and memories about the trip..."
          className="input py-2"
        />
      </div>

      <div>
        <label htmlFor="review-photos" className="label">
          Upload Trip Photos (Optional, up to 5)
        </label>
        <input
          id="review-photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
          className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-mist file:px-3 file:py-2 file:text-sm file:font-semibold file:text-ocean hover:file:bg-slate-200"
        />
        {files.length > 0 && (
          <p className="mt-1 text-xs text-slate-500">{files.length} photo(s) selected</p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'Uploading & Submitting...' : 'Submit Review'}
      </button>
    </form>
  );
}