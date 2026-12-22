import init from '../../migrations/0001_init.sql?raw';
import mediaAndLogin from '../../migrations/0002_media_and_admin_login.sql?raw';

/** In-memory D1 stand-in on Node's SQLite with the real migrations: only the calls the stores use. */
export function testDb(): D1Database {
  const { DatabaseSync } = (globalThis as any).process.getBuiltinModule('node:sqlite');
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(init);
  sqlite.exec(mediaAndLogin);
  const statement = (sql: string, args: unknown[] = []) => ({
    bind: (...next: unknown[]) => statement(sql, next),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    run: async () => sqlite.prepare(sql).run(...args),
  });
  return {
    prepare: (sql: string) => statement(sql),
    batch: async (list: { run(): Promise<unknown> }[]) => {
      for (const s of list) await s.run();
    },
  } as unknown as D1Database;
}
