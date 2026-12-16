/**
 * Role and permission helper.
 *
 * This decides what the UI *offers*, not what the server *allows*. Every rule
 * here must be enforced again on the server; a hidden button is not an
 * authorization control.
 *
 * Role scopes come from the shared project requirements:
 *  - requester:     submit complaints, upload documents, view own tickets,
 *                   track progress, read staff responses, request reopening.
 *  - support_staff: view assigned tickets, investigate, update status, add
 *                   responses and internal notes, record resolution details.
 *  - supervisor:    monitor all tickets and personnel workload, review overdue
 *                   complaints, evaluate performance, read audit trails.
 *  - admin:         manage users, view all tickets, assign/reassign, manage
 *                   categories and priorities, monitor activity, run reports.
 */
import type { Ticket, TicketStatus, User, UserRole } from '@/types/domain';

export const PERMISSIONS = [
  'ticket:create',
  'ticket:view_own',
  'ticket:view_all',
  'ticket:view_assigned',
  'ticket:update_status',
  'ticket:assign',
  'ticket:respond_public',
  'ticket:respond_internal',
  'ticket:view_internal_notes',
  'ticket:record_resolution',
  'ticket:request_reopen',
  'ticket:review_reopen',
  'ticket:upload_attachment',
  'user:manage',
  'taxonomy:manage',
  'workload:monitor',
  'audit:view',
  'report:generate',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  requester: [
    'ticket:create',
    'ticket:view_own',
    'ticket:request_reopen',
    'ticket:upload_attachment',
  ],
  support_staff: [
    'ticket:view_assigned',
    'ticket:update_status',
    'ticket:respond_public',
    'ticket:respond_internal',
    'ticket:view_internal_notes',
    'ticket:record_resolution',
    'ticket:upload_attachment',
  ],
  supervisor: [
    'ticket:view_all',
    'ticket:view_internal_notes',
    'ticket:review_reopen',
    'workload:monitor',
    'audit:view',
    'report:generate',
  ],
  admin: [
    'ticket:view_all',
    'ticket:view_internal_notes',
    'ticket:assign',
    'ticket:update_status',
    'ticket:review_reopen',
    'user:manage',
    'taxonomy:manage',
    'audit:view',
    'report:generate',
  ],
};

export function permissionsForRole(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function can(user: Pick<User, 'role'> | null, permission: Permission): boolean {
  if (!user) return false;
  return ROLE_PERMISSIONS[user.role].includes(permission);
}

export function hasAnyRole(user: Pick<User, 'role'> | null, roles: readonly UserRole[]): boolean {
  return user ? roles.includes(user.role) : false;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  requester: 'Requester',
  support_staff: 'Support staff',
  supervisor: 'Supervisor',
  admin: 'Administrator',
};

/** Landing route for a role, used after sign-in and on `/`. */
export const ROLE_HOME_PATH: Record<UserRole, string> = {
  requester: '/requester',
  support_staff: '/support',
  supervisor: '/supervisor',
  admin: '/admin',
};

/* ------------------------------------------------------------------------ */
/* Ticket-state rules the UI has to respect                                  */
/* ------------------------------------------------------------------------ */

/**
 * Internal notes (`ticket_responses.visibility = 'internal'`) must never reach
 * a requester. The server is required to filter them out of the requester
 * query; this is the second line of defence, so the component layer never
 * renders one by accident.
 */
export function canSeeInternalNotes(user: Pick<User, 'role'> | null): boolean {
  return can(user, 'ticket:view_internal_notes');
}

/** Terminal states. A closed ticket is not silently editable. */
const LOCKED_STATUSES: readonly TicketStatus[] = ['Closed'];

export function isTicketLocked(ticket: Pick<Ticket, 'status'>): boolean {
  return LOCKED_STATUSES.includes(ticket.status);
}

/**
 * Whether the UI may offer an edit affordance on a ticket. A locked ticket
 * returns false: the screen must show the lock and the reopen path instead of
 * an edit control that silently fails.
 */
export function canEditTicket(
  user: Pick<User, 'role'> | null,
  ticket: Pick<Ticket, 'status'>,
): boolean {
  if (isTicketLocked(ticket)) return false;
  return can(user, 'ticket:update_status') || can(user, 'ticket:assign');
}

/** A requester's route out of a closed ticket. */
export function canRequestReopen(
  user: Pick<User, 'role'> | null,
  ticket: Pick<Ticket, 'status'>,
): boolean {
  return can(user, 'ticket:request_reopen') && ticket.status === 'Closed';
}

/**
 * Reopened tickets keep their prior resolution rows — `ticket_resolutions` is
 * append-only — so resolution history stays visible rather than being hidden
 * once a ticket moves back into the queue.
 */
export function shouldShowResolutionHistory(ticket: Pick<Ticket, 'status'>): boolean {
  return (['Resolved', 'Closed', 'Reopened'] as const).includes(
    ticket.status as 'Resolved' | 'Closed' | 'Reopened',
  );
}
