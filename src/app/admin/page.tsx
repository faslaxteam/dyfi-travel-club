import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import LoginForm from './LoginForm';
import SetupForm from './SetupForm';

export const dynamic = 'force-dynamic';

export default async function AdminEntry() {
  const supabase = await createClient();

  const { data: isAdmin } = await supabase.rpc('is_admin');
  if (isAdmin) redirect('/admin/dashboard');

  const { data: setupDone } = await supabase.rpc('is_setup_complete');

  return (
    <main className="mx-auto flex min-h-screen max-w-sm items-center px-4">
      <div className="card w-full">
        <h1 className="mb-1 text-xl">DYFI Travel Club</h1>
        <p className="mb-5 text-sm text-slate-500">
          {setupDone ? 'Secretary login' : 'Create the Secretary admin account (one time only)'}
        </p>
        {setupDone ? <LoginForm /> : <SetupForm />}
      </div>
    </main>
  );
}