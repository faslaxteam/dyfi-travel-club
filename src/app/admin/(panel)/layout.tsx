import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { signOut } from '../actions';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (!isAdmin) redirect('/admin');

  return (
    <>
      <header className="bg-ocean text-white print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <span className="font-semibold">DYFI Travel Club</span>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/admin/dashboard">Overview</Link>
            <Link href="/admin/trips">Trips</Link>
            <Link href="/admin/reviews">Reviews</Link>
            <Link href="/admin/settings">Settings</Link>
            <form action={signOut}>
              <button className="rounded-lg bg-white/20 px-3 py-2">Sign out</button>
            </form>
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-5xl p-4">{children}</div>
    </>
  );
}