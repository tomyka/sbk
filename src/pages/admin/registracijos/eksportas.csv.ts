import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { AdminStore, RegistrationStore } from '../../../data/admin';
import { loadRegistrationTargets } from '../../../data/registration-targets';
import { csvFilename, filterRegistrations, parseRegistrationFilter, registrationCsv } from '../../../domain/registration-admin';

export const GET: APIRoute = async ({ url }) => {
  const filter = parseRegistrationFilter(url.searchParams);
  const [targets, all] = await Promise.all([
    loadRegistrationTargets(new AdminStore(env.DB)),
    new RegistrationStore(env.DB).list({ status: filter.status }),
  ]);
  const csv = registrationCsv(filterRegistrations(all, filter), targets.nameOf);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${csvFilename(new Date())}"`,
    },
  });
};
