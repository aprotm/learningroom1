"use client";

import React, { useEffect, useRef, useState } from "react";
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
} from "lucide-react";
import type { Announcement } from "@/types/notification";

const READ_STORAGE_KEY = "hsa_read_notifications_v1";

const CATEGORY_META: Record<
  Announcement["category"],
  { label: string; badgeClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  system: {
    label: "Hệ thống",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200/80",
    icon: Info,
  },
  exam: {
    label: "Đề thi",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    icon: Sparkles,
  },
  maintenance: {
    label: "Bảo trì",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
    icon: Wrench,
  },
  internal: {
    label: "Nội bộ",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200/80",
    icon: Lock,
  },
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị viên",
  super_admin: "Quản trị tối cao",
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
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [canWrite, setCanWrite] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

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

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative inline-flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 text-slate-700 hover:text-slate-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        aria-label={`Thông báo${unreadCount > 0 ? ` (${unreadCount} chưa đọc)` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-md rounded-2xl bg-white border border-slate-200/90 shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-slate-900">Thông Báo</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold">
                  {unreadCount} mới
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Đọc hết</span>
                </button>
              )}
              {canWrite && (
                <Link
                  href="/admin/notifications"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-colors"
                >
                  <PenSquare className="w-3 h-3" />
                  <span>Viết</span>
                </Link>
              )}
            </div>
          </div>

          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100">
            {isLoading ? (
              <div className="p-6 text-center text-xs font-medium text-slate-500">
                Đang tải thông báo...
              </div>
            ) : announcements.length === 0 ? (
              <div className="p-6 text-center text-xs font-medium text-slate-500">
                Hiện chưa có thông báo mới.
              </div>
            ) : (
              announcements.map((item) => {
                const isUnread = !readIds.includes(item.id);
                const isExpanded = expandedId === item.id;
                const cat = CATEGORY_META[item.category] || CATEGORY_META.system;
                const CatIcon = cat.icon;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      markAsRead(item.id);
                      setExpandedId(isExpanded ? null : item.id);
                    }}
                    className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                      isUnread
                        ? "bg-blue-50/40 hover:bg-blue-50/70"
                        : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold ${cat.badgeClass}`}
                        >
                          <CatIcon className="w-3 h-3" />
                          {cat.label}
                        </span>
                        {item.priority === "urgent" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-bold">
                            <AlertCircle className="w-3 h-3" />
                            Khẩn cấp
                          </span>
                        )}
                        {item.priority === "important" && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                            Quan trọng
                          </span>
                        )}
                        {item.isPinned && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-500">
                            <Pin className="w-3 h-3 text-[#2563EB]" />
                            Ghim
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-slate-400 shrink-0">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 leading-snug">
                          {item.title}
                        </p>
                        <p
                          className={`mt-1 text-xs text-slate-600 leading-relaxed whitespace-pre-line ${
                            isExpanded ? "" : "line-clamp-2"
                          }`}
                        >
                          {item.content}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            {item.authorName} · {ROLE_LABELS[item.authorRole] || "Quản trị"}
                          </span>
                          <span className="font-semibold text-[#2563EB]">
                            {isExpanded ? "Thu gọn" : "Xem chi tiết"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
