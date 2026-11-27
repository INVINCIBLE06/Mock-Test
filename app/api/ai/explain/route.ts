import { NextResponse } from "next/server";
import { explainFurther } from "@/lib/openai";
import type { ExplainFurtherParams } from "@/lib/openai";

export async function POST(request: Request) {
  const body: ExplainFurtherParams = await request.json();
  try {
    const explanation = await explainFurther(body);
    return NextResponse.json({ explanation });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not get a more detailed explanation.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
