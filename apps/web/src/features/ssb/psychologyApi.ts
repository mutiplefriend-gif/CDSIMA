import type {
  PsychologyAttemptDTO,
  PsychologyAttemptSummaryDTO,
  PsychologyOverviewDTO,
  PsychologyProgressDTO,
  PsychologyResponseItemInput,
  PsychologyResponseRecordDTO,
  PsychologyReviewDTO,
  PsychologyTestMetaDTO,
  PsychologyTestType,
  SdtSectionDTO,
  SrtSituationDTO,
  StartPsychologyAttemptInput,
  TatExerciseDTO,
  UpdatePsychologyReflectionInput,
  WatWordSetDTO,
} from '@cdsima/shared';

export class PsychologyApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly existingAttemptId?: string;

  constructor(status: number, code: string, message: string, existingAttemptId?: string) {
    super(message);
    this.name = 'PsychologyApiError';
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
    throw new PsychologyApiError(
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
    throw new PsychologyApiError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      errObj?.message ?? `Request failed (${res.status}).`,
      existingDetail,
    );
  }

  return body as T;
}

// --- Public Instructions & Practice Content ---
export async function fetchPsychologyInstructions(): Promise<{
  disclaimer: string;
  provenanceLabel: string;
  items: PsychologyTestMetaDTO[];
}> {
  return requestJson('/api/ssb/psychology/instructions');
}

export async function fetchTatExercises(): Promise<TatExerciseDTO[]> {
  const data = await requestJson<{ items: TatExerciseDTO[] }>('/api/ssb/psychology/tat/exercises');
  return data.items;
}

export async function fetchWatSets(): Promise<WatWordSetDTO[]> {
  const data = await requestJson<{ items: WatWordSetDTO[] }>('/api/ssb/psychology/wat/sets');
  return data.items;
}

export async function fetchSrtSituations(): Promise<SrtSituationDTO[]> {
  const data = await requestJson<{ items: SrtSituationDTO[] }>('/api/ssb/psychology/srt/situations');
  return data.items;
}

export async function fetchSdtSections(): Promise<SdtSectionDTO[]> {
  const data = await requestJson<{ items: SdtSectionDTO[] }>('/api/ssb/psychology/sdt/sections');
  return data.items;
}

// --- Authenticated Overview, Progress & History ---
export async function fetchPsychologyOverview(): Promise<PsychologyOverviewDTO> {
  return requestJson('/api/ssb/psychology/overview');
}

export async function fetchPsychologyProgress(): Promise<PsychologyProgressDTO> {
  const data = await requestJson<{ progress: PsychologyProgressDTO }>('/api/ssb/psychology/progress');
  return data.progress;
}

export async function fetchPsychologyAttempts(
  testType?: PsychologyTestType,
): Promise<PsychologyAttemptSummaryDTO[]> {
  const qs = testType ? `?testType=${encodeURIComponent(testType)}` : '';
  const data = await requestJson<{ items: PsychologyAttemptSummaryDTO[] }>(
    `/api/ssb/psychology/attempts${qs}`,
  );
  return data.items;
}

export async function startPsychologyAttempt(
  input: StartPsychologyAttemptInput,
): Promise<PsychologyAttemptDTO> {
  const data = await requestJson<{ attempt: PsychologyAttemptDTO }>(
    '/api/ssb/psychology/attempts',
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );
  return data.attempt;
}

export async function fetchPsychologyAttempt(attemptId: string): Promise<PsychologyAttemptDTO> {
  const data = await requestJson<{ attempt: PsychologyAttemptDTO }>(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}`,
  );
  return data.attempt;
}

export async function resumePsychologyAttempt(attemptId: string): Promise<PsychologyAttemptDTO> {
  const data = await requestJson<{ attempt: PsychologyAttemptDTO }>(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}/resume`,
    { method: 'POST' },
  );
  return data.attempt;
}

export async function savePsychologyDraft(
  attemptId: string,
  responses: PsychologyResponseItemInput[],
  reflectionNotes?: string,
): Promise<PsychologyAttemptDTO> {
  const data = await requestJson<{ attempt: PsychologyAttemptDTO }>(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}/draft`,
    {
      method: 'PUT',
      body: JSON.stringify({ responses, reflectionNotes }),
    },
  );
  return data.attempt;
}

export async function savePsychologyResponse(
  attemptId: string,
  item: PsychologyResponseItemInput,
): Promise<{
  saved: true;
  response: PsychologyResponseRecordDTO;
  answeredItems: number;
  unansweredItems: number;
  totalWordCount: number;
}> {
  return requestJson(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}/responses`,
    {
      method: 'PUT',
      body: JSON.stringify(item),
    },
  );
}

export async function submitPsychologyAttempt(
  attemptId: string,
  responses?: PsychologyResponseItemInput[],
  reflectionNotes?: string,
): Promise<{ attempt: PsychologyAttemptDTO; alreadySubmitted: boolean }> {
  return requestJson(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ confirmSubmission: true, responses, reflectionNotes }),
    },
  );
}

export async function fetchPsychologyReview(attemptId: string): Promise<PsychologyReviewDTO> {
  const data = await requestJson<{ review: PsychologyReviewDTO }>(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}/review`,
  );
  return data.review;
}

export async function updatePsychologyReflection(
  attemptId: string,
  input: UpdatePsychologyReflectionInput,
): Promise<PsychologyAttemptDTO> {
  const data = await requestJson<{ attempt: PsychologyAttemptDTO }>(
    `/api/ssb/psychology/attempts/${encodeURIComponent(attemptId)}/reflection`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
  );
  return data.attempt;
}

export function describePsychologyError(err: unknown): string {
  if (err instanceof PsychologyApiError) {
    if (err.status === 503 || err.code === 'DATABASE_UNAVAILABLE') {
      return 'Database is currently unavailable (503). Your changes were NOT saved. Keep this page open or retry once the database is online.';
    }
    if (err.status === 401 || err.code === 'UNAUTHENTICATED') {
      return 'Please sign in to start, save, or review psychology practice attempts.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred.';
}
