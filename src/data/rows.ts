import type {
  ChessEvent, ClubInfo, Coach, NewsItem, Puzzle, Registration, TrainingGroup,
} from './types';

type Row = Record<string, unknown>;
const s = (v: unknown) => v as string;
const ns = (v: unknown) => (v === null || v === undefined ? null : String(v));
const n = (v: unknown) => Number(v);
const b = (v: unknown) => Number(v) === 1;

const meta = (r: Row) => ({
  id: n(r.id),
  status: s(r.status) as ChessEvent['status'],
  publishedAt: s(r.published_at),
  updatedAt: s(r.updated_at),
});

export const toEvent = (r: Row): ChessEvent => ({
  ...meta(r),
  slug: s(r.slug),
  title: s(r.title),
  kind: s(r.kind) as ChessEvent['kind'],
  startsOn: s(r.starts_on),
  endsOn: ns(r.ends_on),
  venue: s(r.venue),
  timeControl: ns(r.time_control) as ChessEvent['timeControl'],
  ageGroup: ns(r.age_group),
  description: ns(r.description),
  registrationOpen: b(r.registration_open),
  regulationsUrl: ns(r.regulations_url),
  resultsUrl: ns(r.results_url),
});

export const toPuzzle = (r: Row): Puzzle => ({
  ...meta(r),
  number: n(r.number),
  title: ns(r.title),
  fen: s(r.fen),
  task: s(r.task),
  difficulty: s(r.difficulty) as Puzzle['difficulty'],
  solutionMoves: s(r.solution_moves),
  solutionText: ns(r.solution_text),
  sourceUrl: ns(r.source_url),
});

export const toNews = (r: Row): NewsItem => ({
  ...meta(r),
  slug: s(r.slug),
  title: s(r.title),
  summary: s(r.summary),
  body: ns(r.body),
  imageKey: ns(r.image_key),
  imageAlt: ns(r.image_alt),
  eventId: r.event_id === null ? null : n(r.event_id),
});

export const toCoach = (r: Row): Coach => ({
  ...meta(r),
  name: s(r.name),
  role: s(r.role),
  photoKey: ns(r.photo_key),
  bio: ns(r.bio),
  sortOrder: n(r.sort_order),
});

export const toTrainingGroup = (r: Row): TrainingGroup => ({
  ...meta(r),
  name: s(r.name),
  ageRange: ns(r.age_range),
  schedule: s(r.schedule),
  price: s(r.price),
  venue: ns(r.venue),
  coachId: r.coach_id === null ? null : n(r.coach_id),
  registrationOpen: b(r.registration_open),
  sortOrder: n(r.sort_order),
});

export const toClubInfo = (r: Row): ClubInfo => ({
  about: ns(r.about),
  address: ns(r.address),
  phone: ns(r.phone),
  email: ns(r.email),
  facebookUrl: ns(r.facebook_url),
  legalName: ns(r.legal_name),
  legalCode: ns(r.legal_code),
});

export const toRegistration = (r: Row): Registration => ({
  id: n(r.id),
  targetType: s(r.target_type) as Registration['targetType'],
  targetId: n(r.target_id),
  childName: s(r.child_name),
  birthYear: n(r.birth_year),
  parentName: s(r.parent_name),
  parentEmail: s(r.parent_email),
  parentPhone: s(r.parent_phone),
  notes: ns(r.notes),
  consentPhotos: b(r.consent_photos),
  consentResults: b(r.consent_results),
  consentChildAgrees: b(r.consent_child_agrees),
  consentVersion: s(r.consent_version),
  consentUpdatedAt: s(r.consent_updated_at),
  status: s(r.status) as Registration['status'],
  membershipEndedAt: ns(r.membership_ended_at),
  createdAt: s(r.created_at),
});
