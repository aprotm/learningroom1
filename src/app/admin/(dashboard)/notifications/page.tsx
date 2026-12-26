"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Pin,
  PinOff,
  Trash2,
  Eye,
  EyeOff,
  Send,
  Edit3,
  X,
  Lock,
  Users,
  Globe,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import type {
  Announcement,
  AnnouncementAudience,
  AnnouncementCategory,
  AnnouncementPriority,
} from "@/types/notification";

interface Stats {
  total: number;
  active: number;
  pinned: number;
  staffOnly: number;
}

interface CurrentUserInfo {
  userId: string;
  fullName: string;
  role: string;
  isPrimaryAdmin: boolean;
}

const AUDIENCE_LABELS: Record<AnnouncementAudience, string> = {
  all: "Toàn bộ Web (Học sinh & Nội bộ)",
  students: "Chỉ Học sinh",
  staff: "Nội bộ Admin & Cấp dưới",
};

const CATEGORY_LABELS: Record<AnnouncementCategory, string> = {
  system: "Hệ thống",
  exam: "Đề thi & Lịch",
  maintenance: "Bảo trì",
  internal: "Nội bộ",
};

const PRIORITY_LABELS: Record<AnnouncementPriority, string> = {
  normal: "Bình thường",
  important: "Quan trọng",
  urgent: "Khẩn cấp",
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị viên",
  super_admin: "Quản trị tối cao",
  content_editor: "Biên tập viên",
  academic_reviewer: "Kiểm duyệt viên",
  operations_manager: "Vận hành",
};

export default function AdminNotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, pinned: 0, staffOnly: 0 });
  const [currentUser, setCurrentUser] = useState<CurrentUserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterAudience, setFilterAudience] = useState<"all_filter" | AnnouncementAudience>("all_filter");

  // Composer state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<AnnouncementCategory>("system");
  const [priority, setPriority] = useState<AnnouncementPriority>("normal");
  const [audience, setAudience] = useState<AnnouncementAudience>("all");
  const [isPinned, setIsPinned] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      const data = await res.json();
      if (data?.success) {
        setAnnouncements(data.announcements || []);
        setStats(data.stats || { total: 0, active: 0, pinned: 0, staffOnly: 0 });
        setCurrentUser(data.currentUser || null);
      } else {
        setFeedback({ type: "error", text: data?.error || "Không thể tải danh sách thông báo." });
      }
    } catch {
      setFeedback({ type: "error", text: "Lỗi kết nối máy chủ." });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
    setCategory("system");
    setPriority("normal");
    setAudience("all");
    setIsPinned(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = editingId
        ? { id: editingId, title, content, category, priority, audience, isPinned }
        : { title, content, category, priority, audience, isPinned };

      const res = await fetch("/api/admin/notifications", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data?.success) {
        setFeedback({ type: "error", text: data?.error || "Thao tác thất bại." });
        return;
      }

      setFeedback({
        type: "success",
        text: editingId ? "Đã cập nhật thông báo." : "Đã đăng thông báo mới.",
      });
      resetForm();
      await fetchData();
    } catch {
      setFeedback({ type: "error", text: "Lỗi mạng khi gửi thông báo." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickPatch = async (id: string, patch: Partial<Announcement>) => {
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setFeedback({ type: "error", text: data?.error || "Không thể cập nhật." });
        return;
      }
      await fetchData();
    } catch {
      setFeedback({ type: "error", text: "Lỗi kết nối khi cập nhật." });
    }
  };

  const handleDelete = async (id: string) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/notifications?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setFeedback({ type: "error", text: data?.error || "Không thể xóa thông báo." });
        return;
      }
      if (editingId === id) resetForm();
      setFeedback({ type: "success", text: "Đã xóa thông báo." });
      await fetchData();
    } catch {
      setFeedback({ type: "error", text: "Lỗi kết nối khi xóa." });
    }
  };

  const startEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setCategory(item.category);
    setPriority(item.priority);
    setAudience(item.audience);
    setIsPinned(item.isPinned);
    setFeedback(null);
  };

  const filteredList = useMemo(() => {
    if (filterAudience === "all_filter") return announcements;
    return announcements.filter((a) => a.audience === filterAudience);
  }, [announcements, filterAudience]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#2563EB]" />
            <span>Quản Lý & Soạn Thông Báo</span>
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Đăng thông báo toàn hệ thống cho học sinh hoặc thông báo nội bộ giữa Admin và cấp dưới.
          </p>
        </div>
        {currentUser && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-2xs self-start">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{currentUser.fullName}</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-bold">
              {ROLE_LABELS[currentUser.role] || currentUser.role}
            </span>
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng thông báo</p>
          <p className="mt-1 text-2xl font-black text-slate-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Đang hiển thị</p>
          <p className="mt-1 text-2xl font-black text-emerald-600">{stats.active}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Đang ghim</p>
          <p className="mt-1 text-2xl font-black text-[#2563EB]">{stats.pinned}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nội bộ nhân sự</p>
          <p className="mt-1 text-2xl font-black text-purple-600">{stats.staffOnly}</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Main Grid: Composer + List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Composer Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-slate-900">
              {editingId ? "Chỉnh sửa thông báo" : "Viết thông báo mới"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Hủy sửa
              </button>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Tiêu đề thông báo
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Lịch bảo trì hoặc cập nhật đề thi mới..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nội dung chi tiết
            </label>
            <textarea
              required
              minLength={5}
              maxLength={3000}
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung thông báo rõ ràng, mạch lạc..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Phân loại</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AnnouncementCategory)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Mức độ ưu tiên</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as AnnouncementPriority)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
              >
                {Object.entries(PRIORITY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Đối tượng nhận</label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as AnnouncementAudience)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              {Object.entries(AUDIENCE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span className="text-xs font-semibold text-slate-700">
              Ghim thông báo lên đầu danh sách
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>
              {isSubmitting
                ? "Đang lưu..."
                : editingId
                ? "Lưu thay đổi"
                : "Đăng thông báo"}
            </span>
          </button>
        </form>

        {/* Announcements List */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-base font-extrabold text-slate-900">Danh sách thông báo</h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: "all_filter", label: "Tất cả" },
                  { id: "all", label: "Toàn web" },
                  { id: "students", label: "Học sinh" },
                  { id: "staff", label: "Nội bộ" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterAudience(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    filterAudience === tab.id
                      ? "bg-[#2563EB] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="py-12 text-center text-sm text-slate-500">Đang tải dữ liệu...</div>
          ) : filteredList.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Chưa có thông báo nào trong mục này.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredList.map((item) => {
                const canModify =
                  Boolean(currentUser?.isPrimaryAdmin) ||
                  item.authorId === currentUser?.userId;

                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      item.isActive
                        ? "border-slate-200 bg-white"
                        : "border-slate-200/70 bg-slate-50/70 opacity-75"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold">
                            {CATEGORY_LABELS[item.category]}
                          </span>
                          {item.audience === "staff" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-bold">
                              <Lock className="w-3 h-3" />
                              Nội bộ Admin & Cấp dưới
                            </span>
                          ) : item.audience === "students" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
                              <Users className="w-3 h-3" />
                              Chỉ Học sinh
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                              <Globe className="w-3 h-3" />
                              Toàn bộ Web
                            </span>
                          )}
                          {item.priority === "urgent" && (
                            <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-[11px] font-bold">
                              Khẩn cấp
                            </span>
                          )}
                          {item.priority === "important" && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">
                              Quan trọng
                            </span>
                          )}
                          {item.isPinned && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] text-[11px] font-bold">
                              <Pin className="w-3 h-3" />
                              Đã ghim
                            </span>
                          )}
                          {!item.isActive && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-600 text-[11px] font-bold">
                              Đang ẩn
                            </span>
                          )}
                        </div>

                        <h3 className="text-sm font-extrabold text-slate-900">{item.title}</h3>
                        <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                          {item.content}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Đăng bởi <strong className="text-slate-600">{item.authorName}</strong> (
                          {ROLE_LABELS[item.authorRole] || item.authorRole}) ·{" "}
                          {new Date(item.createdAt).toLocaleString("vi-VN")}
                        </p>
                      </div>

                      {canModify && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleQuickPatch(item.id, { isPinned: !item.isPinned })}
                            className="p-2 rounded-lg text-slate-500 hover:text-[#2563EB] hover:bg-blue-50 transition-colors cursor-pointer"
                            title={item.isPinned ? "Bỏ ghim" : "Ghim lên đầu"}
                          >
                            {item.isPinned ? (
                              <PinOff className="w-4 h-4" />
                            ) : (
                              <Pin className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickPatch(item.id, { isActive: !item.isActive })}
                            className="p-2 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer"
                            title={item.isActive ? "Ẩn thông báo" : "Hiển thị lại"}
                          >
                            {item.isActive ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors cursor-pointer"
                            title="Chỉnh sửa"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Xóa thông báo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
