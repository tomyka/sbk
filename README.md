# ŠBK Kaunas svetainė

Šachmatų klubo ŠBK Kaunas svetainė: vieša dalis ir admin dalis (`/admin`).
Specifikacija: `.scratch/sbk-svetaine/spec.md`.

## Vietinis paleidimas

```bash
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run db:seed:local      # pavyzdiniai duomenys su [VIETOS ŽYMĖMIS]
npm run dev                # http://localhost:4321, admin: /admin
npm test
```

## Paleidimas internete (Cloudflare)

1. Susikurti Cloudflare paskyrą (nemokamas planas).
2. Sukurti išteklius ir įrašyti jų ID į `wrangler.jsonc`:
   ```bash
   npx wrangler login
   npx wrangler d1 create sbk          # database_id -> wrangler.jsonc
   npx wrangler r2 bucket create sbk-media
   npx wrangler d1 migrations apply sbk --remote
   ```
3. Turnstile: Cloudflare -> Turnstile -> sukurti valdiklį svetainės adresui.
   Site key įrašyti į `TURNSTILE_SITE_KEY` (`wrangler.jsonc`), slaptą raktą:
   `npx wrangler secret put TURNSTILE_SECRET_KEY`.
4. Admin prisijungimas: Cloudflare Zero Trust -> Access -> Applications -> Self-hosted,
   kelias `/admin*`, prisijungimo būdas One-time PIN, politika - administratorių el. paštai.
   Į `wrangler.jsonc` įrašyti `ACCESS_TEAM_DOMAIN` (pvz., `sbk.cloudflareaccess.com`),
   `ACCESS_AUD` (programos Audience tag) ir `ADMIN_EMAILS` (kableliais atskirti adresai).
   Naujas administratorius = naujas el. paštas abiejose vietose.
5. `npm run deploy`.
6. Kai bus domenas: prijungti jį prie Worker, patvirtinti Resend domeną,
   `npx wrangler secret put RESEND_API_KEY`, įrašyti `EMAIL_FROM` ir `SITE_URL`.
   Iki tol laiškai nesiunčiami (tik įrašomi į žurnalą).

`DEV_ADMIN_EMAIL` (`.dev.vars`) veikia tik adresu localhost; produkcijoje jo nenustatyti.

## Duomenų saugojimas

Kasdien 03:00 UTC Cron ištrina registracijas pagal klubo terminus:
naujas ir atmestas - po 6 mėn., patvirtintas - praėjus 1 m. po "Narystė baigta".

## Licencijos

Šachmatų figūros: Colin M.L. Burnett (cburnett), Wikimedia Commons, BSD licencija.
