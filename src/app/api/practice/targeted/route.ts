import { NextRequest, NextResponse } from "next/server";
import { generateTargetedPractice } from "@/lib/diagnosticDrillServer";
import { sanitizeExamForClient, saveExam } from "@/lib/examService";
import { Exam } from "@/types/exam";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const session = await getCurrentSession();
    const rateKey = session ? `drill_gen:${session.userId || (session as any).id}` : `drill_gen:ip_${ip}`;

    // Rate limit: max 12 drills per 5 minutes to prevent DoS
    const rate = db.rateLimit.consume(rateKey, 12, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Bạn đang tạo bài luyện quá nhanh! Vui lòng thử lại sau ${rate.retryAfterSeconds} giây.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawSkillIds = Array.isArray(body.skillIds) ? body.skillIds.slice(0, 20) : [];
    const rawCount = typeof body.count === "number" ? body.count : 10;
    const count = Math.max(1, Math.min(50, rawCount)); // Clamp between 1 and 50

    const drill = await generateTargetedPractice(rawSkillIds, count);

    // Build Exam format for ExamEngine
    const drillExam: Exam = {
      id: drill.id,
      title: drill.title,
      description: `Phiên luyện tập trọng tâm chẩn đoán kỹ năng năng lực HSA. Số câu: ${drill.questions.length}`,
      category: "quantitative",
      durationMinutes: Math.max(15, drill.questions.length * 2), // 2 mins per question
      totalQuestions: drill.questions.length,
      sections: [
        {
          id: "sec-targeted-quant",
          title: "Tư duy định lượng (Trọng tâm)",
          durationMinutes: Math.max(15, drill.questions.length * 2),
          questions: drill.questions.map((q, idx) => ({
            id: q.id,
            questionNumber: idx + 1,
            text: q.text,
            options: q.options,
            correctAnswerId: q.correctAnswerId,
            explanation: q.explanation,
            imageUrl: q.imageUrl,
            keyImageUrl: q.keyImageUrl,
            subject: q.subject,
            type: q.type,
          })),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    // Persist drill exam to storage so server scoring engine can verify it
    await saveExam(drillExam);

    // Sanitize for client (Zero Client-Side Answer Leak)
    const sanitized = sanitizeExamForClient(drillExam);

    return NextResponse.json({
      success: true,
      exam: sanitized,
      targetSkills: drill.targetSkills,
    });
  } catch (error: any) {
    console.error("Error generating targeted practice drill:", error);
    return NextResponse.json(
      { error: "Failed to generate targeted drill session", details: error?.message },
      { status: 500 }
    );
  }
}
