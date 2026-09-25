import { describe, expect, it } from 'vitest';
import { boardSquares, parseFen } from '../src/domain/fen';

const BACK_RANK = '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1';

describe('parseFen', () => {
  it('accepts a legal position and reports side to move', () => {
    const result = parseFen(BACK_RANK);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.position.sideToMove).toBe('w');
  });

  it('completes a placement-only FEN with defaults', () => {
    const result = parseFen('6k1/5ppp/8/8/8/8/5PPP/3R2K1 b');
    expect(result.ok && result.position.fen).toBe('6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1');
  });

  it('rejects garbage with a Lithuanian message', () => {
    const result = parseFen('not a fen');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/FEN/);
  });

  it('rejects a position without kings', () => {
    expect(parseFen('8/8/8/8/8/8/8/8 w - - 0 1').ok).toBe(false);
  });
});

describe('boardSquares', () => {
  const parsed = parseFen(BACK_RANK);
  if (!parsed.ok) throw new Error('fixture');

  it('lists 64 squares from a8 to h1 for white orientation', () => {
    const squares = boardSquares(parsed.position, 'w');
    expect(squares).toHaveLength(64);
    expect(squares[0].square).toBe('a8');
    expect(squares[63].square).toBe('h1');
  });

  it('flips for black orientation', () => {
    const squares = boardSquares(parsed.position, 'b');
    expect(squares[0].square).toBe('h1');
    expect(squares[63].square).toBe('a8');
  });

  it('marks a1 dark and h1 light', () => {
    const squares = boardSquares(parsed.position, 'w');
    expect(squares.find((s) => s.square === 'a1')?.isLight).toBe(false);
    expect(squares.find((s) => s.square === 'h1')?.isLight).toBe(true);
  });

  it('places pieces by colour and type', () => {
    const squares = boardSquares(parsed.position, 'w');
    expect(squares.find((s) => s.square === 'd1')?.piece).toBe('lr');
    expect(squares.find((s) => s.square === 'g8')?.piece).toBe('dk');
    expect(squares.find((s) => s.square === 'e4')?.piece).toBeUndefined();
  });
});
