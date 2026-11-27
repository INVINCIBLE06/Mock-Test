import { NextResponse } from "next/server";
import { submitTest } from "@/lib/testEngine";
import type { SubmitAnswer, SubmitTestResult } from "@/lib/types";

export async function POST(request: Request) {
  const { attemptId, answers, timeTakenSeconds } = (await request.json()) as {
    attemptId: number;
    answers: SubmitAnswer[];
    timeTakenSeconds: number;
  };

  try {
    const result: SubmitTestResult = submitTest(attemptId, { answers, timeTakenSeconds });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
