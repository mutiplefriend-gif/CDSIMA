import type {
  OirAttemptDTO,
  OirDifficulty,
  OirQuestionDTO,
  OirResultDTO,
  OirTopicDTO,
  OptionLabel,
  PpdtAttemptDTO,
  PpdtExerciseDTO,
  SsbModuleProgressDTO,
  SsbModuleSlug,
  UpdatePpdtAttemptInput,
} from '@cdsima/shared';

export class SsbApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'SsbApiError';
    this.status = status;
    this.code = code;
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
    throw new SsbApiError(0, 'NETWORK_ERROR', 'Unable to reach the server. Please check your connection.');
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
    throw new SsbApiError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      errObj?.message ?? `Request failed (${res.status}).`,
    );
  }

  return body as T;
}

// --- Progress API ---
export async function fetchSsbProgress(): Promise<SsbModuleProgressDTO[]> {
  const data = await requestJson<{ items: SsbModuleProgressDTO[] }>('/api/ssb/progress/me');
  return data.items;
}

export async function saveSsbProgress(
  moduleSlug: SsbModuleSlug,
  completionPct: number,
): Promise<SsbModuleProgressDTO> {
  const data = await requestJson<{ progress: SsbModuleProgressDTO }>('/api/ssb/progress/me', {
    method: 'PUT',
    body: JSON.stringify({ moduleSlug, completionPct }),
  });
  return data.progress;
}

// --- OIR Public API ---
export async function fetchOirTopics(): Promise<OirTopicDTO[]> {
  const data = await requestJson<{ items: OirTopicDTO[] }>('/api/ssb/oir/topics');
  return data.items;
}

export async function fetchOirQuestions(params: {
  topic?: string;
  difficulty?: string;
  page?: number;
  limit?: number;
}): Promise<{ items: OirQuestionDTO[]; total: number; page: number; totalPages: number }> {
  const qs = new URLSearchParams();
  if (params.topic) qs.set('topic', params.topic);
  if (params.difficulty) qs.set('difficulty', params.difficulty);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return requestJson(`/api/ssb/oir/questions${suffix}`);
}

// --- OIR Authenticated Attempts API ---
export async function startOirAttempt(params: {
  topic?: string;
  difficulty?: OirDifficulty;
  questionCount?: number;
  durationSeconds?: number;
}): Promise<OirAttemptDTO> {
  const data = await requestJson<{ attempt: OirAttemptDTO }>('/api/ssb/oir/attempts', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return data.attempt;
}

export async function fetchOirAttempts(): Promise<OirAttemptDTO[]> {
  const data = await requestJson<{ items: OirAttemptDTO[] }>('/api/ssb/oir/attempts/me');
  return data.items;
}

export async function fetchOirAttempt(attemptId: string): Promise<OirAttemptDTO> {
  const data = await requestJson<{ attempt: OirAttemptDTO }>(
    `/api/ssb/oir/attempts/${encodeURIComponent(attemptId)}`,
  );
  return data.attempt;
}

export async function saveOirAnswer(
  attemptId: string,
  questionId: string,
  selectedOption: OptionLabel | null,
): Promise<void> {
  await requestJson(`/api/ssb/oir/attempts/${encodeURIComponent(attemptId)}/answers`, {
    method: 'PUT',
    body: JSON.stringify({ questionId, selectedOption }),
  });
}

export async function submitOirAttempt(
  attemptId: string,
  answers: Array<{ questionId: string; selectedOption: OptionLabel | null }>,
): Promise<OirResultDTO> {
  const data = await requestJson<{ result: OirResultDTO }>(
    `/api/ssb/oir/attempts/${encodeURIComponent(attemptId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ answers }),
    },
  );
  return data.result;
}

export async function fetchOirResult(attemptId: string): Promise<OirResultDTO> {
  const data = await requestJson<{ result: OirResultDTO }>(
    `/api/ssb/oir/attempts/${encodeURIComponent(attemptId)}/result`,
  );
  return data.result;
}

// --- PPDT Public & Authenticated API ---
export async function fetchPpdtExercises(): Promise<PpdtExerciseDTO[]> {
  const data = await requestJson<{ items: PpdtExerciseDTO[] }>('/api/ssb/ppdt/exercises');
  return data.items;
}

export async function createPpdtAttempt(exerciseId: string): Promise<PpdtAttemptDTO> {
  const data = await requestJson<{ attempt: PpdtAttemptDTO }>('/api/ssb/ppdt/attempts', {
    method: 'POST',
    body: JSON.stringify({ exerciseId }),
  });
  return data.attempt;
}

export async function fetchPpdtAttempts(): Promise<PpdtAttemptDTO[]> {
  const data = await requestJson<{ items: PpdtAttemptDTO[] }>('/api/ssb/ppdt/attempts/me');
  return data.items;
}

export async function fetchPpdtAttempt(attemptId: string): Promise<PpdtAttemptDTO> {
  const data = await requestJson<{ attempt: PpdtAttemptDTO }>(
    `/api/ssb/ppdt/attempts/${encodeURIComponent(attemptId)}`,
  );
  return data.attempt;
}

export async function updatePpdtAttempt(
  attemptId: string,
  input: UpdatePpdtAttemptInput,
): Promise<PpdtAttemptDTO> {
  const data = await requestJson<{ attempt: PpdtAttemptDTO }>(
    `/api/ssb/ppdt/attempts/${encodeURIComponent(attemptId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(input),
    },
  );
  return data.attempt;
}

export async function submitPpdtAttempt(attemptId: string): Promise<PpdtAttemptDTO> {
  const data = await requestJson<{ attempt: PpdtAttemptDTO }>(
    `/api/ssb/ppdt/attempts/${encodeURIComponent(attemptId)}/submit`,
    {
      method: 'POST',
    },
  );
  return data.attempt;
}
