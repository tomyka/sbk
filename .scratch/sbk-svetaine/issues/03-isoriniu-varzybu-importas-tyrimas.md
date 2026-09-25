# Ar galima automatiškai gauti kitų organizatorių varžybas

Type: research
Status: resolved
Blocked by:

## Question

Ar galima automatiškai gauti Lietuvoje vyksiančių šachmatų varžybų sąrašą? Kokiu būdu tai būtų įmanoma?
- LŠF kalendorius (sachmatai.lt ar kitas oficialus šaltinis);
- chess-results.com (turnyrų paieška pagal šalį LTU, RSS, API, eksporto galimybės, naudojimo sąlygos).

Nurodyti:
- kokie duomenys prieinami (pavadinimas, datos, vieta, nuoroda);
- kiek patikimai;
- ar tai leidžia šaltinio naudojimo sąlygos.

Taip pat: ar galima rodyti klubo turnyrų rezultatų nuorodą ar įterpti rezultatus iš chess-results.com?

## Answer

- Taip, iš LŠF svetainės chessfed.lt (ne sachmatai.lt, ji rekonstruojama): viešas WordPress REST API `/wp-json/wp/v2/varzybos` su struktūrizuotais laukais (data, data iki, vieta, šachmatų tipas, nuoroda) ir RSS `/varzybos/feed/`; robots.txt neriboja, atskirų sąlygų nėra.
- API neoficialus (WordPress numatytasis), todėl importas kaip admin pagalbininkas su juodraščiais, rankinis įvedimas lieka pagrindinis.
- chess-results.com: nėra API/RSS, sąlygos draudžia kopijuoti kitų turnyrų duomenis - tik nuorodos. Savo klubo turnyrus leidžiama rodyti (nuoroda arba iframe).
- FIDE - neverta, tie patys turnyrai jau yra chessfed.lt.

Plačiau: [research/03-isoriniu-varzybu-importas.md](../research/03-isoriniu-varzybu-importas.md)
