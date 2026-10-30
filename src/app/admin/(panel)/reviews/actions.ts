'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function setReviewVisible(id: string, visible: boolean): Promise<void> {
  const supabase = await createClient();
  await supabase.from('trip_reviews').update({ is_visible: visible }).eq('id', id);
  revalidatePath('/admin/reviews');
}