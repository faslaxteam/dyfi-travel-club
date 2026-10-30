'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { photoUrl } from '@/lib/format';
import { compressImage } from '@/lib/images/compress';
import { createClient } from '@/lib/supabase/client';

type Photo = { id: string; storage_path: string };
const MAX_PHOTOS = 6;

export default function PhotoUploader({
  tripId, coverPath, archived, photos,
}: { tripId: string; coverPath: string | null; archived: boolean; photos: Photo[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setMsg(null);
    const supabase = createClient();
    let order = photos.length;
    let cover = coverPath;

    try {
      for (const file of Array.from(files)) {
        if (order >= MAX_PHOTOS) { setMsg(`Maximum ${MAX_PHOTOS} photos per trip.`); break; }
        const { blob, ext } = await compressImage(file);
        const path = `${tripId}/${crypto.randomUUID()}.${ext}`;

        const up = await supabase.storage.from('trip-photos').upload(path, blob, {
          contentType: blob.type, cacheControl: '31536000',
        });
        if (up.error) throw up.error;

        const ins = await supabase.from('trip_photos')
          .insert({ trip_id: tripId, storage_path: path, sort_order: order });
        if (ins.error) throw ins.error;

        if (!cover) {
          await supabase.from('trips').update({ cover_image_path: path }).eq('id', tripId);
          cover = path;
        }
        order++;
      }
    } catch {
      setMsg('Upload failed. Check the file and try again.');
    }
    setBusy(false);
    if (input.current) input.current.value = '';
    router.refresh();
  }

  async function setCover(path: string) {
    await createClient().from('trips').update({ cover_image_path: path }).eq('id', tripId);
    router.refresh();
  }

  async function remove(p: Photo) {
    const supabase = createClient();
    await supabase.storage.from('trip-photos').remove([p.storage_path]);
    await supabase.from('trip_photos').delete().eq('id', p.id);
    if (coverPath === p.storage_path) {
      await supabase.from('trips').update({ cover_image_path: null }).eq('id', tripId);
    }
    router.refresh();
  }

  async function clearAll() {
    if (!confirm('Remove all photos of this archived trip?')) return;
    const supabase = createClient();
    await supabase.storage.from('trip-photos').remove(photos.map((p) => p.storage_path));
    await supabase.from('trip_photos').delete().eq('trip_id', tripId);
    await supabase.from('trips').update({ cover_image_path: null }).eq('id', tripId);
    router.refresh();
  }

  return (
    <section className="card space-y-3">
      <h2 className="text-lg">Photos ({photos.length}/{MAX_PHOTOS})</h2>
      <p className="text-sm text-slate-500">
        Photos are resized and compressed in your browser before upload. The first photo becomes the cover.
      </p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p) => (
          <div key={p.id} className="space-y-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl(p.storage_path)!} alt="" className="h-28 w-full rounded-lg object-cover" />
            <div className="flex gap-2 text-xs">
              {coverPath === p.storage_path ? (
                <span className="font-semibold text-emerald">Cover</span>
              ) : (
                <button type="button" onClick={() => setCover(p.storage_path)} className="text-ocean underline">
                  Set cover
                </button>
              )}
              <button type="button" onClick={() => remove(p)} className="text-red-600 underline">Delete</button>
            </div>
          </div>
        ))}
      </div>

      <input ref={input} type="file" accept="image/*" multiple className="hidden"
        onChange={(e) => onFiles(e.target.files)} />
      <button type="button" disabled={busy || photos.length >= MAX_PHOTOS}
        onClick={() => input.current?.click()} className="btn-secondary w-full">
        {busy ? 'Uploading...' : 'Add photos'}
      </button>

      {archived && photos.length > 0 && (
        <button type="button" onClick={clearAll} className="w-full text-sm text-red-600 underline">
          Clear photos (archived trip)
        </button>
      )}
      {msg && <p className="text-sm text-red-600">{msg}</p>}
    </section>
  );
}