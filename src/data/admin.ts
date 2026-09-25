import { toClubInfo, toCoach, toEvent, toNews, toPuzzle, toRegistration, toTrainingGroup } from './rows';
import type { ClubInfo, Registration } from './types';
import type { RegistrationInput, RegistrationStatus } from '../domain/registration';
import { CONSENT_VERSION } from '../domain/registration';

type Row = Record<string, unknown>;

/**
 * Column whitelist per content table: the single source of truth for what admin forms may write.
 * Keys are form field names, values are SQL columns.
 */
export const CONTENT_TABLES = {
  events: {
    map: toEvent,
    order: 'starts_on DESC',
    columns: {
      slug: 'slug', title: 'title', kind: 'kind', startsOn: 'starts_on', endsOn: 'ends_on', venue: 'venue',
      timeControl: 'time_control', ageGroup: 'age_group', description: 'description',
      registrationOpen: 'registration_open', regulationsUrl: 'regulations_url', resultsUrl: 'results_url',
      status: 'status', publishedAt: 'published_at',
    },
  },
  puzzles: {
    map: toPuzzle,
    order: 'published_at DESC',
    columns: {
      number: 'number', title: 'title', fen: 'fen', task: 'task', difficulty: 'difficulty',
      solutionMoves: 'solution_moves', solutionText: 'solution_text', sourceUrl: 'source_url',
      status: 'status', publishedAt: 'published_at',
    },
  },
  news: {
    map: toNews,
    order: 'published_at DESC',
    columns: {
      slug: 'slug', title: 'title', summary: 'summary', body: 'body', imageKey: 'image_key', imageAlt: 'image_alt',
      eventId: 'event_id', status: 'status', publishedAt: 'published_at',
    },
  },
  coaches: {
    map: toCoach,
    order: 'sort_order, name',
    columns: {
      name: 'name', role: 'role', photoKey: 'photo_key', bio: 'bio', sortOrder: 'sort_order',
      status: 'status', publishedAt: 'published_at',
    },
  },
  training_groups: {
    map: toTrainingGroup,
    order: 'sort_order, name',
    columns: {
      name: 'name', ageRange: 'age_range', schedule: 'schedule', price: 'price', venue: 'venue',
      coachId: 'coach_id', registrationOpen: 'registration_open', sortOrder: 'sort_order',
      status: 'status', publishedAt: 'published_at',
    },
  },
} as const;

export type ContentTable = keyof typeof CONTENT_TABLES;
type Entity<T extends ContentTable> = ReturnType<(typeof CONTENT_TABLES)[T]['map']>;
export type ContentValues = Record<string, string | number | null>;

/** Full read/write access for the admin area, including drafts and scheduled items. */
export class AdminStore {
  constructor(private readonly db: D1Database, private readonly now: () => Date = () => new Date()) {}

  async list<T extends ContentTable>(table: T): Promise<Entity<T>[]> {
    const def = CONTENT_TABLES[table];
    const { results } = await this.db.prepare(`SELECT * FROM ${table} ORDER BY ${def.order}`).all<Row>();
    return results.map((r) => def.map(r) as Entity<T>);
  }

  async get<T extends ContentTable>(table: T, id: number): Promise<Entity<T> | null> {
    const row = await this.db.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first<Row>();
    return row ? (CONTENT_TABLES[table].map(row) as Entity<T>) : null;
  }

  /** Inserts when id is undefined, otherwise updates. Returns the row id. */
  async save(table: ContentTable, id: number | undefined, values: ContentValues): Promise<number> {
    const columns = CONTENT_TABLES[table].columns as Record<string, string>;
    const entries = Object.entries(values).filter(([key]) => key in columns);
    const cols = [...entries.map(([key]) => columns[key]), 'updated_at'];
    const params = [...entries.map(([, v]) => v), this.now().toISOString()];

    if (id === undefined) {
      const placeholders = cols.map((_, i) => `?${i + 1}`).join(', ');
      const res = await this.db
        .prepare(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${placeholders}) RETURNING id`)
        .bind(...params)
        .first<{ id: number }>();
      if (!res) throw new Error(`Insert into ${table} returned no id`);
      return res.id;
    }
    const assignments = cols.map((c, i) => `${c} = ?${i + 1}`).join(', ');
    await this.db
      .prepare(`UPDATE ${table} SET ${assignments} WHERE id = ?${cols.length + 1}`)
      .bind(...params, id)
      .run();
    return id;
  }

  async remove(table: ContentTable, id: number): Promise<void> {
    await this.db.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
  }

  async nextPuzzleNumber(): Promise<number> {
    const row = await this.db.prepare('SELECT COALESCE(MAX(number), 0) + 1 AS next FROM puzzles').first<{ next: number }>();
    return row?.next ?? 1;
  }

  async slugTaken(table: 'events' | 'news', slug: string, exceptId?: number): Promise<boolean> {
    const row = await this.db
      .prepare(`SELECT 1 FROM ${table} WHERE slug = ? AND id != ?`)
      .bind(slug, exceptId ?? -1)
      .first();
    return row !== null;
  }

  /** Next published puzzle whose date is still ahead, for the dashboard warning. */
  async nextScheduledPuzzle() {
    const row = await this.db
      .prepare(`SELECT * FROM puzzles WHERE status = 'published' AND published_at > ? ORDER BY published_at LIMIT 1`)
      .bind(this.now().toISOString())
      .first<Row>();
    return row ? toPuzzle(row) : null;
  }

  async clubInfo(): Promise<ClubInfo> {
    const row = await this.db.prepare('SELECT * FROM club_info WHERE id = 1').first<Row>();
    return toClubInfo(row ?? {});
  }

  async saveClubInfo(info: ClubInfo): Promise<void> {
    await this.db
      .prepare(
        `UPDATE club_info SET about = ?1, address = ?2, phone = ?3, email = ?4, facebook_url = ?5,
         legal_name = ?6, legal_code = ?7, updated_at = ?8 WHERE id = 1`,
      )
      .bind(info.about, info.address, info.phone, info.email, info.facebookUrl, info.legalName, info.legalCode, this.now().toISOString())
      .run();
  }
}

/** Registrations: written by the public form, managed in admin. */
export class RegistrationStore {
  constructor(private readonly db: D1Database, private readonly now: () => Date = () => new Date()) {}

  async create(input: RegistrationInput): Promise<number> {
    const ts = this.now().toISOString();
    const res = await this.db
      .prepare(
        `INSERT INTO registrations (target_type, target_id, child_name, birth_year, parent_name, parent_email,
         parent_phone, notes, consent_photos, consent_results, consent_child_agrees, consent_version,
         consent_updated_at, status, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, 'new', ?13) RETURNING id`,
      )
      .bind(
        input.targetType, input.targetId, input.childName, input.birthYear, input.parentName, input.parentEmail,
        input.parentPhone, input.notes || null, Number(input.consentPhotos), Number(input.consentResults),
        Number(input.consentChildAgrees), CONSENT_VERSION, ts,
      )
      .first<{ id: number }>();
    if (!res) throw new Error('Insert into registrations returned no id');
    return res.id;
  }

  async list(filter: { status?: RegistrationStatus } = {}): Promise<Registration[]> {
    const stmt = filter.status
      ? this.db.prepare('SELECT * FROM registrations WHERE status = ? ORDER BY created_at DESC').bind(filter.status)
      : this.db.prepare('SELECT * FROM registrations ORDER BY created_at DESC');
    const { results } = await stmt.all<Row>();
    return results.map(toRegistration);
  }

  async get(id: number): Promise<Registration | null> {
    const row = await this.db.prepare('SELECT * FROM registrations WHERE id = ?').bind(id).first<Row>();
    return row ? toRegistration(row) : null;
  }

  async countNew(): Promise<number> {
    const row = await this.db.prepare(`SELECT COUNT(*) AS c FROM registrations WHERE status = 'new'`).first<{ c: number }>();
    return row?.c ?? 0;
  }

  async setStatus(id: number, status: RegistrationStatus): Promise<void> {
    await this.db.prepare('UPDATE registrations SET status = ? WHERE id = ?').bind(status, id).run();
  }

  async setConsents(id: number, consents: { photos: boolean; results: boolean }): Promise<void> {
    await this.db
      .prepare('UPDATE registrations SET consent_photos = ?, consent_results = ?, consent_updated_at = ? WHERE id = ?')
      .bind(Number(consents.photos), Number(consents.results), this.now().toISOString(), id)
      .run();
  }

  async setMembershipEnded(id: number, ended: boolean): Promise<void> {
    await this.db
      .prepare('UPDATE registrations SET membership_ended_at = ? WHERE id = ?')
      .bind(ended ? this.now().toISOString() : null, id)
      .run();
  }

  async remove(id: number): Promise<void> {
    await this.db.prepare('DELETE FROM registrations WHERE id = ?').bind(id).run();
  }

  async removeMany(ids: readonly number[]): Promise<void> {
    if (ids.length === 0) return;
    await this.db.batch(ids.map((id) => this.db.prepare('DELETE FROM registrations WHERE id = ?').bind(id)));
  }
}
