export type RegistrationTarget = 'training' | 'event';
export type RegistrationStatus = 'new' | 'confirmed' | 'rejected';

/** Bump when consent wording in the form changes, so stored consents stay traceable. */
export const CONSENT_VERSION = '2026-09';

export interface RegistrationInput {
  readonly targetType: RegistrationTarget;
  readonly targetId: number;
  readonly childName: string;
  readonly birthYear: number;
  readonly parentName: string;
  readonly parentEmail: string;
  readonly parentPhone: string;
  readonly notes: string;
  readonly consentPhotos: boolean;
  readonly consentResults: boolean;
  readonly consentChildAgrees: boolean;
}

export type FormFields = Record<string, string | undefined>;
export type ValidationResult =
  | { ok: true; value: RegistrationInput }
  | { ok: false; errors: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9 ()-]{7,20}$/;
const MAX_TEXT = 200;
const MIN_BIRTH_YEAR = 1990;

export function childAge(birthYear: number, now: Date): number {
  return now.getUTCFullYear() - birthYear;
}

/** VDAI recommends both child and parent consent for 14-17 year olds. */
export function needsChildAgreement(birthYear: number, now: Date): boolean {
  const age = childAge(birthYear, now);
  return age >= 14 && age <= 17;
}

const checked = (v: string | undefined) => v === 'on' || v === 'true' || v === '1';
const text = (v: string | undefined) => (v ?? '').trim();

export function validateRegistration(form: FormFields, now: Date): ValidationResult {
  const errors: Record<string, string> = {};
  const targetType = text(form.targetType);
  const targetId = Number.parseInt(text(form.targetId), 10);
  const childName = text(form.childName);
  const parentName = text(form.parentName);
  const parentEmail = text(form.parentEmail).toLowerCase();
  const parentPhone = text(form.parentPhone);
  const notes = text(form.notes).slice(0, 1000);
  const birthYear = Number.parseInt(text(form.birthYear), 10);

  if (targetType !== 'training' && targetType !== 'event') errors.targetType = 'Pasirinkite grupę arba varžybas.';
  if (!Number.isInteger(targetId) || targetId <= 0) errors.targetId = 'Pasirinkite grupę arba varžybas.';
  if (!childName || childName.length > MAX_TEXT) errors.childName = 'Įrašykite vaiko vardą ir pavardę.';
  if (!Number.isInteger(birthYear) || birthYear < MIN_BIRTH_YEAR || birthYear > now.getUTCFullYear()) {
    errors.birthYear = 'Įrašykite teisingus gimimo metus.';
  }
  if (!parentName || parentName.length > MAX_TEXT) errors.parentName = 'Įrašykite tėvo, motinos ar globėjo vardą.';
  if (!EMAIL.test(parentEmail) || parentEmail.length > MAX_TEXT) errors.parentEmail = 'Įrašykite teisingą el. pašto adresą.';
  if (!PHONE.test(parentPhone)) errors.parentPhone = 'Įrašykite teisingą telefono numerį.';
  if (!checked(form.isGuardian)) errors.isGuardian = 'Registruoti vaiką gali tik tėvai ar globėjai.';

  const consentPhotos = checked(form.consentPhotos);
  const consentResults = checked(form.consentResults);
  const consentChildAgrees = checked(form.consentChildAgrees);
  if (
    !errors.birthYear &&
    needsChildAgreement(birthYear, now) &&
    (consentPhotos || consentResults) &&
    !consentChildAgrees
  ) {
    errors.consentChildAgrees = '14-17 metų vaikui sutikimą duoda ir pats vaikas.';
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    value: {
      targetType: targetType as RegistrationTarget,
      targetId,
      childName,
      birthYear,
      parentName,
      parentEmail,
      parentPhone,
      notes,
      consentPhotos,
      consentResults,
      consentChildAgrees,
    },
  };
}

export interface RetentionFacts {
  readonly status: RegistrationStatus;
  readonly createdAt: string;
  readonly membershipEndedAt: string | null;
}

function monthsAgo(now: Date, months: number): Date {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d;
}

/** Retention periods decided by the club: 6 months for unrealised, 1 year after membership ends. */
export function isRetentionExpired(r: RetentionFacts, now: Date): boolean {
  if (r.status === 'confirmed') {
    return r.membershipEndedAt !== null && new Date(r.membershipEndedAt) < monthsAgo(now, 12);
  }
  return new Date(r.createdAt) < monthsAgo(now, 6);
}

/** Without results consent only the surname initial is shown publicly. */
export function publicChildName(fullName: string, consentResults: boolean): string {
  if (consentResults) return fullName;
  const [first, ...rest] = fullName.trim().split(/\s+/);
  const last = rest.at(-1);
  return last ? `${first} ${last[0]}.` : first;
}
