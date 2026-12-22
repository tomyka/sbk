import { handle } from '@astrojs/cloudflare/handler';
import { adminLogin } from './services/admin-auth';
import { purgeExpiredRegistrations } from './services/retention';

export default {
  async fetch(request, env, ctx) {
    return handle(request, env, ctx);
  },
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(
      purgeExpiredRegistrations(env.DB, new Date()).then((count) => console.log(`retention: removed ${count} registrations`)),
    );
    ctx.waitUntil(adminLogin(env).purgeExpired());
  },
} satisfies ExportedHandler<Cloudflare.Env>;
