'use client';

import { useState, useActionState } from 'react';
import type { AdminTrip } from '@/types';
import { uploadCompressedToCloudinary } from '@/lib/images/compress';
import { saveTrip, deleteTripPhoto, type TripFormState } from './actions';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

type ExistingPhoto = { id: string; storage_path: string };

export default function TripForm({
  trip,
  existingPhotos = [],
}: {
  trip?: AdminTrip;
  existingPhotos?: ExistingPhoto[];
}) {
  const [state, action, pending] = useActionState<TripFormState, FormData>(saveTrip, undefined);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [savedPhotos, setSavedPhotos] = useState<ExistingPhoto[]>(existingPhotos);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setUploading(true);
    setUploadError(null);

    try {
      const urls: string[] = [];
      for (const file of files) {
        const url = await uploadCompressedToCloudinary(file);
        urls.push(url);
      }
      setUploadedUrls((prev) => [...prev, ...urls]);
    } catch (err: any) {
      setUploadError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeNewPhoto(urlToRemove: string) {
    setUploadedUrls((prev) => prev.filter((u) => u !== urlToRemove));
  }

  async function handleDeleteExisting(photoId: string) {
    if (!trip?.id) return;
    const res = await deleteTripPhoto(photoId, trip.id);
    if (res.ok) {
      setSavedPhotos((prev) => prev.filter((p) => p.id !== photoId));
    }
  }

  return (
    <form action={action} className="card space-y-4">
      <input type="hidden" name="id" value={trip?.id ?? ''} />
      <input type="hidden" name="uploaded_urls" value={JSON.stringify(uploadedUrls)} />

      <Field label="Title">
        <input name="title" required defaultValue={trip?.title} className="input" />
      </Field>
      <Field label="Destination">
        <input name="destination" required defaultValue={trip?.destination} className="input" />
      </Field>

      <Field label="Trip Photos (Auto-compressed to WebP & saved to Cloudinary)">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          disabled={uploading || pending}
          className="input py-2"
        />
        {uploading && <p className="mt-1 text-xs font-medium text-ocean">Compressing and uploading images...</p>}
        {uploadError && <p className="mt-1 text-xs text-red-600">{uploadError}</p>}

        {(savedPhotos.length > 0 || uploadedUrls.length > 0) && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {savedPhotos.map((p) => (
              <div key={p.id} className="relative overflow-hidden rounded-lg border border-slate-200">
                <img src={p.storage_path} alt="Trip" className="h-24 w-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleDeleteExisting(p.id)}
                  className="absolute right-1 top-1 rounded bg-red-600 px-1.5 py-0.5 text-xs text-white"
                >
                  ×
                </button>
              </div>
            ))}
            {uploadedUrls.map((url, idx) => (
              <div key={url} className="relative overflow-hidden rounded-lg border border-emerald">
                <img src={url} alt="Uploaded" className="h-24 w-full object-cover" />
                {idx === 0 && savedPhotos.length === 0 && (
                  <span className="absolute bottom-1 left-1 rounded bg-deep/80 px-1.5 py-0.5 text-[10px] text-white">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeNewPhoto(url)}
                  className="absolute right-1 top-1 rounded bg-red-600 px-1.5 py-0.5 text-xs text-white"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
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
          <input
            type="number"
            name="price_per_seat"
            min={0}
            step="1"
            required
            defaultValue={trip?.price_per_seat ?? ''}
            className="input"
          />
        </Field>
        <Field label="Total seats">
          <input
            type="number"
            name="capacity"
            min={1}
            step="1"
            required
            defaultValue={trip?.capacity ?? ''}
            className="input"
          />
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
        <input
          name="whatsapp_group_link"
          type="url"
          placeholder="https://chat.whatsapp.com/..."
          defaultValue={trip?.whatsapp_group_link ?? ''}
          className="input"
        />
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

      <button type="submit" disabled={pending || uploading} className="btn-secondary w-full">
        {pending ? 'Saving...' : uploading ? 'Waiting for upload...' : trip ? 'Save changes' : 'Create trip'}
      </button>
    </form>
  );
}