# Technologijų ir talpinimo variantai

Type: research
Status: resolved
Blocked by:

## Question

Kokie technologijų rinkiniai (karkasas, duomenų saugojimas, admin dalis / CMS, el. laiškų siuntimas, paveikslėlių talpinimas) tinka ŠBK Kaunas svetainei, jei reikalavimai tokie:
- savas kodas, tiksliai atkartojantis E dizainą;
- admin dalis 1-3 žmonėms, kurie neprogramuoja;
- publikavimas pagal grafiką;
- registracijos formos saugo įrašus ir siunčia el. laišką;
- nuotraukų įkėlimas;
- iš viso 0-10 €/mėn.

Palyginti 3-4 realius variantus, pvz., Next.js + Postgres (Neon/Supabase) + savo admin; Astro + headless CMS (Payload, Sanity, Decap, Keystatic); Supabase su savo admin. Kiekvienam nurodyti:
- kainą ir nemokamų planų ribas;
- priežiūros sudėtingumą;
- kaip veikia publikavimas pagal grafiką;
- prisijungimo būdą administratoriams;
- ar galima perkelti į kitą talpinimą be didelio vargo.

## Answer

- Rekomenduojama: Astro (SSR) + Cloudflare Workers + D1 + R2 + savas admin, prisijungimas per Cloudflare Access One-time PIN, laiškai per Resend. Kaina 0 € (5 $/mėn., jei viršijama Workers Free 10 ms CPU riba).
- Publikavimas pagal grafiką - `publish_at` laukas ir filtras SSR užklausoje, cron nereikia.
- Atsarginis variantas: Payload CMS ant Cloudflare Workers Paid (D1 + R2), 5 $/mėn., jei reikės paruoštos admin dalies.
- Atmesta: Vercel Hobby (tik nekomerciniam naudojimui, o klubas reklamuoja mokamas treniruotes), Vercel Pro 20 $ ir Supabase Pro 25 $ (virš biudžeto), Supabase Free (pauzė po 7 d. neveiklumo, nėra backup).

Išsamiai: [../research/01-technologijos-ir-talpinimas.md](../research/01-technologijos-ir-talpinimas.md)
