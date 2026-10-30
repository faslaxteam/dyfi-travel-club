'use client';

import { useActionState } from 'react';
import type { AdminTrip } from '@/types';
import { saveTrip, type TripFormState } from './actions';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export default function TripForm({ trip }: { trip?: AdminTrip }) {
  const [state, action, pending] = useActionState<TripFormState, FormData>(saveTrip, undefined);

  return (
    <form action={action} className="card space-y-4">
      <input type="hidden" name="id" value={trip?.id ?? ''} />

      <Field label="Title">
        <input name="title" required defaultValue={trip?.title} className="input" />
      </Field>
      <Field label="Destination">
        <input name="destination" required defaultValue={trip?.destination} className="input" />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Start date">
          <input type="date" name="start_date" defaultValue={trip?.start_date ?? ''} className="input" />
        </Field>
        <Field label="End date">
          <input type="date" name="end_date" defaultValue={trip?.end_date ?? ''} className="input" />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Price per seat (INR)">
          <input type="number" name="price_per_seat" min={0} step="1" required
            defaultValue={trip?.price_per_seat ?? ''} className="input" />
        </Field>
        <Field label="Total seats">
          <input type="number" name="capacity" min={1} step="1" required
            defaultValue={trip?.capacity ?? ''} className="input" />
        </Field>
      </div>

      <Field label="Itinerary (Malayalam, one item per line)">
        <textarea name="itinerary" rows={6} defaultValue={trip?.itinerary ?? ''} className="input py-2" />
      </Field>
      <Field label="Inclusions">
        <textarea name="inclusions" rows={3} defaultValue={trip?.inclusions ?? ''} className="input py-2" />
      </Field>
      <Field label="Exclusions">
        <textarea name="exclusions" rows={3} defaultValue={trip?.exclusions ?? ''} className="input py-2" />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Boarding point">
          <input name="boarding_point" defaultValue={trip?.boarding_point ?? ''} className="input" />
        </Field>
        <Field label="Boarding time">
          <input name="boarding_time" defaultValue={trip?.boarding_time ?? ''} className="input" />
        </Field>
      </div>

      <Field label="Rules">
        <textarea name="rules" rows={3} defaultValue={trip?.rules ?? ''} className="input py-2" />
      </Field>
      <Field label="WhatsApp group link (shown only after booking)">
        <input name="whatsapp_group_link" type="url" placeholder="https://chat.whatsapp.com/..."
          defaultValue={trip?.whatsapp_group_link ?? ''} className="input" />
      </Field>

      <Field label="Status">
        <select name="status" defaultValue={trip?.status ?? 'draft'} className="input">
          <option value="draft">Draft (hidden)</option>
          <option value="published">Published (open for booking)</option>
          <option value="closed">Closed</option>
          <option value="archived">Archived</option>
        </select>
      </Field>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state?.saved && <p className="text-sm text-emerald">Saved.</p>}

      <button type="submit" disabled={pending} className="btn-secondary w-full">
        {pending ? 'Saving...' : trip ? 'Save changes' : 'Create trip'}
      </button>
    </form>
  );
}