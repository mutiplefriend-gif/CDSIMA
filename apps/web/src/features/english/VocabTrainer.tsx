import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext.js';
import {
  deleteStudyVocab,
  fetchStudyProgress,
  migrateStudySubject,
  upsertStudyVocab,
} from '../study/studyApi.js';
import { Alert, Badge, Button, Card, CardHeader, EmptyState, Input } from '../../components/ui/index.js';

export type VocabRevisionStatus = 'new' | 'learning' | 'review_soon' | 'mastered';

export interface VocabEntry {
  id: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  hindiMeaning?: string;
  synonyms: string;
  antonyms: string;
  exampleSentence: string;
  difficulty: 'basic' | 'intermediate' | 'cds_level';
  status: VocabRevisionStatus;
  nextReviewDate: string | null;
  isCustom?: boolean;
}

const STORAGE_KEY = 'cdsima_english_vocab_v1';

const STARTER_VOCAB: readonly VocabEntry[] = [
  { id: 'v1', word: 'Lucid', partOfSpeech: 'Adjective', meaning: 'Clear and easy to understand', hindiMeaning: 'स्पष्ट', synonyms: 'Clear, intelligible, coherent', antonyms: 'Obscure, ambiguous, vague', exampleSentence: 'The briefing was remarkably lucid and concise.', difficulty: 'basic', status: 'new', nextReviewDate: null },
  { id: 'v2', word: 'Candid', partOfSpeech: 'Adjective', meaning: 'Truthful, straightforward, and frank', hindiMeaning: 'निष्कपट / स्पष्टवादी', synonyms: 'Frank, forthright, blunt', antonyms: 'Evasive, deceptive, guarded', exampleSentence: 'She offered a candid review of the operation.', difficulty: 'basic', status: 'new', nextReviewDate: null },
  { id: 'v3', word: 'Pragmatic', partOfSpeech: 'Adjective', meaning: 'Dealing with problems practically rather than theoretically', hindiMeaning: 'व्यावहारिक', synonyms: 'Practical, realistic, sensible', antonyms: 'Idealistic, impractical', exampleSentence: 'A pragmatic leader weighs real constraints before deciding.', difficulty: 'intermediate', status: 'new', nextReviewDate: null },
  { id: 'v4', word: 'Mitigate', partOfSpeech: 'Verb', meaning: 'Make less severe, serious, or painful', hindiMeaning: 'कम करना / घटाना', synonyms: 'Alleviate, ease, lessen', antonyms: 'Exacerbate, aggravate, intensify', exampleSentence: 'Early warning systems help mitigate flood damage.', difficulty: 'cds_level', status: 'new', nextReviewDate: null },
  { id: 'v5', word: 'Ephemeral', partOfSpeech: 'Adjective', meaning: 'Lasting for a very short time', hindiMeaning: 'क्षणभंगुर', synonyms: 'Fleeting, transient, brief', antonyms: 'Permanent, enduring, perpetual', exampleSentence: 'Fame built on hype is often ephemeral.', difficulty: 'cds_level', status: 'new', nextReviewDate: null },
  { id: 'v6', word: 'Tenacious', partOfSpeech: 'Adjective', meaning: 'Holding firmly; determined and persistent', hindiMeaning: 'दृढ़ / अडिग', synonyms: 'Persistent, resolute, steadfast', antonyms: 'Weak, yielding, hesitant', exampleSentence: 'Her tenacious preparation earned top marks.', difficulty: 'intermediate', status: 'new', nextReviewDate: null },
  { id: 'v7', word: 'Benevolent', partOfSpeech: 'Adjective', meaning: 'Well-meaning and kindly', hindiMeaning: 'दयालु / परोपकारी', synonyms: 'Kind, generous, humane', antonyms: 'Malevolent, cruel, hostile', exampleSentence: 'The benevolent officer mentored junior cadets patiently.', difficulty: 'intermediate', status: 'new', nextReviewDate: null },
  { id: 'v8', word: 'Verbose', partOfSpeech: 'Adjective', meaning: 'Using more words than needed', hindiMeaning: 'वाचाल / अत्यधिक शब्दयुक्त', synonyms: 'Wordy, loquacious, prolix', antonyms: 'Concise, succinct, terse', exampleSentence: 'Avoid verbose answers in the interview.', difficulty: 'cds_level', status: 'new', nextReviewDate: null },
  { id: 'v9', word: 'Abundant', partOfSpeech: 'Adjective', meaning: 'Existing or available in large quantities', hindiMeaning: 'प्रचुर', synonyms: 'Plentiful, ample, copious', antonyms: 'Scarce, meagre, sparse', exampleSentence: 'The valley enjoys abundant rainfall in July.', difficulty: 'basic', status: 'new', nextReviewDate: null },
  { id: 'v10', word: 'Reluctant', partOfSpeech: 'Adjective', meaning: 'Unwilling and hesitant', hindiMeaning: 'अनिच्छुक', synonyms: 'Hesitant, unwilling, disinclined', antonyms: 'Eager, willing, keen', exampleSentence: 'He was reluctant to compromise on safety.', difficulty: 'basic', status: 'new', nextReviewDate: null },
  { id: 'v11', word: 'Sceptical', partOfSpeech: 'Adjective', meaning: 'Doubtful or questioning truth/claims', hindiMeaning: 'संशयवादी', synonyms: 'Doubtful, dubious, cautious', antonyms: 'Gullible, credulous, trusting', exampleSentence: 'Inspectors remained sceptical until verified by records.', difficulty: 'intermediate', status: 'new', nextReviewDate: null },
  { id: 'v12', word: 'Resilient', partOfSpeech: 'Adjective', meaning: 'Able to recover quickly from difficulties', hindiMeaning: 'सहनशील / लचीला', synonyms: 'Tough, adaptable, hardy', antonyms: 'Fragile, vulnerable, brittle', exampleSentence: 'Resilient teams stay calm under pressure.', difficulty: 'intermediate', status: 'new', nextReviewDate: null },
];

function computeNextReview(status: VocabRevisionStatus): string | null {
  const days = status === 'learning' ? 1 : status === 'review_soon' ? 3 : status === 'mastered' ? 7 : 0;
  if (days === 0) return null;
  const target = new Date(Date.now() + days * 86_400_000);
  return target.toISOString().slice(0, 10);
}

function loadVocab(): VocabEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...STARTER_VOCAB];
    const parsed = JSON.parse(raw) as VocabEntry[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...STARTER_VOCAB];
  } catch {
    return [...STARTER_VOCAB];
  }
}

function saveVocab(entries: VocabEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function VocabTrainer() {
  const { user } = useAuth();
  const userId = user?.id;
  const isAuthenticated = Boolean(userId);
  const [entries, setEntries] = useState<VocabEntry[]>(() =>
    isAuthenticated ? [...STARTER_VOCAB] : loadVocab(),
  );
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'synced' | 'error'>('idle');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<VocabRevisionStatus | 'all'>('all');

  const [word, setWord] = useState('');
  const [meaning, setMeaning] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('Adjective');
  const [synonyms, setSynonyms] = useState('');
  const [antonyms, setAntonyms] = useState('');
  const [example, setExample] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const loadServerVocab = useCallback(async () => {
    if (!isAuthenticated || !userId) {
      setEntries(loadVocab());
      setSyncStatus('idle');
      setSyncError(null);
      return;
    }
    setSyncError(null);
    try {
      const rawGuest = window.localStorage.getItem(STORAGE_KEY);
      if (rawGuest) {
        const guestEntries = JSON.parse(rawGuest) as VocabEntry[];
        const modifiedGuest = Array.isArray(guestEntries)
          ? guestEntries.filter((e) => e.isCustom || e.status !== 'new')
          : [];
        if (modifiedGuest.length > 0) {
          await migrateStudySubject('english', {
            chapters: [],
            weakBranches: [],
            vocabItems: modifiedGuest.map((e) => ({
              entryId: e.id,
              word: e.word,
              partOfSpeech: e.partOfSpeech,
              meaning: e.meaning,
              hindiMeaning: e.hindiMeaning,
              synonyms: e.synonyms,
              antonyms: e.antonyms,
              exampleSentence: e.exampleSentence,
              difficulty: e.difficulty,
              status: e.status,
              nextReviewDate: e.nextReviewDate,
              isCustom: Boolean(e.isCustom),
            })),
          });
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
      const data = await fetchStudyProgress('english');
      const byId = new Map<string, VocabEntry>();
      for (const starter of STARTER_VOCAB) byId.set(starter.id, { ...starter });
      const customList: VocabEntry[] = [];
      for (const item of data.vocabItems) {
        const mapped: VocabEntry = {
          id: item.entryId,
          word: item.word,
          partOfSpeech: item.partOfSpeech,
          meaning: item.meaning,
          hindiMeaning: item.hindiMeaning ?? undefined,
          synonyms: item.synonyms,
          antonyms: item.antonyms,
          exampleSentence: item.exampleSentence,
          difficulty: item.difficulty,
          status: item.status,
          nextReviewDate: item.nextReviewDate,
          isCustom: item.isCustom,
        };
        if (mapped.isCustom && !byId.has(mapped.id)) {
          customList.push(mapped);
        } else {
          byId.set(mapped.id, mapped);
        }
      }
      setEntries([...customList, ...byId.values()]);
      setSyncStatus('synced');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err instanceof Error ? err.message : 'Unable to sync vocabulary deck.');
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    void loadServerVocab();
  }, [loadServerVocab]);

  function updateEntries(next: VocabEntry[]) {
    setEntries(next);
    if (!isAuthenticated) {
      saveVocab(next);
    }
  }

  function handleCycleStatus(id: string, nextStatus: VocabRevisionStatus) {
    const nextReviewDate = computeNextReview(nextStatus);
    let updatedItem: VocabEntry | undefined;
    const nextList = entries.map((entry) => {
      if (entry.id === id) {
        updatedItem = { ...entry, status: nextStatus, nextReviewDate };
        return updatedItem;
      }
      return entry;
    });
    updateEntries(nextList);
    if (isAuthenticated && updatedItem) {
      setSyncError(null);
      void upsertStudyVocab({
        entryId: updatedItem.id,
        word: updatedItem.word,
        partOfSpeech: updatedItem.partOfSpeech,
        meaning: updatedItem.meaning,
        hindiMeaning: updatedItem.hindiMeaning,
        synonyms: updatedItem.synonyms,
        antonyms: updatedItem.antonyms,
        exampleSentence: updatedItem.exampleSentence,
        difficulty: updatedItem.difficulty,
        status: updatedItem.status,
        nextReviewDate: updatedItem.nextReviewDate,
        isCustom: Boolean(updatedItem.isCustom),
      }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to save vocabulary status.');
      });
    }
  }

  function handleAddWord(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!word.trim() || !meaning.trim()) {
      setFormError('Both word and meaning are required.');
      return;
    }
    const newEntry: VocabEntry = {
      id: `custom-${Date.now()}`,
      word: word.trim(),
      partOfSpeech: partOfSpeech.trim() || 'Noun',
      meaning: meaning.trim(),
      synonyms: synonyms.trim() || '—',
      antonyms: antonyms.trim() || '—',
      exampleSentence: example.trim() || `Add your own contextual sentence for "${word.trim()}".`,
      difficulty: 'intermediate',
      status: 'learning',
      nextReviewDate: computeNextReview('learning'),
      isCustom: true,
    };
    updateEntries([newEntry, ...entries]);
    if (isAuthenticated) {
      setSyncError(null);
      void upsertStudyVocab({
        entryId: newEntry.id,
        word: newEntry.word,
        partOfSpeech: newEntry.partOfSpeech,
        meaning: newEntry.meaning,
        synonyms: newEntry.synonyms,
        antonyms: newEntry.antonyms,
        exampleSentence: newEntry.exampleSentence,
        difficulty: newEntry.difficulty,
        status: newEntry.status,
        nextReviewDate: newEntry.nextReviewDate,
        isCustom: true,
      }).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to save custom word to server.');
      });
    }
    setWord('');
    setMeaning('');
    setSynonyms('');
    setAntonyms('');
    setExample('');
  }

  function handleDelete(id: string) {
    updateEntries(entries.filter((e) => e.id !== id));
    if (isAuthenticated) {
      setSyncError(null);
      void deleteStudyVocab(id).catch((err) => {
        setSyncError(err instanceof Error ? err.message : 'Failed to delete word from server.');
      });
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (statusFilter !== 'all' && entry.status !== statusFilter) return false;
      if (!q) return true;
      return (
        entry.word.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.synonyms.toLowerCase().includes(q)
      );
    });
  }, [entries, search, statusFilter]);

  const masteredCount = entries.filter((e) => e.status === 'mastered').length;

  return (
    <div className="space-y-6">
      <Card padding="lg">
        <CardHeader
          title="Vocabulary Revision Lab (Spaced Workflow)"
          subtitle={`${masteredCount} of ${entries.length} words mastered • ${syncStatus === 'synced' ? 'Synced to account' : 'Guest local browser mode'}`}
        />
        {syncError ? (
          <Alert tone="error" title="Sync Notice" className="mb-3">
            {syncError}{' '}
            <button type="button" className="underline font-semibold" onClick={() => void loadServerVocab()}>
              Retry
            </button>
          </Alert>
        ) : null}
        <Alert tone="info" title={isAuthenticated ? 'Account Sync Enabled' : 'Local Guest Mode'} className="mb-4">
          {isAuthenticated
            ? 'Your custom vocabulary words and spaced-revision schedule (+1d Learning, +3d Review Soon, +7d Mastered) are persisted in your account.'
            : 'Sign in to sync your custom vocabulary deck across devices. Guests save locally in browser storage.'}
        </Alert>

        <form onSubmit={handleAddWord} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-navy-900">Add Personal Word</h3>
          {formError ? <Alert tone="error">{formError}</Alert> : null}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input label="Word" name="vocabWord" value={word} onChange={(e) => setWord(e.target.value)} placeholder="e.g. Ubiquitous" />
            <Input label="Meaning" name="vocabMeaning" value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder="Present everywhere" />
            <Input label="Part of Speech" name="vocabPos" value={partOfSpeech} onChange={(e) => setPartOfSpeech(e.target.value)} />
            <Input label="Synonyms" name="vocabSyn" value={synonyms} onChange={(e) => setSynonyms(e.target.value)} placeholder="Optional" />
            <Input label="Antonyms" name="vocabAnt" value={antonyms} onChange={(e) => setAntonyms(e.target.value)} placeholder="Optional" />
            <Input label="Example Sentence" name="vocabEx" value={example} onChange={(e) => setExample(e.target.value)} placeholder="Optional" />
          </div>
          <Button type="submit" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Word to Deck
          </Button>
        </form>
      </Card>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <Input label="Filter vocabulary" name="vocabSearch" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search word, meaning, or synonym..." />
        </div>
        <div className="sm:w-52 space-y-1.5">
          <label htmlFor="vocab-status-filter" className="block text-sm font-medium text-navy-900">
            Revision Status
          </label>
          <select
            id="vocab-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as VocabRevisionStatus | 'all')}
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
          >
            <option value="all">All ({entries.length})</option>
            <option value="new">New</option>
            <option value="learning">Learning (+1d)</option>
            <option value="review_soon">Review Soon (+3d)</option>
            <option value="mastered">Mastered (+7d)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matching words" description="Try clearing the search query or status filter." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((entry) => (
            <Card key={entry.id} className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-navy-900">{entry.word}</h3>
                  <p className="text-xs text-slate-500">
                    {entry.partOfSpeech} • {entry.difficulty.replace('_', ' ')}
                    {entry.hindiMeaning ? ` • ${entry.hindiMeaning}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge tone={entry.status === 'mastered' ? 'olive' : entry.status === 'new' ? 'neutral' : 'saffron'}>
                    {entry.status.replace('_', ' ')}
                  </Badge>
                  {entry.isCustom ? (
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={`Delete ${entry.word}`}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>

              <p className="text-sm text-slate-800">{entry.meaning}</p>
              <p className="text-xs text-slate-600">
                <strong>Synonyms:</strong> {entry.synonyms} | <strong>Antonyms:</strong> {entry.antonyms}
              </p>
              <p className="text-xs italic text-slate-600">“{entry.exampleSentence}”</p>
              {entry.nextReviewDate ? (
                <p className="text-[11px] font-mono text-slate-500">Next review: {entry.nextReviewDate}</p>
              ) : null}

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                {(['learning', 'review_soon', 'mastered'] as const).map((st) => (
                  <Button
                    key={st}
                    type="button"
                    size="sm"
                    variant={entry.status === st ? 'olive' : 'outline'}
                    onClick={() => handleCycleStatus(entry.id, st)}
                  >
                    {st === 'learning' ? 'Learning (+1d)' : st === 'review_soon' ? 'Review (+3d)' : 'Mastered (+7d)'}
                  </Button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
