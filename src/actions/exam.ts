"use server";

import { getExamById } from "@/lib/examService";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { isAnswerCorrect } from "@/lib/scoringHelper";
import { SectionScoreSummary } from "@/types/user";
import { QuestionTelemetry } from "@/types/autopsy";
import { HsiSolution } from "@/types/hsiSolution";
import { completeExamSession } from "@/lib/examSessionService";
import {
  normalizeToHsiSolution,
  resolveEffectiveVerificationStatus,
} from "@/lib/hsiSolutionAdapter";

export interface SubmitExamPayload {
  examId: string;
  answers: Record<string, string>;
  durationSeconds: number;
  telemetry?: Record<string, QuestionTelemetry>;
  sessionToken?: string;
}

export interface ExamReviewKey {
  correctAnswerId: string;
  explanation?: string;
  keyImageUrl?: string;
  hsiSolution?: HsiSolution | null;
  hsi_solution?: HsiSolution | null;
  verificationStatus?: string;
}

export interface SubmitExamResult {
  success: boolean;
  error?: string;
  attemptId?: string;
  score: number;
  maxScore: number;
  percentage: number;
  sectionScores: SectionScoreSummary[];
  reviewKeys: Record<string, ExamReviewKey>;
  telemetry?: Record<string, QuestionTelemetry>;
  wrongQuestions: Array<{
    questionId: string;
    questionNumber: number;
    subject?: string;
    section?: string;
    text: string;
    options?: any[];
    selectedAnswerId?: string;
    correctAnswerId: string;
    explanation?: string;
    imageUrl?: string;
    hsiSolution?: HsiSolution | null;
    hsi_solution?: HsiSolution | null;
    verificationStatus?: string;
  }>;
}

/**
 * Server Action: Chấm điểm bài thi tập trung phía Server (Server-Side Scoring Engine)
 * Đảm bảo 100% tính khách quan, chống giả mạo điểm số và bảo vệ đáp án gốc.
 */
export async function submitExamAction(payload: SubmitExamPayload): Promise<SubmitExamResult> {
  try {
    const { examId, answers, durationSeconds } = payload;
    const exam = await getExamById(examId);

    if (!exam) {
      return {
        success: false,
        error: "Không tìm thấy đề thi trên hệ thống để chấm điểm.",
        score: 0,
        maxScore: 150,
        percentage: 0,
        sectionScores: [],
        reviewKeys: {},
        wrongQuestions: [],
      };
    }

    const reviewKeys: Record<string, ExamReviewKey> = {};
    const wrongQuestions: SubmitExamResult["wrongQuestions"] = [];
    const questionPsychometricsResults: Array<{ questionId: string; isCorrect: boolean; isSkipped: boolean }> = [];
    let totalQuestionsCount = 0;
    let totalCorrectCount = 0;

    const sectionScores: SectionScoreSummary[] = exam.sections.map((sec) => {
      let secCorrect = 0;
      let secAnswered = 0;
      const activeQuestions = sec.questions.filter((q) => !q.is_quarantined);
      const secTotal = activeQuestions.length;
      totalQuestionsCount += secTotal;

      activeQuestions.forEach((q) => {
        const userAns = answers[q.id];
        const correctAns = q.correctAnswerId || "";
        const rawHsi = q.hsi_solution ?? q.hsiSolution ?? null;
        const normalizedHsi = rawHsi ? normalizeToHsiSolution(rawHsi, q as any) : null;
        const effectiveVerificationStatus = normalizedHsi
          ? resolveEffectiveVerificationStatus(normalizedHsi, q.verificationStatus)
          : q.verificationStatus
          ? String(q.verificationStatus)
          : "UNVERIFIED";
        const effectiveExplanation = q.explanation || normalizedHsi?.rendered_markdown;

        // Record in reviewKeys for student review
        reviewKeys[q.id] = {
          correctAnswerId: correctAns,
          explanation: effectiveExplanation,
          keyImageUrl: q.keyImageUrl,
          hsiSolution: normalizedHsi,
          hsi_solution: normalizedHsi,
          verificationStatus: effectiveVerificationStatus,
        };

        const isUserAnswered = Boolean(userAns && userAns.trim() !== "");
        if (isUserAnswered) {
          secAnswered++;
        }

        const isCorrect = isAnswerCorrect(userAns, correctAns, q.type);
        if (isCorrect) {
          secCorrect++;
          totalCorrectCount++;
        } else {
          // Record wrong question for mistake notebook
          wrongQuestions.push({
            questionId: q.id,
            questionNumber: q.questionNumber,
            subject:
              q.subject ||
              (sec.title.includes("Toán")
                ? "Toán học"
                : sec.title.includes("Văn")
                ? "Ngữ văn"
                : "Khoa học"),
            section: sec.title,
            text: q.text,
            options: q.options,
            selectedAnswerId: userAns || "",
            correctAnswerId: correctAns,
            explanation: effectiveExplanation,
            imageUrl: q.imageUrl,
            hsiSolution: normalizedHsi,
            hsi_solution: normalizedHsi,
            verificationStatus: effectiveVerificationStatus,
          });
        }

        // Psychometric item tracking (real-time increment)
        questionPsychometricsResults.push({
          questionId: q.id,
          isCorrect,
          isSkipped: !isUserAnswered,
        });
        // Also map to bank id format bq-{examId}-{qId} if applicable
        questionPsychometricsResults.push({
          questionId: `bq-${exam.id}-${q.id}`,
          isCorrect,
          isSkipped: !isUserAnswered,
        });
      });

      // Standard HSA Section Score: 50 points per section
      const sectionScaledScore = secTotal > 0 ? Math.round((secCorrect / secTotal) * 50) : 0;

      return {
        sectionId: sec.id,
        sectionTitle: sec.title,
        correctCount: secCorrect,
        totalQuestions: secTotal,
        score: sectionScaledScore,
      };
    });

    // Total Score Calculation
    let totalScore = sectionScores.reduce((sum, s) => sum + s.score, 0);
    // If not standard 3-section exam, scale to 150 points
    if (exam.sections.length !== 3 && totalQuestionsCount > 0) {
      totalScore = Math.round((totalCorrectCount / totalQuestionsCount) * 150);
    }
    const overallPercentage =
      totalQuestionsCount > 0
        ? Math.round((totalCorrectCount / totalQuestionsCount) * 100)
        : 0;

    // Save Attempt to Database if user is logged in
    let attemptId: string | undefined;
    try {
      const session = await getCurrentSession();
      if (session?.userId) {
        const attempt = await db.attempts.create({
          userId: session.userId,
          examId: exam.id,
          examTitle: exam.title,
          score: totalScore,
          maxScore: 150,
          percentage: overallPercentage,
          sectionScores,
          answers,
          durationSeconds,
        });
        attemptId = attempt.id;
      }
    } catch (saveErr) {
      console.error("Error saving attempt in submitExamAction:", saveErr);
    }

    // Lock session token if submitted through ephemeral session (Anti-Reentry enforcement)
    if (payload.sessionToken) {
      try {
        await completeExamSession(payload.sessionToken, {
          attemptId,
          score: totalScore,
          maxScore: 150,
        });
      } catch (sesErr) {
        console.error("Error completing exam session:", sesErr);
      }
    }

    // Background psychometrics recording: does NOT block student score return
    queueMicrotask(() => {
      db.questionStats.recordAttemptResults(questionPsychometricsResults).catch((statErr) => {
        console.error("Error updating question psychometrics in background:", statErr);
      });
    });

    return {
      success: true,
      attemptId,
      score: totalScore,
      maxScore: 150,
      percentage: overallPercentage,
      sectionScores,
      reviewKeys,
      wrongQuestions,
      telemetry: payload.telemetry || {},
    };
  } catch (err: any) {
    console.error("Critical error in submitExamAction:", err);
    return {
      success: false,
      error: err.message || "Lỗi xử lý chấm điểm phía máy chủ.",
      score: 0,
      maxScore: 150,
      percentage: 0,
      sectionScores: [],
      reviewKeys: {},
      wrongQuestions: [],
    };
  }
}
