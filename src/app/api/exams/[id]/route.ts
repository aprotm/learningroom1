import { NextRequest, NextResponse } from "next/server";
import { getExamById, saveExam, deleteExam } from "@/lib/examService";
import { Exam } from "@/types/exam";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const exam = await getExamById(id);
    if (!exam) {
      return NextResponse.json({ error: "Không tìm thấy đề thi." }, { status: 404 });
    }
    return NextResponse.json(exam);
  } catch (error) {
    console.error("Error in GET /api/exams/[id]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body: Exam = await request.json();
    body.id = id;

    const success = await saveExam(body);
    if (!success) {
      return NextResponse.json({ error: "Không thể cập nhật đề thi." }, { status: 500 });
    }
    return NextResponse.json({ success: true, exam: body });
  } catch (error) {
    console.error("Error in PUT /api/exams/[id]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const success = await deleteExam(id);
    if (!success) {
      return NextResponse.json({ error: "Không tìm thấy hoặc không thể xóa đề thi." }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Đã xóa đề thi thành công." });
  } catch (error) {
    console.error("Error in DELETE /api/exams/[id]:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
