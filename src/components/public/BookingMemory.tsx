'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const KEY = 'dyfi:lastBooking';

// Remembers the confirmation address on this phone
export function RememberBooking({ reference }: { reference: string }) {
  useEffect(() => {
    try {
      localStorage.setItem(KEY, reference);
    } catch {}
  }, [reference]);
  return null;
}

// Shows a shortcut on the home page if this phone has booked before
export function MyBookingLink() {
  const [ref, setRef] = useState<string | null>(null);
  useEffect(() => {
    try {
      setRef(localStorage.getItem(KEY));
    } catch {}
  }, []);
  if (!ref) return null;
  return (
    <Link href={`/booking/${ref}`} className="mb-4 block rounded-xl bg-white p-3 text-center text-ocean shadow-card underline">
      View My Booking
    </Link>
  );
}