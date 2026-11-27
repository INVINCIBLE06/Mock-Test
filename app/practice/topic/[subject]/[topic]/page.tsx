import { notFound } from "next/navigation";
import { getSubjectBySlug, getTopicBySlug } from "@/lib/queries";
import PracticeLauncherForm from "@/components/PracticeLauncherForm";
import { BookOpen, Calculator, Brain, Globe2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface SubjectMeta {
  icon: LucideIcon;
  color: string;
}

const SUBJECT_META: Record<string, SubjectMeta> = {
  english: { icon: BookOpen, color: "#2f5fd1" },
  maths: { icon: Calculator, color: "#0ca3a3" },
  reasoning: { icon: Brain, color: "#7c4fe0" },
  ga: { icon: Globe2, color: "#d2771f" },
};

interface PageProps {
  params: Promise<{ subject: string; topic: string }>;
}

export default async function TopicPracticePage({ params }: PageProps) {
  const { subject, topic } = await params;
  const subjectRow = getSubjectBySlug(subject);
  if (!subjectRow) notFound();

  const topicRow = getTopicBySlug(subjectRow.id, topic);
  if (!topicRow) notFound();

  const meta = SUBJECT_META[subject] || ({} as Partial<SubjectMeta>);
  const Icon = meta.icon || BookOpen;

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-center gap-4">
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundColor: meta.color || "var(--brand)" }}
        >
          <Icon className="h-7 w-7" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{topicRow.name} Practice</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            {subjectRow.name} <span className="text-[var(--subtle-foreground)]">&middot;</span> {topicRow.name}
          </p>
        </div>
      </section>

      <section>
        <PracticeLauncherForm
          subjectId={subjectRow.id}
          topicIds={[topicRow.id]}
          title={`${topicRow.name} Practice`}
          backHref={`/practice/subject/${subject}`}
        />
      </section>
    </div>
  );
}
