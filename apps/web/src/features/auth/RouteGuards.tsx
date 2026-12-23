import type { UserRole } from '@cdsima/shared';
import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from './AuthContext.js';
import { Alert, Button, Card } from '../../components/ui/index.js';

export function safeInternalRedirect(target: string | null): string {
  if (!target) return '/dashboard';
  // Prevent open redirects (e.g. "//evil.com" or "https://evil.com")
  if (!target.startsWith('/') || target.startsWith('//')) {
    return '/dashboard';
  }
  return target;
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Card padding="lg" className="max-w-lg mx-auto">
        <Alert tone="info" title="Verifying session">
          Checking your authentication state...
        </Alert>
      </Card>
    );
  }

  if (!user) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/auth/login?next=${next}`} replace />;
  }

  return <>{children}</>;
}

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <Card padding="lg" className="max-w-lg mx-auto">
        <Alert tone="info">Checking permissions...</Alert>
      </Card>
    );
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Card padding="lg" className="max-w-lg mx-auto text-center">
        <ShieldAlert className="h-10 w-10 text-red-700 mx-auto mb-3" aria-hidden="true" />
        <h1 className="text-xl font-bold text-navy-900">Access Restricted</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your account role (<code>{user.role}</code>) does not have permission to view this area.
          Required role: <code>{allowedRoles.join(' / ')}</code>.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/profile">
            <Button variant="outline" size="sm">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              My Profile
            </Button>
          </Link>
          <Link to="/">
            <Button variant="primary" size="sm">
              Return Home
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
