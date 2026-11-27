import Link from "next/link";
import type { CSSProperties } from "react";
import { listSubjects, listAttempts, questionCounts, getSubjectBySlug, getTopicBySlug } from "@/lib/queries";
import { getStreak, getDailyGoalProgress } from "@/lib/progress";
import StreakGoalBanner from "@/components/StreakGoalBanner";
import DailyCurrentAffairsCard from "@/components/DailyCurrentAffairsCard";
import {
  Sparkles,
  BookOpen,
  Calculator,
  Brain,
  Globe2,
  Cpu,
  ArrowRight,
  Trophy,
  Clock,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

const SUBJECT_META: Record<string, { icon: LucideIcon; blurb: string; color: string }> = {
  english: {
    icon: BookOpen,
    blurb: "Reading comprehension, cloze, error spotting & more.",
    color: "#2f5fd1",
  },
  maths: {
    icon: Calculator,
    blurb: "Simplification, percentage, DI, speed maths & more.",
    color: "#0ca3a3",
  },
  reasoning: {
    icon: Brain,
    blurb: "Puzzles, seating arrangement, syllogism & more.",
    color: "#7c4fe0",
  },
  ga: {
    icon: Globe2,
    blurb: "Banking awareness, static GK & financial awareness.",
    color: "#d2771f",
  },
  it_officer: {
    icon: Cpu,
    blurb: "DBMS, OS, networks, data structures & more.",
    color: "#4f46e5",
  },
};

function formatScore(score: number | null, maxScore: number | null): string {
  if (score === null || score === undefined) return "—";
  return `${Number(score).toFixed(2)} / ${Number(maxScore).toFixed(0)}`;
}

function timeAgo(dateString: string | null): string {
  if (!dateString) return "";
  const then = new Date(dateString.replace(" ", "T") + "Z").getTime();
  const diffMin = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

export default function DashboardPage() {
  const subjects = listSubjects();
  const attempts = listAttempts(8);
  const streak = getStreak();
  const goalProgress = getDailyGoalProgress();

  const gaSubject = getSubjectBySlug("ga");
  const currentAffairsTopic = gaSubject ? getTopicBySlug(gaSubject.id, "current-affairs") : undefined;
  const currentAffairsCount = currentAffairsTopic ? questionCounts({ topicIds: [currentAffairsTopic.id] }).total : 0;

  return (
    <div className="flex flex-col gap-10">
      <StreakGoalBanner streak={streak} goalProgress={goalProgress} />

      {gaSubject && currentAffairsTopic && (
        <DailyCurrentAffairsCard subjectId={gaSubject.id} topicId={currentAffairsTopic.id} questionCount={currentAffairsCount} />
      )}

      <section
        className="relative overflow-hidden rounded-3xl p-8 sm:p-10 text-white shadow-lg"
        style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-black/10 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-4 max-w-2xl">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Adaptive practice
          </span>
          <h1 className="text-2xl sm:text-4xl font-bold leading-tight tracking-tight">
            Practice smarter for your banking exam
          </h1>
          <p className="text-white/85 text-sm sm:text-base leading-relaxed">
            Take a full sectional-timed mock, drill a single subject or topic, or build a fully custom
            practice set with your own question count, difficulty mix and timer.
          </p>
          <div className="flex gap-3 flex-wrap mt-2">
            <Link
              href="/mock-test"
              className="btn bg-white hover:shadow-lg hover:-translate-y-0.5"
              style={{ color: "var(--brand-dark)" }}
            >
              Start Full Mock Test <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/practice/custom"
              className="btn border border-white/40 bg-white/10 text-white hover:bg-white/20"
            >
              Build Custom Practice
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="section-label mb-3">Practice by subject</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects.map((subject, i) => {
            const meta = SUBJECT_META[subject.slug] || {};
            const Icon = meta.icon || BookOpen;
            const counts = questionCounts({ subjectIds: [subject.id] });
            return (
              <Link
                key={subject.id}
                href={`/practice/subject/${subject.slug}`}
                className="card group flex flex-col gap-4 p-5 transition-all hover:-translate-y-1 hover:shadow-md fade-in-up"
                style={{ "--stagger-index": i } as CSSProperties}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: meta.color }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--subtle-foreground)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--foreground)]" />
                </div>
                <div>
                  <h3 className="font-semibold text-base">{subject.name}</h3>
                  <p className="text-sm text-[var(--muted-foreground)] mt-1 leading-snug">{meta.blurb}</p>
                </div>
                <p className="text-xs text-[var(--subtle-foreground)] mt-auto pt-2 border-t border-[var(--border-color)]">
                  {counts.total} questions in bank
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="section-label">Recent attempts</h2>
          <Link href="/progress" className="text-xs font-medium hover:underline" style={{ color: "var(--brand)" }}>
            View full progress →
          </Link>
        </div>
        {attempts.length === 0 ? (
          <div className="card flex flex-col items-center gap-2 p-10 text-center">
            <Trophy className="h-8 w-8 text-[var(--subtle-foreground)]" />
            <p className="text-sm text-[var(--muted-foreground)] max-w-sm">
              No attempts yet — start a practice set or mock test above to see your history here.
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[var(--surface-muted)] text-left text-xs uppercase tracking-wide text-[var(--subtle-foreground)]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Title</th>
                    <th className="px-4 py-3 font-semibold">Mode</th>
                    <th className="px-4 py-3 font-semibold">Score</th>
                    <th className="px-4 py-3 font-semibold">Result</th>
                    <th className="px-4 py-3 font-semibold">When</th>
                    <th className="px-4 py-3 font-semibold"></th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => (
                    <tr
                      key={a.id}
                      className="border-t border-[var(--border-color)] hover:bg-[var(--surface-muted)]/60 transition-colors"
                    >
                      <td className="px-4 py-3 font-medium">{a.title}</td>
                      <td className="px-4 py-3">
                        <span className="badge" style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}>
                          {a.mode}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">{formatScore(a.score, a.maxScore)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
                          <span className="flex items-center gap-1" style={{ color: "var(--good)" }}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> {a.correctCount}
                          </span>
                          <span style={{ color: "var(--critical)" }}>✕ {a.wrongCount}</span>
                          <span>· {a.skippedCount} skipped</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--subtle-foreground)]">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {timeAgo(a.finishedAt)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/results/${a.id}`} className="font-medium hover:underline" style={{ color: "var(--brand)" }}>
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
