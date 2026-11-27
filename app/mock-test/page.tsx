import { EXAM_TEMPLATES } from "@/lib/examTemplates";
import StartExamButton from "@/components/StartExamButton";
import type { ExamSection } from "@/lib/types";
import {
  FileText,
  ClipboardList,
  ListChecks,
  Clock,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Calculator,
  Brain,
  Globe2,
  Cpu,
  type LucideIcon,
} from "lucide-react";

const TEMPLATE_ICONS: Record<string, LucideIcon> = {
  prelims: FileText,
  mains: ClipboardList,
  "ibps-so-it-prelims": Cpu,
  "ibps-so-it-mains": Cpu,
  "sbi-it-officer": Cpu,
  "nabard-grade-a-it": Cpu,
  "sebi-officer-grade-a-it": Cpu,
  "sidbi-grade-it": Cpu,
};

const SECTION_META: Record<string, { icon: LucideIcon; color: string }> = {
  english: { icon: BookOpen, color: "#2f5fd1" },
  maths: { icon: Calculator, color: "#0ca3a3" },
  reasoning: { icon: Brain, color: "#7c4fe0" },
  ga: { icon: Globe2, color: "#d2771f" },
  it_officer: { icon: Cpu, color: "#4f46e5" },
};

function minutes(seconds: number): number {
  return Math.round(seconds / 60);
}

function difficultyLabel(section: ExamSection): string | undefined {
  if (section.difficultyPlan === "bands") {
    return section.bands?.map((b) => `${b.difficulty.replace("_", " ")}: ${b.count}`).join(", ");
  }
  return section.difficultyPlan === "random" ? "Random mix" : section.difficultyPlan;
}

export default async function MockTestPage() {
  return (
    <div className="flex flex-col gap-8">
      <section>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Full Mock Tests</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-2 max-w-2xl leading-relaxed">
          Sectional-timed mocks modeled on standard banking exam patterns. Each section is drawn fresh from the
          question bank with the difficulty mix shown below.
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {EXAM_TEMPLATES.map((template) => {
          const totalQuestions = template.sections.reduce((sum, s) => sum + s.questionCount, 0);
          const totalMinutes = template.sections.reduce((sum, s) => sum + minutes(s.durationSeconds), 0);
          const TemplateIcon = TEMPLATE_ICONS[template.id] || ClipboardList;
          return (
            <div
              key={template.id}
              className="card flex flex-col gap-5 p-6 transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
                >
                  <TemplateIcon className="h-6 w-6" strokeWidth={2} />
                </span>
                <div>
                  <h2 className="font-semibold text-lg leading-tight">{template.name}</h2>
                  <p className="text-sm text-[var(--muted-foreground)] mt-1 leading-snug">{template.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="badge" style={{ background: "var(--info-soft)", color: "var(--brand-dark)" }}>
                  <ListChecks className="h-3.5 w-3.5" /> {totalQuestions} questions
                </span>
                <span className="badge" style={{ background: "var(--surface-muted)", color: "var(--muted-foreground)" }}>
                  <Clock className="h-3.5 w-3.5" /> {totalMinutes} min total
                </span>
                {template.negativeMarking.enabled ? (
                  <span className="badge" style={{ background: "var(--critical-soft)", color: "var(--critical)" }}>
                    <AlertTriangle className="h-3.5 w-3.5" /> -{template.negativeMarking.wrongPenalty} per wrong answer
                  </span>
                ) : (
                  <span className="badge" style={{ background: "var(--good-soft)", color: "var(--good)" }}>
                    <CheckCircle2 className="h-3.5 w-3.5" /> no negative marking
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-[var(--border-color)] divide-y divide-[var(--border-color)] overflow-hidden">
                {template.sections.map((section) => {
                  const meta = SECTION_META[section.subjectSlug] || {};
                  const SectionIcon = meta.icon || BookOpen;
                  return (
                    <div
                      key={section.name}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-[var(--surface-muted)] transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                          style={{ backgroundColor: meta.color || "var(--brand)" }}
                        >
                          <SectionIcon className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            {section.name}{" "}
                            <span className="text-[var(--subtle-foreground)] font-normal">({section.subjectSlug})</span>
                          </p>
                          <p className="text-xs text-[var(--subtle-foreground)]">{difficultyLabel(section)}</p>
                        </div>
                      </div>
                      <p className="text-xs text-[var(--muted-foreground)] whitespace-nowrap pl-11 sm:pl-0">
                        {section.questionCount} questions &middot; {minutes(section.durationSeconds)} min
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-auto pt-1">
                <StartExamButton template={template} />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
