import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { securityAnomalyService } from "@/core/services/securityAnomalyService";
import { getCurrentSession } from "@/lib/auth";

const SecurityPostSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("SCAN_ANOMALIES"),
  }),
  z.object({
    action: z.literal("RESOLVE_INCIDENT").optional(),
    incidentId: z.string().min(1),
    resolution: z.enum(["BAN_USER", "WARN_USER", "INVALIDATE_EXAM", "DISMISS"]),
    reason: z.string().min(5, "Ghi chú xử lý bắt buộc tối thiểu 5 ký tự").max(500),
  }),
]);

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || undefined;
    const severity = searchParams.get("severity") || undefined;

    const telemetry = await securityAnomalyService.getTelemetry();
    const incidents = await securityAnomalyService.getIncidents({ status, severity });

    return NextResponse.json({
      success: true,
      telemetry,
      incidents,
    });
  } catch (err) {
    console.error("GET /api/admin/security error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object") {
      return NextResponse.json({ error: "Payload không hợp lệ" }, { status: 400 });
    }

    // Backwards-compatible default for resolve calls without explicit `action`
    const normalizedBody = rawBody.action
      ? rawBody
      : { action: "RESOLVE_INCIDENT", ...rawBody };

    const parsed = SecurityPostSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu đầu vào không hợp lệ" },
        { status: 400 }
      );
    }

    if (parsed.data.action === "SCAN_ANOMALIES") {
      const scanResult = await securityAnomalyService.scanRealAttemptsAndLogs();
      const telemetry = await securityAnomalyService.getTelemetry();
      const incidents = await securityAnomalyService.getIncidents();
      return NextResponse.json({
        success: true,
        scanResult,
        telemetry,
        incidents,
      });
    }

    const actor = {
      id: session.userId || "admin_user",
      email: session.email,
      role: session.role === "admin" ? ("super_admin" as const) : (session.role as any),
      ipAddress: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1",
    };

    const res = await securityAnomalyService.resolveIncident({
      incidentId: parsed.data.incidentId,
      resolution: parsed.data.resolution,
      reason: parsed.data.reason,
      actor,
    });

    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: res.data });
  } catch (err) {
    console.error("POST /api/admin/security error:", err);
    return NextResponse.json({ error: "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
