import { parseFen } from './fen';

/** Label shown with a puzzle diagram, matching the board orientation. */
export function sideToMoveLabel(fen: string): string {
  const parsed = parseFen(fen);
  if (!parsed.ok) throw new Error(parsed.error);
  return parsed.position.sideToMove === 'w' ? 'Baltieji ėjimas' : 'Juodieji ėjimas';
}
