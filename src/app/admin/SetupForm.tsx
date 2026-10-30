'use client';

import { useActionState } from 'react';
import { createAdmin, type FormState } from './actions';

export default function SetupForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createAdmin, undefined);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password (min 10 characters)</label>
        <input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="confirm">Confirm password</label>
        <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="code">Setup code</label>
        <input id="code" name="code" type="password" required className="input" />
      </div>
      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-secondary w-full">
        {pending ? 'Creating...' : 'Create admin account'}
      </button>
    </form>
  );
}