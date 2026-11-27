import Link from "next/link";
import type { CSSProperties } from "react";
import { CheckCircle2, AlertTriangle, XCircle, ArrowRight } from "lucide-react";
import type { TopicAccuracy } from "@/lib/types";

function statusFor(accuracy: number) {
  if (accuracy >= 75) return { icon: CheckCircle2, color: "var(--good)", bg: "var(--good-soft)", label: "Strong" };
  if (accuracy >= 50) return { icon: AlertTriangle, color: "var(--warn)", bg: "var(--warn-soft)", label: "Needs work" };
  return { icon: XCircle, color: "var(--critical)", bg: "var(--critical-soft)", label: "Weak" };
}

interface WeakTopicsListProps {
  topics: TopicAccuracy[];
}

export default function WeakTopicsList({ topics }: WeakTopicsListProps) {
  if (topics.length === 0) {
    return (
      <p className="text-sm text-[var(--subtle-foreground)] py-6 text-center">
        Not enough history yet — practice a few more topics (3+ questions each) to see your weak areas here.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {topics.map((t, i) => {
        const status = statusFor(t.accuracy);
        const Icon = status.icon;
        return (
          <div
            key={t.topicId}
            className="flex flex-wrap items-center gap-3 rounded-xl border px-3.5 py-3 fade-in-up"
            style={{ borderColor: "var(--border-color)", "--stagger-index": i } as CSSProperties}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{ background: status.bg, color: status.color }}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{t.topicName}</p>
              <p className="text-xs text-[var(--subtle-foreground)]">
                {t.subjectName} &middot; {status.label} &middot; {t.correct}/{t.total} correct
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-24 h-1.5 rounded-full overflow-hidden shrink-0" style={{ background: "var(--surface-muted)" }}>
                <div className="h-full rounded-full" style={{ width: `${t.accuracy}%`, background: status.color }} />
              </div>
              <span className="text-sm font-semibold w-12 text-right shrink-0">{t.accuracy}%</span>
              <Link
                href={`/practice/topic/${t.subjectSlug}/${t.topicSlug}`}
                className="flex items-center gap-1 text-xs font-medium shrink-0 hover:underline"
                style={{ color: "var(--brand)" }}
              >
                Practice <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
