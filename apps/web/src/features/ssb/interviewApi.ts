import type {
  ConferenceProgressDTO,
  FinalizePiqInput,
  InterviewAttemptDTO,
  InterviewAttemptSummaryDTO,
  InterviewCategory,
  InterviewOverviewDTO,
  InterviewQuestionDTO,
  InterviewResponseDTO,
  InterviewReviewDTO,
  PiqProfileDTO,
  PiqRevisionDTO,
  RapidFireSetSummaryDTO,
  SaveInterviewResponseInput,
  SavePiqDraftInput,
  StartInterviewAttemptInput,
  UpdateConferenceProgressInput,
  UpdateInterviewSelfEvalInput,
} from '@cdsima/shared';

export class InterviewApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly existingAttemptId?: string;

  constructor(status: number, code: string, message: string, existingAttemptId?: string) {
    super(message);
    this.name = 'InterviewApiError';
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
    throw new InterviewApiError(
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
    throw new InterviewApiError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      errObj?.message ?? `Request failed (${res.status}).`,
      existingDetail,
    );
  }

  return body as T;
}

export async function fetchInterviewQuestions(category?: InterviewCategory): Promise<InterviewQuestionDTO[]> {
  const qs = category ? `?category=${encodeURIComponent(category)}` : '';
  const data = await requestJson<{ items: InterviewQuestionDTO[] }>(`/api/ssb/interview/questions${qs}`);
  return data.items;
}

export async function fetchRapidFireSets(): Promise<RapidFireSetSummaryDTO[]> {
  const data = await requestJson<{ items: RapidFireSetSummaryDTO[] }>('/api/ssb/interview/rapid-fire/sets');
  return data.items;
}

export async function fetchConferenceGuidance(): Promise<{
  guidance: {
    overview: string;
    purpose: string;
    misconceptions: string[];
    commonQuestions: string[];
    provenanceNote: string;
  };
}> {
  return requestJson('/api/ssb/interview/conference/guidance');
}

export async function fetchInterviewOverview(): Promise<InterviewOverviewDTO> {
  return requestJson('/api/ssb/interview/overview');
}

export async function fetchPiqProfile(): Promise<{ profile: PiqProfileDTO | null }> {
  return requestJson('/api/ssb/interview/piq');
}

export async function savePiqDraft(input: SavePiqDraftInput): Promise<PiqProfileDTO> {
  const data = await requestJson<{ profile: PiqProfileDTO }>('/api/ssb/interview/piq', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return data.profile;
}

export async function finalizePiq(input: FinalizePiqInput): Promise<PiqProfileDTO> {
  const data = await requestJson<{ profile: PiqProfileDTO }>('/api/ssb/interview/piq/finalize', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.profile;
}

export async function fetchPiqRevisions(): Promise<PiqRevisionDTO[]> {
  const data = await requestJson<{ items: PiqRevisionDTO[] }>('/api/ssb/interview/piq/revisions');
  return data.items;
}

export async function fetchConferenceProgress(): Promise<ConferenceProgressDTO> {
  const data = await requestJson<{ progress: ConferenceProgressDTO }>('/api/ssb/interview/conference/progress');
  return data.progress;
}

export async function updateConferenceProgress(
  input: UpdateConferenceProgressInput,
): Promise<ConferenceProgressDTO> {
  const data = await requestJson<{ progress: ConferenceProgressDTO }>('/api/ssb/interview/conference/progress', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  return data.progress;
}

export async function fetchInterviewAttempts(): Promise<InterviewAttemptSummaryDTO[]> {
  const data = await requestJson<{ items: InterviewAttemptSummaryDTO[] }>('/api/ssb/interview/attempts');
  return data.items;
}

export async function startInterviewAttempt(
  input: StartInterviewAttemptInput,
): Promise<InterviewAttemptDTO> {
  const data = await requestJson<{ attempt: InterviewAttemptDTO }>('/api/ssb/interview/attempts', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return data.attempt;
}

export async function resumeInterviewAttempt(attemptId: string): Promise<InterviewAttemptDTO> {
  const data = await requestJson<{ attempt: InterviewAttemptDTO }>(
    `/api/ssb/interview/attempts/${encodeURIComponent(attemptId)}/resume`,
    { method: 'POST' },
  );
  return data.attempt;
}

export async function saveInterviewResponse(
  attemptId: string,
  input: SaveInterviewResponseInput,
): Promise<{
  saved: true;
  response: InterviewResponseDTO;
  answeredCount: number;
  skippedCount: number;
  totalWordCount: number;
}> {
  return requestJson(`/api/ssb/interview/attempts/${encodeURIComponent(attemptId)}/responses`, {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export async function submitInterviewAttempt(
  attemptId: string,
  improvementNotes?: string,
): Promise<{ attempt: InterviewAttemptDTO; alreadySubmitted: boolean }> {
  return requestJson(`/api/ssb/interview/attempts/${encodeURIComponent(attemptId)}/submit`, {
    method: 'POST',
    body: JSON.stringify({ confirmSubmission: true, improvementNotes }),
  });
}

export async function fetchInterviewReview(attemptId: string): Promise<InterviewReviewDTO> {
  const data = await requestJson<{ review: InterviewReviewDTO }>(
    `/api/ssb/interview/attempts/${encodeURIComponent(attemptId)}/review`,
  );
  return data.review;
}

export async function updateInterviewSelfEval(
  attemptId: string,
  input: UpdateInterviewSelfEvalInput,
): Promise<InterviewAttemptDTO> {
  const data = await requestJson<{ attempt: InterviewAttemptDTO }>(
    `/api/ssb/interview/attempts/${encodeURIComponent(attemptId)}/self-eval`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
  );
  return data.attempt;
}

export function describeInterviewError(err: unknown): string {
  if (err instanceof InterviewApiError) {
    if (err.status === 503 || err.code === 'DATABASE_UNAVAILABLE') {
      return 'Database is currently unavailable (503). Your changes were NOT saved. Please retry once the database is online.';
    }
    if (err.status === 401 || err.code === 'UNAUTHENTICATED') {
      return 'Please sign in to access your private PIQ and interview practice history.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred.';
}
