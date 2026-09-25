# Technologijų ir talpinimo variantai - tyrimo rezultatai

Tyrimo data: 2026-09-25. Klausimas: [01 bilietas](../issues/01-technologijos-ir-talpinimas-tyrimas.md).
Kainos ir ribos tikrintos oficialiuose kainų ir dokumentacijos puslapiuose (nuorodos prie kiekvieno teiginio ir sąraše pabaigoje). Kainos nurodytos USD, kaip jas rodo tiekėjai; 1 USD ~ 0,9 EUR, be PVM.

## Santrauka

- Biudžetą 0-10 €/mėn. realiai atitinka tik variantai, kurie nenaudoja Vercel Pro (20 $) ir Supabase Pro (25 $).
- Vercel Hobby (nemokamas) netinka: jis skirtas tik nekomercinei asmeninei veiklai, o klubo svetainė reklamuoja mokamas treniruotes.
- Rekomenduojama: **Astro (SSR) + Cloudflare Workers + D1 + R2 + savas admin + Cloudflare Access prisijungimas + Resend laiškams**. Kaina 0 €, jei telpama į Workers Free CPU ribą; kitaip 5 $/mėn. (Workers Paid).
- Atsarginis variantas, jei norisi paruoštos admin dalies: **Payload CMS ant Cloudflare Workers Paid (D1 + R2)**, 5 $/mėn.

## Kiekvieno komponento faktai

### Talpinimas

**Cloudflare Workers** ([kainos](https://developers.cloudflare.com/workers/platform/pricing/), [ribos](https://developers.cloudflare.com/workers/platform/limits/)):
- Free: 100 000 užklausų per dieną, 10 ms CPU vienai užklausai.
- Paid: min. 5 $/mėn., 10 mln. užklausų ir 30 mln. CPU ms per mėnesį įskaičiuota; CPU riba vienai užklausai numatytai 30 s.
- Statinių failų (static assets) užklausos "free and unlimited" ([šaltinis](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)).
- Cron Triggers: Free - 5 vienai paskyrai, Paid - 250 ([ribos](https://developers.cloudflare.com/workers/platform/limits/)).
- Worker dydis (nesuspaustas): 64 MiB abiejuose planuose.
- Nekomercinio naudojimo apribojimo kainų ir ribų puslapiuose nerasta.

**Vercel** ([kainos](https://vercel.com/pricing), [Hobby](https://vercel.com/docs/plans/hobby), [fair use](https://vercel.com/docs/limits/fair-use-guidelines)):
- Hobby: 100 GB Fast Data Transfer, 1 mln. funkcijų iškvietimų, 4 CPU val., 5 000 paveikslėlių transformacijų per mėnesį. Viršijus - funkcija sustabdoma iki 30 d., papildomai pirkti negalima.
- Hobby "restricted to non-commercial personal use only". Komerciniu laikomas ir "Advertising the sale of a product or service". Aukojimų prašymas - ne komercinis. Klubo mokamų treniruočių kainų skelbimas greičiausiai pakliūva į komercinį naudojimą, todėl Hobby rizikingas.
- Pro: 20 $/mėn. už vietą - viršija biudžetą.
- Cron Hobby plane: tik kartą per dieną, tikslumas ±59 min. ([šaltinis](https://vercel.com/docs/cron-jobs/usage-and-pricing)).

**Netlify** ([kainos](https://www.netlify.com/pricing/)): Free - 300 kreditų riba; Personal - 9 $/mėn. Detaliau netirta, nes neturi pranašumo prieš Cloudflare.

### Duomenų bazė

**Cloudflare D1** (SQLite) ([kainos](https://developers.cloudflare.com/d1/platform/pricing/), [ribos](https://developers.cloudflare.com/d1/platform/limits/)):
- Free: 5 mln. nuskaitytų eilučių ir 100 000 įrašytų eilučių per dieną, 5 GB iš viso, vienos DB maks. 500 MB, iki 10 DB.
- Paid: vienos DB maks. 10 GB.
- Klubo apimčiai (šimtai įrašų) ribos nepasiekiamos.

**Neon** (Postgres) ([kainos](https://neon.com/pricing)):
- Free: 0,5 GB vienam projektui, 100 CU val. per mėnesį, 5 GB egress. Užmiga po 5 min. neveiklumo (Free plane išjungti negalima). Viršijus - rašymas blokuojamas arba compute sustabdomas iki kito periodo, duomenys netrinami.

**Supabase** ([kainos](https://supabase.com/pricing)):
- Free: 500 MB DB, 1 GB failų saugykla, 5 GB egress, 50 000 MAU, 2 aktyvūs projektai, **projektas sustabdomas po 1 savaitės neveiklumo**, automatinių atsarginių kopijų nėra.
- Pro: nuo 25 $/mėn. - viršija biudžetą.
- Paveikslėlių transformacijos tik Pro ir aukščiau ([šaltinis](https://supabase.com/docs/guides/storage/serving/image-transformations)).
- Numatytasis SMTP: tik iš anksto patvirtintiems adresams, 2 laiškai per valandą, be SLA - produkcijai reikia savo SMTP ([šaltinis](https://supabase.com/docs/guides/auth/auth-smtp)).
- Supabase Cron (pg_cron) leidžia planuoti darbus nuo kas sekundės ([šaltinis](https://supabase.com/docs/guides/cron)).

### Paveikslėlių talpinimas

- **Cloudflare R2**: Free - 10 GB-mėn., 1 mln. A klasės ir 10 mln. B klasės operacijų per mėnesį, egress nemokamas ([šaltinis](https://developers.cloudflare.com/r2/pricing/)). S3 suderinamas API - lengva perkelti.
- **Vercel Blob** Hobby: 1 GB, 10 000 paprastų ir 2 000 išplėstinių operacijų, 10 GB duomenų srauto; viršijus - Blob nepasiekiamas 30 d. ([šaltinis](https://vercel.com/docs/vercel-blob/usage-and-pricing)).
- **Supabase Storage** Free: 1 GB (žr. aukščiau).

### El. laiškai (registracijos pranešimai)

- **Resend** Free: 3 000 laiškų per mėnesį, 100 per dieną, 3 domenai ([šaltinis](https://resend.com/pricing)). Klubo registracijoms pakanka. Reikia savo domeno patvirtinimo (domenas dar nepasirinktas - žr. map.md).

### Admin dalis / CMS

- **Payload CMS**: veikia ant Next.js, Postgres arba MongoDB suderinamos DB, failams - S3, Vercel Blob ir kiti adapteriai ([deployment](https://payloadcms.com/docs/production/deployment)). Integruotas prisijungimas el. paštu ir slaptažodžiu, slaptažodžio atkūrimas, bandymų ribojimas ([auth](https://payloadcms.com/docs/authentication/overview)). Publikavimas pagal grafiką: `versions.drafts.schedulePublish: true`, bet reikia veikiančio Jobs apdorojimo (cron) ([drafts](https://payloadcms.com/docs/versions/drafts)). Oficialus Cloudflare šablonas (D1 + R2) - README teigia "This can only be deployed on Paid Workers right now due to size limits" ([README](https://github.com/payloadcms/payload/blob/main/templates/with-cloudflare-d1/README.md)). Pastaba: dabartinis Workers dydžio limitas 64 MiB abiejuose planuose, tad README gali būti pasenęs, bet 10 ms CPU Free plane pilnam CMS realiai per mažai - skaičiuoti 5 $/mėn.
- **Sanity** Free: iki 20 vietų, 10 000 dokumentų, 250 000 API ir 1 mln. CDN užklausų per mėnesį, 100 GB assets. Scheduled drafts / publikavimas pagal grafiką Free plane neįeina; Growth - 15 $/vietai/mėn. ([šaltinis](https://www.sanity.io/pricing)). Duomenys laikomi Sanity debesyje - perkėlimas sunkesnis.
- **Keystatic**: turinys saugomas Git repozitorijoje; GitHub režime kiekvienam redaktoriui reikia GitHub paskyros su write teisėmis ([šaltinis](https://keystatic.com/docs/github-mode)). Keystatic Cloud leidžia dirbti be savo GitHub paskyrų, Free - iki 3 vartotojų komandai, Pro nuo 10 $/mėn.; yra Cloud Images ([šaltinis](https://keystatic.com/docs/cloud)).
- **Decap CMS**: Git pagrindu, prisijungimas per GitHub, GitLab, Bitbucket ir pan. ([šaltinis](https://decapcms.org/docs/intro/)). Ne programuotojams Git paskyros - papildomas barjeras.
- **Savas admin + Cloudflare Access**: Zero Trust Free - iki 50 vartotojų nemokamai ([Cloudflare blog](https://blog.cloudflare.com/teams-plans/)). One-time PIN būdas: administratorius įveda el. paštą, gauna kodą (galioja 10 min.), jokios kitos paskyros nereikia ([šaltinis](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/)).

## Svarbi įžvalga: publikavimas pagal grafiką

Jei vieša dalis renderinama serveryje (SSR) arba su trumpu cache, planuotas publikavimas yra tiesiog laukas `publish_at` ir sąlyga `WHERE publish_at <= now()` - jokio cron nereikia. Cron reikia tik tada, kai svetainė yra grynai statinė (reikia perbuildinti) arba kai CMS pati keičia statusą (Payload Jobs). Vercel Hobby cron (kartą per dieną, ±59 min.) tokiam scenarijui per silpnas.

## Palyginimo lentelė

| | A. Astro SSR + Cloudflare (D1, R2) + savas admin | B. Payload CMS ant Cloudflare Workers Paid | C. Next.js/Astro + Supabase + savas admin | D. Astro statinis + Keystatic Cloud + Cloudflare |
|---|---|---|---|---|
| Kaina | 0 $ (5 $ jei viršijama 10 ms CPU) | 5 $/mėn. | 0 $ (Pro 25 $ - per brangu) | 0 $ (iki 3 admin) |
| Nemokamų ribų rizika | Maža: 100k užkl./d., D1 500 MB, R2 10 GB | Maža | Vidutinė: pauzė po 7 d. neveiklumo, 1 GB failų, nėra backup | Maža, bet 3 vartotojų riba |
| Priežiūra | Vidutinė: savas CRUD kodas, bet mažai priklausomybių | Vidutinė-didelė: Payload/Next atnaujinimai, migracijos | Vidutinė: savas CRUD + Supabase konfigūracija, SMTP | Maža turiniui, bet formoms vis tiek reikia D1 + Worker |
| Publikavimas pagal grafiką | `publish_at` filtras SSR užklausoje | `schedulePublish` + Jobs per Cron Trigger | `publish_at` filtras arba pg_cron | Reikia Cron Trigger, kuris kasdien paleidžia build |
| Admin prisijungimas | Cloudflare Access One-time PIN el. paštu | Payload el. paštas + slaptažodis | Supabase Auth: magic link, slaptažodis (reikia savo SMTP) | Keystatic Cloud paskyra |
| Nuotraukų įkėlimas | R2 (savas įkėlimo endpoint) | R2 per Payload adapterį, paruošta media biblioteka | Supabase Storage (be transformacijų Free) | Keystatic Cloud Images |
| Registracijos formos | D1 + Resend | Payload kolekcija + Resend | Supabase lentelė + Resend | Atskiras Worker + D1 + Resend |
| Perkeliamumas | Geras: Astro adapteriai (Node, Vercel, Netlify), D1 = SQLite eksportas, R2 = S3 API. Access reikėtų pakeisti savu auth | Geras: Payload veikia bet kur su Postgres; D1 -> Postgres reikia migracijos | Geras: standartinis Postgres, bet Auth ir Storage susieti su Supabase | Labai geras turiniui (failai Git), formos kaip A |
| Tiksliam E dizainui | Pilna kontrolė | Pilna kontrolė (frontend savas) | Pilna kontrolė | Pilna kontrolė |

Atmesta: Vercel Hobby (nekomercinis apribojimas), Vercel Pro ir Supabase Pro (virš biudžeto), Sanity Free (nėra planuoto publikavimo, duomenys užrakinti Sanity), Decap (redaktoriams reikia Git paskyrų).

## Rekomendacija

**A variantas**: Astro su SSR ant Cloudflare Workers, D1 duomenims, R2 nuotraukoms, savas paprastas admin (5 turinio tipai ir registracijos), prisijungimas per Cloudflare Access One-time PIN (1-3 el. pašto adresai politikoje), laiškai per Resend.

Kodėl:
- 0 € pradžioje, aiškus kelias į 5 $/mėn., jei SSR viršytų 10 ms CPU. Abu variantai telpa į biudžetą.
- Planuotas publikavimas be cron - tik `publish_at` laukas.
- Administratoriams nereikia jokių paskyrų ar slaptažodžių - tik el. paštas.
- Komercinio naudojimo apribojimo nėra (skirtingai nei Vercel Hobby).
- Visas kodas savas, kaip reikalauja map.md; Claude jį parašys ir prižiūrės.

Kada rinktis B (Payload): jei paaiškės, kad admin dalyje reikia daug patogumų (juodraščių versijos, media biblioteka, turtingas teksto redaktorius), o 5 $/mėn. priimtina.

## Neišspręsti klausimai

- Ar Cloudflare Access veikia ant `workers.dev` adreso, ar reikia domeno Cloudflare DNS - tikrinti, kai bus sprendžiamas domenas.
- Resend reikalauja patvirtinto domeno - priklauso nuo domeno sprendimo.
- Paveikslėlių mažinimas: paprasčiausia mažinti naršyklėje prieš įkeliant; Cloudflare Images kainos netirtos.
- Atsarginės kopijos: `wrangler d1 export` ir R2 kopijavimas pagal grafiką - spręsti atskirai (map.md "Not yet specified").

## Šaltiniai

- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/platform/limits/
- https://developers.cloudflare.com/r2/pricing/
- https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/
- https://blog.cloudflare.com/teams-plans/
- https://vercel.com/pricing
- https://vercel.com/docs/plans/hobby
- https://vercel.com/docs/limits/fair-use-guidelines
- https://vercel.com/docs/cron-jobs/usage-and-pricing
- https://vercel.com/docs/vercel-blob/usage-and-pricing
- https://www.netlify.com/pricing/
- https://neon.com/pricing
- https://supabase.com/pricing
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/cron
- https://supabase.com/docs/guides/storage/serving/image-transformations
- https://resend.com/pricing
- https://payloadcms.com/docs/production/deployment
- https://payloadcms.com/docs/versions/drafts
- https://payloadcms.com/docs/authentication/overview
- https://github.com/payloadcms/payload/blob/main/templates/with-cloudflare-d1/README.md
- https://www.sanity.io/pricing
- https://keystatic.com/docs/github-mode
- https://keystatic.com/docs/cloud
- https://decapcms.org/docs/intro/
