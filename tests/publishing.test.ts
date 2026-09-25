import { describe, expect, it } from 'vitest';
import { publicationState } from '../src/domain/publishing';

const now = new Date('2026-09-25T10:00:00Z');

describe('publicationState', () => {
  it('is draft whatever the date', () => {
    expect(publicationState({ status: 'draft', publishedAt: '2026-01-01T00:00:00Z' }, now)).toBe('draft');
  });
  it('is scheduled when published in the future', () => {
    expect(publicationState({ status: 'published', publishedAt: '2026-09-28T06:00:00Z' }, now)).toBe('scheduled');
  });
  it('is published when the date has come', () => {
    expect(publicationState({ status: 'published', publishedAt: '2026-09-25T10:00:00Z' }, now)).toBe('published');
  });
});
