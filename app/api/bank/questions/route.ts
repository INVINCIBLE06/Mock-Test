import { NextResponse } from "next/server";
import { createQuestion, QuestionValidationError } from "@/lib/queries";
import type { QuestionInput } from "@/lib/types";

export async function POST(request: Request) {
  const input: QuestionInput = await request.json();
  try {
    const id = createQuestion(input);
    return NextResponse.json({ id });
  } catch (err) {
    const message = err instanceof QuestionValidationError ? err.message : "Could not create the question.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
