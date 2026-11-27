import Link from "next/link";
import { listSubjects, listTopics, listQuestionsForBrowser } from "@/lib/queries";
import BankFilters from "@/components/BankFilters";
import BankList from "@/components/BankList";
import { Database, ChevronLeft, ChevronRight } from "lucide-react";
import type { Difficulty, QuestionSource } from "@/lib/types";

const PAGE_SIZE = 25;

interface BankPageProps {
  searchParams: Promise<{
    subject?: string;
    topic?: string;
    difficulty?: string;
    source?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function BankPage({ searchParams }: BankPageProps) {
  const sp = await searchParams;
  const subjectId = sp.subject ? Number(sp.subject) : undefined;
  const topicId = sp.topic ? Number(sp.topic) : undefined;
  const difficulty = (sp.difficulty as Difficulty) || undefined;
  const source = (sp.source as QuestionSource) || undefined;
  const search = sp.search || undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const subjects = listSubjects();
  const allTopics = listTopics();
  const topicsBySubject: Record<number, (typeof allTopics)[number][]> = {};
  for (const topic of allTopics) {
    if (!topicsBySubject[topic.subject_id]) topicsBySubject[topic.subject_id] = [];
    topicsBySubject[topic.subject_id].push(topic);
  }

  const { rows, total } = listQuestionsForBrowser({
    subjectId,
    topicId,
    difficulty,
    source,
    search,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(targetPage: number): string {
    const params = new URLSearchParams();
    if (sp.subject) params.set("subject", sp.subject);
    if (sp.topic) params.set("topic", sp.topic);
    if (sp.difficulty) params.set("difficulty", sp.difficulty);
    if (sp.source) params.set("source", sp.source);
    if (sp.search) params.set("search", sp.search);
    params.set("page", String(targetPage));
    return `/bank?${params.toString()}`;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-4">
        <span
          className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
        >
          <Database className="h-6 w-6" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Question Bank</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1.5">
            {total} question{total === 1 ? "" : "s"} matching the current filters — browse every option and the correct
            answer, or add/edit/delete questions directly.
          </p>
        </div>
      </div>

      <BankFilters
        subjects={subjects}
        topicsBySubject={topicsBySubject}
        subjectId={subjectId ?? null}
        topicId={topicId ?? null}
        difficulty={difficulty ?? null}
        source={source ?? null}
        search={search ?? null}
      />

      <BankList rows={rows} subjects={subjects} topicsBySubject={topicsBySubject} showAddTrigger />

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Link
            href={pageHref(Math.max(1, page - 1))}
            aria-disabled={page <= 1}
            className={`btn btn-secondary btn-sm ${page <= 1 ? "pointer-events-none opacity-40" : ""}`}
          >
            <ChevronLeft className="h-4 w-4" /> Previous
          </Link>
          <span className="text-sm text-[var(--muted-foreground)] px-2">
            Page {page} of {totalPages}
          </span>
          <Link
            href={pageHref(Math.min(totalPages, page + 1))}
            aria-disabled={page >= totalPages}
            className={`btn btn-secondary btn-sm ${page >= totalPages ? "pointer-events-none opacity-40" : ""}`}
          >
            Next <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
