import { NextResponse } from "next/server";
import { updateQuestion, deleteQuestion, QuestionValidationError } from "@/lib/queries";
import type { QuestionInput } from "@/lib/types";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const input: QuestionInput = await request.json();
  try {
    updateQuestion(Number(id), input);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof QuestionValidationError ? err.message : "Could not update the question.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  deleteQuestion(Number(id));
  return NextResponse.json({ ok: true });
}
