export type ContentStatus = 'draft' | 'published';
export type PublicationState = 'draft' | 'scheduled' | 'published';

export interface Publishable {
  readonly status: ContentStatus;
  readonly publishedAt: string;
}

export function publicationState(item: Publishable, now: Date): PublicationState {
  if (item.status === 'draft') return 'draft';
  return new Date(item.publishedAt).getTime() > now.getTime() ? 'scheduled' : 'published';
}

export const PUBLICATION_LABELS: Record<PublicationState, string> = {
  draft: 'Juodraštis',
  scheduled: 'Suplanuotas',
  published: 'Paskelbtas',
};
