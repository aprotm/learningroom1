import { notFound } from "next/navigation";
import { getExamById } from "@/lib/examService";
import { ExamEngine } from "@/components/exam/ExamEngine";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0; // Dynamic server rendering for all exam IDs on Vercel

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const exam = await getExamById(id);

  if (!exam) {
    notFound();
  }

  const session = await getCurrentSession();
  const isAdmin = session?.role === "admin";

  return <ExamEngine exam={exam} isAdmin={isAdmin} />;
}
