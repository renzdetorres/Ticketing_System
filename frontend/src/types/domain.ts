/**
 * Domain types mirrored from the DataVault Phase 2 Prisma schema.
 *
 * Source: pull request renzdetorres/ticketing_system#1, branch
 * `renzdetorres/datavault-phase2-schema`, file `prisma/schema.prisma`.
 *
 * Only fields that exist in that schema are declared here. Where the UI would
 * normally want a field the schema does not define, the gap is marked with a
 * TODO instead of being invented. These are *database* shapes; the API response
 * shapes are unknown because no API contract exists yet.
 */

/** `enum UserRole` */
export const USER_ROLES = ['requester', 'support_staff', 'supervisor', 'admin'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/**
 * `enum TicketStatus`. The schema maps two values to strings containing a
 * space (`In_Progress @map("In Progress")`, `On_Hold @map("On Hold")`). Which
 * spelling crosses the wire depends on an API contract that does not exist yet,
 * so the Prisma client spelling is used and `TICKET_STATUS_LABELS` carries the
 * display text.
 * TODO: confirm the wire spelling once the backend API contract is defined.
 */
export const TICKET_STATUSES = [
  'Submitted',
  'Open',
  'In_Progress',
  'On_Hold',
  'Resolved',
  'Closed',
  'Rejected',
  'Reopened',
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  Submitted: 'Submitted',
  Open: 'Open',
  In_Progress: 'In Progress',
  On_Hold: 'On Hold',
  Resolved: 'Resolved',
  Closed: 'Closed',
  Rejected: 'Rejected',
  Reopened: 'Reopened',
};

/** `enum ResponseVisibility` */
export const RESPONSE_VISIBILITIES = ['public', 'internal'] as const;
export type ResponseVisibility = (typeof RESPONSE_VISIBILITIES)[number];

/** `enum ReopenRequestStatus` */
export const REOPEN_REQUEST_STATUSES = ['Pending', 'Approved', 'Rejected'] as const;
export type ReopenRequestStatus = (typeof REOPEN_REQUEST_STATUSES)[number];

/** UUID primary keys are `@db.Uuid`; timestamps are ISO-8601 `@db.Timestamptz(6)`. */
export type Uuid = string;
export type IsoTimestamp = string;

/**
 * `model User` (`users`).
 * TODO: the schema has no display-name field. Until one exists (or the API
 * contract supplies one) the UI falls back to `email`.
 */
export interface User {
  id: Uuid;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

/** `model Category` (`categories`). */
export interface Category {
  id: Uuid;
  name: string;
  isActive: boolean;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

/** `model Priority` (`priorities`). Seeded as Low / Medium / High / Urgent, sort order 1-4. */
export interface Priority {
  id: Uuid;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

/**
 * `model Ticket` (`tickets`).
 * TODO: the schema defines no subject/title or body/description column on
 * `tickets`. The ticket list and detail screens therefore identify tickets by
 * `ticketNumber` only. Do not add a `title` field here before the schema or the
 * API contract defines one.
 */
export interface Ticket {
  id: Uuid;
  ticketNumber: string;
  requesterId: Uuid;
  categoryId: Uuid;
  priorityId: Uuid;
  status: TicketStatus;
  currentAssigneeId: Uuid | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

/** `model TicketStatusHistory` (`ticket_status_history`). Append-only. */
export interface TicketStatusHistory {
  id: Uuid;
  ticketId: Uuid;
  oldStatus: TicketStatus | null;
  newStatus: TicketStatus;
  changedById: Uuid;
  changedAt: IsoTimestamp;
}

/** `model TicketAssignment` (`ticket_assignments`). Append-only. */
export interface TicketAssignment {
  id: Uuid;
  ticketId: Uuid;
  assignedToId: Uuid;
  assignedById: Uuid;
  assignedAt: IsoTimestamp;
}

/**
 * `model TicketResponse` (`ticket_responses`).
 * Requester-facing queries must filter `visibility = 'public'` in the database
 * predicate (see the pull request's README); the UI must not rely on
 * client-side filtering for that.
 */
export interface TicketResponse {
  id: Uuid;
  ticketId: Uuid;
  authorId: Uuid;
  body: string;
  visibility: ResponseVisibility;
  createdAt: IsoTimestamp;
}

/** `model TicketAttachment` (`ticket_attachments`). `sizeBytes` is a `BigInt` column. */
export interface TicketAttachment {
  id: Uuid;
  ticketId: Uuid;
  uploaderId: Uuid;
  storageKey: string;
  fileName: string;
  contentType: string | null;
  sizeBytes: number;
  checksum: string | null;
  createdAt: IsoTimestamp;
}

/** `model TicketResolution` (`ticket_resolutions`). Append-only. */
export interface TicketResolution {
  id: Uuid;
  ticketId: Uuid;
  resolutionDetails: string;
  resolvedById: Uuid;
  resolvedAt: IsoTimestamp;
  createdAt: IsoTimestamp;
}

/** `model ReopenRequest` (`reopen_requests`). Moves once from Pending to Approved or Rejected. */
export interface ReopenRequest {
  id: Uuid;
  ticketId: Uuid;
  requestedById: Uuid;
  reason: string;
  status: ReopenRequestStatus;
  reviewedById: Uuid | null;
  reviewedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp;
}

/** `model AuditLog` (`audit_logs`). Append-only. */
export interface AuditLog {
  id: Uuid;
  actorId: Uuid;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: IsoTimestamp;
}

/**
 * `model AuthSession` (`auth_sessions`). `tokenHash` is a server-side column and
 * is deliberately not modelled here: the browser must never see it.
 */
export interface AuthSessionSummary {
  id: Uuid;
  userId: Uuid;
  expiresAt: IsoTimestamp;
  revokedAt: IsoTimestamp | null;
  createdAt: IsoTimestamp;
}
