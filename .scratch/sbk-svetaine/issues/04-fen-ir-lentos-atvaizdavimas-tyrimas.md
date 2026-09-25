# FEN ir Lichess nuorodų apdorojimas, lentos atvaizdavimas

Type: research
Status: resolved
Blocked by:

## Question

Kaip iš FEN kodo arba Lichess nuorodos gauti poziciją ir nupiešti statinę lentą?
- Kokius Lichess nuorodų formatus reikia palaikyti (analysis/FEN, puzzle, study) ir kaip iš jų išgauti FEN, gal per Lichess API?
- Kokios bibliotekos tinka FEN validavimui (pvz., chess.js) ir lentos atvaizdavimui (chessground, cm-chessboard, SVG generavimas serveryje)? Kokios jų licencijos?
- Ar jas bus galima naudoti vėliau interaktyviems uždaviniams?
- Kokius figūrų rinkinius galima naudoti laisvai?

## Answer

- FEN išsaugojimo metu gauti serveryje: iš URL (`/analysis/<fen>`, `/editor/<fen>`, `?fen=`, `_` -> tarpas) arba per Lichess API (`/api/puzzle/<id>` -> `puzzle.fen`, study chapter `.pgn`, `/game/export/<id>`), saugoti DB, rodymo metu Lichess nekviesti.
- Validavimas - chess.js (BSD-2, `validateFen`, `loadPgn`).
- Statinė lenta - savas SVG serveryje arba cm-chessboard (MIT) view-only; vėliau interaktyviems uždaviniams - cm-chessboard + chess.js su Lichess `solution`.
- chessground ir chessops yra GPL-3.0: tik jei svetainės kodas bus viešas pagal GPL.
- Figūros - cburnett iš Wikimedia Commons (galima rinktis BSD) arba cm-chessboard `standard.svg` (CC BY-SA 3.0); vengti staunty ir kitų CC BY-NC-SA rinkinių.

Išsamiau: [04-fen-ir-lentos-atvaizdavimas.md](../research/04-fen-ir-lentos-atvaizdavimas.md)
