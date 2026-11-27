import { db } from "./db";
import { generateQuestions } from "./openai";
import { getExamTemplate } from "./examTemplates";
import { getSubjectBySlug, getSubjectById, getTopicById } from "./queries";
import type {
  TestConfig,
  Difficulty,
  DifficultyBand,
  DifficultyPlan,
  TimingType,
  NegativeMarking,
  Question,
  QuestionRow,
  AttemptRow,
  AttemptQuestionRow,
  ClientQuestion,
  StartTestResponse,
  AttemptForTaking,
  AttemptResults,
  SubmitAnswer,
  SubmitTestResult,
  ResultQuestion,
  BreakdownEntry,
} from "./types";

// TestConfig shape (plain JS, documented for reference, not enforced by types):
// {
//   mode: 'exam' | 'subject' | 'topic' | 'custom',
//   title: string,
//   examTemplateId?: string,                 // mode === 'exam'
//   subjectIds: number[],
//   topicIds: number[],
//   totalQuestions: number,
//   difficultyPlan: 'single' | 'random' | 'bands',
//   singleDifficulty?: 'easy'|'medium'|'hard'|'super_hard',
//   bands?: { difficulty: string, count: number }[],
//   timing: { type: 'none' | 'total' | 'per_question', totalSeconds?: number, perQuestionSeconds?: number },
//   negativeMarking: { enabled: boolean, correctMarks: number, wrongPenalty: number },
// }

const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "super_hard"];
const VALID_DIFFICULTY_PLANS: DifficultyPlan[] = ["single", "random", "bands"];
const VALID_TIMING_TYPES: TimingType[] = ["none", "total", "per_question"];

function clampPositiveInt(value: any, fallback: number, max: number = 500): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(n, max);
}

function clampNonNegativeNumber(value: any, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

// The API boundary accepts arbitrary JSON, so a TestConfig can arrive with negative counts,
// string-typed marks, or junk enum values — normalize everything here, once, before it ever
// reaches a SQL LIMIT or a scoring calculation.
function normalizeConfig(config: any): TestConfig {
  const normalized: any = { ...config };

  normalized.subjectIds = Array.isArray(config.subjectIds)
    ? config.subjectIds.map(Number).filter(Number.isFinite)
    : [];
  normalized.topicIds = Array.isArray(config.topicIds) ? config.topicIds.map(Number).filter(Number.isFinite) : [];

  normalized.topicDifficulties = {};
  if (config.topicDifficulties && typeof config.topicDifficulties === "object") {
    for (const [key, value] of Object.entries(config.topicDifficulties)) {
      const topicId = Number(key);
      if (Number.isFinite(topicId) && VALID_DIFFICULTIES.includes(value as Difficulty)) {
        normalized.topicDifficulties[topicId] = value;
      }
    }
  }

  normalized.difficultyPlan = VALID_DIFFICULTY_PLANS.includes(config.difficultyPlan)
    ? config.difficultyPlan
    : "random";

  if (normalized.difficultyPlan === "bands" && Array.isArray(config.bands)) {
    normalized.bands = config.bands
      .map((b: any) => ({
        difficulty: VALID_DIFFICULTIES.includes(b?.difficulty) ? b.difficulty : "medium",
        count: Math.max(0, Math.floor(Number(b?.count) || 0)),
      }))
      .filter((b: any) => b.count > 0);
    normalized.totalQuestions = normalized.bands.reduce((sum: number, b: any) => sum + b.count, 0);
  } else {
    normalized.totalQuestions = clampPositiveInt(config.totalQuestions, 10);
  }

  normalized.singleDifficulty = VALID_DIFFICULTIES.includes(config.singleDifficulty)
    ? config.singleDifficulty
    : "medium";

  const timing = config.timing || {};
  const timingType = VALID_TIMING_TYPES.includes(timing.type) ? timing.type : "none";
  normalized.timing =
    timingType === "total"
      ? { type: "total", totalSeconds: clampPositiveInt(timing.totalSeconds, 1800, 36000) }
      : timingType === "per_question"
        ? { type: "per_question", perQuestionSeconds: clampPositiveInt(timing.perQuestionSeconds, 60, 3600) }
        : { type: "none" };

  const nm = config.negativeMarking || {};
  normalized.negativeMarking = {
    enabled: Boolean(nm.enabled),
    correctMarks: clampNonNegativeNumber(nm.correctMarks, 1),
    wrongPenalty: clampNonNegativeNumber(nm.wrongPenalty, 0),
  };

  return normalized as TestConfig;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface ShownOptions {
  options: string[];
  correctIndex: number;
}

// A question's options are stored in the bank in a fixed order, so without this, re-serving the
// same question (small topics repeat often) always shows the correct answer in the same slot —
// memorizable by position alone. Shuffled once per attempt and frozen into attempt_questions, so
// a page reload during the same attempt doesn't re-shuffle what the test-taker already saw.
function shuffleOptionsForDisplay(options: string[], correctIndex: number): ShownOptions {
  const order = shuffle(options.map((_, i) => i));
  return { options: order.map((i) => options[i]), correctIndex: order.indexOf(correctIndex) };
}

// Subset of QuestionRow actually read by rowToQuestion — satisfied both by a real DB row
// (QuestionRow, which has extra columns like source/created_at) and by the hand-built shape
// generateAndStoreQuestions constructs right after an INSERT, which only has these fields.
type QuestionBankRow = Pick<
  QuestionRow,
  "id" | "subject_id" | "topic_id" | "difficulty" | "question_text" | "options" | "correct_index" | "explanation"
>;

function rowToQuestion(row: QuestionBankRow): Question {
  return {
    id: row.id,
    subjectId: row.subject_id,
    topicId: row.topic_id,
    difficulty: row.difficulty,
    questionText: row.question_text,
    options: JSON.parse(row.options),
    correctIndex: row.correct_index,
    explanation: row.explanation,
  };
}

interface FetchQuestionsFromBankParams {
  topicIds?: number[];
  openSubjectIds?: number[];
  difficulty?: Difficulty | null;
  count: number;
}

// `topicIds` = explicitly narrowed topics (match by topic). `openSubjectIds` = subjects selected
// with no topic narrowing under them (match by subject, any topic). These are OR'd together, not
// AND'd — ANDing them was a real bug: picking 2 subjects and narrowing topics under only one of
// them made the other (fully "open") subject match nothing, since its questions could never
// satisfy a topic_id filter scoped to the other subject's topics.
function fetchQuestionsFromBank({
  topicIds = [],
  openSubjectIds = [],
  difficulty,
  count,
}: FetchQuestionsFromBankParams): Question[] {
  const scopeClauses: string[] = [];
  const params: (string | number)[] = [];
  if (topicIds.length) {
    scopeClauses.push(`topic_id IN (${topicIds.map(() => "?").join(",")})`);
    params.push(...topicIds);
  }
  if (openSubjectIds.length) {
    scopeClauses.push(`subject_id IN (${openSubjectIds.map(() => "?").join(",")})`);
    params.push(...openSubjectIds);
  }

  const clauses: string[] = [];
  if (scopeClauses.length) clauses.push(`(${scopeClauses.join(" OR ")})`);
  if (difficulty) {
    clauses.push(`difficulty = ?`);
    params.push(difficulty);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  // Never-used questions first, then least-recently-used, with RANDOM() only as the tiebreaker
  // within a tie — otherwise a small topic (or a narrow difficulty lock) keeps resurfacing the
  // same few questions on every attempt instead of spreading exposure across the whole pool.
  const sql = `
    SELECT *,
      (SELECT MAX(a.started_at) FROM attempt_questions aq
       JOIN attempts a ON a.id = aq.attempt_id
       WHERE aq.question_id = questions.id) as last_used
    FROM questions
    ${where}
    ORDER BY (last_used IS NULL) DESC, last_used ASC, RANDOM()
    LIMIT ?
  `;
  // A negative LIMIT means "no limit" in SQLite, so a bad `count` must never reach the query as-is.
  params.push(Math.max(0, Math.floor(Number(count) || 0)));
  return (db.prepare(sql).all(...params) as QuestionRow[]).map(rowToQuestion);
}

function pickDefaultTopicId(subjectId: number): number | null {
  const row = db.prepare("SELECT id FROM topics WHERE subject_id = ? ORDER BY id LIMIT 1").get(subjectId) as
    | { id: number }
    | undefined;
  return row ? row.id : null;
}

interface GenerateAndStoreQuestionsParams {
  subjectId: number;
  topicId?: number | null;
  difficulty?: Difficulty | null;
  count: number;
}

/** Ask the AI for more questions on a subject/topic/difficulty slice and persist them into the bank. */
export async function generateAndStoreQuestions({
  subjectId,
  topicId,
  difficulty,
  count,
}: GenerateAndStoreQuestionsParams): Promise<Question[]> {
  const subject = getSubjectById(subjectId);
  const topic = topicId ? getTopicById(topicId) : null;
  const effectiveDifficulty = difficulty || "medium";
  const effectiveTopicId = topicId || pickDefaultTopicId(subjectId);

  const generated = await generateQuestions({
    subjectName: subject!.name,
    topicName: topic ? topic.name : subject!.name,
    difficulty: effectiveDifficulty,
    count,
  });

  const insert = db.prepare(`
    INSERT INTO questions (subject_id, topic_id, difficulty, question_text, options, correct_index, explanation, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'ai')
  `);

  const inserted: Question[] = [];
  for (const q of generated) {
    if (!q?.question_text || !Array.isArray(q.options) || q.options.length !== 4) continue;
    if (typeof q.correct_index !== "number" || q.correct_index < 0 || q.correct_index > 3) continue;
    const info = insert.run(
      subjectId,
      effectiveTopicId,
      effectiveDifficulty,
      q.question_text,
      JSON.stringify(q.options),
      q.correct_index,
      q.explanation || null
    );
    inserted.push(
      rowToQuestion({
        id: Number(info.lastInsertRowid),
        subject_id: subjectId,
        topic_id: effectiveTopicId as number,
        difficulty: effectiveDifficulty,
        question_text: q.question_text,
        options: JSON.stringify(q.options),
        correct_index: q.correct_index,
        explanation: q.explanation || null,
      })
    );
  }
  return inserted;
}

interface FetchSliceParams {
  topicIds?: number[];
  openSubjectIds?: number[];
  difficulty?: Difficulty | null;
  count: number;
}

/** Fetch `count` questions matching a filter, topping up from the AI when the bank falls short. */
async function fetchSlice({ topicIds = [], openSubjectIds = [], difficulty, count }: FetchSliceParams): Promise<Question[]> {
  const safeCount = Math.max(0, Math.floor(Number(count) || 0));
  const fromBank = fetchQuestionsFromBank({ topicIds, openSubjectIds, difficulty, count: safeCount });
  if (fromBank.length >= safeCount) return shuffle(fromBank).slice(0, safeCount);

  const deficit = safeCount - fromBank.length;
  try {
    const targetTopicId = topicIds.length ? topicIds[0] : null;
    const targetSubjectId = targetTopicId ? getTopicById(targetTopicId)?.subject_id : openSubjectIds[0];
    const aiQuestions = await generateAndStoreQuestions({
      subjectId: targetSubjectId as number,
      topicId: targetTopicId,
      difficulty,
      count: deficit,
    });
    return shuffle([...fromBank, ...aiQuestions]);
  } catch {
    // No API key configured, or the AI call failed — fall back to whatever the bank has.
    return shuffle(fromBank);
  }
}

/** Scale a set of user-specified bands to a new total, preserving their relative ratios — used
 *  when per-topic difficulty overrides have carved out part of the total, leaving the bands to
 *  cover only what's left rather than the original full count. */
function scaleBandsToTotal(bands: DifficultyBand[], targetTotal: number): DifficultyBand[] {
  const originalTotal = bands.reduce((sum, b) => sum + (Number(b.count) || 0), 0);
  if (originalTotal <= 0 || targetTotal <= 0) return bands.map((b) => ({ difficulty: b.difficulty, count: 0 }));
  let allocated = 0;
  return bands.map((b, i) => {
    if (i === bands.length - 1) return { difficulty: b.difficulty, count: Math.max(0, targetTotal - allocated) };
    const count = Math.round((Number(b.count) / originalTotal) * targetTotal);
    allocated += count;
    return { difficulty: b.difficulty, count };
  });
}

interface BuildQuestionSetParams {
  subjectIds?: number[];
  topicIds?: number[];
  topicDifficulties?: Record<number, Difficulty>;
  difficultyPlan: DifficultyPlan;
  singleDifficulty?: Difficulty;
  bands?: DifficultyBand[];
  totalQuestions: number;
}

/** Build an ordered question list from a generic spec. Band order is preserved (not shuffled across bands).
 *  `topicDifficulties` pins specific topics to an exact difficulty (e.g. "Simplification: hard only"),
 *  overriding whatever the overall difficultyPlan would otherwise have picked for that topic. */
export async function buildQuestionSet({
  subjectIds = [],
  topicIds = [],
  topicDifficulties = {},
  difficultyPlan,
  singleDifficulty,
  bands,
  totalQuestions,
}: BuildQuestionSetParams): Promise<Question[]> {
  // A topic narrows its own subject down to "specific topics only" — so a subject only counts as
  // "open" (any topic within it is fair game) if none of its topics were individually picked.
  const narrowedSubjectIds = new Set<number>();
  for (const tid of topicIds) {
    const topic = getTopicById(tid);
    if (topic) narrowedSubjectIds.add(topic.subject_id);
  }
  const openSubjectIds = subjectIds.filter((sid) => !narrowedSubjectIds.has(sid));

  const overriddenTopicIds = topicIds.filter((tid) => VALID_DIFFICULTIES.includes(topicDifficulties[tid]));
  const freeTopicIds = topicIds.filter((tid) => !overriddenTopicIds.includes(tid));

  async function fetchPool(
    poolTopicIds: number[],
    poolOpenSubjectIds: number[],
    poolDifficultyPlan: DifficultyPlan,
    poolBands: DifficultyBand[] | undefined,
    poolTotal: number
  ): Promise<Question[]> {
    if (poolDifficultyPlan === "bands") {
      const ordered: Question[] = [];
      for (const band of poolBands!) {
        const qs = await fetchSlice({
          topicIds: poolTopicIds,
          openSubjectIds: poolOpenSubjectIds,
          difficulty: band.difficulty,
          count: band.count,
        });
        ordered.push(...qs);
      }
      return ordered;
    }
    const difficulty = poolDifficultyPlan === "single" ? singleDifficulty : null;
    return fetchSlice({ topicIds: poolTopicIds, openSubjectIds: poolOpenSubjectIds, difficulty, count: poolTotal });
  }

  if (overriddenTopicIds.length === 0) {
    return fetchPool(freeTopicIds, openSubjectIds, difficultyPlan, bands, totalQuestions);
  }

  // At least one topic is pinned to a specific difficulty: give each one its own exact-difficulty
  // slice, split the total evenly across those plus whatever's left over (still following the
  // chosen difficulty plan), so the grand total still adds up to what was asked for.
  const hasRemainingPool = openSubjectIds.length > 0 || freeTopicIds.length > 0;
  const numSlices = overriddenTopicIds.length + (hasRemainingPool ? 1 : 0);
  const safeTotal = Math.max(0, Math.floor(Number(totalQuestions) || 0));
  const baseShare = numSlices > 0 ? Math.floor(safeTotal / numSlices) : 0;
  let remainder = safeTotal - baseShare * numSlices;

  const ordered: Question[] = [];
  for (const tid of overriddenTopicIds) {
    const share = baseShare + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    const qs = await fetchSlice({ topicIds: [tid], openSubjectIds: [], difficulty: topicDifficulties[tid], count: share });
    ordered.push(...qs);
  }

  if (hasRemainingPool) {
    const share = baseShare + remainder;
    const remainingBands = difficultyPlan === "bands" ? scaleBandsToTotal(bands!, share) : bands;
    const qs = await fetchPool(freeTopicIds, openSubjectIds, difficultyPlan, remainingBands, share);
    ordered.push(...qs);
  }

  return ordered;
}

/** Assemble questions, create the attempt + attempt_questions rows, and return the client-safe payload. */
export async function startTest(rawConfig: any): Promise<StartTestResponse> {
  let orderedQuestions: { question: Question; sectionName: string | null }[] = [];
  let resolvedConfig: TestConfig;

  if (rawConfig.mode === "exam") {
    resolvedConfig = { ...rawConfig };
    const template = getExamTemplate(rawConfig.examTemplateId);
    if (!template) throw new Error("Unknown exam template.");

    for (const section of template.sections) {
      const subject = getSubjectBySlug(section.subjectSlug);
      const qs = await buildQuestionSet({
        subjectIds: [subject!.id],
        topicIds: [],
        difficultyPlan: section.difficultyPlan,
        bands: section.bands,
        totalQuestions: section.questionCount,
      });
      qs.forEach((question) => orderedQuestions.push({ question, sectionName: section.name }));
    }

    resolvedConfig.negativeMarking = template.negativeMarking;
    resolvedConfig.sections = template.sections.map((s) => ({
      name: s.name,
      questionCount: s.questionCount,
      durationSeconds: s.durationSeconds,
    }));
    resolvedConfig.timing = { type: "per_section" };
    resolvedConfig.title = resolvedConfig.title || template.name;
  } else {
    // Normalize here: this is the API boundary's one entry point into the engine, so every
    // subject/topic/custom request — negative counts, string-typed marks, junk enums — gets
    // clamped/coerced before it can reach a SQL LIMIT or a scoring calculation.
    resolvedConfig = normalizeConfig(rawConfig);
    const qs = await buildQuestionSet({
      subjectIds: resolvedConfig.subjectIds,
      topicIds: resolvedConfig.topicIds,
      topicDifficulties: resolvedConfig.topicDifficulties,
      difficultyPlan: resolvedConfig.difficultyPlan,
      singleDifficulty: resolvedConfig.singleDifficulty,
      bands: resolvedConfig.bands,
      totalQuestions: resolvedConfig.totalQuestions,
    });
    orderedQuestions = qs.map((question) => ({ question, sectionName: null }));
  }

  if (orderedQuestions.length === 0) {
    throw new Error(
      "No questions could be assembled for this configuration. Try a broader topic/difficulty selection, or add an OPENAI_API_KEY to generate more."
    );
  }

  const insertAttempt = db.prepare(`
    INSERT INTO attempts (mode, title, config, total_questions)
    VALUES (?, ?, ?, ?)
  `);
  const info = insertAttempt.run(
    rawConfig.mode,
    resolvedConfig.title || "Practice Test",
    JSON.stringify(resolvedConfig),
    orderedQuestions.length
  );
  const attemptId = Number(info.lastInsertRowid);

  const insertAQ = db.prepare(`
    INSERT INTO attempt_questions (attempt_id, question_id, order_index, section_name, shown_options, shown_correct_index)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const shownByOrderIndex: ShownOptions[] = orderedQuestions.map(({ question, sectionName }, idx) => {
    const shown = shuffleOptionsForDisplay(question.options, question.correctIndex);
    insertAQ.run(attemptId, question.id, idx, sectionName, JSON.stringify(shown.options), shown.correctIndex);
    return shown;
  });

  const clientQuestions: ClientQuestion[] = orderedQuestions.map(({ question, sectionName }, idx) => ({
    orderIndex: idx,
    questionId: question.id,
    sectionName,
    difficulty: question.difficulty,
    questionText: question.questionText,
    options: shownByOrderIndex[idx].options,
  }));

  return {
    attemptId,
    title: resolvedConfig.title || "Practice Test",
    mode: rawConfig.mode,
    questions: clientQuestions,
    timing: resolvedConfig.timing,
    negativeMarking: resolvedConfig.negativeMarking,
    sections: resolvedConfig.sections || null,
  };
}

interface SubmitTestOptions {
  answers?: SubmitAnswer[];
  timeTakenSeconds?: number | null;
}

/** Grade a submitted attempt and persist the result. `answers` is keyed by orderIndex. */
export function submitTest(
  attemptId: number,
  { answers = [], timeTakenSeconds = null }: SubmitTestOptions = {}
): SubmitTestResult {
  const attempt = db.prepare("SELECT * FROM attempts WHERE id = ?").get(attemptId) as AttemptRow | undefined;
  if (!attempt) throw new Error("Attempt not found.");
  if (attempt.status === "completed") throw new Error("This attempt has already been submitted.");

  const config = JSON.parse(attempt.config) as TestConfig;
  const nmRaw = config.negativeMarking || { enabled: false, correctMarks: 1, wrongPenalty: 0 };
  // Scores accumulate with += / -=; a string-typed mark here (e.g. "1" from a raw API call)
  // would make `score` concatenate instead of add, so coerce to real numbers up front.
  const nm: NegativeMarking = {
    enabled: Boolean(nmRaw.enabled),
    correctMarks: Number(nmRaw.correctMarks) || 1,
    wrongPenalty: Number(nmRaw.wrongPenalty) || 0,
  };

  const rows = db
    .prepare(
      `SELECT aq.*, q.correct_index as q_correct_index
       FROM attempt_questions aq
       JOIN questions q ON q.id = aq.question_id
       WHERE aq.attempt_id = ?
       ORDER BY aq.order_index`
    )
    .all(attemptId) as (AttemptQuestionRow & { q_correct_index: number })[];

  const answerMap = new Map(answers.map((a) => [a.orderIndex, a]));
  const update = db.prepare(`
    UPDATE attempt_questions
    SET selected_index = ?, is_correct = ?, marked_for_review = ?, time_taken_seconds = ?
    WHERE id = ?
  `);

  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;
  let score = 0;
  const maxScore = rows.length * nm.correctMarks;

  for (const row of rows) {
    const ans = answerMap.get(row.order_index);
    const selectedIndex =
      ans && ans.selectedIndex !== null && ans.selectedIndex !== undefined ? ans.selectedIndex : null;
    let isCorrect: number | null = null;

    // selectedIndex is an index into the SHUFFLED options the client actually displayed — must
    // grade against shown_correct_index (same frozen shuffle), not the bank's raw correct_index,
    // or every answer whose shuffle actually moved the correct slot grades wrong. Falls back to
    // the raw index only for attempts predating the shuffle-freeze feature.
    const correctIndexForGrading = row.shown_correct_index ?? row.q_correct_index;

    if (selectedIndex === null) {
      skippedCount++;
    } else if (selectedIndex === correctIndexForGrading) {
      isCorrect = 1;
      correctCount++;
      score += nm.correctMarks;
    } else {
      isCorrect = 0;
      wrongCount++;
      if (nm.enabled) score -= nm.wrongPenalty;
    }

    update.run(selectedIndex, isCorrect, ans?.markedForReview ? 1 : 0, ans?.timeTakenSeconds ?? null, row.id);
  }

  db.prepare(
    `UPDATE attempts
     SET status = 'completed', finished_at = datetime('now'), score = ?, max_score = ?,
         correct_count = ?, wrong_count = ?, skipped_count = ?, time_taken_seconds = ?
     WHERE id = ?`
  ).run(score, maxScore, correctCount, wrongCount, skippedCount, timeTakenSeconds, attemptId);

  return { attemptId, score, maxScore, correctCount, wrongCount, skippedCount, totalQuestions: rows.length };
}

/** Sanitized (no correct answers) view of an attempt, for rendering the test-taking screen. */
export function getAttemptForTaking(attemptId: number): AttemptForTaking | null {
  const attempt = db.prepare("SELECT * FROM attempts WHERE id = ?").get(attemptId) as AttemptRow | undefined;
  if (!attempt) return null;
  const config = JSON.parse(attempt.config) as TestConfig;

  const rows = db
    .prepare(
      `SELECT aq.order_index, aq.section_name, aq.selected_index, aq.marked_for_review, aq.shown_options,
              q.difficulty, q.question_text, q.options
       FROM attempt_questions aq
       JOIN questions q ON q.id = aq.question_id
       WHERE aq.attempt_id = ?
       ORDER BY aq.order_index`
    )
    .all(attemptId) as {
      order_index: number;
      section_name: string | null;
      selected_index: number | null;
      marked_for_review: number;
      shown_options: string | null;
      difficulty: Difficulty;
      question_text: string;
      options: string;
    }[];

  // shown_options is null only for attempts started before the shuffle-freeze feature existed —
  // fall back to the bank's raw (unshuffled) order so old, already-in-progress attempts still work.
  const questions: ClientQuestion[] = rows.map((r) => ({
    orderIndex: r.order_index,
    sectionName: r.section_name,
    difficulty: r.difficulty,
    questionText: r.question_text,
    options: JSON.parse(r.shown_options ?? r.options),
    selectedIndex: r.selected_index,
    markedForReview: Boolean(r.marked_for_review),
  }));

  return {
    attemptId: attempt.id,
    title: attempt.title,
    mode: attempt.mode,
    status: attempt.status,
    timing: config.timing,
    sections: config.sections || null,
    negativeMarking: config.negativeMarking,
    questions,
  };
}

export function getAttemptResults(attemptId: number): AttemptResults | null {
  const attempt = db.prepare("SELECT * FROM attempts WHERE id = ?").get(attemptId) as AttemptRow | undefined;
  if (!attempt) return null;

  const rows = db
    .prepare(
      `SELECT aq.*, q.question_text, q.options, q.correct_index, q.explanation, q.subject_id, q.topic_id, q.difficulty,
              s.name as subject_name, t.name as topic_name
       FROM attempt_questions aq
       JOIN questions q ON q.id = aq.question_id
       JOIN subjects s ON s.id = q.subject_id
       JOIN topics t ON t.id = q.topic_id
       WHERE aq.attempt_id = ?
       ORDER BY aq.order_index`
    )
    .all(attemptId) as (AttemptQuestionRow & {
      question_text: string;
      options: string;
      correct_index: number;
      explanation: string | null;
      subject_id: number;
      topic_id: number;
      difficulty: Difficulty;
      subject_name: string;
      topic_name: string;
    })[];

  // Review must show the exact options/order the test-taker actually saw (shown_options), with
  // the correct answer at its shuffled position (shown_correct_index) — not the bank's raw order,
  // or the highlighted "correct" option wouldn't match what was on screen during the attempt.
  const questions: ResultQuestion[] = rows.map((r) => ({
    orderIndex: r.order_index,
    sectionName: r.section_name,
    questionText: r.question_text,
    options: JSON.parse(r.shown_options ?? r.options),
    correctIndex: r.shown_correct_index ?? r.correct_index,
    selectedIndex: r.selected_index,
    isCorrect: r.is_correct,
    explanation: r.explanation,
    subjectName: r.subject_name,
    topicName: r.topic_name,
    difficulty: r.difficulty,
    timeTakenSeconds: r.time_taken_seconds,
  }));

  const breakdown: Record<string, BreakdownEntry> = {};
  for (const q of questions) {
    for (const key of [`Subject: ${q.subjectName}`, `Topic: ${q.topicName}`, `Difficulty: ${q.difficulty}`]) {
      if (!breakdown[key]) breakdown[key] = { correct: 0, wrong: 0, skipped: 0, total: 0 };
      breakdown[key].total++;
      if (q.isCorrect === 1) breakdown[key].correct++;
      else if (q.isCorrect === 0) breakdown[key].wrong++;
      else breakdown[key].skipped++;
    }
  }

  return {
    attempt: {
      id: attempt.id,
      mode: attempt.mode,
      status: attempt.status,
      title: attempt.title,
      config: JSON.parse(attempt.config) as TestConfig,
      startedAt: attempt.started_at,
      finishedAt: attempt.finished_at,
      score: attempt.score,
      maxScore: attempt.max_score,
      correctCount: attempt.correct_count,
      wrongCount: attempt.wrong_count,
      skippedCount: attempt.skipped_count,
      totalQuestions: attempt.total_questions,
      timeTakenSeconds: attempt.time_taken_seconds,
    },
    questions,
    breakdown,
  };
}
