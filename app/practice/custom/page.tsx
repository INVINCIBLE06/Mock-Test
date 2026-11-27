import { listSubjects, listTopics, subjectDifficultyCounts, topicDifficultyCounts } from "@/lib/queries";
import CustomBuilder from "@/components/CustomBuilder";
import { ListChecks } from "lucide-react";
import type { Topic } from "@/lib/types";

export default async function CustomPracticePage() {
  const subjects = listSubjects();
  const allTopics = listTopics();
  const subjectCounts = subjectDifficultyCounts();
  const topicCounts = topicDifficultyCounts();

  const topicsBySubject: Record<number, Topic[]> = {};
  for (const topic of allTopics) {
    if (!topicsBySubject[topic.subject_id]) {
      topicsBySubject[topic.subject_id] = [];
    }
    topicsBySubject[topic.subject_id].push(topic);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start gap-4">
        <span
          className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
        >
          <ListChecks className="h-6 w-6" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Build a Custom Practice Set</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1.5 max-w-2xl leading-relaxed">
            Pick your subjects, scope to specific topics, mix difficulties band-by-band, set a timer and
            negative marking — fully self-service, no fixed templates.
          </p>
        </div>
      </div>
      <CustomBuilder
        subjects={subjects}
        topicsBySubject={topicsBySubject}
        subjectCounts={subjectCounts}
        topicCounts={topicCounts}
      />
    </div>
  );
}
