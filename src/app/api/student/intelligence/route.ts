import { NextRequest, NextResponse } from "next/server";
import { learningIntelligence } from "@/lib/learningIntelligence";
import { QuestionTelemetry } from "@/types/intelligence";
import { getCurrentSession } from "@/lib/auth";
import { isAnswerCorrect } from "@/lib/scoringHelper";
import fs from "fs";
import path from "path";

const ATTEMPTS_FILE = path.join(process.cwd(), "src", "data", "db", "attempts.json");

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session?.userId) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required for learning intelligence." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const requestedUserId = searchParams.get("userId");
    const targetUserId =
      session.role === "admin" && requestedUserId ? requestedUserId : session.userId;

    const telemetries: QuestionTelemetry[] = [];

    // Read recorded attempts from DB if available
    if (fs.existsSync(ATTEMPTS_FILE)) {
      try {
        const raw = fs.readFileSync(ATTEMPTS_FILE, "utf-8");
        const attempts = JSON.parse(raw);
        const userAttempts = Array.isArray(attempts)
          ? attempts.filter((a: any) => a.userId === targetUserId)
          : [];

        const { getExamById } = await import("@/lib/examService");

        // Convert user attempts into telemetries with true correctness verification
        for (const att of userAttempts) {
          if (att.answers && typeof att.answers === "object") {
            const timePerQ = Math.round((att.durationSeconds || 1800) / Math.max(1, Object.keys(att.answers).length));

            // Build answer key lookup from exam
            const exam = att.examId ? await getExamById(att.examId) : null;
            const keyMap = new Map<string, { answer: string; type?: string }>();
            if (exam) {
              exam.sections.forEach((sec) => {
                sec.questions.forEach((q) => {
                  if (q.correctAnswerId) {
                    keyMap.set(q.id, { answer: q.correctAnswerId, type: q.type });
                  }
                });
              });
            }

            for (const [qId, ans] of Object.entries(att.answers)) {
              const expected = keyMap.get(qId);
              const isCorrect = expected
                ? isAnswerCorrect(String(ans), expected.answer, expected.type)
                : Boolean(ans && ans !== "wrong");

              telemetries.push({
                questionId: qId,
                timeSpentSec: timePerQ,
                expectedTimeSec: 75,
                isCorrect,
                selectedOptionId: String(ans),
                isGuessing: timePerQ < 15,
                isBoggedDown: timePerQ > 150,
              });
            }
          }
        }
      } catch (err) {
        console.error("Error reading attempts for intelligence:", err);
      }
    }

    const intel = learningIntelligence.computeIntelligence(targetUserId, telemetries);

    return NextResponse.json({
      success: true,
      intelligence: intel,
    });
  } catch (error: any) {
    console.error("Error computing student intelligence:", error);
    return NextResponse.json(
      { error: "Failed to compute learning intelligence", details: error?.message },
      { status: 500 }
    );
  }
}
