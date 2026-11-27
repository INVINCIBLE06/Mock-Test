"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clock,
  Hourglass,
  Flag,
  Eraser,
  ChevronLeft,
  ChevronRight,
  Send,
  SkipForward,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type { AttemptForTaking, Difficulty, ExamSectionSummary } from "@/lib/types";

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  super_hard: "Super Hard",
};
const DIFFICULTY_STYLES: Record<Difficulty, { color: string; background: string }> = {
  easy: { color: "var(--good)", background: "var(--good-soft)" },
  medium: { color: "var(--brand-dark)", background: "var(--info-soft)" },
  hard: { color: "var(--warn)", background: "var(--warn-soft)" },
  super_hard: { color: "var(--critical)", background: "var(--critical-soft)" },
};

// Local shapes that aren't part of the shared lib/types.ts domain model: `Answer` is this
// component's own in-progress editing state (not the server's SubmitAnswer/ClientQuestion
// shapes), and `SectionRange` is a derived/computed view over ExamSectionSummary.
interface Answer {
  selectedIndex: number | null;
  markedForReview: boolean;
  timeTakenSeconds: number;
}

interface SectionRange extends ExamSectionSummary {
  start: number;
  end: number;
}

interface Props {
  attempt: AttemptForTaking;
}

function formatTime(totalSeconds: number | null | undefined): string {
  if (totalSeconds === null || totalSeconds === undefined) return "--:--";
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function computeSectionRanges(sections: ExamSectionSummary[] | null | undefined): SectionRange[] | null {
  if (!sections) return null;
  let start = 0;
  return sections.map((s) => {
    const range: SectionRange = { ...s, start, end: start + s.questionCount };
    start += s.questionCount;
    return range;
  });
}

export default function TestRunner({ attempt }: Props) {
  const router = useRouter();
  const { questions, timing, sections, negativeMarking } = attempt;
  const sectionRanges = useMemo(() => computeSectionRanges(sections), [sections]);
  const isSectional = timing?.type === "per_section" && !!sectionRanges;

  const [answers, setAnswers] = useState<Answer[]>(() =>
    questions.map((q) => ({
      selectedIndex: q.selectedIndex ?? null,
      markedForReview: Boolean(q.markedForReview),
      timeTakenSeconds: 0,
    }))
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState<number>(0);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmingSubmit, setConfirmingSubmit] = useState<boolean>(false);
  const [totalElapsed, setTotalElapsed] = useState<number>(0);
  const [globalTimeLeft, setGlobalTimeLeft] = useState<number | null>(
    timing?.type === "total" ? (timing.totalSeconds as number) : null
  );
  const [perQuestionTimeLeft, setPerQuestionTimeLeft] = useState<number | null>(
    timing?.type === "per_question" ? (timing.perQuestionSeconds as number) : null
  );
  const [sectionTimeLeft, setSectionTimeLeft] = useState<number | null>(
    isSectional ? sectionRanges![0]?.durationSeconds ?? null : null
  );

  // Refs are the single source of truth for countdown decisions inside the interval, so there's
  // never a race between "did the timer hit zero" and "did the index already move on" — both are
  // decided synchronously in one place instead of being inferred later from separate state updates.
  const currentIndexRef = useRef<number>(0);
  const currentSectionIndexRef = useRef<number>(0);
  const totalElapsedRef = useRef<number>(0);
  const globalTimeLeftRef = useRef<number | null>(globalTimeLeft);
  const perQuestionTimeLeftRef = useRef<number | null>(perQuestionTimeLeft);
  const sectionTimeLeftRef = useRef<number | null>(sectionTimeLeft);
  // React state updates are async/batched, so `submitting` alone can't stop a second trigger
  // (e.g. the timer hitting 0 right as the user clicks Submit) from also entering this function
  // before a re-render disables the button. The ref is checked-and-set synchronously instead.
  const submittingRef = useRef<boolean>(false);
  const advancingSectionRef = useRef<boolean>(false);

  const handleSubmit = useCallback(async (): Promise<void> => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/submit-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: attempt.attemptId,
          answers: answers.map((a, idx) => ({
            orderIndex: idx,
            selectedIndex: a.selectedIndex,
            timeTakenSeconds: a.timeTakenSeconds,
            markedForReview: a.markedForReview,
          })),
          timeTakenSeconds: totalElapsedRef.current,
        }),
      });
      const data: { error?: string } = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit the test.");
      router.push(`/results/${attempt.attemptId}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Could not submit the test.");
      setSubmitting(false);
      submittingRef.current = false;
    }
  }, [answers, attempt.attemptId, router]);

  const submitRef = useRef(handleSubmit);
  useEffect(() => {
    submitRef.current = handleSubmit;
  }, [handleSubmit]);

  const advanceSection = useCallback(() => {
    // Guards against the interval's auto-advance and a manual "Submit Section & Continue"
    // click landing in the same instant (both run fully synchronously, so a flag cleared
    // only at the very end of this function wouldn't stop a second call queued right behind
    // the first — the clear is deferred so it still blocks that second call).
    if (advancingSectionRef.current) return;
    advancingSectionRef.current = true;
    setTimeout(() => {
      advancingSectionRef.current = false;
    }, 300);

    const nextSectionIdx = currentSectionIndexRef.current + 1;
    if (!sectionRanges || nextSectionIdx >= sectionRanges.length) {
      submitRef.current();
      return;
    }
    currentSectionIndexRef.current = nextSectionIdx;
    setCurrentSectionIndex(nextSectionIdx);
    const newIdx = sectionRanges[nextSectionIdx].start;
    currentIndexRef.current = newIdx;
    setCurrentIndex(newIdx);
    sectionTimeLeftRef.current = sectionRanges[nextSectionIdx].durationSeconds;
    setSectionTimeLeft(sectionTimeLeftRef.current);
  }, [sectionRanges]);

  // Single ticking interval drives elapsed time, per-question time tracking, and every countdown variant.
  useEffect(() => {
    const interval = setInterval(() => {
      totalElapsedRef.current += 1;
      setTotalElapsed(totalElapsedRef.current);

      setAnswers((prev) => {
        const idx = currentIndexRef.current;
        if (!prev[idx]) return prev;
        const next = prev.slice();
        next[idx] = { ...next[idx], timeTakenSeconds: next[idx].timeTakenSeconds + 1 };
        return next;
      });

      if (timing?.type === "total" && globalTimeLeftRef.current! > 0) {
        globalTimeLeftRef.current = globalTimeLeftRef.current! - 1;
        setGlobalTimeLeft(globalTimeLeftRef.current);
        if (globalTimeLeftRef.current === 0) submitRef.current();
      } else if (timing?.type === "per_question" && perQuestionTimeLeftRef.current! > 0) {
        perQuestionTimeLeftRef.current = perQuestionTimeLeftRef.current! - 1;
        if (perQuestionTimeLeftRef.current === 0) {
          const idx = currentIndexRef.current;
          if (idx < questions.length - 1) {
            const nextIdx = idx + 1;
            currentIndexRef.current = nextIdx;
            setCurrentIndex(nextIdx);
            perQuestionTimeLeftRef.current = timing.perQuestionSeconds as number;
            setPerQuestionTimeLeft(perQuestionTimeLeftRef.current);
          } else {
            setPerQuestionTimeLeft(0);
            submitRef.current();
          }
        } else {
          setPerQuestionTimeLeft(perQuestionTimeLeftRef.current);
        }
      } else if (timing?.type === "per_section" && sectionTimeLeftRef.current! > 0) {
        sectionTimeLeftRef.current = sectionTimeLeftRef.current! - 1;
        if (sectionTimeLeftRef.current === 0) {
          advanceSection();
        } else {
          setSectionTimeLeft(sectionTimeLeftRef.current);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const question = questions[currentIndex];
  const currentAnswer = answers[currentIndex];
  const currentSection = isSectional ? sectionRanges![currentSectionIndex] : null;

  const navIndices = useMemo(() => {
    if (!isSectional || !currentSection) return questions.map((_, i) => i);
    const arr: number[] = [];
    for (let i = currentSection.start; i < currentSection.end; i++) arr.push(i);
    return arr;
  }, [isSectional, currentSection, questions]);

  const answeredCount = answers.filter((a) => a.selectedIndex !== null).length;
  const markedCount = answers.filter((a) => a.markedForReview).length;

  function selectOption(optionIdx: number): void {
    setAnswers((prev) => {
      const next = prev.slice();
      next[currentIndex] = { ...next[currentIndex], selectedIndex: optionIdx };
      return next;
    });
  }

  function clearResponse(): void {
    setAnswers((prev) => {
      const next = prev.slice();
      next[currentIndex] = { ...next[currentIndex], selectedIndex: null };
      return next;
    });
  }

  function toggleMarkForReview(): void {
    setAnswers((prev) => {
      const next = prev.slice();
      next[currentIndex] = { ...next[currentIndex], markedForReview: !next[currentIndex].markedForReview };
      return next;
    });
  }

  function goTo(idx: number): void {
    currentIndexRef.current = idx;
    setCurrentIndex(idx);
    if (timing?.type === "per_question") {
      perQuestionTimeLeftRef.current = timing.perQuestionSeconds as number;
      setPerQuestionTimeLeft(perQuestionTimeLeftRef.current);
    }
  }

  // Previous/Next never go dead-end: past the last question (or before the first) they wrap
  // around within the current scope (the active section when sectional, else the whole test),
  // so there's always something to do with them instead of a disabled button.
  function goNext(): void {
    const start = currentSection?.start ?? 0;
    const end = currentSection ? currentSection.end : questions.length;
    goTo(currentIndex + 1 >= end ? start : currentIndex + 1);
  }

  function goPrev(): void {
    const start = currentSection?.start ?? 0;
    const end = currentSection ? currentSection.end : questions.length;
    goTo(currentIndex - 1 < start ? end - 1 : currentIndex - 1);
  }

  function navButtonStyle(idx: number): React.CSSProperties {
    const a = answers[idx];
    if (idx === currentIndex)
      return { background: "linear-gradient(135deg, var(--brand), var(--accent))", color: "white", borderColor: "transparent" };
    if (a.markedForReview) return { background: "var(--warn-soft)", color: "var(--warn)", borderColor: "transparent" };
    if (a.selectedIndex !== null) return { background: "var(--good-soft)", color: "var(--good)", borderColor: "transparent" };
    return { background: "var(--surface-muted)", color: "var(--muted-foreground)" };
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-semibold text-lg">{attempt.title}</h1>
          {currentSection && (
            <p className="text-sm text-[var(--muted-foreground)]">
              Section {currentSectionIndex + 1} of {sectionRanges!.length}: {currentSection.name}
            </p>
          )}
        </div>
        <div className="flex gap-2 items-center text-sm flex-wrap">
          <span className="badge" style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}>
            <Clock className="h-3.5 w-3.5" /> Elapsed: {formatTime(totalElapsed)}
          </span>
          {timing?.type === "total" && (
            <span
              className="badge font-mono"
              style={
                globalTimeLeft! <= 30
                  ? { background: "var(--critical-soft)", color: "var(--critical)" }
                  : { background: "var(--info-soft)", color: "var(--brand-dark)" }
              }
            >
              <Hourglass className="h-3.5 w-3.5" /> Time left: {formatTime(globalTimeLeft)}
            </span>
          )}
          {timing?.type === "per_question" && (
            <span
              className="badge font-mono"
              style={
                perQuestionTimeLeft! <= 3
                  ? { background: "var(--critical-soft)", color: "var(--critical)" }
                  : { background: "var(--info-soft)", color: "var(--brand-dark)" }
              }
            >
              <Hourglass className="h-3.5 w-3.5" /> Question time: {formatTime(perQuestionTimeLeft)}
            </span>
          )}
          {isSectional && (
            <span
              className="badge font-mono"
              style={
                sectionTimeLeft! <= 30
                  ? { background: "var(--critical-soft)", color: "var(--critical)" }
                  : { background: "var(--info-soft)", color: "var(--brand-dark)" }
              }
            >
              <Hourglass className="h-3.5 w-3.5" /> Section time: {formatTime(sectionTimeLeft)}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
        <div className="card p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <span className="section-label">
              Question {currentIndex + 1 - (currentSection?.start || 0)} of{" "}
              {currentSection ? currentSection.questionCount : questions.length}
            </span>
            <span className="badge" style={DIFFICULTY_STYLES[question.difficulty]}>
              {DIFFICULTY_LABELS[question.difficulty] || question.difficulty}
            </span>
          </div>

          <p className="whitespace-pre-wrap leading-relaxed text-base">{question.questionText}</p>

          <div className="flex flex-col gap-2.5">
            {question.options.map((opt, idx) => {
              const selected = currentAnswer.selectedIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => selectOption(idx)}
                  aria-label={`Option ${String.fromCharCode(65 + idx)}: ${opt}`}
                  className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl border transition-all ${selected ? "option-select-pulse" : ""}`}
                  style={
                    selected
                      ? { borderColor: "var(--brand)", background: "var(--info-soft)" }
                      : { borderColor: "var(--border-color)" }
                  }
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                    style={
                      selected
                        ? { background: "var(--brand)", color: "white" }
                        : { background: "var(--surface-muted)", color: "var(--muted-foreground)" }
                    }
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {selected && <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: "var(--brand)" }} />}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2 justify-between items-center pt-3 border-t">
            <div className="flex gap-2">
              <button type="button" onClick={clearResponse} className="btn btn-secondary btn-sm">
                <Eraser className="h-4 w-4" /> Clear
              </button>
              <button
                type="button"
                onClick={toggleMarkForReview}
                className="btn btn-sm"
                style={{ background: "var(--warn-soft)", color: "var(--warn)" }}
              >
                <Flag className="h-4 w-4" /> {currentAnswer.markedForReview ? "Unmark Review" : "Mark for Review"}
              </button>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={goPrev} className="btn btn-secondary btn-sm">
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button type="button" onClick={goNext} className="btn btn-primary btn-sm">
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="card p-4 flex flex-col gap-4 h-fit">
          <div className="text-sm text-[var(--muted-foreground)] flex flex-col gap-1.5">
            <span className="flex items-center justify-between">
              <span>Answered</span>
              <span className="font-semibold text-[var(--foreground)]">
                {answeredCount} / {questions.length}
              </span>
            </span>
            <span className="flex items-center justify-between">
              <span>Marked for review</span>
              <span className="font-semibold text-[var(--foreground)]">{markedCount}</span>
            </span>
            {negativeMarking?.enabled && (
              <span className="flex items-center justify-between">
                <span>Scoring</span>
                <span className="font-semibold text-[var(--foreground)]">
                  +{negativeMarking.correctMarks} / -{negativeMarking.wrongPenalty}
                </span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-5 gap-2">
            {navIndices.map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => goTo(idx)}
                className="w-full aspect-square rounded-lg text-sm font-medium flex items-center justify-center border transition-all"
                style={navButtonStyle(idx)}
              >
                {idx + 1 - (currentSection?.start || 0)}
              </button>
            ))}
          </div>

          {isSectional && (
            <button type="button" onClick={advanceSection} className="btn btn-secondary btn-sm">
              <SkipForward className="h-4 w-4" />
              {currentSectionIndex < sectionRanges!.length - 1 ? "Submit Section & Continue" : "Finish Last Section"}
            </button>
          )}

          {submitError && (
            <p className="text-sm flex items-center gap-1.5" style={{ color: "var(--critical)" }}>
              <AlertCircle className="h-4 w-4 shrink-0" /> {submitError}
            </p>
          )}

          {!confirmingSubmit ? (
            <button
              type="button"
              onClick={() => setConfirmingSubmit(true)}
              disabled={submitting}
              className="btn btn-primary"
            >
              <Send className="h-4 w-4" /> Submit Test
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-[var(--muted-foreground)]">Submit now? You can&apos;t change answers after this.</p>
              <div className="flex gap-2">
                <button type="button" onClick={handleSubmit} disabled={submitting} className="btn btn-primary flex-1">
                  {submitting ? "Submitting..." : "Yes, submit"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingSubmit(false)}
                  disabled={submitting}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
