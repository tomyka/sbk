import { parseFen } from './fen';
import { parsePuzzleInput, resolveFen, type Fetcher } from './lichess';
import { slugify } from './slug';
import { utcToVilniusLocal, vilniusLocalToUtc } from './vilnius-time';

/** Raw form text as posted; file inputs are handled by the page. */
export type FormFields = Record<string, string | undefined>;
export type FormErrors = Record<string, string>;
export type FormValues = Record<string, string | number | null>;
export type FormResult = { ok: true; values: FormValues } | { ok: false; errors: FormErrors };

const SHORT = 200;
const LONG = 20000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Collects values and errors field by field so every problem is reported at once. */
class FormReader {
  readonly values: FormValues = {};
  readonly errors: FormErrors = {};

  constructor(private readonly form: FormFields) {}

  private raw(name: string): string {
    return (this.form[name] ?? '').trim();
  }

  required(name: string, message: string, max = SHORT): void {
    const v = this.raw(name);
    if (!v || v.length > max) this.errors[name] = v ? `Per ilgas tekstas (daugiausia ${max} simbolių).` : message;
    else this.values[name] = v;
  }

  optional(name: string, max = SHORT): void {
    const v = this.raw(name);
    if (v.length > max) this.errors[name] = `Per ilgas tekstas (daugiausia ${max} simbolių).`;
    else this.values[name] = v || null;
  }

  choice(name: string, allowed: readonly string[], message: string, { optional = false } = {}): void {
    const v = this.raw(name);
    if (optional && !v) this.values[name] = null;
    else if (allowed.includes(v)) this.values[name] = v;
    else this.errors[name] = message;
  }

  checkbox(name: string): void {
    const v = this.raw(name);
    this.values[name] = v === 'on' || v === '1' || v === 'true' ? 1 : 0;
  }

  integer(name: string, fallback: number): void {
    const v = this.raw(name);
    if (!v) this.values[name] = fallback;
    else if (/^-?\d{1,6}$/.test(v)) this.values[name] = Number(v);
    else this.errors[name] = 'Įrašykite sveikąjį skaičių.';
  }

  reference(name: string, validIds: readonly number[], message: string): void {
    const v = this.raw(name);
    if (!v) this.values[name] = null;
    else if (validIds.includes(Number(v))) this.values[name] = Number(v);
    else this.errors[name] = message;
  }

  date(name: string, message: string, { optional = false } = {}): void {
    const v = this.raw(name);
    if (optional && !v) this.values[name] = null;
    else if (isCalendarDate(v)) this.values[name] = v;
    else this.errors[name] = message;
  }

  url(name: string): void {
    const v = this.raw(name);
    if (!v) this.values[name] = null;
    else if (isWebUrl(v) && v.length <= 500) this.values[name] = v;
    else this.errors[name] = 'Įrašykite pilną adresą, prasidedantį https://';
  }

  email(name: string): void {
    const v = this.raw(name);
    if (!v) this.values[name] = null;
    else if (EMAIL.test(v) && v.length <= SHORT) this.values[name] = v;
    else this.errors[name] = 'Įrašykite teisingą el. pašto adresą.';
  }

  publication(now: Date): void {
    this.choice('status', ['draft', 'published'], 'Pasirinkite būseną.');
    const v = this.raw('publishedAt');
    const utc = v ? vilniusLocalToUtc(v) : now.toISOString();
    if (utc) this.values.publishedAt = utc;
    else this.errors.publishedAt = 'Įrašykite teisingą datą ir laiką.';
  }

  result(): FormResult {
    return Object.keys(this.errors).length > 0 ? { ok: false, errors: this.errors } : { ok: true, values: this.values };
  }
}

function isCalendarDate(v: string): boolean {
  if (!DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function isWebUrl(v: string): boolean {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseEventForm(form: FormFields, now: Date): FormResult {
  const r = new FormReader(form);
  r.required('title', 'Įrašykite pavadinimą.');
  r.choice('kind', ['club', 'external'], 'Pasirinkite varžybų tipą.');
  r.date('startsOn', 'Įrašykite pradžios datą.');
  r.date('endsOn', 'Įrašykite teisingą pabaigos datą.', { optional: true });
  r.required('venue', 'Įrašykite vietą.');
  r.choice('timeControl', ['classical', 'rapid', 'blitz'], 'Pasirinkite kontrolę.', { optional: true });
  r.optional('ageGroup');
  r.optional('description', LONG);
  r.checkbox('registrationOpen');
  r.url('regulationsUrl');
  r.url('resultsUrl');
  r.publication(now);

  const { startsOn, endsOn, kind } = r.values;
  if (typeof startsOn === 'string' && typeof endsOn === 'string' && endsOn < startsOn) {
    r.errors.endsOn = 'Pabaiga negali būti anksčiau už pradžią.';
  }
  // Registration through this site exists only for club events.
  if (kind !== 'club') r.values.registrationOpen = 0;
  return r.result();
}

export function parsePuzzleForm(form: FormFields, now: Date): FormResult {
  const r = new FormReader(form);
  r.optional('title');
  r.required('task', 'Įrašykite užduotį, pvz., "Matas 2 ėjimais".');
  r.choice('difficulty', ['beginner', 'intermediate', 'advanced'], 'Pasirinkite sunkumą.');
  r.required('solutionMoves', 'Įrašykite sprendimo ėjimus.');
  r.optional('solutionText', LONG);
  r.publication(now);
  return r.result();
}

export function parseNewsForm(form: FormFields, now: Date, eventIds: readonly number[]): FormResult {
  const r = new FormReader(form);
  r.required('title', 'Įrašykite pavadinimą.');
  r.required('summary', 'Įrašykite trumpą aprašą.', 1000);
  r.optional('body', LONG);
  r.optional('imageAlt');
  r.reference('eventId', eventIds, 'Pasirinkite varžybas iš sąrašo.');
  r.publication(now);
  return r.result();
}

export function parseCoachForm(form: FormFields, now: Date): FormResult {
  const r = new FormReader(form);
  r.required('name', 'Įrašykite vardą ir pavardę.');
  r.required('role', 'Įrašykite pareigas.');
  r.optional('bio', LONG);
  r.integer('sortOrder', 0);
  r.publication(now);
  return r.result();
}

export function parseTrainingGroupForm(form: FormFields, now: Date, coachIds: readonly number[]): FormResult {
  const r = new FormReader(form);
  r.required('name', 'Įrašykite grupės pavadinimą.');
  r.optional('ageRange');
  r.required('schedule', 'Įrašykite tvarkaraštį.');
  r.required('price', 'Įrašykite kainą.');
  r.optional('venue');
  r.reference('coachId', coachIds, 'Pasirinkite trenerį iš sąrašo.');
  r.checkbox('registrationOpen');
  r.integer('sortOrder', 0);
  r.publication(now);
  return r.result();
}

export function parseClubInfoForm(form: FormFields): FormResult {
  const r = new FormReader(form);
  r.optional('about', LONG);
  r.optional('address');
  r.optional('phone');
  r.email('email');
  r.url('facebookUrl');
  r.optional('legalName');
  r.optional('legalCode');
  return r.result();
}

export type PuzzlePosition = { ok: true; fen: string; sourceUrl: string | null } | { ok: false; error: string };

/** Turns the single "FEN arba Lichess nuoroda" input into a validated, normalised FEN. */
export async function resolvePuzzlePosition(input: string, fetcher: Fetcher): Promise<PuzzlePosition> {
  const raw = input.trim();
  if (!raw) return { ok: false, error: 'Įklijuokite FEN kodą arba Lichess nuorodą.' };
  const source = parsePuzzleInput(raw);
  if (!source) {
    return {
      ok: false,
      error: 'Neatpažintas formatas. Įklijuokite FEN kodą arba Lichess nuorodą (analizė, redaktorius, uždavinys, studija ar partija).',
    };
  }
  const fetched = await resolveFen(source, fetcher);
  if (!fetched.ok) return fetched;
  const parsed = parseFen(fetched.fen);
  if (!parsed.ok) return parsed;
  return { ok: true, fen: parsed.position.fen, sourceUrl: /^https?:\/\//i.test(raw) ? raw : null };
}

export function eventSlugBase(title: string, startsOn: string): string {
  return slugify(`${title} ${startsOn}`);
}

/** Appends -2, -3, ... until the slug is free. */
export async function uniqueSlug(base: string, isTaken: (slug: string) => Promise<boolean>): Promise<string> {
  const root = base || 'irasas';
  if (!(await isTaken(root))) return root;
  for (let n = 2; ; n++) {
    const candidate = `${root}-${n}`;
    if (!(await isTaken(candidate))) return candidate;
  }
}

/** Stored entity to the string values a form shows; dates become Vilnius datetime-local values. */
export function toFormFields(entity: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(entity).map(([key, value]) => {
      if (key === 'publishedAt' && typeof value === 'string') return [key, utcToVilniusLocal(value)];
      if (typeof value === 'boolean') return [key, value ? 'on' : ''];
      if (value === null || value === undefined) return [key, ''];
      return [key, String(value)];
    }),
  );
}

export type IdParam = { kind: 'new' } | { kind: 'existing'; id: number };

/** Edit routes use "naujas" for the create form and the numeric id otherwise. */
export function parseIdParam(param: string | undefined): IdParam | null {
  if (param === 'naujas') return { kind: 'new' };
  if (param && /^[1-9]\d{0,9}$/.test(param)) return { kind: 'existing', id: Number(param) };
  return null;
}

export function fieldsFromFormData(data: FormData): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const [key, value] of data.entries()) {
    if (typeof value === 'string') fields[key] = value;
  }
  return fields;
}
