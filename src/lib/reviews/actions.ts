'use server';

import { createClient } from '@/lib/supabase/server';

export type ReviewResult = { ok: true } | { ok: false; code: string };

export async function submitReview(
  reference: string,
  rating: number,
  comment: string,
): Promise<ReviewResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('submit_review', {
    p_ref: reference,
    p_rating: rating,
    p_comment: comment,
  });
  if (error || !data) return { ok: false, code: 'invalid_input' };
  return data.ok ? { ok: true } : { ok: false, code: data.code };
}