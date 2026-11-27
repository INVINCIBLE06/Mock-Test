"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, CheckCircle2, Plus } from "lucide-react";
import QuestionEditor from "./QuestionEditor";
import type { BankQuestion, Subject, Topic } from "@/lib/types";

const DIFFICULTY_STYLES: Record<string, { color: string; background: string }> = {
  easy: { color: "var(--good)", background: "var(--good-soft)" },
  medium: { color: "var(--brand-dark)", background: "var(--info-soft)" },
  hard: { color: "var(--warn)", background: "var(--warn-soft)" },
  super_hard: { color: "var(--critical)", background: "var(--critical-soft)" },
};

const DIFFICULTY_LABELS: Record<string, string> = { easy: "Easy", medium: "Medium", hard: "Hard", super_hard: "Super Hard" };

interface BankListProps {
  rows: BankQuestion[];
  subjects: Subject[];
  topicsBySubject: Record<number, Topic[]>;
  showAddTrigger?: boolean;
}

export default function BankList({ rows, subjects, topicsBySubject, showAddTrigger }: BankListProps) {
  const router = useRouter();
  const [editing, setEditing] = useState<BankQuestion | null | "new">(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  function handleSaved() {
    router.refresh();
  }

  async function handleDelete(id: number) {
    setDeletingId(id);
    try {
      await fetch(`/api/bank/questions/${id}`, { method: "DELETE" });
      router.refresh();
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  return (
    <>
      {showAddTrigger && (
        <button type="button" onClick={() => setEditing("new")} className="btn btn-primary self-start">
          <Plus className="h-4 w-4" /> Add Question
        </button>
      )}

      <div className="flex flex-col gap-3">
        {rows.length === 0 ? (
          <div className="card p-10 text-center text-sm text-[var(--subtle-foreground)]">
            No questions match the current filters.
          </div>
        ) : (
          rows.map((q, i) => (
            <div
              key={q.id}
              className="card flex flex-col gap-3 p-4 sm:p-5 fade-in-up"
              style={{ "--stagger-index": Math.min(i, 12) } as CSSProperties}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--subtle-foreground)]">
                  <span className="badge" style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}>
                    {q.subject_name}
                  </span>
                  <span className="badge" style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}>
                    {q.topic_name}
                  </span>
                  <span className="badge" style={DIFFICULTY_STYLES[q.difficulty]}>
                    {DIFFICULTY_LABELS[q.difficulty]}
                  </span>
                  <span className="badge" style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}>
                    {q.source}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditing(q)}
                    aria-label={`Edit question ${q.id}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--subtle-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  {confirmId === q.id ? (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-[var(--muted-foreground)]">Delete?</span>
                      <button
                        type="button"
                        onClick={() => handleDelete(q.id)}
                        disabled={deletingId === q.id}
                        className="btn btn-danger-soft btn-sm"
                      >
                        Yes
                      </button>
                      <button type="button" onClick={() => setConfirmId(null)} className="btn btn-secondary btn-sm">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmId(q.id)}
                      aria-label={`Delete question ${q.id}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--subtle-foreground)] transition-colors hover:bg-[var(--critical-soft)] hover:text-[var(--critical)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-relaxed">{q.question_text}</p>

              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, idx) => {
                  const correct = idx === q.correct_index;
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
                      style={
                        correct
                          ? { borderColor: "var(--good)", background: "var(--good-soft)", color: "var(--good)" }
                          : { borderColor: "var(--border-color)" }
                      }
                    >
                      <span className="font-semibold">{String.fromCharCode(65 + idx)}.</span>
                      <span className="flex-1">{opt}</span>
                      {correct && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                    </div>
                  );
                })}
              </div>

              {q.explanation && (
                <p className="text-xs text-[var(--subtle-foreground)]">
                  <span className="font-semibold">Explanation:</span> {q.explanation}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {editing && (
        <QuestionEditor
          subjects={subjects}
          topicsBySubject={topicsBySubject}
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
