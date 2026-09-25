-- Content tables share status + published_at: published rows with a future date are "scheduled".
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('club', 'external')),
  starts_on TEXT NOT NULL,
  ends_on TEXT,
  venue TEXT NOT NULL,
  time_control TEXT CHECK (time_control IN ('classical', 'rapid', 'blitz')),
  age_group TEXT,
  description TEXT,
  registration_open INTEGER NOT NULL DEFAULT 0,
  regulations_url TEXT,
  results_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX events_starts_on ON events (starts_on);

CREATE TABLE puzzles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number INTEGER NOT NULL UNIQUE,
  title TEXT,
  fen TEXT NOT NULL,
  task TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  solution_moves TEXT NOT NULL,
  solution_text TEXT,
  source_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX puzzles_published_at ON puzzles (published_at);

CREATE TABLE news (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT,
  image_key TEXT,
  image_alt TEXT,
  event_id INTEGER REFERENCES events (id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX news_published_at ON news (published_at);

CREATE TABLE coaches (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  photo_key TEXT,
  bio TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE training_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  age_range TEXT,
  schedule TEXT NOT NULL,
  price TEXT NOT NULL,
  venue TEXT,
  coach_id INTEGER REFERENCES coaches (id) ON DELETE SET NULL,
  registration_open INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Singleton row (id = 1).
CREATE TABLE club_info (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  about TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  facebook_url TEXT,
  legal_name TEXT,
  legal_code TEXT,
  updated_at TEXT NOT NULL
);
INSERT INTO club_info (id, updated_at) VALUES (1, CURRENT_TIMESTAMP);

CREATE TABLE registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_type TEXT NOT NULL CHECK (target_type IN ('training', 'event')),
  target_id INTEGER NOT NULL,
  child_name TEXT NOT NULL,
  birth_year INTEGER NOT NULL,
  parent_name TEXT NOT NULL,
  parent_email TEXT NOT NULL,
  parent_phone TEXT NOT NULL,
  notes TEXT,
  consent_photos INTEGER NOT NULL DEFAULT 0,
  consent_results INTEGER NOT NULL DEFAULT 0,
  consent_child_agrees INTEGER NOT NULL DEFAULT 0,
  consent_version TEXT NOT NULL,
  consent_updated_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'rejected')),
  membership_ended_at TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX registrations_status ON registrations (status, created_at);
