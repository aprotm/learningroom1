"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  PenSquare,
  Pin,
  AlertCircle,
  Info,
  Sparkles,
  Wrench,
  Lock,
  X,
} from "lucide-react";
import type { Announcement } from "@/types/notification";

const READ_STORAGE_KEY = "hsa_read_notifications_v1";

const CATEGORY_META: Record<
  Announcement["category"],
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  system: {
    label: "Hệ thống",
    badgeClass: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    icon: Info,
  },
  exam: {
    label: "Đề thi",
    badgeClass: "bg-[#F2EFE9] text-[#141413] border-[#E6E2D8]",
    icon: Sparkles,
  },
  maintenance: {
    label: "Bảo trì",
    badgeClass: "bg-[#FBF2EE] text-[#9A4326] border-[#F0D5C8]",
    icon: Wrench,
  },
  internal: {
    label: "Nội bộ",
    badgeClass: "bg-[#F2EFE9] text-[#57534E] border-[#E6E2D8]",
    icon: Lock,
  },
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị viên",
  super_admin: "Quản trị viên",
  content_editor: "Biên tập viên",
  academic_reviewer: "Kiểm duyệt viên",
  operations_manager: "Vận hành",
};

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60_000) return "Vừa xong";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return new Date(iso).toLocaleDateString("vi-VN");
}

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [canWrite, setCanWrite] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(READ_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setReadIds(parsed);
      }
    } catch {
      // ignore storage errors
    }

    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.announcements)) {
          setAnnouncements(data.announcements);
          setCanWrite(Boolean(data.canWrite));
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setEntered(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setEntered(true));

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const unreadCount = announcements.filter((a) => !readIds.includes(a.id)).length;

  const persistReadIds = (next: string[]) => {
    setReadIds(next);
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next.slice(0, 200)));
    } catch {
      // ignore
    }
  };

  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      persistReadIds([id, ...readIds]);
    }
  };

  const markAllAsRead = () => {
    const allIds = announcements.map((a) => a.id);
    persistReadIds(Array.from(new Set([...allIds, ...readIds])));
  };

  const drawer =
    mounted && isOpen
      ? createPortal(
          <div
            className={`fixed inset-0 z-[9999] flex justify-end transition-opacity duration-200 ${
              entered ? "opacity-100" : "opacity-0"
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="notifications-drawer-title"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-[#141413]/45"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            {/* 460px Editorial Side Panel (composite-only translateX) */}
            <aside
              className={`relative z-10 w-full max-w-[460px] h-full bg-[#FAF9F5] border-l border-[#E6E2D8] shadow-2xl flex flex-col transition-transform duration-200 ease-out motion-reduce:transition-none ${
                entered ? "translate-x-0" : "translate-x-full"
              }`}
            >
              {/* Header */}
              <div className="shrink-0 px-6 py-4 bg-white border-b border-[#E6E2D8] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <h2
                    id="notifications-drawer-title"
                    className="text-lg font-serif font-semibold text-[#141413]"
                  >
                    Thông báo
                  </h2>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FBF2EE] text-[#9A4326] border border-[#F0D5C8] text-xs font-semibold tabular-nums">
                      {unreadCount} mới
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-[#047857] hover:bg-[#ECFDF5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                    >
                      <CheckCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Đọc hết</span>
                    </button>
                  )}
                  {canWrite && (
                    <Link
                      href="/admin/notifications"
                      onClick={() => setIsOpen(false)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                    >
                      <PenSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Viết mới</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                    aria-label="Đóng thông báo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Feed */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {isLoading ? (
                  <div className="p-8 text-center text-sm text-[#57534E]">
                    Đang tải thông báo...
                  </div>
                ) : announcements.length === 0 ? (
                  <div className="p-10 bg-white border border-[#E6E2D8] rounded-2xl text-center space-y-2">
                    <Bell className="w-7 h-7 text-[#78716C] mx-auto" aria-hidden="true" />
                    <p className="text-sm font-medium text-[#141413]">
                      Hiện chưa có thông báo mới.
                    </p>
                  </div>
                ) : (
                  announcements.map((item) => {
                    const isUnread = !readIds.includes(item.id);
                    const cat = CATEGORY_META[item.category] || CATEGORY_META.system;
                    const CatIcon = cat.icon;

                    return (
                      <article
                        key={item.id}
                        onClick={() => markAsRead(item.id)}
                        className={`p-5 rounded-2xl border transition-colors cursor-pointer space-y-3 ${
                          isUnread
                            ? "bg-white border-[#047857]/40 shadow-[0_2px_10px_rgba(20,20,19,0.04)]"
                            : "bg-white border-[#E6E2D8] hover:border-[#C8C2B4]"
                        }`}
                      >
                        {/* Meta row */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-medium ${cat.badgeClass}`}
                            >
                              <CatIcon className="w-3.5 h-3.5" aria-hidden="true" />
                              {cat.label}
                            </span>
                            {item.priority === "urgent" && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF2F2] text-[#B4342E] border border-[#FECACA] text-xs font-medium">
                                <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                Khẩn cấp
                              </span>
                            )}
                            {item.priority === "important" && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FBF2EE] text-[#9A4326] border border-[#F0D5C8] text-xs font-medium">
                                Quan trọng
                              </span>
                            )}
                            {item.isPinned && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#57534E]">
                                <Pin className="w-3.5 h-3.5 text-[#047857]" aria-hidden="true" />
                                Ghim
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#57534E] shrink-0">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>

                        {/* Title */}
                        <div className="flex items-start gap-2.5">
                          {isUnread && (
                            <span
                              className="w-2 h-2 rounded-full bg-[#047857] mt-2 shrink-0"
                              aria-label="Chưa đọc"
                            />
                          )}
                          <h3 className="text-[15px] font-semibold text-[#141413] leading-snug">
                            {item.title}
                          </h3>
                        </div>

                        {/* Body (readable 14px, relaxed leading, preserves paragraphs) */}
                        <div className="text-sm text-[#44403C] leading-relaxed whitespace-pre-line pl-0">
                          {item.content}
                        </div>

                        {/* Footer */}
                        <div className="pt-2.5 border-t border-[#F2EFE9] flex items-center justify-between text-xs text-[#57534E]">
                          <span>
                            {item.authorName} · {ROLE_LABELS[item.authorRole] || "Quản trị viên"}
                          </span>
                          {isUnread && (
                            <span className="text-[#047857] font-medium">Chưa đọc</span>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </aside>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#F2EFE9] hover:bg-[#E6E2D8] border border-[#E6E2D8] text-[#141413] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
        aria-label={`Thông báo${unreadCount > 0 ? ` (${unreadCount} chưa đọc)` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Bell className="w-4 h-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[20px] h-[20px] px-1 rounded-full bg-[#9A4326] text-white text-xs font-bold flex items-center justify-center tabular-nums">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {drawer}
    </div>
  );
}
