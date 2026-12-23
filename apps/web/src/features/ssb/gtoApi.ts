import type {
  CreateObstacleLogInput,
  GtoAttemptDTO,
  GtoAttemptSummaryDTO,
  GtoContentItemDTO,
  GtoModuleMetaDTO,
  GtoModuleSlug,
  GtoOverviewDTO,
  GtoProgressDTO,
  GtoResourceDTO,
  GtoReviewDTO,
  GtoSelfEvalDTO,
  ObstacleLogDTO,
  StartGtoAttemptInput,
  UpdateGtoReflectionInput,
} from '@cdsima/shared';

export class GtoApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly existingAttemptId?: string;

  constructor(status: number, code: string, message: string, existingAttemptId?: string) {
    super(message);
    this.name = 'GtoApiError';
    this.status = status;
    this.code = code;
    this.existingAttemptId = existingAttemptId;
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    });
  } catch {
    throw new GtoApiError(
      0,
      'NETWORK_ERROR',
      'Unable to reach the server. Your unsaved edits remain on screen—please retry when connected.',
    );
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
        ? (body as {
            error?: {
              code?: string;
              message?: string;
              details?: Array<{ field?: string; message?: string }>;
            };
          }).error
        : undefined;
    const existingDetail = errObj?.details?.find((d) => d.field === 'existingAttemptId')?.message;
    throw new GtoApiError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      errObj?.message ?? `Request failed (${res.status}).`,
      existingDetail,
    );
  }

  return body as T;
}

export async function fetchGtoInstructions(): Promise<{
  disclaimer: string;
  provenanceLabel: string;
  items: GtoModuleMetaDTO[];
}> {
  return requestJson('/api/ssb/gto/instructions');
}

export async function fetchGtoResources(): Promise<{ disclaimer: string; items: GtoResourceDTO[] }> {
  return requestJson('/api/ssb/gto/resources');
}

export async function fetchGtoContent(moduleSlug?: GtoModuleSlug): Promise<GtoContentItemDTO[]> {
  const url = moduleSlug
    ? `/api/ssb/gto/content/${encodeURIComponent(moduleSlug)}`
    : '/api/ssb/gto/content';
  const data = await requestJson<{ items: GtoContentItemDTO[] }>(url);
  return data.items;
}

export async function fetchGtoOverview(): Promise<GtoOverviewDTO> {
  return requestJson('/api/ssb/gto/overview');
}

export async function fetchGtoProgress(): Promise<GtoProgressDTO> {
  const data = await requestJson<{ progress: GtoProgressDTO }>('/api/ssb/gto/progress');
  return data.progress;
}

export async function fetchGtoAttempts(moduleSlug?: GtoModuleSlug): Promise<GtoAttemptSummaryDTO[]> {
  const qs = moduleSlug ? `?moduleSlug=${encodeURIComponent(moduleSlug)}` : '';
  const data = await requestJson<{ items: GtoAttemptSummaryDTO[] }>(`/api/ssb/gto/attempts${qs}`);
  return data.items;
}

export async function startGtoAttempt(input: StartGtoAttemptInput): Promise<GtoAttemptDTO> {
  const data = await requestJson<{ attempt: GtoAttemptDTO }>('/api/ssb/gto/attempts', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.attempt;
}

export async function resumeGtoAttempt(attemptId: string): Promise<GtoAttemptDTO> {
  const data = await requestJson<{ attempt: GtoAttemptDTO }>(
    `/api/ssb/gto/attempts/${encodeURIComponent(attemptId)}/resume`,
    { method: 'POST' },
  );
  return data.attempt;
}

export async function saveGtoDraft(
  attemptId: string,
  payload: Record<string, unknown>,
  reflectionNotes?: string,
  selfEval?: GtoSelfEvalDTO,
): Promise<GtoAttemptDTO> {
  const data = await requestJson<{ attempt: GtoAttemptDTO }>(
    `/api/ssb/gto/attempts/${encodeURIComponent(attemptId)}/draft`,
    {
      method: 'PUT',
      body: JSON.stringify({ payload, reflectionNotes, selfEval }),
    },
  );
  return data.attempt;
}

export async function submitGtoAttempt(
  attemptId: string,
  payload?: Record<string, unknown>,
  reflectionNotes?: string,
  selfEval?: GtoSelfEvalDTO,
): Promise<{ attempt: GtoAttemptDTO; alreadySubmitted: boolean }> {
  return requestJson(`/api/ssb/gto/attempts/${encodeURIComponent(attemptId)}/submit`, {
    method: 'POST',
    body: JSON.stringify({ confirmSubmission: true, payload, reflectionNotes, selfEval }),
  });
}

export async function fetchGtoReview(attemptId: string): Promise<GtoReviewDTO> {
  const data = await requestJson<{ review: GtoReviewDTO }>(
    `/api/ssb/gto/attempts/${encodeURIComponent(attemptId)}/review`,
  );
  return data.review;
}

export async function updateGtoReflection(
  attemptId: string,
  input: UpdateGtoReflectionInput,
): Promise<GtoAttemptDTO> {
  const data = await requestJson<{ attempt: GtoAttemptDTO }>(
    `/api/ssb/gto/attempts/${encodeURIComponent(attemptId)}/reflection`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
  );
  return data.attempt;
}

export async function fetchObstacleLogs(): Promise<ObstacleLogDTO[]> {
  const data = await requestJson<{ items: ObstacleLogDTO[] }>('/api/ssb/gto/obstacle-logs');
  return data.items;
}

export async function createObstacleLog(input: CreateObstacleLogInput): Promise<ObstacleLogDTO> {
  const data = await requestJson<{ log: ObstacleLogDTO }>('/api/ssb/gto/obstacle-logs', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.log;
}

export function describeGtoError(err: unknown): string {
  if (err instanceof GtoApiError) {
    if (err.status === 503 || err.code === 'DATABASE_UNAVAILABLE') {
      return 'Database is currently unavailable (503). Your changes were NOT saved. Please retry once the database is online.';
    }
    if (err.status === 401 || err.code === 'UNAUTHENTICATED') {
      return 'Please sign in to save GTO attempts, practice logs, and reflections.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred.';
}
