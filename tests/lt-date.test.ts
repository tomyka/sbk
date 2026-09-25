import { describe, expect, it } from 'vitest';
import {
  formatDateRange, formatDayMonth, formatLongDate, parseIsoDate, posterDate, vilniusDate,
} from '../src/domain/lt-date';

const d = parseIsoDate;

describe('parseIsoDate', () => {
  it('reads YYYY-MM-DD', () => {
    expect(d('2026-10-17')).toEqual({ year: 2026, month: 10, day: 17 });
  });

  it('rejects other shapes', () => {
    expect(() => d('17.10.2026')).toThrow();
    expect(() => d('2026-13-01')).toThrow();
  });
});

describe('formatLongDate / formatDayMonth', () => {
  it('uses the genitive month name', () => {
    expect(formatLongDate(d('2026-10-17'))).toBe('2026 m. spalio 17 d.');
    expect(formatLongDate(d('2027-01-05'))).toBe('2027 m. sausio 5 d.');
    expect(formatDayMonth(d('2026-08-09'))).toBe('rugpjūčio 9 d.');
  });
});

describe('formatDateRange', () => {
  it('shows a single day when there is no end date', () => {
    expect(formatDateRange(d('2026-10-17'), null)).toBe('2026 m. spalio 17 d.');
    expect(formatDateRange(d('2026-10-17'), d('2026-10-17'))).toBe('2026 m. spalio 17 d.');
  });

  it('joins days within a month', () => {
    expect(formatDateRange(d('2026-11-07'), d('2026-11-08'))).toBe('2026 m. lapkričio 7-8 d.');
  });

  it('spells both months across a month boundary', () => {
    expect(formatDateRange(d('2026-11-30'), d('2026-12-02'))).toBe('2026 m. lapkričio 30 d. - gruodžio 2 d.');
  });

  it('spells both years across a year boundary', () => {
    expect(formatDateRange(d('2026-12-30'), d('2027-01-02'))).toBe('2026 m. gruodžio 30 d. - 2027 m. sausio 2 d.');
  });
});

describe('posterDate', () => {
  it('splits month line and day', () => {
    expect(posterDate(d('2026-10-17'), null)).toEqual({ monthLine: '2026 m. spalio', day: '17' });
    expect(posterDate(d('2026-11-07'), d('2026-11-08'))).toEqual({ monthLine: '2026 m. lapkričio', day: '7-8' });
    expect(posterDate(d('2026-11-30'), d('2026-12-02')).day).toBe('30');
  });
});

describe('vilniusDate', () => {
  it('converts UTC instants to the Lithuanian calendar day', () => {
    expect(vilniusDate('2026-09-30T22:30:00Z')).toEqual({ year: 2026, month: 10, day: 1 });
    expect(vilniusDate('2026-09-21T06:00:00Z')).toEqual({ year: 2026, month: 9, day: 21 });
  });

  it('rejects invalid timestamps', () => {
    expect(() => vilniusDate('nope')).toThrow();
  });
});
