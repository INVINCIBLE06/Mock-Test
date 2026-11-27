// Shared domain types for the whole app. Every converted file should import from here rather
// than redeclaring overlapping shapes, so the DB schema, the test engine, and the UI all agree on
// one definition of "what a question/attempt/config looks like."

export type Difficulty = "easy" | "medium" | "hard" | "super_hard";
export type QuestionSource = "seed" | "calc_drill" | "ai" | "pdf_import" | "manual" | "current_affairs";
export type AttemptMode = "exam" | "subject" | "topic" | "custom";
export type AttemptStatus = "in_progress" | "completed";
export type DifficultyPlan = "single" | "random" | "bands";
export type TimingType = "none" | "total" | "per_question" | "per_section";

// --- Raw DB row shapes (as returned by lib/db.js's `db.prepare(...).get()/.all()`) -------------

export interface Subject {
  id: number;
  name: string;
  slug: string;
}

export interface Topic {
  id: number;
  subject_id: number;
  name: string;
  slug: string;
}

export interface QuestionRow {
  id: number;
  subject_id: number;
  topic_id: number;
  difficulty: Difficulty;
  question_text: string;
  options: string; // JSON-encoded string[]
  correct_index: number;
  explanation: string | null;
  source: QuestionSource;
  created_at: string;
}

export interface AttemptRow {
  id: number;
  mode: AttemptMode;
  title: string;
  config: string; // JSON-encoded TestConfig
  status: AttemptStatus;
  started_at: string;
  finished_at: string | null;
  score: number | null;
  max_score: number | null;
  correct_count: number | null;
  wrong_count: number | null;
  skipped_count: number | null;
  total_questions: number;
  time_taken_seconds: number | null;
}

export interface AttemptQuestionRow {
  id: number;
  attempt_id: number;
  question_id: number;
  order_index: number;
  section_name: string | null;
  selected_index: number | null;
  is_correct: number | null;
  marked_for_review: number;
  time_taken_seconds: number | null;
  shown_options: string | null; // JSON-encoded string[]; null for attempts predating the shuffle-freeze feature
  shown_correct_index: number | null;
}

export interface PresetRow {
  id: number;
  name: string;
  config: string; // JSON-encoded TestConfig
  created_at: string;
}

// --- Parsed / client-facing shapes --------------------------------------------------------------

export interface Question {
  id: number;
  subjectId: number;
  topicId: number;
  difficulty: Difficulty;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
}

export interface DifficultyCounts {
  easy: number;
  medium: number;
  hard: number;
  super_hard: number;
  total: number;
}

export interface Preset {
  id: number;
  name: string;
  config: TestConfig;
  createdAt: string;
}

export interface AttemptSummary {
  id: number;
  mode: AttemptMode;
  title: string;
  score: number | null;
  maxScore: number | null;
  totalQuestions: number;
  correctCount: number | null;
  wrongCount: number | null;
  skippedCount: number | null;
  finishedAt: string | null;
  timeTakenSeconds: number | null;
}

// --- Test configuration (the shape every practice/exam mode assembles into) --------------------

export interface DifficultyBand {
  difficulty: Difficulty;
  count: number;
}

export interface Timing {
  type: TimingType;
  totalSeconds?: number;
  perQuestionSeconds?: number;
}

export interface NegativeMarking {
  enabled: boolean;
  correctMarks: number;
  wrongPenalty: number;
}

export interface ExamSectionSummary {
  name: string;
  questionCount: number;
  durationSeconds: number;
}

export interface TestConfig {
  mode: AttemptMode;
  title?: string;
  examTemplateId?: string;
  subjectIds: number[];
  topicIds: number[];
  topicDifficulties?: Record<number, Difficulty>;
  totalQuestions: number;
  difficultyPlan: DifficultyPlan;
  singleDifficulty?: Difficulty;
  bands?: DifficultyBand[];
  timing: Timing;
  negativeMarking: NegativeMarking;
  sections?: ExamSectionSummary[] | null;
}

// --- Exam templates (lib/examTemplates.js) ------------------------------------------------------

export interface ExamSection {
  name: string;
  subjectSlug: string;
  questionCount: number;
  durationSeconds: number;
  difficultyPlan: DifficultyPlan;
  bands?: DifficultyBand[];
}

export interface ExamTemplate {
  id: string;
  name: string;
  description: string;
  sections: ExamSection[];
  negativeMarking: NegativeMarking;
}

// --- Client payloads for the test-taking flow ---------------------------------------------------

export interface ClientQuestion {
  orderIndex: number;
  questionId?: number;
  sectionName: string | null;
  difficulty: Difficulty;
  questionText: string;
  options: string[];
  selectedIndex?: number | null;
  markedForReview?: boolean;
}

export interface StartTestResponse {
  attemptId: number;
  title: string;
  mode: AttemptMode;
  questions: ClientQuestion[];
  timing: Timing;
  negativeMarking: NegativeMarking;
  sections: ExamSectionSummary[] | null;
}

export interface AttemptForTaking {
  attemptId: number;
  title: string;
  mode: AttemptMode;
  status: AttemptStatus;
  timing: Timing;
  sections: ExamSectionSummary[] | null;
  negativeMarking: NegativeMarking;
  questions: ClientQuestion[];
}

export interface SubmitAnswer {
  orderIndex: number;
  selectedIndex: number | null;
  timeTakenSeconds: number;
  markedForReview: boolean;
}

export interface SubmitTestResult {
  attemptId: number;
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  totalQuestions: number;
}

export interface ResultQuestion {
  orderIndex: number;
  sectionName: string | null;
  questionText: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  isCorrect: number | null;
  explanation: string | null;
  subjectName: string;
  topicName: string;
  difficulty: Difficulty;
  timeTakenSeconds: number | null;
}

export interface BreakdownEntry {
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
}

export interface AttemptResults {
  attempt: {
    id: number;
    mode: AttemptMode;
    status: AttemptStatus;
    title: string;
    config: TestConfig;
    startedAt: string;
    finishedAt: string | null;
    score: number | null;
    maxScore: number | null;
    correctCount: number | null;
    wrongCount: number | null;
    skippedCount: number | null;
    totalQuestions: number;
    timeTakenSeconds: number | null;
  };
  questions: ResultQuestion[];
  breakdown: Record<string, BreakdownEntry>;
}

// --- Question Bank browser / CRUD ----------------------------------------------------------------

export interface BankQuestion {
  id: number;
  subject_id: number;
  topic_id: number;
  question_text: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
  difficulty: Difficulty;
  source: QuestionSource;
  subject_name: string;
  topic_name: string;
}

export interface BankQuestionPage {
  rows: BankQuestion[];
  total: number;
}

export interface QuestionInput {
  subjectId: number;
  topicId: number;
  difficulty: Difficulty;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation?: string | null;
  source?: QuestionSource;
}

// --- AI generation / PDF import -------------------------------------------------------------------

export interface GeneratedQuestion {
  question_text: string;
  options: string[];
  correct_index: number;
  explanation?: string | null;
}

export interface ImportRow {
  subjectId: string; // kept as string by existing convention (matches <select> value type)
  topicName: string;
  difficulty: Difficulty;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation?: string | null;
}

// --- Progress / motivation (streaks, trends, weak areas, personal bests) -------------------------

export interface StreakInfo {
  currentStreak: number;
  longestStreak: number;
  practicedToday: boolean;
}

export interface DailyGoalProgress {
  goal: number;
  completedToday: number;
}

export interface TrendPoint {
  attemptId: number;
  finishedAt: string;
  accuracy: number;
}

export interface SubjectTrend {
  subjectId: number;
  subjectName: string;
  subjectSlug: string;
  points: TrendPoint[];
}

export interface TopicAccuracy {
  topicId: number;
  topicName: string;
  topicSlug: string;
  subjectId: number;
  subjectName: string;
  subjectSlug: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface PersonalBestInfo {
  isAllTimeBest: boolean;
  improvedOnLast: boolean;
  previousBestAccuracy: number | null;
  lastAttemptAccuracy: number | null;
}
