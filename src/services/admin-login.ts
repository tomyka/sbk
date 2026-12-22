import type { EmailSender } from './email';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
export const CODE_TTL_MINUTES = 10;
export const SESSION_DAYS = 14;
const CODE_DIGITS = 8;
const MAX_ATTEMPTS = 5;
const MAX_CODES_PER_HOUR = 5;
const MAX_CODES_PER_DAY = 15;

/** Unguessable value for a cookie; the database only ever sees its hash. */
export function newToken(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
}

function newCode(): string {
  const range = 10 ** CODE_DIGITS;
  const limit = Math.floor(2 ** 32 / range) * range;
  let n: number;
  do [n] = crypto.getRandomValues(new Uint32Array(1)); while (n >= limit);
  return String(n % range).padStart(CODE_DIGITS, '0');
}

async function sha256(text: string): Promise<string> {
  return Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))).toString('hex');
}

/**
 * Passwordless admin login. A code works only together with the request token held in the browser
 * that asked for it, so nobody else can guess at (or use up) an administrator's code.
 */
export class AdminLogin {
  private readonly admins: ReadonlySet<string>;

  constructor(
    private readonly db: D1Database,
    adminEmails: readonly string[],
    private readonly now: () => Date = () => new Date(),
  ) {
    this.admins = new Set(adminEmails.map((e) => e.toLowerCase()));
  }

  /** Silently does nothing for unknown addresses or over the rate limit: the caller must not reveal which. */
  async requestCode(rawEmail: string, requestToken: string, sender: EmailSender): Promise<void> {
    const email = rawEmail.trim().toLowerCase();
    if (!this.admins.has(email)) return;
    const now = this.now().getTime();
    const recent = await this.db
      .prepare('SELECT COUNT(*) AS day, COALESCE(SUM(created_at > ?2), 0) AS hour FROM admin_login_codes WHERE email = ?1 AND created_at > ?3')
      .bind(email, iso(now - 60 * MINUTE), iso(now - DAY))
      .first<{ day: number; hour: number }>();
    if (recent && (recent.hour >= MAX_CODES_PER_HOUR || recent.day >= MAX_CODES_PER_DAY)) {
      console.warn('admin login: code limit reached');
      return;
    }
    const code = newCode();
    await this.db
      .prepare('INSERT INTO admin_login_codes (request_hash, email, code_hash, created_at, expires_at) VALUES (?1, ?2, ?3, ?4, ?5)')
      .bind(await sha256(requestToken), email, await sha256(`${requestToken}:${code}`), iso(now), iso(now + CODE_TTL_MINUTES * MINUTE))
      .run();
    // The code stays out of the subject: subjects show on lock screens and in logs.
    await sender.send({
      to: [email],
      subject: 'ŠBK Kaunas: prisijungimo kodas',
      text: [
        `Jūsų prisijungimo kodas: ${code}`,
        '',
        `Kodas galioja ${CODE_TTL_MINUTES} min. ir tinka tik toje naršyklėje, kurioje jo paprašėte.`,
        'Jei prisijungti nebandėte, šį laišką ignoruokite ir kodo niekam nesakykite.',
      ].join('\n'),
    });
  }

  /** Returns a new session token, or null when the code is wrong, used, expired or out of attempts. */
  async verifyCode(requestToken: string, rawCode: string): Promise<string | null> {
    const now = this.now().getTime();
    const requestHash = await sha256(requestToken);
    // Counting the attempt and reading the row is one statement, so parallel guesses cannot exceed the limit.
    const row = await this.db
      .prepare('UPDATE admin_login_codes SET attempts = attempts + 1 WHERE request_hash = ?1 AND attempts < ?2 AND expires_at > ?3 RETURNING email, code_hash')
      .bind(requestHash, MAX_ATTEMPTS, iso(now))
      .first<{ email: string; code_hash: string }>();
    // Both sides are hashes over a secret token, so comparison timing reveals nothing useful.
    if (!row || row.code_hash !== (await sha256(`${requestToken}:${rawCode.replace(/\s/g, '')}`))) return null;
    if (!this.admins.has(row.email)) return null;

    const token = newToken();
    await this.db.batch([
      this.db.prepare('UPDATE admin_login_codes SET attempts = ?2 WHERE request_hash = ?1').bind(requestHash, MAX_ATTEMPTS),
      this.db
        .prepare('INSERT INTO admin_sessions (token_hash, email, created_at, expires_at) VALUES (?1, ?2, ?3, ?4)')
        .bind(await sha256(token), row.email, iso(now), iso(now + SESSION_DAYS * DAY)),
    ]);
    return token;
  }

  /** Removing an address from ADMIN_EMAILS ends its sessions at once. */
  async sessionEmail(token: string | undefined): Promise<string | null> {
    if (!token) return null;
    const row = await this.db
      .prepare('SELECT email FROM admin_sessions WHERE token_hash = ?1 AND expires_at > ?2')
      .bind(await sha256(token), this.now().toISOString())
      .first<{ email: string }>();
    return row && this.admins.has(row.email) ? row.email : null;
  }

  async endSession(token: string): Promise<void> {
    await this.db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?1').bind(await sha256(token)).run();
  }

  async purgeExpired(): Promise<void> {
    const now = this.now().getTime();
    await this.db.batch([
      this.db.prepare('DELETE FROM admin_login_codes WHERE created_at <= ?1').bind(iso(now - DAY)),
      this.db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?1').bind(iso(now)),
    ]);
  }
}

const iso = (ms: number) => new Date(ms).toISOString();
