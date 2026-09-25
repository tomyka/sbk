import { RegistrationStore } from '../data/admin';
import { isRetentionExpired } from '../domain/registration';

export async function purgeExpiredRegistrations(db: D1Database, now: Date): Promise<number> {
  const store = new RegistrationStore(db, () => now);
  const expired = (await store.list()).filter((r) => isRetentionExpired(r, now)).map((r) => r.id);
  await store.removeMany(expired);
  return expired.length;
}
