import { NextRequest, NextResponse } from "next/server";
import { regradingEngine } from "@/core/services/regradingEngine";
import { getCurrentSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối: Yêu cầu quyền Quản trị viên" }, { status: 403 });
    }

    const body = await req.json();
    const { action } = body;

    const actor = {
      id: session.userId || "admin_user",
      email: session.email,
      role: session.role === "admin" ? "super_admin" : (session.role as any),
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    };

    if (action === "SIMULATE_IMPACT") {
      const { questionId, newCorrectAnswerId, oldCorrectAnswerId } = body;
      if (!questionId || !newCorrectAnswerId) {
        return NextResponse.json({ error: "Thiếu questionId hoặc newCorrectAnswerId" }, { status: 400 });
      }

      const report = await regradingEngine.simulateImpact({
        questionId,
        newCorrectAnswerId,
        oldCorrectAnswerId,
      });

      return NextResponse.json({ success: true, report });
    }

    if (action === "EXECUTE_REGRADE") {
      const { analysisId, reason } = body;
      const res = await regradingEngine.executeBatchRegrade({
        analysisId,
        actor,
        reason,
      });

      if (!res.success) {
        return NextResponse.json({ error: res.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: res.data, auditEventId: res.auditEventId });
    }

    if (action === "ROLLBACK_REGRADE") {
      const { snapshotId, reason } = body;
      const res = await regradingEngine.rollbackRegrade({
        snapshotId,
        actor,
        reason,
      });

      if (!res.success) {
        return NextResponse.json({ error: res.error }, { status: 400 });
      }

      return NextResponse.json({ success: true, data: res.data });
    }

    return NextResponse.json({ error: "Hành động không hợp lệ" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
