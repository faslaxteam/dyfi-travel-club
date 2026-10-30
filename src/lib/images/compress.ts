const MAX_SIDE = 1600;
const TARGET_BYTES = 300 * 1024;

export type Compressed = { blob: Blob; ext: 'webp' | 'jpg' };

function toBlob(canvas: HTMLCanvasElement, type: string, q: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, q));
}

// Resize to ~1600px and compress to WebP (JPEG fallback), aiming for under ~300 KB
export async function compressImage(file: File): Promise<Compressed> {
  if (!file.type.startsWith('image/')) throw new Error('Only image files are allowed.');

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let type: 'image/webp' | 'image/jpeg' = 'image/webp';
  let quality = 0.82;
  let blob = await toBlob(canvas, type, quality);
  if (!blob || blob.type !== 'image/webp') {
    type = 'image/jpeg';
    blob = await toBlob(canvas, type, quality);
  }

  while (blob && blob.size > TARGET_BYTES && quality > 0.5) {
    quality -= 0.08;
    blob = await toBlob(canvas, type, quality);
  }
  if (!blob) throw new Error('Could not process this image.');
  return { blob, ext: type === 'image/webp' ? 'webp' : 'jpg' };
}