/**
 * Display formatting helpers.
 *
 * Every timestamp from the database is `timestamptz` serialised as ISO-8601
 * UTC; these render it in the viewer's local zone.
 */
import type { IsoTimestamp } from '@/types/domain';

const DATE_TIME_FORMAT = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

function parse(value: IsoTimestamp | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "2 Feb 2026, 08:15", or an em dash when there is nothing to show. */
export function formatDateTime(value: IsoTimestamp | null | undefined): string {
  const date = parse(value);
  return date ? DATE_TIME_FORMAT.format(date) : '—';
}

/** "2 Feb 2026", or an em dash. */
export function formatDate(value: IsoTimestamp | null | undefined): string {
  const date = parse(value);
  return date ? DATE_FORMAT.format(date) : '—';
}

/** Machine-readable value for a `<time datetime="...">` attribute. */
export function toDateTimeAttribute(value: IsoTimestamp | null | undefined): string | undefined {
  return parse(value)?.toISOString();
}

const RELATIVE_FORMAT = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
];

/** "3 days ago" / "in 2 hours". `now` is injectable so tests stay stable. */
export function formatRelative(
  value: IsoTimestamp | null | undefined,
  now: Date = new Date(),
): string {
  const date = parse(value);
  if (!date) return '—';
  const diffMs = date.getTime() - now.getTime();
  for (const [unit, unitMs] of RELATIVE_UNITS) {
    if (Math.abs(diffMs) >= unitMs) {
      return RELATIVE_FORMAT.format(Math.round(diffMs / unitMs), unit);
    }
  }
  return RELATIVE_FORMAT.format(Math.round(diffMs / 1000), 'second');
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** `ticket_attachments.size_bytes` is a BigInt column; render it readably. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < BYTE_UNITS.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const rounded = unitIndex === 0 ? value : Math.round(value * 10) / 10;
  return `${rounded} ${BYTE_UNITS[unitIndex]}`;
}

/**
 * `users` has no display-name column, so a person is identified by email.
 * Everything before the `@` is the best short label available.
 * TODO: use a real display name if the schema or API contract adds one.
 */
export function displayNameFromEmail(emailAddress: string): string {
  const [local] = emailAddress.split('@');
  return local || emailAddress;
}

/** Trims to a whole word and appends an ellipsis. */
export function truncate(value: string, maxChars: number): string {
  if (value.length <= maxChars) return value;
  const cut = value.slice(0, maxChars);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxChars * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Joins truthy class names; keeps conditional Tailwind lists readable. */
export function cx(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(' ');
}
