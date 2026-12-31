import { NextResponse } from "next/server";
import { importAiBatch } from "@/lib/studioService";
import { getCurrentSession } from "@/lib/auth";
import { auditRepository } from "@/adapters/jsonAuditRepository";
import {
  MAX_AI_IMPORT_ITEMS,
  StudioImportAiSchema,
  sanitizeStudioError,
} from "@/lib/studioSecurity";

function countIncomingItems(rawJson: string): number {
  let cleaned = rawJson.trim();
  const mFence = cleaned.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (mFence) cleaned = mFence[1].trim();
  else {
    const mArr = cleaned.match(/(\[\s*\{[\s\S]*\}\s*\])/);
    if (mArr) cleaned = mArr[1].trim();
  }
  const parsed = JSON.parse(cleaned);
  const arr = Array.isArray(parsed) ? parsed : parsed?.questions || [parsed];
  return Array.isArray(arr) ? arr.length : 0;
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

    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: "Dữ liệu yêu cầu không đúng định dạng JSON." },
        { status: 400 }
      );
    }

    const parsed = StudioImportAiSchema.safeParse({
      raw_json: body.raw_json ?? body.rawJson,
    });
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message || "Payload JSON không hợp lệ.",
        },
        { status: 400 }
      );
    }

    let itemCount = 0;
    try {
      itemCount = countIncomingItems(parsed.data.raw_json);
    } catch {
      return NextResponse.json(
        { success: false, error: "Chuỗi JSON không thể phân tích cú pháp." },
        { status: 400 }
      );
    }

    if (itemCount === 0) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy câu hỏi nào trong JSON." },
        { status: 400 }
      );
    }

    if (itemCount > MAX_AI_IMPORT_ITEMS) {
      return NextResponse.json(
        {
          success: false,
          error: `Mỗi lượt nạp tối đa ${MAX_AI_IMPORT_ITEMS} câu hỏi.`,
        },
        { status: 400 }
      );
    }

    const result = await importAiBatch(parsed.data.raw_json);

    try {
      await auditRepository.append({
        actorId: session.userId || "admin",
        actorEmail: session.email,
        actorRole: session.role,
        action: "STUDIO_AI_BATCH_IMPORT",
        targetType: "ai_job",
        targetId: "studio_import",
        reason: "Nạp lô lời giải AI từ Admin Studio",
        metadata: {
          updatedCount: result.updatedCount,
          skippedCount: result.skippedIds.length,
        },
      });
    } catch {}

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: sanitizeStudioError(
          "Studio Import AI Error:",
          error,
          "Không thể nạp lô dữ liệu AI."
        ),
      },
      { status: 500 }
    );
  }
}
