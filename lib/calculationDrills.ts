// Deterministic "speed math" drills for banking-exam calculation practice: squares, cubes,
// multiplication tables, and the fraction-to-percentage conversion chart coaching material calls
// the "best fraction table". Generated programmatically rather than hand-authored, since the
// question/answer/explanation is a pure function of a number range.

import { Difficulty } from "./types";

// Local return-row shape matching what lib/seed.ts expects to insert into the `questions` table
// (difficulty, question_text, options, correct_index, explanation) for every calc-drill question.
export interface DrillQuestion {
  difficulty: Difficulty;
  question_text: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

interface DifficultyBandRange {
  min: number;
  max: number;
  difficulty: Difficulty;
}

interface FractionEntry {
  k: number;
  d: number;
  difficulty: Difficulty;
  candidatePairs: [number, number][];
}

export interface CalculationDrill {
  topicName: string;
  generate: () => DrillQuestion[];
}

function shuffleWithCorrectAnswer<T>(
  correct: T,
  distractors: T[],
  formatValue: (v: T) => string
): { options: string[]; correct_index: number } {
  const options = [correct, ...distractors];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { options: options.map(formatValue), correct_index: options.indexOf(correct) };
}

/** Pick `count` distinct, positive wrong answers near `correct`, always offset by a multiple of
 *  10 — so every option shares `correct`'s unit digit. Squares/cubes/tables all have well-known
 *  "the answer's last digit tells you a lot" shortcuts (e.g. a square ending in 9 must come from a
 *  base ending in 3 or 7); if the wrong options don't share that last digit, the question is
 *  solvable from the unit digit alone without ever computing the real answer. Offsetting by a
 *  multiple of 10 closes that off while still landing close enough to be a plausible mistake. */
function pickDistractors(correct: number, count: number, minValue = 0): number[] {
  const seen = new Set([correct]);
  const result: number[] = [];
  const multipliers = Array.from({ length: 9 }, (_, i) => i + 1); // 10, 20, ..., 90
  for (let i = multipliers.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [multipliers[i], multipliers[j]] = [multipliers[j], multipliers[i]];
  }
  for (const m of multipliers) {
    const signs = Math.random() < 0.5 ? [1, -1] : [-1, 1];
    for (const sign of signs) {
      const candidate = correct + sign * m * 10;
      if (candidate > minValue && !seen.has(candidate)) {
        seen.add(candidate);
        result.push(candidate);
        if (result.length === count) return result;
      }
    }
  }
  let guard = 0;
  let k = multipliers.length + 1;
  while (result.length < count && guard < 200) {
    guard++;
    const sign = Math.random() < 0.5 ? -1 : 1;
    const candidate = correct + sign * k * 10;
    k += 1;
    if (candidate > minValue && !seen.has(candidate)) {
      seen.add(candidate);
      result.push(candidate);
    }
  }
  return result;
}

function pickDistractorsFloat(correct: number, candidates: number[], count: number): number[] {
  const key = (v: number) => (Math.round(v * 100) / 100).toFixed(2);
  const seen = new Set([key(correct)]);
  const result: number[] = [];
  for (const c of candidates) {
    if (c <= 0 || c >= 100) continue;
    const k = key(c);
    if (seen.has(k)) continue;
    seen.add(k);
    result.push(Math.round(c * 100) / 100);
    if (result.length === count) break;
  }
  let guard = 0;
  while (result.length < count && guard < 100) {
    guard++;
    const sign = Math.random() < 0.5 ? -1 : 1;
    const jitter = Math.round((correct + sign * (Math.random() * 5 + 0.5)) * 100) / 100;
    const k = key(jitter);
    if (jitter > 0 && jitter < 100 && !seen.has(k)) {
      seen.add(k);
      result.push(jitter);
    }
  }
  return result;
}

function bandDifficulty(value: number, bands: DifficultyBandRange[]): Difficulty {
  for (const b of bands) {
    if (value >= b.min && value <= b.max) return b.difficulty;
  }
  return "medium";
}

const toStr = (v: number): string => String(v);

function formatPercent(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(2)}%`;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

// Four even quarters of each requested range — not three — so "Super Hard" is a real, non-empty
// tier instead of silently returning zero questions in the custom builder.

export function generateSquareQuestions({ from = 1, to = 150 }: { from?: number; to?: number } = {}): DrillQuestion[] {
  const bands: DifficultyBandRange[] = [
    { min: from, max: 37, difficulty: "easy" },
    { min: 38, max: 75, difficulty: "medium" },
    { min: 76, max: 112, difficulty: "hard" },
    { min: 113, max: to, difficulty: "super_hard" },
  ];
  const rows: DrillQuestion[] = [];
  for (let n = from; n <= to; n++) {
    const correct = n * n;
    const distractors = pickDistractors(correct, 3);
    const { options, correct_index } = shuffleWithCorrectAnswer(correct, distractors, toStr);
    rows.push({
      difficulty: bandDifficulty(n, bands),
      question_text: `What is ${n}²?`,
      options,
      correct_index,
      explanation: `${n}² = ${n} × ${n} = ${correct}`,
    });
  }
  return rows;
}

export function generateCubeQuestions({ from = 1, to = 50 }: { from?: number; to?: number } = {}): DrillQuestion[] {
  const bands: DifficultyBandRange[] = [
    { min: from, max: 12, difficulty: "easy" },
    { min: 13, max: 25, difficulty: "medium" },
    { min: 26, max: 37, difficulty: "hard" },
    { min: 38, max: to, difficulty: "super_hard" },
  ];
  const rows: DrillQuestion[] = [];
  for (let n = from; n <= to; n++) {
    const correct = n * n * n;
    const distractors = pickDistractors(correct, 3);
    const { options, correct_index } = shuffleWithCorrectAnswer(correct, distractors, toStr);
    rows.push({
      difficulty: bandDifficulty(n, bands),
      question_text: `What is ${n}³?`,
      options,
      correct_index,
      explanation: `${n}³ = ${n} × ${n} × ${n} = ${correct}`,
    });
  }
  return rows;
}

// Multiplier starts at 2 (skips the trivial "N × 1") and runs to 10, matching the standard
// school/coaching "table of N" convention.
export function generateTableQuestions({
  from = 1,
  to = 100,
  multiplierFrom = 2,
  multiplierTo = 10,
}: { from?: number; to?: number; multiplierFrom?: number; multiplierTo?: number } = {}): DrillQuestion[] {
  const bands: DifficultyBandRange[] = [
    { min: from, max: 25, difficulty: "easy" },
    { min: 26, max: 50, difficulty: "medium" },
    { min: 51, max: 75, difficulty: "hard" },
    { min: 76, max: to, difficulty: "super_hard" },
  ];
  const rows: DrillQuestion[] = [];
  for (let n = from; n <= to; n++) {
    const difficulty = bandDifficulty(n, bands);
    for (let m = multiplierFrom; m <= multiplierTo; m++) {
      const correct = n * m;
      const distractors = pickDistractors(correct, 3);
      const { options, correct_index } = shuffleWithCorrectAnswer(correct, distractors, toStr);
      rows.push({
        difficulty,
        question_text: `${n} × ${m} = ?`,
        options,
        correct_index,
        explanation: `${n} × ${m} = ${correct}`,
      });
    }
  }
  return rows;
}

function fractionDistractorFractions(
  correctK: number,
  correctD: number,
  candidatePairs: [number, number][],
  count: number
): string[] {
  const valueKey = (ck: number, cd: number) => Math.round((ck / cd) * 10000);
  const seenValues = new Set([valueKey(correctK, correctD)]);
  const seenStrings = new Set([`${correctK}/${correctD}`]);
  const result: string[] = [];
  for (const [ck, cd] of candidatePairs) {
    if (ck <= 0 || cd <= 1 || ck >= cd) continue;
    const str = `${ck}/${cd}`;
    const vk = valueKey(ck, cd);
    if (seenStrings.has(str) || seenValues.has(vk)) continue;
    seenStrings.add(str);
    seenValues.add(vk);
    result.push(str);
    if (result.length === count) break;
  }
  let guard = 0;
  while (result.length < count && guard < 100) {
    guard++;
    const jitterD = correctD + (Math.floor(Math.random() * 7) - 3);
    const jitterK = Math.max(1, correctK + (Math.floor(Math.random() * 3) - 1));
    if (jitterD <= 1 || jitterK >= jitterD) continue;
    const str = `${jitterK}/${jitterD}`;
    const vk = valueKey(jitterK, jitterD);
    if (!seenStrings.has(str) && !seenValues.has(vk)) {
      seenStrings.add(str);
      seenValues.add(vk);
      result.push(str);
    }
  }
  return result;
}

// "Best fraction table": the fraction <-> percentage conversion chart. Full set of reduced
// numerators for denominators 2-20 (matches the standard "Fraction to Percentage Table 1 to 20"
// coaching chart), then unit fractions only (1/d) from 21-30, since compound numerators past 20
// aren't part of the conventional chart. Shared by both directions so the same k/d pairs (and the
// same "nearby fraction" candidate pool) back both the forward and reverse drill.
function fractionEntries({
  from = 2,
  to = 30,
  fullTableTo = 20,
}: { from?: number; to?: number; fullTableTo?: number } = {}): FractionEntry[] {
  const bands: DifficultyBandRange[] = [
    { min: from, max: 8, difficulty: "easy" },
    { min: 9, max: 15, difficulty: "medium" },
    { min: 16, max: 22, difficulty: "hard" },
    { min: 23, max: to, difficulty: "super_hard" },
  ];
  const entries: FractionEntry[] = [];
  for (let d = from; d <= to; d++) {
    const numerators =
      d <= fullTableTo
        ? Array.from({ length: d - 1 }, (_, i) => i + 1).filter((k) => gcd(k, d) === 1)
        : [1];
    for (const k of numerators) {
      const candidatePairs: [number, number][] = [
        [k, d + 1],
        [k, d - 1],
        [k + 1, d],
        [k > 1 ? k - 1 : k + 2, d],
      ];
      entries.push({ k, d, difficulty: bandDifficulty(d, bands), candidatePairs });
    }
  }
  return entries;
}

export function generateFractionQuestions({
  from = 2,
  to = 30,
  fullTableTo = 20,
}: { from?: number; to?: number; fullTableTo?: number } = {}): DrillQuestion[] {
  return fractionEntries({ from, to, fullTableTo }).map(({ k, d, difficulty, candidatePairs }) => {
    const correctPct = Math.round(((k / d) * 100) * 100) / 100;
    const candidates = candidatePairs
      .filter(([ck, cd]) => ck > 0 && cd > 1)
      .map(([ck, cd]) => Math.round((ck / cd) * 100 * 100) / 100)
      .concat([Math.round((correctPct + 1) * 100) / 100, Math.round((correctPct - 1) * 100) / 100]);
    const distractors = pickDistractorsFloat(correctPct, candidates, 3);
    const { options, correct_index } = shuffleWithCorrectAnswer(correctPct, distractors, formatPercent);
    return {
      difficulty,
      question_text: `What is ${k}/${d} as a percentage?`,
      options,
      correct_index,
      explanation: `${k}/${d} = ${formatPercent(correctPct)}`,
    };
  });
}

export function generatePercentageToFractionQuestions({
  from = 2,
  to = 30,
  fullTableTo = 20,
}: { from?: number; to?: number; fullTableTo?: number } = {}): DrillQuestion[] {
  return fractionEntries({ from, to, fullTableTo }).map(({ k, d, difficulty, candidatePairs }) => {
    const correctPct = Math.round(((k / d) * 100) * 100) / 100;
    const correctFraction = `${k}/${d}`;
    const distractors = fractionDistractorFractions(k, d, candidatePairs, 3);
    const { options, correct_index } = shuffleWithCorrectAnswer(correctFraction, distractors, (v) => v);
    return {
      difficulty,
      question_text: `${formatPercent(correctPct)} is equal to which fraction?`,
      options,
      correct_index,
      explanation: `${formatPercent(correctPct)} = ${correctFraction}`,
    };
  });
}

export const CALCULATION_DRILLS: CalculationDrill[] = [
  { topicName: "Squares (1-150)", generate: () => generateSquareQuestions({ from: 1, to: 150 }) },
  { topicName: "Cubes (1-50)", generate: () => generateCubeQuestions({ from: 1, to: 50 }) },
  { topicName: "Tables (1-100)", generate: () => generateTableQuestions({ from: 1, to: 100 }) },
  { topicName: "Fraction to Percentage", generate: () => generateFractionQuestions({ from: 2, to: 30 }) },
  { topicName: "Percentage to Fraction", generate: () => generatePercentageToFractionQuestions({ from: 2, to: 30 }) },
];
