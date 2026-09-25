import type { AdminStore } from './admin';
import type { RegistrationTarget } from '../domain/registration';

export interface TargetOption {
  readonly type: RegistrationTarget;
  readonly id: number;
  readonly name: string;
}

export interface RegistrationTargets {
  readonly options: readonly TargetOption[];
  nameOf(target: { targetType: RegistrationTarget; targetId: number }): string;
}

/** Names of every training group and event a registration can point to, loaded once per request. */
export async function loadRegistrationTargets(store: AdminStore): Promise<RegistrationTargets> {
  const [groups, events] = await Promise.all([store.list('training_groups'), store.list('events')]);
  const options: TargetOption[] = [
    ...groups.map((g) => ({ type: 'training' as const, id: g.id, name: g.name })),
    ...events.map((e) => ({ type: 'event' as const, id: e.id, name: `${e.title} (${e.startsOn})` })),
  ];
  const byKey = new Map(options.map((o) => [`${o.type}-${o.id}`, o.name]));
  return {
    options,
    nameOf: (t) => byKey.get(`${t.targetType}-${t.targetId}`) ?? (t.targetType === 'training' ? 'Ištrinta grupė' : 'Ištrintos varžybos'),
  };
}
