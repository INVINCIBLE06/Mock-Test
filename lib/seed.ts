import { db, migrate } from "./db";
import { SUBJECTS, TOPICS, QUESTIONS } from "./seedData";
import { CALCULATION_DRILLS } from "./calculationDrills";
import { Subject, Topic } from "./types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Shape of a bare `SELECT COUNT(*) as cnt ...` row — not part of the shared domain model in
// lib/types.ts, so it gets its own tiny local type rather than reusing/forcing an unrelated one.
interface CountRow {
  cnt: number;
}

export interface SeedResult {
  subjects: number;
  topics: number;
  questionsInserted: number;
  calcQuestionsInserted: number;
  skipped: boolean;
}

export function seed(): SeedResult {
  migrate();

  const subjectIdBySlug: Record<string, number> = {};
  const insertSubject = db.prepare("INSERT OR IGNORE INTO subjects (name, slug) VALUES (?, ?)");
  const getSubject = db.prepare("SELECT id FROM subjects WHERE slug = ?");
  for (const s of SUBJECTS) {
    insertSubject.run(s.name, s.slug);
    subjectIdBySlug[s.slug] = (getSubject.get(s.slug) as Pick<Subject, "id">).id;
  }

  const topicIdByKey: Record<string, number> = {}; // `${subjectSlug}::${topicName}` -> id
  const insertTopic = db.prepare("INSERT OR IGNORE INTO topics (subject_id, name, slug) VALUES (?, ?, ?)");
  const getTopic = db.prepare("SELECT id FROM topics WHERE subject_id = ? AND slug = ?");
  for (const [subjectSlug, topicNames] of Object.entries(TOPICS)) {
    const subjectId = subjectIdBySlug[subjectSlug];
    for (const topicName of topicNames) {
      const slug = slugify(topicName);
      insertTopic.run(subjectId, topicName, slug);
      topicIdByKey[`${subjectSlug}::${topicName}`] = (getTopic.get(subjectId, slug) as Pick<Topic, "id">).id;
    }
  }

  // Gated per-topic (not a single global flag) so adding a new drill later backfills just that
  // topic on next server start, without needing to touch or re-seed the others.
  const mathsSubjectId = subjectIdBySlug["maths"];
  const insertCalcQuestion = db.prepare(`
    INSERT INTO questions (subject_id, topic_id, difficulty, question_text, options, correct_index, explanation, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'calc_drill')
  `);
  const countCalcForTopic = db.prepare("SELECT COUNT(*) as cnt FROM questions WHERE topic_id = ? AND source = 'calc_drill'");
  let calcInserted = 0;
  db.exec("BEGIN");
  try {
    for (const drill of CALCULATION_DRILLS) {
      const topicId = topicIdByKey[`maths::${drill.topicName}`];
      if (!topicId || (countCalcForTopic.get(topicId) as CountRow).cnt > 0) continue;
      for (const q of drill.generate()) {
        insertCalcQuestion.run(mathsSubjectId, topicId, q.difficulty, q.question_text, JSON.stringify(q.options), q.correct_index, q.explanation);
        calcInserted++;
      }
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  // Gated per-subject (not one global flag) — the same reasoning as the calc-drill gate above:
  // adding a brand-new subject's seed questions later (e.g. a new specialist-officer subject)
  // should backfill just that subject on next server start, without re-touching subjects that
  // were already seeded, and without a stale global flag blocking it forever.
  const countSeedForSubject = db.prepare("SELECT COUNT(*) as cnt FROM questions WHERE subject_id = ? AND source = 'seed'");
  const insertQuestion = db.prepare(`
    INSERT INTO questions (subject_id, topic_id, difficulty, question_text, options, correct_index, explanation, source)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'seed')
  `);

  // Computed once, up front — checking this lazily inside the insert loop would be
  // self-defeating: the moment this subject's first row is inserted, a live re-check would see
  // its own just-inserted row and immediately (wrongly) gate off the rest of that same subject.
  const alreadySeededSubjectIds = new Set<number>();
  for (const subjectId of new Set(Object.values(subjectIdBySlug))) {
    if ((countSeedForSubject.get(subjectId) as CountRow).cnt > 0) alreadySeededSubjectIds.add(subjectId);
  }

  let inserted = 0;
  db.exec("BEGIN");
  try {
    for (const q of QUESTIONS) {
      const subjectId = subjectIdBySlug[q.subject];
      const topicId = topicIdByKey[`${q.subject}::${q.topic}`];
      if (!subjectId || !topicId) continue;
      if (alreadySeededSubjectIds.has(subjectId)) continue;
      insertQuestion.run(subjectId, topicId, q.difficulty, q.question_text, JSON.stringify(q.options), q.correct_index, q.explanation);
      inserted++;
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  return {
    subjects: SUBJECTS.length,
    topics: Object.keys(topicIdByKey).length,
    questionsInserted: inserted,
    calcQuestionsInserted: calcInserted,
    skipped: inserted === 0,
  };
}
