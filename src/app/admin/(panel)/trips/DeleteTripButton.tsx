'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { deleteTripWithBookings } from './actions';

type Props = {
  tripId: string;
  tripTitle: string;
  redirectAfter?: boolean;
};

export default function DeleteTripButton({ tripId, tripTitle, redirectAfter = false }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${tripTitle}"?\n\nThis will permanently delete the trip along with ALL bookings, passenger records, and photos. This action cannot be undone.`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const res = await deleteTripWithBookings(tripId);
      if (!res.ok) {
        alert(res.error || 'Could not delete trip.');
        return;
      }
      if (redirectAfter) {
        router.push('/admin/trips');
      } else {
        router.refresh();
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      className="inline-flex min-h-[40px] items-center rounded-xl bg-red-100 px-4 text-sm font-semibold text-red-700 hover:bg-red-200 disabled:opacity-50"
    >
      {pending ? 'Deleting...' : 'Delete'}
    </button>
  );
}