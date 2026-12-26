import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema } from '@cdsima/shared';
import { AuthApiError, useAuth } from '../features/auth/AuthContext.js';
import { Alert, Button, Card, Input } from '../components/ui/index.js';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [targetAcademy, setTargetAcademy] = useState<'IMA' | 'INA' | 'AFA' | 'OTA'>('IMA');
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function clearFieldError(field: string) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = registerSchema.safeParse({
      fullName,
      email,
      password,
      targetAcademy,
    });

    const nextErrors: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      setFieldErrors(nextErrors);
      setError('Please correct the highlighted registration fields.');
      return;
    }

    setSubmitting(true);
    try {
      await register(parsed.data);
      navigate('/dashboard');
    } catch (err) {
      if (err instanceof AuthApiError) {
        if (err.code === 'EMAIL_EXISTS' || err.status === 409) {
          setFieldErrors({ email: err.message });
        } else if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        }
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to register.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <Card padding="lg">
        <h1 className="text-xl font-bold text-[var(--text-heading)]">Create Aspirant Account</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Start tracking your CDS, SSB, and IMA preparation progress.
        </p>

        {error ? (
          <Alert tone="error" className="mt-4">
            {error}
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <Input
            label="Full Name"
            name="fullName"
            type="text"
            autoComplete="name"
            value={fullName}
            error={fieldErrors.fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError('fullName');
            }}
            required
          />
          <Input
            label="Email Address"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            error={fieldErrors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            hint="Minimum 10 characters with uppercase, lowercase, and a digit."
            value={password}
            error={fieldErrors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError('password');
            }}
            required
          />
          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            error={fieldErrors.confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError('confirmPassword');
            }}
            required
          />
          <div className="space-y-1.5">
            <label htmlFor="targetAcademy" className="block text-sm font-medium text-[var(--text-primary)]">
              Target Academy
            </label>
            <select
              id="targetAcademy"
              value={targetAcademy}
              onChange={(e) =>
                setTargetAcademy(e.target.value as 'IMA' | 'INA' | 'AFA' | 'OTA')
              }
              className="block w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-secondary)]/20"
            >
              <option value="IMA">IMA — Indian Military Academy</option>
              <option value="INA">INA — Indian Naval Academy</option>
              <option value="AFA">AFA — Air Force Academy</option>
              <option value="OTA">OTA — Officers Training Academy</option>
            </select>
            {fieldErrors.targetAcademy ? (
              <p role="alert" className="text-xs font-medium text-[var(--status-danger-text)]">
                {fieldErrors.targetAcademy}
              </p>
            ) : null}
          </div>
          <Button type="submit" isLoading={submitting} disabled={submitting} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-[var(--text-secondary)]">
          Already registered?{' '}
          <Link to="/auth/login" className="font-medium text-[var(--accent-secondary)] hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
