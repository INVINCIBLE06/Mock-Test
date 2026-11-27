"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, PlayCircle } from "lucide-react";
import type { ExamTemplate } from "@/lib/types";

interface Props {
  template: ExamTemplate;
}

export default function StartExamButton({ template }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart(): Promise<void> {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/start-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "exam",
          examTemplateId: template.id,
          title: template.name,
          subjectIds: [],
          topicIds: [],
          totalQuestions: 0,
          difficultyPlan: "random",
          timing: { type: "none" },
          negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
        }),
      });
      const data = await res.json();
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
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleStart}
        disabled={loading}
        className="btn btn-primary w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Starting...
          </>
        ) : (
          <>
            <PlayCircle className="h-4 w-4" /> Start this mock
          </>
        )}
      </button>
      {error && (
        <p className="flex items-center gap-1.5 text-sm" style={{ color: "var(--critical)" }}>
          <AlertCircle className="h-4 w-4 shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}
