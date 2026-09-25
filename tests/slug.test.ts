import { describe, expect, it } from 'vitest';
import { slugify } from '../src/domain/slug';

describe('slugify', () => {
  it('transliterates Lithuanian letters and joins with hyphens', () => {
    expect(slugify('Kauno miesto moksleivių čempionatas')).toBe('kauno-miesto-moksleiviu-cempionatas');
    expect(slugify('ŠBK Kaunas: žaibo turnyras!')).toBe('sbk-kaunas-zaibo-turnyras');
  });
  it('trims repeated separators', () => {
    expect(slugify('  a -- b  ')).toBe('a-b');
  });
});
