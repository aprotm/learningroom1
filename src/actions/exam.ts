"use server";

import { getExamById } from "@/lib/examService";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { SectionScoreSummary } from "@/types/user";
import { QuestionTelemetry } from "@/types/autopsy";

export interface SubmitExamPayload {
  examId: string;
  answers: Record<string, string>;
  durationSeconds: number;
  telemetry?: Record<string, QuestionTelemetry>;
}

export interface ExamReviewKey {
  correctAnswerId: string;
  explanation?: string;
  keyImageUrl?: string;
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
  }>;
}

/**
 * Normalizes and compares user answer with correct answer
 */
function isAnswerCorrect(
  userAns: string | undefined,
  correctAns: string | undefined,
  type?: string
): boolean {
  if (!userAns || !correctAns) return false;
  const u = userAns.trim();
  const c = correctAns.trim();
  if (u === "" || c === "") return false;

  // Direct match
  if (u.toLowerCase() === c.toLowerCase()) return true;

  // Normalize option key (e.g. "opt-A" vs "A", "opt-1-a" vs "opt-A")
  const cleanKey = (s: string) => s.replace(/^opt-(?:\d+-)?/i, "").toUpperCase();
  if (cleanKey(u) === cleanKey(c)) return true;

  // For fill-in-the-blank, numeric normalization (comma vs dot, trailing zeros)
  if (type === "fill-in-the-blank" || (!u.startsWith("opt-") && !c.startsWith("opt-"))) {
    const numU = parseFloat(u.replace(",", "."));
    const numC = parseFloat(c.replace(",", "."));
    if (!isNaN(numU) && !isNaN(numC) && Math.abs(numU - numC) < 1e-6) {
      return true;
    }
  }

  return false;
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
    let totalQuestionsCount = 0;
    let totalCorrectCount = 0;

    const sectionScores: SectionScoreSummary[] = exam.sections.map((sec) => {
      let secCorrect = 0;
      let secAnswered = 0;
      const secTotal = sec.questions.length;
      totalQuestionsCount += secTotal;

      sec.questions.forEach((q) => {
        const userAns = answers[q.id];
        const correctAns = q.correctAnswerId || "";

        // Record in reviewKeys for student review
        reviewKeys[q.id] = {
          correctAnswerId: correctAns,
          explanation: q.explanation,
          keyImageUrl: q.keyImageUrl,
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
            subject: q.subject || (sec.title.includes("Toán") ? "Toán học" : sec.title.includes("Văn") ? "Ngữ văn" : "Khoa học"),
            section: sec.title,
            text: q.text,
            options: q.options,
            selectedAnswerId: userAns || "",
            correctAnswerId: correctAns,
            explanation: q.explanation,
            imageUrl: q.imageUrl,
          });
        }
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
    const overallPercentage = totalQuestionsCount > 0 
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
