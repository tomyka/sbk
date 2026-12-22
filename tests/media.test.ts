import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_BYTES, MediaStore } from '../src/services/media';
import { testDb } from './helpers/d1';

const image = (bytes: Uint8Array<ArrayBuffer>, type = 'image/jpeg') => new File([bytes], 'x', { type });

describe('MediaStore', () => {
  it('returns the same bytes and type it was given, then forgets them on removal', async () => {
    const store = new MediaStore(testDb());
    const bytes = Uint8Array.from({ length: 1000 }, (_, i) => i % 256);
    const result = await store.put(image(bytes, 'image/webp'), 'news');
    if (!result.ok) throw new Error(result.error);
    expect(result.key).toMatch(/^news\/[0-9a-f-]{36}\.webp$/);
    const stored = await store.get(result.key);
    expect(stored?.contentType).toBe('image/webp');
    expect([...stored!.bytes]).toEqual([...bytes]);
    await store.remove(result.key);
    expect(await store.get(result.key)).toBeNull();
  });

  it('rejects types that could run script and files that would not fit a D1 row', async () => {
    const store = new MediaStore(testDb());
    expect((await store.put(image(new Uint8Array(1), 'image/svg+xml'), 'news')).ok).toBe(false);
    expect((await store.put(image(new Uint8Array(MAX_IMAGE_BYTES + 1)), 'news')).ok).toBe(false);
    expect(Math.ceil(MAX_IMAGE_BYTES / 3) * 4).toBeLessThan(1_990_000);
  });
});
