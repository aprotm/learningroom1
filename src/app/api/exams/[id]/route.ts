import { NextRequest, NextResponse } from "next/server";
import { getExamById, saveExam, deleteExam, sanitizeExamForClient } from "@/lib/examService";
import { getCurrentSession } from "@/lib/auth";
import { Exam } from "@/types/exam";

const CACHE_CONTROL_DYNAMIC = "private, no-cache, no-store, must-revalidate";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const exam = await getExamById(id);
    if (!exam) {
      return NextResponse.json(
        { error: "Không tìm thấy đề thi." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const session = await getCurrentSession();
    const isAdmin = session?.role === "admin";

    // Non-admin callers receive sanitized exam without answers
    const clientExam = isAdmin ? exam : sanitizeExamForClient(exam);
    return NextResponse.json(clientExam, {
      headers: {
        "Cache-Control": CACHE_CONTROL_DYNAMIC,
      },
    });
  } catch (error) {
    console.error("Error in GET /api/exams/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { id } = await params;
    const body: Exam = await request.json();
    body.id = id;

    const success = await saveExam(body);
    if (!success) {
      return NextResponse.json(
        { error: "Không thể cập nhật đề thi." },
        { status: 500, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { success: true, exam: body },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error in PUT /api/exams/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Unauthorized. Admin privileges required." },
        { status: 403, headers: { "Cache-Control": "no-store" } }
      );
    }

    const { id } = await params;
    const success = await deleteExam(id);
    if (!success) {
      return NextResponse.json(
        { error: "Không tìm thấy hoặc không thể xóa đề thi." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { success: true, message: "Đã xóa đề thi thành công." },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Error in DELETE /api/exams/[id]:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

