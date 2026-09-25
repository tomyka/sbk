# Kitų organizatorių varžybų automatinis gavimas

Tyrimas: 2026-09-25. Klausimas: [03 bilietas](../issues/03-isoriniu-varzybu-importas-tyrimas.md).

## Santrauka

| Šaltinis | Automatinis gavimas | Verdiktas |
|---|---|---|
| LŠF svetainė chessfed.lt (WordPress REST API ir RSS) | Taip, struktūrizuoti laukai | **Įmanoma** (rekomenduojama) |
| sachmatai.lt | Svetainė "under reconstruction" | **Neįmanoma** |
| chess-results.com (sąrašas pagal LTU) | Nėra API/RSS/eksporto; sąlygos draudžia kopijuoti | **Neįmanoma** (teisiškai), tik nuorodos |
| chess-results.com (klubo turnyrai) | Nuoroda - taip; įterpimas - leidžiamas organizatoriui | **Įmanoma** savo turnyrams |
| FIDE ratings.fide.com | Nėra dokumentuoto API, tik FIDE reitinguojami turnyrai | **Neverta** |

## 1. LŠF: chessfed.lt

Oficiali Lietuvos šachmatų federacijos svetainė yra `https://www.chessfed.lt/` (ne sachmatai.lt). Varžybos joje yra atskiras WordPress įrašų tipas `varzybos`.

### Kas prieinama

- **RSS**: `https://www.chessfed.lt/varzybos/feed/` - veikia (HTTP 200, `application/rss+xml`), grąžina 10 naujausių paskelbtų varžybų: pavadinimas, nuoroda, paskelbimo data, aprašymas HTML (datos ir vieta tik tekste).
- **WordPress REST API**: `https://www.chessfed.lt/wp-json/wp/v2/varzybos` - veikia be autentifikacijos, `X-WP-Total: 948` įrašai (patikrinta 2026-09-25). Kiekvienas įrašas turi ACF laukus struktūrizuotai:
  - `varzybu_data` (pvz. `20261114`, formatas YYYYMMDD) ir `varzybu_data_iki` (daugiadienėms, kitaip `null`), `kiek_dienu`;
  - `varzybu_vieta` (pilnas adresas), `varzybu_vieta_map`, `latitude`/`longitude` (dažnai tušti);
  - `sachmatu_tipas` (`Greitieji`, `Žaibo`, `Standartiniai`), `lietuvos_mastu`, `federacijos_veikla`;
  - taip pat `title`, `link` (varžybų puslapis chessfed.lt), `content` (nuostatai, registracija, dažnai nuoroda į chess-results).
- Pavyzdys: `GET /wp-json/wp/v2/varzybos?per_page=20&_fields=id,title,link,acf`.
- Puslapis žmonėms: [Artimiausios varžybos](https://www.chessfed.lt/artimiausios-sachmatu-varzybos/) (su žemėlapiu), [LŠF oficialių varžybų kalendorius](https://www.chessfed.lt/2024/12/lsf-2025-m-oficialiu-varzybu-kalendorius/) (straipsnis, ne struktūrizuoti duomenys).

### Patikimumas

- 20 naujausių įrašų patikrinimas: visi turėjo `varzybu_data` ir `varzybu_vieta`; daugiadienės turi `varzybu_data_iki`. 14 iš 20 turėjo nuorodą į chess-results aprašyme.
- Sąraše yra ir Kauno klubų turnyrai (pvz. Griunvaldo ŠK kas savaitę), ir ne varžybų įrašai (pvz. "LŠF forumas"), todėl reikia filtro arba admin patvirtinimo.
- Rūšiavimas pagal paskelbimo datą, ne varžybų datą; filtruoti pagal `varzybu_data` reikia savo pusėje (paimti pvz. 50 naujausių ir atrinkti ateities datas).
- API yra WordPress ir ACF įskiepio numatytoji elgsena, ne LŠF paskelbta paslauga: be įspėjimo gali pasikeisti laukų pavadinimai arba API gali būti uždarytas. Importas turi saugiai praleisti nepilnus įrašus ir nesulaužyti svetainės.

### Naudojimo sąlygos

- `https://www.chessfed.lt/robots.txt`: `User-agent: * Disallow:` - automatinė prieiga neribojama.
- Svetainės poraštėje tik "© 2011-... www.chessfed.lt"; atskirų naudojimo sąlygų nerasta (yra tik [privatumo politika](https://www.chessfed.lt/privatumo-politika/)).
- Išvada: rodyti trumpą informaciją (pavadinimas, data, vieta) su nuoroda į chessfed.lt yra įprastas, pagrįstas naudojimas. Nekopijuoti viso aprašymo teksto ir nuotraukų. Mandagu el. laišku informuoti LŠF ir paprašyti sutikimo - tai ir apsaugotų nuo netikėtų API pokyčių.

## 2. sachmatai.lt

`https://www.sachmatai.lt` 2026-09-25 rodo tik "sachmatai.lt is under reconstruction". Kalendoriaus nėra. **Neįmanoma.**

## 3. chess-results.com

### Varžybų sąrašas pagal šalį

- `https://chess-results.com/fed.aspx?lan=1&fed=LTU` - 50 naujausių LTU turnyrų: pavadinimas, būsena (neprasidėjęs / vyksta / baigtas), paskutinio atnaujinimo laikas, nuoroda `tnrNNNNNNN.aspx`. **Datų ir vietos sąraše nėra**, tik turnyro puslapyje.
- RSS, API ar eksporto nėra (nei puslapyje, nei [Impressum](https://chess-results.com/impressum.aspx?lan=1)).
- `robots.txt` leidžia prieigą visiems (išskyrus `Chess365-Bot`), bet tai ne licencija.
- **Naudojimo sąlygos** ([Impressum](https://chess-results.com/impressum.aspx?lan=1), Heinz Herzog, Vienna): "Die Turnierdaten und Partien dürfen nicht kopiert und auf anderen Seiten publiziert werden." - turnyrų duomenų ir partijų negalima kopijuoti ir skelbti kitose svetainėse; **išimtis - turnyro organizatorius gali skelbti savo turnyrus savo svetainėje**. Kitam naudojimui reikia raštiško sutikimo (kontaktas `kontakt@swiss-manager.at`).
- Verdiktas: **neįmanoma** automatiškai importuoti kitų organizatorių turnyrų iš chess-results.

### Klubo turnyrų rezultatai

- **Nuoroda** į chess-results turnyro puslapį: visada galima (tai ne kopijavimas).
- **Įterpimas (iframe)**: techniškai galima - turnyro puslapiai (`s3.chess-results.com/tnr...aspx`) negrąžina `X-Frame-Options` ar `Content-Security-Policy` antraščių (patikrinta 2026-09-25). Teisiškai leidžiama, nes ŠBK Kaunas yra savo turnyrų organizatorius (Impressum išimtis). Trūkumai: chess-results puslapis su reklama, nepritaikytas dizainui, lėtas mobiliajame.
- **Rezultatų kopijavimas** (lentelė svetainėje): leidžiama tik savo turnyrams; patogiau eksportuoti iš Swiss-Manager (kuriuo turnyras vedamas) nei nuskaityti chess-results.
- Rekomendacija: varžybų įraše laukas "chess-results nuoroda"; rodyti mygtuką "Rezultatai chess-results.com". Iframe nebūtinas.

## 4. FIDE

- `https://ratings.fide.com/rated_tournaments.phtml?country=LTU` rodo tik FIDE reitinguojamus, užregistruotus turnyrus (pavadinimas, miestas, pradžia); duomenys kraunami dinamiškai, dokumentuoto API ar RSS nėra.
- Tie patys turnyrai jau yra chessfed.lt (LŠF registruoja juos FIDE). **Neverta.**

## Rekomendacija

1. Pirmoje versijoje palikti sprendimą "kitų organizatorių varžybos įvedamos ranka", bet admin dalyje pridėti **"Importuoti iš LŠF"** pagalbininką: serveris kartą per parą (arba paspaudus) paima `GET https://www.chessfed.lt/wp-json/wp/v2/varzybos?per_page=50&_fields=id,title,link,acf`, atrenka ateities datas ir parodo sąrašą juodraščių. Administratorius pažymi, kuriuos publikuoti (pvz. tik Kauno ar Lietuvos masto).
2. Saugoti `chessfed_id`, kad nesikartotų; rodyti pavadinimą, datą(-as), vietą, šachmatų tipą ir nuorodą "Daugiau - chessfed.lt". Ilgų aprašymų nekopijuoti.
3. Jei API sugenda, svetainė veikia toliau - rankinis įvedimas lieka pagrindinis kelias.
4. Parašyti LŠF (kontaktai chessfed.lt) apie naudojimą; tai nebūtina, bet mandagu ir leidžia sužinoti apie pokyčius.
5. chess-results: tik nuorodos kitų turnyrams; savo turnyrams - nuoroda (ir, jei norima, iframe).
6. Pastangos: RSS/REST importas - maža užduotis (viena HTTP užklausa, JSON, datos konvertavimas).

## Šaltiniai

- https://www.chessfed.lt/
- https://www.chessfed.lt/robots.txt
- https://www.chessfed.lt/varzybos/feed/
- https://www.chessfed.lt/wp-json/wp/v2/types
- https://www.chessfed.lt/wp-json/wp/v2/varzybos
- https://www.chessfed.lt/artimiausios-sachmatu-varzybos/
- https://www.sachmatai.lt
- https://chess-results.com/fed.aspx?lan=1&fed=LTU
- https://chess-results.com/impressum.aspx?lan=1
- https://chess-results.com/robots.txt
- https://s3.chess-results.com/tnr1498154.aspx?lan=1 (antraščių patikrinimas)
- https://ratings.fide.com/rated_tournaments.phtml?country=LTU
