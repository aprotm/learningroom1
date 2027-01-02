import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { getVipBankSettings, updateVipBankSettings } from "@/lib/vipSettingsService";
import { questionBank } from "@/lib/questionBankService";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const [settings, stats] = await Promise.all([
      getVipBankSettings(true),
      questionBank.getStats(),
    ]);

    return NextResponse.json(
      {
        success: true,
        settings,
        vipCount: stats.vipCount,
        standardCount: stats.standardCount,
        totalCount: stats.total,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Admin required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body.allowVipInNormalExams !== "boolean") {
      return NextResponse.json(
        { error: "Tham số allowVipInNormalExams phải là kiểu boolean." },
        { status: 400 }
      );
    }

    const actor = session.email || session.fullName || session.userId || "admin";
    const settings = await updateVipBankSettings(
      { allowVipInNormalExams: body.allowVipInNormalExams },
      actor
    );

    try {
      await db.audit.log({
        userId: session.userId,
        username: session.email || session.fullName,
        action: "UPDATE_VIP_BANK_POLICY",
        details: `allowVipInNormalExams=${settings.allowVipInNormalExams}`,
        ipAddress: req.headers.get("x-forwarded-for") || "local",
        status: "SUCCESS",
      });
    } catch {
      // Non-blocking audit failure
    }

    return NextResponse.json(
      {
        success: true,
        settings,
        message: settings.allowVipInNormalExams
          ? "Đã BẬT: Câu hỏi trong Kho Đề VIP được phép xuất hiện trong các đề thi bình thường."
          : "Đã TẮT: Câu hỏi trong Kho Đề VIP chỉ hiển thị trong khu vực quản lý của Admin.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Server error" }, { status: 500 });
  }
}
