import { notFound } from "next/navigation";
import { getExamById, sanitizeExamForClient } from "@/lib/examService";
import { ExamEngine } from "@/components/exam/ExamEngine";
import { getCurrentSession } from "@/lib/auth";
import { watermarkExamForClient } from "@/lib/apiCipher";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0; // Dynamic server rendering for all exam IDs on Vercel

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const id = resolvedParams?.id;
  const exam = id ? await getExamById(id) : null;

  if (!exam) {
    notFound();
  }

  const session = await getCurrentSession();
  const isAdmin = session?.role === "admin";

  // Level 2 Security Defense: Strip all answers & explanations + embed invisible forensic watermark
  const actorId = session?.userId || (session as any)?.id || "guest_rsc";
  const clientExam = isAdmin
    ? exam
    : watermarkExamForClient(sanitizeExamForClient(exam), actorId).exam;

  return <ExamEngine exam={clientExam} isAdmin={isAdmin} />;
}
