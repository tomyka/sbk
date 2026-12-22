const ALLOWED = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);
/** A D1 row holds 2,000,000 bytes and base64 adds a third; the browser aims far lower (see ImageField). */
export const MAX_IMAGE_BYTES = 1_400_000;

export type UploadResult = { ok: true; key: string } | { ok: false; error: string };

export interface StoredImage {
  readonly contentType: string;
  readonly bytes: Uint8Array<ArrayBuffer>;
}

export class MediaStore {
  constructor(private readonly db: D1Database, private readonly now: () => Date = () => new Date()) {}

  async put(file: File, prefix: string): Promise<UploadResult> {
    const ext = ALLOWED.get(file.type);
    if (!ext) return { ok: false, error: 'Galima įkelti tik JPG, PNG arba WEBP nuotraukas.' };
    if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: 'Nuotrauka per didelė (daugiausia 1,4 MB).' };
    const key = `${prefix}/${crypto.randomUUID()}.${ext}`;
    const data = Buffer.from(await file.arrayBuffer()).toString('base64');
    await this.db
      .prepare('INSERT INTO media (key, content_type, data, created_at) VALUES (?1, ?2, ?3, ?4)')
      .bind(key, file.type, data, this.now().toISOString())
      .run();
    return { ok: true, key };
  }

  async get(key: string): Promise<StoredImage | null> {
    const row = await this.db
      .prepare('SELECT content_type, data FROM media WHERE key = ?1')
      .bind(key)
      .first<{ content_type: string; data: string }>();
    return row && { contentType: row.content_type, bytes: new Uint8Array(Buffer.from(row.data, 'base64')) };
  }

  async remove(key: string): Promise<void> {
    await this.db.prepare('DELETE FROM media WHERE key = ?1').bind(key).run();
  }
}

export function mediaUrl(key: string | null | undefined): string | null {
  return key ? `/media/${key}` : null;
}
