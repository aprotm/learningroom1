import { NextRequest, NextResponse } from "next/server";
import { diagnosticService } from "@/lib/diagnosticService";
import { sanitizeExamForClient } from "@/lib/examService";
import { Exam } from "@/types/exam";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { skillIds = [], count = 10 } = body;

    const drill = await diagnosticService.generateTargetedPractice(skillIds, count);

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
