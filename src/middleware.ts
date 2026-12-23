import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';
import { authenticateAdmin, LOGIN_PATH } from './services/admin-auth';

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

  // The matched route is checked too, so an unusual spelling of the URL cannot slip past the path check.
  if (!isAdminPath(pathname) && !isAdminPath(context.routePattern)) {
    const response = await next();
    // The temporary address holds placeholder content and must not end up in search results.
    if (context.url.hostname.endsWith('.workers.dev')) response.headers.set('X-Robots-Tag', 'noindex');
    return response;
  }

  if (context.routePattern !== LOGIN_PATH) {
    const email = await authenticateAdmin(context.cookies, context.url, env);
    if (!email) return context.redirect(LOGIN_PATH, 303);
    context.locals.adminEmail = email;
  }
  const response = await next();
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
});
