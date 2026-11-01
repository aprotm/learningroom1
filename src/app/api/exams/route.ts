import { NextRequest, NextResponse } from "next/server";
import { getAllExams, saveExam } from "@/lib/examService";
import { Exam, ExamCategory } from "@/types/exam";
import { getCurrentSession } from "@/lib/auth";

const CACHE_CONTROL_DYNAMIC = "private, no-cache, no-store, must-revalidate";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as ExamCategory | null;

    const exams = await getAllExams();
    const result = category ? exams.filter(e => e.category === category) : exams;

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": CACHE_CONTROL_DYNAMIC,
      },
    });
  } catch (error) {
    console.error("Error in GET /api/exams:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Admin required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const body: Exam = await request.json();
    if (!body.id || !body.title || !body.sections || !Array.isArray(body.sections)) {
      return NextResponse.json(
        { error: "Dữ liệu đề thi không hợp lệ." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const success = await saveExam(body);
    if (!success) {
      return NextResponse.json(
        { error: "Không thể lưu đề thi." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { success: true, examId: body.id },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error in POST /api/exams:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
