import { getAllExams } from "@/lib/examService";
import { PrecisionExamView } from "./PrecisionExamView";

export const revalidate = 60;

export default async function PrecisionDraftPage() {
  const exams = await getAllExams();
  const publishedExams = exams.filter((e) => e.isPublished);

  return <PrecisionExamView initialExams={publishedExams} />;
}
