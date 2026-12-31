import { NextResponse } from "next/server";
import { getStudioQuestions, updateStudioQuestion } from "@/lib/studioService";
import { getCurrentSession } from "@/lib/auth";
import { auditRepository } from "@/adapters/jsonAuditRepository";
import {
  StudioQuestionsQuerySchema,
  StudioQuestionPatchSchema,
  sanitizeStudioError,
} from "@/lib/studioSecurity";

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
    const parsed = StudioQuestionsQuerySchema.safeParse({
      book: searchParams.get("book") || undefined,
      subject: searchParams.get("subject") || undefined,
      status: searchParams.get("status") || undefined,
      category: searchParams.get("category") || undefined,
      subcategory: searchParams.get("subcategory") || undefined,
      search: searchParams.get("search") || undefined,
      page: searchParams.get("page") ?? 1,
      limit: searchParams.get("limit") ?? 40,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Tham số truy vấn không hợp lệ.",
        },
        { status: 400 }
      );
    }

    const result = await getStudioQuestions(parsed.data);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: sanitizeStudioError(
          "Studio Questions API GET Error:",
          error,
          "Không thể tải danh sách câu hỏi Studio."
        ),
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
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

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Dữ liệu yêu cầu không đúng định dạng JSON." },
        { status: 400 }
      );
    }

    const parsed = StudioQuestionPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Trường cập nhật câu hỏi không hợp lệ.",
        },
        { status: 400 }
      );
    }

    const { id, question, options, answer, solution, passage, group_id, group_range, is_flagged } =
      parsed.data;

    const patch: {
      question?: string;
      options?: string[];
      answer?: string;
      solution?: string;
      passage?: string;
      group_id?: string;
      group_range?: string;
      is_flagged?: boolean;
    } = {};
    if (question !== undefined) patch.question = question;
    if (options !== undefined) patch.options = options;
    if (answer !== undefined) patch.answer = answer;
    if (solution !== undefined) patch.solution = solution;
    if (passage !== undefined && passage !== null) patch.passage = passage;
    if (group_id !== undefined) patch.group_id = group_id;
    if (group_range !== undefined) patch.group_range = group_range;
    if (is_flagged !== undefined) patch.is_flagged = is_flagged;

    const result = await updateStudioQuestion(id, patch);

    try {
      await auditRepository.append({
        actorId: session.userId || "admin",
        actorEmail: session.email,
        actorRole: session.role,
        action: "STUDIO_QUESTION_UPDATE",
        targetType: "question",
        targetId: id,
        reason: "Cập nhật câu hỏi từ Admin Studio",
        metadata: { fields: Object.keys(patch) },
      });
    } catch {}

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: sanitizeStudioError(
          "Studio Question Update Error:",
          error,
          "Không thể cập nhật câu hỏi."
        ),
      },
      { status: 500 }
    );
  }
}
