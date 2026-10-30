'use client';

import { useActionState } from 'react';
import { saveSettings, type SettingsState } from './actions';

type S = {
  whatsapp_number: string | null;
  contact_details: string | null;
  infant_max_age: number;
  upper_age_limit: number;
  max_infants_per_adult: number;
};

export default function SettingsForm({ s }: { s: S }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, undefined);

  return (
    <form action={action} className="card space-y-4">
      <div>
        <label className="label">WhatsApp support number (with country code)</label>
        <input name="whatsapp_number" inputMode="numeric" defaultValue={s.whatsapp_number ?? ''} className="input"
          placeholder="919XXXXXXXXX" />
      </div>
      <div>
        <label className="label">Committee contact details (printed in report footer)</label>
        <textarea name="contact_details" rows={2} defaultValue={s.contact_details ?? ''} className="input py-2" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label">Infant up to age</label>
          <input name="infant_max_age" type="number" min={0} defaultValue={s.infant_max_age} className="input" />
        </div>
        <div>
          <label className="label">Upper age limit</label>
          <input name="upper_age_limit" type="number" min={1} defaultValue={s.upper_age_limit} className="input" />
        </div>
        <div>
          <label className="label">Infants per adult</label>
          <input name="max_infants_per_adult" type="number" min={1} defaultValue={s.max_infants_per_adult} className="input" />
        </div>
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.saved && <p className="text-sm text-emerald">Saved.</p>}
      <button type="submit" disabled={pending} className="btn-secondary w-full">
        {pending ? 'Saving...' : 'Save settings'}
      </button>
    </form>
  );
}