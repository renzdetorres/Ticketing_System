import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { AppShell } from '@/layout/AppShell';
import { ROLE_HOME_PATH } from '@/utils/permissions';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { TicketDetailPage } from '@/pages/TicketDetailPage';
import { MyTicketsPage, NewTicketPage, RequesterReopenPage } from '@/pages/requester';
import { AssignedTicketsPage, HandledHistoryPage } from '@/pages/support';
import {
  AllTicketsPage,
  AuditTrailPage,
  OverduePage,
  WorkloadPage,
} from '@/pages/supervisor';
import {
  AdminOverviewPage,
  ReportsPage,
  TaxonomyPage,
  UserManagementPage,
} from '@/pages/admin';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';

/** Sends `/` to the right home for the signed-in role. */
function RoleHomeRedirect() {
  const { status, user } = useAuth();
  if (status === 'loading') return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME_PATH[user.role]} replace />;
}

/**
 * Route table.
 *
 * Role gating lives on the route, not inside the page, so a page cannot be
 * reached by a role the route does not list. These are UI gates — the server
 * must enforce the same rules.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/" element={<RoleHomeRedirect />} />

          {/* Any signed-in role may open a ticket; which tickets they may read
              is a server-side decision. */}
          <Route path="/tickets/:ticketId" element={<TicketDetailPage />} />

          <Route element={<ProtectedRoute roles={['requester']} />}>
            <Route path="/requester" element={<MyTicketsPage />} />
            <Route path="/requester/new" element={<NewTicketPage />} />
            <Route path="/requester/reopen" element={<RequesterReopenPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['support_staff']} />}>
            <Route path="/support" element={<AssignedTicketsPage />} />
            <Route path="/support/history" element={<HandledHistoryPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['supervisor']} />}>
            <Route path="/supervisor" element={<AllTicketsPage />} />
            <Route path="/supervisor/workload" element={<WorkloadPage />} />
            <Route path="/supervisor/overdue" element={<OverduePage />} />
            <Route path="/supervisor/audit" element={<AuditTrailPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<AdminOverviewPage />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/taxonomy" element={<TaxonomyPage />} />
            <Route path="/admin/reports" element={<ReportsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
