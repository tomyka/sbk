# Technologijų ir talpinimo pasirinkimas

Type: grilling
Status: resolved
Blocked by: 01, 04

## Question

Kurį technologijų rinkinį ir talpinimą renkamės?
- Pagrindas: tyrimo užduoties „Technologijų ir talpinimo variantai“ palyginimas.
- Lentos atvaizdavimo sprendimas: tyrimo užduotis „FEN ir Lichess nuorodų apdorojimas, lentos atvaizdavimas“.
- Kokie kompromisai priimami dėl kainos ir priežiūros.

## Answer

Astro (SSR) ant Cloudflare Workers, D1, R2, savas admin, Cloudflare Access, Resend (įjungiamas atsiradus domenui), savas SVG lentos atvaizdavimas, chess.js FEN tikrinimui, cburnett figūros. Kol nėra domeno - *.workers.dev. Kaina 0-5 USD/mėn.

Pilnas aprašas: [spec.md](../spec.md).
