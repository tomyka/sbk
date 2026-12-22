# ŠBK Kaunas svetainės specifikacija

Label: wayfinder:map

## Destination

`.scratch/sbk-svetaine/spec.md`: specifikacija, kurią galima perduoti programavimui. Joje: turinio tipai ir laukai, viešos dalies puslapiai, admin funkcijos, technologijos ir talpinimas, pirmos versijos apimtis ir kas atidedama vėliau.

## Notes

- Sritis: šachmatų klubo svetainė (vieša dalis ir admin dalis). Terminai - `CONTEXT.md` (Uždavinys, Varžybos, Treniruotė, Naujiena, Administratorius).
- Dizainas jau pasirinktas: [Dizaino kryptis](dizaino-kryptis.md) - 5, Šachmatų skiltis.
- Standing decisions (1 raundas):
  - Savas kodas (Claude arba programuotojas), ne WordPress ir ne no-code platforma.
  - Talpinimo biudžetas 0-10 €/mėn.
  - Registracijos forma išsaugo įrašą admin dalyje ir siunčia el. laišką.
  - Uždavinys įvedamas FEN kodu arba Lichess nuoroda; lentą piešia sistema. Vizualus lentos redaktorius - vėliau.
  - Uždavinius galima publikuoti pagal grafiką.
  - Kitų organizatorių varžybos pradžioje įvedamos ranka.
  - 1-3 administratoriai su vienodomis teisėmis. Kalba - tik lietuvių.
- Skills: grilling tipo užduotims - "grilling" ir "domain-modeling"; tyrimams - "research".
- Bendravimas su vartotoju lietuviškai. Tekstuose nenaudoti ilgųjų brūkšnių (em/en dash), tik "-".

## Decisions so far

- [Dizaino kryptis](dizaino-kryptis.md): pasirinkta 5 - Šachmatų skiltis (anksčiau E - Kauno modernizmas).
- [Ar galima automatiškai gauti kitų organizatorių varžybas](issues/03-isoriniu-varzybu-importas-tyrimas.md): taip, iš chessfed.lt WordPress API (juodraščiai, patvirtina admin); chess-results.com - tik nuorodos ir klubo savų turnyrų rodymas.
- [Technologijų ir talpinimo variantai](issues/01-technologijos-ir-talpinimas-tyrimas.md): rekomenduojama Astro + Cloudflare Workers, D1 duomenims, R2 nuotraukoms, savas admin su Cloudflare Access prisijungimu, Resend laiškams (0-5 $/mėn.); atsarginis variantas Payload CMS; Vercel Hobby netinka (tik nekomerciniams projektams).
- [FEN ir Lichess nuorodų apdorojimas, lentos atvaizdavimas](issues/04-fen-ir-lentos-atvaizdavimas-tyrimas.md): FEN gaunamas serveryje išsaugant ir laikomas DB, tikrinamas chess.js (BSD-2); lenta - savas SVG arba cm-chessboard (MIT), figūros cburnett; chessground (GPL-3.0) ir NC licencijos figūrų rinkinių vengti.
- [BDAR reikalavimai vaikų duomenims ir nuotraukoms](issues/02-bdar-vaiku-duomenys-tyrimas.md): registracijai sutikimo nereikia (sutartis su tėvais); nuotraukoms ir rezultatams su vardais - atskiri atšaukiami sutikimai (iki 14 m. tėvai, 14-17 m. vaikas ir tėvas); privatumo politika privaloma; slapukų juostos nereikia, jei tik būtini slapukai. Saugojimo terminus nustato klubas.
- [Turinio tipai ir jų laukai](issues/05-turinio-modelis.md): 7 tipai, būsenos juodraštis / paskelbtas, suplanavimas per publikavimo datą.
- [Admin dalies funkcijos ir darbo eiga](issues/06-admin-funkcijos.md): Cloudflare Access vienkartinis kodas, pradžios ekranas, CRUD + peržiūra, CSV; LŠF importas vėliau.
- [Registracijos į treniruotes ir varžybas eiga](issues/07-registracijos-eiga.md): minimalūs laukai, 2 atskiri sutikimai, patvirtinimo laiškas, Turnstile, saugojimas 6 mėn. / 1 m.
- [Technologijų ir talpinimo pasirinkimas](issues/08-technologiju-pasirinkimas.md): Astro + Cloudflare Workers + D1 + R2 + Resend, savas SVG lentai.
- [Viešos dalies puslapiai ir adresai](issues/09-viesos-dalies-puslapiai.md): 9 skiltys lietuviškais adresais, pradžioje 3 + 1 + 3.
- Specifikacija: [spec.md](spec.md). Pirma versija įgyvendinta projekto šaknyje (žr. README.md).

## Not yet specified

- Domenas ir el. paštas (pvz., sbkkaunas.lt, info@...): kur registruoti, kas moka. Vartotojas sakė - vėliau.
- Paskyrų ir paslaugų sukūrimas (talpinimas, duomenų bazė, el. laiškų siuntimas) - kai bus pasirinktos technologijos.
- Pradinis turinys: klubo aprašymas, trenerių nuotraukos, kainos, tvarkaraštis - kas ir kada paruošia.
- Paieškos sistemos (SEO), socialinių tinklų peržiūros, lankomumo statistika.
- Atsarginės kopijos, diegimas, kas daro atnaujinimus.
- Nuotraukų galerijos naujienose (pirmoje versijoje - viena pagrindinė nuotrauka).
- „Importuoti iš LŠF“ pagalbininkas (chessfed.lt API).

## Out of scope

- Anglų kalba, interaktyvūs uždaviniai, el. pašto prenumerata, narių paskyros, mokėjimai internetu - atidėta vėlesnėms versijoms (sprendimas 1 raunde).
