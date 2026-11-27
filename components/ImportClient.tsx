"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import {
  UploadCloud,
  FileText,
  X,
  Loader2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Subject, Difficulty, ImportRow } from "@/lib/types";

// Raw shape of one entry in the PDF-import API response's `questions` array. Not one of the
// canonical shapes in lib/types.ts (those are keyed by subjectId/topicId as numbers once
// committed; this is the pre-commit, still-editable, AI-suggested shape with a string subjectId).
interface ExtractedQuestion {
  subjectId?: number | string | null;
  suggestedSubject?: string | null;
  topicName?: string;
  difficulty?: string;
  questionText?: string;
  options?: string[];
  correctIndex?: number;
  explanation?: string | null;
}

interface PdfImportResponse {
  error?: string;
  text?: string;
  aiAvailable?: boolean;
  message?: string;
  questions?: ExtractedQuestion[];
}

interface CommitResponse {
  error?: string;
  inserted?: number;
}

// One editable row in the review table: the ImportRow fields plus the UI-only bookkeeping
// (id/included/committed/suggestedSubject) that never leaves this component.
interface Row extends ImportRow {
  id: string;
  included: boolean;
  committed: boolean;
  suggestedSubject: string | null;
  explanation: string;
}

interface UploadResult {
  text: string;
  aiAvailable: boolean;
  message: string;
}

interface CommitPayloadItem {
  subjectId: number;
  topicName: string;
  difficulty: Difficulty;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "super_hard", label: "Super Hard" },
];

let rowSeq = 0;
function nextRowId(): string {
  rowSeq += 1;
  return `row-${rowSeq}`;
}

function makeRow(q: ExtractedQuestion): Row {
  const options =
    Array.isArray(q.options) && q.options.length === 4 ? [...q.options] : ["", "", "", ""];
  return {
    id: nextRowId(),
    included: true,
    committed: false,
    subjectId: q.subjectId != null ? String(q.subjectId) : "",
    suggestedSubject: q.suggestedSubject || null,
    topicName: q.topicName || "",
    difficulty: (DIFFICULTIES.some((d) => d.value === q.difficulty)
      ? q.difficulty
      : "medium") as Difficulty,
    questionText: q.questionText || "",
    options,
    correctIndex: typeof q.correctIndex === "number" ? q.correctIndex : 0,
    explanation: q.explanation || "",
  };
}

function Spinner() {
  return <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />;
}

interface InlineNoteProps {
  tone: "critical" | "good" | "warn";
  icon: LucideIcon;
  children: React.ReactNode;
}

function InlineNote({ tone, icon: Icon, children }: InlineNoteProps) {
  const color = { critical: "var(--critical)", good: "var(--good)", warn: "var(--warn)" }[tone];
  return (
    <p className="text-sm flex items-start gap-1.5" style={{ color }}>
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <span>{children}</span>
    </p>
  );
}

interface Props {
  subjects: Subject[];
}

export default function ImportClient({ subjects }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null); // { text, aiAvailable, message }
  const [rows, setRows] = useState<Row[]>([]);

  const [commitLoading, setCommitLoading] = useState(false);
  const [commitError, setCommitError] = useState<string | null>(null);
  const [commitMessage, setCommitMessage] = useState<string | null>(null);
  // `commitLoading` is async React state, so it can't stop a double-click from both entering
  // handleCommit before a re-render disables the button — the ref is checked synchronously.
  const committingRef = useRef(false);

  function pickFile(f: File | null | undefined): void {
    if (!f) return;
    const isPdf = f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setUploadError("Please choose a PDF file.");
      return;
    }
    setUploadError(null);
    setFile(f);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>): void {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    pickFile(f);
  }

  function clearFile(): void {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleUpload(): Promise<void> {
    if (!file) {
      setUploadError("Choose a PDF file first.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    setResult(null);
    setRows([]);
    setCommitError(null);
    setCommitMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/import/pdf", { method: "POST", body: formData });
      const data: PdfImportResponse = await res.json();
      if (!res.ok || data.error) {
        setUploadError(data.error || "Could not process that PDF. Please try again.");
        return;
      }
      setResult({ text: data.text || "", aiAvailable: !!data.aiAvailable, message: data.message || "" });
      if (data.aiAvailable) {
        setRows((data.questions || []).map(makeRow));
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Something went wrong uploading the file.");
    } finally {
      setUploading(false);
    }
  }

  function updateRow(id: string, patch: Partial<Row>): void {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function updateOption(id: string, index: number, value: string): void {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const options = [...r.options];
        options[index] = value;
        return { ...r, options };
      })
    );
  }

  function toggleAll(checked: boolean): void {
    setRows((prev) => prev.map((r) => (r.committed ? r : { ...r, included: checked })));
  }

  async function handleCommit(): Promise<void> {
    if (committingRef.current) return;
    committingRef.current = true;
    setCommitError(null);
    setCommitMessage(null);

    const payload: CommitPayloadItem[] = rows
      .filter((r) => r.included && !r.committed && r.subjectId)
      .map((r) => ({
        subjectId: Number(r.subjectId),
        topicName: (r.topicName || "").trim() || "General",
        difficulty: r.difficulty,
        questionText: r.questionText,
        options: r.options,
        correctIndex: r.correctIndex,
        explanation: r.explanation,
      }));

    if (payload.length === 0) {
      setCommitError(
        "Select at least one question and make sure it has a subject chosen before committing."
      );
      committingRef.current = false;
      return;
    }

    setCommitLoading(true);
    try {
      const res = await fetch("/api/import/commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: payload }),
      });
      const data: CommitResponse = await res.json();
      if (!res.ok || data.error) {
        setCommitError(data.error || "Could not commit questions. Please try again.");
        return;
      }

      const committedIds = new Set(
        rows.filter((r) => r.included && !r.committed && r.subjectId).map((r) => r.id)
      );
      setRows((prev) =>
        prev.map((r) => (committedIds.has(r.id) ? { ...r, committed: true, included: false } : r))
      );
      setCommitMessage(
        `Inserted ${data.inserted} question${data.inserted === 1 ? "" : "s"} into the question bank.`
      );
    } catch (err) {
      setCommitError(err instanceof Error ? err.message : "Something went wrong committing questions.");
    } finally {
      setCommitLoading(false);
      committingRef.current = false;
    }
  }

  const selectableRows = rows.filter((r) => !r.committed);
  const allSelected = selectableRows.length > 0 && selectableRows.every((r) => r.included);
  const selectedCount = rows.filter((r) => r.included && !r.committed).length;

  return (
    <div className="flex flex-col gap-8">
      <section className="card flex flex-col gap-4 p-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          className={`rounded-2xl border-2 border-dashed p-10 flex flex-col items-center justify-center gap-3 text-center cursor-pointer transition-all ${
            dragActive
              ? "border-[var(--brand)] bg-[var(--info-soft)]"
              : "border-[var(--border-strong)] bg-[var(--surface-muted)] hover:bg-[var(--border-color)]"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e: ChangeEvent<HTMLInputElement>) => pickFile(e.target.files?.[0])}
          />
          <span
            className="flex h-14 w-14 items-center justify-center rounded-2xl transition-colors"
            style={{
              background: dragActive ? "var(--brand)" : "var(--surface)",
              color: dragActive ? "white" : "var(--subtle-foreground)",
            }}
          >
            <UploadCloud className="h-7 w-7" strokeWidth={1.75} />
          </span>
          {file ? (
            <span className="flex items-center gap-2 font-medium text-sm">
              <FileText className="h-4 w-4 shrink-0" style={{ color: "var(--brand)" }} />
              {file.name}
            </span>
          ) : (
            <p className="font-semibold text-sm sm:text-base">
              Drag &amp; drop a PDF here, or click to choose a file
            </p>
          )}
          <p className="text-xs text-[var(--subtle-foreground)]">PDF files only</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleUpload}
            disabled={!file || uploading}
            className="btn btn-primary"
          >
            {uploading ? <Spinner /> : <UploadCloud className="h-4 w-4" />}
            {uploading ? "Extracting…" : "Upload & Extract"}
          </button>
          {file && !uploading && (
            <button type="button" onClick={clearFile} className="btn btn-ghost btn-sm">
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
          {uploading && (
            <span className="text-sm text-[var(--muted-foreground)]">
              Extracting text and classifying questions — this can take a little while for longer PDFs.
            </span>
          )}
        </div>

        {uploadError && <InlineNote tone="critical" icon={AlertCircle}>{uploadError}</InlineNote>}
      </section>

      {result && !result.aiAvailable && (
        <section className="flex flex-col gap-3">
          <div
            className="rounded-2xl border p-4 flex items-start gap-3 text-sm"
            style={{
              borderColor: "color-mix(in srgb, var(--warn) 45%, transparent)",
              background: "var(--warn-soft)",
            }}
          >
            <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "var(--warn)" }} />
            <div className="flex flex-col gap-1">
              <p className="font-semibold" style={{ color: "var(--warn)" }}>
                AI classification is not configured
              </p>
              <p className="text-[var(--foreground)]">{result.message}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="section-label">Extracted text (fallback)</h2>
            <pre className="rounded-xl border border-[var(--border-color)] bg-[var(--surface-muted)] text-[var(--foreground)] p-4 text-xs overflow-auto max-h-96 whitespace-pre-wrap font-mono">
              {result.text}
            </pre>
          </div>
        </section>
      )}

      {result && result.aiAvailable && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold">
              Review extracted questions
              {rows.length > 0 && (
                <span className="text-[var(--subtle-foreground)] font-normal text-sm ml-2">
                  ({rows.length} found)
                </span>
              )}
            </h2>
            {rows.length > 0 && (
              <label className="flex items-center gap-2 text-sm cursor-pointer select-none px-3 py-1.5 rounded-lg hover:bg-[var(--surface-muted)] transition-colors">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => toggleAll(e.target.checked)}
                  className="h-4 w-4 rounded cursor-pointer"
                  style={{ accentColor: "var(--brand)" }}
                />
                <span className="font-medium text-[var(--muted-foreground)]">Select all / none</span>
              </label>
            )}
          </div>

          {rows.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              No questions could be identified in this PDF. Try a different file, or check the extracted
              text below.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {rows.map((row, idx) => (
                <QuestionRow
                  key={row.id}
                  row={row}
                  index={idx}
                  subjects={subjects}
                  onChange={(patch) => updateRow(row.id, patch)}
                  onOptionChange={(i, v) => updateOption(row.id, i, v)}
                />
              ))}
            </div>
          )}

          {rows.length > 0 && (
            <div
              className="flex flex-col gap-3 sticky bottom-0 z-10 pt-4 pb-5 border-t backdrop-blur"
              style={{
                background: "color-mix(in srgb, var(--background) 92%, transparent)",
                borderColor: "var(--border-color)",
              }}
            >
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={handleCommit}
                  disabled={commitLoading}
                  className="btn btn-primary"
                >
                  {commitLoading ? <Spinner /> : <CheckSquare className="h-4 w-4" />}
                  {commitLoading ? "Committing…" : "Commit Selected"}
                </button>
                <span className="badge" style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}>
                  {selectedCount} selected
                </span>
              </div>
              {commitError && <InlineNote tone="critical" icon={AlertCircle}>{commitError}</InlineNote>}
              {commitMessage && <InlineNote tone="good" icon={CheckCircle2}>{commitMessage}</InlineNote>}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

interface QuestionRowProps {
  row: Row;
  index: number;
  subjects: Subject[];
  onChange: (patch: Partial<Row>) => void;
  onOptionChange: (index: number, value: string) => void;
}

function QuestionRow({ row, index, subjects, onChange, onOptionChange }: QuestionRowProps) {
  const needsSubject = !row.subjectId;
  const radioName = `correct-${row.id}`;
  const disabled = row.committed;

  const borderLeftColor = row.committed
    ? "var(--good)"
    : needsSubject
    ? "var(--warn)"
    : "var(--border-color)";
  const cardBackground = row.committed
    ? "var(--surface-muted)"
    : needsSubject
    ? "var(--warn-soft)"
    : "var(--surface)";

  return (
    <div
      className={`card flex flex-col gap-4 p-5 transition-all ${row.committed ? "opacity-70" : ""}`}
      style={{ borderLeft: `4px solid ${borderLeftColor}`, background: cardBackground }}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <input
            type="checkbox"
            checked={row.included}
            disabled={disabled}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onChange({ included: e.target.checked })}
            className="h-4 w-4 rounded cursor-pointer disabled:cursor-not-allowed"
            style={{ accentColor: "var(--brand)" }}
          />
          <span className="font-semibold text-sm">Question {index + 1}</span>
          {row.committed && (
            <span className="badge" style={{ background: "var(--good-soft)", color: "var(--good)" }}>
              <CheckCircle2 className="h-3 w-3" /> Committed
            </span>
          )}
          {!row.committed && needsSubject && (
            <span className="badge" style={{ background: "var(--warn-soft)", color: "var(--warn)" }}>
              <AlertTriangle className="h-3 w-3" /> Choose a subject
            </span>
          )}
        </div>
        {row.suggestedSubject && (
          <span
            className="badge"
            style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}
          >
            <Sparkles className="h-3 w-3" /> AI suggested: {row.suggestedSubject}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Subject</span>
          <div className="relative">
            <select
              value={row.subjectId}
              disabled={disabled}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange({ subjectId: e.target.value })}
              className="input-field w-full appearance-none pr-8 disabled:opacity-60"
            >
              <option value="">Choose subject…</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--subtle-foreground)]" />
          </div>
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Topic</span>
          <input
            type="text"
            value={row.topicName}
            disabled={disabled}
            onChange={(e: ChangeEvent<HTMLInputElement>) => onChange({ topicName: e.target.value })}
            className="input-field w-full disabled:opacity-60"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-xs font-medium text-[var(--muted-foreground)]">Difficulty</span>
          <div className="relative">
            <select
              value={row.difficulty}
              disabled={disabled}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                onChange({ difficulty: e.target.value as Difficulty })
              }
              className="input-field w-full appearance-none pr-8 disabled:opacity-60"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--subtle-foreground)]" />
          </div>
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-xs font-medium text-[var(--muted-foreground)]">Question text</span>
        <textarea
          value={row.questionText}
          disabled={disabled}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange({ questionText: e.target.value })}
          rows={2}
          className="input-field w-full disabled:opacity-60"
        />
      </label>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-[var(--muted-foreground)]">
          Options — select the correct one
        </span>
        <div className="flex flex-col gap-2">
          {row.options.map((opt, i) => {
            const isCorrect = row.correctIndex === i;
            return (
              <label
                key={i}
                className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all ${
                  disabled ? "cursor-not-allowed" : "cursor-pointer"
                }`}
                style={{
                  borderColor: isCorrect ? "var(--good)" : "var(--border-color)",
                  background: isCorrect ? "var(--good-soft)" : "var(--surface)",
                }}
              >
                <input
                  type="radio"
                  name={radioName}
                  checked={isCorrect}
                  disabled={disabled}
                  onChange={() => onChange({ correctIndex: i })}
                  className="h-4 w-4 shrink-0"
                  style={{ accentColor: "var(--good)" }}
                  aria-label={`Mark option ${i + 1} as correct`}
                />
                <input
                  type="text"
                  value={opt}
                  disabled={disabled}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => onOptionChange(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  className="input-field flex-1 border-0 bg-transparent p-0"
                />
                {isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: "var(--good)" }} />
                )}
              </label>
            );
          })}
        </div>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="text-xs font-medium text-[var(--muted-foreground)]">Explanation</span>
        <textarea
          value={row.explanation}
          disabled={disabled}
          onChange={(e: ChangeEvent<HTMLTextAreaElement>) => onChange({ explanation: e.target.value })}
          rows={2}
          className="input-field w-full disabled:opacity-60"
        />
      </label>
    </div>
  );
}
