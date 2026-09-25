import { Chess, validateFen } from 'chess.js';

export type Color = 'w' | 'b';
/** Piece code matching the files in public/pieces: colour (l/d) + type. */
export type PieceCode = `${'l' | 'd'}${'k' | 'q' | 'r' | 'b' | 'n' | 'p'}`;

export interface Position {
  readonly fen: string;
  readonly sideToMove: Color;
  readonly pieces: ReadonlyMap<string, PieceCode>;
}

export type FenResult = { ok: true; position: Position } | { ok: false; error: string };

export interface BoardSquare {
  readonly square: string;
  readonly isLight: boolean;
  readonly piece?: PieceCode;
  readonly fileLabel?: string;
  readonly rankLabel?: string;
}

const FILES = 'abcdefgh';
const DEFAULT_FEN_TAIL = ['w', '-', '-', '0', '1'];

/** Lichess and hand-typed input often omit the trailing FEN fields. */
function completeFen(input: string): string {
  const parts = input.trim().split(/\s+/);
  return [...parts, ...DEFAULT_FEN_TAIL.slice(parts.length - 1)].slice(0, 6).join(' ');
}

export function parseFen(input: string): FenResult {
  const fen = completeFen(input);
  const check = validateFen(fen);
  if (!check.ok) return { ok: false, error: `Neteisingas FEN kodas: ${check.error ?? 'nežinoma klaida'}` };

  const chess = new Chess(fen);
  const pieces = new Map<string, PieceCode>();
  for (const row of chess.board()) {
    for (const cell of row) {
      if (cell) pieces.set(cell.square, `${cell.color === 'w' ? 'l' : 'd'}${cell.type}` as PieceCode);
    }
  }
  return { ok: true, position: { fen: chess.fen(), sideToMove: chess.turn(), pieces } };
}

/** Squares in reading order (top-left first) as seen by the side at the bottom. */
export function boardSquares(position: Position, orientation: Color): BoardSquare[] {
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse();
  const bottomRank = ranks[7];
  const leftFile = files[0];

  return ranks.flatMap((rank) =>
    files.map((file) => {
      const square = `${file}${rank}`;
      return {
        square,
        isLight: (FILES.indexOf(file) + rank) % 2 === 0,
        piece: position.pieces.get(square),
        fileLabel: rank === bottomRank ? file : undefined,
        rankLabel: file === leftFile ? String(rank) : undefined,
      };
    }),
  );
}
