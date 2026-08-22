import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { questionHealthService } from "@/lib/questionHealthService";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function POST() {
  try {
    const session = await getCurrentSession();
    if (session?.role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const result = await questionHealthService.purgeEmptyQuestions();
    return NextResponse.json({
      success: true,
      message: `Đã dọn dẹp và loại bỏ ${result.purgedCount} câu hỏi rỗng/lỗi khỏi ngân hàng đề.`,
      purgedCount: result.purgedCount,
      remainingTotal: result.remainingTotal,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi khi dọn dẹp câu hỏi rỗng" },
      { status: 500 }
    );
  }
}
