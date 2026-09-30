import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { questionBank } from "@/lib/questionBankService";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function POST() {
  try {
    const session = await getCurrentSession();
    if (session?.role !== "admin") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const result = await questionBank.purgeImportedQuestions();
    return NextResponse.json({
      success: true,
      message: `Đã xóa sạch ${result.purgedCount} câu hỏi import OCR chưa hoàn thiện khỏi ngân hàng đề.`,
      purgedCount: result.purgedCount,
      remainingTotal: result.remainingTotal,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || "Lỗi khi xóa câu hỏi import" },
      { status: 500 }
    );
  }
}
