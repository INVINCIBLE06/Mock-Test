import { NextResponse } from "next/server";
import { extractTextFromPdfBuffer } from "@/lib/pdfExtract";
import { extractQuestionsFromText, isAiConfigured } from "@/lib/openai";
import { listSubjects, matchSubjectByName } from "@/lib/queries";
import type { Difficulty } from "@/lib/types";

const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard", "super_hard"];

// Shape of one entry in this route's `questions` array response: the pre-commit, still-editable,
// AI-suggested shape (subjectId resolved to a number where we could match it, or null if not),
// as consumed by components/ImportClient.tsx. Not one of the canonical shapes in lib/types.ts —
// those (e.g. ImportRow) model the post-review, about-to-be-committed row instead.
interface PdfImportQuestion {
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  suggestedSubject: string | null;
  subjectId: number | null;
  topicName: string;
  difficulty: Difficulty;
}

export async function POST(request: Request): Promise<NextResponse> {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  let text: string;
  try {
    text = await extractTextFromPdfBuffer(buffer);
  } catch {
    return NextResponse.json({ error: "Could not read that PDF. Is it a valid, non-scanned-image PDF?" }, { status: 400 });
  }

  if (!isAiConfigured()) {
    return NextResponse.json({
      text: text.slice(0, 5000),
      questions: [],
      aiAvailable: false,
      message: "Text extracted. Add OPENAI_API_KEY to .env.local to auto-identify and classify questions.",
    });
  }

  const subjects = listSubjects();
  const raw = await extractQuestionsFromText({ text, subjectNames: subjects.map((s) => s.name) });

  const questions: PdfImportQuestion[] = raw
    .filter((q) => q?.question_text && Array.isArray(q.options) && q.options.length === 4)
    .map((q) => {
      const subject = matchSubjectByName(q.subject);
      return {
        questionText: q.question_text,
        options: q.options,
        correctIndex: typeof q.correct_index === "number" ? q.correct_index : 0,
        explanation: q.explanation || "",
        suggestedSubject: q.subject || null,
        subjectId: subject ? subject.id : null,
        topicName: q.topic || "General",
        difficulty: DIFFICULTIES.includes(q.difficulty) ? q.difficulty : "medium",
      };
    });

  return NextResponse.json({ text: text.slice(0, 5000), questions, aiAvailable: true });
}
