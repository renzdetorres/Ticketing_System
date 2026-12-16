/**
 * Local mock fixtures. These are the ONLY data source in this slice — no
 * backend API exists yet. Values use the field names from the DataVault
 * Phase 2 Prisma schema (pull request #1); nothing here is invented beyond
 * plausible values for those columns.
 */
import type {
  AuditLog,
  Category,
  Priority,
  ReopenRequest,
  Ticket,
  TicketResponse,
  TicketStatusHistory,
  User,
} from '@/types/domain';

export const mockUsers: User[] = [
  {
    id: '11111111-1111-4111-8111-111111111111',
    email: 'requester@example.test',
    role: 'requester',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: '22222222-2222-4222-8222-222222222222',
    email: 'support@example.test',
    role: 'support_staff',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    email: 'supervisor@example.test',
    role: 'supervisor',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: '44444444-4444-4444-8444-444444444444',
    email: 'admin@example.test',
    role: 'admin',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
];

export const mockCategories: Category[] = [
  {
    id: 'aaaaaaa1-0000-4000-8000-000000000001',
    name: 'Hardware',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: 'aaaaaaa1-0000-4000-8000-000000000002',
    name: 'Software',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: 'aaaaaaa1-0000-4000-8000-000000000003',
    name: 'Network',
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
];

/** Mirrors the migration seed: Low / Medium / High / Urgent, sort order 1-4. */
export const mockPriorities: Priority[] = [
  {
    id: 'bbbbbbb1-0000-4000-8000-000000000001',
    code: 'LOW',
    name: 'Low',
    sortOrder: 1,
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: 'bbbbbbb1-0000-4000-8000-000000000002',
    code: 'MEDIUM',
    name: 'Medium',
    sortOrder: 2,
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: 'bbbbbbb1-0000-4000-8000-000000000003',
    code: 'HIGH',
    name: 'High',
    sortOrder: 3,
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: 'bbbbbbb1-0000-4000-8000-000000000004',
    code: 'URGENT',
    name: 'Urgent',
    sortOrder: 4,
    isActive: true,
    createdAt: '2026-01-04T09:00:00.000Z',
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
];

export const mockTickets: Ticket[] = [
  {
    id: 'ccccccc1-0000-4000-8000-000000000001',
    ticketNumber: 'TK-2026-0001',
    requesterId: mockUsers[0].id,
    categoryId: mockCategories[0].id,
    priorityId: mockPriorities[2].id,
    status: 'Submitted',
    currentAssigneeId: null,
    createdAt: '2026-02-02T08:15:00.000Z',
    updatedAt: '2026-02-02T08:15:00.000Z',
  },
  {
    id: 'ccccccc1-0000-4000-8000-000000000002',
    ticketNumber: 'TK-2026-0002',
    requesterId: mockUsers[0].id,
    categoryId: mockCategories[1].id,
    priorityId: mockPriorities[1].id,
    status: 'In_Progress',
    currentAssigneeId: mockUsers[1].id,
    createdAt: '2026-02-03T10:40:00.000Z',
    updatedAt: '2026-02-05T14:02:00.000Z',
  },
  {
    id: 'ccccccc1-0000-4000-8000-000000000003',
    ticketNumber: 'TK-2026-0003',
    requesterId: mockUsers[0].id,
    categoryId: mockCategories[2].id,
    priorityId: mockPriorities[3].id,
    status: 'On_Hold',
    currentAssigneeId: mockUsers[1].id,
    createdAt: '2026-02-06T07:05:00.000Z',
    updatedAt: '2026-02-07T09:30:00.000Z',
  },
  {
    id: 'ccccccc1-0000-4000-8000-000000000004',
    ticketNumber: 'TK-2026-0004',
    requesterId: mockUsers[0].id,
    categoryId: mockCategories[1].id,
    priorityId: mockPriorities[0].id,
    status: 'Resolved',
    currentAssigneeId: mockUsers[1].id,
    createdAt: '2026-02-08T11:20:00.000Z',
    updatedAt: '2026-02-11T16:45:00.000Z',
  },
  {
    id: 'ccccccc1-0000-4000-8000-000000000005',
    ticketNumber: 'TK-2026-0005',
    requesterId: mockUsers[0].id,
    categoryId: mockCategories[0].id,
    priorityId: mockPriorities[1].id,
    status: 'Closed',
    currentAssigneeId: mockUsers[1].id,
    createdAt: '2026-02-09T13:00:00.000Z',
    updatedAt: '2026-02-14T08:10:00.000Z',
  },
];

export const mockStatusHistory: TicketStatusHistory[] = [
  {
    id: 'ddddddd1-0000-4000-8000-000000000001',
    ticketId: mockTickets[1].id,
    oldStatus: null,
    newStatus: 'Submitted',
    changedById: mockUsers[0].id,
    changedAt: '2026-02-03T10:40:00.000Z',
  },
  {
    id: 'ddddddd1-0000-4000-8000-000000000002',
    ticketId: mockTickets[1].id,
    oldStatus: 'Submitted',
    newStatus: 'Open',
    changedById: mockUsers[2].id,
    changedAt: '2026-02-04T08:00:00.000Z',
  },
  {
    id: 'ddddddd1-0000-4000-8000-000000000003',
    ticketId: mockTickets[1].id,
    oldStatus: 'Open',
    newStatus: 'In_Progress',
    changedById: mockUsers[1].id,
    changedAt: '2026-02-05T14:02:00.000Z',
  },
];

export const mockResponses: TicketResponse[] = [
  {
    id: 'eeeeeee1-0000-4000-8000-000000000001',
    ticketId: mockTickets[1].id,
    authorId: mockUsers[1].id,
    body: 'We have reproduced the problem and are working on a fix.',
    visibility: 'public',
    createdAt: '2026-02-05T14:05:00.000Z',
  },
  {
    id: 'eeeeeee1-0000-4000-8000-000000000002',
    ticketId: mockTickets[1].id,
    authorId: mockUsers[1].id,
    body: 'Escalating to the platform team; needs a supervisor sign-off.',
    visibility: 'internal',
    createdAt: '2026-02-05T14:30:00.000Z',
  },
];

export const mockReopenRequests: ReopenRequest[] = [
  {
    id: 'fffffff1-0000-4000-8000-000000000001',
    ticketId: mockTickets[4].id,
    requestedById: mockUsers[0].id,
    reason: 'The problem came back two days after the ticket was closed.',
    status: 'Pending',
    reviewedById: null,
    reviewedAt: null,
    createdAt: '2026-02-16T09:12:00.000Z',
  },
];

export const mockAuditLogs: AuditLog[] = [
  {
    id: 'abcdabc1-0000-4000-8000-000000000001',
    actorId: mockUsers[3].id,
    action: 'user.role_changed',
    entityType: 'User',
    entityId: mockUsers[1].id,
    metadata: { from: 'requester', to: 'support_staff' },
    createdAt: '2026-02-01T12:00:00.000Z',
  },
  {
    id: 'abcdabc1-0000-4000-8000-000000000002',
    actorId: mockUsers[2].id,
    action: 'ticket.status_changed',
    entityType: 'Ticket',
    entityId: mockTickets[1].id,
    metadata: { from: 'Submitted', to: 'Open' },
    createdAt: '2026-02-04T08:00:00.000Z',
  },
];
