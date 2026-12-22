import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { adminLogin, LOGIN_PATH, sessionCookie } from '../../services/admin-auth';

export const POST: APIRoute = async ({ cookies, url, redirect }) => {
  const token = sessionCookie.get(cookies, url);
  if (token) await adminLogin(env).endSession(token);
  sessionCookie.clear(cookies, url);
  return redirect(LOGIN_PATH, 303);
};
