import type { ReactNode } from 'react';
import { TICKET_STATUS_LABELS, type TicketStatus } from '@/types/domain';
import { cx } from '@/utils/format';

export type BadgeTone = 'neutral' | 'info' | 'progress' | 'warning' | 'success' | 'danger';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-200 text-slate-800',
  info: 'bg-sky-100 text-sky-900',
  progress: 'bg-indigo-100 text-indigo-900',
  warning: 'bg-amber-100 text-amber-900',
  success: 'bg-emerald-100 text-emerald-900',
  danger: 'bg-red-100 text-red-900',
};

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Status tones carry meaning, so the label is always present as text — colour
 * is never the only signal.
 */
const STATUS_TONES: Record<TicketStatus, BadgeTone> = {
  Submitted: 'info',
  Open: 'info',
  In_Progress: 'progress',
  On_Hold: 'warning',
  Resolved: 'success',
  Closed: 'neutral',
  Rejected: 'danger',
  Reopened: 'warning',
};

export interface StatusPillProps {
  status: TicketStatus;
  className?: string;
}

export function StatusPill({ status, className }: StatusPillProps) {
  return (
    <Badge tone={STATUS_TONES[status]} className={className}>
      {TICKET_STATUS_LABELS[status]}
    </Badge>
  );
}
