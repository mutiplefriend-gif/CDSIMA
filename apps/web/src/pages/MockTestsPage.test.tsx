import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../features/auth/AuthContext.js';
import { MockTestsPage } from './MockTestsPage.js';


function jsonResponse(body: unknown, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response);
}

describe('MockTestsPage (Live API Workflow)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    const nowIso = new Date().toISOString();
    const expiresIso = new Date(Date.now() + 600_000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
        const url = typeof input === 'string' ? input : input.toString();
        const method = (init?.method ?? 'GET').toUpperCase();

        if (url.endsWith('/api/auth/me')) {
          return jsonResponse({
            user: {
              id: 'u-1',
              email: 'student@example.com',
              fullName: 'Cadet Tester',
              role: 'aspirant',
              targetAcademy: 'IMA',
              isActive: true,
              createdAt: nowIso,
            },
          });
        }
        if (url.includes('/api/mock-tests/attempts/me')) {
          return jsonResponse({
            items: [
              {
                attemptId: 'att-1',
                testId: 'test-1',
                testTitle: 'CDS Practice Mock 1',
                status: 'submitted',
                startedAt: nowIso,
                submittedAt: nowIso,
                rawScore: 0.67,
                maxScore: 2,
                accuracyPct: 50,
              },
            ],
          });
        }
        if (url.endsWith('/api/mock-tests/test-1/attempts') && method === 'POST') {
          return jsonResponse({
            attempt: {
              id: 'att-1',
              testId: 'test-1',
              testTitle: 'CDS Practice Mock 1',
              status: 'in_progress',
              startedAt: nowIso,
              expiresAt: expiresIso,
              serverNow: nowIso,
              remainingSeconds: 600,
              durationSeconds: 600,
              totalMarks: 2,
              negativeMarkingFactor: 0.3333,
              sections: [],
              questions: [
                {
                  questionId: 'q-1',
                  questionOrder: 1,
                  sectionId: null,
                  sectionName: 'Maths',
                  subjectSlug: 'maths',
                  topicName: 'Trigonometry',
                  sourceType: 'original_practice',
                  stemMarkdown: 'What is sin²θ + cos²θ?',
                  marks: 1,
                  negativeMarkingFactor: 0.3333,
                  options: [
                    { label: 'A', text: '0' },
                    { label: 'B', text: '1' },
                    { label: 'C', text: '2' },
                    { label: 'D', text: '-1' },
                  ],
                },
              ],
              answers: [],
            },
          }, 201);
        }
        if (url.includes('/api/mock-tests/attempts/att-1/answers') && method === 'PUT') {
          return jsonResponse({ answer: JSON.parse(String(init?.body ?? '{}')) });
        }
        if (url.includes('/api/mock-tests/attempts/att-1/submit') && method === 'POST') {
          return jsonResponse({
            alreadySubmitted: false,
            result: {
              attemptId: 'att-1',
              testId: 'test-1',
              testTitle: 'CDS Practice Mock 1',
              status: 'submitted',
              submittedAt: nowIso,
              totalQuestions: 1,
              attemptedCount: 1,
              correctCount: 0,
              incorrectCount: 1,
              unattemptedCount: 0,
              rawScore: -0.33,
              maxScore: 1,
              accuracyPct: 0,
              attemptPct: 100,
              totalTimeSeconds: 12,
              avgSecondsPerQuestion: 12,
              subjectBreakdown: [
                {
                  key: 'maths',
                  label: 'Maths',
                  totalQuestions: 1,
                  attemptedCount: 1,
                  correctCount: 0,
                  incorrectCount: 1,
                  unattemptedCount: 0,
                  rawScore: -0.33,
                  maxScore: 1,
                  accuracyPct: 0,
                },
              ],
              sectionBreakdown: [],
              topicBreakdown: [
                {
                  key: 'maths:trigonometry',
                  label: 'Trigonometry',
                  totalQuestions: 1,
                  attemptedCount: 1,
                  correctCount: 0,
                  incorrectCount: 1,
                  unattemptedCount: 0,
                  rawScore: -0.33,
                  maxScore: 1,
                  accuracyPct: 0,
                },
              ],
              weakTopics: [
                {
                  key: 'maths:trigonometry',
                  label: 'Trigonometry',
                  totalQuestions: 1,
                  attemptedCount: 1,
                  correctCount: 0,
                  incorrectCount: 1,
                  unattemptedCount: 0,
                  rawScore: -0.33,
                  maxScore: 1,
                  accuracyPct: 0,
                },
              ],
            },
          });
        }
        if (url.includes('/api/mock-tests/attempts/att-1/review')) {
          return jsonResponse({
            items: [
              {
                questionId: 'q-1',
                questionOrder: 1,
                sectionName: 'Maths',
                subjectSlug: 'maths',
                topicName: 'Trigonometry',
                stemMarkdown: 'What is sin²θ + cos²θ?',
                options: [],
                selectedOption: 'A',
                correctOption: 'B',
                outcome: 'incorrect',
                marksAwarded: -0.33,
                explanationMarkdown: 'Pythagorean trigonometric identity equals 1.',
                shortcutMarkdown: null,
                commonMistakeNote: null,
              },
            ],
          });
        }
        if (url.endsWith('/api/mock-tests/test-1')) {
          return jsonResponse({
            test: {
              id: 'test-1',
              slug: 'cds-practice-mock-1',
              title: 'CDS Practice Mock 1',
              description: 'Live API mock test.',
              instructions: ['Timer is server-authoritative.'],
              category: 'sectional',
              academyTarget: 'ALL',
              durationSeconds: 600,
              totalMarks: 2,
              negativeMarkingFactor: 0.3333,
              totalQuestions: 1,
              isOfficialProvenance: false,
              sourceReference: null,
              sections: [],
            },
          });
        }
        if (url.includes('/api/mock-tests?')) {
          return jsonResponse({
            items: [
              {
                id: 'test-1',
                slug: 'cds-practice-mock-1',
                title: 'CDS Practice Mock 1',
                description: 'Live API mock test.',
                category: 'sectional',
                academyTarget: 'ALL',
                durationSeconds: 600,
                totalMarks: 2,
                negativeMarkingFactor: 0.3333,
                totalQuestions: 1,
                isOfficialProvenance: false,
                sourceReference: null,
                sections: [],
              },
            ],
            page: 1,
            limit: 50,
            total: 1,
            totalPages: 1,
          });
        }
        return jsonResponse({}, 404);
      }),
    );
  });

  afterEach(() => {
    vi.stubGlobal('fetch', originalFetch);
  });

  it('loads live catalogue, starts attempt, marks/clears, submits, shows topic analytics & weak topics, and reviews', async () => {
    render(
      <AuthProvider>
        <MemoryRouter>
          <MockTestsPage />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(await screen.findByText('CDS Practice Mock 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /View Instructions/i }));
    expect(await screen.findByText(/Timer is server-authoritative/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Start Test' }));
    expect(await screen.findByLabelText('Remaining time')).toBeInTheDocument();
    expect(screen.getByText(/Question 1 of 1/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /A\.\s*0/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Mark for Review' }));
    expect(screen.getByRole('button', { name: 'Unmark Review' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear Answer' }));
    fireEvent.click(screen.getByRole('button', { name: /A\.\s*0/i }));

    fireEvent.click(screen.getByRole('button', { name: 'Submit Test' }));
    expect(screen.getByRole('dialog', { name: 'Confirm submission' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Submit' }));

    await waitFor(() => {
      expect(screen.getByText(/Subject-Wise Analytics/i)).toBeInTheDocument();
      expect(screen.getByText(/Topic-Wise Analytics/i)).toBeInTheDocument();
      expect(screen.getByText(/Weak Topics Identified/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Review Answers/i }));
    expect(await screen.findByText(/Pythagorean trigonometric identity equals 1/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Attempt History/i }));
    expect(await screen.findByText(/Status:/i)).toBeInTheDocument();
  });
});
