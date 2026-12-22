import type { AstroCookies } from 'astro';
import { AdminLogin, CODE_TTL_MINUTES, SESSION_DAYS } from './admin-login';
import { parseAdminEmails } from './registration-mail';

export const LOGIN_PATH = '/admin/prisijungti';

export const adminLogin = (env: Cloudflare.Env) => new AdminLogin(env.DB, parseAdminEmails(env.ADMIN_EMAILS));

// Browsers accept the __Host- prefix only with Secure, which local http does not have.
const cookieName = (url: URL, name: string) => (url.protocol === 'https:' ? `__Host-${name}` : name);
const cookieOptions = (url: URL) =>
  ({ path: '/', httpOnly: true, secure: url.protocol === 'https:', sameSite: 'lax' }) as const;

function cookie(name: string, maxAge: number) {
  return {
    get: (cookies: AstroCookies, url: URL) => cookies.get(cookieName(url, name))?.value,
    set: (cookies: AstroCookies, url: URL, value: string) =>
      cookies.set(cookieName(url, name), value, { ...cookieOptions(url), maxAge }),
    clear: (cookies: AstroCookies, url: URL) => cookies.delete(cookieName(url, name), cookieOptions(url)),
  };
}

export const sessionCookie = cookie('sbk_admin', SESSION_DAYS * 24 * 60 * 60);
/** Ties a login code to the browser that asked for it. */
export const loginRequestCookie = cookie('sbk_login', CODE_TTL_MINUTES * 60);

export async function authenticateAdmin(cookies: AstroCookies, url: URL, env: Cloudflare.Env): Promise<string | null> {
  // Local bypass is honoured only on localhost, so a leaked production variable cannot open /admin.
  if (env.DEV_ADMIN_EMAIL && (url.hostname === 'localhost' || url.hostname === '127.0.0.1')) return env.DEV_ADMIN_EMAIL;
  return adminLogin(env).sessionEmail(sessionCookie.get(cookies, url));
}
