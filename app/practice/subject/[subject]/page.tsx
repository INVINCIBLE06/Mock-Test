import Link from "next/link";
import { notFound } from "next/navigation";
import { getSubjectBySlug, listTopics } from "@/lib/queries";
import PracticeLauncherForm from "@/components/PracticeLauncherForm";
import { BookOpen, Calculator, Brain, Globe2, Layers, ArrowRight, SlidersHorizontal } from "lucide-react";
import type { ComponentType } from "react";

interface SubjectMeta {
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  color: string;
}

const SUBJECT_META: Record<string, SubjectMeta> = {
  english: { icon: BookOpen, color: "#2f5fd1" },
  maths: { icon: Calculator, color: "#0ca3a3" },
  reasoning: { icon: Brain, color: "#7c4fe0" },
  ga: { icon: Globe2, color: "#d2771f" },
};

export default async function SubjectPracticePage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const subjectRow = getSubjectBySlug(subject);
  if (!subjectRow) notFound();

  const topics = listTopics(subjectRow.id);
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
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{subjectRow.name} Practice</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            Practice the full subject below, or drill into a specific topic.
          </p>
        </div>
      </section>

      {topics.length > 0 && (
        <section>
          <h2 className="section-label mb-3 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> Topics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topics.map((topic) => (
              <Link
                key={topic.id}
                href={`/practice/topic/${subject}/${topic.slug}`}
                className="card group flex items-center justify-between gap-2 px-4 py-3.5 text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                {topic.name}
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--subtle-foreground)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--foreground)]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-label mb-3 flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5" /> Build a custom set
        </h2>
        <PracticeLauncherForm
          subjectId={subjectRow.id}
          topicIds={[]}
          title={`${subjectRow.name} Practice`}
          backHref="/"
        />
      </section>
    </div>
  );
}
