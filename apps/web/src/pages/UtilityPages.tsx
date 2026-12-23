import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MoreVertical, ShieldCheck, Trash2, X } from 'lucide-react';
import { MAIN_NAV_ITEMS } from '../config/navigation.js';
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Input } from '../components/ui/index.js';

interface BackendSearchItem {
  id: string;
  category: string;
  title: string;
  snippet: string;
  path: string;
  badge: string;
}

const SEARCH_CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'curriculum', label: 'Curriculum' },
  { key: 'questions', label: 'Questions' },
  { key: 'mock_tests', label: 'Mock Tests' },
  { key: 'ssb', label: 'SSB' },
  { key: 'fitness', label: 'Fitness' },
  { key: 'resources', label: 'Resources' },
] as const;

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const initialCategory = params.get('category') ?? 'all';
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [dbResults, setDbResults] = useState<BackendSearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
    setCategory(initialCategory);
  }, [initialQuery, initialCategory]);

  useEffect(() => {
    const trimmed = initialQuery.trim();
    if (!trimmed) {
      setDbResults([]);
      setErrorMsg(null);
      return;
    }
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    fetch(
      `/api/search?q=${encodeURIComponent(trimmed)}&category=${encodeURIComponent(initialCategory)}&limit=24`,
    )
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setErrorMsg(`Database search returned HTTP ${res.status}. Showing module matches below.`);
          setDbResults([]);
          return;
        }
        const data = (await res.json()) as { items?: BackendSearchItem[] };
        setDbResults(data.items ?? []);
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Unable to reach /api/search. Showing navigation module matches below.');
        setDbResults([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialQuery, initialCategory]);

  const moduleMatches = useMemo(() => {
    const q = initialQuery.trim().toLowerCase();
    if (!q) return MAIN_NAV_ITEMS;
    return MAIN_NAV_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.subItems.some((sub) => sub.toLowerCase().includes(q)),
    );
  }, [initialQuery]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    const next: Record<string, string> = {};
    if (trimmed) next.q = trimmed;
    if (category !== 'all') next.category = category;
    setParams(next);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Global Syllabus & Module Search"
          subtitle="Live MongoDB search across curriculum, questions, mock tests, SSB tasks, fitness guides, resources, and platform modules."
        />
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                label="Search query"
                name="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. Trigonometry, PPDT, Polity, OLQ, Push-up"
              />
            </div>
            <div className="sm:self-end">
              <Button type="submit">Search</Button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {SEARCH_CATEGORIES.map((c) => (
              <Button
                key={c.key}
                type="button"
                size="sm"
                variant={category === c.key ? 'primary' : 'outline'}
                onClick={() => {
                  setCategory(c.key);
                  if (initialQuery.trim()) {
                    setParams({ q: initialQuery.trim(), ...(c.key !== 'all' ? { category: c.key } : {}) });
                  }
                }}
              >
                {c.label}
              </Button>
            ))}
          </div>
        </form>
        {errorMsg ? <div className="mt-3"><Alert tone="warning">{errorMsg}</Alert></div> : null}
      </Card>

      {initialQuery.trim() ? (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-navy-900">
            Database Results ({loading ? 'Searching…' : dbResults.length})
          </h2>
          {!loading && dbResults.length === 0 ? (
            <EmptyState
              title="No matching database records"
              description={`No indexed MongoDB content matched "${initialQuery}" in this category.`}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dbResults.map((item) => (
                <Card key={`${item.category}-${item.id}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-navy-900">{item.title}</h3>
                    <Badge tone="olive">{item.badge}</Badge>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600">{item.snippet}</p>
                  <Link to={item.path} className="mt-3 inline-block text-sm font-medium text-navy-700 hover:underline">
                    Open →
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : null}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-navy-900">
          Navigation Modules ({moduleMatches.length})
        </h2>
        {moduleMatches.length === 0 ? (
          <EmptyState
            title="No matching modules"
            description={`Nothing matched "${initialQuery}". Try keywords like Mathematics, SSB, History, or IMA.`}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {moduleMatches.map((item) => (
              <Card key={item.id}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-navy-900">{item.label}</h3>
                  <Badge tone="neutral">{item.plannedPhase}</Badge>
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                <Link to={item.path} className="mt-3 inline-block text-sm font-medium text-navy-700 hover:underline">
                  Open module →
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface MentorConversationSummary {
  id: string;
  subject: string;
  title: string;
  messageCount: number;
  updatedAt: string;
}

interface MentorMessageItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

const MENTOR_SUBJECTS = [
  'general',
  'mathematics',
  'english',
  'gk',
  'current_affairs',
  'defence',
  'ssb',
  'interview',
] as const;

type MentorSubject = (typeof MENTOR_SUBJECTS)[number];

const MENTOR_SUBJECT_LABELS: Record<MentorSubject, string> = {
  general: 'General',
  mathematics: 'Mathematics',
  english: 'English',
  gk: 'General Knowledge',
  current_affairs: 'Current Affairs',
  defence: 'Defence',
  ssb: 'SSB & GTO',
  interview: 'Interview & PIQ',
};

const MENTOR_STARTER_PROMPTS: ReadonlyArray<{
  subject: MentorSubject;
  label: string;
  prompt: string;
}> = [
  {
    subject: 'mathematics',
    label: 'CDS Math',
    prompt: 'Teach trigonometric identities from beginner to CDS level with step-by-step examples and 3 practice questions.',
  },
  {
    subject: 'english',
    label: 'CDS English',
    prompt: 'Quiz me on 5 CDS-level Spotting Errors questions covering subject-verb agreement and explain each rule.',
  },
  {
    subject: 'gk',
    label: 'General Knowledge',
    prompt: 'Explain Fundamental Rights vs DPSP in Indian Polity with high-yield CDS exam comparisons and 2 MCQs.',
  },
  {
    subject: 'current_affairs',
    label: 'Current Affairs',
    prompt: 'How should I organize weekly Defence & Current Affairs notes from official sources for CDS and SSB Lecturette?',
  },
  {
    subject: 'general',
    label: 'Study Plan',
    prompt: 'Create a realistic 12-week CDS IMA written + fitness study plan based on my daily goal and syllabus.',
  },
  {
    subject: 'ssb',
    label: 'OIR & PPDT',
    prompt: 'Explain how to approach PPDT perception, story writing, and crisp 1-minute narration honestly without memorized templates.',
  },
  {
    subject: 'ssb',
    label: 'TAT / WAT / SRT / SDT',
    prompt: 'Give me a 5-word WAT practice drill and explain how to evaluate my own responses for clarity and OLQs.',
  },
  {
    subject: 'ssb',
    label: 'GTO & GD',
    prompt: 'How should I participate effectively in SSB Group Discussions and Group Planning Exercise (GPE) without dominating?',
  },
  {
    subject: 'interview',
    label: 'Interview & PIQ',
    prompt: 'Conduct a mock SSB Personal Interview round focusing on my PIQ basics, strengths, and honest self-reflection.',
  },
  {
    subject: 'defence',
    label: 'IMA Life & Fitness',
    prompt: 'Outline a beginner-to-academy physical fitness routine covering running, push-ups, pull-ups, and general medical readiness.',
  },
];

export function MentorPage() {
  const [status, setStatus] = useState<{ configured: boolean; provider?: string | null; message: string } | null>(null);
  const [subject, setSubject] = useState<MentorSubject>('general');
  const [prompt, setPrompt] = useState('');
  const [conversations, setConversations] = useState<MentorConversationSummary[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MentorMessageItem[]>([]);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [openMenuConvId, setOpenMenuConvId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<MentorConversationSummary | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notification, setNotification] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const sidebarRef = useRef<HTMLDivElement | null>(null);
  const cancelWrapperRef = useRef<HTMLDivElement | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await fetch('/api/ai/conversations', { credentials: 'include' });
      if (!res.ok) return;
      const data = (await res.json()) as { items?: MentorConversationSummary[] };
      setConversations(data.items ?? []);
    } catch {
      // Unauthenticated or unreachable — silently omit conversation list
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/ai/status')
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setStatus({ configured: false, message: `Backend /api/ai/status returned HTTP ${res.status}.` });
          return;
        }
        const data = (await res.json()) as { configured?: boolean; provider?: string | null; message?: string };
        setStatus({
          configured: Boolean(data.configured),
          provider: data.provider ?? null,
          message: data.message ?? 'AI Mentor status response was incomplete.',
        });
      })
      .catch(() => {
        if (!active) return;
        setStatus({ configured: false, message: 'Unable to reach backend /api/ai/status endpoint.' });
      });
    void loadConversations();
    return () => {
      active = false;
    };
  }, [loadConversations]);

  useEffect(() => {
    if (!openMenuConvId) return;
    function handleOutsideClick(e: MouseEvent) {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setOpenMenuConvId(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenuConvId(null);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuConvId]);

  useEffect(() => {
    if (!pendingDelete) return;
    cancelWrapperRef.current?.querySelector('button')?.focus();
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !deleting) {
        setPendingDelete(null);
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [pendingDelete, deleting]);

  useEffect(() => {
    if (!notification || notification.tone !== 'success') return;
    const timer = window.setTimeout(() => setNotification(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notification]);

  async function openConversation(id: string) {
    setChatError(null);
    setOpenMenuConvId(null);
    try {
      const res = await fetch(`/api/ai/conversations/${id}`, { credentials: 'include' });
      if (!res.ok) {
        setChatError(`Unable to load conversation (HTTP ${res.status}).`);
        return;
      }
      const data = (await res.json()) as {
        conversation?: { subject?: string };
        messages?: MentorMessageItem[];
      };
      setActiveConvId(id);
      setMessages(data.messages ?? []);
      const convSubject = data.conversation?.subject;
      if (convSubject && (MENTOR_SUBJECTS as readonly string[]).includes(convSubject)) {
        setSubject(convSubject as MentorSubject);
      }
    } catch {
      setChatError('Unable to reach /api/ai/conversations.');
    }
  }

  function startNewChat() {
    setActiveConvId(null);
    setMessages([]);
    setChatError(null);
    setOpenMenuConvId(null);
  }

  function requestDeleteConversation(conv: MentorConversationSummary) {
    setOpenMenuConvId(null);
    setPendingDelete(conv);
  }

  async function confirmDeleteConversation() {
    if (!pendingDelete || deleting) return;
    const target = pendingDelete;
    setDeleting(true);
    setNotification(null);
    try {
      const res = await fetch(`/api/ai/conversations/${encodeURIComponent(target.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        let errorMessage = `Failed to delete conversation (HTTP ${res.status}).`;
        try {
          const errData = (await res.json()) as { error?: { message?: string } };
          if (errData.error?.message) errorMessage = errData.error.message;
        } catch {
          // Keep HTTP status fallback
        }
        setNotification({ tone: 'error', message: errorMessage });
        return;
      }

      setConversations((prev) => prev.filter((c) => c.id !== target.id));
      if (activeConvId === target.id) {
        setActiveConvId(null);
        setMessages([]);
        setChatError(null);
      }
      setPendingDelete(null);
      setNotification({
        tone: 'success',
        message: `Deleted conversation "${target.title}".`,
      });
    } catch {
      setNotification({
        tone: 'error',
        message: 'Unable to reach the server to delete this conversation. Please try again.',
      });
    } finally {
      setDeleting(false);
    }
  }

  async function onSend(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || sending) return;
    setSending(true);
    setChatError(null);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(activeConvId ? { conversationId: activeConvId } : {}),
          subject,
          prompt: prompt.trim(),
        }),
      });
      const data = (await res.json()) as {
        conversationId?: string;
        message?: MentorMessageItem;
        error?: { message?: string };
      };
      if (!res.ok) {
        setChatError(data.error?.message ?? `Request failed (HTTP ${res.status}).`);
        return;
      }
      const userMsg: MentorMessageItem = {
        id: `local-${Date.now()}`,
        role: 'user',
        content: prompt.trim(),
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg, ...(data.message ? [data.message] : [])]);
      setActiveConvId(data.conversationId ?? activeConvId);
      setPrompt('');
      void loadConversations();
    } catch {
      setChatError('Unable to reach /api/ai/chat.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card padding="lg">
        <CardHeader
          title="AI Personal Mentor & Doubt Assistant"
          subtitle="CDS Written, SSB, PIQ & IMA Instructor — Secure server-side provider integration (never simulates answers)"
        />
        {status === null ? (
          <Alert tone="info">Checking real AI provider configuration on the server...</Alert>
        ) : status.configured ? (
          <Alert tone="success" title={`AI Provider Configured (${status.provider ?? 'active'})`}>
            {status.message}
          </Alert>
        ) : (
          <Alert tone="warning" title="AI Mentor Unavailable (Not Configured)">
            {status.message} Set <code>AI_PROVIDER</code> (<code>gemini</code> or <code>openai</code>) and{' '}
            <code>AI_API_KEY</code> in the server <code>.env</code> file to enable real responses.
            This platform never simulates AI answers.
          </Alert>
        )}
      </Card>

      {notification ? (
        <div className="relative">
          <Alert tone={notification.tone} className="pr-10">
            {notification.message}
          </Alert>
          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Dismiss notification"
            className="absolute right-3 top-3 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {status?.configured ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div ref={sidebarRef} className="lg:col-span-1">
            <Card className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-heading)]">Conversations</h2>
                <Button size="sm" variant="outline" onClick={startNewChat}>
                  New
                </Button>
              </div>
              {conversations.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No saved conversations yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {conversations.map((c) => {
                    const isActive = activeConvId === c.id;
                    const isMenuOpen = openMenuConvId === c.id;
                    const subjectLabel =
                      (MENTOR_SUBJECTS as readonly string[]).includes(c.subject)
                        ? MENTOR_SUBJECT_LABELS[c.subject as MentorSubject]
                        : c.subject;

                    return (
                      <div
                        key={c.id}
                        className={[
                          'relative flex items-start gap-1 rounded-lg border transition-colors',
                          isActive
                            ? 'border-[var(--accent-secondary)] bg-[var(--accent-primary-soft)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-elevated)]',
                        ].join(' ')}
                      >
                        <button
                          type="button"
                          onClick={() => void openConversation(c.id)}
                          className="min-w-0 flex-1 text-left p-2.5 text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] rounded-l-lg"
                        >
                          <p className="font-medium text-[var(--text-primary)] truncate">{c.title}</p>
                          <p className="mt-0.5 text-[var(--text-muted)] truncate">
                            {subjectLabel} · {c.messageCount} msgs
                          </p>
                        </button>
                        <div className="relative shrink-0 pr-1 pt-1.5">
                          <button
                            type="button"
                            aria-label={`Options for ${c.title}`}
                            aria-haspopup="menu"
                            aria-expanded={isMenuOpen}
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuConvId((prev) => (prev === c.id ? null : c.id));
                            }}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                          >
                            <MoreVertical className="h-4 w-4" aria-hidden="true" />
                          </button>
                          {isMenuOpen ? (
                            <div
                              role="menu"
                              aria-label="Conversation options"
                              className="absolute right-0 top-9 z-30 min-w-[148px] rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-1 shadow-lg"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  requestDeleteConversation(c);
                                }}
                                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium text-[var(--status-danger-text)] hover:bg-[var(--status-danger-bg)] transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Delete Chat</span>
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>

          <Card className="lg:col-span-3 space-y-4">
            <div className="flex flex-wrap gap-2">
              {MENTOR_SUBJECTS.map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={subject === s ? 'primary' : 'outline'}
                  onClick={() => setSubject(s)}
                >
                  {MENTOR_SUBJECT_LABELS[s]}
                </Button>
              ))}
            </div>
            {chatError ? <Alert tone="error">{chatError}</Alert> : null}
            <div className="space-y-3 max-h-[28rem] overflow-y-auto rounded-lg border border-[var(--border-subtle)] p-3.5 bg-[var(--bg-surface-muted)]">
              {messages.length === 0 ? (
                <div className="space-y-4 py-1">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-secondary-border)] bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <h3 className="text-sm font-semibold text-[var(--text-heading)]">
                        Welcome, Cadet — Your Personal CDS, SSB &amp; IMA Instructor
                      </h3>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        I teach from beginner fundamentals to CDS/SSB standard across Mathematics,
                        English, General Knowledge, Current Affairs, Defence Awareness, exam
                        strategy &amp; study planning, OIR, PPDT, TAT, WAT, SRT, SDT, GTO tasks,
                        Group Discussions, Personal Interview, PIQ, Conference, IMA life, fitness,
                        and medical readiness.
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        <strong className="text-[var(--text-secondary)]">How to start:</strong>{' '}
                        Select a subject above, ask a doubt or request a quiz, or choose a starter
                        prompt below. I give honest, step-by-step guidance without fabricating
                        official PYQs or encouraging memorized SSB answers.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                      Suggested Starting Questions
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {MENTOR_STARTER_PROMPTS.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setSubject(item.subject);
                            setPrompt(item.prompt);
                          }}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-left transition-colors hover:border-[var(--accent-secondary)] hover:bg-[var(--bg-surface-elevated)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                        >
                          <p className="text-[11px] font-semibold text-[var(--accent-secondary)]">
                            {item.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                            {item.prompt}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={[
                      'rounded-lg p-3 text-sm whitespace-pre-wrap leading-relaxed',
                      m.role === 'user'
                        ? 'ml-4 sm:ml-10 bg-[var(--accent-primary-bg)] text-[var(--accent-primary-fg)]'
                        : 'mr-4 sm:mr-10 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]',
                    ].join(' ')}
                  >
                    {m.content}
                  </div>
                ))
              )}
            </div>
            <form onSubmit={(e) => void onSend(e)} className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <Input
                  label="Your question"
                  name="mentorPrompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask a CDS question, request a quiz, or share a PPDT/WAT/PIQ draft for feedback"
                />
              </div>
              <div className="sm:self-end">
                <Button type="submit" disabled={sending || prompt.trim().length < 2}>
                  {sending ? 'Sending…' : 'Ask Mentor'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

      {pendingDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)]"
          onClick={() => {
            if (!deleting) setPendingDelete(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-chat-dialog-title"
            aria-describedby="delete-chat-dialog-description"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 text-[var(--text-primary)] shadow-2xl space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-icon)]">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="delete-chat-dialog-title"
                  className="text-base font-semibold text-[var(--text-heading)]"
                >
                  Delete Conversation?
                </h2>
                <p
                  id="delete-chat-dialog-description"
                  className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed"
                >
                  This will permanently delete{' '}
                  <strong className="text-[var(--text-primary)] break-words">
                    &ldquo;{pendingDelete.title}&rdquo;
                  </strong>{' '}
                  and all its messages. This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <div ref={cancelWrapperRef} className="contents">
                <Button
                  variant="outline"
                  disabled={deleting}
                  onClick={() => setPendingDelete(null)}
                >
                  Cancel
                </Button>
              </div>
              <Button
                variant="danger"
                isLoading={deleting}
                disabled={deleting}
                onClick={() => void confirmDeleteConversation()}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function NotFoundPage() {
  return (
    <Card padding="lg" className="text-center max-w-lg mx-auto">
      <p className="font-mono text-sm font-semibold text-saffron-600">404</p>
      <h1 className="mt-1 text-2xl font-bold text-navy-900">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The requested route does not exist in CDS Warrior Academy.
      </p>
      <div className="mt-5 flex justify-center gap-3">
        <Link to="/">
          <Button variant="primary">Return Home</Button>
        </Link>
        <Link to="/search">
          <Button variant="outline">Search Modules</Button>
        </Link>
      </div>
    </Card>
  );
}
