import { describe, expect, it } from 'vitest';
import { childAge, isRetentionExpired, publicChildName, validateRegistration } from '../src/domain/registration';

const now = new Date('2026-09-25T10:00:00Z');
const valid = {
  targetType: 'training',
  targetId: '1',
  childName: 'Jonas Jonaitis',
  birthYear: '2016',
  parentName: 'Ona Jonaitienė',
  parentEmail: 'ona@example.com',
  parentPhone: '+370 600 00000',
  isGuardian: 'on',
  notes: '',
};

describe('validateRegistration', () => {
  it('accepts a complete form without consents', () => {
    const r = validateRegistration(valid, now);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.consentPhotos).toBe(false);
      expect(r.value.consentResults).toBe(false);
      expect(r.value.birthYear).toBe(2016);
    }
  });

  it('requires guardian confirmation and contact fields', () => {
    const r = validateRegistration({ ...valid, isGuardian: undefined, parentEmail: 'bad', childName: ' ' }, now);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['childName', 'isGuardian', 'parentEmail']);
  });

  it('rejects implausible birth years', () => {
    expect(validateRegistration({ ...valid, birthYear: '1980' }, now).ok).toBe(false);
    expect(validateRegistration({ ...valid, birthYear: '2027' }, now).ok).toBe(false);
  });

  it('requires the child to agree when a 14-17 year old gets a consent', () => {
    const teen = { ...valid, birthYear: '2011', consentPhotos: 'on' };
    const r = validateRegistration(teen, now);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.consentChildAgrees).toBeDefined();
    expect(validateRegistration({ ...teen, consentChildAgrees: 'on' }, now).ok).toBe(true);
  });

  it('does not ask a younger child to agree', () => {
    expect(validateRegistration({ ...valid, consentResults: 'on' }, now).ok).toBe(true);
  });

  it('rejects unknown target types', () => {
    expect(validateRegistration({ ...valid, targetType: 'x' }, now).ok).toBe(false);
  });
});

describe('childAge', () => {
  it('approximates age from birth year', () => {
    expect(childAge(2012, now)).toBe(14);
  });
});

describe('isRetentionExpired', () => {
  it('expires new and rejected after 6 months', () => {
    expect(isRetentionExpired({ status: 'new', createdAt: '2026-03-24T00:00:00Z', membershipEndedAt: null }, now)).toBe(true);
    expect(isRetentionExpired({ status: 'rejected', createdAt: '2026-04-01T00:00:00Z', membershipEndedAt: null }, now)).toBe(false);
  });
  it('keeps confirmed members until 1 year after membership ends', () => {
    expect(isRetentionExpired({ status: 'confirmed', createdAt: '2020-01-01T00:00:00Z', membershipEndedAt: null }, now)).toBe(false);
    expect(isRetentionExpired({ status: 'confirmed', createdAt: '2020-01-01T00:00:00Z', membershipEndedAt: '2025-09-24T00:00:00Z' }, now)).toBe(true);
    expect(isRetentionExpired({ status: 'confirmed', createdAt: '2020-01-01T00:00:00Z', membershipEndedAt: '2025-10-01T00:00:00Z' }, now)).toBe(false);
  });
});

describe('publicChildName', () => {
  it('shortens the surname without results consent', () => {
    expect(publicChildName('Jonas Jonaitis', false)).toBe('Jonas J.');
    expect(publicChildName('Jonas Jonaitis', true)).toBe('Jonas Jonaitis');
  });
});
