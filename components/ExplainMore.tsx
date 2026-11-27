"use client";

import { useState } from "react";
import { HelpCircle, Loader2, XCircle } from "lucide-react";

interface ExplainMoreProps {
  questionText: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  existingExplanation: string | null;
}

export default function ExplainMore({ questionText, options, correctIndex, selectedIndex, existingExplanation }: ExplainMoreProps) {
  const [detail, setDetail] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick() {
    if (detail) {
      setExpanded((e) => !e);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionText, options, correctIndex, selectedIndex, existingExplanation }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Could not get a more detailed explanation.");
        return;
      }
      setDetail(data.explanation);
      setExpanded(true);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="btn btn-ghost btn-sm self-start"
        style={{ color: "var(--brand)" }}
      >
        {loading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking…
          </>
        ) : (
          <>
            <HelpCircle className="h-3.5 w-3.5" />
            {detail ? (expanded ? "Hide detailed explanation" : "Show detailed explanation") : "Still confused? Explain further"}
          </>
        )}
      </button>

      {error && (
        <p className="flex items-center gap-1.5 text-xs" style={{ color: "var(--critical)" }}>
          <XCircle className="h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      )}

      {expanded && detail && (
        <div className="rounded-lg p-3" style={{ background: "var(--info-soft)" }}>
          <p className="section-label mb-1" style={{ color: "var(--brand-dark)" }}>
            Detailed walkthrough
          </p>
          <p className="text-sm whitespace-pre-wrap" style={{ color: "var(--foreground)" }}>
            {detail}
          </p>
        </div>
      )}
    </div>
  );
}
