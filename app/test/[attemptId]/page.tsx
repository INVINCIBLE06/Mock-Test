import { notFound, redirect } from "next/navigation";
import { getAttemptForTaking } from "@/lib/testEngine";
import TestRunner from "@/components/TestRunner";

export default async function TestPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  const attempt = getAttemptForTaking(Number(attemptId));

  if (!attempt) notFound();
  if (attempt.status === "completed") redirect(`/results/${attemptId}`);

  return <TestRunner attempt={attempt} />;
}
