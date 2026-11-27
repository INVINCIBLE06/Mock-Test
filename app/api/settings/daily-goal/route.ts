import { NextResponse } from "next/server";
import { getDailyGoal, setDailyGoal } from "@/lib/progress";

export async function GET() {
  return NextResponse.json({ goal: getDailyGoal() });
}

export async function PUT(request: Request) {
  const { goal }: { goal?: number } = await request.json();
  if (!goal || !Number.isFinite(goal) || goal <= 0) {
    return NextResponse.json({ error: "Goal must be a positive number." }, { status: 400 });
  }
  setDailyGoal(goal);
  return NextResponse.json({ goal: getDailyGoal() });
}
