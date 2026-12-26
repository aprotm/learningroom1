import { notFound } from "next/navigation";
import { getExamById, sanitizeExamForClient } from "@/lib/examService";
import { ExamEngine } from "@/components/exam/ExamEngine";
import { getCurrentSession } from "@/lib/auth";
import { getExamSession, isSessionToken } from "@/lib/examSessionService";
import { ExamSessionLockedNotice } from "@/components/exam/ExamSessionLockedNotice";
import { watermarkExamForClient } from "@/lib/apiCipher";

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0; // Dynamic server rendering for all exam IDs on Vercel

export default async function ExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ mode?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const id = resolvedParams?.id;

  if (!id) {
    notFound();
  }

  const session = await getCurrentSession();
  const isAdmin = session?.role === "admin";
  const isPracticeMode = resolvedSearch?.mode === "practice";
  const actorId = session?.userId || (session as any)?.id || "guest_rsc";

  // Check if ID is an ephemeral session token (e.g. ses_hsa_8f7b3a9c...)
  if (isSessionToken(id)) {
    const examSession = await getExamSession(id);
    if (!examSession) {
      notFound();
    }

    // Anti-Reentry Enforcement: If session is already submitted or expired,
    // block re-entering the live exam and display the locked notice with link to review/history.
    if (examSession.status === "submitted" || examSession.status === "expired") {
      return <ExamSessionLockedNotice session={examSession} />;
    }

    // Active in-progress session: resolve underlying exam
    const exam = await getExamById(examSession.examId);
    if (!exam) {
      notFound();
    }

    const clientExam = isAdmin
    ? exam
    : watermarkExamForClient(sanitizeExamForClient(exam), actorId).exam;

    return (
      <ExamEngine
        exam={clientExam}
        isAdmin={isAdmin}
        initialMode="taking"
        sessionToken={examSession.token}
        candidateInfo={{
          code: examSession.candidateCode,
          name: examSession.candidateName,
          room: examSession.roomCode,
        }}
      />
    );
  }

  // Standard exam slug access (e.g. /exam/hsa-math-2460)
  const exam = await getExamById(id);
  if (!exam) {
    notFound();
  }

  // Level 2 Security Defense: Strip all answers & explanations for test taking students
  const clientExam = isAdmin
    ? exam
    : watermarkExamForClient(sanitizeExamForClient(exam), actorId).exam;

  return (
    <ExamEngine
      exam={clientExam}
      isAdmin={isAdmin}
      initialMode={isPracticeMode ? "taking" : "intro"}
      candidateInfo={
        session?.fullName
          ? {
              code: "HSA-2026-8842",
              name: session.fullName,
              room: "Phòng máy CBT #04 · Trạm thi ĐHQGHN",
            }
          : undefined
      }
    />
  );
}
