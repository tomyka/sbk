import type { RegistrationInput } from '../domain/registration';
import type { EmailMessage, EmailSender } from './email';

export interface RegistrationMailContext {
  readonly registration: RegistrationInput;
  /** Human-readable target, e.g. "Treniruočių grupė: Vaikai (8-12 m.)". */
  readonly targetLabel: string;
  readonly clubEmail: string | null;
  readonly siteUrl: string;
}

const yesNo = (v: boolean) => (v ? 'taip' : 'ne');

export function parseAdminEmails(list: string | undefined): string[] {
  return (list ?? '').split(',').map((e) => e.trim()).filter(Boolean);
}

export function confirmationEmail(ctx: RegistrationMailContext): EmailMessage {
  const r = ctx.registration;
  const site = ctx.siteUrl.replace(/\/$/, '');
  const withdraw = ctx.clubEmail
    ? `Sutikimus galite bet kada atšaukti parašę ${ctx.clubEmail}.`
    : 'Sutikimus galite bet kada atšaukti parašę klubui.';
  return {
    to: [r.parentEmail],
    subject: 'ŠBK Kaunas: registracija gauta',
    text: [
      `Sveiki, ${r.parentName},`,
      '',
      'gavome jūsų registraciją. Ją peržiūrėsime ir susisieksime su jumis.',
      '',
      `Vaikas: ${r.childName}, gimimo metai ${r.birthYear}`,
      ctx.targetLabel,
      `Telefonas: ${r.parentPhone}`,
      '',
      `Sutikimas skelbti nuotraukas: ${yesNo(r.consentPhotos)}`,
      `Sutikimas skelbti vardą ir pavardę prie rezultatų: ${yesNo(r.consentResults)}`,
      withdraw,
      '',
      `Kaip tvarkome duomenis: ${site}/privatumas`,
      '',
      'ŠBK Kaunas',
    ].join('\n'),
  };
}

/** Admins get only what they need to act; details stay behind the admin login. */
export function adminNotificationEmail(ctx: RegistrationMailContext, adminEmails: readonly string[]): EmailMessage | null {
  if (adminEmails.length === 0) return null;
  const site = ctx.siteUrl.replace(/\/$/, '');
  return {
    to: adminEmails,
    subject: 'Nauja registracija',
    text: [
      'Gauta nauja registracija.',
      '',
      `Vaikas: ${ctx.registration.childName}`,
      ctx.targetLabel,
      '',
      `Peržiūrėti: ${site}/admin/registracijos`,
    ].join('\n'),
  };
}

/**
 * The registration is already stored when this runs, so a mail failure is logged and swallowed:
 * the parent still sees success and admins still find the registration in the admin area.
 */
export async function sendRegistrationEmails(
  sender: EmailSender,
  ctx: RegistrationMailContext,
  adminEmails: readonly string[],
): Promise<void> {
  const messages = [confirmationEmail(ctx), adminNotificationEmail(ctx, adminEmails)].filter(
    (m): m is EmailMessage => m !== null,
  );
  const results = await Promise.allSettled(messages.map((m) => sender.send(m)));
  results.forEach((result, i) => {
    if (result.status === 'rejected') {
      console.error(`Registration email "${messages[i].subject}" failed`, result.reason);
    }
  });
}
