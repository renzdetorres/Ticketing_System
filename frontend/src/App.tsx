import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '@/auth/AuthProvider';
import { ToastProvider } from '@/components/ui';
import { AppRouter } from '@/routes/AppRouter';
import { ErrorBoundary } from '@/routes/ErrorBoundary';

/**
 * The error boundary sits outside the router, so a render error in any route
 * shows the fallback instead of blanking the page.
 */
export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppRouter />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
