import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import {
  isAdminOrStaffRole,
  listVisibleAnnouncements,
} from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getCurrentSession();
    const isStaff = isAdminOrStaffRole(session?.role);
    const announcements = listVisibleAnnouncements(isStaff);

    return NextResponse.json({
      success: true,
      announcements,
      canWrite: isStaff,
      viewerRole: session?.role || "guest",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Lỗi máy chủ nội bộ.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
