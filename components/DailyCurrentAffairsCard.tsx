"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Newspaper, Loader2, AlertCircle, ArrowRight } from "lucide-react";

interface DailyCurrentAffairsCardProps {
  subjectId: number;
  topicId: number;
  questionCount: number;
  quizSize?: number;
}

// "Daily" here means each click draws a fresh pick via the engine's never-used-first /
// least-recently-used selection (see lib/testEngine.ts's fetchQuestionsFromBank) — no separate
// date-seeded rotation needed, the same mechanism that spreads exposure across any topic already
// makes repeat visits feel like a new digest instead of the same five questions every time.
export default function DailyCurrentAffairsCard({ subjectId, topicId, questionCount, quizSize = 8 }: DailyCurrentAffairsCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/start-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "topic",
          title: "Today's Current Affairs",
          subjectIds: [subjectId],
          topicIds: [topicId],
          totalQuestions: Math.min(quizSize, questionCount || quizSize),
          difficultyPlan: "random",
          timing: { type: "none" },
          negativeMarking: { enabled: false, correctMarks: 1, wrongPenalty: 0 },
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Could not start the quiz. Please try again.");
        setLoading(false);
        return;
      }
      router.push(`/test/${data.attemptId}`);
    } catch {
      setError("Network error — please try again.");
      setLoading(false);
    }
  }

  return (
    <div
      className="card relative overflow-hidden flex flex-col sm:flex-row sm:items-center gap-4 p-5"
      style={{ borderColor: "var(--border-color)" }}
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
        style={{ backgroundImage: "linear-gradient(135deg, var(--accent), var(--brand))" }}
      >
        <Newspaper className="h-6 w-6" strokeWidth={2} />
      </span>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-base">Today&apos;s Current Affairs</h3>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
          A quick {Math.min(quizSize, questionCount || quizSize)}-question pick from the current-affairs bank — no timer, no pressure.
        </p>
      </div>
      <div className="flex flex-col items-stretch gap-1.5 sm:items-end shrink-0">
        <button type="button" onClick={handleStart} disabled={loading || questionCount === 0} className="btn btn-primary">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Starting…
            </>
          ) : (
            <>
              Start quiz <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        {error && (
          <p className="flex items-center gap-1.5 text-xs" style={{ color: "var(--critical)" }}>
            <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {error}
          </p>
        )}
      </div>
    </div>
  );
}
