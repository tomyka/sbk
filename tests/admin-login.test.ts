import { beforeEach, describe, expect, it } from 'vitest';
import { AdminLogin } from '../src/services/admin-login';
import type { EmailMessage } from '../src/services/email';
import { testDb } from './helpers/d1';

const ADMIN = 'admin@x.lt';
let db: D1Database;
let clock: Date;
let sent: EmailMessage[];
let login: AdminLogin;
const sender = { send: async (m: EmailMessage) => void sent.push(m) };
const pass = (minutes: number) => (clock = new Date(clock.getTime() + minutes * 60_000));
const lastCode = () => sent.at(-1)!.text.match(/\d{8}/)![0];
const wrong = (code: string) => (code === '00000000' ? '11111111' : '00000000');

beforeEach(() => {
  db = testDb();
  clock = new Date('2027-01-01T10:00:00Z');
  sent = [];
  login = new AdminLogin(db, ['Admin@x.lt', 'b@x.lt'], () => clock);
});

async function signIn(): Promise<string> {
  await login.requestCode(ADMIN, 'browser', sender);
  return (await login.verifyCode('browser', lastCode()))!;
}

describe('AdminLogin', () => {
  it('logs an administrator in with the emailed code', async () => {
    await login.requestCode(' ADMIN@x.lt ', 'browser', sender);
    expect(sent[0].to).toEqual([ADMIN]);
    expect(sent[0].subject).not.toMatch(/\d/);
    const code = lastCode();
    const session = await login.verifyCode('browser', `${code.slice(0, 4)} ${code.slice(4)}`);
    expect(await login.sessionEmail(session!)).toBe(ADMIN);
  });

  it('sends nothing to other addresses', async () => {
    await login.requestCode('stranger@x.lt', 'browser', sender);
    expect(sent).toHaveLength(0);
  });

  it('accepts a code once, and only in the browser that asked for it', async () => {
    await login.requestCode(ADMIN, 'browser', sender);
    expect(await login.verifyCode('other', lastCode())).toBeNull();
    expect(await login.verifyCode('browser', lastCode())).not.toBeNull();
    expect(await login.verifyCode('browser', lastCode())).toBeNull();
  });

  it('refuses the right code after five wrong ones, even in parallel', async () => {
    await login.requestCode(ADMIN, 'browser', sender);
    const code = lastCode();
    await Promise.all(Array.from({ length: 5 }, () => login.verifyCode('browser', wrong(code))));
    expect(await login.verifyCode('browser', code)).toBeNull();
  });

  it('expires codes after ten minutes', async () => {
    await login.requestCode(ADMIN, 'browser', sender);
    pass(10);
    expect(await login.verifyCode('browser', lastCode())).toBeNull();
  });

  it('limits codes to five an hour and fifteen a day per address', async () => {
    for (let i = 0; i < 7; i++) await login.requestCode(ADMIN, `h${i}`, sender);
    expect(sent).toHaveLength(5);
    await login.requestCode('b@x.lt', 'b', sender);
    expect(sent).toHaveLength(6);
    for (let hour = 0; hour < 4; hour++) {
      pass(61);
      for (let i = 0; i < 5; i++) await login.requestCode(ADMIN, `d${hour}-${i}`, sender);
    }
    expect(sent.filter((m) => m.to[0] === ADMIN)).toHaveLength(15);
  });

  it('ends sessions on logout, after 14 days, and when the address stops being an administrator', async () => {
    const a = await signIn();
    expect(await new AdminLogin(db, ['b@x.lt'], () => clock).sessionEmail(a)).toBeNull();
    await login.endSession(a);
    expect(await login.sessionEmail(a)).toBeNull();
    const session = await login.requestCode(ADMIN, 'second', sender).then(() => login.verifyCode('second', lastCode()));
    expect(await login.sessionEmail(session!)).toBe(ADMIN);
    pass(14 * 24 * 60);
    expect(await login.sessionEmail(session!)).toBeNull();
  });

  it('stores only hashes and purges what has expired', async () => {
    const session = await signIn();
    const dump = async () =>
      JSON.stringify([(await db.prepare('SELECT * FROM admin_sessions').all()).results, (await db.prepare('SELECT * FROM admin_login_codes').all()).results]);
    expect(await dump()).not.toContain(session);
    expect(await dump()).not.toContain(lastCode());
    pass(15 * 24 * 60);
    await login.purgeExpired();
    expect(await dump()).toBe('[[],[]]');
  });

  it('rejects missing and unknown session tokens', async () => {
    expect(await login.sessionEmail(undefined)).toBeNull();
    expect(await login.sessionEmail('')).toBeNull();
    expect(await login.sessionEmail('made-up')).toBeNull();
  });
});
