import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAttemptResults } from "@/lib/testEngine";
import { getPersonalBestInfo, getTopicAccuracy } from "@/lib/progress";
import Confetti from "@/components/Confetti";
import AnimatedNumber from "@/components/AnimatedNumber";
import ExplainMore from "@/components/ExplainMore";
import {
  ArrowLeft,
  Trophy,
  Target,
  Clock,
  CheckCircle2,
  XCircle,
  MinusCircle,
  ListChecks,
  PartyPopper,
  TrendingUp,
  Compass,
  ArrowRight,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode, CSSProperties } from "react";
import type { BreakdownEntry, Difficulty, ResultQuestion } from "@/lib/types";

function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return "-";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s}s`;
}

function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

interface BreakdownGroupEntry extends BreakdownEntry {
  label: string;
}

interface BreakdownGroups {
  Subject: BreakdownGroupEntry[];
  Topic: BreakdownGroupEntry[];
  Difficulty: BreakdownGroupEntry[];
}

function groupBreakdown(breakdown: Record<string, BreakdownEntry>): BreakdownGroups {
  const groups: BreakdownGroups = { Subject: [], Topic: [], Difficulty: [] };
  for (const [key, value] of Object.entries(breakdown)) {
    for (const prefix of Object.keys(groups) as Array<keyof BreakdownGroups>) {
      if (key.startsWith(`${prefix}: `)) {
        groups[prefix].push({ label: key.slice(prefix.length + 2), ...value });
      }
    }
  }
  return groups;
}

interface DifficultyMeta {
  color: string;
  soft: string;
}

// Color mapping mirrors the easy -> super_hard severity ramp used elsewhere in the app
// (see components/TestRunner.jsx DIFFICULTY_COLORS), just expressed with the new
// theme-aware CSS variables instead of hard-coded Tailwind color/dark: pairs. There's no
// dedicated "orange" token in the design system, so "hard" is a color-mix between warn and
// critical, keeping the same escalating-severity read without inventing a new hue.
const DIFFICULTY_META: Record<Difficulty, DifficultyMeta> = {
  easy: { color: "var(--good)", soft: "var(--good-soft)" },
  medium: { color: "var(--warn)", soft: "var(--warn-soft)" },
  hard: {
    color: "color-mix(in srgb, var(--warn) 35%, var(--critical) 65%)",
    soft: "color-mix(in srgb, var(--warn-soft) 40%, var(--critical-soft) 60%)",
  },
  super_hard: { color: "var(--critical)", soft: "var(--critical-soft)" },
};
const DEFAULT_DIFFICULTY_META: DifficultyMeta = { color: "var(--subtle-foreground)", soft: "var(--surface-muted)" };

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  color: string;
  soft: string;
}

function StatTile({ icon: Icon, label, value, color, soft }: StatTileProps) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
        style={{ background: soft, color }}
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--subtle-foreground)]">{label}</p>
        <p className="text-lg font-bold leading-tight truncate">{value}</p>
      </div>
    </div>
  );
}

interface BreakdownBarProps {
  label: string;
  correct: number;
  wrong: number;
  skipped: number;
  total: number;
}

function BreakdownBar({ label, correct, wrong, skipped, total }: BreakdownBarProps) {
  const pct = (n: number): number => (total > 0 ? (n / total) * 100 : 0);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <span className="font-medium capitalize">{label.replace("_", " ")}</span>
        <span className="text-xs text-[var(--muted-foreground)]">
          {correct} correct / {wrong} wrong / {skipped} skipped &middot; {total} total
        </span>
      </div>
      <div
        className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-sm"
        style={{ background: "var(--surface-muted)" }}
      >
        <div className="h-full rounded-sm" style={{ width: `${pct(correct)}%`, background: "var(--good)" }} />
        <div className="h-full rounded-sm" style={{ width: `${pct(wrong)}%`, background: "var(--critical)" }} />
        <div
          className="h-full rounded-sm"
          style={{ width: `${pct(skipped)}%`, background: "var(--border-strong)" }}
        />
      </div>
    </div>
  );
}

interface OptionRowProps {
  option: string;
  index: number;
  correctIndex: number;
  selectedIndex: number | null;
  isCorrect: number | null;
}

function OptionRow({ option, index, correctIndex, selectedIndex, isCorrect }: OptionRowProps) {
  const isCorrectOption = index === correctIndex;
  const isSelectedOption = index === selectedIndex;
  const isWrongSelection = isSelectedOption && isCorrect === 0;

  let borderColor = "var(--border-color)";
  let background = "transparent";
  let accentColor = "var(--subtle-foreground)";
  let Icon: LucideIcon | null = null;
  let tag: string | null = null;

  if (isCorrectOption) {
    borderColor = "var(--good)";
    background = "var(--good-soft)";
    accentColor = "var(--good)";
    Icon = CheckCircle2;
    tag = "Correct answer";
  } else if (isWrongSelection) {
    borderColor = "var(--critical)";
    background = "var(--critical-soft)";
    accentColor = "var(--critical)";
    Icon = XCircle;
    tag = "Your answer";
  } else if (isSelectedOption) {
    Icon = MinusCircle;
    tag = "Your answer";
  }

  return (
    <div className="flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm" style={{ borderColor, background }}>
      {Icon ? (
        <Icon className="h-4 w-4 shrink-0" style={{ color: accentColor }} />
      ) : (
        <span className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span className="flex-1">{option}</span>
      {tag && (
        <span className="text-xs font-semibold shrink-0" style={{ color: accentColor }}>
          {tag}
        </span>
      )}
    </div>
  );
}

interface ResultsPageProps {
  params: Promise<{ attemptId: string }>;
}

export default async function ResultsPage({ params }: ResultsPageProps) {
  const { attemptId } = await params;
  const results = getAttemptResults(Number(attemptId));
  if (!results) notFound();
  // Answers/explanations only belong here once the attempt is actually finished — otherwise
  // this page would hand out the answer key for a test the user could still be taking.
  if (results.attempt.status !== "completed") redirect(`/test/${attemptId}`);

  const { attempt, questions, breakdown } = results;
  const accuracy =
    attempt.totalQuestions > 0 ? ((attempt.correctCount! / attempt.totalQuestions) * 100).toFixed(1) : "0.0";
  const groups = groupBreakdown(breakdown);

  const accuracyNum = Number(accuracy);
  const accuracyMeta =
    accuracyNum >= 70
      ? { color: "var(--good)", soft: "var(--good-soft)" }
      : accuracyNum >= 40
      ? { color: "var(--warn)", soft: "var(--warn-soft)" }
      : { color: "var(--critical)", soft: "var(--critical-soft)" };

  const personalBest = getPersonalBestInfo(attempt.id);
  // Only the single weakest topic, and only when genuinely weak (not just "least-strong of all
  // strong topics") — a direct, actionable callout rather than another chart to interpret.
  const weakestTopic = getTopicAccuracy({ minAttempts: 3, limit: 1 })[0];
  const showWeakAreaCoach = weakestTopic && weakestTopic.accuracy < 70;

  return (
    <div className="flex flex-col gap-10">
      <Confetti trigger={personalBest.isAllTimeBest} />

      <section className="card p-6 sm:p-8 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{attempt.title}</h1>
          <span
            className="badge mt-2"
            style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}
          >
            {attempt.mode} test
          </span>
        </div>

        {personalBest.isAllTimeBest ? (
          <div
            className="flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ background: "var(--good-soft)", color: "var(--good)" }}
          >
            <PartyPopper className="h-5 w-5 shrink-0" />
            <p className="text-sm font-semibold">
              New personal best! {accuracy}% accuracy
              {personalBest.previousBestAccuracy !== null && ` — beating your previous best of ${personalBest.previousBestAccuracy}%`}.
            </p>
          </div>
        ) : personalBest.improvedOnLast ? (
          <div
            className="flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}
          >
            <TrendingUp className="h-5 w-5 shrink-0" />
            <p className="text-sm font-semibold">
              Improved from your last attempt ({personalBest.lastAttemptAccuracy}% → {accuracy}%). Keep going!
            </p>
          </div>
        ) : null}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatTile
            icon={Trophy}
            label="Score"
            value={`${Number(attempt.score ?? 0).toFixed(2)} / ${Number(attempt.maxScore ?? 0).toFixed(0)}`}
            color="var(--brand)"
            soft="var(--info-soft)"
          />
          <StatTile
            icon={Target}
            label="Accuracy"
            value={<AnimatedNumber value={accuracyNum} decimals={1} suffix="%" />}
            color={accuracyMeta.color}
            soft={accuracyMeta.soft}
          />
          <StatTile
            icon={Clock}
            label="Time taken"
            value={formatDuration(attempt.timeTakenSeconds)}
            color="var(--accent)"
            soft="color-mix(in srgb, var(--accent) 16%, transparent)"
          />
          <div className="card flex flex-col justify-center gap-2 p-4" style={{ boxShadow: "none" }}>
            <p className="text-xs font-medium text-[var(--subtle-foreground)]">Correct / Wrong / Skipped</p>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 font-bold" style={{ color: "var(--good)" }}>
                <CheckCircle2 className="h-4 w-4" /> {attempt.correctCount}
              </span>
              <span className="flex items-center gap-1.5 font-bold" style={{ color: "var(--critical)" }}>
                <XCircle className="h-4 w-4" /> {attempt.wrongCount}
              </span>
              <span className="flex items-center gap-1.5 font-bold" style={{ color: "var(--subtle-foreground)" }}>
                <MinusCircle className="h-4 w-4" /> {attempt.skippedCount}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <ListChecks className="h-5 w-5" style={{ color: "var(--brand)" }} /> Breakdown
        </h2>
        <div className="card flex flex-col gap-6 p-5 sm:p-6">
          {Object.entries(groups).map(([groupName, entries], idx) =>
            entries.length > 0 ? (
              <div
                key={groupName}
                className={`flex flex-col gap-3 ${idx > 0 ? "pt-6 border-t border-[var(--border-color)]" : ""}`}
              >
                <h3 className="section-label">{groupName}</h3>
                <div className="flex flex-col gap-4">
                  {entries.map((entry: BreakdownGroupEntry) => (
                    <BreakdownBar key={entry.label} {...entry} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Question review</h2>
        <div className="flex flex-col gap-4">
          {questions.map((q: ResultQuestion, i: number) => {
            const diffMeta = DIFFICULTY_META[q.difficulty] || DEFAULT_DIFFICULTY_META;
            return (
              <div
                key={q.orderIndex}
                className="card flex flex-col gap-4 p-5 fade-in-up"
                style={{ "--stagger-index": Math.min(i, 12) } as CSSProperties}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                      style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
                    >
                      {q.orderIndex + 1}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {q.sectionName && (
                        <span
                          className="badge"
                          style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}
                        >
                          {q.sectionName}
                        </span>
                      )}
                      <span className="badge" style={{ background: diffMeta.soft, color: diffMeta.color }}>
                        {capitalize(q.difficulty.replace("_", " "))}
                      </span>
                      {q.isCorrect === null && (
                        <span
                          className="badge"
                          style={{ background: "var(--surface-muted)", color: "var(--subtle-foreground)" }}
                        >
                          <MinusCircle className="h-3 w-3" /> Skipped
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-[var(--subtle-foreground)]">
                    {q.subjectName} &middot; {q.topicName}
                  </span>
                </div>

                <p className="font-medium leading-relaxed">{q.questionText}</p>

                <div className="flex flex-col gap-2">
                  {q.options.map((option, index) => (
                    <OptionRow
                      key={index}
                      option={option}
                      index={index}
                      correctIndex={q.correctIndex}
                      selectedIndex={q.selectedIndex}
                      isCorrect={q.isCorrect}
                    />
                  ))}
                </div>

                {q.explanation && (
                  <div className="rounded-lg p-3" style={{ background: "var(--surface-muted)" }}>
                    <p className="section-label mb-1">Explanation</p>
                    <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                      {q.explanation}
                    </p>
                  </div>
                )}

                <ExplainMore
                  questionText={q.questionText}
                  options={q.options}
                  correctIndex={q.correctIndex}
                  selectedIndex={q.selectedIndex}
                  existingExplanation={q.explanation}
                />
              </div>
            );
          })}
        </div>
      </section>

      {showWeakAreaCoach && (
        <section
          className="card flex flex-wrap items-center gap-4 p-5"
          style={{ borderColor: "var(--warn)", background: "var(--warn-soft)" }}
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "var(--surface)", color: "var(--warn)" }}
          >
            <Compass className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-semibold" style={{ color: "var(--warn)" }}>
              Your weakest topic right now: {weakestTopic.topicName}
            </p>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
              {weakestTopic.subjectName} &middot; {weakestTopic.accuracy}% accuracy over {weakestTopic.total} questions
            </p>
          </div>
          <Link
            href={`/practice/topic/${weakestTopic.subjectSlug}/${weakestTopic.topicSlug}`}
            className="btn btn-primary btn-sm"
          >
            Practice it now <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      )}

      <Link href="/" className="btn btn-secondary self-start">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>
    </div>
  );
}
