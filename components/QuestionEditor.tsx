"use client";

import { useState } from "react";
import { Plus, X, Save, Loader2, XCircle } from "lucide-react";
import type { BankQuestion, Difficulty, QuestionInput, Subject, Topic } from "@/lib/types";

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "super_hard", label: "Super Hard" },
];

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 10;

interface QuestionEditorProps {
  subjects: Subject[];
  topicsBySubject: Record<number, Topic[]>;
  initial?: BankQuestion | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function QuestionEditor({ subjects, topicsBySubject, initial, onClose, onSaved }: QuestionEditorProps) {
  const isEdit = Boolean(initial);
  const [subjectId, setSubjectId] = useState<number | "">(initial?.subject_id ?? subjects[0]?.id ?? "");
  const [topicId, setTopicId] = useState<number | "">(initial?.topic_id ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? "medium");
  const [questionText, setQuestionText] = useState<string>(initial?.question_text ?? "");
  const [options, setOptions] = useState<string[]>(initial?.options ?? ["", ""]);
  const [correctIndex, setCorrectIndex] = useState<number>(initial?.correct_index ?? 0);
  const [explanation, setExplanation] = useState<string>(initial?.explanation ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const topics = subjectId ? topicsBySubject[subjectId] || [] : [];

  function updateOption(idx: number, value: string) {
    setOptions((prev) => prev.map((o, i) => (i === idx ? value : o)));
  }

  function addOption() {
    setOptions((prev) => (prev.length >= MAX_OPTIONS ? prev : [...prev, ""]));
  }

  function removeOption(idx: number) {
    setOptions((prev) => {
      if (prev.length <= MIN_OPTIONS) return prev;
      const next = prev.filter((_, i) => i !== idx);
      setCorrectIndex((ci) => (ci === idx ? 0 : ci > idx ? ci - 1 : ci));
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!subjectId || !topicId) {
      setError("Pick a subject and topic.");
      return;
    }
    if (!questionText.trim()) {
      setError("Question text can't be empty.");
      return;
    }
    if (options.some((o) => !o.trim())) {
      setError("Every option needs text — remove empty ones instead of leaving them blank.");
      return;
    }

    const input: QuestionInput = {
      subjectId: Number(subjectId),
      topicId: Number(topicId),
      difficulty,
      questionText: questionText.trim(),
      options,
      correctIndex,
      explanation: explanation.trim() || null,
      source: initial?.source ?? "manual",
    };

    setSaving(true);
    try {
      const res = await fetch(isEdit ? `/api/bank/questions/${initial!.id}` : "/api/bank/questions", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Something went wrong saving the question.");
        setSaving(false);
        return;
      }
      onSaved();
      onClose();
    } catch {
      setError("Network error — please try again.");
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:p-8">
      <div className="card flex w-full max-w-2xl flex-col gap-5 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{isEdit ? "Edit Question" : "Add Question"}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--subtle-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-3">
            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value ? Number(e.target.value) : "");
                setTopicId("");
              }}
              className="input-field w-auto pr-8"
            >
              <option value="">Select subject…</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={topicId}
              onChange={(e) => setTopicId(e.target.value ? Number(e.target.value) : "")}
              disabled={!subjectId}
              className="input-field w-auto pr-8 disabled:opacity-50"
            >
              <option value="">Select topic…</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)} className="input-field w-auto pr-8">
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Question text
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              rows={3}
              className="input-field resize-y"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">
              Options — mark the correct one ({options.length}/{MAX_OPTIONS})
            </span>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctOption"
                  checked={correctIndex === idx}
                  onChange={() => setCorrectIndex(idx)}
                  aria-label={`Mark option ${idx + 1} as correct`}
                  className="accent-[var(--brand)] shrink-0"
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  placeholder={`Option ${idx + 1}`}
                  className="input-field flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeOption(idx)}
                  disabled={options.length <= MIN_OPTIONS}
                  aria-label={`Remove option ${idx + 1}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--subtle-foreground)] transition-colors hover:bg-[var(--critical-soft)] hover:text-[var(--critical)] disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addOption}
              disabled={options.length >= MAX_OPTIONS}
              className="btn btn-ghost btn-sm self-start disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add option
            </button>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Explanation <span className="font-normal text-[var(--subtle-foreground)]">(optional)</span>
            <textarea value={explanation} onChange={(e) => setExplanation(e.target.value)} rows={2} className="input-field resize-y" />
          </label>

          {error && (
            <p className="flex items-center gap-1.5 text-sm" style={{ color: "var(--critical)" }}>
              <XCircle className="h-4 w-4 shrink-0" /> {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> {isEdit ? "Save changes" : "Add question"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
