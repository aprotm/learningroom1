import { NextRequest, NextResponse } from "next/server";
import { questionBank } from "@/lib/questionBankService";
import { getCurrentSession } from "@/lib/auth";
import { ExamGenerationConfig } from "@/types/questionBank";
import { db } from "@/lib/db";
import { sanitizeExamForClient } from "@/lib/examService";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    // Allow admin or student to generate exams
    if (!session) {
      return NextResponse.json({ error: "Unauthorized. Please login to generate exams." }, { status: 401 });
    }

    const userId = session.userId || (session as any).id;
    // Rate limit: max 10 generations per 5 minutes per user
    const rate = db.rateLimit.consume(`exam_gen:${userId}`, 10, 5 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Tạo đề quá nhanh! Vui lòng thử lại sau ${rate.retryAfterSeconds} giây.` },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body: ExamGenerationConfig = await req.json();

    if (!body.title || !body.sections || body.sections.length === 0) {
      return NextResponse.json({ error: "Invalid exam generation config" }, { status: 400 });
    }

    const exam = await questionBank.generateAndPublishExam(body);
    const clientExam = session.role === "admin" ? exam : sanitizeExamForClient(exam);

    return NextResponse.json({
      success: true,
      exam: clientExam,
      examId: exam.id,
      redirectTo: `/exam/${exam.id}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
