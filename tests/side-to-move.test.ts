import { describe, expect, it } from 'vitest';
import { sideToMoveLabel } from '../src/domain/side-to-move';

describe('sideToMoveLabel', () => {
  it('names the side to move', () => {
    expect(sideToMoveLabel('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1')).toBe('Baltieji ėjimas');
    expect(sideToMoveLabel('6k1/5ppp/8/8/8/8/5PPP/3R2K1 b - - 0 1')).toBe('Juodieji ėjimas');
  });

  it('rejects invalid FEN', () => {
    expect(() => sideToMoveLabel('nope')).toThrow();
  });
});
