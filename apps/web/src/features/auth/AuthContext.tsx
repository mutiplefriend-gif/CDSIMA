import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AuthenticatedUserDTO, LoginInput, RegisterInput } from '@cdsima/shared';

interface AuthErrorDetail {
  field: string;
  message: string;
}

export class AuthApiError extends Error {
  public readonly code?: string;
  public readonly status: number;
  public readonly fieldErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: AuthErrorDetail[],
  ) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = {};
    if (Array.isArray(details)) {
      for (const detail of details) {
        if (detail.field && detail.message && !this.fieldErrors[detail.field]) {
          this.fieldErrors[detail.field] = detail.message;
        }
      }
    }
  }
}

interface AuthContextValue {
  user: AuthenticatedUserDTO | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function parseApiError(res: Response, fallback: string): Promise<AuthApiError> {
  try {
    const body = (await res.json()) as {
      error?: {
        code?: string;
        message?: string;
        details?: AuthErrorDetail[];
      };
    };
    return new AuthApiError(
      body.error?.message ?? fallback,
      res.status,
      body.error?.code,
      body.error?.details,
    );
  } catch {
    return new AuthApiError(fallback, res.status);
  }
}

let inflightAuthMe: Promise<{ ok: boolean; user: AuthenticatedUserDTO | null }> | null = null;

function fetchAuthMeDeduped(): Promise<{ ok: boolean; user: AuthenticatedUserDTO | null }> {
  if (inflightAuthMe) return inflightAuthMe;
  inflightAuthMe = fetch('/api/auth/me', { credentials: 'include' })
    .then(async (res) => {
      if (!res.ok) return { ok: false, user: null };
      const data = (await res.json()) as { user: AuthenticatedUserDTO };
      return { ok: true, user: data.user };
    })
    .catch(() => ({ ok: false, user: null }))
    .finally(() => {
      inflightAuthMe = null;
    });
  return inflightAuthMe;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUserDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const result = await fetchAuthMeDeduped();
      setUser(result.ok ? result.user : null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (input: LoginInput) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw await parseApiError(res, 'Sign in failed.');
    }
    const data = (await res.json()) as { user: AuthenticatedUserDTO };
    setUser(data.user);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(input),
    });
    if (!res.ok) {
      throw await parseApiError(res, 'Registration failed.');
    }
    const data = (await res.json()) as { user: AuthenticatedUserDTO };
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
