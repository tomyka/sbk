import { describe, expect, it, vi } from 'vitest';
import type { RegistrationInput } from '../src/domain/registration';
import type { EmailMessage, EmailSender } from '../src/services/email';
import {
  adminNotificationEmail, confirmationEmail, parseAdminEmails, sendRegistrationEmails,
} from '../src/services/registration-mail';

const registration: RegistrationInput = {
  targetType: 'training',
  targetId: 2,
  childName: 'Jonas Jonaitis',
  birthYear: 2016,
  parentName: 'Ona Jonaitienė',
  parentEmail: 'ona@example.com',
  parentPhone: '+370 600 00000',
  notes: 'Ateis su broliu',
  consentPhotos: true,
  consentResults: false,
  consentChildAgrees: false,
};
const ctx = {
  registration,
  targetLabel: 'Treniruočių grupė: Vaikai',
  clubEmail: 'info@example.lt',
  siteUrl: 'https://sbk.example/',
};

describe('parseAdminEmails', () => {
  it('splits and trims a comma list', () => {
    expect(parseAdminEmails(' a@x.lt, b@x.lt ,,')).toEqual(['a@x.lt', 'b@x.lt']);
    expect(parseAdminEmails('')).toEqual([]);
    expect(parseAdminEmails(undefined)).toEqual([]);
  });
});

describe('confirmationEmail', () => {
  it('goes to the parent with the target, consents and withdrawal address', () => {
    const m = confirmationEmail(ctx);
    expect(m.to).toEqual(['ona@example.com']);
    expect(m.text).toContain('Jonas Jonaitis');
    expect(m.text).toContain('Treniruočių grupė: Vaikai');
    expect(m.text).toContain('nuotraukas: taip');
    expect(m.text).toContain('rezultatų: ne');
    expect(m.text).toContain('info@example.lt');
    expect(m.text).toContain('https://sbk.example/privatumas');
  });
});

describe('adminNotificationEmail', () => {
  it('contains only the child name, target and admin link', () => {
    const m = adminNotificationEmail(ctx, ['admin@x.lt']);
    expect(m?.to).toEqual(['admin@x.lt']);
    expect(m?.text).toContain('Jonas Jonaitis');
    expect(m?.text).toContain('https://sbk.example/admin/registracijos');
    expect(m?.text).not.toContain('ona@example.com');
    expect(m?.text).not.toContain('+370');
    expect(m?.text).not.toContain('Ateis su broliu');
  });

  it('is skipped when no admins are configured', () => {
    expect(adminNotificationEmail(ctx, [])).toBeNull();
  });
});

describe('sendRegistrationEmails', () => {
  it('sends both messages', async () => {
    const sent: EmailMessage[] = [];
    const sender: EmailSender = { send: async (m) => { sent.push(m); } };
    await sendRegistrationEmails(sender, ctx, ['admin@x.lt']);
    expect(sent.map((m) => m.to[0])).toEqual(['ona@example.com', 'admin@x.lt']);
  });

  it('does not throw when sending fails', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const sender: EmailSender = { send: async () => { throw new Error('down'); } };
    await expect(sendRegistrationEmails(sender, ctx, ['admin@x.lt'])).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledTimes(2);
    error.mockRestore();
  });
});
