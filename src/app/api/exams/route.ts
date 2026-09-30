import { NextRequest, NextResponse } from "next/server";
import { getAllExams, saveExam } from "@/lib/examService";
import { Exam, ExamCategory } from "@/types/exam";
import { getCurrentSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category") as ExamCategory | null;

    const exams = await getAllExams();
    if (category) {
      return NextResponse.json(exams.filter(e => e.category === category));
    }

    return NextResponse.json(exams);
  } catch (error) {
    console.error("Error in GET /api/exams:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized. Admin required." }, { status: 403 });
    }

    const body: Exam = await request.json();
    if (!body.id || !body.title || !body.sections || !Array.isArray(body.sections)) {
      return NextResponse.json({ error: "Dữ liệu đề thi không hợp lệ." }, { status: 400 });
    }

    const success = await saveExam(body);
    if (!success) {
      return NextResponse.json({ error: "Không thể lưu đề thi." }, { status: 500 });
    }

    return NextResponse.json({ success: true, examId: body.id }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/exams:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
