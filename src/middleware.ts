import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { authenticateAdmin } from './services/admin-auth';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, origin } = context.url;

  // All forms post back to this site; a foreign Origin means a cross-site request forgery attempt.
  if (!SAFE_METHODS.has(context.request.method)) {
    const requestOrigin = context.request.headers.get('Origin');
    if (requestOrigin !== origin) return new Response('Neleistina užklausa.', { status: 403 });
  }

  if (!isAdminPath(pathname)) return next();

  const email = await authenticateAdmin(context.request, env);
  if (!email) return new Response('Prieiga tik administratoriams.', { status: 403 });
  context.locals.adminEmail = email;
  const response = await next();
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
});
