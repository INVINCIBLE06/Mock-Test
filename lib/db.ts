import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

// Deliberately kept OUTSIDE the project directory: Next.js's dev-mode file watcher treats any
// write under the project root as a source change, and every test attempt writes to this file —
// which was triggering a Fast Refresh (and resetting in-flight client state) on every submit.
const DATA_DIR = process.env.MOCKTEST_DATA_DIR || path.join(os.homedir(), ".mocktest-app", "data");
const DB_PATH = path.join(DATA_DIR, "mocktest.db");

if (!fs.existsSync(/* turbopackIgnore: true */ DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

declare global {
  var __mockTestRawDb: DatabaseSync | undefined;
}

// Reuse a single connection across hot-reloads in dev (Next.js re-evaluates
// modules often); stash it on globalThis so we don't open the file twice.
let rawDb = globalThis.__mockTestRawDb;

if (!rawDb) {
  rawDb = new DatabaseSync(DB_PATH);
  // Set first, before any other statement: `next build` collects page data across several
  // parallel worker processes (and a dev server may still be holding the file open), each
  // independently opening a connection and running `migrate()` — without busy_timeout already
  // active, even the very first PRAGMA below can throw SQLITE_BUSY ("database is locked")
  // instead of waiting its turn.
  rawDb.exec("PRAGMA busy_timeout = 5000;");
  rawDb.exec("PRAGMA journal_mode = WAL;");
  rawDb.exec("PRAGMA foreign_keys = ON;");
  globalThis.__mockTestRawDb = rawDb;
}

// node:sqlite returns rows as null-prototype objects, which Next.js refuses to pass as
// props from a Server Component to a Client Component ("Classes or null prototypes are
// not supported"). Normalize to plain objects here, once, so every caller gets plain data
// without having to remember to do it themselves.
function toPlain<T>(row: T): T {
  return row && typeof row === "object" ? ({ ...row } as T) : row;
}

export interface RunResult {
  lastInsertRowid: number | bigint;
  changes: number | bigint;
}

// Raw SQL results aren't statically typed here (there's no query builder/ORM) — callers cast
// `.get()`/`.all()` to the appropriate shape from lib/types.ts at each call site, the same way
// any raw-SQL access in TypeScript needs a type annotation at the point of use.
export interface PreparedStatement {
  run: (...args: unknown[]) => RunResult;
  get: (...args: unknown[]) => any;
  all: (...args: unknown[]) => any[];
}

export interface Db {
  exec: (sql: string) => void;
  prepare: (sql: string) => PreparedStatement;
}

export const db: Db = {
  exec: (sql: string) => rawDb!.exec(sql),
  prepare(sql: string): PreparedStatement {
    const stmt = rawDb!.prepare(sql);
    return {
      run: (...args: unknown[]) => stmt.run(...(args as never[])) as unknown as RunResult,
      get: (...args: unknown[]) => toPlain(stmt.get(...(args as never[]))),
      all: (...args: unknown[]) => stmt.all(...(args as never[])).map(toPlain),
    };
  },
};

export function migrate(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id),
      name TEXT NOT NULL,
      slug TEXT NOT NULL,
      UNIQUE(subject_id, slug)
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id),
      topic_id INTEGER NOT NULL REFERENCES topics(id),
      difficulty TEXT NOT NULL CHECK (difficulty IN ('easy','medium','hard','super_hard')),
      question_text TEXT NOT NULL,
      options TEXT NOT NULL,
      correct_index INTEGER NOT NULL,
      explanation TEXT,
      source TEXT NOT NULL DEFAULT 'seed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_questions_lookup ON questions(subject_id, topic_id, difficulty);

    CREATE TABLE IF NOT EXISTS presets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      config TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mode TEXT NOT NULL,
      title TEXT NOT NULL,
      config TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'in_progress',
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      finished_at TEXT,
      score REAL,
      max_score REAL,
      correct_count INTEGER,
      wrong_count INTEGER,
      skipped_count INTEGER,
      total_questions INTEGER NOT NULL,
      time_taken_seconds INTEGER
    );

    CREATE TABLE IF NOT EXISTS attempt_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      attempt_id INTEGER NOT NULL REFERENCES attempts(id),
      question_id INTEGER NOT NULL REFERENCES questions(id),
      order_index INTEGER NOT NULL,
      section_name TEXT,
      selected_index INTEGER,
      is_correct INTEGER,
      marked_for_review INTEGER NOT NULL DEFAULT 0,
      time_taken_seconds INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_attempt_questions_attempt ON attempt_questions(attempt_id);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Added after the initial schema — ALTER TABLE ADD COLUMN has no "IF NOT EXISTS" guard in
  // SQLite, so each is wrapped individually; "duplicate column name" is the expected/ignorable
  // error on every run after the first.
  const columnMigrations = [
    "ALTER TABLE attempt_questions ADD COLUMN shown_options TEXT",
    "ALTER TABLE attempt_questions ADD COLUMN shown_correct_index INTEGER",
  ];
  for (const sql of columnMigrations) {
    try {
      db.exec(sql);
    } catch (err) {
      if (!(err instanceof Error) || !/duplicate column name/i.test(err.message)) throw err;
    }
  }

  db.exec("CREATE INDEX IF NOT EXISTS idx_attempt_questions_question ON attempt_questions(question_id);");
}

migrate();
