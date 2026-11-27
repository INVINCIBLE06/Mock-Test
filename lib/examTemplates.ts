// Full "exam-level" mock test patterns, modeled loosely on standard Indian
// banking exam structures (IBPS/SBI Clerk & PO style). Stored as data so new
// templates can be added later without touching the test engine.

import { ExamTemplate } from "./types";

export const EXAM_TEMPLATES: ExamTemplate[] = [
  {
    id: "prelims",
    name: "Prelims Mock",
    description:
      "Sectional-timed prelims-style mock: English, Reasoning and Maths, 100 questions in 60 minutes.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      {
        subjectSlug: "english",
        name: "English Language",
        questionCount: 30,
        durationSeconds: 1200,
        difficultyPlan: "random",
      },
      {
        subjectSlug: "reasoning",
        name: "Reasoning Ability",
        questionCount: 35,
        durationSeconds: 1200,
        difficultyPlan: "random",
      },
      {
        subjectSlug: "maths",
        name: "Quantitative Aptitude",
        questionCount: 35,
        durationSeconds: 1200,
        difficultyPlan: "random",
      },
    ],
  },
  {
    id: "mains",
    name: "Mains Mock",
    description:
      "Mains-style mock covering all four subjects with longer sectional windows and a tougher difficulty mix.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      {
        subjectSlug: "reasoning",
        name: "Reasoning Ability",
        questionCount: 40,
        durationSeconds: 3000,
        difficultyPlan: "bands",
        bands: [
          { difficulty: "easy", count: 10 },
          { difficulty: "medium", count: 15 },
          { difficulty: "hard", count: 10 },
          { difficulty: "super_hard", count: 5 },
        ],
      },
      {
        subjectSlug: "english",
        name: "English Language",
        questionCount: 40,
        durationSeconds: 2100,
        difficultyPlan: "random",
      },
      {
        subjectSlug: "maths",
        name: "Quantitative Aptitude",
        questionCount: 50,
        durationSeconds: 2700,
        difficultyPlan: "bands",
        bands: [
          { difficulty: "easy", count: 15 },
          { difficulty: "medium", count: 20 },
          { difficulty: "hard", count: 10 },
          { difficulty: "super_hard", count: 5 },
        ],
      },
      {
        subjectSlug: "ga",
        name: "General Awareness",
        questionCount: 40,
        durationSeconds: 1200,
        difficultyPlan: "random",
      },
    ],
  },

  // --- IT Officer specialist-stream tracks (IBPS/SBI/NABARD/SEBI/SIDBI) ---------------------
  // All five share the same "it_officer" Professional Knowledge subject/topic pool (the core CS
  // syllabus is the same regardless of which organization's exam it is) — only each org's section
  // names, question counts, and timing differ, per their own officially-sourced patterns.
  // Simplification: each org's real marking scheme weights sections differently (e.g. IBPS Mains
  // gives 2 marks/question for Professional Knowledge vs 1 for the rest) — this engine applies one
  // flat negativeMarking scheme per exam, so that per-section weighting isn't modeled individually.
  {
    id: "ibps-so-it-prelims",
    name: "IBPS SO — IT Officer (Prelims)",
    description:
      "CRP SPL-XVI pattern: English, Reasoning, Quantitative Aptitude, and Professional Knowledge (IT), 100 questions in 80 minutes, sectional-timed.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      { subjectSlug: "english", name: "English Language", questionCount: 25, durationSeconds: 1200, difficultyPlan: "random" },
      { subjectSlug: "reasoning", name: "Reasoning", questionCount: 25, durationSeconds: 1200, difficultyPlan: "random" },
      { subjectSlug: "maths", name: "Quantitative Aptitude", questionCount: 25, durationSeconds: 1200, difficultyPlan: "random" },
      { subjectSlug: "it_officer", name: "Professional Knowledge (IT)", questionCount: 25, durationSeconds: 1200, difficultyPlan: "random" },
    ],
  },
  {
    id: "ibps-so-it-mains",
    name: "IBPS SO — IT Officer (Mains)",
    description:
      "CRP SPL-XVI pattern: English, Reasoning, Quantitative Aptitude (all qualifying) plus Professional Knowledge (IT) — the only section used for merit ranking. 150 questions, 125 minutes. No descriptive paper for this post.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      { subjectSlug: "english", name: "English Language", questionCount: 30, durationSeconds: 1500, difficultyPlan: "random" },
      { subjectSlug: "reasoning", name: "Reasoning", questionCount: 40, durationSeconds: 2100, difficultyPlan: "random" },
      { subjectSlug: "maths", name: "Quantitative Aptitude", questionCount: 30, durationSeconds: 1500, difficultyPlan: "random" },
      {
        subjectSlug: "it_officer",
        name: "Professional Knowledge (IT)",
        questionCount: 50,
        durationSeconds: 2400,
        difficultyPlan: "bands",
        bands: [
          { difficulty: "easy", count: 12 },
          { difficulty: "medium", count: 18 },
          { difficulty: "hard", count: 13 },
          { difficulty: "super_hard", count: 7 },
        ],
      },
    ],
  },
  {
    id: "sbi-it-officer",
    name: "SBI — IT Officer (Systems)",
    description:
      "SBI SCO pattern: Phase 1 General Aptitude (Reasoning, Quant, English, qualifying) plus Phase 2 Professional Knowledge (IT/Systems) — the merit-determining section. 110 questions, 120 minutes. No negative marking.",
    negativeMarking: { enabled: false, correctMarks: 1, wrongPenalty: 0 },
    sections: [
      { subjectSlug: "reasoning", name: "Reasoning (Phase 1)", questionCount: 15, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "maths", name: "Quantitative Aptitude (Phase 1)", questionCount: 15, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "english", name: "English Language (Phase 1)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      {
        subjectSlug: "it_officer",
        name: "Professional Knowledge (Phase 2)",
        questionCount: 60,
        durationSeconds: 4500,
        difficultyPlan: "bands",
        bands: [
          { difficulty: "easy", count: 15 },
          { difficulty: "medium", count: 20 },
          { difficulty: "hard", count: 15 },
          { difficulty: "super_hard", count: 10 },
        ],
      },
    ],
  },
  {
    id: "nabard-grade-a-it",
    name: "NABARD — Grade A (IT Stream)",
    description:
      "NABARD Assistant Manager Grade A, Computer/IT stream: a Phase I subset (Reasoning, English, Quant, General Awareness) plus the Phase II IT stream-specific objective paper. NABARD's Economic & Social Issues and Agriculture & Rural Development sections aren't modeled here — they fall outside this app's IT-officer scope.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      { subjectSlug: "reasoning", name: "Reasoning (Phase I)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "english", name: "English Language (Phase I)", questionCount: 30, durationSeconds: 1200, difficultyPlan: "random" },
      { subjectSlug: "maths", name: "Quantitative Aptitude (Phase I)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "ga", name: "General Awareness (Phase I)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "it_officer", name: "IT Stream Paper (Phase II)", questionCount: 30, durationSeconds: 1800, difficultyPlan: "random" },
    ],
  },
  {
    id: "sebi-officer-grade-a-it",
    name: "SEBI — Officer Grade A (IT Stream)",
    description:
      "SEBI Phase I pattern: Paper 1 (General Awareness, English, Quantitative Aptitude, Reasoning — qualifying) plus Paper 2, the Information Technology stream-specific paper (merit-determining). 150 questions, 100 minutes.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      { subjectSlug: "ga", name: "General Awareness (Paper 1)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "english", name: "English Language (Paper 1)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "maths", name: "Quantitative Aptitude (Paper 1)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "reasoning", name: "Test of Reasoning (Paper 1)", questionCount: 20, durationSeconds: 900, difficultyPlan: "random" },
      { subjectSlug: "it_officer", name: "Information Technology (Paper 2)", questionCount: 50, durationSeconds: 2400, difficultyPlan: "random" },
    ],
  },
  {
    id: "sidbi-grade-it",
    name: "SIDBI — Grade A/B (IT Stream)",
    description:
      "SIDBI Phase I subset: English, Reasoning, Quantitative Aptitude, General Awareness (qualifying/merit) plus the IT stream-specific objective paper. SIDBI's MSME policy section isn't modeled here — it falls outside this app's IT-officer scope.",
    negativeMarking: { enabled: true, correctMarks: 1, wrongPenalty: 0.25 },
    sections: [
      { subjectSlug: "english", name: "English Language (Phase I)", questionCount: 30, durationSeconds: 1200, difficultyPlan: "random" },
      { subjectSlug: "reasoning", name: "Reasoning Aptitude (Phase I)", questionCount: 25, durationSeconds: 1000, difficultyPlan: "random" },
      { subjectSlug: "maths", name: "Quantitative Aptitude (Phase I)", questionCount: 25, durationSeconds: 1000, difficultyPlan: "random" },
      { subjectSlug: "ga", name: "General Awareness (Phase I)", questionCount: 20, durationSeconds: 800, difficultyPlan: "random" },
      { subjectSlug: "it_officer", name: "IT Stream Paper (Phase II)", questionCount: 50, durationSeconds: 3600, difficultyPlan: "random" },
    ],
  },
];

export function getExamTemplate(id: string): ExamTemplate | null {
  return EXAM_TEMPLATES.find((t) => t.id === id) || null;
}
