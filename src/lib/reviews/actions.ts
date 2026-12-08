'use server';

import { createClient } from '@/lib/supabase/server';

export type ReviewResult = { ok: true } | { ok: false; code: string };

export async function submitReview(
  reference: string,
  rating: number,
  comment: string,
  photoUrls: string[] = [],
): Promise<ReviewResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc('submit_review', {
    p_ref: reference,
    p_rating: rating,
    p_comment: comment,
    p_photo_urls: photoUrls,
  });

  if (error) {
    // Fallback if database RPC still expects 3 arguments
    const fallback = await supabase.rpc('submit_review', {
      p_ref: reference,
      p_rating: rating,
      p_comment: comment,
    });
    if (fallback.error || !fallback.data) return { ok: false, code: 'invalid_input' };
    return fallback.data.ok ? { ok: true } : { ok: false, code: fallback.data.code };
  }

  if (!data) return { ok: false, code: 'invalid_input' };
  return data.ok ? { ok: true } : { ok: false, code: data.code };
}