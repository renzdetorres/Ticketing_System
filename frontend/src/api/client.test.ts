import { beforeEach, describe, expect, it } from 'vitest';
import { ApiError, api } from './client';
import { TICKET_NUMBER_PATTERN } from '@/utils/validation';
import { clearTokens, authorizationHeader, getTokens, isAccessTokenExpired } from './tokens';

beforeEach(() => {
  clearTokens();
});

describe('login', () => {
  it('resolves a session for a known fixture address', async () => {
    const session = await api.login({ email: 'admin@example.test', password: 'anything' });
    expect(session.user.role).toBe('admin');
  });

  it('is case- and whitespace-insensitive on the address', async () => {
    const session = await api.login({ email: '  ADMIN@example.test ', password: 'anything' });
    expect(session.user.email).toBe('admin@example.test');
  });

  it('rejects an unknown address with an ApiError', async () => {
    await expect(api.login({ email: 'nobody@example.test', password: 'x' })).rejects.toThrow(
      ApiError,
    );
  });

  it('stores an access/refresh pair and builds a bearer header', async () => {
    expect(authorizationHeader()).toEqual({});
    await api.login({ email: 'support@example.test', password: 'anything' });

    const tokens = getTokens();
    expect(tokens?.accessToken).toBeTruthy();
    expect(tokens?.refreshToken).toBeTruthy();
    expect(authorizationHeader()).toEqual({
      Authorization: `Bearer ${tokens?.accessToken}`,
    });
  });
});

describe('logout', () => {
  it('clears the stored tokens', async () => {
    await api.login({ email: 'support@example.test', password: 'anything' });
    await api.logout();
    expect(getTokens()).toBeNull();
    expect(authorizationHeader()).toEqual({});
  });
});

describe('token freshness', () => {
  it('treats a missing token as expired', () => {
    expect(isAccessTokenExpired()).toBe(true);
  });

  it('mints a new access token on refresh', async () => {
    await api.login({ email: 'support@example.test', password: 'anything' });
    const before = getTokens()?.accessToken;
    const refreshed = await api.refreshSession();
    expect(refreshed.accessToken).not.toBe(before);
    expect(refreshed.refreshToken).toBe(getTokens()?.refreshToken);
  });

  it('refuses to refresh with nothing stored', async () => {
    await expect(api.refreshSession()).rejects.toThrow(ApiError);
  });
});

describe('reference data', () => {
  it('returns the four seeded priorities in sort order', async () => {
    const priorities = await api.listPriorities();
    expect(priorities.map((row) => row.name)).toEqual(['Low', 'Medium', 'High', 'Urgent']);
    expect(priorities.map((row) => row.sortOrder)).toEqual([1, 2, 3, 4]);
  });

  it('returns active categories', async () => {
    const categories = await api.listCategories();
    expect(categories.length).toBeGreaterThan(0);
    expect(categories.every((row) => row.isActive)).toBe(true);
  });
});

describe('tickets', () => {
  it('uses the TK-<year>-<sequence> number format on every fixture', async () => {
    const tickets = await api.listTickets();
    expect(tickets.length).toBeGreaterThan(0);
    for (const ticket of tickets) {
      expect(ticket.ticketNumber).toMatch(TICKET_NUMBER_PATTERN);
    }
  });

  it('filters by requester, assignee and status', async () => {
    const all = await api.listTickets();
    const requesterId = all[0].requesterId;

    const mine = await api.listTickets({ requesterId });
    expect(mine.every((ticket) => ticket.requesterId === requesterId)).toBe(true);

    const onHold = await api.listTickets({ status: 'On_Hold' });
    expect(onHold.every((ticket) => ticket.status === 'On_Hold')).toBe(true);

    const unassigned = await api.listTickets({ assigneeId: 'no-such-id' });
    expect(unassigned).toEqual([]);
  });

  it('rejects an unknown ticket id', async () => {
    await expect(api.getTicket('no-such-id')).rejects.toThrow(ApiError);
  });

  it('returns callers a copy, so a mutation cannot corrupt the fixtures', async () => {
    const first = await api.listTickets();
    first[0].status = 'Rejected';
    const second = await api.listTickets();
    expect(second[0].status).not.toBe('Rejected');
  });
});

describe('ticket responses', () => {
  it('returns both visibilities when unfiltered', async () => {
    const tickets = await api.listTickets();
    const withNotes = tickets[1];
    const responses = await api.listTicketResponses(withNotes.id);
    expect(responses.some((row) => row.visibility === 'internal')).toBe(true);
  });

  it('returns only public responses when asked for public', async () => {
    const tickets = await api.listTickets();
    const responses = await api.listTicketResponses(tickets[1].id, 'public');
    expect(responses.length).toBeGreaterThan(0);
    expect(responses.every((row) => row.visibility === 'public')).toBe(true);
  });
});

describe('status history', () => {
  it('starts from a null old status, matching the first history row', async () => {
    const tickets = await api.listTickets();
    const history = await api.listTicketStatusHistory(tickets[1].id);
    expect(history[0].oldStatus).toBeNull();
    expect(history[0].newStatus).toBe('Submitted');
    expect(history.every((row) => Boolean(row.changedById && row.changedAt))).toBe(true);
  });
});
