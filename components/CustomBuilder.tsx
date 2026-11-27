"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Layers,
  SlidersHorizontal,
  Timer,
  MinusCircle,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Plus,
  X,
  Hash,
  PlayCircle,
  Loader2,
  type LucideIcon,
} from "lucide-react";
import type {
  Subject,
  Topic,
  Difficulty,
  DifficultyCounts,
  DifficultyPlan,
  TimingType,
  Timing,
  NegativeMarking,
  TestConfig,
  Preset,
  StartTestResponse,
} from "@/lib/types";

// A topic's difficulty lock can either be pinned to one difficulty, or left open ("any").
type DifficultyChoice = Difficulty | "any";

interface DifficultyOption {
  value: Difficulty;
  label: string;
}

const DIFFICULTIES: DifficultyOption[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "super_hard", label: "Super Hard" },
];

const DIFFICULTY_LABELS = Object.fromEntries(DIFFICULTIES.map((d) => [d.value, d.label])) as Record<
  Difficulty,
  string
>;

const DIFFICULTY_DOT_COLOR: Record<Difficulty, string> = {
  easy: "var(--good)",
  medium: "var(--brand)",
  hard: "var(--warn)",
  super_hard: "var(--critical)",
};

interface DifficultyPlanOption {
  value: DifficultyPlan;
  label: string;
  hint: string;
}

const DIFFICULTY_PLANS: DifficultyPlanOption[] = [
  { value: "single", label: "Single level", hint: "Every question is the same difficulty." },
  { value: "random", label: "Random mix", hint: "Difficulty is picked at random from whatever's available." },
  {
    value: "bands",
    label: "Bands (e.g. first 10 easy, next 20 medium…)",
    hint: "Lay out exactly how many questions of each difficulty, in order.",
  },
];

interface TimingTypeOption {
  value: TimingType;
  label: string;
}

const TIMING_TYPES: TimingTypeOption[] = [
  { value: "none", label: "No timer" },
  { value: "total", label: "Total time for the test" },
  { value: "per_question", label: "Per-question timer" },
];

function emptyCounts(): DifficultyCounts {
  return { easy: 0, medium: 0, hard: 0, super_hard: 0, total: 0 };
}

// ~1 minute per question is a simple, round default pace — it scales the suggested total-time
// with however many questions are actually selected, instead of a flat default that made no sense
// for a 5-question set (and was quietly too tight for a 100-question one).
function suggestedMinutes(questionCount: number): number {
  return Math.max(1, Math.round(Number(questionCount) || 0));
}

interface CardProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}

function Card({ title, subtitle, icon: Icon, children }: CardProps) {
  return (
    <section className="card flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        {Icon && (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
          >
            <Icon className="h-4 w-4" strokeWidth={2} />
          </span>
        )}
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-[var(--muted-foreground)] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

interface CountsPanelProps {
  counts: DifficultyCounts;
}

function CountsPanel({ counts }: CountsPanelProps) {
  return (
    <div
      className="rounded-xl p-3.5 sm:p-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
      style={{ background: "var(--surface-muted)" }}
    >
      <span className="font-semibold text-[var(--foreground)]">Bank has:</span>
      {DIFFICULTIES.map((d) => (
        <span key={d.value} className="inline-flex items-center gap-1.5 text-[var(--muted-foreground)]">
          <span
            className="h-2 w-2 rounded-full shrink-0"
            style={{ background: DIFFICULTY_DOT_COLOR[d.value] }}
            aria-hidden="true"
          />
          {counts[d.value]} {d.label.toLowerCase()}
        </span>
      ))}
      <span className="text-[var(--subtle-foreground)]">({counts.total} total matching current filter)</span>
    </div>
  );
}

interface ShortageNoteProps {
  shortages: Difficulty[];
}

function ShortageNote({ shortages }: ShortageNoteProps) {
  if (shortages.length === 0) return null;
  return (
    <p
      className="flex items-start gap-1.5 rounded-lg px-3 py-2 text-xs leading-relaxed"
      style={{ background: "var(--warn-soft)", color: "var(--warn)" }}
    >
      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
      <span>
        Not enough {shortages.map((d) => DIFFICULTY_LABELS[d]).join(", ")} in the bank yet — the missing ones
        will be generated automatically if you&apos;ve set up an OpenAI API key.
      </span>
    </p>
  );
}

// --- Difficulty bands (the "bands" difficulty plan) -----------------------------------------------
interface Band {
  key: number;
  difficulty: Difficulty;
  count: number;
}

// Shape of the one field the custom /api/presets POST route adds beyond a plain error — the rest
// of the response isn't read by this component.
interface SavePresetResponse {
  id?: number;
  error?: string;
}

// /api/start-test returns either a StartTestResponse on success, or { error } on failure (400) —
// modeled as a partial overlay so the duck-typed `data.error` / `data.attemptId` reads below (the
// original JS's exact control flow) keep working without a runtime discriminant check.
interface StartTestApiResponse extends Partial<StartTestResponse> {
  error?: string;
}

export interface Props {
  subjects: Subject[];
  topicsBySubject: Record<number, Topic[]>;
  subjectCounts?: Record<number, DifficultyCounts>;
  topicCounts?: Record<number, DifficultyCounts>;
}

interface MaxSafeTotalInfo {
  cap: number;
  topicId: number;
  topicName: string;
  available: number;
  difficulty: Difficulty;
}

export default function CustomBuilder({ subjects, topicsBySubject, subjectCounts = {}, topicCounts = {} }: Props) {
  const router = useRouter();
  const bandKeyRef = useRef<number>(0);

  // --- Selection -----------------------------------------------------
  const [subjectIds, setSubjectIds] = useState<number[]>([]);
  const [topicIds, setTopicIds] = useState<number[]>([]);
  // Per-topic difficulty pin, e.g. { [topicId]: 'hard' } — lets a specific topic be locked to one
  // difficulty instead of drawing from whatever the overall difficulty plan would pick.
  const [topicDifficulties, setTopicDifficulties] = useState<Record<number, Difficulty>>({});

  // --- Question count & difficulty -----------------------------------
  const [totalQuestions, setTotalQuestions] = useState<number>(20);
  const [difficultyPlan, setDifficultyPlan] = useState<DifficultyPlan>("single");
  const [singleDifficulty, setSingleDifficulty] = useState<Difficulty>("medium");
  const [bands, setBands] = useState<Band[]>([]);

  // --- Timing ----------------------------------------------------------
  const [timingType, setTimingType] = useState<TimingType>("none");
  const [totalMinutes, setTotalMinutes] = useState<number>(() => suggestedMinutes(20));
  const [perQuestionSeconds, setPerQuestionSeconds] = useState<number>(60);
  // Once the user (or a loaded preset) sets an explicit total-time value, stop silently
  // recalculating it every time the question count changes.
  const minutesTouchedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!minutesTouchedRef.current) {
      setTotalMinutes(suggestedMinutes(totalQuestions));
    }
  }, [totalQuestions]);

  // --- Negative marking --------------------------------------------------
  const [negEnabled, setNegEnabled] = useState<boolean>(false);
  const [correctMarks, setCorrectMarks] = useState<number>(1);
  const [wrongPenalty, setWrongPenalty] = useState<number>(0.25);

  // --- Live bank counts ---------------------------------------------------
  const [counts, setCounts] = useState<DifficultyCounts>(emptyCounts());

  // --- Presets --------------------------------------------------------------
  const [presets, setPresets] = useState<Preset[]>([]);
  const [presetName, setPresetName] = useState<string>("");
  const [savingPreset, setSavingPreset] = useState<boolean>(false);
  const [presetError, setPresetError] = useState<string>("");

  // --- Start practice ----------------------------------------------------
  const [starting, setStarting] = useState<boolean>(false);
  const [startError, setStartError] = useState<string>("");

  const selectedSubjects = subjects.filter((s) => subjectIds.includes(s.id));

  function nextBandKey(): number {
    bandKeyRef.current += 1;
    return bandKeyRef.current;
  }

  function newBand(difficulty: Difficulty, count: number): Band {
    return { key: nextBandKey(), difficulty, count };
  }

  // Keep topic selection consistent: a selected topic only survives while its subject is
  // still checked. Works for any number of checked subjects, not just a single one.
  useEffect(() => {
    if (subjectIds.length === 0) {
      // Pruning stale selection state in response to subjectIds changing; there's no prior
      // render to compute this during.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTopicIds((prev) => (prev.length ? [] : prev));
      setTopicDifficulties({});
      return;
    }
    const validIds = new Set(subjectIds.flatMap((sid) => (topicsBySubject[sid] || []).map((t) => t.id)));
    setTopicIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
    setTopicDifficulties((prev) => {
      const next = Object.fromEntries(Object.entries(prev).filter(([id]) => validIds.has(Number(id))));
      return Object.keys(next).length === Object.keys(prev).length ? prev : (next as Record<number, Difficulty>);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectIds]);

  // Fetch live bank counts whenever subject/topic scope changes.
  const subjectIdsKey = subjectIds.slice().sort((a, b) => a - b).join(",");
  const topicIdsKey = topicIds.slice().sort((a, b) => a - b).join(",");

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const params = new URLSearchParams();
      if (subjectIds.length) params.set("subjectIds", subjectIds.join(","));
      if (topicIds.length) params.set("topicIds", topicIds.join(","));
      try {
        const res = await fetch(`/api/question-counts?${params.toString()}`);
        const data: DifficultyCounts = await res.json();
        if (!cancelled) setCounts(data);
      } catch {
        if (!cancelled) setCounts(emptyCounts());
      }
    }
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectIdsKey, topicIdsKey]);

  // Load presets on mount.
  useEffect(() => {
    loadPresets();
  }, []);

  async function loadPresets(): Promise<void> {
    try {
      const res = await fetch("/api/presets");
      const data: unknown = await res.json();
      setPresets(Array.isArray(data) ? (data as Preset[]) : []);
    } catch {
      setPresets([]);
    }
  }

  function toggleSubject(id: number): void {
    setSubjectIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleTopic(id: number): void {
    setTopicIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setTopicDifficulties((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function setTopicDifficulty(id: number, value: DifficultyChoice): void {
    setTopicDifficulties((prev) => {
      if (value === "any") {
        if (!(id in prev)) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: value };
    });
  }

  function handleDifficultyPlanChange(plan: DifficultyPlan): void {
    setDifficultyPlan(plan);
    if (plan === "bands" && bands.length === 0) {
      setBands([newBand("easy", totalQuestions || 0)]);
    }
  }

  function addBand(): void {
    setBands((prev) => [...prev, newBand("easy", 0)]);
  }

  function updateBand(key: number, patch: Partial<Pick<Band, "difficulty" | "count">>): void {
    setBands((prev) => prev.map((b) => (b.key === key ? { ...b, ...patch } : b)));
  }

  function removeBand(key: number): void {
    setBands((prev) => prev.filter((b) => b.key !== key));
  }

  // Mirrors the engine's even-split-with-remainder math (lib/testEngine.js) purely for a live
  // preview — the server computes the real, authoritative split when the test is actually built.
  const overriddenTopicIds = useMemo<number[]>(
    () => topicIds.filter((id) => topicDifficulties[id] && (topicDifficulties[id] as DifficultyChoice) !== "any"),
    [topicIds, topicDifficulties]
  );

  // How many ways the total gets split: one slice per locked topic, plus one more for whatever's
  // left open (untouched subjects / unnarrowed topics) — shared by the share preview below and by
  // the hard cap on totalQuestions, so both always agree on the same split.
  const numSlices = useMemo<number>(() => {
    if (overriddenTopicIds.length === 0) return 0;
    const freeTopicIds = topicIds.filter((id) => !overriddenTopicIds.includes(id));
    const narrowedSubjectIds = new Set<number>();
    for (const id of topicIds) {
      const owner = subjects.find((s) => (topicsBySubject[s.id] || []).some((t) => t.id === id));
      if (owner) narrowedSubjectIds.add(owner.id);
    }
    const hasRemainingPool = subjectIds.some((sid) => !narrowedSubjectIds.has(sid)) || freeTopicIds.length > 0;
    return overriddenTopicIds.length + (hasRemainingPool ? 1 : 0);
  }, [overriddenTopicIds, topicIds, subjectIds, subjects, topicsBySubject]);

  const topicShares = useMemo<Record<number, number>>(() => {
    if (overriddenTopicIds.length === 0 || numSlices === 0) return {};
    const safeTotal = Math.max(0, Math.floor(Number(totalQuestions) || 0));
    const baseShare = Math.floor(safeTotal / numSlices);
    let remainder = safeTotal - baseShare * numSlices;
    const shares: Record<number, number> = {};
    for (const id of overriddenTopicIds) {
      shares[id] = baseShare + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder -= 1;
    }
    return shares;
  }, [overriddenTopicIds, numSlices, totalQuestions]);

  // The hard ceiling on totalQuestions: whichever locked topic has the least headroom caps the
  // whole set, since every locked topic's share grows with the total (the split is even). Capping
  // here — instead of just flagging a shortage after the fact — means a configuration that can't
  // actually be delivered is never selectable in the first place.
  const maxSafeTotalInfo = useMemo<MaxSafeTotalInfo | null>(() => {
    if (overriddenTopicIds.length === 0 || numSlices === 0) return null;
    let tightest: MaxSafeTotalInfo | null = null;
    for (const id of overriddenTopicIds) {
      const difficulty = topicDifficulties[id];
      const available = topicCounts[id]?.[difficulty] || 0;
      const cap = available * numSlices;
      if (!tightest || cap < tightest.cap) {
        const owner = subjects.find((s) => (topicsBySubject[s.id] || []).some((t) => t.id === id));
        const topicName = (topicsBySubject[owner?.id as number] || []).find((t) => t.id === id)?.name || "a topic";
        tightest = { cap, topicId: id, topicName, available, difficulty };
      }
    }
    return tightest;
  }, [overriddenTopicIds, numSlices, topicCounts, topicDifficulties, subjects, topicsBySubject]);

  const maxSafeTotal = maxSafeTotalInfo?.cap ?? null;

  // Keep totalQuestions inside the safe ceiling even when the ceiling itself moves (e.g. locking a
  // second topic, or switching a lock to a scarcer difficulty) — not just when the number input changes.
  useEffect(() => {
    if (maxSafeTotal != null && Number(totalQuestions) > maxSafeTotal) {
      // Clamping totalQuestions when the ceiling itself moves (new topic locked, difficulty
      // switched); not computable during render.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTotalQuestions(maxSafeTotal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxSafeTotal]);

  const bandsTotal = useMemo<number>(() => bands.reduce((sum, b) => sum + (Number(b.count) || 0), 0), [bands]);
  const bandsOk = difficultyPlan !== "bands" || (totalQuestions > 0 && bandsTotal === Number(totalQuestions));

  // Aggregate requested-per-difficulty so we can flag shortages against the live bank counts.
  const requestedByDifficulty = useMemo<Record<Difficulty, number>>(() => {
    const req: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0, super_hard: 0 };
    if (difficultyPlan === "single") {
      req[singleDifficulty] = Number(totalQuestions) || 0;
    } else if (difficultyPlan === "bands") {
      for (const b of bands) {
        req[b.difficulty] = (req[b.difficulty] || 0) + (Number(b.count) || 0);
      }
    }
    return req;
  }, [difficultyPlan, singleDifficulty, bands, totalQuestions]);

  const singleShortage =
    difficultyPlan === "single" && requestedByDifficulty[singleDifficulty] > (counts[singleDifficulty] || 0);

  const bandShortages = useMemo<Difficulty[]>(() => {
    if (difficultyPlan !== "bands") return [];
    return DIFFICULTIES.map((d) => d.value).filter(
      (value) => requestedByDifficulty[value] > (counts[value] || 0)
    );
  }, [difficultyPlan, requestedByDifficulty, counts]);

  const randomShortage =
    difficultyPlan === "random" && Number(totalQuestions) > (counts.total || 0);

  const canStart = subjectIds.length > 0 && Number(totalQuestions) > 0 && bandsOk && !starting;

  function deriveTitle(): string {
    if (subjectIds.length === 0) return "Custom Practice";
    const names = subjects.filter((s) => subjectIds.includes(s.id)).map((s) => s.name);
    return `Custom Practice: ${names.join(" + ")}`;
  }

  function buildTiming(): Timing {
    if (timingType === "total") {
      return { type: "total", totalSeconds: Math.max(0, Math.round(Number(totalMinutes) || 0) * 60) };
    }
    if (timingType === "per_question") {
      return { type: "per_question", perQuestionSeconds: Number(perQuestionSeconds) || 0 };
    }
    return { type: "none" };
  }

  function buildConfig(): TestConfig {
    const config: TestConfig = {
      mode: "custom",
      title: deriveTitle(),
      subjectIds,
      topicIds,
      topicDifficulties,
      totalQuestions: Number(totalQuestions) || 0,
      difficultyPlan,
      timing: buildTiming(),
      negativeMarking: {
        enabled: negEnabled,
        correctMarks: Number(correctMarks) || 0,
        wrongPenalty: Number(wrongPenalty) || 0,
      },
    };
    if (difficultyPlan === "single") {
      config.singleDifficulty = singleDifficulty;
    } else if (difficultyPlan === "bands") {
      config.bands = bands.map((b) => ({ difficulty: b.difficulty, count: Number(b.count) || 0 }));
    }
    return config;
  }

  function applyPreset(config: TestConfig): void {
    setSubjectIds(Array.isArray(config.subjectIds) ? config.subjectIds : []);
    setTopicIds(Array.isArray(config.topicIds) ? config.topicIds : []);
    setTopicDifficulties(
      config.topicDifficulties && typeof config.topicDifficulties === "object" ? config.topicDifficulties : {}
    );
    setTotalQuestions(config.totalQuestions ?? 20);
    setDifficultyPlan(config.difficultyPlan || "single");
    setSingleDifficulty(config.singleDifficulty || "medium");
    setBands(
      Array.isArray(config.bands)
        ? config.bands.map((b) => newBand(b.difficulty, b.count))
        : []
    );

    const timing: Timing = config.timing || { type: "none" };
    setTimingType(timing.type || "none");
    minutesTouchedRef.current = timing.type === "total";
    setTotalMinutes(
      timing.type === "total" ? Math.round((timing.totalSeconds || 0) / 60) : suggestedMinutes(config.totalQuestions ?? 20)
    );
    setPerQuestionSeconds(timing.type === "per_question" ? timing.perQuestionSeconds || 60 : 60);

    const nm: NegativeMarking = config.negativeMarking || { enabled: false, correctMarks: 1, wrongPenalty: 0.25 };
    setNegEnabled(Boolean(nm.enabled));
    setCorrectMarks(nm.correctMarks ?? 1);
    setWrongPenalty(nm.wrongPenalty ?? 0.25);

    setStartError("");
  }

  async function handleSavePreset(): Promise<void> {
    if (!presetName.trim()) {
      setPresetError("Enter a name for the preset.");
      return;
    }
    if (subjectIds.length === 0) {
      setPresetError("Select at least one subject before saving a preset.");
      return;
    }
    if (!bandsOk) {
      setPresetError("Fix the difficulty bands (they must add up to the total questions) before saving.");
      return;
    }
    setSavingPreset(true);
    setPresetError("");
    try {
      const res = await fetch("/api/presets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: presetName.trim(), config: buildConfig() }),
      });
      const data: SavePresetResponse = await res.json();
      if (!res.ok || data.error) {
        setPresetError(data.error || "Could not save preset.");
      } else {
        setPresetName("");
        await loadPresets();
      }
    } catch {
      setPresetError("Network error — please try again.");
    } finally {
      setSavingPreset(false);
    }
  }

  async function handleDeletePreset(id: number): Promise<void> {
    try {
      await fetch(`/api/presets/${id}`, { method: "DELETE" });
      await loadPresets();
    } catch {
      // Non-critical — the list will just look stale until the next load.
    }
  }

  async function handleStart(): Promise<void> {
    setStartError("");
    setStarting(true);
    try {
      const res = await fetch("/api/start-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildConfig()),
      });
      const data: StartTestApiResponse = await res.json();
      if (!res.ok || data.error) {
        setStartError(data.error || "Something went wrong starting the test.");
        setStarting(false);
        return;
      }
      router.push(`/test/${data.attemptId}`);
    } catch {
      setStartError("Network error — please try again.");
      setStarting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Presets */}
      <Card
        icon={Bookmark}
        title="Presets"
        subtitle="Load a saved setup, or save your current setup for next time."
      >
        <div className="flex flex-wrap gap-2">
          {presets.length === 0 && (
            <p className="text-sm text-[var(--subtle-foreground)] italic">No saved presets yet.</p>
          )}
          {presets.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1 rounded-full border pl-3.5 pr-1.5 py-1.5 text-sm"
              style={{ borderColor: "var(--border-color)", background: "var(--surface-muted)" }}
            >
              <button
                type="button"
                onClick={() => applyPreset(p.config)}
                className="font-medium transition-colors hover:text-[var(--brand)]"
              >
                {p.name}
              </button>
              <button
                type="button"
                onClick={() => handleDeletePreset(p.id)}
                aria-label={`Delete preset ${p.name}`}
                className="flex h-5 w-5 items-center justify-center rounded-full text-[var(--subtle-foreground)] transition-colors hover:bg-[var(--critical-soft)] hover:text-[var(--critical)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPresetName(e.target.value)}
            placeholder="Name this setup…"
            className="input-field flex-1 min-w-[180px]"
          />
          <button type="button" onClick={handleSavePreset} disabled={savingPreset} className="btn btn-secondary btn-sm">
            {savingPreset ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5" /> Save as preset
              </>
            )}
          </button>
        </div>
        {presetError && (
          <p className="flex items-center gap-1.5 text-sm" style={{ color: "var(--critical)" }}>
            <XCircle className="h-4 w-4 shrink-0" /> {presetError}
          </p>
        )}
      </Card>

      {/* Subjects & topics */}
      <Card
        icon={Layers}
        title="Subjects & Topics"
        subtitle="Pick one or more subjects, then optionally narrow each one down to specific topics."
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {subjects.map((subject) => {
            const checked = subjectIds.includes(subject.id);
            const total = subjectCounts[subject.id]?.total ?? 0;
            return (
              <label
                key={subject.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 cursor-pointer text-sm font-medium transition-all duration-150 ${
                  checked ? "shadow-sm" : "hover:-translate-y-0.5 hover:shadow-sm"
                }`}
                style={
                  checked
                    ? { borderColor: "var(--brand)", background: "var(--info-soft)", color: "var(--brand-dark)" }
                    : { borderColor: "var(--border-color)" }
                }
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="accent-[var(--brand)]"
                    checked={checked}
                    onChange={() => toggleSubject(subject.id)}
                  />
                  {subject.name}
                </span>
                <span className="text-xs font-normal text-[var(--subtle-foreground)]">{total}</span>
              </label>
            );
          })}
        </div>

        {subjectIds.length === 0 && (
          <p className="flex items-center gap-1.5 text-xs text-[var(--subtle-foreground)]">
            <Info className="h-3.5 w-3.5 shrink-0" /> Select at least one subject to continue.
          </p>
        )}

        {selectedSubjects.length > 0 && (
          <div className="flex flex-col gap-5 pt-3 border-t mt-1">
            {selectedSubjects.length > 1 && (
              <p className="flex items-center gap-1.5 text-xs text-[var(--subtle-foreground)] -mb-2">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Multiple subjects selected — pick topics within each one below, or leave a subject&apos;s topics
                unchecked to draw from anywhere in it.
              </p>
            )}
            {selectedSubjects.map((subject) => {
              const topics = topicsBySubject[subject.id] || [];
              return (
                <div key={subject.id} className="flex flex-col gap-2">
                  <h3 className="text-sm font-semibold">Topics in {subject.name}</h3>
                  {topics.length === 0 ? (
                    <p className="text-sm text-[var(--subtle-foreground)]">
                      No topics defined for this subject yet — practice will draw from any question in it.
                    </p>
                  ) : (
                    <>
                      <p className="text-xs text-[var(--subtle-foreground)]">
                        Leave all unchecked to include any topic in this subject.
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {topics.map((topic) => {
                          const checked = topicIds.includes(topic.id);
                          const tc = topicCounts[topic.id] || emptyCounts();
                          const topicDifficulty = (topicDifficulties[topic.id] || "any") as DifficultyChoice;
                          const share = topicShares[topic.id];
                          const topicShortage =
                            checked &&
                            topicDifficulty !== "any" &&
                            typeof share === "number" &&
                            share > (tc[topicDifficulty] || 0);
                          return (
                            <div
                              key={topic.id}
                              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border px-3 py-2 text-sm transition-all duration-150"
                              style={
                                checked
                                  ? { borderColor: "var(--brand)", background: "var(--info-soft)", color: "var(--brand-dark)" }
                                  : { borderColor: "var(--border-color)" }
                              }
                            >
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  className="accent-[var(--brand)]"
                                  checked={checked}
                                  onChange={() => toggleTopic(topic.id)}
                                />
                                {topic.name}
                              </label>
                              <div className="flex items-center gap-3 flex-wrap">
                                <span className="flex items-center gap-2.5 text-xs text-[var(--subtle-foreground)]">
                                  <span className="font-semibold text-[var(--foreground)]">{tc.total}</span>
                                  {DIFFICULTIES.map((d) => (
                                    <span
                                      key={d.value}
                                      className="flex items-center gap-1"
                                      title={`${d.label}: ${tc[d.value]}`}
                                    >
                                      <span
                                        className="h-1.5 w-1.5 rounded-full shrink-0"
                                        style={{ background: DIFFICULTY_DOT_COLOR[d.value] }}
                                        aria-hidden="true"
                                      />
                                      {tc[d.value]}
                                    </span>
                                  ))}
                                </span>
                                {checked && (
                                  <select
                                    value={topicDifficulty}
                                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                                      setTopicDifficulty(topic.id, e.target.value as DifficultyChoice)
                                    }
                                    className="input-field py-1 pr-7 text-xs w-32"
                                  >
                                    <option value="any">Any difficulty</option>
                                    {DIFFICULTIES.map((d) => (
                                      <option key={d.value} value={d.value}>
                                        {d.label} only
                                      </option>
                                    ))}
                                  </select>
                                )}
                                {topicDifficulty !== "any" && typeof share === "number" && (
                                  <span
                                    className="badge"
                                    style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}
                                  >
                                    ~{share} questions
                                  </span>
                                )}
                                {topicShortage && (
                                  <span
                                    className="flex items-center gap-1 text-xs"
                                    style={{ color: "var(--warn)" }}
                                    title={`Only ${tc[topicDifficulty as Difficulty] || 0} ${DIFFICULTY_LABELS[
                                      topicDifficulty as Difficulty
                                    ].toLowerCase()} question(s) here — the rest will be AI-generated if you've set up a key.`}
                                  >
                                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <CountsPanel counts={counts} />
      </Card>

      {/* Question count & difficulty */}
      <Card icon={SlidersHorizontal} title="Question Count & Difficulty">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 text-sm font-medium" htmlFor="totalQuestions">
            <Hash className="h-3.5 w-3.5 text-[var(--subtle-foreground)]" />
            Total questions
          </label>
          <input
            id="totalQuestions"
            type="number"
            min={1}
            max={maxSafeTotal != null ? Math.min(200, maxSafeTotal) : 200}
            value={totalQuestions}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              const raw = Number(e.target.value);
              setTotalQuestions(maxSafeTotal != null ? Math.min(raw, maxSafeTotal) : raw);
            }}
            className="input-field w-24"
          />
        </div>

        {maxSafeTotalInfo && (
          <p className="flex items-start gap-1.5 text-xs text-[var(--subtle-foreground)]">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            Capped at {maxSafeTotalInfo.cap} — &quot;{maxSafeTotalInfo.topicName}&quot; ({DIFFICULTY_LABELS[maxSafeTotalInfo.difficulty]})
            only has {maxSafeTotalInfo.available} question{maxSafeTotalInfo.available === 1 ? "" : "s"} available.
          </p>
        )}

        <div className="flex flex-col gap-2">
          {DIFFICULTY_PLANS.map((opt) => {
            const checked = difficultyPlan === opt.value;
            return (
              <label
                key={opt.value}
                className="flex items-start gap-3 rounded-xl border px-3.5 py-3 cursor-pointer transition-all duration-150"
                style={checked ? { borderColor: "var(--brand)", background: "var(--info-soft)" } : { borderColor: "var(--border-color)" }}
              >
                <input
                  type="radio"
                  name="difficultyPlan"
                  className="accent-[var(--brand)] mt-0.5"
                  checked={checked}
                  onChange={() => handleDifficultyPlanChange(opt.value)}
                />
                <span>
                  <span className="font-medium text-sm">{opt.label}</span>
                  <span className="block text-xs text-[var(--muted-foreground)] mt-0.5">{opt.hint}</span>
                </span>
              </label>
            );
          })}
        </div>

        {difficultyPlan === "single" && (
          <div className="flex flex-col gap-2 pl-1 sm:pl-6">
            <select
              value={singleDifficulty}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSingleDifficulty(e.target.value as Difficulty)}
              className="input-field w-40 pr-8"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            {singleShortage && <ShortageNote shortages={[singleDifficulty]} />}
          </div>
        )}

        {difficultyPlan === "random" && randomShortage && (
          <div className="pl-1 sm:pl-6">
            <p
              className="flex items-start gap-1.5 rounded-lg px-3 py-2 text-xs leading-relaxed"
              style={{ background: "var(--warn-soft)", color: "var(--warn)" }}
            >
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              The bank only has {counts.total} matching question(s) right now — the missing ones will be
              generated automatically if you&apos;ve set up an OpenAI API key.
            </p>
          </div>
        )}

        {difficultyPlan === "bands" && (
          <div className="flex flex-col gap-2 pl-1 sm:pl-6">
            {bands.map((band) => (
              <div key={band.key} className="flex items-center gap-2">
                <select
                  value={band.difficulty}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                    updateBand(band.key, { difficulty: e.target.value as Difficulty })
                  }
                  className="input-field w-36 pr-8"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d.value} value={d.value}>
                      {d.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  value={band.count}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    updateBand(band.key, { count: Number(e.target.value) })
                  }
                  className="input-field w-20"
                />
                <span className="text-xs text-[var(--subtle-foreground)]">questions</span>
                <button
                  type="button"
                  onClick={() => removeBand(band.key)}
                  aria-label="Remove band"
                  className="ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-[var(--subtle-foreground)] transition-colors hover:bg-[var(--critical-soft)] hover:text-[var(--critical)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            <button type="button" onClick={addBand} className="btn btn-ghost btn-sm self-start">
              <Plus className="h-3.5 w-3.5" /> Add band
            </button>
            <p
              className="flex items-center gap-1.5 text-sm font-medium"
              style={{ color: bandsOk ? "var(--good)" : "var(--critical)" }}
            >
              {bandsOk ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              Bands total: {bandsTotal} / {Number(totalQuestions) || 0}
            </p>
            <ShortageNote shortages={bandShortages} />
          </div>
        )}
      </Card>

      {/* Timing */}
      <Card icon={Timer} title="Timing">
        <div className="flex flex-col gap-2">
          {TIMING_TYPES.map((opt) => {
            const checked = timingType === opt.value;
            return (
              <label
                key={opt.value}
                className="flex items-center gap-3 rounded-xl border px-3.5 py-3 cursor-pointer text-sm font-medium transition-all duration-150"
                style={checked ? { borderColor: "var(--brand)", background: "var(--info-soft)" } : { borderColor: "var(--border-color)" }}
              >
                <input
                  type="radio"
                  name="timingType"
                  className="accent-[var(--brand)]"
                  checked={checked}
                  onChange={() => setTimingType(opt.value)}
                />
                {opt.label}
              </label>
            );
          })}

          {timingType === "total" && (
            <div className="flex items-center gap-2 pl-1 sm:pl-6 pt-1">
              <input
                type="number"
                min={1}
                value={totalMinutes}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  minutesTouchedRef.current = true;
                  setTotalMinutes(Number(e.target.value));
                }}
                className="input-field w-24"
              />
              <span className="text-sm text-[var(--muted-foreground)]">minutes total</span>
            </div>
          )}

          {timingType === "per_question" && (
            <div className="flex flex-col gap-1 pl-1 sm:pl-6 pt-1">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={perQuestionSeconds}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPerQuestionSeconds(Number(e.target.value))}
                  className="input-field w-24"
                />
                <span className="text-sm text-[var(--muted-foreground)]">seconds per question</span>
              </div>
              <p className="text-xs text-[var(--subtle-foreground)]">
                e.g. set this to 10 seconds for a speed-math drill.
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Negative marking */}
      <Card icon={MinusCircle} title="Negative Marking">
        <label className="flex items-center gap-2 text-sm font-medium cursor-pointer w-fit">
          <input
            type="checkbox"
            className="accent-[var(--brand)]"
            checked={negEnabled}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNegEnabled(e.target.checked)}
          />
          Enable negative marking
        </label>
        {negEnabled && (
          <div className="flex flex-wrap gap-6 pl-1 sm:pl-6">
            <label className="flex flex-col gap-1.5 text-sm">
              Marks per correct answer
              <input
                type="number"
                step="0.25"
                value={correctMarks}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCorrectMarks(Number(e.target.value))}
                className="input-field w-24"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm">
              Penalty per wrong answer
              <input
                type="number"
                step="0.25"
                value={wrongPenalty}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWrongPenalty(Number(e.target.value))}
                className="input-field w-24"
              />
            </label>
          </div>
        )}
      </Card>

      {/* Start */}
      <div className="flex flex-col gap-3 pb-2">
        {startError && (
          <p className="flex items-center gap-1.5 text-sm" style={{ color: "var(--critical)" }}>
            <XCircle className="h-4 w-4 shrink-0" /> {startError}
          </p>
        )}
        <button
          type="button"
          onClick={handleStart}
          disabled={!canStart}
          className="btn btn-primary self-start"
        >
          {starting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Starting…
            </>
          ) : (
            <>
              <PlayCircle className="h-4 w-4" /> Start Practice
            </>
          )}
        </button>
      </div>
    </div>
  );
}
