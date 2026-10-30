import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Touches the database so an idle project is not paused
export async function GET() {
  const supabase = await createClient();
  const { error } = await supabase.rpc('is_setup_complete');
  return NextResponse.json(
    { ok: !error },
    { status: error ? 503 : 200, headers: { 'Cache-Control': 'no-store' } },
  );
}