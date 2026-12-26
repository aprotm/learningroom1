import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncementById,
  isAdminOrStaffRole,
  isPrimaryAdminRole,
  listAllAnnouncements,
  updateAnnouncement,
} from "@/lib/notifications";

export const dynamic = "force-dynamic";

const CreateSchema = z.object({
  title: z.string().trim().min(3, "Tiêu đề tối thiểu 3 ký tự").max(150, "Tiêu đề tối đa 150 ký tự"),
  content: z.string().trim().min(5, "Nội dung tối thiểu 5 ký tự").max(3000, "Nội dung tối đa 3000 ký tự"),
  category: z.enum(["system", "exam", "maintenance", "internal"]).default("system"),
  priority: z.enum(["normal", "important", "urgent"]).default("normal"),
  audience: z.enum(["all", "students", "staff"]).default("all"),
  isPinned: z.boolean().optional().default(false),
});

const PatchSchema = z.object({
  id: z.string().trim().min(1, "Thiếu mã thông báo"),
  title: z.string().trim().min(3).max(150).optional(),
  content: z.string().trim().min(5).max(3000).optional(),
  category: z.enum(["system", "exam", "maintenance", "internal"]).optional(),
  priority: z.enum(["normal", "important", "urgent"]).optional(),
  audience: z.enum(["all", "students", "staff"]).optional(),
  isPinned: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || !isAdminOrStaffRole(session.role)) {
      return NextResponse.json(
        { error: "Quyền truy cập bị từ chối. Yêu cầu tài khoản Quản trị viên hoặc Cấp dưới." },
        { status: 403 }
      );
    }

    const announcements = listAllAnnouncements();
    const stats = {
      total: announcements.length,
      active: announcements.filter((a) => a.isActive).length,
      pinned: announcements.filter((a) => a.isPinned && a.isActive).length,
      staffOnly: announcements.filter((a) => a.audience === "staff").length,
    };

    return NextResponse.json({
      success: true,
      announcements,
      stats,
      currentUser: {
        userId: session.userId,
        fullName: session.fullName,
        role: session.role,
        isPrimaryAdmin: isPrimaryAdminRole(session.role),
      },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Lỗi máy chủ nội bộ.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || !isAdminOrStaffRole(session.role)) {
      return NextResponse.json(
        { error: "Quyền truy cập bị từ chối. Yêu cầu tài khoản Quản trị viên hoặc Cấp dưới." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu thông báo không hợp lệ." },
        { status: 400 }
      );
    }

    const created = createAnnouncement({
      ...parsed.data,
      authorId: session.userId || "staff_user",
      authorName: session.fullName || session.username || "Quản trị viên",
      authorRole: session.role,
    });

    await db.audit.log({
      userId: session.userId,
      username: session.username,
      action: "ANNOUNCEMENT_CREATED",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      details: `Tạo thông báo [${created.id}] (${created.audience}): ${created.title}`,
      status: "SUCCESS",
    });

    return NextResponse.json({ success: true, announcement: created }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Lỗi máy chủ nội bộ.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || !isAdminOrStaffRole(session.role)) {
      return NextResponse.json({ error: "Quyền truy cập bị từ chối." }, { status: 403 });
    }

    const body = await req.json();
    const parsed = PatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu cập nhật không hợp lệ." },
        { status: 400 }
      );
    }

    const existing = getAnnouncementById(parsed.data.id);
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy thông báo." }, { status: 404 });
    }

    const canModify =
      isPrimaryAdminRole(session.role) || existing.authorId === session.userId;
    if (!canModify) {
      return NextResponse.json(
        { error: "Bạn chỉ có thể chỉnh sửa thông báo do chính mình tạo hoặc cần quyền Admin." },
        { status: 403 }
      );
    }

    const { id, ...patch } = parsed.data;
    const updated = updateAnnouncement(id, patch);

    await db.audit.log({
      userId: session.userId,
      username: session.username,
      action: "ANNOUNCEMENT_UPDATED",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      details: `Cập nhật thông báo [${id}]`,
      status: "SUCCESS",
    });

    return NextResponse.json({ success: true, announcement: updated });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Lỗi máy chủ nội bộ.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session || !isAdminOrStaffRole(session.role)) {
      return NextResponse.json({ error: "Quyền truy cập bị từ chối." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id") || "";
    if (!id) {
      try {
        const body = await req.json();
        id = typeof body?.id === "string" ? body.id : "";
      } catch {
        // ignore empty body
      }
    }

    if (!id.trim()) {
      return NextResponse.json({ error: "Thiếu mã thông báo cần xóa." }, { status: 400 });
    }

    const existing = getAnnouncementById(id.trim());
    if (!existing) {
      return NextResponse.json({ error: "Không tìm thấy thông báo." }, { status: 404 });
    }

    const canDelete =
      isPrimaryAdminRole(session.role) || existing.authorId === session.userId;
    if (!canDelete) {
      return NextResponse.json(
        { error: "Bạn chỉ có thể xóa thông báo do chính mình tạo hoặc cần quyền Admin." },
        { status: 403 }
      );
    }

    deleteAnnouncement(id.trim());

    await db.audit.log({
      userId: session.userId,
      username: session.username,
      action: "ANNOUNCEMENT_DELETED",
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
      details: `Xóa thông báo [${id.trim()}]: ${existing.title}`,
      status: "SUCCESS",
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Lỗi máy chủ nội bộ.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
