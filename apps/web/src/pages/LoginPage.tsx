import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { loginSchema } from '@cdsima/shared';
import { AuthApiError, useAuth } from '../features/auth/AuthContext.js';
import { safeInternalRedirect } from '../features/auth/RouteGuards.js';
import { Alert, Button, Card, Input } from '../components/ui/index.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!email.trim() || !password) {
      const nextErrors: Record<string, string> = {};
      if (!email.trim()) nextErrors.email = 'Email address is required.';
      if (!password) nextErrors.password = 'Password is required.';
      setFieldErrors(nextErrors);
      setError('Enter both your email address and password.');
      return;
    }

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      setError('Please correct the highlighted fields.');
      return;
    }

    setSubmitting(true);
    try {
      await login(parsed.data);
      navigate(safeInternalRedirect(searchParams.get('next')), { replace: true });
    } catch (err) {
      if (err instanceof AuthApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        }
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <Card padding="lg">
        <h1 className="text-xl font-bold text-[var(--text-heading)]">Sign In</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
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
            error={fieldErrors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: '' }));
              }
            }}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            error={fieldErrors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: '' }));
              }
            }}
            required
          />
          <Button type="submit" isLoading={submitting} disabled={submitting} className="w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">
          New aspirant?{' '}
          <Link to="/auth/register" className="font-medium text-[var(--accent-secondary)] hover:underline">
            Create an account
          </Link>
        </p>
      </Card>
    </div>
  );
}
