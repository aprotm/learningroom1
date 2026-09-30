import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { SystemStateService } from "@/core/services/systemStateService";

const systemStateService = new SystemStateService();

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const state = systemStateService.getState();
    return NextResponse.json({ success: true, state });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { action, enabled, reason } = body;

    const actor = {
      id: session.userId || "usr-admin-master",
      email: session.email || "admin@hsa.edu.vn",
      role: "super_admin",
      ipAddress: req.headers.get("x-forwarded-for") || "local",
    };

    const currentState = systemStateService.getState();
    let updatedState;
    let message = "";

    if (action === "TOGGLE_MAINTENANCE") {
      const targetEnabled = typeof enabled === "boolean" ? enabled : !currentState.maintenanceMode;
      const defaultReason = targetEnabled 
        ? "Kích hoạt chế độ bảo trì toàn hệ thống khẩn cấp" 
        : "Tắt chế độ bảo trì, khôi phục quyền truy cập cho học sinh";
      
      updatedState = await systemStateService.setMaintenanceMode(
        targetEnabled,
        reason?.trim() || defaultReason,
        actor
      );

      message = targetEnabled 
        ? "Đã BẬT chế độ bảo trì hệ thống" 
        : "Đã TẮT chế độ bảo trì, hệ thống hoạt động bình thường";
    } else if (action === "TOGGLE_PAUSE_SUBMISSIONS" || action === "PAUSE_SUBMISSIONS") {
      const targetEnabled = typeof enabled === "boolean" ? enabled : !currentState.pauseSubmissions;
      const defaultReason = targetEnabled 
        ? "Khóa tạm dừng endpoint nộp bài thi để phòng ngừa lỗi/gian lận" 
        : "Mở lại endpoint nộp bài thi cho thí sinh";

      updatedState = await systemStateService.setPauseSubmissions(
        targetEnabled,
        reason?.trim() || defaultReason,
        actor
      );

      message = targetEnabled 
        ? "Đã KHÓA tạm dừng nộp bài thi" 
        : "Đã MỞ LẠI cho phép nộp bài thi bình thường";
    } else if (action === "REVOKE_ALL_SESSIONS") {
      updatedState = await systemStateService.revokeAllSessions(
        reason?.trim() || "Admin thu hồi tất cả phiên đăng nhập hệ thống",
        actor
      );
      message = "Đã thu hồi thành công tất cả phiên đăng nhập";
    } else {
      return NextResponse.json({ error: "Thao tác không hợp lệ" }, { status: 400 });
    }

    return NextResponse.json({ 
      success: true, 
      state: updatedState, 
      message 
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}
