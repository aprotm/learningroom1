import { NextRequest, NextResponse } from "next/server";
import { academicAnalyticsService } from "@/core/services/academicAnalyticsService";
import { getCurrentSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const report = await academicAnalyticsService.getLiveReport();
    return NextResponse.json({ success: true, report });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
