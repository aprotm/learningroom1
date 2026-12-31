import { NextResponse } from "next/server";
import { getStudioBatches } from "@/lib/studioService";
import { getCurrentSession } from "@/lib/auth";
import { StudioSubjectParamSchema, sanitizeStudioError } from "@/lib/studioSecurity";

export async function GET(request: Request) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Chưa xác thực phiên làm việc." },
        { status: 401 }
      );
    }
    if (session.role !== "admin") {
      return NextResponse.json(
        { success: false, error: "Không đủ quyền quản trị." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const parsedSubject = StudioSubjectParamSchema.safeParse(
      searchParams.get("subject") || "all"
    );
    if (!parsedSubject.success) {
      return NextResponse.json(
        { success: false, error: "Tham số phân môn không hợp lệ." },
        { status: 400 }
      );
    }

    const batches = await getStudioBatches(parsedSubject.data);
    return NextResponse.json({ success: true, ...batches });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: sanitizeStudioError(
          "Studio Batches API Error:",
          error,
          "Không thể tải danh sách lô câu hỏi."
        ),
      },
      { status: 500 }
    );
  }
}
