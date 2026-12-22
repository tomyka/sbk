# ŠBK Kaunas svetainė - specifikacija (1 versija)

Planas: [map.md](map.md). Terminai: [CONTEXT.md](../../CONTEXT.md). Dizainas: [5 - Šachmatų skiltis](dizaino-kryptis.md), prototipas https://claude.ai/artifact/1gR7MBvEHSoFZMg56fsw64 (5 variantas).

## Tikslas

Vieša svetainė vaikų tėvams ir klubo nariams: informacija apie klubą, treniruotes, varžybas, naujienas ir reguliariai skelbiami šachmatų uždaviniai. Admin dalis, kurioje 1-3 administratoriai be programavimo valdo visą turinį ir registracijas.

## Technologijos

| Sritis | Sprendimas |
|---|---|
| Karkasas | Astro, SSR (`output: "server"`), `@astrojs/cloudflare` adapteris |
| Talpinimas | Cloudflare Workers (Free, jei viršijama CPU riba - Workers Paid 5 USD/mėn.) |
| Duomenys | Cloudflare D1 (SQLite), migracijos `migrations/*.sql` |
| Nuotraukos | D1 lentelė `media` (base64), rodomos per `/media/<key>`; mažinamos naršyklėje prieš įkeliant (max 1600 px, apie 0,5 MB). R2 atsisakyta, nes reikalauja mokėjimo kortelės |
| Admin prisijungimas | Savas: 8 skaitmenų vienkartinis kodas el. paštu (galioja 10 min., 5 bandymai, susietas su naršykle), sesija 14 d., adresai pagal `ADMIN_EMAILS`. Cloudflare Access atsisakyta, nes reikalauja mokėjimo duomenų |
| Laiškai | Resend per `EmailSender` sąsają; kol nėra domeno - `LogEmailSender` (tik žurnalas) |
| Šlamštas | Cloudflare Turnstile registracijos formoje (vietinėje aplinkoje - testiniai raktai) |
| FEN | `chess.js` (BSD-2) tikrinimui ir Lichess partijų/studijų PGN pervaidinimui |
| Lenta | Savas SVG generatorius serveryje, cburnett figūros (Wikimedia Commons, BSD), autoriaus nurodymas puslapio apačioje |
| Šriftai | Newsreader, Libre Franklin - talpinami savame serveryje (`@fontsource`), ne Google Fonts (BDAR) |
| Testai | Vitest: domeno logika (FEN, Lichess nuorodos, lenta, publikavimas, validacija, saugojimo terminai) |

Slapukai: tik būtini (admin prisijungimo). Analitikos pirmoje versijoje nėra, todėl slapukų juostos nereikia.

## Turinio modelis

Kiekvienas turinio įrašas turi `status` (`draft` | `published`) ir `published_at`. Viešai rodomas tik `status = published` ir `published_at <= dabar`. Paskelbtas įrašas su ateities data = **suplanuotas**. Archyvo būsenos nėra.

### Varžybos (`events`)
- `title`* , `slug`* (automatinis iš pavadinimo ir datos, unikalus)
- `kind`* - `club` (klubo varžybos) | `external` (kitos varžybos Lietuvoje)
- `starts_on`* , `ends_on`
- `venue`*
- `time_control` - `classical` | `rapid` | `blitz` | tuščia
- `age_group`, `description`
- `registration_open` (taip / ne; tik `club`)
- `regulations_url`, `results_url` (chess-results.com)

### Uždavinys (`puzzles`)
- `number`* (automatinis, didėjantis)
- `title`
- `fen`* (patikrintas chess.js), `side_to_move` išvedamas iš FEN
- `task`* (pvz., "Matas 2 ėjimais")
- `difficulty`* - `beginner` (Pradedantiesiems) | `intermediate` (Vidutinis) | `advanced` (Pažengusiems)
- `solution_moves`* (pvz., "1. Bd8#"), `solution_text`
- `source_url` (Lichess)
- `published_at`* (planavimui)

Įvedimas: administratorius įklijuoja FEN arba Lichess nuorodą. Palaikomi formatai: `/analysis/<fen>`, `/editor/<fen>`, `?fen=` (FEN URL'e, `_` keičiamas tarpu); `/training/<id>` (Lichess API `GET /api/puzzle/<id>`, `puzzle.fen`, atsarginis kelias - `game.pgn` iki `initialPly`); `/study/<id>/<chapter>` (`/api/study/<id>/<chapter>.pgn`); partija `/<gameId>` su `#<ply>` (`/game/export/<id>`). FEN gaunamas išsaugant ir laikomas DB.

### Naujiena (`news`)
- `title`* , `slug`*
- `published_at`*
- `summary`* , `body` (paprastas tekstas su pastraipomis; Markdown pagrindai)
- `image_key` (`media` lentelė), `image_alt`
- `event_id` (neprivaloma, susietos varžybos)

### Treniruočių grupė (`training_groups`)
- `name`* (pvz., "Vaikai 8-12 m."), `age_range`
- `schedule`* (laisvas tekstas, pvz., "Pr, Tr 17:00-18:30")
- `price`* (tekstas, pvz., "40 €/mėn.")
- `venue`, `coach_id`
- `registration_open` (taip / ne)
- `sort_order`

### Treneris (`coaches`)
- `name`* , `role`* , `photo_key`, `bio`, `sort_order`

### Klubo informacija (`club_info`, vienas įrašas)
- `about`, `address`, `phone`, `email`, `facebook_url`, `legal_name`, `legal_code` (privatumo politikai)

### Registracija (`registrations`)
- `target_type`* - `training` | `event`; `target_id`*
- `child_name`* , `birth_year`*
- `parent_name`* , `parent_email`* , `parent_phone`*
- `is_guardian`* (langelis "Esu vaiko tėvas, motina ar globėjas")
- `notes` (su įspėjimu nerašyti sveikatos informacijos)
- `consent_photos` , `consent_results` (atskiri, nepažymėti pagal nutylėjimą), `consent_child_agrees` (14-17 m.), `consent_version`, `consent_updated_at`
- `status` - `new` | `confirmed` | `rejected`
- `membership_ended_at` (administratorius pažymi, kai narystė baigta)
- `created_at`

Registracija yra ne turinys: jos neturi `draft/published`.

## Vieša dalis

| Adresas | Turinys |
|---|---|
| `/` | Hero, apie klubą (trumpai), treniruočių grupės, 3 artėjančios varžybos, savaitės uždavinys (naujausias paskelbtas), 3 naujienos, kontaktai |
| `/apie` | Klubo aprašymas ir treneriai |
| `/treniruotes` | Grupės, laikas, kaina, nuoroda į registraciją |
| `/varzybos` | Artėjančios (numatyta) / Praėjusios; filtras Klubo / Visos. Tuščia: "Artėjančių varžybų nėra" + nuoroda į praėjusias |
| `/varzybos/<slug>` | Varžybų aprašas, nuostatai, rezultatai, registracija (jei įjungta) |
| `/uzdaviniai` | Sąrašas nuo naujausio, filtras pagal sunkumą |
| `/uzdaviniai/<nr>` | Lenta, užduotis, "Rodyti atsakymą" (veikia be JS per `<details>`), ankstesni uždaviniai |
| `/naujienos`, `/naujienos/<slug>` | Sąrašas ir viena naujiena |
| `/parama` | 1,2 % GPM paramos skyrimas: gavėjo duomenys, FR0512 pildymo žingsniai, terminai |
| `/kontaktai` | Adresas, telefonas, el. paštas, Facebook |
| `/registracija` | Forma (`?grupe=<id>` arba `?varzybos=<id>` iš anksto parenka tikslą) |
| `/privatumas` | Privatumo politika |

Lentos orientacija - pagal ėjimo pusę. Užrašas "Baltieji ėjimas" / "Juodieji ėjimas".
Rezultatuose ir nuotraukų aprašuose be `consent_results` rodoma "Vardas P.".

Dizainas: laikraščio išvaizda - popierius `#EFF0EE`, rašalas `#161616`, tamsiai raudona nuorodoms `#9A1B1B`; Newsreader (antraštės ir tekstas) + Libre Franklin (navigacija, datos, mygtukai); viršuje laikraščio antraštė „Kauno šachmatai“ su dviguba linija, pradžioje pagrindinė naujiena ir uždavinys šone, plonos linijos vietoj spalvotų blokų, nespalvotos nuotraukos. Mobilus pirmiausia, kontrastas 4,5:1, lietimo taikiniai >= 44 px.

## Admin dalis (`/admin`)

- Prisijungimas: vienkartinis kodas el. paštu. Naujus administratorius prideda svetainės prižiūrėtojas (`ADMIN_EMAILS`).
- Pradžios ekranas: naujos registracijos (skaičius ir sąrašas), kitas suplanuotas uždavinys arba įspėjimas "Suplanuotų uždavinių nėra", artėjančios varžybos.
- Kiekvienam turinio tipui: sąrašas su būsena (Juodraštis / Suplanuotas / Paskelbtas), kūrimas, redagavimas, peržiūra (skiltis „Peržiūra“ redagavimo puslapyje, pvz., uždavinio lenta), trynimas su patvirtinimu.
- Uždavinio forma: FEN arba Lichess nuoroda -> serveris išgauna FEN, patikrina, parodo lentos peržiūrą; klaidos atveju aiškus pranešimas.
- Registracijos: sąrašas su filtru pagal būseną ir tikslą, būsenos keitimas, sutikimų keitimas (atšaukimas), "Narystė baigta", trynimas, CSV eksportas.
- Klubo informacija: vienas redagavimo langas.

## Registracijos eiga

1. Tėvas / globėjas užpildo formą, praeina Turnstile.
2. Serveris patikrina laukus (gimimo metai 1990 - einami metai; el. paštas; telefonas; tikslas egzistuoja ir registracija jam įjungta).
3. Išsaugoma `status = new`.
4. Registruojančiajam - patvirtinimo laiškas; administratoriams - pranešimas su minimalia informacija (vaiko vardas, tikslas, nuoroda į admin).
5. Sėkmės puslapis.

Sutikimų tekstai versijuojami (`consent_version`, pvz., `2026-09`). Vaiko amžius skaičiuojamas iš gimimo metų: jei 14-17 m., rodomas papildomas langelis "Vaikas su tuo sutinka" ir jis privalomas, jei pažymėtas bent vienas sutikimas.

Saugojimas (vykdo kasdienis Cron Trigger):
- `new` ir `rejected` - trinamos po 6 mėn. nuo `created_at`;
- `confirmed` su `membership_ended_at` - trinamos po 1 m. nuo tos datos.

## Pirmoje versijoje nėra

Anglų kalba, interaktyvūs uždaviniai, el. pašto prenumerata, narių paskyros, mokėjimai internetu, "Importuoti iš LŠF", nuotraukų galerijos, vizualus lentos redaktorius, analitika.

## Atviri dalykai prieš paleidimą

- Domenas ir el. paštas (Resend reikalauja patvirtinto domeno).
- Cloudflare paskyra, D1, Turnstile raktai, Resend (be jo neveikia admin prisijungimas).
- Klubo juridiniai duomenys privatumo politikai; tekstus verta parodyti teisininkui.
- Tikras turinys: aprašymas, nuotraukos, kainos, tvarkaraštis.
