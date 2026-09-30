import { notFound } from "next/navigation";
import { getExamById, sanitizeExamForClient } from "@/lib/examService";
import { ExamEngine } from "@/components/exam/ExamEngine";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0; // Dynamic server rendering for all exam IDs on Vercel

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  console.time('ExamPage_total');
  const { id } = await params;
  console.time('ExamPage_getExamById');
  const exam = await getExamById(id);
  console.timeEnd('ExamPage_getExamById');

  if (!exam) {
    notFound();
  }

  console.time('ExamPage_session');
  const session = await getCurrentSession();
  console.timeEnd('ExamPage_session');
  const isAdmin = session?.role === "admin";

  // Level 2 Security Defense: Strip all answers & explanations for test taking students
  const clientExam = isAdmin ? exam : sanitizeExamForClient(exam);

  console.timeEnd('ExamPage_total');
  return <ExamEngine exam={clientExam} isAdmin={isAdmin} />;
}
