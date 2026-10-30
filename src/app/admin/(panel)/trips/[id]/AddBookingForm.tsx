'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { addBooking } from './actions';

type Member = { id: number; name: string; age: string };
type Gender = '' | 'male' | 'female' | 'other';
const digits = (v: string) => v.replace(/\D/g, '');

export default function AddBookingForm({ tripId }: { tripId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender>('');
  const [phone, setPhone] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [nextId, setNextId] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function reset() {
    setName(''); setPlace(''); setAge(''); setGender(''); setPhone(''); setMembers([]); setError(null);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (gender === '') { setError('Select a gender.'); return; }
    setError(null);
    start(async () => {
      const res = await addBooking(tripId, {
        name: name.trim(), place: place.trim(), age: Number(age), gender, phone,
        members: members.map((m) => ({ name: m.name.trim(), age: Number(m.age) })),
      });
      if (!res.ok) { setError(res.error); return; }
      reset();
      setOpen(false);
      router.refresh();
    });
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="btn-secondary w-full sm:w-auto">+ Add booking</button>
    );
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg">Add booking</h2>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-slate-500 underline">Close</button>
      </div>
      <p className="text-xs text-slate-500">
        Use this for phone or walk-in bookings. Age limits can be overridden by exception; seat limits still apply.
      </p>

      <input className="input" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
      <input className="input" placeholder="Place" value={place} onChange={(e) => setPlace(e.target.value)} required />
      <div className="grid grid-cols-2 gap-2">
        <input className="input" placeholder="Age" inputMode="numeric" maxLength={3} value={age}
          onChange={(e) => setAge(digits(e.target.value))} required />
        <select className="input" value={gender} onChange={(e) => setGender(e.target.value as Gender)} required>
          <option value="">Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>
      <input className="input" placeholder="Phone (10 digits)" inputMode="numeric" maxLength={10} value={phone}
        onChange={(e) => setPhone(digits(e.target.value))} required />

      {members.map((m) => (
        <div key={m.id} className="grid grid-cols-[1fr_80px_44px] gap-2">
          <input className="input" placeholder="Family member name" value={m.name} required
            onChange={(e) => setMembers((l) => l.map((x) => (x.id === m.id ? { ...x, name: e.target.value } : x)))} />
          <input className="input" placeholder="Age" inputMode="numeric" maxLength={3} value={m.age} required
            onChange={(e) => setMembers((l) => l.map((x) => (x.id === m.id ? { ...x, age: digits(e.target.value) } : x)))} />
          <button type="button" aria-label="Remove" className="text-xl text-red-600"
            onClick={() => setMembers((l) => l.filter((x) => x.id !== m.id))}>×</button>
        </div>
      ))}
      {members.length < 9 && (
        <button type="button" className="text-sm font-semibold text-ocean"
          onClick={() => { setMembers((l) => [...l, { id: nextId, name: '', age: '' }]); setNextId((n) => n + 1); }}>
          + Add family member
        </button>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? 'Saving...' : 'Save booking'}
      </button>
    </form>
  );
}