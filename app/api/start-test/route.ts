import { NextResponse } from "next/server";
import { startTest } from "@/lib/testEngine";
import type { StartTestResponse } from "@/lib/types";

export async function POST(request: Request) {
  const config = await request.json();

  try {
    const result: StartTestResponse = await startTest(config);
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
