import type { UserRole } from '@/types/domain';

export interface NavItem {
  label: string;
  to: string;
  /** Roles that see this item. The server must re-check on every request. */
  roles: readonly UserRole[];
}

/**
 * Sidebar navigation, derived from the role scopes in the shared project
 * requirements. Items are filtered by the signed-in user's role; hiding a link
 * is a convenience, not an access control.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'My tickets', to: '/requester', roles: ['requester'] },
  { label: 'Submit a complaint', to: '/requester/new', roles: ['requester'] },
  { label: 'Reopen requests', to: '/requester/reopen', roles: ['requester'] },

  { label: 'Assigned to me', to: '/support', roles: ['support_staff'] },
  { label: 'Previously handled', to: '/support/history', roles: ['support_staff'] },

  { label: 'All tickets', to: '/supervisor', roles: ['supervisor'] },
  { label: 'Personnel workload', to: '/supervisor/workload', roles: ['supervisor'] },
  { label: 'Overdue review', to: '/supervisor/overdue', roles: ['supervisor'] },
  { label: 'Audit trail', to: '/supervisor/audit', roles: ['supervisor'] },

  { label: 'Overview', to: '/admin', roles: ['admin'] },
  { label: 'Users', to: '/admin/users', roles: ['admin'] },
  { label: 'Categories & priorities', to: '/admin/taxonomy', roles: ['admin'] },
  { label: 'Reports', to: '/admin/reports', roles: ['admin'] },
];

export function navItemsForRole(role: UserRole | undefined): NavItem[] {
  if (!role) return [];
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}
