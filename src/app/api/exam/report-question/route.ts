import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { notifyAdminQuestionReport } from "@/lib/telegram";
import { ReportIssueType } from "@/types/questionBank";

const VALID_ISSUE_TYPES: ReportIssueType[] = [
  "WRONG_QUESTION",
  "WRONG_ANSWER",
  "LATEX_OR_IMAGE_ERROR",
  "AMBIGUOUS",
  "OTHER",
];

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "127.0.0.1";
    
    // Rate limit: Max 10 reports per 5 minutes per user/IP
    const rateKey = `report:${session?.userId || ip}`;
    const rateCheck = db.rateLimit.consume(rateKey, 10, 5 * 60 * 1000);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: "Bạn đã gửi quá nhiều phản hồi trong thời gian ngắn. Vui lòng tập trung làm bài thi.",
          retryAfterSeconds: rateCheck.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Dữ liệu yêu cầu không hợp lệ." }, { status: 400 });
    }

    const { questionId, examId, examTitle, issueType, description, questionSnippet } = body;

    if (!questionId || typeof questionId !== "string" || questionId.trim().length === 0 || questionId.length > 150) {
      return NextResponse.json({ error: "Mã câu hỏi không hợp lệ (tối đa 150 ký tự)." }, { status: 400 });
    }

    if (!examId || typeof examId !== "string" || examId.trim().length === 0 || examId.length > 150) {
      return NextResponse.json({ error: "Mã đề thi không hợp lệ (tối đa 150 ký tự)." }, { status: 400 });
    }

    if (!issueType || !VALID_ISSUE_TYPES.includes(issueType)) {
      return NextResponse.json({ error: "Loại lỗi báo cáo không hợp lệ." }, { status: 400 });
    }

    // Description is optional for quick reporting during exam
    let trimmedDesc = typeof description === "string" ? description.trim() : "";
    if (trimmedDesc.length === 0) {
      const DEFAULT_ISSUE_LABELS: Record<ReportIssueType, string> = {
        WRONG_QUESTION: "Báo lỗi nhanh: Sai đề bài / Thiếu dữ kiện",
        WRONG_ANSWER: "Báo lỗi nhanh: Sai đáp án / Không có key",
        LATEX_OR_IMAGE_ERROR: "Báo lỗi nhanh: Lỗi công thức LaTeX / Mờ ảnh",
        AMBIGUOUS: "Báo lỗi nhanh: Đề gây hiểu lầm / Trùng đáp án",
        OTHER: "Báo lỗi nhanh: Vấn đề khác",
      };
      trimmedDesc = DEFAULT_ISSUE_LABELS[issueType as ReportIssueType] || "Báo lỗi nhanh từ thí sinh";
    }

    if (trimmedDesc.length > 1000) {
      return NextResponse.json(
        { error: "Mô tả lỗi vượt quá độ dài tối đa cho phép (tối đa 1000 ký tự)." },
        { status: 400 }
      );
    }

    // Strip any raw executable script tags from questionSnippet to prevent stored XSS
    let sanitizedSnippet: string | undefined;
    if (typeof questionSnippet === "string" && questionSnippet.trim()) {
      sanitizedSnippet = questionSnippet
        .slice(0, 500)
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
        .trim();
    }

    const report = await db.questionReports.create({
      questionId: questionId.trim(),
      examId: examId.trim(),
      examTitle: typeof examTitle === "string" ? examTitle.trim().slice(0, 200) : undefined,
      studentId: session?.userId || `guest-${ip}`,
      studentName: session?.fullName || session?.username || "Thí sinh ẩn danh",
      issueType,
      description: trimmedDesc,
      questionSnippet: sanitizedSnippet,
      status: "PENDING",
    });

    // Fail-open admin alert on Telegram (never blocks or breaks student reporting)
    void notifyAdminQuestionReport({
      id: report.id,
      questionId: report.questionId,
      examId: report.examId,
      examTitle: report.examTitle,
      studentName: report.studentName,
      issueType: report.issueType,
      description: report.description,
      questionSnippet: report.questionSnippet,
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      reportId: report.id,
      message: "Đã tiếp nhận báo cáo thành công. Cảm ơn bạn đã đóng góp cho hội đồng khảo thí!",
    });
  } catch (err: any) {
    console.error("Error in /api/exam/report-question:", err);
    return NextResponse.json({ error: err.message || "Lỗi máy chủ nội bộ." }, { status: 500 });
  }
}
