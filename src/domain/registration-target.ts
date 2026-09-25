import type { RegistrationTarget } from './registration';

/** The registration form submits one select value such as "training:3" or "event:7". */
export function encodeTarget(type: RegistrationTarget, id: number): string {
  return `${type}:${id}`;
}

/** Splits the select value into the targetType/targetId fields that validateRegistration checks. */
export function decodeTarget(value: string | undefined): { targetType: string; targetId: string } {
  const [targetType = '', targetId = ''] = (value ?? '').split(':');
  return { targetType, targetId };
}

/** Preselection from /registracija?grupe=<id> or ?varzybos=<id>. */
export function preselectedTarget(params: URLSearchParams): string | null {
  const group = params.get('grupe');
  if (group && /^\d+$/.test(group)) return encodeTarget('training', Number(group));
  const event = params.get('varzybos');
  if (event && /^\d+$/.test(event)) return encodeTarget('event', Number(event));
  return null;
}

/** Only club events take registrations, and only while the admin keeps them open. */
export function canRegisterForEvent(event: { kind: string; registrationOpen: boolean }): boolean {
  return event.kind === 'club' && event.registrationOpen;
}
