import { describe, expect, it } from 'vitest';
import { parsePuzzleInput, resolveFen } from '../src/domain/lichess';

describe('parsePuzzleInput', () => {
  it('treats a bare FEN as FEN', () => {
    expect(parsePuzzleInput('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1')).toEqual({
      kind: 'fen',
      fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    });
  });

  it('reads FEN from an analysis URL, replacing underscores', () => {
    expect(parsePuzzleInput('https://lichess.org/analysis/6k1/5ppp/8/8/8/8/5PPP/3R2K1_w_-_-_0_1')).toEqual({
      kind: 'fen',
      fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    });
  });

  it('reads FEN from an editor URL', () => {
    expect(parsePuzzleInput('https://lichess.org/editor/6k1/5ppp/8/8/8/8/5PPP/3R2K1_w_-_-_0_1')).toMatchObject({ kind: 'fen' });
  });

  it('reads FEN from a fen query parameter', () => {
    expect(parsePuzzleInput('https://lichess.org/analysis?fen=6k1/5ppp/8/8/8/8/5PPP/3R2K1%20w%20-%20-%200%201')).toEqual({
      kind: 'fen',
      fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    });
  });

  it('recognises puzzle, study and game URLs', () => {
    expect(parsePuzzleInput('https://lichess.org/training/K69di')).toEqual({ kind: 'puzzle', id: 'K69di' });
    expect(parsePuzzleInput('https://lichess.org/study/abcdEFGH/ijklMNOP')).toEqual({ kind: 'study', studyId: 'abcdEFGH', chapterId: 'ijklMNOP' });
    expect(parsePuzzleInput('https://lichess.org/q7ZvsdUF#23')).toEqual({ kind: 'game', gameId: 'q7ZvsdUF', ply: 23 });
  });

  it('rejects other hosts and unknown input', () => {
    expect(parsePuzzleInput('https://example.com/analysis/8_w')).toBeNull();
    expect(parsePuzzleInput('labas')).toBeNull();
  });
});

const PGN = '[Event "t"]\n\n1. e4 e5 2. Nf3 Nc6 *';

function fakeFetch(routes: Record<string, string>) {
  return async (url: string) => {
    const body = routes[url];
    if (body === undefined) return new Response('nf', { status: 404 });
    return new Response(body, { status: 200 });
  };
}

describe('resolveFen', () => {
  it('returns FEN input unchanged', async () => {
    const r = await resolveFen({ kind: 'fen', fen: 'x' }, fakeFetch({}));
    expect(r).toEqual({ ok: true, fen: 'x' });
  });

  it('uses puzzle.fen from the puzzle API', async () => {
    const r = await resolveFen(
      { kind: 'puzzle', id: 'abc' },
      fakeFetch({ 'https://lichess.org/api/puzzle/abc': JSON.stringify({ puzzle: { fen: 'F' }, game: { pgn: '' } }) }),
    );
    expect(r).toEqual({ ok: true, fen: 'F' });
  });

  it('falls back to replaying game.pgn up to initialPly inclusive', async () => {
    const r = await resolveFen(
      { kind: 'puzzle', id: 'abc' },
      fakeFetch({ 'https://lichess.org/api/puzzle/abc': JSON.stringify({ puzzle: { initialPly: 2 }, game: { pgn: 'e4 e5 Nf3 Nc6' } }) }),
    );
    expect(r).toEqual({ ok: true, fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2' });
  });

  it('replays a game to the requested ply', async () => {
    const r = await resolveFen({ kind: 'game', gameId: 'g1', ply: 2 }, fakeFetch({ 'https://lichess.org/game/export/g1': PGN }));
    expect(r).toEqual({ ok: true, fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2' });
  });

  it('uses the study chapter start position', async () => {
    const pgn = '[FEN "6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1"]\n[SetUp "1"]\n\n*';
    const r = await resolveFen(
      { kind: 'study', studyId: 's', chapterId: 'c' },
      fakeFetch({ 'https://lichess.org/api/study/s/c.pgn': pgn }),
    );
    expect(r).toEqual({ ok: true, fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1' });
  });

  it('reports a Lithuanian error when Lichess fails', async () => {
    const r = await resolveFen({ kind: 'puzzle', id: 'missing' }, fakeFetch({}));
    expect(r.ok).toBe(false);
  });
});
