import type { ContentStatus } from '../domain/publishing';
import type { RegistrationStatus, RegistrationTarget } from '../domain/registration';

export type EventKind = 'club' | 'external';
export type TimeControl = 'classical' | 'rapid' | 'blitz';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

interface ContentMeta {
  readonly id: number;
  readonly status: ContentStatus;
  readonly publishedAt: string;
  readonly updatedAt: string;
}

export interface ChessEvent extends ContentMeta {
  readonly slug: string;
  readonly title: string;
  readonly kind: EventKind;
  readonly startsOn: string;
  readonly endsOn: string | null;
  readonly venue: string;
  readonly timeControl: TimeControl | null;
  readonly ageGroup: string | null;
  readonly description: string | null;
  readonly registrationOpen: boolean;
  readonly regulationsUrl: string | null;
  readonly resultsUrl: string | null;
}

export interface Puzzle extends ContentMeta {
  readonly number: number;
  readonly title: string | null;
  readonly fen: string;
  readonly task: string;
  readonly difficulty: Difficulty;
  readonly solutionMoves: string;
  readonly solutionText: string | null;
  readonly sourceUrl: string | null;
}

export interface NewsItem extends ContentMeta {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly body: string | null;
  readonly imageKey: string | null;
  readonly imageAlt: string | null;
  readonly eventId: number | null;
}

export interface Coach extends ContentMeta {
  readonly name: string;
  readonly role: string;
  readonly photoKey: string | null;
  readonly bio: string | null;
  readonly sortOrder: number;
}

export interface TrainingGroup extends ContentMeta {
  readonly name: string;
  readonly ageRange: string | null;
  readonly schedule: string;
  readonly price: string;
  readonly venue: string | null;
  readonly coachId: number | null;
  readonly registrationOpen: boolean;
  readonly sortOrder: number;
}

export interface ClubInfo {
  readonly about: string | null;
  readonly address: string | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly facebookUrl: string | null;
  readonly legalName: string | null;
  readonly legalCode: string | null;
}

export interface Registration {
  readonly id: number;
  readonly targetType: RegistrationTarget;
  readonly targetId: number;
  readonly childName: string;
  readonly birthYear: number;
  readonly parentName: string;
  readonly parentEmail: string;
  readonly parentPhone: string;
  readonly notes: string | null;
  readonly consentPhotos: boolean;
  readonly consentResults: boolean;
  readonly consentChildAgrees: boolean;
  readonly consentVersion: string;
  readonly consentUpdatedAt: string;
  readonly status: RegistrationStatus;
  readonly membershipEndedAt: string | null;
  readonly createdAt: string;
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Pradedantiesiems',
  intermediate: 'Vidutinis',
  advanced: 'Pažengusiems',
};

export const TIME_CONTROL_LABELS: Record<TimeControl, string> = {
  classical: 'Klasikiniai šachmatai',
  rapid: 'Greitieji šachmatai',
  blitz: 'Žaibo šachmatai',
};

export const EVENT_KIND_LABELS: Record<EventKind, string> = {
  club: 'Klubo varžybos',
  external: 'Kitos varžybos',
};
