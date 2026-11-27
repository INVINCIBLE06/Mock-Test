import { getStreak, getDailyGoalProgress, getOverallTrend, getSubjectTrends, getTopicAccuracy } from "@/lib/progress";
import StreakGoalBanner from "@/components/StreakGoalBanner";
import TrendChart from "@/components/TrendChart";
import WeakTopicsList from "@/components/WeakTopicsList";
import { TrendingUp, Layers, Target } from "lucide-react";

const SUBJECT_CHART_VAR: Record<string, string> = {
  english: "var(--chart-english)",
  maths: "var(--chart-maths)",
  reasoning: "var(--chart-reasoning)",
  ga: "var(--chart-ga)",
  it_officer: "var(--chart-it_officer)",
};

function shortDate(iso: string): string {
  const d = new Date(iso.replace(" ", "T") + "Z");
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default async function ProgressPage() {
  const streak = getStreak();
  const goalProgress = getDailyGoalProgress();
  const overallTrend = getOverallTrend();
  const subjectTrends = getSubjectTrends();
  const weakTopics = getTopicAccuracy({ minAttempts: 3, limit: 8 });

  const overallPoints = overallTrend.map((p) => ({ label: shortDate(p.finishedAt), value: p.accuracy }));

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-start gap-4">
        <span
          className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
        >
          <TrendingUp className="h-6 w-6" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Your Progress</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1.5">
            Track your streak, watch your accuracy trend, and see exactly where to focus next.
          </p>
        </div>
      </section>

      <StreakGoalBanner streak={streak} goalProgress={goalProgress} />

      <section className="card p-5 sm:p-6 flex flex-col gap-4">
        <h2 className="section-label flex items-center gap-1.5">
          <TrendingUp className="h-3.5 w-3.5" /> Overall accuracy trend
        </h2>
        <TrendChart points={overallPoints} color="var(--brand)" ariaLabel="Overall accuracy trend across all completed attempts" />
      </section>

      {subjectTrends.length > 0 && (
        <section>
          <h2 className="section-label mb-3 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> By subject
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {subjectTrends.map((trend) => {
              const color = SUBJECT_CHART_VAR[trend.subjectSlug] || "var(--brand)";
              const latest = trend.points[trend.points.length - 1]?.accuracy;
              return (
                <div key={trend.subjectId} className="card p-4 sm:p-5 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{trend.subjectName}</h3>
                    {latest !== undefined && (
                      <span className="badge" style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}>
                        latest: {latest}%
                      </span>
                    )}
                  </div>
                  <TrendChart
                    points={trend.points.map((p) => ({ label: shortDate(p.finishedAt), value: p.accuracy }))}
                    color={color}
                    height={100}
                    ariaLabel={`${trend.subjectName} accuracy trend`}
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="card p-5 sm:p-6 flex flex-col gap-4">
        <h2 className="section-label flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5" /> Focus areas
        </h2>
        <WeakTopicsList topics={weakTopics} />
      </section>
    </div>
  );
}
