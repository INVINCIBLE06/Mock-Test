"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Flame, Target, Pencil, Check, X } from "lucide-react";
import AnimatedNumber from "./AnimatedNumber";
import type { StreakInfo, DailyGoalProgress } from "@/lib/types";

interface StreakGoalBannerProps {
  streak: StreakInfo;
  goalProgress: DailyGoalProgress;
}

export default function StreakGoalBanner({ streak, goalProgress }: StreakGoalBannerProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [goalInput, setGoalInput] = useState(String(goalProgress.goal));
  const [saving, setSaving] = useState(false);

  const pct = Math.min(100, Math.round((goalProgress.completedToday / goalProgress.goal) * 100));
  const goalMet = goalProgress.completedToday >= goalProgress.goal;

  async function saveGoal() {
    const value = Number(goalInput);
    if (!Number.isFinite(value) || value <= 0) return;
    setSaving(true);
    try {
      await fetch("/api/settings/daily-goal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal: value }),
      });
      setEditing(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card flex flex-wrap items-center gap-6 p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white ${streak.currentStreak > 0 ? "flame-pulse" : ""}`}
          style={{ backgroundImage: "linear-gradient(135deg, var(--warn), var(--critical))" }}
        >
          <Flame className="h-5 w-5" strokeWidth={2} fill="currentColor" />
        </span>
        <div>
          <p className="text-xl font-bold leading-tight">
            <AnimatedNumber value={streak.currentStreak} /> day{streak.currentStreak === 1 ? "" : "s"}
          </p>
          <p className="text-xs text-[var(--subtle-foreground)]">
            {streak.currentStreak > 0 ? "Current streak" : "Start a streak today"}
            {streak.longestStreak > 0 && ` · best: ${streak.longestStreak}`}
          </p>
        </div>
      </div>

      <div className="h-10 w-px bg-[var(--border-color)] hidden sm:block" />

      <div className="flex-1 min-w-[220px] flex items-center gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
          style={{ background: goalMet ? "var(--good-soft)" : "var(--info-soft)", color: goalMet ? "var(--good)" : "var(--brand-dark)" }}
        >
          <Target className="h-5 w-5" strokeWidth={2} />
        </span>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium">
              {goalProgress.completedToday} / {goalProgress.goal} questions today
            </p>
            {!editing ? (
              <button
                type="button"
                onClick={() => {
                  setGoalInput(String(goalProgress.goal));
                  setEditing(true);
                }}
                aria-label="Edit daily goal"
                className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--subtle-foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="input-field w-16 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={saveGoal}
                  disabled={saving}
                  aria-label="Save goal"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--good)] hover:bg-[var(--good-soft)]"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  aria-label="Cancel"
                  className="flex h-6 w-6 items-center justify-center rounded-md text-[var(--subtle-foreground)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--surface-muted)" }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, background: goalMet ? "var(--good)" : "var(--brand)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
