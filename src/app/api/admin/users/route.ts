import { NextRequest, NextResponse } from "next/server";
import { userManagementService } from "@/core/services/userManagementService";
import { getCurrentSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Truy cập bị từ chối" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || undefined;
    const role = searchParams.get("role") || undefined;
    const status = searchParams.get("status") || undefined;
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : 50;

    const data = await userManagementService.listUsers({
      search,
      role,
      status,
      limit,
    });

    return NextResponse.json({ success: true, ...data });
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
    const { action, targetUserId, reason, newRole } = body;

    const actor = {
      id: session.userId || "admin_user",
      email: session.email,
      role: session.role === "admin" ? "super_admin" : (session.role as any),
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    };

    if (action === "BAN_USER") {
      const res = await userManagementService.banUser({
        targetUserId,
        reason,
        actor,
      });
      if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ success: true, data: res.data });
    }

    if (action === "UNBAN_USER") {
      const res = await userManagementService.unbanUser({
        targetUserId,
        actor,
        reason,
      });
      if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ success: true, data: res.data });
    }

    if (action === "CHANGE_ROLE") {
      const res = await userManagementService.changeUserRole({
        targetUserId,
        newRole,
        actor,
        reason,
      });
      if (!res.success) return NextResponse.json({ error: res.error }, { status: 400 });
      return NextResponse.json({ success: true, data: res.data });
    }

    return NextResponse.json({ error: "Hành động không hợp lệ" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Lỗi máy chủ nội bộ" }, { status: 500 });
  }
}
