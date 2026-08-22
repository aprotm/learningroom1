import { notFound } from "next/navigation";
import { getExamById } from "@/lib/examService";
import { ExamEngine } from "@/components/exam/ExamEngine";

export const revalidate = 0; // Dynamic route for each exam

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const exam = await getExamById(id);

  if (!exam) {
    notFound();
  }

  return <ExamEngine exam={exam} />;
}
