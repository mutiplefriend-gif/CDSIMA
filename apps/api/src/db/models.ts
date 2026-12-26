import crypto from 'node:crypto';
import mongoose, { Schema, type Model } from 'mongoose';

const newId = () => crypto.randomUUID();

// =============================================================================
// 1. Auth, Users, Profiles, Sessions
// =============================================================================
export interface UserDoc {
  _id: string;
  email: string;
  passwordHash: string;
  role: 'aspirant' | 'editor' | 'admin';
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    _id: { type: String, default: newId },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['aspirant', 'editor', 'admin'], default: 'aspirant', required: true },
    isActive: { type: Boolean, default: true, required: true },
    lastLoginAt: { type: Date, default: null },
  },
  { collection: 'users', timestamps: true, versionKey: false },
);

export interface UserProfileDoc {
  _id: string; // equals userId
  fullName: string;
  targetAcademy: 'IMA' | 'INA' | 'AFA' | 'OTA';
  targetExamDate: string | null; // YYYY-MM-DD
  educationLevel: string | null;
  timezone: string;
  dailyStudyGoalMinutes: number;
  documentChecklist: Record<string, boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const userProfileSchema = new Schema<UserProfileDoc>(
  {
    _id: { type: String, required: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    targetAcademy: { type: String, enum: ['IMA', 'INA', 'AFA', 'OTA'], required: true },
    targetExamDate: { type: String, default: null },
    educationLevel: { type: String, default: null, maxlength: 120 },
    timezone: { type: String, default: 'Asia/Kolkata', maxlength: 64 },
    dailyStudyGoalMinutes: { type: Number, default: 120, min: 15, max: 960 },
    documentChecklist: { type: Schema.Types.Mixed, default: {} },
  },
  { collection: 'user_profiles', timestamps: true, versionKey: false },
);

export interface SessionDoc {
  _id: string; // sessionId
  userId: string;
  createdAt: string;
  expiresAt: string;
  expireDate: Date;
}

const sessionSchema = new Schema<SessionDoc>(
  {
    _id: { type: String, required: true },
    userId: { type: String, required: true, index: true },
    createdAt: { type: String, required: true },
    expiresAt: { type: String, required: true },
    expireDate: { type: Date, required: true, expires: 0 },
  },
  { collection: 'sessions', versionKey: false },
);

// =============================================================================
// 2. Curriculum, Questions, Answers, Attempts, Bookmarks
// =============================================================================
export interface SubjectDoc {
  _id: string;
  slug: string;
  name: string;
  category: string;
  displayOrder: number;
  isPublished: boolean;
}

const subjectSchema = new Schema<SubjectDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true, maxlength: 64 },
    name: { type: String, required: true, maxlength: 120 },
    category: { type: String, required: true, maxlength: 64 },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'subjects', versionKey: false },
);
subjectSchema.index({ isPublished: 1, displayOrder: 1 });

export interface TopicDoc {
  _id: string;
  subjectId: string;
  slug: string;
  name: string;
  syllabusCode: string;
  isPublished: boolean;
}

const topicSchema = new Schema<TopicDoc>(
  {
    _id: { type: String, default: newId },
    subjectId: { type: String, required: true, index: true },
    slug: { type: String, required: true, maxlength: 96 },
    name: { type: String, required: true, maxlength: 160 },
    syllabusCode: { type: String, required: true, unique: true, maxlength: 40 },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'topics', versionKey: false },
);
topicSchema.index({ subjectId: 1, slug: 1 }, { unique: true });

export interface QuestionOptionSubDoc {
  label: 'A' | 'B' | 'C' | 'D';
  text: string;
  displayOrder: number;
}

export interface QuestionDoc {
  _id: string;
  subjectId: string;
  subjectSlug: 'mathematics' | 'english' | 'gk';
  subjectName: string;
  topicId: string;
  topicSlug: string;
  topicName: string;
  sourceType: string;
  examYear: number | null;
  examSession: string | null;
  academyScope: string;
  difficulty: string;
  stemMarkdown: string;
  options: QuestionOptionSubDoc[];
  marks: number;
  negativeMarks: number;
  estimatedSeconds: number;
  verificationStatus: string;
  sourceReference: string | null;
  isPublished: boolean;
  createdAt: Date;
}

const questionSchema = new Schema<QuestionDoc>(
  {
    _id: { type: String, default: newId },
    subjectId: { type: String, required: true, index: true },
    subjectSlug: { type: String, enum: ['mathematics', 'english', 'gk'], required: true },
    subjectName: { type: String, required: true },
    topicId: { type: String, required: true, index: true },
    topicSlug: { type: String, required: true },
    topicName: { type: String, required: true },
    sourceType: { type: String, required: true },
    examYear: { type: Number, default: null },
    examSession: { type: String, default: null },
    academyScope: { type: String, required: true },
    difficulty: { type: String, required: true },
    stemMarkdown: { type: String, required: true },
    options: [
      {
        _id: false,
        label: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
        text: { type: String, required: true },
        displayOrder: { type: Number, default: 0 },
      },
    ],
    marks: { type: Number, required: true, min: 0 },
    negativeMarks: { type: Number, required: true, min: 0 },
    estimatedSeconds: { type: Number, default: 60 },
    verificationStatus: { type: String, required: true },
    sourceReference: { type: String, default: null },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'questions', timestamps: true, versionKey: false },
);
questionSchema.index({ isPublished: 1, subjectSlug: 1, topicSlug: 1, sourceType: 1, difficulty: 1, examYear: -1 });
questionSchema.index({ isPublished: 1, createdAt: -1 });
questionSchema.index({ stemMarkdown: 'text', topicName: 'text' });

export interface QuestionAnswerDoc {
  _id: string; // equals questionId
  correctOptionLabel: 'A' | 'B' | 'C' | 'D';
  explanationMarkdown: string;
  shortcutMarkdown: string | null;
  commonMistakeNote: string | null;
}

const questionAnswerSchema = new Schema<QuestionAnswerDoc>(
  {
    _id: { type: String, required: true },
    correctOptionLabel: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
    explanationMarkdown: { type: String, required: true },
    shortcutMarkdown: { type: String, default: null },
    commonMistakeNote: { type: String, default: null },
  },
  { collection: 'question_answers', versionKey: false },
);

export interface QuestionAttemptDoc {
  _id: string;
  userId: string;
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
  isCorrect: boolean | null;
  marksAwarded: number;
  timeSpentSeconds: number;
  attemptedAt: Date;
}

const questionAttemptSchema = new Schema<QuestionAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    questionId: { type: String, required: true },
    selectedOption: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
    isCorrect: { type: Boolean, default: null },
    marksAwarded: { type: Number, required: true },
    timeSpentSeconds: { type: Number, default: 0, min: 0 },
    attemptedAt: { type: Date, default: Date.now },
  },
  { collection: 'question_attempts', versionKey: false },
);
questionAttemptSchema.index({ userId: 1, attemptedAt: -1 });
questionAttemptSchema.index({ userId: 1, questionId: 1 });

export interface BookmarkDoc {
  _id: string;
  userId: string;
  entityType: string;
  entityId: string;
  createdAt: Date;
}

const bookmarkSchema = new Schema<BookmarkDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    entityType: { type: String, required: true, maxlength: 40 },
    entityId: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'bookmarks', versionKey: false },
);
bookmarkSchema.index({ userId: 1, entityType: 1, entityId: 1 }, { unique: true });
bookmarkSchema.index({ userId: 1, entityType: 1, createdAt: -1 });

// =============================================================================
// 3. Mock Tests, Attempts, Answers, Results
// =============================================================================
export interface TestSectionSubDoc {
  id: string;
  name: string;
  subjectSlug: 'mathematics' | 'english' | 'gk' | null;
  displayOrder: number;
}

export interface TestQuestionSubDoc {
  questionId: string;
  questionOrder: number;
  sectionId: string | null;
  marksOverride: number | null;
}

export interface TestDoc {
  _id: string;
  slug: string;
  title: string;
  description: string;
  instructions: string;
  category: string;
  academyTarget: string;
  subjectId: string | null;
  durationSeconds: number;
  totalMarks: number;
  negativeMarkingFactor: number;
  totalQuestions: number;
  isOfficialProvenance: boolean;
  sourceReference: string | null;
  sections: TestSectionSubDoc[];
  testQuestions: TestQuestionSubDoc[];
  isPublished: boolean;
  createdAt: Date;
}

const testSchema = new Schema<TestDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true, maxlength: 120 },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    instructions: { type: String, default: '' },
    category: { type: String, required: true },
    academyTarget: { type: String, required: true },
    subjectId: { type: String, default: null },
    durationSeconds: { type: Number, required: true, min: 1 },
    totalMarks: { type: Number, required: true, min: 0 },
    negativeMarkingFactor: { type: Number, required: true, min: 0, max: 1 },
    totalQuestions: { type: Number, default: 0, min: 0 },
    isOfficialProvenance: { type: Boolean, default: false },
    sourceReference: { type: String, default: null },
    sections: [
      {
        _id: false,
        id: { type: String, required: true },
        name: { type: String, required: true },
        subjectSlug: { type: String, enum: ['mathematics', 'english', 'gk', null], default: null },
        displayOrder: { type: Number, default: 0 },
      },
    ],
    testQuestions: [
      {
        _id: false,
        questionId: { type: String, required: true },
        questionOrder: { type: Number, required: true },
        sectionId: { type: String, default: null },
        marksOverride: { type: Number, default: null },
      },
    ],
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'tests', timestamps: true, versionKey: false },
);
testSchema.index({ isPublished: 1, category: 1, academyTarget: 1 });

export interface TestAttemptDoc {
  _id: string;
  testId: string;
  userId: string;
  status: 'in_progress' | 'submitted' | 'expired';
  startedAt: Date;
  expiresAt: Date;
  submittedAt: Date | null;
  timeSpentSeconds: number;
}

const testAttemptSchema = new Schema<TestAttemptDoc>(
  {
    _id: { type: String, default: newId },
    testId: { type: String, required: true },
    userId: { type: String, required: true },
    status: { type: String, enum: ['in_progress', 'submitted', 'expired'], default: 'in_progress', required: true },
    startedAt: { type: Date, default: Date.now, required: true },
    expiresAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
    timeSpentSeconds: { type: Number, default: 0, min: 0 },
  },
  { collection: 'test_attempts', versionKey: false },
);
testAttemptSchema.index({ userId: 1, testId: 1, status: 1 });
testAttemptSchema.index({ userId: 1, startedAt: -1 });
testAttemptSchema.index(
  { userId: 1, testId: 1 },
  { unique: true, partialFilterExpression: { status: 'in_progress' } },
);

export interface TestAttemptAnswerDoc {
  _id: string;
  attemptId: string;
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
  isMarkedForReview: boolean;
  isVisited: boolean;
  timeSpentSeconds: number;
  isCorrect: boolean | null;
  marksAwarded: number | null;
  updatedAt: Date;
}

const testAttemptAnswerSchema = new Schema<TestAttemptAnswerDoc>(
  {
    _id: { type: String, default: newId },
    attemptId: { type: String, required: true },
    questionId: { type: String, required: true },
    selectedOption: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
    isMarkedForReview: { type: Boolean, default: false },
    isVisited: { type: Boolean, default: false },
    timeSpentSeconds: { type: Number, default: 0, min: 0 },
    isCorrect: { type: Boolean, default: null },
    marksAwarded: { type: Number, default: null },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'test_attempt_answers', versionKey: false },
);
testAttemptAnswerSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

export interface TestResultDoc {
  _id: string; // equals attemptId
  userId: string;
  testId: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
  avgSecondsPerQuestion: number;
  subjectBreakdown: Record<string, unknown>;
  evaluatedAt: Date;
}

const testResultSchema = new Schema<TestResultDoc>(
  {
    _id: { type: String, required: true },
    userId: { type: String, required: true },
    testId: { type: String, required: true },
    totalQuestions: { type: Number, required: true },
    attemptedCount: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    unattemptedCount: { type: Number, required: true },
    rawScore: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    accuracyPct: { type: Number, required: true },
    avgSecondsPerQuestion: { type: Number, required: true },
    subjectBreakdown: { type: Schema.Types.Mixed, default: {} },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { collection: 'test_results', versionKey: false },
);
testResultSchema.index({ userId: 1, evaluatedAt: -1 });

// =============================================================================
// 4. Dashboard Aggregates
// =============================================================================
export interface StudySessionDoc {
  _id: string;
  userId: string;
  subjectName: string | null;
  title: string;
  sessionType: string;
  scheduledStart: Date;
  scheduledEnd: Date;
  actualMinutes: number;
  status: string;
}

const studySessionSchema = new Schema<StudySessionDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    subjectName: { type: String, default: null },
    title: { type: String, required: true },
    sessionType: { type: String, required: true },
    scheduledStart: { type: Date, required: true },
    scheduledEnd: { type: Date, required: true },
    actualMinutes: { type: Number, default: 0, min: 0 },
    status: { type: String, required: true },
  },
  { collection: 'study_sessions', versionKey: false },
);
studySessionSchema.index({ userId: 1, scheduledStart: 1 });
studySessionSchema.index({ userId: 1, status: 1 });

export interface RevisionScheduleDoc {
  _id: string;
  userId: string;
  topicId: string | null;
  label: string;
  nextReviewAt: Date;
  status: string;
}

const revisionScheduleSchema = new Schema<RevisionScheduleDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    topicId: { type: String, default: null },
    label: { type: String, required: true },
    nextReviewAt: { type: Date, required: true },
    status: { type: String, required: true },
  },
  { collection: 'revision_schedules', versionKey: false },
);
revisionScheduleSchema.index({ userId: 1, status: 1, nextReviewAt: 1 });

export interface UserProgressDoc {
  _id: string;
  userId: string;
  topicId: string;
  status: string;
}

const userProgressSchema = new Schema<UserProgressDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    topicId: { type: String, required: true },
    status: { type: String, required: true },
  },
  { collection: 'user_progress', versionKey: false },
);
userProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true });

export interface SsbPracticeRecordDoc {
  _id: string;
  userId: string;
  moduleType: string;
}

const ssbPracticeRecordSchema = new Schema<SsbPracticeRecordDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    moduleType: { type: String, required: true },
  },
  { collection: 'ssb_practice_records', versionKey: false },
);
ssbPracticeRecordSchema.index({ userId: 1, moduleType: 1 });

export interface OlqAssessmentDoc {
  _id: string;
  userId: string;
  olqNumber: number;
}

const olqAssessmentSchema = new Schema<OlqAssessmentDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    olqNumber: { type: Number, required: true, min: 1, max: 15 },
  },
  { collection: 'olq_assessments', versionKey: false },
);
olqAssessmentSchema.index({ userId: 1, olqNumber: 1 }, { unique: true });

// =============================================================================
// 5. SSB Foundation (OIR, PPDT, Progress)
// =============================================================================
export interface OirTopicDoc {
  _id: string;
  slug: string;
  name: string;
  category: 'verbal' | 'non_verbal';
  description: string;
  displayOrder: number;
}

const oirTopicSchema = new Schema<OirTopicDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, enum: ['verbal', 'non_verbal'], required: true },
    description: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
  },
  { collection: 'oir_topics', versionKey: false },
);

export interface OirQuestionDoc {
  _id: string;
  topicId: string;
  topicSlug: string;
  topicName: string;
  category: 'verbal' | 'non_verbal';
  difficulty: string;
  stem: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  isOriginalPractice: boolean;
  sourceReference: string;
  isPublished: boolean;
  createdAt: Date;
}

const oirQuestionSchema = new Schema<OirQuestionDoc>(
  {
    _id: { type: String, default: newId },
    topicId: { type: String, required: true },
    topicSlug: { type: String, required: true },
    topicName: { type: String, required: true },
    category: { type: String, enum: ['verbal', 'non_verbal'], required: true },
    difficulty: { type: String, required: true },
    stem: { type: String, required: true },
    optionA: { type: String, required: true },
    optionB: { type: String, required: true },
    optionC: { type: String, required: true },
    optionD: { type: String, required: true },
    correctOption: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
    explanation: { type: String, required: true },
    isOriginalPractice: { type: Boolean, default: true },
    sourceReference: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'oir_questions', timestamps: true, versionKey: false },
);
oirQuestionSchema.index({ isPublished: 1, topicSlug: 1, difficulty: 1 });

export interface OirAttemptDoc {
  _id: string;
  userId: string;
  status: 'in_progress' | 'submitted' | 'expired';
  topicSlug: string | null;
  difficulty: string | null;
  totalQuestions: number;
  startedAt: Date;
  expiresAt: Date;
  submittedAt: Date | null;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPct: number;
}

const oirAttemptSchema = new Schema<OirAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    status: { type: String, enum: ['in_progress', 'submitted', 'expired'], default: 'in_progress', required: true },
    topicSlug: { type: String, default: null },
    difficulty: { type: String, default: null },
    totalQuestions: { type: Number, required: true },
    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
    correctCount: { type: Number, default: 0 },
    incorrectCount: { type: Number, default: 0 },
    unattemptedCount: { type: Number, default: 0 },
    accuracyPct: { type: Number, default: 0 },
  },
  { collection: 'oir_attempts', versionKey: false },
);
oirAttemptSchema.index({ userId: 1, startedAt: -1 });

export interface OirAttemptAnswerDoc {
  _id: string;
  attemptId: string;
  questionId: string;
  selectedOption: 'A' | 'B' | 'C' | 'D' | null;
  isCorrect: boolean | null;
}

const oirAttemptAnswerSchema = new Schema<OirAttemptAnswerDoc>(
  {
    _id: { type: String, default: newId },
    attemptId: { type: String, required: true },
    questionId: { type: String, required: true },
    selectedOption: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
    isCorrect: { type: Boolean, default: null },
  },
  { collection: 'oir_attempt_answers', versionKey: false },
);
oirAttemptAnswerSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

export interface PpdtExerciseDoc {
  _id: string;
  slug: string;
  title: string;
  difficulty: string;
  sceneDescription: string;
  observationPrompts: string[];
  isOriginalExercise: boolean;
  isPublished: boolean;
  createdAt: Date;
}

const ppdtExerciseSchema = new Schema<PpdtExerciseDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    difficulty: { type: String, required: true },
    sceneDescription: { type: String, required: true },
    observationPrompts: { type: [String], default: [] },
    isOriginalExercise: { type: Boolean, default: true },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'ppdt_exercises', timestamps: true, versionKey: false },
);

export interface PpdtAttemptDoc {
  _id: string;
  userId: string;
  exerciseId: string;
  status: 'draft' | 'submitted';
  charactersSummary: string;
  mainCharacterAge: string;
  mainCharacterGender: string;
  mainCharacterMood: string;
  situationSummary: string;
  storyText: string;
  selfEvalChecklist: Record<string, boolean>;
  wordCount: number;
  submittedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ppdtAttemptSchema = new Schema<PpdtAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    exerciseId: { type: String, required: true },
    status: { type: String, enum: ['draft', 'submitted'], default: 'draft', required: true },
    charactersSummary: { type: String, default: '' },
    mainCharacterAge: { type: String, default: '' },
    mainCharacterGender: { type: String, default: '' },
    mainCharacterMood: { type: String, default: '' },
    situationSummary: { type: String, default: '' },
    storyText: { type: String, default: '' },
    selfEvalChecklist: { type: Schema.Types.Mixed, default: {} },
    wordCount: { type: Number, default: 0 },
    submittedAt: { type: Date, default: null },
  },
  { collection: 'ppdt_attempts', timestamps: true, versionKey: false },
);
ppdtAttemptSchema.index({ userId: 1, updatedAt: -1 });

export interface SsbModuleProgressDoc {
  _id: string;
  userId: string;
  moduleSlug: string;
  completionPct: number;
  lastAccessedAt: Date;
  updatedAt: Date;
}

const ssbModuleProgressSchema = new Schema<SsbModuleProgressDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    moduleSlug: { type: String, required: true },
    completionPct: { type: Number, default: 0, min: 0, max: 100 },
    lastAccessedAt: { type: Date, default: Date.now },
  },
  { collection: 'ssb_module_progress', timestamps: true, versionKey: false },
);
ssbModuleProgressSchema.index({ userId: 1, moduleSlug: 1 }, { unique: true });
ssbModuleProgressSchema.index({ userId: 1, updatedAt: -1 });

// =============================================================================
// 6. SSB Psychology (TAT, WAT, SRT, SDT)
// =============================================================================
export interface TatExerciseDoc {
  _id: string;
  slug: string;
  title: string;
  difficulty: string;
  sceneDescription: string;
  observationPrompts: string[];
  isOriginalPractice: boolean;
  provenance: string;
  recommendedViewingSeconds: number;
  recommendedWritingSeconds: number;
  displayOrder: number;
  isPublished: boolean;
}

const tatExerciseSchema = new Schema<TatExerciseDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    difficulty: { type: String, required: true },
    sceneDescription: { type: String, required: true },
    observationPrompts: { type: [String], default: [] },
    isOriginalPractice: { type: Boolean, default: true },
    provenance: { type: String, default: '' },
    recommendedViewingSeconds: { type: Number, default: 30 },
    recommendedWritingSeconds: { type: Number, default: 240 },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'ssb_tat_exercises', versionKey: false },
);
tatExerciseSchema.index({ isPublished: 1, displayOrder: 1 });

export interface WatWordDoc {
  _id: string;
  setSlug: string;
  word: string;
  displayOrder: number;
  difficulty: string;
  isOriginalPractice: boolean;
  provenance: string;
  isPublished: boolean;
}

const watWordSchema = new Schema<WatWordDoc>(
  {
    _id: { type: String, default: newId },
    setSlug: { type: String, required: true },
    word: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    difficulty: { type: String, required: true },
    isOriginalPractice: { type: Boolean, default: true },
    provenance: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'ssb_wat_words', versionKey: false },
);
watWordSchema.index({ setSlug: 1, isPublished: 1, displayOrder: 1 });

export interface SrtSituationDoc {
  _id: string;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  situationText: string;
  displayOrder: number;
  isOriginalPractice: boolean;
  provenance: string;
  isPublished: boolean;
}

const srtSituationSchema = new Schema<SrtSituationDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    situationText: { type: String, required: true },
    displayOrder: { type: Number, default: 0 },
    isOriginalPractice: { type: Boolean, default: true },
    provenance: { type: String, default: '' },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'ssb_srt_situations', versionKey: false },
);
srtSituationSchema.index({ isPublished: 1, displayOrder: 1 });

export interface SdtSectionDoc {
  _id: string;
  sectionKey: string;
  title: string;
  prompt: string;
  guidance: string;
  displayOrder: number;
  maxChars: number;
}

const sdtSectionSchema = new Schema<SdtSectionDoc>(
  {
    _id: { type: String, default: newId },
    sectionKey: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    prompt: { type: String, required: true },
    guidance: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    maxChars: { type: Number, default: 2000 },
  },
  { collection: 'ssb_sdt_sections', versionKey: false },
);

export interface PsychologyAttemptDoc {
  _id: string;
  userId: string;
  testType: 'tat' | 'wat' | 'srt' | 'sdt';
  status: 'draft' | 'in_progress' | 'submitted' | 'expired';
  title: string;
  config: Record<string, unknown>;
  itemKeys: string[];
  totalItems: number;
  answeredItems: number;
  unansweredItems: number;
  totalWordCount: number;
  reflectionNotes: string;
  reflectionChecklist: Record<string, boolean>;
  startedAt: Date;
  expiresAt: Date;
  submittedAt: Date | null;
  updatedAt: Date;
}

const psychologyAttemptSchema = new Schema<PsychologyAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    testType: { type: String, enum: ['tat', 'wat', 'srt', 'sdt'], required: true },
    status: { type: String, enum: ['draft', 'in_progress', 'submitted', 'expired'], default: 'in_progress', required: true },
    title: { type: String, required: true },
    config: { type: Schema.Types.Mixed, default: {} },
    itemKeys: { type: [String], default: [] },
    totalItems: { type: Number, default: 0 },
    answeredItems: { type: Number, default: 0 },
    unansweredItems: { type: Number, default: 0 },
    totalWordCount: { type: Number, default: 0 },
    reflectionNotes: { type: String, default: '' },
    reflectionChecklist: { type: Schema.Types.Mixed, default: {} },
    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    submittedAt: { type: Date, default: null },
  },
  { collection: 'ssb_psychology_attempts', timestamps: true, versionKey: false },
);
psychologyAttemptSchema.index({ userId: 1, testType: 1, startedAt: -1 });
psychologyAttemptSchema.index({ userId: 1, status: 1, updatedAt: -1 });
psychologyAttemptSchema.index(
  { userId: 1, testType: 1 },
  { unique: true, partialFilterExpression: { status: 'in_progress' } },
);

export interface PsychologyResponseDoc {
  _id: string;
  attemptId: string;
  itemKey: string;
  itemOrder: number;
  responseText: string;
  structuredPayload: Record<string, unknown>;
  wordCount: number;
  isSkipped: boolean;
  savedAt: Date;
}

const psychologyResponseSchema = new Schema<PsychologyResponseDoc>(
  {
    _id: { type: String, default: newId },
    attemptId: { type: String, required: true },
    itemKey: { type: String, required: true },
    itemOrder: { type: Number, default: 0 },
    responseText: { type: String, default: '' },
    structuredPayload: { type: Schema.Types.Mixed, default: {} },
    wordCount: { type: Number, default: 0 },
    isSkipped: { type: Boolean, default: false },
    savedAt: { type: Date, default: Date.now },
  },
  { collection: 'ssb_psychology_responses', versionKey: false },
);
psychologyResponseSchema.index({ attemptId: 1, itemKey: 1 }, { unique: true });
psychologyResponseSchema.index({ attemptId: 1, itemOrder: 1 });

// =============================================================================
// 7. SSB GTO Tasks & Obstacle Logs
// =============================================================================
export interface GtoContentDoc {
  _id: string;
  moduleSlug: string;
  slug: string;
  title: string;
  category: string;
  difficulty: string;
  summary: string;
  details: Record<string, unknown>;
  requiresVerification: boolean;
  isOriginalPractice: boolean;
  provenance: string;
  displayOrder: number;
  isPublished: boolean;
}

const gtoContentSchema = new Schema<GtoContentDoc>(
  {
    _id: { type: String, default: newId },
    moduleSlug: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    summary: { type: String, default: '' },
    details: { type: Schema.Types.Mixed, default: {} },
    requiresVerification: { type: Boolean, default: false },
    isOriginalPractice: { type: Boolean, default: true },
    provenance: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'ssb_gto_content', versionKey: false },
);
gtoContentSchema.index({ moduleSlug: 1, isPublished: 1, displayOrder: 1 });
gtoContentSchema.index({ moduleSlug: 1, category: 1 });

export interface GtoAttemptDoc {
  _id: string;
  userId: string;
  moduleSlug: string;
  contentId: string | null;
  status: 'draft' | 'in_progress' | 'submitted';
  title: string;
  payload: Record<string, unknown>;
  reflectionNotes: string;
  selfEval: Record<string, boolean>;
  wordCount: number;
  startedAt: Date;
  updatedAt: Date;
  submittedAt: Date | null;
}

const gtoAttemptSchema = new Schema<GtoAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    moduleSlug: { type: String, required: true },
    contentId: { type: String, default: null },
    status: { type: String, enum: ['draft', 'in_progress', 'submitted'], default: 'in_progress', required: true },
    title: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, default: {} },
    reflectionNotes: { type: String, default: '' },
    selfEval: { type: Schema.Types.Mixed, default: {} },
    wordCount: { type: Number, default: 0 },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date, default: null },
  },
  { collection: 'ssb_gto_attempts', timestamps: true, versionKey: false },
);
gtoAttemptSchema.index({ userId: 1, moduleSlug: 1, updatedAt: -1 });
gtoAttemptSchema.index({ userId: 1, status: 1, updatedAt: -1 });
gtoAttemptSchema.index(
  { userId: 1, moduleSlug: 1 },
  { unique: true, partialFilterExpression: { status: 'in_progress' } },
);

export interface GtoObstacleLogDoc {
  _id: string;
  userId: string;
  obstacleId: string;
  attemptDate: string; // YYYY-MM-DD
  difficulty: string;
  completionStatus: string;
  performanceNotes: string;
  improvementTarget: string;
  createdAt: Date;
}

const gtoObstacleLogSchema = new Schema<GtoObstacleLogDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    obstacleId: { type: String, required: true },
    attemptDate: { type: String, required: true },
    difficulty: { type: String, required: true },
    completionStatus: { type: String, required: true },
    performanceNotes: { type: String, default: '' },
    improvementTarget: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'ssb_gto_obstacle_logs', versionKey: false },
);
gtoObstacleLogSchema.index({ userId: 1, attemptDate: -1, createdAt: -1 });

// =============================================================================
// 8. SSB Personal Interview, PIQ, Revisions & Conference
// =============================================================================
export interface PiqProfileDoc {
  _id: string;
  userId: string;
  status: 'draft' | 'finalized';
  sections: Record<string, string>;
  completionPct: number;
  revisionCount: number;
  finalizedAt: Date | null;
  updatedAt: Date;
}

const piqProfileSchema = new Schema<PiqProfileDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, unique: true },
    status: { type: String, enum: ['draft', 'finalized'], default: 'draft', required: true },
    sections: { type: Schema.Types.Mixed, default: {} },
    completionPct: { type: Number, default: 0, min: 0, max: 100 },
    revisionCount: { type: Number, default: 0, min: 0 },
    finalizedAt: { type: Date, default: null },
  },
  { collection: 'ssb_piq_profiles', timestamps: true, versionKey: false },
);

export interface PiqRevisionDoc {
  _id: string;
  piqProfileId: string;
  userId: string;
  revisionNumber: number;
  completionPct: number;
  note: string;
  sections: Record<string, string>;
  createdAt: Date;
}

const piqRevisionSchema = new Schema<PiqRevisionDoc>(
  {
    _id: { type: String, default: newId },
    piqProfileId: { type: String, required: true },
    userId: { type: String, required: true },
    revisionNumber: { type: Number, required: true },
    completionPct: { type: Number, required: true },
    note: { type: String, default: '' },
    sections: { type: Schema.Types.Mixed, default: {} },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'ssb_piq_revisions', versionKey: false },
);
piqRevisionSchema.index({ piqProfileId: 1, revisionNumber: 1 }, { unique: true });
piqRevisionSchema.index({ userId: 1, createdAt: -1 });

export interface InterviewQuestionDoc {
  _id: string;
  category: string;
  subCategory: string;
  setSlug: string | null;
  difficulty: string;
  questionText: string;
  guidanceNote: string;
  requiresVerification: boolean;
  verificationNote: string | null;
  isOriginalPractice: boolean;
  provenance: string;
  displayOrder: number;
  isPublished: boolean;
}

const interviewQuestionSchema = new Schema<InterviewQuestionDoc>(
  {
    _id: { type: String, default: newId },
    category: { type: String, required: true },
    subCategory: { type: String, default: '' },
    setSlug: { type: String, default: null },
    difficulty: { type: String, required: true },
    questionText: { type: String, required: true },
    guidanceNote: { type: String, default: '' },
    requiresVerification: { type: Boolean, default: false },
    verificationNote: { type: String, default: null },
    isOriginalPractice: { type: Boolean, default: true },
    provenance: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'ssb_interview_questions', versionKey: false },
);
interviewQuestionSchema.index({ category: 1, isPublished: 1, displayOrder: 1 });
interviewQuestionSchema.index({ setSlug: 1, isPublished: 1, displayOrder: 1 });

export interface InterviewAttemptDoc {
  _id: string;
  userId: string;
  attemptType: 'practice' | 'rapid_fire' | 'mock';
  category: string | null;
  setSlug: string | null;
  status: 'in_progress' | 'submitted' | 'expired';
  title: string;
  questionIds: string[];
  totalQuestions: number;
  answeredCount: number;
  skippedCount: number;
  totalWordCount: number;
  improvementNotes: string;
  selfEval: Record<string, boolean>;
  startedAt: Date;
  expiresAt: Date | null;
  submittedAt: Date | null;
  updatedAt: Date;
}

const interviewAttemptSchema = new Schema<InterviewAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    attemptType: { type: String, enum: ['practice', 'rapid_fire', 'mock'], required: true },
    category: { type: String, default: null },
    setSlug: { type: String, default: null },
    status: { type: String, enum: ['in_progress', 'submitted', 'expired'], default: 'in_progress', required: true },
    title: { type: String, required: true },
    questionIds: { type: [String], default: [] },
    totalQuestions: { type: Number, default: 0 },
    answeredCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 },
    totalWordCount: { type: Number, default: 0 },
    improvementNotes: { type: String, default: '' },
    selfEval: { type: Schema.Types.Mixed, default: {} },
    startedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
  },
  { collection: 'ssb_interview_attempts', timestamps: true, versionKey: false },
);
interviewAttemptSchema.index({ userId: 1, updatedAt: -1 });
interviewAttemptSchema.index(
  { userId: 1, attemptType: 1 },
  { unique: true, partialFilterExpression: { status: 'in_progress' } },
);

export interface InterviewResponseDoc {
  _id: string;
  attemptId: string;
  questionId: string;
  responseText: string;
  reasoningText: string;
  speakingNotes: string;
  isSkipped: boolean;
  wordCount: number;
  savedAt: Date;
}

const interviewResponseSchema = new Schema<InterviewResponseDoc>(
  {
    _id: { type: String, default: newId },
    attemptId: { type: String, required: true },
    questionId: { type: String, required: true },
    responseText: { type: String, default: '' },
    reasoningText: { type: String, default: '' },
    speakingNotes: { type: String, default: '' },
    isSkipped: { type: Boolean, default: false },
    wordCount: { type: Number, default: 0 },
    savedAt: { type: Date, default: Date.now },
  },
  { collection: 'ssb_interview_responses', versionKey: false },
);
interviewResponseSchema.index({ attemptId: 1, questionId: 1 }, { unique: true });

export interface ConferenceProgressDoc {
  _id: string;
  userId: string;
  checklist: Record<string, boolean>;
  reflectionNotes: string;
  postConferenceNotes: string;
  completionPct: number;
  updatedAt: Date;
}

const conferenceProgressSchema = new Schema<ConferenceProgressDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, unique: true },
    checklist: { type: Schema.Types.Mixed, default: {} },
    reflectionNotes: { type: String, default: '' },
    postConferenceNotes: { type: String, default: '' },
    completionPct: { type: Number, default: 0, min: 0, max: 100 },
  },
  { collection: 'ssb_conference_progress', timestamps: true, versionKey: false },
);

// =============================================================================
// 9. Platform Modules (Fitness, Planner, Revision, Notifications, CMS, Audit)
// =============================================================================
export interface FitnessExerciseDoc {
  _id: string;
  slug: string;
  name: string;
  category: string;
  difficulty: string;
  description: string;
  instructions: string;
  safetyPrecautions: string;
  beginnerModification: string;
  progressionGuidance: string;
  commonMistakes: string;
  displayOrder: number;
}

const fitnessExerciseSchema = new Schema<FitnessExerciseDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    description: { type: String, default: '' },
    instructions: { type: String, default: '' },
    safetyPrecautions: { type: String, default: '' },
    beginnerModification: { type: String, default: '' },
    progressionGuidance: { type: String, default: '' },
    commonMistakes: { type: String, default: '' },
    displayOrder: { type: Number, default: 0 },
  },
  { collection: 'fitness_exercises', versionKey: false },
);
fitnessExerciseSchema.index({ category: 1, difficulty: 1, displayOrder: 1 });

export interface RunLogDoc {
  _id: string;
  userId: string;
  runDate: string; // YYYY-MM-DD
  distanceKm: number;
  durationSeconds: number;
  avgPaceMinPerKm: number;
  perceivedEffort: number;
  completionStatus: string;
  notes: string;
  createdAt: Date;
}

const runLogSchema = new Schema<RunLogDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    runDate: { type: String, required: true },
    distanceKm: { type: Number, required: true, min: 0 },
    durationSeconds: { type: Number, required: true, min: 1 },
    avgPaceMinPerKm: { type: Number, required: true },
    perceivedEffort: { type: Number, required: true, min: 1, max: 10 },
    completionStatus: { type: String, required: true },
    notes: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'fitness_run_logs', versionKey: false },
);
runLogSchema.index({ userId: 1, runDate: -1, createdAt: -1 });

export interface WorkoutPlanDoc {
  _id: string;
  userId: string;
  title: string;
  scheduledDate: string; // YYYY-MM-DD
  targetArea: string;
  targetDetails: string;
  status: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const workoutPlanSchema = new Schema<WorkoutPlanDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    title: { type: String, required: true },
    scheduledDate: { type: String, required: true },
    targetArea: { type: String, required: true },
    targetDetails: { type: String, default: '' },
    status: { type: String, default: 'planned', required: true },
    notes: { type: String, default: '' },
  },
  { collection: 'fitness_workout_plans', timestamps: true, versionKey: false },
);
workoutPlanSchema.index({ userId: 1, scheduledDate: -1 });

export interface StudyTaskDoc {
  _id: string;
  userId: string;
  title: string;
  subject: string;
  topic: string;
  scheduledDate: string; // YYYY-MM-DD
  deadline: string | null;
  startTime: string | null;
  endTime: string | null;
  estimatedDurationMinutes: number | null;
  timezone: string | null;
  startAt: Date | null;
  endAt: Date | null;
  routineId: string | null;
  occurrenceKey: string | null;
  isException: boolean;
  priority: string;
  status: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const studyTaskSchema = new Schema<StudyTaskDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    topic: { type: String, default: '' },
    scheduledDate: { type: String, required: true },
    deadline: { type: String, default: null },
    startTime: { type: String, default: null },
    endTime: { type: String, default: null },
    estimatedDurationMinutes: { type: Number, default: null, min: 5, max: 1440 },
    timezone: { type: String, default: null, maxlength: 80 },
    startAt: { type: Date, default: null },
    endAt: { type: Date, default: null },
    routineId: { type: String, default: null },
    occurrenceKey: { type: String, default: null },
    isException: { type: Boolean, default: false },
    priority: { type: String, required: true },
    status: { type: String, default: 'pending', required: true },
    notes: { type: String, default: '' },
  },
  { collection: 'study_tasks', timestamps: true, versionKey: false },
);
studyTaskSchema.index({ userId: 1, scheduledDate: 1, status: 1 });
studyTaskSchema.index({ userId: 1, routineId: 1, occurrenceKey: 1 }, { unique: true, partialFilterExpression: { routineId: { $type: "string" }, occurrenceKey: { $type: "string" } } });

export interface PlannerRoutineDoc {
  _id: string;
  userId: string;
  title: string;
  mode: string;
  subject: string;
  topic: string;
  notes: string;
  priority: string;
  startTime: string | null;
  endTime: string | null;
  estimatedDurationMinutes: number | null;
  timezone: string;
  repeatType: string;
  repeatInterval: number;
  daysOfWeek: number[];
  startDate: string;
  endDate: string | null;
  isActive: boolean;
  status: 'active' | 'paused' | 'archived';
  createdAt: Date;
  updatedAt: Date;
}

const plannerRoutineSchema = new Schema<PlannerRoutineDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    title: { type: String, required: true },
    mode: { type: String, required: true },
    subject: { type: String, required: true },
    topic: { type: String, default: '' },
    notes: { type: String, default: '' },
    priority: { type: String, default: 'medium', required: true },
    startTime: { type: String, default: null },
    endTime: { type: String, default: null },
    estimatedDurationMinutes: { type: Number, default: null, min: 5, max: 1440 },
    timezone: { type: String, required: true },
    repeatType: { type: String, default: 'weekly', required: true },
    repeatInterval: { type: Number, default: 1, min: 1, max: 52 },
    daysOfWeek: { type: [Number], default: [] },
    startDate: { type: String, required: true },
    endDate: { type: String, default: null },
    isActive: { type: Boolean, default: true },
    status: { type: String, enum: ['active', 'paused', 'archived'], default: 'active', required: true },
  },
  { collection: 'planner_routines', timestamps: true, versionKey: false },
);

plannerRoutineSchema.index({ userId: 1, isActive: 1, startDate: 1 });
plannerRoutineSchema.index({ userId: 1, status: 1, startDate: 1 });

export interface PlannerRoutineExceptionDoc {
  _id: string;
  userId: string;
  routineId: string;
  occurrenceKey: string;
  occurrenceDate: string; // YYYY-MM-DD
  exceptionType: 'cancelled' | 'overridden';
  taskId: string | null;
  reason: string;
  overrideData: Record<string, unknown> | null;
  createdAt: Date;
  updatedAt: Date;
}

const plannerRoutineExceptionSchema = new Schema<PlannerRoutineExceptionDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    routineId: { type: String, required: true },
    occurrenceKey: { type: String, required: true },
    occurrenceDate: { type: String, required: true },
    exceptionType: { type: String, enum: ['cancelled', 'overridden'], required: true },
    taskId: { type: String, default: null },
    reason: { type: String, default: '', maxlength: 240 },
    overrideData: { type: Schema.Types.Mixed, default: null },
  },
  { collection: 'planner_routine_exceptions', timestamps: true, versionKey: false },
);
plannerRoutineExceptionSchema.index({ userId: 1, routineId: 1, occurrenceKey: 1 }, { unique: true });
plannerRoutineExceptionSchema.index({ userId: 1, routineId: 1, occurrenceDate: 1 });
export interface RevisionItemDoc {
  _id: string;
  userId: string;
  topicTitle: string;
  subject: string;
  sourceModule: string;
  nextReviewDate: string; // YYYY-MM-DD
  intervalDays: number;
  confidence: string;
  status: string;
  reviewCount: number;
  isBookmarked: boolean;
  notes: string;
  updatedAt: Date;
}

const revisionItemSchema = new Schema<RevisionItemDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    topicTitle: { type: String, required: true },
    subject: { type: String, required: true },
    sourceModule: { type: String, default: '' },
    nextReviewDate: { type: String, required: true },
    intervalDays: { type: Number, default: 1, min: 1 },
    confidence: { type: String, required: true },
    status: { type: String, default: 'due', required: true },
    reviewCount: { type: Number, default: 0, min: 0 },
    isBookmarked: { type: Boolean, default: false },
    notes: { type: String, default: '' },
  },
  { collection: 'revision_items', timestamps: true, versionKey: false },
);
revisionItemSchema.index({ userId: 1, nextReviewDate: 1, status: 1 });

export interface NotificationDoc {
  _id: string;
  userId: string;
  title: string;
  message: string;
  notificationType: string;
  isRead: boolean;
  isDismissed: boolean;
  linkPath: string | null;
  createdAt: Date;
}

const notificationSchema = new Schema<NotificationDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    notificationType: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    isDismissed: { type: Boolean, default: false },
    linkPath: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'user_notifications', versionKey: false },
);
notificationSchema.index({ userId: 1, isDismissed: 1, createdAt: -1 });

export interface PlatformResourceDoc {
  _id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  resourceType: string;
  source: string;
  url: string | null;
  classification: string;
  verificationDate: string | null;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const platformResourceSchema = new Schema<PlatformResourceDoc>(
  {
    _id: { type: String, default: newId },
    slug: { type: String, required: true, unique: true, maxlength: 96 },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    category: { type: String, required: true },
    resourceType: { type: String, required: true },
    source: { type: String, default: '' },
    url: { type: String, default: null },
    classification: { type: String, required: true },
    verificationDate: { type: String, default: null },
    isPublished: { type: Boolean, default: true },
  },
  { collection: 'platform_resources', timestamps: true, versionKey: false },
);
platformResourceSchema.index({ isPublished: 1, category: 1, classification: 1 });

export interface AdminContentAuditDoc {
  _id: string;
  actorUserId: string;
  entityType: string;
  entityId: string;
  action: string;
  note: string;
  createdAt: Date;
}

const adminContentAuditSchema = new Schema<AdminContentAuditDoc>(
  {
    _id: { type: String, default: newId },
    actorUserId: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    action: { type: String, required: true },
    note: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'admin_content_audit', versionKey: false },
);
adminContentAuditSchema.index({ createdAt: -1 });

// =============================================================================
// 10. AI Personal Mentor Conversations (Strictly User-Scoped)
// =============================================================================
export interface AiConversationDoc {
  _id: string;
  userId: string;
  subject: 'general' | 'mathematics' | 'english' | 'gk' | 'current_affairs' | 'defence' | 'ssb' | 'interview';
  title: string;
  provider: string;
  messageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const aiConversationSchema = new Schema<AiConversationDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true },
    subject: {
      type: String,
      enum: ['general', 'mathematics', 'english', 'gk', 'current_affairs', 'defence', 'ssb', 'interview'],
      default: 'general',
      required: true,
    },
    title: { type: String, required: true, maxlength: 140 },
    provider: { type: String, required: true, maxlength: 64 },
    messageCount: { type: Number, default: 0, min: 0 },
  },
  { collection: 'ai_conversations', timestamps: true, versionKey: false },
);
aiConversationSchema.index({ userId: 1, updatedAt: -1 });

export interface AiMessageDoc {
  _id: string;
  conversationId: string;
  userId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

const aiMessageSchema = new Schema<AiMessageDoc>(
  {
    _id: { type: String, default: newId },
    conversationId: { type: String, required: true },
    userId: { type: String, required: true },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true, maxlength: 16000 },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'ai_messages', versionKey: false },
);
aiMessageSchema.index({ conversationId: 1, createdAt: 1 });
aiMessageSchema.index({ userId: 1, createdAt: -1 });

// =============================================================================
// Export compiled models (safe against hot-reload re-registration)
// =============================================================================
function getOrCreateModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema);
}

export const UserModel = getOrCreateModel<UserDoc>('User', userSchema);
export const UserProfileModel = getOrCreateModel<UserProfileDoc>('UserProfile', userProfileSchema);
export const SessionModel = getOrCreateModel<SessionDoc>('Session', sessionSchema);
export const SubjectModel = getOrCreateModel<SubjectDoc>('Subject', subjectSchema);
export const TopicModel = getOrCreateModel<TopicDoc>('Topic', topicSchema);
export const QuestionModel = getOrCreateModel<QuestionDoc>('Question', questionSchema);
export const QuestionAnswerModel = getOrCreateModel<QuestionAnswerDoc>('QuestionAnswer', questionAnswerSchema);
export const QuestionAttemptModel = getOrCreateModel<QuestionAttemptDoc>('QuestionAttempt', questionAttemptSchema);
export const BookmarkModel = getOrCreateModel<BookmarkDoc>('Bookmark', bookmarkSchema);
export const TestModel = getOrCreateModel<TestDoc>('Test', testSchema);
export const TestAttemptModel = getOrCreateModel<TestAttemptDoc>('TestAttempt', testAttemptSchema);
export const TestAttemptAnswerModel = getOrCreateModel<TestAttemptAnswerDoc>('TestAttemptAnswer', testAttemptAnswerSchema);
export const TestResultModel = getOrCreateModel<TestResultDoc>('TestResult', testResultSchema);
export const StudySessionModel = getOrCreateModel<StudySessionDoc>('StudySession', studySessionSchema);
export const RevisionScheduleModel = getOrCreateModel<RevisionScheduleDoc>('RevisionSchedule', revisionScheduleSchema);
export const UserProgressModel = getOrCreateModel<UserProgressDoc>('UserProgress', userProgressSchema);
export const SsbPracticeRecordModel = getOrCreateModel<SsbPracticeRecordDoc>('SsbPracticeRecord', ssbPracticeRecordSchema);
export const OlqAssessmentModel = getOrCreateModel<OlqAssessmentDoc>('OlqAssessment', olqAssessmentSchema);
export const OirTopicModel = getOrCreateModel<OirTopicDoc>('OirTopic', oirTopicSchema);
export const OirQuestionModel = getOrCreateModel<OirQuestionDoc>('OirQuestion', oirQuestionSchema);
export const OirAttemptModel = getOrCreateModel<OirAttemptDoc>('OirAttempt', oirAttemptSchema);
export const OirAttemptAnswerModel = getOrCreateModel<OirAttemptAnswerDoc>('OirAttemptAnswer', oirAttemptAnswerSchema);
export const PpdtExerciseModel = getOrCreateModel<PpdtExerciseDoc>('PpdtExercise', ppdtExerciseSchema);
export const PpdtAttemptModel = getOrCreateModel<PpdtAttemptDoc>('PpdtAttempt', ppdtAttemptSchema);
export const SsbModuleProgressModel = getOrCreateModel<SsbModuleProgressDoc>('SsbModuleProgress', ssbModuleProgressSchema);
export const TatExerciseModel = getOrCreateModel<TatExerciseDoc>('TatExercise', tatExerciseSchema);
export const WatWordModel = getOrCreateModel<WatWordDoc>('WatWord', watWordSchema);
export const SrtSituationModel = getOrCreateModel<SrtSituationDoc>('SrtSituation', srtSituationSchema);
export const SdtSectionModel = getOrCreateModel<SdtSectionDoc>('SdtSection', sdtSectionSchema);
export const PsychologyAttemptModel = getOrCreateModel<PsychologyAttemptDoc>('PsychologyAttempt', psychologyAttemptSchema);
export const PsychologyResponseModel = getOrCreateModel<PsychologyResponseDoc>('PsychologyResponse', psychologyResponseSchema);
export const GtoContentModel = getOrCreateModel<GtoContentDoc>('GtoContent', gtoContentSchema);
export const GtoAttemptModel = getOrCreateModel<GtoAttemptDoc>('GtoAttempt', gtoAttemptSchema);
export const GtoObstacleLogModel = getOrCreateModel<GtoObstacleLogDoc>('GtoObstacleLog', gtoObstacleLogSchema);
export const PiqProfileModel = getOrCreateModel<PiqProfileDoc>('PiqProfile', piqProfileSchema);
export const PiqRevisionModel = getOrCreateModel<PiqRevisionDoc>('PiqRevision', piqRevisionSchema);
export const InterviewQuestionModel = getOrCreateModel<InterviewQuestionDoc>('InterviewQuestion', interviewQuestionSchema);
export const InterviewAttemptModel = getOrCreateModel<InterviewAttemptDoc>('InterviewAttempt', interviewAttemptSchema);
export const InterviewResponseModel = getOrCreateModel<InterviewResponseDoc>('InterviewResponse', interviewResponseSchema);
export const ConferenceProgressModel = getOrCreateModel<ConferenceProgressDoc>('ConferenceProgress', conferenceProgressSchema);
export const FitnessExerciseModel = getOrCreateModel<FitnessExerciseDoc>('FitnessExercise', fitnessExerciseSchema);
export const RunLogModel = getOrCreateModel<RunLogDoc>('RunLog', runLogSchema);
export const WorkoutPlanModel = getOrCreateModel<WorkoutPlanDoc>('WorkoutPlan', workoutPlanSchema);
export const StudyTaskModel = getOrCreateModel<StudyTaskDoc>('StudyTask', studyTaskSchema);
export const PlannerRoutineModel = getOrCreateModel<PlannerRoutineDoc>('PlannerRoutine', plannerRoutineSchema);
export const PlannerRoutineExceptionModel = getOrCreateModel<PlannerRoutineExceptionDoc>(
  'PlannerRoutineException',
  plannerRoutineExceptionSchema,
);
export const RevisionItemModel = getOrCreateModel<RevisionItemDoc>('RevisionItem', revisionItemSchema);
export const NotificationModel = getOrCreateModel<NotificationDoc>('Notification', notificationSchema);
export const PlatformResourceModel = getOrCreateModel<PlatformResourceDoc>('PlatformResource', platformResourceSchema);
export const AdminContentAuditModel = getOrCreateModel<AdminContentAuditDoc>('AdminContentAudit', adminContentAuditSchema);
export const AiConversationModel = getOrCreateModel<AiConversationDoc>('AiConversation', aiConversationSchema);
export const AiMessageModel = getOrCreateModel<AiMessageDoc>('AiMessage', aiMessageSchema);

// =============================================================================
// Current Affairs Entries, Bookmarks & Notes
// =============================================================================
export interface CurrentAffairsEntryDoc {
  _id: string;
  title: string;
  eventDate: string;
  publicationDate: string;
  monthKey: string;
  category: string;
  summary: string;
  examRelevance: string;
  keyFacts: string[];
  sourceName: string;
  sourceUrl: string;
  verificationStatus: 'verified' | 'needs_review' | 'developing' | 'archived';
  lastVerifiedAt: Date | null;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const currentAffairsEntrySchema = new Schema<CurrentAffairsEntryDoc>(
  {
    _id: { type: String, default: newId },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    eventDate: { type: String, required: true, index: true },
    publicationDate: { type: String, required: true },
    monthKey: { type: String, required: true, index: true },
    category: { type: String, required: true, index: true },
    summary: { type: String, required: true, maxlength: 3000 },
    examRelevance: { type: String, required: true, maxlength: 1500 },
    keyFacts: { type: [String], default: [] },
    sourceName: { type: String, required: true, maxlength: 200 },
    sourceUrl: { type: String, required: true, maxlength: 1000 },
    verificationStatus: {
      type: String,
      enum: ['verified', 'needs_review', 'developing', 'archived'],
      default: 'needs_review',
      required: true,
    },
    lastVerifiedAt: { type: Date, default: null },
    isPublished: { type: Boolean, default: false, required: true, index: true },
  },
  { collection: 'current_affairs_entries', timestamps: true, versionKey: false },
);
currentAffairsEntrySchema.index({ isPublished: 1, monthKey: -1, eventDate: -1 });
currentAffairsEntrySchema.index({ isPublished: 1, category: 1, eventDate: -1 });
currentAffairsEntrySchema.index({ title: 'text', summary: 'text' });

export interface CurrentAffairsBookmarkDoc {
  _id: string;
  userId: string;
  entryId: string;
  createdAt: Date;
}

const currentAffairsBookmarkSchema = new Schema<CurrentAffairsBookmarkDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    entryId: { type: String, required: true, index: true },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'current_affairs_bookmarks', versionKey: false },
);
currentAffairsBookmarkSchema.index({ userId: 1, entryId: 1 }, { unique: true });

export interface CurrentAffairsNoteDoc {
  _id: string;
  userId: string;
  entryId: string;
  noteText: string;
  updatedAt: Date;
}

const currentAffairsNoteSchema = new Schema<CurrentAffairsNoteDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    entryId: { type: String, required: true, index: true },
    noteText: { type: String, required: true, maxlength: 4000 },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'current_affairs_notes', versionKey: false },
);
currentAffairsNoteSchema.index({ userId: 1, entryId: 1 }, { unique: true });

export const CurrentAffairsEntryModel = getOrCreateModel<CurrentAffairsEntryDoc>(
  'CurrentAffairsEntry',
  currentAffairsEntrySchema,
);
export const CurrentAffairsBookmarkModel = getOrCreateModel<CurrentAffairsBookmarkDoc>(
  'CurrentAffairsBookmark',
  currentAffairsBookmarkSchema,
);
export const CurrentAffairsNoteModel = getOrCreateModel<CurrentAffairsNoteDoc>(
  'CurrentAffairsNote',
  currentAffairsNoteSchema,
);

// =============================================================================
// 11. Defence Academy Student Persistence
// =============================================================================
export interface DefenceChapterProgressDoc {
  _id: string;
  userId: string;
  chapterSlug: string;
  isRevised: boolean;
  isBookmarked: boolean;
  noteText: string | null;
  bestAccuracyPct: number | null;
  lastAccuracyPct: number | null;
  attemptCount: number;
  updatedAt: Date;
}

const defenceChapterProgressSchema = new Schema<DefenceChapterProgressDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    chapterSlug: { type: String, required: true, index: true },
    isRevised: { type: Boolean, default: false },
    isBookmarked: { type: Boolean, default: false },
    noteText: { type: String, default: null, maxlength: 4000 },
    bestAccuracyPct: { type: Number, default: null, min: 0, max: 100 },
    lastAccuracyPct: { type: Number, default: null, min: 0, max: 100 },
    attemptCount: { type: Number, default: 0, min: 0 },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'defence_chapter_progress', versionKey: false },
);
defenceChapterProgressSchema.index({ userId: 1, chapterSlug: 1 }, { unique: true });

export interface DefenceAttemptDoc {
  _id: string;
  userId: string;
  chapterSlug: string;
  totalQuestions: number;
  attemptedCount: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rawScore: number;
  maxScore: number;
  accuracyPct: number;
  answers: Array<{
    questionId: string;
    selectedOption: 'A' | 'B' | 'C' | 'D' | null;
    isCorrect: boolean | null;
  }>;
  submittedAt: Date;
}

const defenceAttemptSchema = new Schema<DefenceAttemptDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    chapterSlug: { type: String, required: true, index: true },
    totalQuestions: { type: Number, required: true },
    attemptedCount: { type: Number, required: true },
    correctCount: { type: Number, required: true },
    incorrectCount: { type: Number, required: true },
    unattemptedCount: { type: Number, required: true },
    rawScore: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    accuracyPct: { type: Number, required: true, min: 0, max: 100 },
    answers: {
      type: [
        new Schema(
          {
            questionId: { type: String, required: true },
            selectedOption: { type: String, enum: ['A', 'B', 'C', 'D', null], default: null },
            isCorrect: { type: Boolean, default: null },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    submittedAt: { type: Date, default: Date.now, index: true },
  },
  { collection: 'defence_attempts', versionKey: false },
);
defenceAttemptSchema.index({ userId: 1, chapterSlug: 1, submittedAt: -1 });

export const DefenceChapterProgressModel = getOrCreateModel<DefenceChapterProgressDoc>(
  'DefenceChapterProgress',
  defenceChapterProgressSchema,
);
export const DefenceAttemptModel = getOrCreateModel<DefenceAttemptDoc>(
  'DefenceAttempt',
  defenceAttemptSchema,
);

// =============================================================================
// 12. Subject Study Progress (Mathematics, English, GK) & Vocab Lab
// =============================================================================
export interface StudyChapterProgressDoc {
  _id: string;
  userId: string;
  subject: 'mathematics' | 'english' | 'gk';
  chapterSlug: string;
  isRevised: boolean;
  isBookmarked: boolean;
  noteText: string | null;
  lastAccuracyPct: number | null;
  bestAccuracyPct: number | null;
  attemptCount: number;
  updatedAt: Date;
}

const studyChapterProgressSchema = new Schema<StudyChapterProgressDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    subject: { type: String, enum: ['mathematics', 'english', 'gk'], required: true, index: true },
    chapterSlug: { type: String, required: true, maxlength: 120 },
    isRevised: { type: Boolean, default: false },
    isBookmarked: { type: Boolean, default: false },
    noteText: { type: String, default: null, maxlength: 4000 },
    lastAccuracyPct: { type: Number, default: null, min: 0, max: 100 },
    bestAccuracyPct: { type: Number, default: null, min: 0, max: 100 },
    attemptCount: { type: Number, default: 0, min: 0 },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'study_chapter_progress', versionKey: false },
);
studyChapterProgressSchema.index({ userId: 1, subject: 1, chapterSlug: 1 }, { unique: true });

export interface StudyWeakBranchDoc {
  _id: string;
  userId: string;
  subject: 'mathematics' | 'english' | 'gk';
  branchId: string;
  updatedAt: Date;
}

const studyWeakBranchSchema = new Schema<StudyWeakBranchDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    subject: { type: String, enum: ['mathematics', 'english', 'gk'], required: true },
    branchId: { type: String, required: true, maxlength: 80 },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'study_weak_branches', versionKey: false },
);
studyWeakBranchSchema.index({ userId: 1, subject: 1, branchId: 1 }, { unique: true });

export interface StudyVocabItemDoc {
  _id: string;
  userId: string;
  entryId: string;
  word: string;
  partOfSpeech: string;
  meaning: string;
  hindiMeaning: string | null;
  synonyms: string;
  antonyms: string;
  exampleSentence: string;
  difficulty: 'basic' | 'intermediate' | 'cds_level';
  status: 'new' | 'learning' | 'review_soon' | 'mastered';
  nextReviewDate: string | null;
  isCustom: boolean;
  updatedAt: Date;
}

const studyVocabItemSchema = new Schema<StudyVocabItemDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    entryId: { type: String, required: true, maxlength: 120 },
    word: { type: String, required: true, maxlength: 120 },
    partOfSpeech: { type: String, default: 'Noun', maxlength: 60 },
    meaning: { type: String, required: true, maxlength: 500 },
    hindiMeaning: { type: String, default: null, maxlength: 200 },
    synonyms: { type: String, default: '—', maxlength: 300 },
    antonyms: { type: String, default: '—', maxlength: 300 },
    exampleSentence: { type: String, default: '', maxlength: 600 },
    difficulty: { type: String, enum: ['basic', 'intermediate', 'cds_level'], default: 'intermediate' },
    status: { type: String, enum: ['new', 'learning', 'review_soon', 'mastered'], default: 'new' },
    nextReviewDate: { type: String, default: null },
    isCustom: { type: Boolean, default: false },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'study_vocab_items', versionKey: false },
);
studyVocabItemSchema.index({ userId: 1, entryId: 1 }, { unique: true });

export const StudyChapterProgressModel = getOrCreateModel<StudyChapterProgressDoc>(
  'StudyChapterProgress',
  studyChapterProgressSchema,
);
export const StudyWeakBranchModel = getOrCreateModel<StudyWeakBranchDoc>(
  'StudyWeakBranch',
  studyWeakBranchSchema,
);
export const StudyVocabItemModel = getOrCreateModel<StudyVocabItemDoc>(
  'StudyVocabItem',
  studyVocabItemSchema,
);

// =============================================================================
// 13. Current Affairs Personal State, Manual Entries & Quiz Stats
// =============================================================================
export interface CurrentAffairsUserStateDoc {
  _id: string;
  userId: string;
  entryKey: string;
  isBookmarked: boolean;
  revisionStatus: 'new' | 'revised' | 'mastered';
  noteText: string | null;
  scope: 'academy' | 'gk_hub';
  updatedAt: Date;
}

const currentAffairsUserStateSchema = new Schema<CurrentAffairsUserStateDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    entryKey: { type: String, required: true, maxlength: 160 },
    isBookmarked: { type: Boolean, default: false },
    revisionStatus: { type: String, enum: ['new', 'revised', 'mastered'], default: 'new' },
    noteText: { type: String, default: null, maxlength: 4000 },
    scope: { type: String, enum: ['academy', 'gk_hub'], default: 'academy' },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'current_affairs_user_state', versionKey: false },
);
currentAffairsUserStateSchema.index({ userId: 1, entryKey: 1 }, { unique: true });

export interface CurrentAffairsPersonalEntryDoc {
  _id: string;
  userId: string;
  dedupeKey: string;
  clientId: string | null;
  title: string;
  category: string;
  eventDate: string;
  monthKey: string;
  locationOrInstitution: string;
  sourceName: string;
  sourceInstitution: string;
  sourceUrl: string;
  verificationStatus: 'verified' | 'needs_review' | 'developing' | 'archived';
  detailedExplanation: string;
  background: string;
  cdsImportanceReason: string;
  scope: 'academy' | 'gk_hub';
  createdAt: Date;
  updatedAt: Date;
}

const currentAffairsPersonalEntrySchema = new Schema<CurrentAffairsPersonalEntryDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, index: true },
    dedupeKey: { type: String, required: true, maxlength: 320 },
    clientId: { type: String, default: null, maxlength: 160 },
    title: { type: String, required: true, maxlength: 240 },
    category: { type: String, required: true, maxlength: 120 },
    eventDate: { type: String, required: true, maxlength: 16 },
    monthKey: { type: String, required: true, maxlength: 10 },
    locationOrInstitution: { type: String, default: 'India', maxlength: 180 },
    sourceName: { type: String, required: true, maxlength: 180 },
    sourceInstitution: { type: String, default: '', maxlength: 180 },
    sourceUrl: { type: String, required: true, maxlength: 500 },
    verificationStatus: {
      type: String,
      enum: ['verified', 'needs_review', 'developing', 'archived'],
      default: 'verified',
    },
    detailedExplanation: { type: String, required: true, maxlength: 4000 },
    background: { type: String, default: '', maxlength: 2000 },
    cdsImportanceReason: { type: String, default: '', maxlength: 1000 },
    scope: { type: String, enum: ['academy', 'gk_hub'], default: 'academy' },
  },
  { collection: 'current_affairs_personal_entries', timestamps: true, versionKey: false },
);
currentAffairsPersonalEntrySchema.index({ userId: 1, dedupeKey: 1 }, { unique: true });
currentAffairsPersonalEntrySchema.index({ userId: 1, eventDate: -1 });

export interface CurrentAffairsQuizStatsDoc {
  _id: string;
  userId: string;
  attempts: number;
  lastAccuracyPct: number;
  weakCategories: string[];
  updatedAt: Date;
}

const currentAffairsQuizStatsSchema = new Schema<CurrentAffairsQuizStatsDoc>(
  {
    _id: { type: String, default: newId },
    userId: { type: String, required: true, unique: true },
    attempts: { type: Number, default: 0, min: 0 },
    lastAccuracyPct: { type: Number, default: 0, min: 0, max: 100 },
    weakCategories: { type: [String], default: [] },
    updatedAt: { type: Date, default: Date.now },
  },
  { collection: 'current_affairs_quiz_stats', versionKey: false },
);

export const CurrentAffairsUserStateModel = getOrCreateModel<CurrentAffairsUserStateDoc>(
  'CurrentAffairsUserState',
  currentAffairsUserStateSchema,
);
export const CurrentAffairsPersonalEntryModel = getOrCreateModel<CurrentAffairsPersonalEntryDoc>(
  'CurrentAffairsPersonalEntry',
  currentAffairsPersonalEntrySchema,
);
export const CurrentAffairsQuizStatsModel = getOrCreateModel<CurrentAffairsQuizStatsDoc>(
  'CurrentAffairsQuizStats',
  currentAffairsQuizStatsSchema,
);

export const ALL_MODELS = [
  UserModel,
  UserProfileModel,
  SessionModel,
  SubjectModel,
  TopicModel,
  QuestionModel,
  QuestionAnswerModel,
  QuestionAttemptModel,
  BookmarkModel,
  TestModel,
  TestAttemptModel,
  TestAttemptAnswerModel,
  TestResultModel,
  StudySessionModel,
  RevisionScheduleModel,
  UserProgressModel,
  SsbPracticeRecordModel,
  OlqAssessmentModel,
  OirTopicModel,
  OirQuestionModel,
  OirAttemptModel,
  OirAttemptAnswerModel,
  PpdtExerciseModel,
  PpdtAttemptModel,
  SsbModuleProgressModel,
  TatExerciseModel,
  WatWordModel,
  SrtSituationModel,
  SdtSectionModel,
  PsychologyAttemptModel,
  PsychologyResponseModel,
  GtoContentModel,
  GtoAttemptModel,
  GtoObstacleLogModel,
  PiqProfileModel,
  PiqRevisionModel,
  InterviewQuestionModel,
  InterviewAttemptModel,
  InterviewResponseModel,
  ConferenceProgressModel,
  FitnessExerciseModel,
  RunLogModel,
  WorkoutPlanModel,
  StudyTaskModel,
  PlannerRoutineModel,
  PlannerRoutineExceptionModel,
  RevisionItemModel,
  NotificationModel,
  PlatformResourceModel,
  AdminContentAuditModel,
  AiConversationModel,
  AiMessageModel,
  CurrentAffairsEntryModel,
  CurrentAffairsBookmarkModel,
  CurrentAffairsNoteModel,
  DefenceChapterProgressModel,
  DefenceAttemptModel,
  StudyChapterProgressModel,
  StudyWeakBranchModel,
  StudyVocabItemModel,
  CurrentAffairsUserStateModel,
  CurrentAffairsPersonalEntryModel,
  CurrentAffairsQuizStatsModel,
] as const;

