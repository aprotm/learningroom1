import { notFound, redirect } from "next/navigation";
import { getExamById, sanitizeExamForClient } from "@/lib/examService";
import { ExamEngine } from "@/components/exam/ExamEngine";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { SubmitExamResult, ExamReviewKey } from "@/actions/exam";
import { Exam, Question } from "@/types/exam";
import {
  normalizeToHsiSolution,
  resolveEffectiveVerificationStatus,
} from "@/lib/hsiSolutionAdapter";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";
export const revalidate = 0;

export function buildExamReviewKeys(exam: Exam): Record<string, ExamReviewKey> {
  const reviewKeys: Record<string, ExamReviewKey> = {};
  exam.sections.forEach((sec) => {
    sec.questions.forEach((q) => {
      const rawHsi = q.hsi_solution ?? q.hsiSolution ?? null;
      const normalizedHsi = rawHsi ? normalizeToHsiSolution(rawHsi, q as any) : null;
      const effectiveVerificationStatus = normalizedHsi
        ? resolveEffectiveVerificationStatus(normalizedHsi, q.verificationStatus)
        : q.verificationStatus
        ? String(q.verificationStatus)
        : "UNVERIFIED";

      reviewKeys[q.id] = {
        correctAnswerId: q.correctAnswerId || "",
        explanation: q.explanation || normalizedHsi?.rendered_markdown,
        keyImageUrl: q.keyImageUrl,
        hsiSolution: normalizedHsi,
        hsi_solution: normalizedHsi,
        verificationStatus: effectiveVerificationStatus,
      };
    });
  });
  return reviewKeys;
}

export function hydrateReviewQuestions(
  questions: Question[],
  reviewKeys: Record<string, ExamReviewKey>
): Question[] {
  return questions.map((q) => {
    const rev = reviewKeys[q.id];
    if (!rev) return { ...q };
    const resolvedHsi = rev.hsiSolution ?? rev.hsi_solution ?? null;
    return {
      ...q,
      correctAnswerId: rev.correctAnswerId,
      explanation: rev.explanation,
      keyImageUrl: rev.keyImageUrl,
      hsiSolution: resolvedHsi,
      hsi_solution: resolvedHsi,
      verificationStatus: rev.verificationStatus,
    };
  });
}

export default async function ExamReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ attemptId?: string }>;
}) {
  const { id } = await params;
  const { attemptId } = await searchParams;

  const session = await getCurrentSession();
  if (!session?.userId) {
    redirect(`/auth/login?from=${encodeURIComponent(`/exam/${id}/review`)}`);
  }

  const exam = id ? await getExamById(id) : null;
  if (!exam) {
    notFound();
  }

  const isAdmin = session.role === "admin";
  const userAttempts = await db.attempts.findByUserId(session.userId);
  const matchingAttempt = attemptId
    ? userAttempts.find((a) => a.id === attemptId && a.examId === id) ||
      (isAdmin ? await db.attempts.findById(attemptId) : null)
    : userAttempts.find((a) => a.examId === id);

  if (!matchingAttempt && !isAdmin) {
    redirect(`/exam/${id}`);
  }

  const reviewKeys = buildExamReviewKeys(exam);

  const initialSubmitResult: SubmitExamResult | undefined = matchingAttempt
    ? {
        success: true,
        attemptId: matchingAttempt.id,
        score: matchingAttempt.score,
        maxScore: matchingAttempt.maxScore || 150,
        percentage: matchingAttempt.percentage || 0,
        sectionScores: matchingAttempt.sectionScores || [],
        reviewKeys,
        wrongQuestions: [],
      }
    : {
        success: true,
        score: 0,
        maxScore: 150,
        percentage: 0,
        sectionScores: [],
        reviewKeys,
        wrongQuestions: [],
      };

  const clientExam = sanitizeExamForClient(exam);

  return (
    <ExamEngine
      exam={clientExam}
      isAdmin={isAdmin}
      initialMode="review"
      initialAnswers={matchingAttempt?.answers || {}}
      initialDurationSeconds={matchingAttempt?.durationSeconds || 0}
      initialSubmitResult={initialSubmitResult}
    />
  );
}
