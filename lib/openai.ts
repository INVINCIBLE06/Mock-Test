import OpenAI from "openai";
import type { Difficulty, GeneratedQuestion } from "./types";

export const AI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

let client: OpenAI | null = null;

export function isAiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

function getClient(): OpenAI | null {
  if (!isAiConfigured()) return null;
  if (!client) client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  return client;
}

const MISSING_KEY_MESSAGE =
  "OPENAI_API_KEY is not set. Add it to .env.local (OPENAI_API_KEY=sk-...) and restart the dev server to enable AI features.";

export interface GenerateQuestionsParams {
  subjectName: string;
  topicName: string;
  difficulty: Difficulty;
  count: number;
}

// Shape returned by extractQuestionsFromText: the same fields as a plain generated question,
// plus the subject/topic/difficulty classification the model was asked to infer from raw text.
export interface ExtractedQuestion extends GeneratedQuestion {
  subject: string;
  topic: string;
  difficulty: Difficulty;
}

export interface ExtractQuestionsFromTextParams {
  text: string;
  subjectNames: string[];
}

/** Ask the model for `count` fresh banking-exam-style MCQs for one subject/topic/difficulty slice. */
export async function generateQuestions({
  subjectName,
  topicName,
  difficulty,
  count,
}: GenerateQuestionsParams): Promise<GeneratedQuestion[]> {
  const openai = getClient();
  if (!openai) throw new Error(MISSING_KEY_MESSAGE);

  const prompt = `Generate exactly ${count} multiple-choice questions for an Indian banking exam (IBPS/SBI style).
Subject: ${subjectName}
Topic: ${topicName}
Difficulty: ${difficulty}

Rules:
- Exactly 4 options per question, only one correct.
- Double-check your own arithmetic/logic so correct_index is actually right.
- Vary phrasing and scenarios, no duplicates.
- Respond with ONLY valid JSON, no markdown code fences, matching exactly:
{"questions":[{"question_text": string, "options": [string,string,string,string], "correct_index": number, "explanation": string}]}`;

  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      {
        role: "system",
        content: "You are an expert banking-exam question setter. Always respond with strict JSON only.",
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.8,
  });

  const parsed = JSON.parse(response.choices[0]?.message?.content || "{}") as {
    questions?: GeneratedQuestion[];
  };
  return Array.isArray(parsed.questions) ? parsed.questions : [];
}

export interface ExplainFurtherParams {
  questionText: string;
  options: string[];
  correctIndex: number;
  selectedIndex: number | null;
  existingExplanation: string | null;
}

/** On-demand, deeper walkthrough for a question the user is still confused by after reading the
 *  bank's short explanation — a step-by-step breakdown, addressing their specific wrong answer
 *  (if any) rather than just restating the same one-liner. */
export async function explainFurther({
  questionText,
  options,
  correctIndex,
  selectedIndex,
  existingExplanation,
}: ExplainFurtherParams): Promise<string> {
  const openai = getClient();
  if (!openai) throw new Error(MISSING_KEY_MESSAGE);

  const labeled = options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join("\n");
  const selectedLabel = selectedIndex !== null && selectedIndex !== undefined ? String.fromCharCode(65 + selectedIndex) : null;
  const correctLabel = String.fromCharCode(65 + correctIndex);

  const prompt = `A student is reviewing a banking-exam practice question and is still confused after reading the short explanation. Give them a clearer, step-by-step walkthrough.

Question: ${questionText}
Options:
${labeled}
Correct answer: ${correctLabel}
${selectedLabel && selectedLabel !== correctLabel ? `The student picked: ${selectedLabel} — explain specifically why that option is wrong, not just why the correct one is right.` : ""}
${existingExplanation ? `Existing short explanation (expand on this, don't just repeat it): ${existingExplanation}` : ""}

Write a plain-text walkthrough (no markdown headers, a few short paragraphs or numbered steps is fine). Be concrete: show the actual working/reasoning, not just a restatement of the rule.`;

  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      {
        role: "system",
        content: "You are a patient banking-exam tutor who explains reasoning step by step, in plain text.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
  });

  return response.choices[0]?.message?.content?.trim() || "";
}

/** Identify and classify discrete MCQs out of raw PDF-extracted text. */
export async function extractQuestionsFromText({
  text,
  subjectNames,
}: ExtractQuestionsFromTextParams): Promise<ExtractedQuestion[]> {
  const openai = getClient();
  if (!openai) throw new Error(MISSING_KEY_MESSAGE);

  const prompt = `The text below was extracted from a PDF of banking-exam practice questions. Identify every discrete multiple-choice question you can find.
For each question: classify which subject it belongs to (choose exactly one of: ${subjectNames.join(", ")}), suggest a short topic name within that subject, estimate difficulty (easy, medium, hard, or super_hard), extract its 4 options, and determine the correct option (if the source doesn't state it, work it out yourself).

Respond with ONLY valid JSON, no markdown code fences, matching exactly:
{"questions":[{"question_text": string, "options": [string,string,string,string], "correct_index": number, "explanation": string, "subject": string, "topic": string, "difficulty": string}]}

TEXT:
"""
${text.slice(0, 15000)}
"""`;

  const response = await openai.chat.completions.create({
    model: AI_MODEL,
    messages: [
      {
        role: "system",
        content: "You extract and classify exam questions from raw PDF text. Always respond with strict JSON only.",
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const parsed = JSON.parse(response.choices[0]?.message?.content || "{}") as {
    questions?: ExtractedQuestion[];
  };
  return Array.isArray(parsed.questions) ? parsed.questions : [];
}
