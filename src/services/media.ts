const ALLOWED = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);
const MAX_BYTES = 5 * 1024 * 1024;

export type UploadResult = { ok: true; key: string } | { ok: false; error: string };

export async function storeImage(bucket: R2Bucket, file: File, prefix: string): Promise<UploadResult> {
  const ext = ALLOWED.get(file.type);
  if (!ext) return { ok: false, error: 'Galima įkelti tik JPG, PNG arba WEBP nuotraukas.' };
  if (file.size > MAX_BYTES) return { ok: false, error: 'Nuotrauka per didelė (daugiausia 5 MB).' };
  const key = `${prefix}/${crypto.randomUUID()}.${ext}`;
  await bucket.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
  return { ok: true, key };
}

export function mediaUrl(key: string | null | undefined): string | null {
  return key ? `/media/${key}` : null;
}
