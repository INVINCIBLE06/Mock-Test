import { NextResponse } from "next/server";
import { questionCounts } from "@/lib/queries";

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const subjectIds = (searchParams.get("subjectIds") || "").split(",").filter(Boolean).map(Number);
  const topicIds = (searchParams.get("topicIds") || "").split(",").filter(Boolean).map(Number);
  return NextResponse.json(questionCounts({ subjectIds, topicIds }));
}
