import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { examAutoFillService } from "@/lib/examAutoFillService";

export const dynamic = "force-dynamic";

/**
 * GET /api/admin/exams/autofill
 * Returns diagnostic report of all incomplete exams
 */
export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }
    const reports = examAutoFillService.scanIncompleteExams();
    return NextResponse.json({
      success: true,
      totalIncomplete: reports.length,
      incompleteExams: reports,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

/**
 * POST /api/admin/exams/autofill
 * Triggers auto-filling for either a single exam or all incomplete exams
 * Payload: { examId?: string, all?: boolean }
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));

    if (body.all) {
      const result = examAutoFillService.fillAllIncompleteExams();
      return NextResponse.json({
        success: true,
        message: `Đã hoàn tất tự động vá ${result.fixedExamsCount}/${result.totalExamsScanned} đề thi. Bổ sung ${result.totalQuestionsAdded} câu hỏi.`,
        data: result,
      });
    }

    if (body.examId) {
      const result = examAutoFillService.fillExam(body.examId);
      if (!result.success) {
        return NextResponse.json({ success: false, error: result.error }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        message: `Đã vá thành công đề ${body.examId}: từ ${result.previousCount} lên ${result.newCount} câu hỏi (+${result.addedQuestionsCount} câu).`,
        data: result,
      });
    }

    return NextResponse.json(
      { success: false, error: "Vui lòng cung cấp examId hoặc tham số all: true." },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
