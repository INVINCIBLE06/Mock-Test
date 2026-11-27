import { db } from "./db";
import type {
  Subject,
  Topic,
  Difficulty,
  QuestionSource,
  DifficultyCounts,
  BankQuestion,
  BankQuestionPage,
  Preset,
  PresetRow,
  AttemptRow,
  AttemptSummary,
  TestConfig,
  QuestionInput,
} from "./types";

export function listSubjects(): Subject[] {
  return db.prepare("SELECT * FROM subjects ORDER BY id").all() as Subject[];
}

export function listTopics(subjectId?: number): Topic[] {
  if (subjectId) {
    return db.prepare("SELECT * FROM topics WHERE subject_id = ? ORDER BY id").all(subjectId) as Topic[];
  }
  return db.prepare("SELECT * FROM topics ORDER BY subject_id, id").all() as Topic[];
}

export function getSubjectBySlug(slug: string): Subject | undefined {
  return db.prepare("SELECT * FROM subjects WHERE slug = ?").get(slug) as Subject | undefined;
}

export function getSubjectById(id: number): Subject | undefined {
  return db.prepare("SELECT * FROM subjects WHERE id = ?").get(id) as Subject | undefined;
}

export function getTopicBySlug(subjectId: number, slug: string): Topic | undefined {
  return db.prepare("SELECT * FROM topics WHERE subject_id = ? AND slug = ?").get(subjectId, slug) as Topic | undefined;
}

export function getTopicById(id: number): Topic | undefined {
  return db.prepare("SELECT * FROM topics WHERE id = ?").get(id) as Topic | undefined;
}

export interface QuestionCountsFilter {
  subjectIds?: number[];
  topicIds?: number[];
}

/** Count available questions by difficulty for a subject/topic filter, so the UI can show what's in the bank.
 *  Mirrors lib/testEngine.js's scoping: an explicitly narrowed topic matches by topic_id, while a
 *  subject with no topics narrowed under it ("open") matches by subject_id — OR'd together, not
 *  AND'd, so picking topics under only one of several selected subjects doesn't wrongly exclude
 *  the others. */
export function questionCounts({ subjectIds = [], topicIds = [] }: QuestionCountsFilter = {}): DifficultyCounts {
  const narrowedSubjectIds = new Set<number>();
  if (topicIds.length) {
    const rows = db
      .prepare(`SELECT DISTINCT subject_id FROM topics WHERE id IN (${topicIds.map(() => "?").join(",")})`)
      .all(...topicIds) as { subject_id: number }[];
    for (const r of rows) narrowedSubjectIds.add(r.subject_id);
  }
  const openSubjectIds = subjectIds.filter((sid) => !narrowedSubjectIds.has(sid));

  const scopeClauses: string[] = [];
  const params: number[] = [];
  if (topicIds.length) {
    scopeClauses.push(`topic_id IN (${topicIds.map(() => "?").join(",")})`);
    params.push(...topicIds);
  }
  if (openSubjectIds.length) {
    scopeClauses.push(`subject_id IN (${openSubjectIds.map(() => "?").join(",")})`);
    params.push(...openSubjectIds);
  }
  const where = scopeClauses.length ? `WHERE (${scopeClauses.join(" OR ")})` : "";
  const rows = db.prepare(`SELECT difficulty, COUNT(*) as cnt FROM questions ${where} GROUP BY difficulty`).all(...params) as {
    difficulty: Difficulty;
    cnt: number;
  }[];
  const result: DifficultyCounts = { easy: 0, medium: 0, hard: 0, super_hard: 0, total: 0 };
  for (const r of rows) {
    result[r.difficulty] = r.cnt;
    result.total += r.cnt;
  }
  return result;
}

function emptyDifficultyCounts(): DifficultyCounts {
  return { easy: 0, medium: 0, hard: 0, super_hard: 0, total: 0 };
}

/** Question counts per subject, broken down by difficulty — one query, keyed by subject id. */
export function subjectDifficultyCounts(): Record<number, DifficultyCounts> {
  const rows = db.prepare("SELECT subject_id, difficulty, COUNT(*) as cnt FROM questions GROUP BY subject_id, difficulty").all() as {
    subject_id: number;
    difficulty: Difficulty;
    cnt: number;
  }[];
  const result: Record<number, DifficultyCounts> = {};
  for (const r of rows) {
    if (!result[r.subject_id]) result[r.subject_id] = emptyDifficultyCounts();
    result[r.subject_id][r.difficulty] = r.cnt;
    result[r.subject_id].total += r.cnt;
  }
  return result;
}

/** Question counts per topic, broken down by difficulty — one query, keyed by topic id. */
export function topicDifficultyCounts(): Record<number, DifficultyCounts> {
  const rows = db.prepare("SELECT topic_id, difficulty, COUNT(*) as cnt FROM questions GROUP BY topic_id, difficulty").all() as {
    topic_id: number;
    difficulty: Difficulty;
    cnt: number;
  }[];
  const result: Record<number, DifficultyCounts> = {};
  for (const r of rows) {
    if (!result[r.topic_id]) result[r.topic_id] = emptyDifficultyCounts();
    result[r.topic_id][r.difficulty] = r.cnt;
    result[r.topic_id].total += r.cnt;
  }
  return result;
}

export interface ListQuestionsForBrowserOptions {
  subjectId?: number;
  topicId?: number;
  difficulty?: Difficulty;
  source?: QuestionSource;
  search?: string;
  limit?: number;
  offset?: number;
}

interface BankQuestionRawRow {
  id: number;
  subject_id: number;
  topic_id: number;
  question_text: string;
  options: string;
  correct_index: number;
  explanation: string | null;
  difficulty: Difficulty;
  source: QuestionSource;
  subject_name: string;
  topic_name: string;
}

/** Paginated, filtered view of the raw question bank (every option + the correct one marked) —
 *  for the self-review "Question Bank" browser page, not the test-taking flow. */
export function listQuestionsForBrowser({
  subjectId,
  topicId,
  difficulty,
  source,
  search,
  limit = 25,
  offset = 0,
}: ListQuestionsForBrowserOptions = {}): BankQuestionPage {
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (subjectId) {
    clauses.push("q.subject_id = ?");
    params.push(subjectId);
  }
  if (topicId) {
    clauses.push("q.topic_id = ?");
    params.push(topicId);
  }
  if (difficulty) {
    clauses.push("q.difficulty = ?");
    params.push(difficulty);
  }
  if (source) {
    clauses.push("q.source = ?");
    params.push(source);
  }
  if (search && search.trim()) {
    clauses.push("q.question_text LIKE ?");
    params.push(`%${search.trim()}%`);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";

  const total = (db.prepare(`SELECT COUNT(*) as cnt FROM questions q ${where}`).get(...params) as { cnt: number }).cnt;

  const rows = (
    db
      .prepare(
        `SELECT q.id, q.subject_id, q.topic_id, q.question_text, q.options, q.correct_index, q.explanation, q.difficulty, q.source,
              s.name as subject_name, t.name as topic_name
       FROM questions q
       JOIN subjects s ON s.id = q.subject_id
       JOIN topics t ON t.id = q.topic_id
       ${where}
       ORDER BY s.name, t.name, q.id
       LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset) as BankQuestionRawRow[]
  ).map((r) => ({ ...r, options: JSON.parse(r.options) as string[] }));

  return { rows, total };
}

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

export class QuestionValidationError extends Error {}

function validateQuestionInput(input: QuestionInput): void {
  if (!input.subjectId || !input.topicId) throw new QuestionValidationError("Subject and topic are required.");
  if (!input.questionText || !input.questionText.trim()) throw new QuestionValidationError("Question text is required.");
  if (!Array.isArray(input.options) || input.options.length < MIN_OPTIONS || input.options.length > MAX_OPTIONS) {
    throw new QuestionValidationError(`Provide between ${MIN_OPTIONS} and ${MAX_OPTIONS} options.`);
  }
  if (input.options.some((o) => !o || !o.trim())) throw new QuestionValidationError("Options cannot be empty.");
  if (!Number.isInteger(input.correctIndex) || input.correctIndex < 0 || input.correctIndex >= input.options.length) {
    throw new QuestionValidationError("correctIndex must point at one of the provided options.");
  }
  if (!VALID_QUESTION_DIFFICULTIES.has(input.difficulty)) throw new QuestionValidationError("Invalid difficulty.");
}

/** Create a single question from the Question Bank browser's add/edit form — unlike
 *  insertQuestions() (bulk AI/PDF-import path, fixed at 4 options), this allows any option count
 *  from 2 to 10 since a human editing one question at a time may want more or fewer. */
export function createQuestion(input: QuestionInput): number {
  validateQuestionInput(input);
  const info = db
    .prepare(
      `INSERT INTO questions (subject_id, topic_id, difficulty, question_text, options, correct_index, explanation, source)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.subjectId,
      input.topicId,
      input.difficulty,
      input.questionText.trim(),
      JSON.stringify(input.options),
      input.correctIndex,
      input.explanation || null,
      input.source || "manual"
    );
  return Number(info.lastInsertRowid);
}

export function updateQuestion(id: number, input: QuestionInput): void {
  validateQuestionInput(input);
  db.prepare(
    `UPDATE questions
     SET subject_id = ?, topic_id = ?, difficulty = ?, question_text = ?, options = ?, correct_index = ?, explanation = ?
     WHERE id = ?`
  ).run(
    input.subjectId,
    input.topicId,
    input.difficulty,
    input.questionText.trim(),
    JSON.stringify(input.options),
    input.correctIndex,
    input.explanation || null,
    id
  );
}

export function deleteQuestion(id: number): void {
  db.prepare("DELETE FROM questions WHERE id = ?").run(id);
}

export function savePreset(name: string, config: TestConfig): number {
  const info = db.prepare("INSERT INTO presets (name, config) VALUES (?, ?)").run(name, JSON.stringify(config));
  return Number(info.lastInsertRowid);
}

export function listPresets(): Preset[] {
  return (db.prepare("SELECT * FROM presets ORDER BY created_at DESC").all() as PresetRow[]).map((p) => ({
    id: p.id,
    name: p.name,
    config: JSON.parse(p.config) as TestConfig,
    createdAt: p.created_at,
  }));
}

export function deletePreset(id: number): void {
  db.prepare("DELETE FROM presets WHERE id = ?").run(id);
}

export function listAttempts(limit: number = 20): AttemptSummary[] {
  const rows = db
    .prepare("SELECT * FROM attempts WHERE status = 'completed' ORDER BY finished_at DESC LIMIT ?")
    .all(limit) as AttemptRow[];
  return rows.map((a) => ({
    id: a.id,
    mode: a.mode,
    title: a.title,
    score: a.score,
    maxScore: a.max_score,
    totalQuestions: a.total_questions,
    correctCount: a.correct_count,
    wrongCount: a.wrong_count,
    skippedCount: a.skipped_count,
    finishedAt: a.finished_at,
    timeTakenSeconds: a.time_taken_seconds,
  }));
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Find a topic under a subject by name, creating it if it doesn't exist yet (lets AI/PDF imports grow the topic list). */
export function resolveOrCreateTopic(subjectId: number, topicName: string): Topic {
  const slug = slugify(topicName);
  const existing = db.prepare("SELECT * FROM topics WHERE subject_id = ? AND slug = ?").get(subjectId, slug) as Topic | undefined;
  if (existing) return existing;
  const info = db
    .prepare("INSERT INTO topics (subject_id, name, slug) VALUES (?, ?, ?)")
    .run(subjectId, topicName.trim(), slug);
  return { id: Number(info.lastInsertRowid), subject_id: subjectId, name: topicName.trim(), slug };
}

/** Best-effort match of a free-text subject name (as returned by the AI) to one of our fixed subjects. */
export function matchSubjectByName(name?: string | null): Subject | null {
  if (!name) return null;
  const slug = slugify(name);
  const all = listSubjects();
  return (
    all.find((s) => s.slug === slug || s.name.toLowerCase() === name.toLowerCase()) ||
    all.find((s) => slug.includes(s.slug) || s.slug.includes(slug)) ||
    null
  );
}

const VALID_QUESTION_DIFFICULTIES = new Set<Difficulty>(["easy", "medium", "hard", "super_hard"]);

/** Bulk-insert questions (used by AI generation and PDF import), skipping malformed rows rather
 *  than letting one bad row (e.g. an out-of-range correctIndex) throw mid-batch and leave the
 *  earlier rows in that batch committed with no record of how far it got. */
export function insertQuestions(questionRows: QuestionInput[]): number[] {
  const insert = db.prepare(`
    INSERT INTO questions (subject_id, topic_id, difficulty, question_text, options, correct_index, explanation, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const ids: number[] = [];
  db.exec("BEGIN");
  try {
    for (const q of questionRows) {
      if (!q.subjectId || !q.topicId) continue;
      if (!q.questionText || !Array.isArray(q.options) || q.options.length !== 4) continue;
      if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) continue;
      const difficulty: Difficulty = VALID_QUESTION_DIFFICULTIES.has(q.difficulty) ? q.difficulty : "medium";
      const info = insert.run(
        q.subjectId,
        q.topicId,
        difficulty,
        q.questionText,
        JSON.stringify(q.options),
        q.correctIndex,
        q.explanation || null,
        q.source || "manual"
      );
      ids.push(Number(info.lastInsertRowid));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
  return ids;
}
