import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ReportStatus, ReportIssueType } from "@/types/questionBank";

const VALID_STATUSES: ReportStatus[] = ["PENDING", "IN_REVIEW", "RESOLVED", "REJECTED"];

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Quyền truy cập bị từ chối. Cần quyền Quản trị viên." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status") as ReportStatus | null;
    const issueTypeParam = searchParams.get("issueType") as ReportIssueType | null;

    const allReports = await db.questionReports.getAll();

    // Summary KPIs
    const stats = {
      total: allReports.length,
      pending: allReports.filter((r) => r.status === "PENDING").length,
      inReview: allReports.filter((r) => r.status === "IN_REVIEW").length,
      resolved: allReports.filter((r) => r.status === "RESOLVED").length,
      rejected: allReports.filter((r) => r.status === "REJECTED").length,
    };

    let filtered = allReports;
    if (statusParam && VALID_STATUSES.includes(statusParam)) {
      filtered = filtered.filter((r) => r.status === statusParam);
    }
    if (issueTypeParam) {
      filtered = filtered.filter((r) => r.issueType === issueTypeParam);
    }

    return NextResponse.json({
      success: true,
      reports: filtered,
      stats,
    });
  } catch (err: any) {
    console.error("Error in GET /api/admin/reports:", err);
    return NextResponse.json({ error: err.message || "Lỗi máy chủ." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Quyền truy cập bị từ chối. Cần quyền Quản trị viên." }, { status: 403 });
    }

    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Dữ liệu yêu cầu không hợp lệ." }, { status: 400 });
    }

    const { id, status, resolutionNotes, questionSnippet } = body;

    if (!id || typeof id !== "string" || id.trim().length === 0 || id.length > 150) {
      return NextResponse.json({ error: "Thiếu hoặc sai định dạng mã báo cáo (id)." }, { status: 400 });
    }

    if (!status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Trạng thái không hợp lệ." }, { status: 400 });
    }

    let sanitizedNotes: string | undefined;
    if (typeof resolutionNotes === "string" && resolutionNotes.trim()) {
      sanitizedNotes = resolutionNotes.trim().slice(0, 2000);
    }

    let sanitizedSnippet: string | undefined;
    if (typeof questionSnippet === "string" && questionSnippet.trim()) {
      sanitizedSnippet = questionSnippet.trim().slice(0, 1000);
    }

    const updated = await db.questionReports.updateStatus(
      id.trim(),
      status,
      sanitizedNotes,
      sanitizedSnippet
    );

    if (!updated) {
      return NextResponse.json({ error: "Không tìm thấy báo cáo cần cập nhật." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: `Đã cập nhật trạng thái báo cáo thành '${status}'.`,
    });
  } catch (err: any) {
    console.error("Error in PATCH /api/admin/reports:", err);
    return NextResponse.json({ error: err.message || "Lỗi máy chủ." }, { status: 500 });
  }
}
