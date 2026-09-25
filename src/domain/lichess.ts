import { Chess } from 'chess.js';

export type PuzzleSource =
  | { kind: 'fen'; fen: string }
  | { kind: 'puzzle'; id: string }
  | { kind: 'study'; studyId: string; chapterId: string }
  | { kind: 'game'; gameId: string; ply?: number };

export type FenFetchResult = { ok: true; fen: string } | { ok: false; error: string };
export type Fetcher = (url: string) => Promise<Response>;

const LICHESS = 'https://lichess.org';
const FEN_SHAPE = /^[1-8pnbrqkPNBRQK]+(\/[1-8pnbrqkPNBRQK]+){7}(\s|$)/;

export function parsePuzzleInput(raw: string): PuzzleSource | null {
  const input = raw.trim();
  if (FEN_SHAPE.test(input)) return { kind: 'fen', fen: input };

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }
  if (url.hostname !== 'lichess.org' && url.hostname !== 'www.lichess.org') return null;

  const queryFen = url.searchParams.get('fen');
  if (queryFen) return { kind: 'fen', fen: queryFen.replace(/_/g, ' ') };

  const path = decodeURIComponent(url.pathname);
  const fenPath = path.match(/^\/(?:analysis|editor)\/(?:standard\/)?(.+)$/);
  if (fenPath) return { kind: 'fen', fen: fenPath[1].replace(/_/g, ' ') };

  const puzzle = path.match(/^\/training\/([A-Za-z0-9]+)$/);
  if (puzzle) return { kind: 'puzzle', id: puzzle[1] };

  const study = path.match(/^\/study\/([A-Za-z0-9]{8})\/([A-Za-z0-9]{8})$/);
  if (study) return { kind: 'study', studyId: study[1], chapterId: study[2] };

  const game = path.match(/^\/([A-Za-z0-9]{8})(?:[A-Za-z0-9]{4})?(?:\/(?:white|black))?$/);
  if (game) {
    const ply = Number.parseInt(url.hash.slice(1), 10);
    return Number.isFinite(ply) ? { kind: 'game', gameId: game[1], ply } : { kind: 'game', gameId: game[1] };
  }
  return null;
}

/** Replays `plies` half-moves of a PGN (all when undefined) and returns the resulting FEN. */
function fenAfterPlies(pgn: string, plies?: number): string {
  const full = new Chess();
  full.loadPgn(pgn);
  const moves = full.history();
  const header = full.getHeaders();
  const replay = new Chess(header.FEN);
  for (const move of moves.slice(0, plies ?? moves.length)) replay.move(move);
  return replay.fen();
}

async function fetchText(fetcher: Fetcher, url: string): Promise<string | null> {
  const response = await fetcher(url);
  return response.ok ? response.text() : null;
}

const FAILED = { ok: false as const, error: 'Nepavyko gauti pozicijos iš Lichess. Patikrinkite nuorodą arba įklijuokite FEN.' };

export async function resolveFen(source: PuzzleSource, fetcher: Fetcher): Promise<FenFetchResult> {
  try {
    switch (source.kind) {
      case 'fen':
        return { ok: true, fen: source.fen };
      case 'puzzle': {
        const body = await fetchText(fetcher, `${LICHESS}/api/puzzle/${source.id}`);
        if (!body) return FAILED;
        const data = JSON.parse(body) as { puzzle?: { fen?: string; initialPly?: number }; game?: { pgn?: string } };
        if (data.puzzle?.fen) return { ok: true, fen: data.puzzle.fen };
        if (data.game?.pgn && data.puzzle?.initialPly !== undefined) {
          return { ok: true, fen: fenAfterPlies(data.game.pgn, data.puzzle.initialPly + 1) };
        }
        return FAILED;
      }
      case 'study': {
        const pgn = await fetchText(fetcher, `${LICHESS}/api/study/${source.studyId}/${source.chapterId}.pgn`);
        return pgn ? { ok: true, fen: fenAfterPlies(pgn, 0) } : FAILED;
      }
      case 'game': {
        const pgn = await fetchText(fetcher, `${LICHESS}/game/export/${source.gameId}`);
        return pgn ? { ok: true, fen: fenAfterPlies(pgn, source.ply) } : FAILED;
      }
    }
  } catch {
    // Malformed PGN/JSON from Lichess surfaces as the same user-facing error.
    return FAILED;
  }
}
