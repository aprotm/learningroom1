import { NextRequest, NextResponse } from "next/server";
import { securityAnomalyService } from "@/core/services/securityAnomalyService";
import { getCurrentSession } from "@/lib/auth";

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
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const body = await req.json();
    const { incidentId, resolution, reason } = body;

    const actor = {
      id: session.userId || "admin_user",
      email: session.email,
      role: session.role === "admin" ? "super_admin" : (session.role as any),
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    };

    const res = await securityAnomalyService.resolveIncident({
      incidentId,
      resolution,
      reason,
      actor,
    });

    if (!res.success) {
      return NextResponse.json({ error: res.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, data: res.data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
