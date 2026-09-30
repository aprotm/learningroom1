import { NextRequest, NextResponse } from "next/server";
import { aiOperationsService } from "@/core/services/aiOperationsService";
import { getCurrentSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const telemetry = await aiOperationsService.getTelemetry();
    const workers = await aiOperationsService.getWorkers();
    const jobs = await aiOperationsService.getJobs();

    return NextResponse.json({
      success: true,
      telemetry,
      workers,
      jobs,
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
    const { action, jobId, reason } = body;

    const actor = {
      id: session.userId || "admin_user",
      email: session.email,
      role: session.role === "admin" ? "super_admin" : (session.role as any),
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    };

    if (action === "PAUSE_QUEUE") {
      const res = await aiOperationsService.pauseQueue(actor, reason || "Admin paused queue");
      return NextResponse.json(res);
    }

    if (action === "RESUME_QUEUE") {
      const res = await aiOperationsService.resumeQueue(actor, reason || "Admin resumed queue");
      return NextResponse.json(res);
    }

    if (action === "RETRY_JOB") {
      if (!jobId) return NextResponse.json({ error: "Thiếu jobId" }, { status: 400 });
      const res = await aiOperationsService.retryJob(jobId, actor, reason || "Admin retry job");
      return NextResponse.json(res);
    }

    if (action === "CANCEL_JOB") {
      if (!jobId) return NextResponse.json({ error: "Thiếu jobId" }, { status: 400 });
      const res = await aiOperationsService.cancelJob(jobId, actor, reason || "Admin canceled job");
      return NextResponse.json(res);
    }

    return NextResponse.json({ error: "Hành động không hợp lệ" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
