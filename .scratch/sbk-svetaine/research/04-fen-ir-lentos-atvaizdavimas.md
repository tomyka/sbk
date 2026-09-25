# FEN ir Lichess nuorodų apdorojimas, lentos atvaizdavimas

Tyrimas ticketui [04](../issues/04-fen-ir-lentos-atvaizdavimas-tyrimas.md). Data: 2026-09-25.
Šaltiniai - pirminiai (Lichess API OpenAPI spec, lila kodas ir `COPYING.md`, bibliotekų repo ir `LICENSE`, npm registry). Kai kurie teiginiai patikrinti gyvai (`curl`, `node`), tai pažymėta "patikrinta".

## Santrauka

- Administratorius įveda FEN arba Lichess nuorodą. Serveris nuorodą atpažįsta pagal kelią ir **vieną kartą, išsaugojimo metu** gauna FEN (iš URL arba per Lichess API), validuoja su chess.js ir išsaugo FEN duomenų bazėje. Rodymo metu Lichess nekviečiamas.
- Statinei lentai rekomenduojama **SVG generuoti pačiam serveryje** (apie 100 eilučių, be priklausomybių) arba naudoti **cm-chessboard** (MIT) view-only režimu.
- FEN validavimui ir PGN pervaidinimui - **chess.js** (BSD-2-Clause).
- Figūros - **cburnett** iš Wikimedia Commons (galima pasirinkti BSD licenciją) arba cm-chessboard `standard.svg` (CC BY-SA 3.0, reikia nurodyti autorių). Vengti NC licencijų rinkinių (staunty ir pan.), nes jų komercinis naudojimas draudžiamas.
- Interaktyviems uždaviniams vėliau: cm-chessboard + chess.js (abu leistinos licencijos). chessground (GPL-3.0) tinka tik jei svetainės kodas bus atviras pagal GPL.

## 1. Lichess nuorodų formatai ir FEN išgavimas

Maršrutai paimti iš lila `conf/routes` (https://github.com/lichess-org/lila/blob/master/conf/routes), API - iš OpenAPI spec (https://github.com/lichess-org/api/blob/master/doc/specs/lichess-api.yaml, dokumentacija https://lichess.org/api).

| Formatas | Pavyzdys | Kaip gauti FEN | API reikia? |
|---|---|---|---|
| Analizės lenta su FEN | `lichess.org/analysis/standard/<fen>` arba `lichess.org/analysis/<fen>` | FEN yra pačiame URL. URL-decode, `_` pakeisti tarpu | Ne |
| Analizė su `?fen=` | `lichess.org/analysis?fen=<fen>` | Paimti query parametrą `fen`, tas pats valymas | Ne |
| Lentos redaktorius | `lichess.org/editor/<fen>` | FEN URL kelyje, tas pats valymas | Ne |
| Uždavinys (puzzle) | `lichess.org/training/<id>` (id - 5 simboliai), `lichess.org/training/<tema>/<id>` | `GET https://lichess.org/api/puzzle/<id>` -> `puzzle.fen` | Taip |
| Studijos skyrius | `lichess.org/study/<studyId>/<chapterId>` (po 8 simbolius) | `GET https://lichess.org/api/study/<studyId>/<chapterId>.pgn` -> `[FEN]` antraštė (jei skyrius prasideda iš pozicijos) arba pradinė pozicija, tada pervaidinti ėjimus su chess.js | Taip |
| Partija | `lichess.org/<gameId>` (8 simb.), `.../<gameId>/black`, `...#<ply>`, 12 simb. žaidėjo ID (pirmi 8 - gameId) | `GET https://lichess.org/game/export/<gameId>` (PGN), pervaidinti iki `#ply` arba pabaigos | Taip |
| Analizė su PGN | `lichess.org/analysis/pgn/<pgn>` | URL-decode, `_` ir `+` -> tarpas, `loadPgn`, `fen()` | Ne |

Detalės:

- **FEN valymas URL**. lila `UserAnalysis.parseArg` kelią `/analysis/<a>/<b>` skaido į variantą ir FEN; jei pirmas segmentas nėra variantas, visas likutis laikomas FEN. FEN valomas `Fen.Full.clean`: `source.replace("_", " ").trim` (https://github.com/lichess-org/lila/blob/master/app/controllers/UserAnalysis.scala, https://github.com/lichess-org/scalachess/blob/master/core/src/main/scala/format/Fen.scala). Mums reikia tos pačios logikos: `decodeURIComponent`, `_` -> tarpas. Palaikyti tik `standard` (ir be varianto); kitus variantus (`chess960`, `crazyhouse` ir t.t.) atmesti su klaida.
- **Puzzle API**. `GET /api/puzzle/{id}`, `security: []` (be autentifikacijos), CORS `Access-Control-Allow-Origin: *` (https://github.com/lichess-org/api/blob/master/doc/specs/tags/puzzles/api-puzzle-id.yaml). Atsakyme `puzzle.fen`, `puzzle.solution` (UCI ėjimų masyvas), `puzzle.lastMove`, `puzzle.initialPly`, `game.pgn` (https://github.com/lichess-org/api/blob/master/doc/specs/schemas/PuzzleAndGame.yaml). Laukas `fen` schemoje **nėra privalomas** (privalomi `initialPly`, `solution`, `themes` ir kt.), todėl reikia atsarginio kelio: sužaisti `game.pgn` ėjimus nuo 0 iki `initialPly` imtinai (t.y. `initialPly + 1` pustėjimių). Patikrinta su `K69di`: pervaidinta pozicija sutampa su `puzzle.fen` (skiriasi tik ėjimų skaitliukai), spręsti turi pusė, kurios eilė pagal FEN. `solution` galima išsaugoti vėlesniems interaktyviems uždaviniams.
- **Study API**. `GET /api/study/{studyId}/{chapterId}.pgn`; be tokeno grąžinami tik vieši (ne unlisted) skyriai (https://github.com/lichess-org/api/blob/master/doc/specs/tags/studies/api-study-studyId-chapterId.pgn.yaml). Skyrius gali turėti daug ėjimų ir variantų - reikia sutarti, kuri pozicija rodoma. Siūlymas: pradinė skyriaus pozicija (`[FEN]` antraštė), nes uždavinių skyriai paprastai kuriami iš pozicijos. Unlisted ar privačioms studijoms reikėtų OAuth tokeno su `study:read` - pirmai versijai nepalaikyti.
- **Game export**. `GET /game/export/{gameId}`, `security: []`, grąžina PGN arba JSON pagal `Accept` (https://github.com/lichess-org/api/blob/master/doc/specs/tags/games/game-export-gameId.yaml). JSON turi `initialFen` tik partijoms iš pozicijos; paskutinės pozicijos lauko nėra (patikrinta su `VpVdGbna`), todėl FEN gaunamas pervaidinant PGN.
- **Rate limit**. Lichess: "Only make one request at a time", gavus 429 laukti minutę (API spec, skyrius "Rate limiting"). Mūsų atveju užklausa daroma tik administratoriui išsaugant uždavinį, tai visiškai pakanka. Svarbu FEN saugoti savo DB ir nekviesti Lichess kiekvieno puslapio rodymo metu.
- **Nerekomenduojama**: Lichess turi `GET /export/fen.gif?fen=...` (lila `routes`), kuris grąžina paveikslėlį, bet tai priklausomybė nuo Lichess serverio ir jų figūrų licencijų. Geriau piešti patiems.
- Lichess uždavinių duomenų bazė yra public domain (API spec, Puzzles skyrius: "Our collection of puzzles is in the public domain", https://database.lichess.org/#puzzles), tad uždavinių pozicijas perpublikuoti galima.

## 2. Bibliotekų palyginimas

Versijos ir licencijos iš npm registry ir GitHub API (2026-09-25).

| Biblioteka | Paskirtis | Versija | Licencija | Pastabos |
|---|---|---|---|---|
| chess.js (https://github.com/jhlywa/chess.js) | Taisyklės, FEN/PGN, validavimas | 1.4.0 | BSD-2-Clause | `validateFen(fen)` grąžina `{ok, error}` (patikrinta: tuščiai lentai "Invalid FEN: missing white king"), `loadPgn`, `fen()`, `board()`. TypeScript, veikia Node ir naršyklėje. Lentos nepiešia. |
| chessops (https://github.com/niklasf/chessops) | Taisyklės, FEN/PGN (Lichess naudojama) | 0.15.1 | GPL-3.0-or-later | Techniškai gera, bet GPL. |
| chessground (https://github.com/lichess-org/chessground) | Interaktyvi lenta (Lichess UI) | `@lichess-org/chessground` 10.2.0 | GPL-3.0-or-later | 10K gzip, be priklausomybių, be šachmatų logikos, turi `viewOnly`, FEN importą, SVG rodykles. README: "your combined work may be distributed only under the GPL. You must release your source code to the users of your website." |
| cm-chessboard (https://github.com/shaack/cm-chessboard) | Lenta (SVG) | 8.14.0 | MIT (kodas) | SVG, ES6 moduliai, be priklausomybių, responsive. Ėjimų įvestis, markers, arrows, promotion, accessibility plėtiniai. Figūros sprite faile su atskira licencija (žr. 3 sk.). |
| react-chessboard | React lenta | 5.12.1 | MIT | Tik jei pasirinksime React. |
| Savas SVG generatorius serveryje | Statinė lenta | - | mūsų | 64 `rect` + figūrų `<use>`, koordinatės. Nulis JS kliente, geras SEO ir greitis, veikia be JS. |

### GPL poveikis

- GPL-3.0 JavaScript, siunčiamas į naršyklę, laikomas platinimu. Chessground pats README tai aiškiai sako: visa svetainės kliento dalis, sujungta su chessground, turi būti platinama pagal GPL ir šaltinio kodas turi būti prieinamas lankytojams.
- **Uždara svetainė** (privatus repo, kodas neatskleidžiamas): chessground ir chessops **negalima** naudoti.
- **Atvira svetainė** (viešas repo pagal GPL-3.0 ar suderinamą): galima. Klubo svetainei tai nėra didelė kliūtis, bet tai sprendimas, kurį reikia priimti sąmoningai (pvz., slaptažodžiai ir raktai negali būti kode - to vis tiek reikia).
- lila (Lichess serveris) yra AGPL-3.0 - svarbu tik jei kopijuotume jų kodą ar figūras su AGPL licencija. Mes naudojame tik viešą API, tai nepaveikia.
- chess.js (BSD-2) ir cm-chessboard kodas (MIT) leidžia uždarą ar atvirą naudojimą; reikia tik išsaugoti autorių teisių pranešimą (pvz., `LICENSES` puslapyje ar bundle komentare).

### Ar tiks interaktyviems uždaviniams vėliau?

- chess.js + cm-chessboard: taip. cm-chessboard turi `enableMoveInput` su validatoriumi, promotion dialog, markers; chess.js tikrina ėjimus. Lichess `solution` (UCI) galima tiesiogiai lyginti su vartotojo ėjimu.
- chessground: taip, tai geriausia UX (Lichess lygio), bet tik su GPL (žr. aukščiau).
- Savas SVG: tik statinei lentai. Interaktyviai versijai tą pačią FEN reikšmę galima perduoti cm-chessboard, tad statinė dalis nieko neužblokuoja - DB saugomas tik FEN (ir pasirinktinai `solution`).

## 3. Figūrų rinkiniai ir licencijos

Pagrindinis šaltinis - lila `COPYING.md` (https://github.com/lichess-org/lila/blob/master/COPYING.md) ir cm-chessboard README "Licenses" skyrius bei SVG failų antraštės.

**Laisvai naudojami (ir komerciškai, be copyleft arba su lengvu reikalavimu):**

| Rinkinys | Licencija | Šaltinis | Pastaba |
|---|---|---|---|
| cburnett (Wikimedia Commons originalas) | GFDL / BSD / GPL (autorius leidžia rinktis) + CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Chess_klt45.svg (licencijos šablonas: self, GFDL, BSD, GPL, migration=relicense), kategorija https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard | **Rekomenduojama**. Pasirinkus BSD - tik autoriaus nurodymas. lila tą patį rinkinį platina kaip GPLv2+, todėl imti iš Commons, ne iš lila. |
| cm-chessboard `standard.svg` (Wikimedia standard figūros) | CC BY-SA 3.0 | https://github.com/shaack/cm-chessboard/blob/master/assets/pieces/standard.svg | Reikia autoriaus nurodymo; ShareAlike taikomas pačioms figūroms, ne svetainės kodui. |
| rhosgfx | CC0 1.0 | lila `public/piece/rhosgfx` | Public domain. |
| chessnut | Apache 2.0 | https://github.com/LexLuengas/chessnut-pieces | |
| fantasy, spatial, celtic | MIT | https://github.com/maurimo/chess-art | |
| Staunton 3D (images/staunton) | MIT | https://github.com/clarkerubber/Staunton-Pieces | 3D, lentai netinka. |
| kiwen-suwi, Firi, totoy, papercut | CC BY 4.0 | lila `COPYING.md` | Tik autoriaus nurodymas. totoy ir papercut lila įdėti į "non-free" skiltį, geriau vengti. |
| shapes | CC BY-SA 4.0 | https://github.com/flugsio/chess_shapes | |

**Copyleft (GPL/AGPL) - tik atviram kodui arba atskirai kaip turiniui:** merida, mono (GPLv2+), mpchess (GPLv3+), letter, pirouetti, pixel (AGPLv3+).

**Vengti (NonCommercial arba neaiški licencija):**
- CC BY-NC-SA 4.0: staunty (tai ir cm-chessboard `staunty.svg`, kuris README vadinamas default), california, caliente, maestro, fresca, cardinal, icpieces, gioco, tatiana, dubrovny, anarcandy, disguised, cooke, monarchy, minimal-warmth, horsey. Klubas renka mokestį už treniruotes, todėl NC sąlyga yra rizika.
- xkcd (CC BY-NC-SA 2.5).
- alpha ("free for personal non commercial use"), chess7, companion, leipzig ("freeware"), reillycraig, riohacha (be licencijos), shahi-ivory-brown (be išvestinių darbų) - lila juos žymi kaip "non-free".

Pastaba: naudojant cm-chessboard, `assetsUrl`/`pieces.file` reikia nustatyti į `pieces/standard.svg` (arba savą cburnett sprite), ne `staunty.svg`.

## 4. Rekomendacija

1. **Įvedimas (admin)**: vienas laukas "FEN arba Lichess nuoroda". Serverio funkcija `resolvePosition(input)`:
   - jei tekstas yra FEN - validuoti;
   - jei `lichess.org` nuoroda - pagal kelią: `/analysis/...`, `/editor/...`, `?fen=` -> FEN iš URL; `/training/<id>` -> Puzzle API (`puzzle.fen`, atsarginis - pervaidinti `game.pgn` iki `initialPly`); `/study/<id>/<chapter>` -> chapter PGN; `/<gameId>[#ply]` -> game export PGN;
   - `validateFen` (chess.js); klaidą rodyti lietuviškai;
   - išsaugoti FEN, kieno ėjimas (iš FEN), šaltinio URL ir, jei yra, `solution` - vėlesniems interaktyviems uždaviniams.
2. **Rodymas**: statinė SVG lenta, generuojama serveryje iš FEN (įterpta į HTML), su cburnett figūromis iš Wikimedia Commons (BSD pasirinkimas) ir autoriaus nurodymu puslapio apačioje ar "Licencijos" puslapyje. Užrašas "Baltieji/Juodieji ėjimas", lentos orientacija pagal ėjimo pusę.
3. **Vėliau (interaktyvūs uždaviniai)**: cm-chessboard (MIT) + chess.js (BSD-2), ta pati FEN ir `solution` reikšmė. chessground svarstyti tik jei nuspręsime svetainės kodą viešinti pagal GPL.
4. **Ko nedaryti**: nekviesti Lichess API kiekvieno rodymo metu, nenaudoti `lichess.org/export/fen.gif` kaip paveikslėlio šaltinio, nenaudoti staunty ir kitų NC rinkinių.

## Šaltiniai

- Lichess API spec: https://github.com/lichess-org/api/blob/master/doc/specs/lichess-api.yaml, https://lichess.org/api
- Puzzle endpoint: https://github.com/lichess-org/api/blob/master/doc/specs/tags/puzzles/api-puzzle-id.yaml, schema https://github.com/lichess-org/api/blob/master/doc/specs/schemas/PuzzleAndGame.yaml
- Study chapter PGN: https://github.com/lichess-org/api/blob/master/doc/specs/tags/studies/api-study-studyId-chapterId.pgn.yaml
- Game export: https://github.com/lichess-org/api/blob/master/doc/specs/tags/games/game-export-gameId.yaml
- lila routes: https://github.com/lichess-org/lila/blob/master/conf/routes
- lila analizės URL apdorojimas: https://github.com/lichess-org/lila/blob/master/app/controllers/UserAnalysis.scala
- scalachess `Fen.clean`: https://github.com/lichess-org/scalachess/blob/master/core/src/main/scala/format/Fen.scala
- lila licencijos ir figūrų rinkiniai: https://github.com/lichess-org/lila/blob/master/COPYING.md
- chess.js: https://github.com/jhlywa/chess.js, LICENSE https://github.com/jhlywa/chess.js/blob/master/LICENSE, `validateFen` https://github.com/jhlywa/chess.js/blob/master/src/chess.ts
- chessground: https://github.com/lichess-org/chessground (README "License"), LICENSE https://github.com/lichess-org/chessground/blob/master/LICENSE
- chessops: https://github.com/niklasf/chessops
- cm-chessboard: https://github.com/shaack/cm-chessboard, LICENSE https://github.com/shaack/cm-chessboard/blob/master/LICENSE, figūros https://github.com/shaack/cm-chessboard/tree/master/assets/pieces
- Wikimedia cburnett figūros: https://commons.wikimedia.org/wiki/File:Chess_klt45.svg
- npm versijos: https://registry.npmjs.org/chess.js, https://registry.npmjs.org/@lichess-org/chessground, https://registry.npmjs.org/cm-chessboard, https://registry.npmjs.org/chessops
