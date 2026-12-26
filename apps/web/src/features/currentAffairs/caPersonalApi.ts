import type {
  CaPersonalEntryDTO,
  CaPersonalMigrationResultDTO,
  CaPersonalOverviewDTO,
  CaQuizStatsDTO,
  CaQuizStatsInput,
  CaUserStateDTO,
  CreateCaPersonalEntryInput,
  MigrateCaPersonalInput,
  UpdateCaUserStateInput,
} from '@cdsima/shared';

export class CaPersonalApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'CaPersonalApiError';
    this.status = status;
    this.code = code;
  }
}

async function caReq<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
  } catch {
    throw new CaPersonalApiError(0, 'NETWORK_ERROR', 'Network error while syncing Current Affairs.');
  }

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    const errObj =
      typeof body === 'object' && body !== null && 'error' in body
        ? (body as { error?: { code?: string; message?: string } }).error
        : undefined;
    throw new CaPersonalApiError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      res.status === 429
        ? 'Rate limit reached. Please wait a moment and retry.'
        : errObj?.message ?? `Request failed (${res.status}).`,
    );
  }

  return body as T;
}

export function fetchCaPersonalOverview(): Promise<CaPersonalOverviewDTO> {
  return caReq<CaPersonalOverviewDTO>('/api/current-affairs/me/state');
}

export function upsertCaUserState(
  entryKey: string,
  patch: UpdateCaUserStateInput,
): Promise<{ state: CaUserStateDTO }> {
  return caReq<{ state: CaUserStateDTO }>(
    `/api/current-affairs/me/state/${encodeURIComponent(entryKey)}`,
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
  );
}

export function createCaPersonalEntry(
  input: CreateCaPersonalEntryInput,
): Promise<{ entry: CaPersonalEntryDTO }> {
  return caReq<{ entry: CaPersonalEntryDTO }>('/api/current-affairs/me/personal-entries', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function deleteCaPersonalEntry(id: string): Promise<{ deleted: boolean; id: string }> {
  return caReq<{ deleted: boolean; id: string }>(
    `/api/current-affairs/me/personal-entries/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export function saveCaQuizStats(input: CaQuizStatsInput): Promise<{ quizStats: CaQuizStatsDTO }> {
  return caReq<{ quizStats: CaQuizStatsDTO }>('/api/current-affairs/me/quiz-stats', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function migrateCaPersonalData(
  payload: MigrateCaPersonalInput,
): Promise<CaPersonalMigrationResultDTO> {
  return caReq<CaPersonalMigrationResultDTO>('/api/current-affairs/me/migrate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
