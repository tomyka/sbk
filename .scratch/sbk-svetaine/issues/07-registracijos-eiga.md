# Registracijos į treniruotes ir varžybas eiga

Type: grilling
Status: resolved
Blocked by: 02, 05

## Question

Kaip tiksliai veikia registracija?
- Kokie formos laukai.
- Kokie sutikimai.
- Ką gauna registruojantysis (patvirtinimo laiškas).
- Kas gauna pranešimą.
- Ar yra vietų limitas ir laukiančiųjų sąrašas.
- Kaip registracija į treniruotę skiriasi nuo registracijos į varžybas.
- Kaip apsisaugoma nuo šlamšto.
- Kiek laiko saugomi registracijų duomenys (tyrimas „BDAR reikalavimai vaikų duomenims ir nuotraukoms“ siūlo 6 mėn. neįvykusioms, 1 m. po narystės pabaigos) ir kaip admin dalyje fiksuojami nuotraukų ir rezultatų sutikimai bei jų atšaukimas.

## Answer

Laukai: vaiko vardas ir pavardė, gimimo metai, tėvo / globėjo vardas, el. paštas, telefonas, grupė arba varžybos, pastabos. Nuoroda į privatumo politiką; du atskiri nepažymėti sutikimai (nuotraukos, rezultatai su vardu); 14-17 m. - papildomas vaiko sutikimas. Patvirtinimo laiškas registruojančiajam ir pranešimas administratoriams; būsenos nauja / patvirtinta / atmesta; be vietų limito; Cloudflare Turnstile. Saugojimas: neįvykusios ir atmestos - 6 mėn., kitos - 1 m. po narystės pabaigos; sutikimai atšaukiami admin dalyje.

Pilnas aprašas: [spec.md](../spec.md).
