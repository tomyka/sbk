const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(secret: string, token: string | null, ip: string | null): Promise<boolean> {
  if (!token) return false;
  const body = new FormData();
  body.set('secret', secret);
  body.set('response', token);
  if (ip) body.set('remoteip', ip);
  const response = await fetch(VERIFY_URL, { method: 'POST', body });
  if (!response.ok) throw new Error(`Turnstile verification failed: ${response.status}`);
  const result = (await response.json()) as { success: boolean };
  return result.success;
}
