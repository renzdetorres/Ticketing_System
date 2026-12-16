import { describe, expect, it } from 'vitest';
import type { Ticket, UserRole } from '@/types/domain';
import {
  canEditTicket,
  canRequestReopen,
  canSeeInternalNotes,
  can,
  hasAnyRole,
  isTicketLocked,
  shouldShowResolutionHistory,
} from './permissions';

const asUser = (role: UserRole) => ({ role });
const ticketWith = (status: Ticket['status']) => ({ status });

describe('can', () => {
  it('grants a requester only their own ticket scope', () => {
    expect(can(asUser('requester'), 'ticket:create')).toBe(true);
    expect(can(asUser('requester'), 'ticket:view_own')).toBe(true);
    expect(can(asUser('requester'), 'ticket:view_all')).toBe(false);
    expect(can(asUser('requester'), 'user:manage')).toBe(false);
  });

  it('lets support staff work tickets but not manage users', () => {
    expect(can(asUser('support_staff'), 'ticket:update_status')).toBe(true);
    expect(can(asUser('support_staff'), 'ticket:respond_internal')).toBe(true);
    expect(can(asUser('support_staff'), 'user:manage')).toBe(false);
    expect(can(asUser('support_staff'), 'ticket:assign')).toBe(false);
  });

  it('gives supervisors oversight and admins administration', () => {
    expect(can(asUser('supervisor'), 'audit:view')).toBe(true);
    expect(can(asUser('supervisor'), 'workload:monitor')).toBe(true);
    expect(can(asUser('admin'), 'user:manage')).toBe(true);
    expect(can(asUser('admin'), 'taxonomy:manage')).toBe(true);
    expect(can(asUser('admin'), 'ticket:assign')).toBe(true);
  });

  it('denies everything when signed out', () => {
    expect(can(null, 'ticket:view_own')).toBe(false);
    expect(hasAnyRole(null, ['admin'])).toBe(false);
  });
});

describe('internal note visibility', () => {
  // The requirement: internal notes must never be rendered in a requester view.
  it('hides internal notes from requesters only', () => {
    expect(canSeeInternalNotes(asUser('requester'))).toBe(false);
    expect(canSeeInternalNotes(null)).toBe(false);
    expect(canSeeInternalNotes(asUser('support_staff'))).toBe(true);
    expect(canSeeInternalNotes(asUser('supervisor'))).toBe(true);
    expect(canSeeInternalNotes(asUser('admin'))).toBe(true);
  });
});

describe('closed tickets', () => {
  it('treats Closed as locked and every other status as open to change', () => {
    expect(isTicketLocked(ticketWith('Closed'))).toBe(true);
    for (const status of ['Submitted', 'Open', 'In_Progress', 'On_Hold', 'Resolved', 'Reopened'] as const) {
      expect(isTicketLocked(ticketWith(status))).toBe(false);
    }
  });

  it('offers no edit affordance on a closed ticket, whatever the role', () => {
    for (const role of ['support_staff', 'supervisor', 'admin'] as const) {
      expect(canEditTicket(asUser(role), ticketWith('Closed'))).toBe(false);
    }
    expect(canEditTicket(asUser('support_staff'), ticketWith('Open'))).toBe(true);
    expect(canEditTicket(asUser('admin'), ticketWith('Open'))).toBe(true);
  });

  it('offers reopening to the requester on a closed ticket only', () => {
    expect(canRequestReopen(asUser('requester'), ticketWith('Closed'))).toBe(true);
    expect(canRequestReopen(asUser('requester'), ticketWith('Resolved'))).toBe(false);
    expect(canRequestReopen(asUser('support_staff'), ticketWith('Closed'))).toBe(false);
  });
});

describe('resolution history', () => {
  // The requirement: a reopened ticket must preserve prior resolution history.
  it('stays visible once a ticket has been resolved, closed or reopened', () => {
    expect(shouldShowResolutionHistory(ticketWith('Reopened'))).toBe(true);
    expect(shouldShowResolutionHistory(ticketWith('Resolved'))).toBe(true);
    expect(shouldShowResolutionHistory(ticketWith('Closed'))).toBe(true);
    expect(shouldShowResolutionHistory(ticketWith('Submitted'))).toBe(false);
  });
});
