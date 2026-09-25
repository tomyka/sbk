import { toClubInfo, toCoach, toEvent, toNews, toPuzzle, toTrainingGroup } from './rows';
import type { ChessEvent, ClubInfo, Coach, Difficulty, NewsItem, Puzzle, TrainingGroup } from './types';

type Row = Record<string, unknown>;

/** Published and not scheduled into the future. */
const VISIBLE = `status = 'published' AND published_at <= ?1`;

async function all<T>(stmt: D1PreparedStatement, map: (r: Row) => T): Promise<T[]> {
  const { results } = await stmt.all<Row>();
  return results.map(map);
}

async function first<T>(stmt: D1PreparedStatement, map: (r: Row) => T): Promise<T | null> {
  const row = await stmt.first<Row>();
  return row ? map(row) : null;
}

/** Read access for the public site: only visible content. */
export class PublicContent {
  private readonly now: string;

  constructor(private readonly db: D1Database, now: Date) {
    this.now = now.toISOString();
  }

  upcomingEvents(opts: { clubOnly: boolean; limit?: number }): Promise<ChessEvent[]> {
    const today = this.now.slice(0, 10);
    return all(
      this.db
        .prepare(
          `SELECT * FROM events WHERE ${VISIBLE} AND COALESCE(ends_on, starts_on) >= ?2
           ${opts.clubOnly ? `AND kind = 'club'` : ''} ORDER BY starts_on ASC LIMIT ?3`,
        )
        .bind(this.now, today, opts.limit ?? 100),
      toEvent,
    );
  }

  pastEvents(opts: { clubOnly: boolean; limit?: number }): Promise<ChessEvent[]> {
    const today = this.now.slice(0, 10);
    return all(
      this.db
        .prepare(
          `SELECT * FROM events WHERE ${VISIBLE} AND COALESCE(ends_on, starts_on) < ?2
           ${opts.clubOnly ? `AND kind = 'club'` : ''} ORDER BY starts_on DESC LIMIT ?3`,
        )
        .bind(this.now, today, opts.limit ?? 100),
      toEvent,
    );
  }

  eventBySlug(slug: string): Promise<ChessEvent | null> {
    return first(this.db.prepare(`SELECT * FROM events WHERE ${VISIBLE} AND slug = ?2`).bind(this.now, slug), toEvent);
  }

  eventById(id: number): Promise<ChessEvent | null> {
    return first(this.db.prepare(`SELECT * FROM events WHERE ${VISIBLE} AND id = ?2`).bind(this.now, id), toEvent);
  }

  puzzles(opts: { difficulty?: Difficulty; limit?: number } = {}): Promise<Puzzle[]> {
    return all(
      this.db
        .prepare(
          `SELECT * FROM puzzles WHERE ${VISIBLE} ${opts.difficulty ? 'AND difficulty = ?3' : ''}
           ORDER BY published_at DESC LIMIT ?2`,
        )
        .bind(...[this.now, opts.limit ?? 200, ...(opts.difficulty ? [opts.difficulty] : [])]),
      toPuzzle,
    );
  }

  latestPuzzle(): Promise<Puzzle | null> {
    return first(this.db.prepare(`SELECT * FROM puzzles WHERE ${VISIBLE} ORDER BY published_at DESC LIMIT 1`).bind(this.now), toPuzzle);
  }

  puzzleByNumber(num: number): Promise<Puzzle | null> {
    return first(this.db.prepare(`SELECT * FROM puzzles WHERE ${VISIBLE} AND number = ?2`).bind(this.now, num), toPuzzle);
  }

  news(limit = 50): Promise<NewsItem[]> {
    return all(this.db.prepare(`SELECT * FROM news WHERE ${VISIBLE} ORDER BY published_at DESC LIMIT ?2`).bind(this.now, limit), toNews);
  }

  newsBySlug(slug: string): Promise<NewsItem | null> {
    return first(this.db.prepare(`SELECT * FROM news WHERE ${VISIBLE} AND slug = ?2`).bind(this.now, slug), toNews);
  }

  coaches(): Promise<Coach[]> {
    return all(this.db.prepare(`SELECT * FROM coaches WHERE ${VISIBLE} ORDER BY sort_order, name`).bind(this.now), toCoach);
  }

  trainingGroups(): Promise<TrainingGroup[]> {
    return all(this.db.prepare(`SELECT * FROM training_groups WHERE ${VISIBLE} ORDER BY sort_order, name`).bind(this.now), toTrainingGroup);
  }

  trainingGroupById(id: number): Promise<TrainingGroup | null> {
    return first(this.db.prepare(`SELECT * FROM training_groups WHERE ${VISIBLE} AND id = ?2`).bind(this.now, id), toTrainingGroup);
  }

  clubInfo(): Promise<ClubInfo> {
    return first(this.db.prepare('SELECT * FROM club_info WHERE id = 1'), toClubInfo).then(
      (info) => info ?? toClubInfo({}),
    );
  }
}
