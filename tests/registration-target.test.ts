import { describe, expect, it } from 'vitest';
import { canRegisterForEvent, decodeTarget, encodeTarget, preselectedTarget } from '../src/domain/registration-target';

describe('registration target encoding', () => {
  it('round-trips type and id', () => {
    expect(encodeTarget('training', 3)).toBe('training:3');
    expect(decodeTarget('event:7')).toEqual({ targetType: 'event', targetId: '7' });
  });

  it('decodes missing values to empty fields so validation reports them', () => {
    expect(decodeTarget(undefined)).toEqual({ targetType: '', targetId: '' });
    expect(decodeTarget('garbage')).toEqual({ targetType: 'garbage', targetId: '' });
  });

  it('reads preselection from query parameters', () => {
    expect(preselectedTarget(new URLSearchParams('grupe=2'))).toBe('training:2');
    expect(preselectedTarget(new URLSearchParams('varzybos=5'))).toBe('event:5');
    expect(preselectedTarget(new URLSearchParams('grupe=abc'))).toBeNull();
    expect(preselectedTarget(new URLSearchParams(''))).toBeNull();
  });
});

describe('canRegisterForEvent', () => {
  it('allows only open club events', () => {
    expect(canRegisterForEvent({ kind: 'club', registrationOpen: true })).toBe(true);
    expect(canRegisterForEvent({ kind: 'club', registrationOpen: false })).toBe(false);
    expect(canRegisterForEvent({ kind: 'external', registrationOpen: true })).toBe(false);
  });
});
