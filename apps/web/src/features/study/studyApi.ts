import type {
  MigrateStudySubjectInput,
  StudyChapterStateDTO,
  StudyMigrationResultDTO,
  StudySubject,
  StudySubjectProgressDTO,
  StudyVocabItemDTO,
  UpdateStudyChapterInput,
  UpsertVocabItemInput,
} from '@cdsima/shared';

export class StudyApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly retryAfterSeconds?: number;

  constructor(status: number, code: string, message: string, retryAfterSeconds?: number) {
    super(message);
    this.name = 'StudyApiError';
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

async function studyRequest<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
      ...init,
    });
  } catch {
    throw new StudyApiError(0, 'NETWORK_ERROR', 'Network error while contacting the server.');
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
        ? (body as { error?: { code?: string; message?: string; retryAfterSeconds?: number } }).error
        : undefined;
    const retryHeader = res.headers.get('Retry-After');
    const retryAfter =
      errObj?.retryAfterSeconds ??
      (retryHeader && Number.isFinite(Number(retryHeader)) ? Number(retryHeader) : undefined);
    throw new StudyApiError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      res.status === 429
        ? `Too many requests. Please wait ${retryAfter ?? 60} seconds and retry.`
        : errObj?.message ?? `Request failed (${res.status}).`,
      retryAfter,
    );
  }

  return body as T;
}

export function fetchStudyProgress(subject: StudySubject): Promise<StudySubjectProgressDTO> {
  return studyRequest<StudySubjectProgressDTO>(`/api/study/${encodeURIComponent(subject)}`);
}

export function updateStudyChapter(
  subject: StudySubject,
  slug: string,
  patch: UpdateStudyChapterInput,
): Promise<{ chapter: StudyChapterStateDTO }> {
  return studyRequest<{ chapter: StudyChapterStateDTO }>(
    `/api/study/${encodeURIComponent(subject)}/chapters/${encodeURIComponent(slug)}`,
    {
      method: 'PUT',
      body: JSON.stringify(patch),
    },
  );
}

export function upsertStudyVocab(input: UpsertVocabItemInput): Promise<{ item: StudyVocabItemDTO }> {
  return studyRequest<{ item: StudyVocabItemDTO }>('/api/study/english/vocab', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
}

export function deleteStudyVocab(entryId: string): Promise<{ deleted: boolean }> {
  return studyRequest<{ deleted: boolean }>(
    `/api/study/english/vocab/${encodeURIComponent(entryId)}`,
    { method: 'DELETE' },
  );
}

export function migrateStudySubject(
  subject: StudySubject,
  payload: MigrateStudySubjectInput,
): Promise<StudyMigrationResultDTO> {
  return studyRequest<StudyMigrationResultDTO>(
    `/api/study/${encodeURIComponent(subject)}/migrate`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}

export function updateDocumentChecklistApi(
  checklist: Record<string, boolean>,
  mode: 'replace' | 'merge_missing' = 'replace',
): Promise<{ documentChecklist: Record<string, boolean> }> {
  return studyRequest<{ documentChecklist: Record<string, boolean> }>(
    '/api/users/profile/document-checklist',
    {
      method: 'PUT',
      body: JSON.stringify({ checklist, mode }),
    },
  );
}

// Lightweight client-side cache & in-flight dedupe for /api/health
let cachedHealth: { status: 'ok' | 'degraded' | 'unreachable'; db?: string; ts: number } | null = null;
let inflightHealth: Promise<{ status: 'ok' | 'degraded' | 'unreachable'; db?: string }> | null = null;
const HEALTH_CACHE_TTL_MS = 15_000;

export function clearHealthCache(): void {
  cachedHealth = null;
  inflightHealth = null;
}

export function fetchHealthCached(): Promise<{ status: 'ok' | 'degraded' | 'unreachable'; db?: string }> {
  if (cachedHealth && Date.now() - cachedHealth.ts < HEALTH_CACHE_TTL_MS) {
    return Promise.resolve({ status: cachedHealth.status, db: cachedHealth.db });
  }
  if (inflightHealth) return inflightHealth;

  inflightHealth = fetch('/api/health')
    .then(async (res) => {
      let data: { status?: string; db?: string } = {};
      try {
        data = (await res.json()) as { status?: string; db?: string };
      } catch {
        const result = { status: (res.ok ? 'degraded' : 'unreachable') as 'degraded' | 'unreachable' };
        cachedHealth = { ...result, ts: Date.now() };
        return result;
      }
      const result = {
        status: (res.ok && data.status === 'ok' ? 'ok' : 'degraded') as 'ok' | 'degraded',
        db: data.db,
      };
      cachedHealth = { ...result, ts: Date.now() };
      return result;
    })
    .catch(() => {
      const result = { status: 'unreachable' as const };
      cachedHealth = { ...result, ts: Date.now() };
      return result;
    })
    .finally(() => {
      inflightHealth = null;
    });

  return inflightHealth;
}
