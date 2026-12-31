import fs from "fs";
import path from "path";
import {
  Announcement,
  CreateAnnouncementInput,
  UpdateAnnouncementInput,
} from "@/types/notification";

const DB_DIR = path.join(process.cwd(), "src", "data", "db");
const NOTIFICATIONS_FILE = path.join(DB_DIR, "notifications.json");

export const STAFF_ROLES = new Set([
  "admin",
  "super_admin",
  "content_editor",
  "academic_reviewer",
  "operations_manager",
]);

export function isAdminOrStaffRole(role?: string | null): boolean {
  if (!role) return false;
  return STAFF_ROLES.has(role);
}

export function isPrimaryAdminRole(role?: string | null): boolean {
  return role === "admin" || role === "super_admin";
}

const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: "ann-seed-2026-12-31",
    title: "Cập nhật mục tiêu điểm, lịch luyện tập và đề thi mới trên HSARoom",
    content:
      "HSARoom vừa cập nhật 4 điểm mới để bạn ôn tập gọn hơn:\n\n1. Theo dõi mục tiêu điểm và lịch luyện 12 tuần: Tại trang Tổng quan (/dashboard), bạn xem trực tiếp khoảng cách giữa điểm cao nhất, điểm trung bình và mốc điểm mục tiêu (90/100/110/120). Lịch 12 tuần ghi nhận số lượt làm bài theo từng ngày.\n2. Chuyên đề dễ theo dõi hơn: Mục lục bài học tự bám theo vị trí bạn đang cuộn và hiển thị tiến độ đọc ngay bên cạnh.\n3. Đề luyện tự sinh cân bằng hơn: Đề mới phân bổ đều các chủ đề, giữ nguyên ngữ liệu đọc hiểu của từng chùm câu hỏi và hạn chế lặp lại câu bạn vừa làm.\n4. Phòng thi và bài tập đúng trọng tâm: Giao diện phòng thi tối giản, rõ chữ và rõ đồ thị. Phần luyện tập trọng tâm đã mở rộng cho Toán, Ngữ văn, Tiếng Anh và Khoa học.\n\nBạn tải lại trang để dùng ngay các thay đổi trên. Nếu gặp lỗi đề hoặc công thức hiển thị sai, hãy bấm nút báo lỗi ngay trong câu hỏi.",
    category: "system",
    priority: "important",
    audience: "students",
    authorId: "usr-admin-master",
    authorName: "Quản Trị Viên Hệ Thống",
    authorRole: "admin",
    isPinned: true,
    isActive: true,
    createdAt: "2026-12-31T04:55:00.000Z",
    updatedAt: "2026-12-31T04:55:00.000Z",
  },
  {
    id: "ann-seed-001",
    title: "Cập nhật Sổ tay công thức HSA & Ngân hàng đề thi mới",
    content:
      "Hệ thống đã bổ sung Sổ tay công thức phản xạ nhanh 30 giây (60 công thức Toán trọng tâm kèm mẹo Casio fx-580VN X) và nâng cấp giao diện phòng thi chuẩn CBT ĐHQGHN.",
    category: "exam",
    priority: "important",
    audience: "all",
    authorId: "usr-admin-master",
    authorName: "Quản Trị Viên Hệ Thống",
    authorRole: "admin",
    isPinned: true,
    isActive: true,
    createdAt: "2026-12-01T08:00:00.000Z",
    updatedAt: "2026-12-01T08:00:00.000Z",
  },
  {
    id: "ann-seed-002",
    title: "Lưu ý quy chuẩn kiểm duyệt đề thi cho đội ngũ biên tập",
    content:
      "Đề nghị các biên tập viên và kiểm duyệt viên tuân thủ quy chuẩn KaTeX (dùng \\dfrac trong khối hiển thị) và kiểm tra kỹ các câu hỏi chùm Đọc hiểu trước khi duyệt xuất bản.",
    category: "internal",
    priority: "normal",
    audience: "staff",
    authorId: "usr-admin-master",
    authorName: "Quản Trị Viên Hệ Thống",
    authorRole: "admin",
    isPinned: false,
    isActive: true,
    createdAt: "2026-12-02T09:30:00.000Z",
    updatedAt: "2026-12-02T09:30:00.000Z",
  },
];

function ensureFile(): Announcement[] {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(NOTIFICATIONS_FILE)) {
      fs.writeFileSync(
        NOTIFICATIONS_FILE,
        JSON.stringify(SEED_ANNOUNCEMENTS, null, 2),
        "utf-8"
      );
      return [...SEED_ANNOUNCEMENTS];
    }
    const raw = fs.readFileSync(NOTIFICATIONS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as Announcement[];
    }
    return [...SEED_ANNOUNCEMENTS];
  } catch {
    return [...SEED_ANNOUNCEMENTS];
  }
}

function writeAll(items: Announcement[]): void {
  if (process.env.VERCEL) return;
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(
    NOTIFICATIONS_FILE,
    JSON.stringify(items, null, 2),
    "utf-8"
  );
}

function sortAnnouncements(items: Announcement[]): Announcement[] {
  return [...items].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function listAllAnnouncements(): Announcement[] {
  return sortAnnouncements(ensureFile());
}

export function listVisibleAnnouncements(isStaff: boolean): Announcement[] {
  const all = ensureFile().filter((item) => item.isActive);
  const filtered = isStaff
    ? all
    : all.filter((item) => item.audience === "all" || item.audience === "students");
  return sortAnnouncements(filtered);
}

export function createAnnouncement(input: CreateAnnouncementInput): Announcement {
  const items = ensureFile();
  const now = new Date().toISOString();
  const created: Announcement = {
    id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    content: input.content.trim(),
    category: input.category,
    priority: input.priority,
    audience: input.audience,
    authorId: input.authorId,
    authorName: input.authorName,
    authorRole: input.authorRole,
    isPinned: Boolean(input.isPinned),
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  items.unshift(created);
  writeAll(items);
  return created;
}

export function getAnnouncementById(id: string): Announcement | null {
  const items = ensureFile();
  return items.find((item) => item.id === id) || null;
}

export function updateAnnouncement(
  id: string,
  patch: UpdateAnnouncementInput
): Announcement | null {
  const items = ensureFile();
  const idx = items.findIndex((item) => item.id === id);
  if (idx === -1) return null;

  const current = items[idx];
  const updated: Announcement = {
    ...current,
    ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
    ...(patch.content !== undefined ? { content: patch.content.trim() } : {}),
    ...(patch.category !== undefined ? { category: patch.category } : {}),
    ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
    ...(patch.audience !== undefined ? { audience: patch.audience } : {}),
    ...(patch.isPinned !== undefined ? { isPinned: patch.isPinned } : {}),
    ...(patch.isActive !== undefined ? { isActive: patch.isActive } : {}),
    updatedAt: new Date().toISOString(),
  };

  items[idx] = updated;
  writeAll(items);
  return updated;
}

export function deleteAnnouncement(id: string): boolean {
  const items = ensureFile();
  const next = items.filter((item) => item.id !== id);
  if (next.length === items.length) return false;
  writeAll(next);
  return true;
}
