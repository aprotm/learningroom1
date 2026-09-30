"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, LogOut, Shield } from "lucide-react";

export interface ViewAsStudentState {
  active: boolean;
  studentId: string;
  studentName: string;
  studentEmail: string;
  activatedAt: string;
}

export function isViewAsStudentActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem("hsa_view_as_student");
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
    const raw = localStorage.getItem("hsa_view_as_student");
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
  localStorage.setItem("hsa_view_as_student", JSON.stringify(state));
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
  localStorage.removeItem("hsa_view_as_student");
  window.dispatchEvent(new Event("hsa_view_as_changed"));
}

export function ViewAsStudentBanner() {
  const router = useRouter();
  const [viewState, setViewState] = useState<ViewAsStudentState | null>(null);

  useEffect(() => {
    const update = () => {
      setViewState(getViewAsStudentData());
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
  };

  return (
    <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-md sticky top-0 z-50 select-none border-b border-amber-600">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0 animate-bounce" />
        <span>
          Đang xem dưới quyền học sinh: <span className="underline decoration-slate-900">{viewState.studentName}</span> ({viewState.studentEmail}) — <span className="uppercase text-[11px] font-black px-1.5 py-0.5 bg-black text-amber-400 rounded">Chế độ CHỈ ĐỌC (Read-Only)</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-[11px] font-medium hidden md:inline opacity-90">
          Mọi thao tác nộp bài hoặc ghi dữ liệu đều bị khóa để bảo toàn kết quả thi của học sinh.
        </span>
        <button
          onClick={handleExit}
          className="flex items-center gap-1.5 px-3 py-1 bg-slate-950 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Thoát về Cổng Quản Trị
        </button>
      </div>
    </div>
  );
}
