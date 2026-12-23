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
   npx wrangler d1 migrations apply sbk --remote
   ```
3. Turnstile: Cloudflare -> Turnstile -> sukurti valdiklį svetainės adresui.
   Site key įrašyti į `TURNSTILE_SITE_KEY` (`wrangler.jsonc`), slaptą raktą:
   `npx wrangler secret put TURNSTILE_SECRET_KEY`.
4. Admin prisijungimas: administratorių adresus (atskirtus kableliais) įrašyti kaip slaptą reikšmę
   `npx wrangler secret put ADMIN_EMAILS` (ne į `wrangler.jsonc`, nes repozitorija vieša).
   Prisijungiama `/admin` puslapyje vienkartiniu kodu iš el. laiško, todėl būtinas veikiantis Resend (6 žingsnis).
   Pašalinus adresą iš sąrašo, jo sesijos nustoja galioti.
5. Diegimas: Cloudflare Workers Builds pats paima `main` šaką iš GitHub, paleidžia `npm run build` ir `npx wrangler deploy`.
   Rankinis būdas: `npm run deploy`. Naujas migracijas prieš diegiant pritaikyti atskirai:
   `npx wrangler d1 migrations apply sbk --remote`.
6. Kai bus domenas: prijungti jį prie Worker, patvirtinti Resend domeną,
   `npx wrangler secret put RESEND_API_KEY`, įrašyti `EMAIL_FROM` ir `SITE_URL`.
   Iki tol laiškai nesiunčiami (tik įrašomi į žurnalą), todėl ir prie admin prisijungti negalima.

`DEV_ADMIN_EMAIL` (`.dev.vars`) veikia tik adresu localhost; produkcijoje jo nenustatyti.

## Duomenų saugojimas

Kasdien 03:00 UTC Cron ištrina registracijas pagal klubo terminus:
naujas ir atmestas - po 6 mėn., patvirtintas - praėjus 1 m. po "Narystė baigta".

Nuotraukos saugomos D1 (nemokamo plano riba - 500 MB vienai bazei); naršyklė jas prieš įkeliant sumažina iki maždaug 0,5 MB.

## Licencijos

Šachmatų figūros: Colin M.L. Burnett (cburnett), Wikimedia Commons, BSD licencija.
