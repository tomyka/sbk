import { describe, expect, it } from 'vitest';
import { formatVilniusDate, formatVilniusDateTime, utcToVilniusLocal, vilniusLocalToUtc, vilniusToday } from '../src/domain/vilnius-time';

describe('vilniusLocalToUtc', () => {
  it('uses UTC+2 in winter', () => {
    expect(vilniusLocalToUtc('2026-01-15T12:00')).toBe('2026-01-15T10:00:00.000Z');
  });

  it('uses UTC+3 in summer', () => {
    expect(vilniusLocalToUtc('2026-07-01T12:00')).toBe('2026-07-01T09:00:00.000Z');
  });

  it('switches to summer time at 03:00 on the last Sunday of March', () => {
    expect(vilniusLocalToUtc('2026-03-29T02:30')).toBe('2026-03-29T00:30:00.000Z');
    expect(vilniusLocalToUtc('2026-03-29T04:30')).toBe('2026-03-29T01:30:00.000Z');
  });

  it('moves a time skipped by the spring change forward by one hour', () => {
    expect(vilniusLocalToUtc('2026-03-29T03:30')).toBe('2026-03-29T01:30:00.000Z');
  });

  it('switches back to winter time at 04:00 on the last Sunday of October', () => {
    expect(vilniusLocalToUtc('2026-10-25T02:30')).toBe('2026-10-24T23:30:00.000Z');
    expect(vilniusLocalToUtc('2026-10-25T05:00')).toBe('2026-10-25T03:00:00.000Z');
  });

  it('accepts seconds', () => {
    expect(vilniusLocalToUtc('2026-01-15T12:00:30')).toBe('2026-01-15T10:00:30.000Z');
  });

  it('rejects malformed or impossible input', () => {
    expect(vilniusLocalToUtc('')).toBeNull();
    expect(vilniusLocalToUtc('2026-13-01T10:00')).toBeNull();
    expect(vilniusLocalToUtc('2026-02-30T10:00')).toBeNull();
    expect(vilniusLocalToUtc('rytoj')).toBeNull();
  });
});

describe('utcToVilniusLocal', () => {
  it('formats for a datetime-local input in both seasons', () => {
    expect(utcToVilniusLocal('2026-01-15T10:00:00Z')).toBe('2026-01-15T12:00');
    expect(utcToVilniusLocal('2026-07-01T09:00:00.000Z')).toBe('2026-07-01T12:00');
  });

  it('crosses the date line to the next Vilnius day', () => {
    expect(utcToVilniusLocal('2026-09-27T22:30:00Z')).toBe('2026-09-28T01:30');
  });

  it('round-trips with vilniusLocalToUtc', () => {
    for (const local of ['2026-03-29T04:00', '2026-10-25T01:15', '2026-12-31T23:59']) {
      expect(utcToVilniusLocal(vilniusLocalToUtc(local)!)).toBe(local);
    }
  });

  it('returns empty text for an invalid date', () => {
    expect(utcToVilniusLocal('nesamone')).toBe('');
  });
});

describe('display helpers', () => {
  it('formats date and time in Vilnius time', () => {
    expect(formatVilniusDateTime('2026-09-28T06:00:00Z')).toBe('2026-09-28 09:00');
    expect(formatVilniusDate('2026-09-27T22:30:00Z')).toBe('2026-09-28');
  });

  it('gives today in Vilnius as YYYY-MM-DD', () => {
    expect(vilniusToday(new Date('2026-09-27T22:30:00Z'))).toBe('2026-09-28');
  });
});
