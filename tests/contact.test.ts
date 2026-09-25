import { describe, expect, it } from 'vitest';
import { telHref } from '../src/domain/contact';

describe('telHref', () => {
  it('keeps digits and a leading plus', () => {
    expect(telHref('+370 (600) 12-345')).toBe('tel:+37060012345');
  });

  it('returns null without a usable number', () => {
    expect(telHref('[TELEFONAS]')).toBeNull();
    expect(telHref(null)).toBeNull();
  });
});
