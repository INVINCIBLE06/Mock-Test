import { NextResponse } from "next/server";
import { generateAndStoreQuestions } from "@/lib/testEngine";
import { isAiConfigured } from "@/lib/openai";
import type { Difficulty } from "@/lib/types";

interface GenerateQuestionsRequestBody {
  subjectId: number;
  topicId?: number | null;
  difficulty?: Difficulty | null;
  count?: number;
}

export async function POST(request: Request): Promise<NextResponse> {
  if (!isAiConfigured()) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY is not set. Add it to .env.local to enable AI-generated questions." },
      { status: 400 }
    );
  }

  const { subjectId, topicId, difficulty, count }: GenerateQuestionsRequestBody = await request.json();

  try {
    const questions = await generateAndStoreQuestions({ subjectId, topicId, difficulty, count: count || 10 });
    return NextResponse.json({ questions, added: questions.length });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
