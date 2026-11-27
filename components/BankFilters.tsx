"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import type { Subject, Topic, Difficulty, QuestionSource } from "@/lib/types";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "super_hard"];
const DIFFICULTY_LABELS: Record<Difficulty, string> = { easy: "Easy", medium: "Medium", hard: "Hard", super_hard: "Super Hard" };
const SOURCES: QuestionSource[] = ["seed", "calc_drill", "ai", "pdf_import", "manual", "current_affairs"];
const SOURCE_LABELS: Record<QuestionSource, string> = {
  seed: "Seed",
  calc_drill: "Calculation Drill",
  ai: "AI Generated",
  pdf_import: "PDF Import",
  manual: "Manual",
  current_affairs: "Current Affairs",
};

interface Props {
  subjects: Subject[];
  topicsBySubject: Record<number, Topic[]>;
  subjectId: number | null;
  topicId: number | null;
  difficulty: Difficulty | null;
  source: QuestionSource | null;
  search: string | null;
}

type NavigatePatch = Record<string, string | null>;

export default function BankFilters({ subjects, topicsBySubject, subjectId, topicId, difficulty, source, search }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const topics = subjectId ? topicsBySubject[subjectId] || [] : [];

  function navigate(patch: NavigatePatch) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === "") params.delete(key);
      else params.set(key, String(value));
    }
    params.delete("page"); // any filter change resets pagination
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="card flex flex-col gap-3 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <select
          value={subjectId || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => navigate({ subject: e.target.value || null, topic: null })}
          className="input-field w-auto pr-8"
        >
          <option value="">All subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={topicId || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => navigate({ topic: e.target.value || null })}
          disabled={!subjectId}
          className="input-field w-auto pr-8 disabled:opacity-50"
        >
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={difficulty || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => navigate({ difficulty: e.target.value || null })}
          className="input-field w-auto pr-8"
        >
          <option value="">All difficulties</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {DIFFICULTY_LABELS[d]}
            </option>
          ))}
        </select>

        <select
          value={source || ""}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => navigate({ source: e.target.value || null })}
          className="input-field w-auto pr-8"
        >
          <option value="">All sources</option>
          {SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--subtle-foreground)]" />
        <input
          type="text"
          defaultValue={search || ""}
          placeholder="Search question text…"
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") navigate({ search: e.currentTarget.value || null });
          }}
          onBlur={(e: React.FocusEvent<HTMLInputElement>) => navigate({ search: e.currentTarget.value || null })}
          className="input-field w-full pl-9"
        />
      </div>
    </div>
  );
}
