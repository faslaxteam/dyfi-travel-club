import Link from 'next/link';
import { notFound } from 'next/navigation';
import { UUID_RE } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import type { AdminTrip } from '@/types';
import TripForm from '../../TripForm';
import PhotoUploader from './PhotoUploader';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function EditTripPage({ params }: Props) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const supabase = await createClient();
  const { data: trip } = await supabase.from('trips').select('*').eq('id', id).maybeSingle();
  if (!trip) notFound();
  const { data: photos } = await supabase
    .from('trip_photos').select('id,storage_path').eq('trip_id', id).order('sort_order');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl">Edit trip</h1>
        <Link href={`/admin/trips/${id}`} className="text-ocean underline">Bookings</Link>
      </div>
      <TripForm trip={trip as AdminTrip} />
      <PhotoUploader
        tripId={id}
        coverPath={trip.cover_image_path}
        archived={trip.status === 'archived'}
        photos={photos ?? []}
      />
    </div>
  );
}