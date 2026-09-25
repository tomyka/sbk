import { describe, expect, it } from 'vitest';
import { csvFilename, filterRegistrations, parseRegistrationFilter, registrationCsv } from '../src/domain/registration-admin';

const reg = (over: Partial<Parameters<typeof registrationCsv>[0][number]> = {}) => ({
  id: 1,
  targetType: 'training' as const,
  targetId: 2,
  childName: 'Jonas Jonaitis',
  birthYear: 2015,
  parentName: 'Ona Jonaitienė',
  parentEmail: 'ona@example.com',
  parentPhone: '+37060000000',
  notes: null,
  consentPhotos: true,
  consentResults: false,
  consentChildAgrees: false,
  consentVersion: '2026-09',
  consentUpdatedAt: '2026-09-20T10:00:00Z',
  status: 'new' as const,
  membershipEndedAt: null,
  createdAt: '2026-09-20T10:00:00Z',
  ...over,
});

describe('parseRegistrationFilter', () => {
  it('reads status and target from the query', () => {
    expect(parseRegistrationFilter(new URLSearchParams('busena=confirmed&tikslas=event-4'))).toEqual({
      status: 'confirmed',
      target: { type: 'event', id: 4 },
    });
  });

  it('ignores unknown values', () => {
    expect(parseRegistrationFilter(new URLSearchParams('busena=x&tikslas=kita-1'))).toEqual({});
  });
});

describe('filterRegistrations', () => {
  it('keeps only the chosen target', () => {
    const list = [reg({ id: 1 }), reg({ id: 2, targetType: 'event', targetId: 2 }), reg({ id: 3, targetId: 5 })];
    expect(filterRegistrations(list, { target: { type: 'training', id: 2 } }).map((r) => r.id)).toEqual([1]);
    expect(filterRegistrations(list, {}).map((r) => r.id)).toEqual([1, 2, 3]);
  });
});

describe('registrationCsv', () => {
  it('writes a header and one Lithuanian row per registration with the target name', () => {
    const csv = registrationCsv([reg({ membershipEndedAt: '2026-09-24T21:30:00Z' })], () => 'Vaikai 8-12 m.');
    const lines = csv.replace(/^﻿/, '').split('\r\n');
    expect(lines[0]).toBe(
      'ID;Pateikta;Būsena;Tikslas;Vaikas;Gimimo metai;Tėvai / globėjai;El. paštas;Telefonas;Pastabos;Sutikimas: nuotraukos;Sutikimas: rezultatai;Vaikas sutinka;Sutikimų versija;Sutikimai atnaujinti;Narystė baigta',
    );
    expect(lines[1]).toBe(
      "1;2026-09-20 13:00;Nauja;Vaikai 8-12 m.;Jonas Jonaitis;2015;Ona Jonaitienė;ona@example.com;'+37060000000;;Taip;Ne;Ne;2026-09;2026-09-20 13:00;2026-09-25",
    );
  });
});

describe('csvFilename', () => {
  it('uses the Vilnius date', () => {
    expect(csvFilename(new Date('2026-09-25T22:30:00Z'))).toBe('registracijos-2026-09-26.csv');
  });
});
