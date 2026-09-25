/** The club works in Europe/Vilnius time; the database stores UTC ISO strings. */
const ZONE = 'Europe/Vilnius';
const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

const partsFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

interface WallClock {
  readonly year: string;
  readonly month: string;
  readonly day: string;
  readonly hour: string;
  readonly minute: string;
  readonly second: string;
}

function wallClock(date: Date): WallClock {
  const parts = Object.fromEntries(partsFormat.formatToParts(date).map((p) => [p.type, p.value]));
  return parts as unknown as WallClock;
}

/** Vilnius offset from UTC in milliseconds at the given instant. */
function offsetAt(epochMs: number): number {
  const w = wallClock(new Date(epochMs));
  const asUtc = Date.UTC(+w.year, +w.month - 1, +w.day, +w.hour, +w.minute, +w.second);
  return asUtc - Math.floor(epochMs / 1000) * 1000;
}

/**
 * Converts a datetime-local value ("2026-09-28T09:00") read as Vilnius time into UTC ISO.
 * A time skipped by the spring clock change lands one hour later; an ambiguous autumn time takes winter time.
 */
export function vilniusLocalToUtc(local: string): string | null {
  const m = LOCAL.exec(local.trim());
  if (!m) return null;
  const [, y, mo, d, h, mi, s = '0'] = m;
  const wall = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  const check = new Date(wall);
  if (check.getUTCMonth() !== +mo - 1 || check.getUTCDate() !== +d || +h > 23 || +mi > 59 || +s > 59) return null;

  const firstGuess = wall - offsetAt(wall);
  const secondOffset = offsetAt(firstGuess);
  return new Date(wall - secondOffset).toISOString();
}

/** UTC ISO to a datetime-local value in Vilnius time; empty text for an invalid date. */
export function utcToVilniusLocal(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const w = wallClock(date);
  return `${w.year}-${w.month}-${w.day}T${w.hour}:${w.minute}`;
}

export function formatVilniusDateTime(iso: string): string {
  return utcToVilniusLocal(iso).replace('T', ' ');
}

export function formatVilniusDate(iso: string): string {
  return utcToVilniusLocal(iso).slice(0, 10);
}

export function vilniusToday(now: Date): string {
  return formatVilniusDate(now.toISOString());
}
