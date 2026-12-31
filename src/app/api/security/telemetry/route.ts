import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { securityAnomalyService } from "@/core/services/securityAnomalyService";

const TelemetrySchema = z.object({
  eventType: z.enum([
    "TAB_BLUR",
    "WINDOW_BLUR",
    "DEVTOOLS_ATTEMPT",
    "COPY_TAMPER",
    "DOM_INJECTION",
  ]),
  examId: z.string().max(120).optional(),
  examTitle: z.string().max(240).optional(),
  warningCount: z.number().int().min(1).max(500),
  details: z.string().max(300).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    // Admin previews are exempt from anti-cheat enforcement
    if (session.role === "admin") {
      return NextResponse.json({ success: true, recorded: false });
    }

    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";

    // Rate-limit telemetry reporting per user+IP to prevent log flooding
    const rate = db.rateLimit.consume(`sec_telemetry:${session.userId}:${ipAddress}`, 30, 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Quá nhiều tín hiệu trong thời gian ngắn" },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = TelemetrySchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json({ error: "Dữ liệu telemetry không hợp lệ" }, { status: 400 });
    }

    const result = await securityAnomalyService.recordClientTelemetry({
      userId: session.userId,
      userName: session.fullName || session.username,
      userEmail: session.email || `${session.username}@hsa.edu.vn`,
      examId: parsed.data.examId,
      examTitle: parsed.data.examTitle,
      eventType: parsed.data.eventType,
      warningCount: parsed.data.warningCount,
      details: parsed.data.details,
      ipAddress,
    });

    return NextResponse.json({
      success: true,
      recorded: result.recorded,
    });
  } catch (err) {
    console.error("Telemetry ingestion error:", err);
    return NextResponse.json({ error: "Không thể ghi nhận tín hiệu an ninh" }, { status: 500 });
  }
}
