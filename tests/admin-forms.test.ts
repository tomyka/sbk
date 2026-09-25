import { describe, expect, it } from 'vitest';
import {
  eventSlugBase,
  fieldsFromFormData,
  parseIdParam,
  parseClubInfoForm,
  parseCoachForm,
  parseEventForm,
  parseNewsForm,
  parsePuzzleForm,
  parseTrainingGroupForm,
  resolvePuzzlePosition,
  toFormFields,
  uniqueSlug,
} from '../src/domain/admin-forms';

const now = new Date('2026-09-25T10:00:00Z');
const MATE_FEN = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';

function errorsOf(result: { ok: boolean; errors?: Record<string, string> }) {
  return result.ok ? {} : result.errors!;
}

describe('publication fields (shared by every content form)', () => {
  const base = { name: 'Jonas', role: 'Treneris' };

  it('stores the Vilnius local date as UTC ISO', () => {
    const r = parseCoachForm({ ...base, status: 'published', publishedAt: '2026-10-01T09:00' }, now);
    expect(r).toMatchObject({ ok: true, values: { status: 'published', publishedAt: '2026-10-01T06:00:00.000Z' } });
  });

  it('defaults an empty date to now', () => {
    const r = parseCoachForm({ ...base, status: 'draft', publishedAt: '' }, now);
    expect(r).toMatchObject({ ok: true, values: { status: 'draft', publishedAt: now.toISOString() } });
  });

  it('rejects unknown status and malformed date', () => {
    const r = parseCoachForm({ ...base, status: 'archived', publishedAt: 'rytoj' }, now);
    expect(Object.keys(errorsOf(r)).sort()).toEqual(['publishedAt', 'status']);
  });
});

describe('parseEventForm', () => {
  const valid = {
    title: '  Klubo turnyras ', kind: 'club', startsOn: '2026-10-17', endsOn: '', venue: 'Kaunas',
    timeControl: 'rapid', ageGroup: '', description: '', registrationOpen: 'on',
    regulationsUrl: '', resultsUrl: 'https://chess-results.com/tnr1.aspx', status: 'published', publishedAt: '2026-09-25T12:00',
  };

  it('trims text, maps empty optionals to null and checkboxes to 0/1', () => {
    const r = parseEventForm(valid, now);
    expect(r).toEqual({
      ok: true,
      values: {
        title: 'Klubo turnyras', kind: 'club', startsOn: '2026-10-17', endsOn: null, venue: 'Kaunas',
        timeControl: 'rapid', ageGroup: null, description: null, registrationOpen: 1,
        regulationsUrl: null, resultsUrl: 'https://chess-results.com/tnr1.aspx',
        status: 'published', publishedAt: '2026-09-25T09:00:00.000Z',
      },
    });
  });

  it('closes registration for external events', () => {
    const r = parseEventForm({ ...valid, kind: 'external' }, now);
    expect(r).toMatchObject({ ok: true, values: { registrationOpen: 0 } });
  });

  it('allows an empty time control', () => {
    expect(parseEventForm({ ...valid, timeControl: '' }, now)).toMatchObject({ ok: true, values: { timeControl: null } });
  });

  it('reports every invalid field', () => {
    const r = parseEventForm(
      { ...valid, title: ' ', kind: 'online', startsOn: '2026-02-30', venue: '', timeControl: 'bullet', regulationsUrl: 'javascript:alert(1)' },
      now,
    );
    expect(Object.keys(errorsOf(r)).sort()).toEqual(['kind', 'regulationsUrl', 'startsOn', 'timeControl', 'title', 'venue']);
  });

  it('rejects an end date before the start', () => {
    expect(errorsOf(parseEventForm({ ...valid, endsOn: '2026-10-16' }, now))).toHaveProperty('endsOn');
  });
});

describe('slugs', () => {
  it('builds the event slug from title and date', () => {
    expect(eventSlugBase('Klubo žaibo turnyras', '2026-10-17')).toBe('klubo-zaibo-turnyras-2026-10-17');
  });

  it('keeps a free slug and numbers taken ones from -2', async () => {
    expect(await uniqueSlug('turnyras', async () => false)).toBe('turnyras');
    const taken = new Set(['turnyras', 'turnyras-2']);
    expect(await uniqueSlug('turnyras', async (s) => taken.has(s))).toBe('turnyras-3');
  });

  it('falls back to a fixed word when the title has no latin letters', async () => {
    expect(await uniqueSlug('', async () => false)).toBe('irasas');
  });
});

describe('parsePuzzleForm', () => {
  const valid = {
    title: '', task: 'Matas 1 ėjimu', difficulty: 'beginner', solutionMoves: '1. Rd8#', solutionText: '',
    status: 'draft', publishedAt: '2026-09-28T09:00',
  };

  it('parses the non-position fields', () => {
    expect(parsePuzzleForm(valid, now)).toEqual({
      ok: true,
      values: {
        title: null, task: 'Matas 1 ėjimu', difficulty: 'beginner', solutionMoves: '1. Rd8#', solutionText: null,
        status: 'draft', publishedAt: '2026-09-28T06:00:00.000Z',
      },
    });
  });

  it('requires task, difficulty and solution', () => {
    const r = parsePuzzleForm({ ...valid, task: '', difficulty: 'hard', solutionMoves: '' }, now);
    expect(Object.keys(errorsOf(r)).sort()).toEqual(['difficulty', 'solutionMoves', 'task']);
  });
});

describe('resolvePuzzlePosition', () => {
  const noFetch = async () => {
    throw new Error('should not fetch');
  };

  it('normalises a bare FEN without a source URL', async () => {
    expect(await resolvePuzzlePosition('6k1/5ppp/8/8/8/8/5PPP/3R2K1', noFetch)).toEqual({ ok: true, fen: MATE_FEN, sourceUrl: null });
  });

  it('keeps the Lichess URL as source', async () => {
    const url = 'https://lichess.org/analysis/6k1/5ppp/8/8/8/8/5PPP/3R2K1_w_-_-_0_1';
    expect(await resolvePuzzlePosition(`  ${url} `, noFetch)).toEqual({ ok: true, fen: MATE_FEN, sourceUrl: url });
  });

  it('fetches positions of Lichess puzzles', async () => {
    const fetcher = async (u: string) => {
      expect(u).toBe('https://lichess.org/api/puzzle/abc12');
      return new Response(JSON.stringify({ puzzle: { fen: MATE_FEN } }));
    };
    expect(await resolvePuzzlePosition('https://lichess.org/training/abc12', fetcher)).toMatchObject({ ok: true, fen: MATE_FEN });
  });

  it('explains empty, unknown, unreachable and illegal input in Lithuanian', async () => {
    expect(await resolvePuzzlePosition('  ', noFetch)).toEqual({ ok: false, error: 'Įklijuokite FEN kodą arba Lichess nuorodą.' });
    expect(await resolvePuzzlePosition('https://example.com/x', noFetch)).toMatchObject({ ok: false, error: expect.stringContaining('Neatpažintas') });
    const down = async () => new Response('', { status: 500 });
    expect(await resolvePuzzlePosition('https://lichess.org/training/abc12', down)).toMatchObject({ ok: false, error: expect.stringContaining('Lichess') });
    expect(await resolvePuzzlePosition('8/8/8/8/8/8/8/8 w - - 0 1', noFetch)).toMatchObject({ ok: false, error: expect.stringContaining('FEN') });
  });
});

describe('parseNewsForm', () => {
  const valid = { title: 'Naujiena', summary: 'Trumpai', body: '', imageAlt: '', eventId: '', status: 'draft', publishedAt: '' };

  it('links an existing event and leaves image fields to the upload step', () => {
    const r = parseNewsForm({ ...valid, eventId: '4', imageAlt: ' Vaikai prie lentų ' }, now, [4]);
    expect(r).toEqual({
      ok: true,
      values: { title: 'Naujiena', summary: 'Trumpai', body: null, imageAlt: 'Vaikai prie lentų', eventId: 4, status: 'draft', publishedAt: now.toISOString() },
    });
  });

  it('rejects an unknown event and missing summary', () => {
    const r = parseNewsForm({ ...valid, eventId: '99', summary: '' }, now, [4]);
    expect(Object.keys(errorsOf(r)).sort()).toEqual(['eventId', 'summary']);
  });
});

describe('parseCoachForm', () => {
  it('defaults sort order to 0 and rejects non-integers', () => {
    expect(parseCoachForm({ name: 'A', role: 'B', sortOrder: '', status: 'draft' }, now)).toMatchObject({ ok: true, values: { sortOrder: 0, bio: null } });
    expect(errorsOf(parseCoachForm({ name: 'A', role: 'B', sortOrder: '1.5', status: 'draft' }, now))).toHaveProperty('sortOrder');
  });
});

describe('parseTrainingGroupForm', () => {
  const valid = { name: 'Vaikai', ageRange: '8-12 m.', schedule: 'Pr 17:00', price: '40 €/mėn.', venue: '', coachId: '2', sortOrder: '3', status: 'published', publishedAt: '' };

  it('parses coach, checkbox and order', () => {
    expect(parseTrainingGroupForm(valid, now, [1, 2])).toMatchObject({
      ok: true,
      values: { name: 'Vaikai', coachId: 2, registrationOpen: 0, sortOrder: 3, venue: null },
    });
    expect(parseTrainingGroupForm({ ...valid, coachId: '', registrationOpen: 'on' }, now, [1, 2])).toMatchObject({
      ok: true,
      values: { coachId: null, registrationOpen: 1 },
    });
  });

  it('requires schedule and price and a known coach', () => {
    const r = parseTrainingGroupForm({ ...valid, schedule: '', price: '', coachId: '7' }, now, [1, 2]);
    expect(Object.keys(errorsOf(r)).sort()).toEqual(['coachId', 'price', 'schedule']);
  });
});

describe('parseClubInfoForm', () => {
  it('maps empty fields to null', () => {
    expect(parseClubInfoForm({ about: 'Klubas', email: '', facebookUrl: '' })).toEqual({
      ok: true,
      values: { about: 'Klubas', address: null, phone: null, email: null, facebookUrl: null, legalName: null, legalCode: null },
    });
  });

  it('validates email and Facebook address', () => {
    const r = parseClubInfoForm({ email: 'ne-pastas', facebookUrl: 'facebook' });
    expect(Object.keys(errorsOf(r)).sort()).toEqual(['email', 'facebookUrl']);
  });
});

describe('toFormFields', () => {
  it('turns a stored entity into form strings', () => {
    expect(
      toFormFields({ title: 'T', endsOn: null, registrationOpen: true, closed: false, sortOrder: 2, publishedAt: '2026-09-28T06:00:00Z' }),
    ).toEqual({ title: 'T', endsOn: '', registrationOpen: 'on', closed: '', sortOrder: '2', publishedAt: '2026-09-28T09:00' });
  });

  it('round-trips through the parser', () => {
    const fields = toFormFields({ name: 'Jonas', role: 'Treneris', bio: null, sortOrder: 1, status: 'published', publishedAt: '2026-09-01T00:00:00.000Z' });
    expect(parseCoachForm(fields, now)).toMatchObject({ ok: true, values: { publishedAt: '2026-09-01T00:00:00.000Z', bio: null } });
  });
});

describe('parseIdParam', () => {
  it('reads "naujas" as a new record and positive integers as ids', () => {
    expect(parseIdParam('naujas')).toEqual({ kind: 'new' });
    expect(parseIdParam('12')).toEqual({ kind: 'existing', id: 12 });
  });

  it('rejects anything else', () => {
    expect(parseIdParam('0')).toBeNull();
    expect(parseIdParam('1a')).toBeNull();
    expect(parseIdParam(undefined)).toBeNull();
  });
});

describe('fieldsFromFormData', () => {
  it('keeps text entries and drops files', () => {
    const fd = new FormData();
    fd.set('title', 'Labas');
    fd.set('image', new File(['x'], 'a.jpg', { type: 'image/jpeg' }));
    expect(fieldsFromFormData(fd)).toEqual({ title: 'Labas' });
  });
});
