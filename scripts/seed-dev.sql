-- Local development sample content only. Bracketed values are placeholders for real club data.
UPDATE club_info SET about = '[KLUBO APRAŠYMAS: kada įkurtas, kiek narių, pasiekimai.]', address = 'Partizanų g. 180, Kaunas',
  phone = '[TELEFONAS]', email = '[EL. PAŠTAS]', facebook_url = 'https://www.facebook.com/', legal_name = 'Šachmatų bendruomenės klubas "Kaunas"',
  legal_code = '305397053', updated_at = '2026-09-25T00:00:00Z' WHERE id = 1;

INSERT INTO coaches (name, role, bio, sort_order, status, published_at, updated_at) VALUES
  ('Donatas Vaznonis', 'Treneris, klubo įkūrėjas', '[TRENERIO APRAŠYMAS]', 1, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('[Treneris]', 'Treneris', NULL, 2, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z');

INSERT INTO training_groups (name, age_range, schedule, price, venue, coach_id, registration_open, sort_order, status, published_at, updated_at) VALUES
  ('Pradedantieji', '5-7 m.', '[LAIKAS]', '[KAINA] €/mėn.', '[ADRESAS]', 1, 1, 1, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('Vaikai', '8-12 m.', '[LAIKAS]', '[KAINA] €/mėn.', '[ADRESAS]', 1, 1, 2, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('Pažengę / jaunimas', '13+ m.', '[LAIKAS]', '[KAINA] €/mėn.', '[ADRESAS]', 2, 1, 3, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z');

-- Past events and their news are real results (sources: chessfed.lt, chess-results.com, sportas.lt, siaure.lt, lrt.lt).
INSERT INTO events (slug, title, kind, starts_on, ends_on, venue, time_control, age_group, description, registration_open, results_url, status, published_at, updated_at) VALUES
  ('klubo-turnyras-2027-02-13', '[KLUBO TURNYRAS]', 'club', '2027-02-13', NULL, 'Kaunas, [ADRESAS]', 'rapid', '[AMŽIUS]', '[VARŽYBŲ APRAŠYMAS]', 1, NULL, 'published', '2026-12-01T00:00:00Z', '2026-12-01T00:00:00Z'),
  ('lietuvos-komandu-greituju-ir-zaibo-cempionatai-2026-11-28', 'Lietuvos komandų greitųjų ir žaibo čempionatai', 'external', '2026-11-28', '2026-11-29', 'Biržų pilis', NULL, NULL, 'Greitieji šachmatai: 1 vieta, 14 komandinių taškų iš 14 (ŠBK „Kaunas“/SM „Gaja“-1).

Žaibo šachmatai: 2 vieta, 12 komandinių taškų.', 0, 'https://www.chessfed.lt/2026/12/birzuose-paaiskejo-2026-m-komandiniu-greituju-ir-zaibo-cempionai/', 'published', '2026-11-01T00:00:00Z', '2026-11-01T00:00:00Z'),
  ('lietuvos-sachmatu-auksciausioji-lyga-2026-03-21', 'Lietuvos šachmatų Aukščiausioji lyga, baigiamasis etapas', 'external', '2026-03-21', '2026-03-22', 'Kaunas', 'classical', NULL, 'Aukščiausioji lyga: 3 vieta, 9 taškai.

Moterų lyga: 5 vieta, 7 taškai.', 0, 'https://chess-results.com/tnr1335807.aspx?lan=1', 'published', '2026-03-01T00:00:00Z', '2026-03-01T00:00:00Z'),
  ('lietuvos-komandu-greituju-ir-zaibo-cempionatai-2025-09-27', 'Lietuvos komandų greitųjų ir žaibo čempionatai', 'external', '2025-09-27', '2025-09-28', 'Biržai', NULL, NULL, 'Greitieji šachmatai: 1 vieta.

Žaibo šachmatai: 1 vieta.', 0, 'https://chess-results.com/tnr1253810.aspx?lan=1', 'published', '2025-09-01T00:00:00Z', '2025-09-01T00:00:00Z'),
  ('lietuvos-sachmatu-auksciausioji-lyga-2025-03-28', 'Lietuvos šachmatų Aukščiausioji lyga, baigiamasis etapas', 'external', '2025-03-28', '2025-03-30', 'Kaunas', 'classical', NULL, 'Aukščiausioji lyga: 2 vieta, 11 taškų.', 0, 'https://chess-results.com/tnr1095667.aspx?lan=1', 'published', '2025-03-01T00:00:00Z', '2025-03-01T00:00:00Z');

INSERT INTO puzzles (number, title, fen, task, difficulty, solution_moves, solution_text, status, published_at, updated_at) VALUES
  (1, 'Paskutinė eilė', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Baltieji pradeda. Matas 1 ėjimu', 'beginner', '1. Bd8#', 'Bokštas duoda matą paskutinėje eilėje: juodojo karaliaus pabėgimą užtveria jo paties pėstininkai.', 'published', '2026-09-21T06:00:00Z', '2026-09-21T06:00:00Z'),
  (2, '[Kitas uždavinys]', 'r1bqkbnr/ppp2ppp/2np4/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', 'Baltieji pradeda. Matas 1 ėjimu', 'beginner', '1. Vxf7#', 'Valdovė kerta f7 pėstininką, kurį saugo tik karalius; rikis c4 dengia valdovę.', 'published', '2026-09-28T06:00:00Z', '2026-09-25T00:00:00Z');

INSERT INTO news (slug, title, summary, body, event_id, status, published_at, updated_at) VALUES
  ('klubo-komanda-lietuvos-greituju-sachmatu-cempione', 'Klubo komanda - Lietuvos greitųjų šachmatų čempionė', 'Biržų pilyje laimėti visi septyni susitikimai: 14 komandinių taškų iš 14 galimų.', 'Lapkričio 28-29 dienomis Biržuose vyko Lietuvos komandų greitųjų ir žaibo šachmatų čempionatai. Dalyvavo 28 komandos ir 117 šachmatininkų.

Greitųjų šachmatų čempionate ŠBK „Kaunas“/SM „Gaja“-1 komanda laimėjo visus susitikimus ir apgynė pernai iškovotą titulą.

Žaibo čempionate mūsų komanda užėmė antrą vietą. Kaip ir nugalėtojai, Vilniaus „MRU-ROSK Consulting“, ji surinko 12 komandinių taškų.', 2, 'published', '2026-12-01T08:00:00Z', '2026-12-01T08:00:00Z'),
  ('trecia-vieta-auksciausiojoje-lygoje', 'Trečia vieta Aukščiausiojoje lygoje', 'Kovo 22 dieną Kaune baigėsi 2026 metų Lietuvos šachmatų Aukščiausioji lyga.', 'ŠBK „Kaunas“ surinko 9 taškus ir užėmė trečią vietą. Moterų lygoje klubo komanda liko penkta su 7 taškais.', 3, 'published', '2026-03-23T08:00:00Z', '2026-03-23T08:00:00Z'),
  ('dvigubas-auksas-birzuose', 'Dvigubas auksas Biržuose', 'Klubo pirmoji komanda laimėjo ir greitųjų, ir žaibo šachmatų komandinius čempionatus.', 'Abiejuose 2025 metų čempionatuose ŠBK „Kaunas“ 1 aplenkė Vilniaus „MRU-ROSK Consulting“ komandą.', 4, 'published', '2025-09-29T08:00:00Z', '2025-09-29T08:00:00Z');
