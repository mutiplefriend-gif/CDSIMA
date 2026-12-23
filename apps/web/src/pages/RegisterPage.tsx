import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.js';
import { Alert, Button, Card, Input } from '../components/ui/index.js';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [targetAcademy, setTargetAcademy] = useState<'IMA' | 'INA' | 'AFA' | 'OTA'>('IMA');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 10) {
      setError('Password must be at least 10 characters with upper, lower, and number.');
      return;
    }
    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        targetAcademy,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-6">
      <Card padding="lg">
        <h1 className="text-xl font-bold text-navy-900">Create Aspirant Account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Persists securely to your local MongoDB database.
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
            onChange={(e) => setFullName(e.target.value)}
            required
          />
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
            autoComplete="new-password"
            hint="Minimum 10 characters with uppercase, lowercase, and a digit."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <div className="space-y-1.5">
            <label htmlFor="targetAcademy" className="block text-sm font-medium text-navy-900">
              Target Academy
            </label>
            <select
              id="targetAcademy"
              value={targetAcademy}
              onChange={(e) =>
                setTargetAcademy(e.target.value as 'IMA' | 'INA' | 'AFA' | 'OTA')
              }
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20"
            >
              <option value="IMA">IMA — Indian Military Academy</option>
              <option value="INA">INA — Indian Naval Academy</option>
              <option value="AFA">AFA — Air Force Academy</option>
              <option value="OTA">OTA — Officers Training Academy</option>
            </select>
          </div>
          <Button type="submit" isLoading={submitting} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/auth/login" className="font-medium text-navy-700 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
