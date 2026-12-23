import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.js';
import { safeInternalRedirect } from '../features/auth/RouteGuards.js';
import { Alert, Button, Card, Input } from '../components/ui/index.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter both your email address and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(safeInternalRedirect(searchParams.get('next')), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <Card padding="lg">
        <h1 className="text-xl font-bold text-navy-900">Sign In</h1>
        <p className="mt-1 text-sm text-slate-600">
          Access your personal CDS, SSB, and IMA preparation workspace.
        </p>

        {error ? (
          <Alert tone="error" className="mt-4">
            {error}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <Input
            label="Email Address"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" isLoading={submitting} className="w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          New aspirant?{' '}
          <Link to="/auth/register" className="font-medium text-navy-700 hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
