import { listSubjects } from "@/lib/queries";
import ImportClient from "@/components/ImportClient";
import { UploadCloud } from "lucide-react";

export default async function ImportPage() {
  const subjects = listSubjects();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start gap-4">
        <span
          className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
          style={{ backgroundImage: "linear-gradient(135deg, var(--brand), var(--accent))" }}
        >
          <UploadCloud className="h-6 w-6" strokeWidth={2} />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Import questions from PDF</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1.5 max-w-2xl leading-relaxed">
            Upload a PDF of practice questions. We&apos;ll extract the text and, if AI classification is
            configured, automatically identify individual multiple-choice questions for you to review and
            edit before adding them to the question bank.
          </p>
        </div>
      </div>
      <ImportClient subjects={subjects} />
    </div>
  );
}
