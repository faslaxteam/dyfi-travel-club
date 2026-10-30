'use client';

import { useState, useTransition } from 'react';
import { formatINR } from '@/lib/format';
import { partyProblem, summarizeParty, type Limits } from '@/lib/rules';
import { submitBooking } from './actions';

type Member = { id: number; name: string; age: string };
type Gender = 'male' | 'female' | 'other';

type Props = {
  tripId: string;
  price: number;
  seatsLeft: number;
  limits: Limits;
  supportNumber: string | null;
};

const digits = (v: string) => v.replace(/\D/g, '');

export default function BookingForm({ tripId, price, seatsLeft, limits, supportNumber }: Props) {
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [phone, setPhone] = useState('');
  const [members, setMembers] = useState<Member[]>([]);
  const [nextId, setNextId] = useState(1);
  const [website, setWebsite] = useState('');
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const ages = [age, ...members.map((m) => m.age)].map((a) => (a === '' ? null : Number(a)));
  const summary = summarizeParty(ages, limits);
  const problem = partyProblem(summary, limits, seatsLeft);
  const complete =
    name.trim() !== '' &&
    place.trim() !== '' &&
    age !== '' &&
    gender !== '' &&
    /^\d{10}$/.test(phone) &&
    members.every((m) => m.name.trim() !== '' && m.age !== '');

  function messageFor(code: string, left?: number): string {
    switch (code) {
      case 'over_age':
        return `Age exceeds the maximum allowed limit of ${limits.upperAgeLimit} years.`;
      case 'infant_without_adult':
        return `Infants (aged ${limits.infantMaxAge} or below) must be accompanied by an adult.`;
      case 'too_many_infants':
        return `Maximum ${limits.maxInfantsPerAdult} infant(s) allowed per adult.`;
      case 'not_enough_seats':
        return `Not enough seats available. Only ${left ?? seatsLeft} seat(s) left.`;
      case 'trip_unavailable':
        return `This trip is no longer available for booking.`;
      default:
        return `Please check your booking details.`;
    }
  }

  const liveMessage = problem ? messageFor(problem) : null;

  function updateMember(id: number, patch: Partial<Member>) {
    setMembers((list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!complete || problem || !gender) return;
    setServerError(null);

    start(async () => {
      try {
        const res = await submitBooking({
          tripId,
          name: name.trim(),
          place: place.trim(),
          age: Number(age),
          gender: gender as Gender, // Type assertion fixes the conflict
          phone,
          members: members.map((m) => ({ name: m.name.trim(), age: Number(m.age) })),
          website,
        });
        if (res && !res.ok) setServerError(messageFor(res.code, res.seatsLeft));
      } catch {
        setServerError('Network error. Please try again.');
      }
    });
  }

  const genders: { value: Gender; label: string }[] = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="card space-y-4">
        <div>
          <label className="label" htmlFor="name">Full Name</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)}
            autoComplete="name" required />
        </div>
        <div>
          <label className="label" htmlFor="place">Place / Location</label>
          <input id="place" className="input" value={place} onChange={(e) => setPlace(e.target.value)}
            required />
        </div>
        <div>
          <label className="label" htmlFor="age">Age</label>
          <input id="age" className="input" inputMode="numeric" pattern="[0-9]*" maxLength={3}
            value={age} onChange={(e) => setAge(digits(e.target.value))} required />
        </div>
        <div>
          <span className="label">Gender</span>
          <div className="flex gap-2">
            {genders.map((g) => (
              <button key={g.value} type="button" onClick={() => setGender(g.value)}
                className={`min-h-[44px] flex-1 rounded-xl border px-2 text-base ${
                  gender === g.value ? 'border-ocean bg-ocean text-white' : 'border-slate-300 bg-white text-deep'
                }`}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone Number (10 digits)</label>
          <input id="phone" className="input" type="tel" inputMode="numeric" pattern="[0-9]*"
            maxLength={10} autoComplete="tel-national" value={phone}
            onChange={(e) => setPhone(digits(e.target.value))} required />
        </div>
      </div>

      {members.map((m, i) => (
        <div key={m.id} className="card space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-deep">Family Member {i + 1}</span>
            <button type="button" aria-label="Remove member" className="min-h-[44px] min-w-[44px] text-xl text-red-600"
              onClick={() => setMembers((l) => l.filter((x) => x.id !== m.id))}>
              ×
            </button>
          </div>
          <div>
            <label className="label" htmlFor={`mn-${m.id}`}>Full Name</label>
            <input id={`mn-${m.id}`} className="input" value={m.name}
              onChange={(e) => updateMember(m.id, { name: e.target.value })} required />
          </div>
          <div>
            <label className="label" htmlFor={`ma-${m.id}`}>Age</label>
            <input id={`ma-${m.id}`} className="input" inputMode="numeric" pattern="[0-9]*" maxLength={3}
              value={m.age} onChange={(e) => updateMember(m.id, { age: digits(e.target.value) })} required />
          </div>
        </div>
      ))}

      {members.length < 9 && (
        <button type="button" className="min-h-[48px] w-full rounded-xl border-2 border-dashed border-ocean font-semibold text-ocean"
          onClick={() => {
            setMembers((l) => [...l, { id: nextId, name: '', age: '' }]);
            setNextId((n) => n + 1);
          }}>
          + Add Family Member
        </button>
      )}

      {/* Live summary */}
      <div className="card space-y-1 bg-mist">
        <Row label="Total Headcount" value={summary.headcount} />
        <Row label="Seats Needed" value={summary.seatsNeeded} />
        <Row label="Infants (on lap)" value={summary.infants} />
        <Row label="Seats Left After Booking" value={Math.max(seatsLeft - summary.seatsNeeded, 0)} />
        <div className="flex justify-between border-t border-slate-300 pt-2 text-lg font-semibold text-deep">
          <span>Total Amount Due</span>
          <span>{formatINR(summary.seatsNeeded * price)}</span>
        </div>
      </div>

      {(liveMessage || serverError) && (
        <div role="alert" className="rounded-xl bg-red-50 p-3 text-red-700">
          <p>{serverError ?? liveMessage}</p>
          {problem === 'over_age' && supportNumber && (
            <a href={`tel:+${digits(supportNumber)}`} className="mt-1 inline-block font-semibold underline">
              Call Secretary for assistance
            </a>
          )}
        </div>
      )}

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1} autoComplete="off" aria-hidden="true"
        className="absolute left-[-9999px] h-0 w-0 opacity-0" />

      <button type="submit" disabled={!complete || !!problem || pending} className="btn-primary w-full">
        {pending ? 'Submitting Booking...' : 'Confirm Booking'}
      </button>
    </form>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-semibold text-deep">{value}</span>
    </div>
  );
}