import { createRemoteJWKSet, jwtVerify } from 'jose';

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function allowedEmails(env: Cloudflare.Env): Set<string> {
  return new Set(env.ADMIN_EMAILS.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean));
}

/**
 * Returns the admin's email or null. Cloudflare Access sits in front of /admin; we still verify its
 * JWT here so a misconfigured route (e.g. workers.dev without Access) cannot expose the admin area.
 */
export async function authenticateAdmin(request: Request, env: Cloudflare.Env): Promise<string | null> {
  // Local bypass is honoured only on localhost, so a leaked production variable cannot open /admin.
  const host = new URL(request.url).hostname;
  if (env.DEV_ADMIN_EMAIL && (host === 'localhost' || host === '127.0.0.1')) return env.DEV_ADMIN_EMAIL;

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token || !env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) return null;

  const issuer = `https://${env.ACCESS_TEAM_DOMAIN}`;
  let jwks = jwksCache.get(issuer);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
    jwksCache.set(issuer, jwks);
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer, audience: env.ACCESS_AUD });
    const email = typeof payload.email === 'string' ? payload.email.toLowerCase() : null;
    return email && allowedEmails(env).has(email) ? email : null;
  } catch {
    // Invalid or expired token: treated as unauthenticated.
    return null;
  }
}
