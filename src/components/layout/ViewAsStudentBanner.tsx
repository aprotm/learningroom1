"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, LogOut, RefreshCw, LayoutDashboard } from "lucide-react";
import { ViewAsStudentModal } from "@/components/admin/ViewAsStudentModal";

export const VIEW_AS_STORAGE_KEY = "hsa_view_as_student";
export const VIEW_AS_COOKIE_NAME = "hsa_view_as_student_id";

export interface ViewAsStudentState {
  active: boolean;
  studentId: string;
  studentName: string;
  studentEmail: string;
  activatedAt: string;
}

function setViewAsCookie(studentId: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${VIEW_AS_COOKIE_NAME}=${encodeURIComponent(studentId)}; path=/; max-age=86400; SameSite=Lax`;
}

function clearViewAsCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${VIEW_AS_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export function isViewAsStudentActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(VIEW_AS_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && parsed.active);
  } catch {
    return false;
  }
}

export function getViewAsStudentData(): ViewAsStudentState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(VIEW_AS_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setViewAsStudent(student: { id: string; name: string; email: string }) {
  if (typeof window === "undefined") return;
  const state: ViewAsStudentState = {
    active: true,
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    activatedAt: new Date().toISOString(),
  };
  localStorage.setItem(VIEW_AS_STORAGE_KEY, JSON.stringify(state));
  setViewAsCookie(student.id);
  window.dispatchEvent(new Event("hsa_view_as_changed"));
}

export const DEFAULT_DEMO_STUDENT = {
  id: "usr-student-001",
  name: "Nguyễn Việt Anh",
  email: "vietanh.nguyen@gmail.com",
};

export function quickSwitchToDefaultStudent() {
  setViewAsStudent(DEFAULT_DEMO_STUDENT);
}

export function clearViewAsStudent() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(VIEW_AS_STORAGE_KEY);
  clearViewAsCookie();
  window.dispatchEvent(new Event("hsa_view_as_changed"));
}

export function ViewAsStudentBanner() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewAsStudentState | null>(null);
  const [isSwitchModalOpen, setIsSwitchModalOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const data = getViewAsStudentData();
      setViewState(data);
      if (data?.active && data.studentId) {
        setViewAsCookie(data.studentId);
      }
    };
    update();
    window.addEventListener("hsa_view_as_changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("hsa_view_as_changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  if (!viewState || !viewState.active) {
    return null;
  }

  const handleExit = () => {
    clearViewAsStudent();
    router.push("/admin/users");
    router.refresh();
  };

  return (
    <>
      <div className="bg-[#141413] text-[#FAF9F5] px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 relative z-50 border-b border-[#292524]">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#9A4326] text-[#FAF9F5] font-semibold uppercase tracking-wide shrink-0">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            Chỉ đọc
          </span>
          <span className="truncate">
            Đang quan sát dữ liệu học sinh:{" "}
            <strong className="font-semibold text-white">{viewState.studentName}</strong>{" "}
            <span className="text-[#A8A29E]">({viewState.studentEmail})</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-md bg-[#292524] hover:bg-[#3F3A36] text-[#FAF9F5] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bảng điểm</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsSwitchModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-md bg-[#292524] hover:bg-[#3F3A36] text-[#FAF9F5] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Đổi học sinh</span>
          </button>

          <button
            type="button"
            onClick={handleExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded-md bg-[#047857] hover:bg-[#065F46] text-white font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF9F5]"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thoát về Quản trị</span>
          </button>
        </div>
      </div>

      <ViewAsStudentModal
        isOpen={isSwitchModalOpen}
        onClose={() => setIsSwitchModalOpen(false)}
      />
    </>
  );
}
