import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getExamById } from "@/lib/examService";
import { isAnswerCorrect } from "@/lib/scoringHelper";
import { QuestionPsychometrics } from "@/types/questionBank";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Quyền truy cập bị từ chối. Cần quyền Quản trị viên." },
        { status: 403 }
      );
    }

    const allAttempts = await db.attempts.getAll();
    if (!allAttempts || allAttempts.length === 0) {
      return NextResponse.json({
        success: true,
        message: "Chưa có lượt làm bài nào trong hệ thống để tổng hợp.",
        processedAttempts: 0,
        questionsUpdated: 0,
      });
    }

    // Cache loaded exams to avoid redundant disk/cloud reads
    const examCache = new Map<string, any>();
    const statsMap: Record<
      string,
      {
        total: number;
        correct: number;
        incorrect: number;
        skipped: number;
      }
    > = {};

    for (const attempt of allAttempts) {
      if (!attempt.examId || !attempt.answers) continue;

      let exam = examCache.get(attempt.examId);
      if (!exam && !examCache.has(attempt.examId)) {
        exam = await getExamById(attempt.examId);
        examCache.set(attempt.examId, exam || null);
      }
      if (!exam || !Array.isArray(exam.sections)) continue;

      for (const section of exam.sections) {
        if (!Array.isArray(section.questions)) continue;

        for (const q of section.questions) {
          const userAns = attempt.answers[q.id];
          const isSkipped = !userAns || (typeof userAns === "string" && userAns.trim() === "");
          const isCorrect = !isSkipped && isAnswerCorrect(String(userAns), q.correctAnswerId, q.type);

          const recordForId = (id: string) => {
            if (!statsMap[id]) {
              statsMap[id] = { total: 0, correct: 0, incorrect: 0, skipped: 0 };
            }
            statsMap[id].total += 1;
            if (isSkipped) {
              statsMap[id].skipped += 1;
            } else if (isCorrect) {
              statsMap[id].correct += 1;
            } else {
              statsMap[id].incorrect += 1;
            }
          };

          recordForId(q.id);
          recordForId(`bq-${exam.id}-${q.id}`);
        }
      }
    }

    // Persist all calculated psychometrics
    const now = new Date().toISOString();
    let updatedCount = 0;

    for (const [qId, agg] of Object.entries(statsMap)) {
      const difficultyIndex = agg.total > 0 ? Number((agg.correct / agg.total).toFixed(4)) : 0;
      const statsObj: QuestionPsychometrics = {
        questionId: qId,
        totalAttempts: agg.total,
        correctCount: agg.correct,
        incorrectCount: agg.incorrect,
        skippedCount: agg.skipped,
        difficultyIndex,
        lastCalculatedAt: now,
      };

      await db.questionStats.setStats(statsObj);
      updatedCount++;
    }

    return NextResponse.json({
      success: true,
      message: `Đã tổng hợp thành công dữ liệu khảo thí từ ${allAttempts.length} lượt thi cho ${updatedCount} câu hỏi.`,
      processedAttempts: allAttempts.length,
      questionsUpdated: updatedCount,
    });
  } catch (err: any) {
    console.error("Error in aggregate-stats route:", err);
    return NextResponse.json({ error: err.message || "Lỗi máy chủ." }, { status: 500 });
  }
}
