/**
 * The single server-access boundary for the whole application.
 *
 * The backend API does NOT exist yet and there is no API contract, so every
 * function below is a stub: it resolves local fixtures after a short delay and
 * carries an explicit `TODO: wire to backend API` marker. There is deliberately
 * no base URL, no `fetch`, and no HTTP client in this file — adding one before a
 * contract exists would mean guessing endpoints.
 *
 * When the contract lands, replace the bodies here and nothing else: no module
 * outside `src/api/` is allowed to reach the network.
 */
import {
  mockAuditLogs,
  mockCategories,
  mockPriorities,
  mockReopenRequests,
  mockResponses,
  mockStatusHistory,
  mockTickets,
  mockUsers,
} from './fixtures';
import type {
  AuditLog,
  Category,
  Priority,
  ReopenRequest,
  Ticket,
  TicketResponse,
  TicketStatus,
  TicketStatusHistory,
  User,
  UserRole,
  Uuid,
} from '@/types/domain';
import {
  clearTokens,
  getTokens,
  isAccessTokenExpired,
  setTokens,
  type AuthTokens,
} from './tokens';

/** Simulated latency so loading states are exercisable in the shell. */
const STUB_LATENCY_MS = 300;

function stub<T>(value: T, delayMs = STUB_LATENCY_MS): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(value)), delayMs);
  });
}

/** Error shape the UI renders. The real API's error body is unknown. */
export class ApiError extends Error {
  readonly code: string;

  constructor(message: string, code = 'stub_error') {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

/* ------------------------------------------------------------------------ */
/* Auth                                                                      */
/* ------------------------------------------------------------------------ */

export interface LoginCredentials {
  email: string;
  password: string;
}

/**
 * Auth is JWT over REST. `auth_sessions` stores only a `token_hash`
 * server-side, so the hash itself never reaches the browser; the access and
 * refresh tokens do. The exact response envelope is unknown.
 * TODO: confirm the session payload once the backend API contract is defined.
 */
export interface Session {
  user: User;
  expiresAt: string;
}

/** A fake, clearly-marked JWT-shaped string. Never a real signed token. */
function stubToken(kind: 'access' | 'refresh', subject: Uuid): string {
  return `stub.${kind}.${subject}`;
}

function stubTokensFor(user: User): AuthTokens {
  return {
    accessToken: stubToken('access', user.id),
    refreshToken: stubToken('refresh', user.id),
    accessTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
}

/**
 * TODO: wire to backend API.
 * Mocks: resolves a `Session` for the fixture user whose `email` matches and
 * stores a stub access/refresh pair, rejects with
 * `ApiError('invalid_credentials')` otherwise. Any non-empty password is
 * accepted — no password is ever checked in the browser.
 */
export async function login({ email }: LoginCredentials): Promise<Session> {
  const user = mockUsers.find((candidate) => candidate.email === email.trim().toLowerCase());
  if (!user) {
    return stub(null).then(() => {
      throw new ApiError('Email or password is incorrect.', 'invalid_credentials');
    });
  }
  const session = await stub({
    user,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
  setTokens(stubTokensFor(user));
  return session;
}

/**
 * TODO: wire to backend API.
 * Mocks: clears the in-memory token pair and resolves. Revoking
 * `auth_sessions.revoked_at` server-side is what the real call must also do.
 */
export async function logout(): Promise<void> {
  try {
    await stub(undefined);
  } finally {
    clearTokens();
  }
}

/**
 * TODO: wire to backend API.
 * Mocks: exchanges the stored refresh token for a new stub access token, or
 * rejects with `ApiError('session_expired')` when there is nothing to refresh.
 * The real call is the only place allowed to mint a new access token.
 */
export async function refreshSession(): Promise<AuthTokens> {
  const current = getTokens();
  if (!current) {
    throw new ApiError('Your session has ended. Sign in again.', 'session_expired');
  }
  const next: AuthTokens = {
    ...current,
    accessToken: `${current.accessToken}.refreshed`,
    accessTokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
  setTokens(next);
  return stub(next, 0);
}

/**
 * TODO: wire to backend API.
 * Mocks: always resolves `null`. Tokens live in memory only, so a reload starts
 * signed out; restoring a session needs a real endpoint (or an httpOnly refresh
 * cookie) that does not exist yet.
 */
export async function getCurrentSession(): Promise<Session | null> {
  return stub(null, 0);
}

/**
 * Where the HTTP layer will go when a contract exists: refresh first if the
 * access token is stale, then send the request with `authorizationHeader()`.
 * Exported so the policy is visible and testable now; it performs no request.
 */
export async function ensureFreshAccessToken(): Promise<void> {
  if (getTokens() && isAccessTokenExpired()) {
    await refreshSession();
  }
}

/**
 * TODO: wire to backend API.
 * Mocks: always resolves, regardless of whether the address exists. That is
 * also the correct production behaviour — it avoids leaking which accounts are
 * registered.
 */
export async function requestPasswordReset(_email: string): Promise<void> {
  return stub(undefined);
}

/* ------------------------------------------------------------------------ */
/* Reference data                                                            */
/* ------------------------------------------------------------------------ */

/**
 * TODO: wire to backend API.
 * Mocks: the three fixture `categories` rows (Hardware, Software, Network).
 */
export async function listCategories(): Promise<Category[]> {
  return stub(mockCategories);
}

/**
 * TODO: wire to backend API.
 * Mocks: the four seeded `priorities` rows (Low, Medium, High, Urgent) in
 * `sortOrder` order.
 */
export async function listPriorities(): Promise<Priority[]> {
  return stub([...mockPriorities].sort((a, b) => a.sortOrder - b.sortOrder));
}

/* ------------------------------------------------------------------------ */
/* Tickets                                                                   */
/* ------------------------------------------------------------------------ */

export interface TicketQuery {
  requesterId?: Uuid;
  assigneeId?: Uuid;
  status?: TicketStatus;
}

/**
 * TODO: wire to backend API.
 * Mocks: the five fixture `tickets` rows, filtered in memory by whichever of
 * `requesterId` / `assigneeId` / `status` is supplied. Real filtering,
 * pagination and authorization all belong in the database predicate.
 */
export async function listTickets(query: TicketQuery = {}): Promise<Ticket[]> {
  const rows = mockTickets.filter((ticket) => {
    if (query.requesterId && ticket.requesterId !== query.requesterId) return false;
    if (query.assigneeId && ticket.currentAssigneeId !== query.assigneeId) return false;
    if (query.status && ticket.status !== query.status) return false;
    return true;
  });
  return stub(rows);
}

/**
 * TODO: wire to backend API.
 * Mocks: the fixture ticket with that `id`, or rejects with
 * `ApiError('not_found')`.
 */
export async function getTicket(id: Uuid): Promise<Ticket> {
  const ticket = mockTickets.find((candidate) => candidate.id === id);
  if (!ticket) {
    return stub(null).then(() => {
      throw new ApiError(`No ticket with id ${id}.`, 'not_found');
    });
  }
  return stub(ticket);
}

/**
 * TODO: wire to backend API.
 * Mocks: the fixture `ticket_status_history` rows for that ticket, oldest
 * first. Append-only at the database boundary.
 */
export async function listTicketStatusHistory(ticketId: Uuid): Promise<TicketStatusHistory[]> {
  return stub(mockStatusHistory.filter((row) => row.ticketId === ticketId));
}

/**
 * TODO: wire to backend API.
 * Mocks: the fixture `ticket_responses` rows for that ticket. `visibility` is
 * passed through so the caller can ask for public-only; the real query MUST
 * filter `visibility = 'public'` in the database predicate for requesters
 * rather than relying on this argument.
 */
export async function listTicketResponses(
  ticketId: Uuid,
  visibility?: TicketResponse['visibility'],
): Promise<TicketResponse[]> {
  return stub(
    mockResponses.filter(
      (row) => row.ticketId === ticketId && (!visibility || row.visibility === visibility),
    ),
  );
}

/* ------------------------------------------------------------------------ */
/* Reopen requests                                                           */
/* ------------------------------------------------------------------------ */

/**
 * TODO: wire to backend API.
 * Mocks: the single fixture `reopen_requests` row, filtered by `status` when
 * one is given.
 */
export async function listReopenRequests(
  status?: ReopenRequest['status'],
): Promise<ReopenRequest[]> {
  return stub(mockReopenRequests.filter((row) => !status || row.status === status));
}

/* ------------------------------------------------------------------------ */
/* Administration                                                            */
/* ------------------------------------------------------------------------ */

/**
 * TODO: wire to backend API.
 * Mocks: the four fixture `users` rows (one per role), filtered by `role` when
 * one is given.
 */
export async function listUsers(role?: UserRole): Promise<User[]> {
  return stub(mockUsers.filter((user) => !role || user.role === role));
}

/**
 * TODO: wire to backend API.
 * Mocks: the two fixture `audit_logs` rows, newest first.
 */
export async function listAuditLogs(): Promise<AuditLog[]> {
  return stub(
    [...mockAuditLogs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

/**
 * Every stubbed call in one object, so a reader can see the full server surface
 * this slice touches at a glance.
 */
export const api = {
  login,
  logout,
  refreshSession,
  getCurrentSession,
  ensureFreshAccessToken,
  requestPasswordReset,
  listCategories,
  listPriorities,
  listTickets,
  getTicket,
  listTicketStatusHistory,
  listTicketResponses,
  listReopenRequests,
  listUsers,
  listAuditLogs,
} as const;

export type Api = typeof api;
