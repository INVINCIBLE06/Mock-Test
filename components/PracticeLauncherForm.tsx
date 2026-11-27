"use client";

import { useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  SlidersHorizontal,
  Hash,
  BarChart3,
  Clock,
  Percent,
  Plus,
  Trash2,
  AlertCircle,
  Loader2,
  PlayCircle,
} from "lucide-react";
import type { Difficulty, DifficultyPlan, TimingType, TestConfig } from "@/lib/types";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "super_hard"];

function difficultyLabel(d: Difficulty): string {
  return d.replace("_", " ");
}

function pillClass(active: boolean): string {
  return `flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm cursor-pointer transition-colors ${
    active
      ? "border-[var(--brand)] bg-[var(--info-soft)] text-[var(--brand-dark)] font-medium"
      : "border-[var(--border-color)] text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]"
  }`;
}

// Editing shape for one difficulty band row: `count` tracks the raw (possibly empty/partial)
// string from the number input while the user is typing, same as the other numeric fields below;
// it's coerced with Number(...) only when computing totals or submitting. Not lib/types.ts's
// DifficultyBand (there `count` is already a finalized number) — this is the pre-submit draft.
interface BandDraft {
  difficulty: Difficulty;
  count: number | string;
}

interface Props {
  subjectId: number;
  topicIds?: number[];
  title: string;
  backHref?: string;
}

// Shape of the /api/start-test POST response actually read here: just the two fields this
// component touches. Not lib/types.ts's StartTestResponse because that type doesn't carry the
// error field the route sends on failure, and the rest of a successful payload (questions,
// timing, etc.) is consumed by the /test/[id] page instead of here.
interface StartTestApiResponse {
  error?: string;
  attemptId?: number;
}

export default function PracticeLauncherForm({ subjectId, topicIds = [], title, backHref }: Props) {
  const router = useRouter();

  const [totalQuestions, setTotalQuestions] = useState<number | string>(20);
  const [difficultyPlan, setDifficultyPlan] = useState<DifficultyPlan>("single");
  const [singleDifficulty, setSingleDifficulty] = useState<Difficulty>("medium");
  const [bands, setBands] = useState<BandDraft[]>([{ difficulty: "easy", count: 10 }]);

  const [timingType, setTimingType] = useState<TimingType>("none");
  const [totalMinutes, setTotalMinutes] = useState<number | string>(20);
  const [perQuestionSeconds, setPerQuestionSeconds] = useState<number | string>(60);

  const [negativeMarkingEnabled, setNegativeMarkingEnabled] = useState(false);
  const [correctMarks, setCorrectMarks] = useState<number | string>(1);
  const [wrongPenalty, setWrongPenalty] = useState<number | string>(0.25);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bandsTotal = useMemo(() => bands.reduce((sum, b) => sum + (Number(b.count) || 0), 0), [bands]);
  const bandsMatch = difficultyPlan !== "bands" || (bandsTotal === Number(totalQuestions) && bandsTotal > 0);

  function addBand(): void {
    setBands((prev) => [...prev, { difficulty: "easy", count: 0 }]);
  }

  function updateBand(index: number, patch: Partial<BandDraft>): void {
    setBands((prev) => prev.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  }

  function removeBand(index: number): void {
    setBands((prev) => prev.filter((_, i) => i !== index));
  }

  const canSubmit =
    !loading &&
    Number(totalQuestions) > 0 &&
    (difficultyPlan !== "bands" || bandsMatch);

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);

    const config: TestConfig = {
      mode: topicIds.length > 0 ? "topic" : "subject",
      title,
      subjectIds: [subjectId],
      topicIds,
      totalQuestions: Number(totalQuestions),
      difficultyPlan,
      singleDifficulty: difficultyPlan === "single" ? singleDifficulty : undefined,
      bands: difficultyPlan === "bands" ? bands.map((b) => ({ difficulty: b.difficulty, count: Number(b.count) })) : undefined,
      timing:
        timingType === "total"
          ? { type: "total", totalSeconds: Number(totalMinutes) * 60 }
          : timingType === "per_question"
          ? { type: "per_question", perQuestionSeconds: Number(perQuestionSeconds) }
          : { type: "none" },
      negativeMarking: {
        enabled: negativeMarkingEnabled,
        correctMarks: Number(correctMarks),
        wrongPenalty: Number(wrongPenalty),
      },
    };

    try {
      const res = await fetch("/api/start-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data: StartTestApiResponse = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Could not start the test. Please try again.");
        setLoading(false);
        return;
      }
      router.push(`/test/${data.attemptId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card flex flex-col gap-8 p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4 pb-6 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-3">
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
            style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
          >
            <SlidersHorizontal className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 className="font-semibold text-lg leading-tight">{title}</h2>
            <p className="text-xs text-[var(--subtle-foreground)] mt-0.5">Configure your practice set</p>
          </div>
        </div>
        {backHref && (
          <Link href={backHref} className="btn btn-ghost btn-sm shrink-0">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        )}
      </div>

      {/* Total question count */}
      <div className="flex flex-col gap-1.5">
        <label className="section-label flex items-center gap-1.5" htmlFor="totalQuestions">
          <Hash className="h-3.5 w-3.5" /> Total questions
        </label>
        <input
          id="totalQuestions"
          type="number"
          min={1}
          max={200}
          value={totalQuestions}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setTotalQuestions(e.target.value)}
          className="input-field w-32"
        />
      </div>

      {/* Difficulty plan */}
      <div className="flex flex-col gap-3">
        <p className="section-label flex items-center gap-1.5">
          <BarChart3 className="h-3.5 w-3.5" /> Difficulty
        </p>
        <div className="flex gap-2 flex-wrap">
          <label className={pillClass(difficultyPlan === "single")}>
            <input
              type="radio"
              name="difficultyPlan"
              checked={difficultyPlan === "single"}
              onChange={() => setDifficultyPlan("single")}
              className="accent-[var(--brand)]"
            />
            Single level
          </label>
          <label className={pillClass(difficultyPlan === "random")}>
            <input
              type="radio"
              name="difficultyPlan"
              checked={difficultyPlan === "random"}
              onChange={() => setDifficultyPlan("random")}
              className="accent-[var(--brand)]"
            />
            Random mix
          </label>
          <label className={pillClass(difficultyPlan === "bands")}>
            <input
              type="radio"
              name="difficultyPlan"
              checked={difficultyPlan === "bands"}
              onChange={() => setDifficultyPlan("bands")}
              className="accent-[var(--brand)]"
            />
            Bands
          </label>
        </div>

        {difficultyPlan === "single" && (
          <select
            value={singleDifficulty}
            onChange={(e: ChangeEvent<HTMLSelectElement>) => setSingleDifficulty(e.target.value as Difficulty)}
            className="input-field w-44"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d} className="text-black">
                {difficultyLabel(d)}
              </option>
            ))}
          </select>
        )}

        {difficultyPlan === "bands" && (
          <div className="flex flex-col gap-2.5 bg-[var(--surface-muted)] rounded-xl p-4">
            {bands.map((band, index) => (
              <div key={index} className="flex items-center gap-2">
                <select
                  value={band.difficulty}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) => updateBand(index, { difficulty: e.target.value as Difficulty })}
                  className="input-field py-1.5"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d} className="text-black">
                      {difficultyLabel(d)}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  value={band.count}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => updateBand(index, { count: e.target.value })}
                  className="input-field w-24 py-1.5"
                />
                <button
                  type="button"
                  onClick={() => removeBand(index)}
                  disabled={bands.length <= 1}
                  className="btn btn-ghost btn-sm disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ color: "var(--critical)" }}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            ))}
            <button type="button" onClick={addBand} className="btn btn-secondary btn-sm self-start">
              <Plus className="h-3.5 w-3.5" /> Add band
            </button>
            <p
              className="text-xs"
              style={{ color: bandsMatch ? "var(--subtle-foreground)" : "var(--critical)" }}
            >
              Total in bands: {bandsTotal} / {totalQuestions}
              {!bandsMatch && " — must match total questions"}
            </p>
          </div>
        )}
      </div>

      {/* Timing */}
      <div className="flex flex-col gap-3">
        <p className="section-label flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" /> Timing
        </p>
        <div className="flex gap-2 flex-wrap">
          <label className={pillClass(timingType === "none")}>
            <input
              type="radio"
              name="timingType"
              checked={timingType === "none"}
              onChange={() => setTimingType("none")}
              className="accent-[var(--brand)]"
            />
            No timer
          </label>
          <label className={pillClass(timingType === "total")}>
            <input
              type="radio"
              name="timingType"
              checked={timingType === "total"}
              onChange={() => setTimingType("total")}
              className="accent-[var(--brand)]"
            />
            Total time for the test
          </label>
          <label className={pillClass(timingType === "per_question")}>
            <input
              type="radio"
              name="timingType"
              checked={timingType === "per_question"}
              onChange={() => setTimingType("per_question")}
              className="accent-[var(--brand)]"
            />
            Per-question timer
          </label>
        </div>

        {timingType === "total" && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              value={totalMinutes}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setTotalMinutes(e.target.value)}
              className="input-field w-24"
            />
            <span className="text-sm text-[var(--muted-foreground)]">minutes</span>
          </div>
        )}

        {timingType === "per_question" && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={perQuestionSeconds}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setPerQuestionSeconds(e.target.value)}
                className="input-field w-24"
              />
              <span className="text-sm text-[var(--muted-foreground)]">seconds per question</span>
            </div>
            <p className="text-xs text-[var(--subtle-foreground)]">
              e.g. set this to 10 seconds for a speed-math drill
            </p>
          </div>
        )}
      </div>

      {/* Negative marking */}
      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer w-fit">
          <input
            type="checkbox"
            checked={negativeMarkingEnabled}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setNegativeMarkingEnabled(e.target.checked)}
            className="h-4 w-4 accent-[var(--brand)]"
          />
          <Percent className="h-4 w-4 text-[var(--subtle-foreground)]" />
          Negative marking
        </label>
        {negativeMarkingEnabled && (
          <div className="flex gap-4 flex-wrap bg-[var(--surface-muted)] rounded-xl p-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--muted-foreground)]">Marks per correct answer</label>
              <input
                type="number"
                step="0.25"
                min={0}
                value={correctMarks}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setCorrectMarks(e.target.value)}
                className="input-field w-28"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-[var(--muted-foreground)]">Penalty per wrong answer</label>
              <input
                type="number"
                step="0.25"
                min={0}
                value={wrongPenalty}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setWrongPenalty(e.target.value)}
                className="input-field w-28"
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-sm" style={{ color: "var(--critical)" }}>
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <button type="submit" disabled={!canSubmit} className="btn btn-primary self-start">
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Starting...
          </>
        ) : (
          <>
            <PlayCircle className="h-4 w-4" /> Start Practice
          </>
        )}
      </button>
    </form>
  );
}
