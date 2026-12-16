import { describe, expect, it } from 'vitest';
import {
  cx,
  displayNameFromEmail,
  formatBytes,
  formatRelative,
  toDateTimeAttribute,
  truncate,
} from './format';

describe('formatBytes', () => {
  it('scales through the unit table', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(1024 * 1024 * 3)).toBe('3 MB');
  });

  it('returns a dash for values that are not sizes', () => {
    expect(formatBytes(-1)).toBe('—');
    expect(formatBytes(Number.NaN)).toBe('—');
  });
});

describe('formatRelative', () => {
  const now = new Date('2026-02-10T12:00:00.000Z');

  it('describes past and future instants', () => {
    expect(formatRelative('2026-02-07T12:00:00.000Z', now)).toBe('3 days ago');
    expect(formatRelative('2026-02-10T10:00:00.000Z', now)).toBe('2 hours ago');
    expect(formatRelative('2026-02-10T14:00:00.000Z', now)).toBe('in 2 hours');
  });

  it('returns a dash for missing or unparseable values', () => {
    expect(formatRelative(null, now)).toBe('—');
    expect(formatRelative('not a date', now)).toBe('—');
  });
});

describe('toDateTimeAttribute', () => {
  it('normalises to an ISO string, or undefined', () => {
    expect(toDateTimeAttribute('2026-02-10T12:00:00.000Z')).toBe('2026-02-10T12:00:00.000Z');
    expect(toDateTimeAttribute(null)).toBeUndefined();
    expect(toDateTimeAttribute('nonsense')).toBeUndefined();
  });
});

describe('displayNameFromEmail', () => {
  it('uses the local part, since users has no display-name column', () => {
    expect(displayNameFromEmail('support@example.test')).toBe('support');
    expect(displayNameFromEmail('no-at-sign')).toBe('no-at-sign');
  });
});

describe('truncate', () => {
  it('leaves short strings alone and cuts long ones on a word boundary', () => {
    expect(truncate('short', 10)).toBe('short');
    expect(truncate('the quick brown fox jumps', 15)).toBe('the quick brown…');
  });
});

describe('cx', () => {
  it('drops falsy class names', () => {
    expect(cx('a', false, null, undefined, 'b')).toBe('a b');
    expect(cx()).toBe('');
  });
});
