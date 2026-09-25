/** Lithuanian date wording, e.g. "2026 m. spalio 17 d.". */

export interface CalendarDate {
  readonly year: number;
  readonly month: number; // 1-12
  readonly day: number;
}

const MONTHS_GENITIVE = [
  'sausio', 'vasario', 'kovo', 'balandžio', 'gegužės', 'birželio',
  'liepos', 'rugpjūčio', 'rugsėjo', 'spalio', 'lapkričio', 'gruodžio',
];

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses a calendar date stored as "YYYY-MM-DD". */
export function parseIsoDate(value: string): CalendarDate {
  const m = ISO_DATE.exec(value.trim());
  if (!m) throw new Error(`Expected YYYY-MM-DD date, got "${value}"`);
  const date = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  if (date.month < 1 || date.month > 12 || date.day < 1 || date.day > 31) {
    throw new Error(`Invalid calendar date "${value}"`);
  }
  return date;
}

const VILNIUS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Vilnius',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Calendar date of an instant as seen in Lithuania (publish timestamps are stored in UTC). */
export function vilniusDate(instant: string | Date): CalendarDate {
  const date = typeof instant === 'string' ? new Date(instant) : instant;
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid timestamp "${String(instant)}"`);
  return parseIsoDate(VILNIUS.format(date));
}

export function monthGenitive(d: CalendarDate): string {
  return MONTHS_GENITIVE[d.month - 1];
}

export function formatLongDate(d: CalendarDate): string {
  return `${d.year} m. ${monthGenitive(d)} ${d.day} d.`;
}

export function formatDayMonth(d: CalendarDate): string {
  return `${monthGenitive(d)} ${d.day} d.`;
}

export function isoDate(d: CalendarDate): string {
  return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
}

const sameDay = (a: CalendarDate, b: CalendarDate) => a.year === b.year && a.month === b.month && a.day === b.day;

/** Event dates: "2026 m. lapkričio 7-8 d.", "2026 m. lapkričio 30 d. - gruodžio 2 d.". */
export function formatDateRange(start: CalendarDate, end: CalendarDate | null): string {
  if (!end || sameDay(start, end)) return formatLongDate(start);
  if (start.year !== end.year) return `${formatLongDate(start)} - ${formatLongDate(end)}`;
  if (start.month !== end.month) return `${formatLongDate(start)} - ${formatDayMonth(end)}`;
  return `${start.year} m. ${monthGenitive(start)} ${start.day}-${end.day} d.`;
}

export interface PosterDate {
  /** Short line above the big number, e.g. "2026 m. spalio". */
  readonly monthLine: string;
  /** Big number on the poster, e.g. "17" or "7-8". */
  readonly day: string;
}

/** Split of an event date for poster tiles; a range across months shows the start day. */
export function posterDate(start: CalendarDate, end: CalendarDate | null): PosterDate {
  const monthLine = `${start.year} m. ${monthGenitive(start)}`;
  const withinMonth = end && !sameDay(start, end) && start.year === end.year && start.month === end.month;
  return { monthLine, day: withinMonth ? `${start.day}-${end.day}` : String(start.day) };
}
