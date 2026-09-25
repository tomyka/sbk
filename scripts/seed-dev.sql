-- Local development sample content only. Bracketed values are placeholders for real club data.
UPDATE club_info SET about = '[KLUBO APRAŠYMAS: kada įkurtas, kiek narių, pasiekimai.]', address = '[ADRESAS], Kaunas',
  phone = '[TELEFONAS]', email = '[EL. PAŠTAS]', facebook_url = 'https://www.facebook.com/', legal_name = '[JURIDINIS PAVADINIMAS]',
  legal_code = '[ĮMONĖS KODAS]', updated_at = '2026-09-25T00:00:00Z' WHERE id = 1;

INSERT INTO coaches (name, role, bio, sort_order, status, published_at, updated_at) VALUES
  ('Donatas Vaznonis', 'Treneris, klubo įkūrėjas', '[TRENERIO APRAŠYMAS]', 1, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('[Treneris]', 'Treneris', NULL, 2, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z');

INSERT INTO training_groups (name, age_range, schedule, price, venue, coach_id, registration_open, sort_order, status, published_at, updated_at) VALUES
  ('Pradedantieji', '5-7 m.', '[LAIKAS]', '[KAINA] €/mėn.', '[ADRESAS]', 1, 1, 1, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('Vaikai', '8-12 m.', '[LAIKAS]', '[KAINA] €/mėn.', '[ADRESAS]', 1, 1, 2, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('Pažengę / jaunimas', '13+ m.', '[LAIKAS]', '[KAINA] €/mėn.', '[ADRESAS]', 2, 1, 3, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z');

INSERT INTO events (slug, title, kind, starts_on, ends_on, venue, time_control, age_group, description, registration_open, results_url, status, published_at, updated_at) VALUES
  ('klubo-greituju-sachmatu-turnyras-2026-10-17', 'Klubo greitųjų šachmatų turnyras', 'club', '2026-10-17', NULL, 'Kaunas, [ADRESAS]', 'rapid', 'Iki 14 m.', '[VARŽYBŲ APRAŠYMAS]', 1, NULL, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('kauno-miesto-moksleiviu-cempionatas-2026-11-07', 'Kauno miesto moksleivių čempionatas', 'external', '2026-11-07', '2026-11-08', 'Kaunas', 'classical', NULL, NULL, 0, NULL, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('lietuvos-jauniu-cempionatas-2026-12-05', 'Lietuvos jaunių čempionatas', 'external', '2026-12-05', '2026-12-09', '[MIESTAS]', 'classical', NULL, NULL, 0, NULL, 'published', '2026-09-01T00:00:00Z', '2026-09-01T00:00:00Z'),
  ('klubo-rudens-zaibo-turnyras-2026-09-06', 'Klubo rudens žaibo turnyras', 'club', '2026-09-06', NULL, 'Kaunas', 'blitz', NULL, NULL, 0, 'https://chess-results.com/', 'published', '2026-08-01T00:00:00Z', '2026-08-01T00:00:00Z');

INSERT INTO puzzles (number, title, fen, task, difficulty, solution_moves, solution_text, status, published_at, updated_at) VALUES
  (1, 'Paskutinė eilė', '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', 'Baltieji pradeda ir matuoja 1 ėjimu', 'beginner', '1. Bd8#', 'Bokštas duoda matą paskutinėje eilėje: juodojo karaliaus pabėgimą užtveria jo paties pėstininkai.', 'published', '2026-09-21T06:00:00Z', '2026-09-21T06:00:00Z'),
  (2, '[Kitas uždavinys]', 'r1bqkbnr/ppp2ppp/2np4/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4', 'Baltieji pradeda ir matuoja 1 ėjimu', 'beginner', '1. Vxf7#', 'Valdovė kerta f7 pėstininką, kurį saugo tik karalius; rikis c4 dengia valdovę.', 'published', '2026-09-28T06:00:00Z', '2026-09-25T00:00:00Z');

INSERT INTO news (slug, title, summary, body, event_id, status, published_at, updated_at) VALUES
  ('prasidejo-naujas-treniruociu-sezonas', 'Prasidėjo naujas treniruočių sezonas', '[TRUMPAS APRAŠAS]', '[NAUJIENOS TEKSTAS]', NULL, 'published', '2026-09-05T08:00:00Z', '2026-09-05T08:00:00Z'),
  ('klubo-rudens-zaibo-turnyro-rezultatai', 'Klubo rudens žaibo turnyro rezultatai', '[TRUMPAS APRAŠAS]', '[NAUJIENOS TEKSTAS]', 4, 'published', '2026-09-07T08:00:00Z', '2026-09-07T08:00:00Z'),
  ('registracija-i-rudens-grupes', 'Registracija į rudens grupes atidaryta', '[TRUMPAS APRAŠAS]', '[NAUJIENOS TEKSTAS]', NULL, 'published', '2026-09-01T08:00:00Z', '2026-09-01T08:00:00Z');
