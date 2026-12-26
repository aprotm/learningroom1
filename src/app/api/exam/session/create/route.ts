import { NextRequest, NextResponse } from "next/server";
import { createExamSession } from "@/lib/examSessionService";
import { getExamById } from "@/lib/examService";
import { getCurrentSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { examId } = body;

    if (!examId) {
      return NextResponse.json(
        { error: "Thiếu examId để khởi tạo phiên thi." },
        { status: 400 }
      );
    }

    const exam = await getExamById(examId);
    if (!exam) {
      return NextResponse.json(
        { error: "Không tìm thấy đề thi trên hệ thống." },
        { status: 404 }
      );
    }

    const userSession = await getCurrentSession();

    const session = await createExamSession({
      examId: exam.id,
      examTitle: exam.title,
      userId: userSession?.userId,
      candidateName: userSession?.fullName || "Thí sinh Tự do",
      roomCode: "Phòng máy CBT #04 · Trạm thi ĐHQGHN",
    });

    return NextResponse.json({
      success: true,
      session,
    });
  } catch (error: any) {
    console.error("Error creating exam session:", error);
    return NextResponse.json(
      { error: error.message || "Lỗi khởi tạo phiên thi bảo mật." },
      { status: 500 }
    );
  }
}
