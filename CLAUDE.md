# ŠBK Kaunas svetainė

Chess club website: public site + admin. Spec: `.scratch/sbk-svetaine/spec.md`. Glossary: `CONTEXT.md`.

## Stack

Astro 7 (SSR) on Cloudflare Workers via `@astrojs/cloudflare` 14. D1 (`env.DB`) holds everything, photos included; no R2 or Cloudflare Access, so no payment card is needed.
Bindings come from `import { env } from 'cloudflare:workers'` (not `Astro.locals.runtime`).
Custom worker entry `src/worker.ts` adds the daily retention cron.

## Layout

- `src/domain/` pure logic, unit tested in `tests/` (vitest). No I/O.
- `src/data/` D1 access: `PublicContent` (visible content only), `AdminStore`, `RegistrationStore`.
- `src/services/` I/O adapters: email (`EmailSender`), Turnstile, admin login (emailed one-time code, `AdminLogin`), photos in D1 (`MediaStore`), retention.
- `src/components/Board.astro` server-rendered SVG board from FEN (cburnett pieces in `public/pieces`).
- `migrations/` D1 schema; `scripts/seed-dev.sql` local sample data (placeholders in [BRACKETS]).

## Commands

- `npm test` - unit tests
- `npm run build` - production build
- `npm run dev` - local dev (daemonised in Astro 7: `npx astro dev stop` / `status` / `logs`), http://localhost:4321
- `npm run db:migrate:local && npm run db:seed:local` - local database
- Dev server 500 "file does not exist ... optimize deps" (after `npm i`): `npx astro dev stop && rm -rf node_modules/.vite` and start again.
- `npm run check` - astro check (needs TypeScript 5; TS 7 unsupported)
- Copy `.dev.vars.example` to `.dev.vars`; `DEV_ADMIN_EMAIL` there bypasses the admin login locally.

## Conventions

- All UI copy in Lithuanian. Never use em dash or en dash characters; use `-`. No emojis.
- Content visibility: `status = 'published' AND published_at <= now`; future date = "Suplanuotas".
- Every non-GET request must come from the same Origin (enforced in `src/middleware.ts`).
- Children's data: collect only spec fields; show "Vardas P." unless results consent (`publicChildName`).
