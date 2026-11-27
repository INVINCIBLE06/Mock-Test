import { db } from "./db";
import type {
  StreakInfo,
  DailyGoalProgress,
  TrendPoint,
  SubjectTrend,
  TopicAccuracy,
  PersonalBestInfo,
} from "./types";

const DEFAULT_DAILY_GOAL = 20;

/** Current and longest daily-practice streak, derived from distinct calendar days that have at
 *  least one completed attempt — no separate streak-tracking table needed, it's a pure function
 *  of attempt history. A day still counts as "streak alive" if the last completed attempt was
 *  yesterday (not just today), so the streak doesn't look broken before the day is even over. */
export function getStreak(): StreakInfo {
  const rows = db
    .prepare(
      `SELECT DISTINCT date(finished_at) as day FROM attempts
       WHERE status = 'completed' AND finished_at IS NOT NULL
       ORDER BY day DESC`
    )
    .all() as { day: string }[];

  if (rows.length === 0) return { currentStreak: 0, longestStreak: 0, practicedToday: false };

  const days = rows.map((r) => r.day);
  const todayStr = new Date().toISOString().slice(0, 10);
  const practicedToday = days[0] === todayStr;

  function dayDiff(a: string, b: string): number {
    return Math.round((new Date(a + "T00:00:00Z").getTime() - new Date(b + "T00:00:00Z").getTime()) / 86400000);
  }

  let currentStreak = 0;
  const startsToday = days[0] === todayStr;
  const startsYesterday = dayDiff(todayStr, days[0]) === 1;
  if (startsToday || startsYesterday) {
    currentStreak = 1;
    for (let i = 1; i < days.length; i++) {
      if (dayDiff(days[i - 1], days[i]) === 1) currentStreak++;
      else break;
    }
  }

  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    if (dayDiff(days[i - 1], days[i]) === 1) {
      run++;
      longestStreak = Math.max(longestStreak, run);
    } else {
      run = 1;
    }
  }
  longestStreak = Math.max(longestStreak, currentStreak);

  return { currentStreak, longestStreak, practicedToday };
}

export function getDailyGoal(): number {
  const row = db.prepare("SELECT value FROM settings WHERE key = 'daily_question_goal'").get() as
    | { value: string }
    | undefined;
  const n = row ? Number(row.value) : NaN;
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_DAILY_GOAL;
}

export function setDailyGoal(goal: number): void {
  const safeGoal = Math.max(1, Math.floor(Number(goal) || DEFAULT_DAILY_GOAL));
  db.prepare("INSERT INTO settings (key, value) VALUES ('daily_question_goal', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(
    String(safeGoal)
  );
}

export function getDailyGoalProgress(): DailyGoalProgress {
  const row = db
    .prepare(
      `SELECT COALESCE(SUM(total_questions), 0) as cnt FROM attempts
       WHERE status = 'completed' AND date(finished_at) = date('now')`
    )
    .get() as { cnt: number };
  return { goal: getDailyGoal(), completedToday: row.cnt };
}

/** Overall accuracy trend across all completed attempts, in chronological order — the headline
 *  "are you improving" line chart. */
export function getOverallTrend(limit: number = 50): TrendPoint[] {
  const rows = db
    .prepare(
      `SELECT id, finished_at, correct_count, total_questions
       FROM attempts
       WHERE status = 'completed' AND total_questions > 0
       ORDER BY finished_at ASC
       LIMIT ?`
    )
    .all(limit) as { id: number; finished_at: string; correct_count: number; total_questions: number }[];

  return rows.map((r) => ({
    attemptId: r.id,
    finishedAt: r.finished_at,
    accuracy: Math.round((r.correct_count / r.total_questions) * 1000) / 10,
  }));
}

/** Per-subject accuracy trend — one small-multiple trend line per subject that has history.
 *  Accuracy = correct / total assigned (skipped questions count against you, same as every other
 *  accuracy figure in the app) — NOT correct / answered, which would make a heavily-skipped
 *  attempt look artificially strong on a per-subject basis while the attempt's own headline
 *  accuracy (getOverallTrend, from attempts.correct_count / total_questions) penalizes skips. */
export function getSubjectTrends(): SubjectTrend[] {
  const rows = db
    .prepare(
      `SELECT a.id as attempt_id, a.finished_at, s.id as subject_id, s.name as subject_name, s.slug as subject_slug,
              SUM(CASE WHEN aq.is_correct = 1 THEN 1 ELSE 0 END) as correct,
              COUNT(*) as total
       FROM attempts a
       JOIN attempt_questions aq ON aq.attempt_id = a.id
       JOIN questions q ON q.id = aq.question_id
       JOIN subjects s ON s.id = q.subject_id
       WHERE a.status = 'completed'
       GROUP BY a.id, s.id
       ORDER BY a.finished_at ASC`
    )
    .all() as {
      attempt_id: number;
      finished_at: string;
      subject_id: number;
      subject_name: string;
      subject_slug: string;
      correct: number;
      total: number;
    }[];

  const bySubject = new Map<number, SubjectTrend>();
  for (const r of rows) {
    if (!bySubject.has(r.subject_id)) {
      bySubject.set(r.subject_id, {
        subjectId: r.subject_id,
        subjectName: r.subject_name,
        subjectSlug: r.subject_slug,
        points: [],
      });
    }
    bySubject.get(r.subject_id)!.points.push({
      attemptId: r.attempt_id,
      finishedAt: r.finished_at,
      accuracy: Math.round((r.correct / r.total) * 1000) / 10,
    });
  }
  return Array.from(bySubject.values());
}

/** Accuracy per topic across all history, weakest first — powers both the "weak areas" list on
 *  the progress dashboard and the single-topic coaching callout on the results page. A minimum
 *  sample size avoids flagging a topic as "weak" off a single lucky/unlucky question. Accuracy is
 *  correct / total ASSIGNED (skipped counts against you) — see getSubjectTrends for why that
 *  matters: a topic you mostly skip shouldn't read as "strong" just because you answered a couple
 *  of easy ones correctly. Only completed attempts count — an in-progress attempt's questions are
 *  all is_correct=NULL (ungraded, not "skipped") and would otherwise wrongly drag accuracy down. */
export function getTopicAccuracy({ minAttempts = 3, limit }: { minAttempts?: number; limit?: number } = {}): TopicAccuracy[] {
  const rows = db
    .prepare(
      `SELECT t.id as topic_id, t.name as topic_name, t.slug as topic_slug,
              s.id as subject_id, s.name as subject_name, s.slug as subject_slug,
              SUM(CASE WHEN aq.is_correct = 1 THEN 1 ELSE 0 END) as correct,
              COUNT(*) as total
       FROM attempt_questions aq
       JOIN questions q ON q.id = aq.question_id
       JOIN topics t ON t.id = q.topic_id
       JOIN subjects s ON s.id = q.subject_id
       JOIN attempts a ON a.id = aq.attempt_id
       WHERE a.status = 'completed'
       GROUP BY t.id
       HAVING COUNT(*) >= ?
       ORDER BY (CAST(correct as REAL) / total) ASC`
    )
    .all(minAttempts) as {
      topic_id: number;
      topic_name: string;
      topic_slug: string;
      subject_id: number;
      subject_name: string;
      subject_slug: string;
      correct: number;
      total: number;
    }[];

  const mapped = rows.map((r) => ({
    topicId: r.topic_id,
    topicName: r.topic_name,
    topicSlug: r.topic_slug,
    subjectId: r.subject_id,
    subjectName: r.subject_name,
    subjectSlug: r.subject_slug,
    correct: r.correct,
    total: r.total,
    accuracy: Math.round((r.correct / r.total) * 1000) / 10,
  }));
  return typeof limit === "number" ? mapped.slice(0, limit) : mapped;
}

/** Whether a just-completed attempt set a new all-time-best accuracy, or improved on the
 *  immediately preceding completed attempt — drives the results page's celebratory banner. */
export function getPersonalBestInfo(attemptId: number): PersonalBestInfo {
  const current = db
    .prepare("SELECT correct_count, total_questions, finished_at FROM attempts WHERE id = ?")
    .get(attemptId) as { correct_count: number; total_questions: number; finished_at: string } | undefined;
  if (!current || !current.total_questions) {
    return { isAllTimeBest: false, improvedOnLast: false, previousBestAccuracy: null, lastAttemptAccuracy: null };
  }
  const currentAccuracy = (current.correct_count / current.total_questions) * 100;

  const priorRows = db
    .prepare(
      `SELECT correct_count, total_questions, finished_at FROM attempts
       WHERE status = 'completed' AND id != ? AND total_questions > 0
         AND finished_at <= ?
       ORDER BY finished_at ASC`
    )
    .all(attemptId, current.finished_at) as { correct_count: number; total_questions: number; finished_at: string }[];

  if (priorRows.length === 0) {
    return { isAllTimeBest: false, improvedOnLast: false, previousBestAccuracy: null, lastAttemptAccuracy: null };
  }

  const priorAccuracies = priorRows.map((r) => (r.correct_count / r.total_questions) * 100);
  const previousBestAccuracy = Math.max(...priorAccuracies);
  const lastAttemptAccuracy = priorAccuracies[priorAccuracies.length - 1];

  return {
    isAllTimeBest: currentAccuracy > previousBestAccuracy,
    improvedOnLast: currentAccuracy > lastAttemptAccuracy,
    previousBestAccuracy: Math.round(previousBestAccuracy * 10) / 10,
    lastAttemptAccuracy: Math.round(lastAttemptAccuracy * 10) / 10,
  };
}
