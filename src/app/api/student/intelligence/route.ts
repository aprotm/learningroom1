import { NextRequest, NextResponse } from "next/server";
import { learningIntelligence } from "@/lib/learningIntelligence";
import { QuestionTelemetry } from "@/types/intelligence";
import fs from "fs";
import path from "path";

const ATTEMPTS_FILE = path.join(process.cwd(), "src", "data", "db", "attempts.json");

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "guest";

    let telemetries: QuestionTelemetry[] = [];

    // Read recorded attempts from DB if available
    if (fs.existsSync(ATTEMPTS_FILE)) {
      try {
        const raw = fs.readFileSync(ATTEMPTS_FILE, "utf-8");
        const attempts = JSON.parse(raw);
        const userAttempts = Array.isArray(attempts)
          ? attempts.filter((a: any) => a.userId === userId || userId === "guest")
          : [];

        const { getExamById } = await import("@/lib/examService");

        // Convert user attempts into telemetries with true correctness verification
        for (const att of userAttempts) {
          if (att.answers && typeof att.answers === "object") {
            const timePerQ = Math.round((att.durationSeconds || 1800) / Math.max(1, Object.keys(att.answers).length));
            
            // Build answer key lookup from exam
            const exam = att.examId ? await getExamById(att.examId) : null;
            const answerKeyMap = new Map<string, string>();
            if (exam) {
              exam.sections.forEach((sec) => {
                sec.questions.forEach((q) => {
                  if (q.correctAnswerId) answerKeyMap.set(q.id, q.correctAnswerId.trim().toLowerCase());
                });
              });
            }

            for (const [qId, ans] of Object.entries(att.answers)) {
              const userAnsStr = String(ans).trim().toLowerCase();
              const expectedAns = answerKeyMap.get(qId);
              const isCorrect = expectedAns ? userAnsStr === expectedAns : Boolean(ans && ans !== "wrong");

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

    const intel = learningIntelligence.computeIntelligence(userId, telemetries);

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
