import { toCsv } from './csv';
import type { RegistrationStatus, RegistrationTarget } from './registration';
import { formatVilniusDate, formatVilniusDateTime, vilniusToday } from './vilnius-time';

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  new: 'Nauja',
  confirmed: 'Patvirtinta',
  rejected: 'Atmesta',
};

export const REGISTRATION_TARGET_LABELS: Record<RegistrationTarget, string> = {
  training: 'Treniruotės',
  event: 'Varžybos',
};

export interface TargetRef {
  readonly type: RegistrationTarget;
  readonly id: number;
}

export interface RegistrationFilter {
  readonly status?: RegistrationStatus;
  readonly target?: TargetRef;
}

/** Fields of a stored registration the admin list and export need. */
export interface RegistrationRecord {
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

/** Target as a single query value, e.g. "training-2". */
export const targetKey = (t: TargetRef) => `${t.type}-${t.id}`;

export function parseRegistrationFilter(params: URLSearchParams): RegistrationFilter {
  const status = params.get('busena');
  const target = /^(training|event)-(\d+)$/.exec(params.get('tikslas') ?? '');
  return {
    ...(status && status in REGISTRATION_STATUS_LABELS ? { status: status as RegistrationStatus } : {}),
    ...(target ? { target: { type: target[1] as RegistrationTarget, id: Number(target[2]) } } : {}),
  };
}

export function filterRegistrations<T extends RegistrationRecord>(list: readonly T[], filter: RegistrationFilter): T[] {
  return list.filter(
    (r) =>
      (!filter.status || r.status === filter.status) &&
      (!filter.target || (r.targetType === filter.target.type && r.targetId === filter.target.id)),
  );
}

const yesNo = (v: boolean) => (v ? 'Taip' : 'Ne');

export function registrationCsv(list: readonly RegistrationRecord[], targetName: (r: RegistrationRecord) => string): string {
  const header = [
    'ID', 'Pateikta', 'Būsena', 'Tikslas', 'Vaikas', 'Gimimo metai', 'Tėvai / globėjai', 'El. paštas', 'Telefonas',
    'Pastabos', 'Sutikimas: nuotraukos', 'Sutikimas: rezultatai', 'Vaikas sutinka', 'Sutikimų versija',
    'Sutikimai atnaujinti', 'Narystė baigta',
  ];
  const rows = list.map((r) => [
    r.id, formatVilniusDateTime(r.createdAt), REGISTRATION_STATUS_LABELS[r.status], targetName(r), r.childName, r.birthYear,
    r.parentName, r.parentEmail, r.parentPhone, r.notes, yesNo(r.consentPhotos), yesNo(r.consentResults),
    yesNo(r.consentChildAgrees), r.consentVersion, formatVilniusDateTime(r.consentUpdatedAt),
    r.membershipEndedAt ? formatVilniusDate(r.membershipEndedAt) : '',
  ]);
  return toCsv(header, rows);
}

export function csvFilename(now: Date): string {
  return `registracijos-${vilniusToday(now)}.csv`;
}
