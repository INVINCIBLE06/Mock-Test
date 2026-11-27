import { NextResponse } from "next/server";
import { listPresets, savePreset } from "@/lib/queries";
import type { TestConfig } from "@/lib/types";

export async function GET() {
  return NextResponse.json(listPresets());
}

export async function POST(request: Request) {
  const { name, config }: { name?: string; config?: TestConfig } = await request.json();
  if (!name || !config) {
    return NextResponse.json({ error: "A preset needs a name and a config." }, { status: 400 });
  }
  const id = savePreset(name, config);
  return NextResponse.json({ id });
}
