import { NextResponse } from "next/server";
import { insertQuestions, resolveOrCreateTopic } from "@/lib/queries";
import type { Difficulty, QuestionInput } from "@/lib/types";

// Shape of one entry in the POST body's `questions` array — the editable, pre-commit rows sent by
// components/ImportClient.tsx (its `CommitPayloadItem`). Not lib/types.ts's `ImportRow`: that type
// keeps subjectId as a string to match a <select> element's value type, whereas by the time a row
// reaches this route the client has already coerced it to a number.
interface ImportCommitQuestion {
  subjectId: number;
  topicName?: string;
  difficulty?: Difficulty;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation?: string | null;
}

export async function POST(request: Request): Promise<NextResponse> {
  const { questions }: { questions: ImportCommitQuestion[] } = await request.json();
  if (!Array.isArray(questions)) {
    return NextResponse.json({ error: "Expected a `questions` array." }, { status: 400 });
  }

  const prepared: QuestionInput[] = [];
  for (const q of questions) {
    if (!q.subjectId || !q.questionText || !Array.isArray(q.options) || q.options.length !== 4) continue;
    const topic = resolveOrCreateTopic(q.subjectId, q.topicName || "General");
    prepared.push({
      subjectId: q.subjectId,
      topicId: topic.id,
      difficulty: q.difficulty || "medium",
      questionText: q.questionText,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      source: "pdf_import",
    });
  }

  try {
    const ids = insertQuestions(prepared);
    return NextResponse.json({ inserted: ids.length });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
