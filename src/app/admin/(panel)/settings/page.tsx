import { createClient } from '@/lib/supabase/server';
import AccountForm from './AccountForm';
import SettingsForm from './SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: s } = await supabase.from('settings').select('*').eq('id', 1).single();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="space-y-4">
      <h1 className="text-xl">Settings</h1>
      <SettingsForm s={s} />
      <AccountForm email={user?.email ?? ''} />
    </div>
  );
}