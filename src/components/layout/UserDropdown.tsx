"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserSession } from "@/types/user";
import { logout } from "@/actions/auth";
import { 
  LayoutDashboard, 
  Settings, 
  ShieldCheck, 
  LogOut, 
  ChevronDown,
  Eye,
  AlertTriangle,
  Camera,
  Bell
} from "lucide-react";
import { 
  getViewAsStudentData, 
  clearViewAsStudent,
  ViewAsStudentState 
} from "@/components/layout/ViewAsStudentBanner";
import { ViewAsStudentModal } from "@/components/admin/ViewAsStudentModal";
import { AvatarSelectorModal } from "@/components/user/AvatarSelectorModal";

interface UserDropdownProps {
  session: UserSession;
}

export function UserDropdown({ session }: UserDropdownProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [viewState, setViewState] = useState<ViewAsStudentState | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function update() {
      setViewState(getViewAsStudentData());
    }
    update();
    window.addEventListener("hsa_view_as_changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("hsa_view_as_changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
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

  const isAdmin = session.role === "admin" || session.role === "super_admin";
  const isStaff =
    isAdmin ||
    session.role === "content_editor" ||
    session.role === "academic_reviewer" ||
    session.role === "operations_manager";

  return (
    <>
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-[#F2EFE9] hover:bg-[#E6E2D8]/80 border border-[#E6E2D8] transition-colors cursor-pointer group"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white transition-colors overflow-hidden ${
            isAdmin 
              ? "bg-[#C96442]" 
              : "bg-[#047857]"
          }`}>
            {session.avatarUrl ? (
              <img src={session.avatarUrl} alt={session.fullName} className="w-full h-full object-cover" />
            ) : (
              session.fullName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold text-[#141413] leading-tight truncate max-w-[120px]">
              {session.fullName}
            </div>
            <div className={`text-[11px] font-semibold tracking-wide flex items-center gap-1 ${
              isAdmin ? "text-[#C96442]" : "text-[#047857]"
            }`}>
              <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
              {isAdmin ? "Quản trị viên" : "Học sinh"}
            </div>
          </div>
          <ChevronDown className={`w-3.5 h-3.5 text-[#57534E] transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`} />
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200/80 shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
            {/* User Info Header with Avatar Change Button */}
            <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    setIsAvatarModalOpen(true);
                  }}
                  aria-label="Đổi ảnh đại diện"
                  className="relative w-11 h-11 rounded-xl bg-gradient-to-tr from-[#2563EB] to-[#1D4ED8] flex items-center justify-center font-black text-sm text-white shadow-xs shrink-0 overflow-hidden cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                  title="Bấm để đổi ảnh đại diện"
                >
                  {session.avatarUrl ? (
                    <img src={session.avatarUrl} alt={session.fullName} className="w-full h-full object-cover" />
                  ) : (
                    session.fullName.charAt(0).toUpperCase()
                  )}
                  <span className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="w-4 h-4 text-white" />
                  </span>
                </button>
                <div className="truncate">
                  <p className="text-xs font-bold text-slate-900 truncate">{session.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{session.email}</p>
                  <div className="mt-1">
                    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                      isAdmin 
                        ? "bg-purple-50 text-purple-700 border border-purple-200/60" 
                        : "bg-blue-50 text-blue-700 border border-blue-200/60"
                    }`}>
                      {isAdmin ? "Quản trị viên" : "Học sinh"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Active View-As Banner if simulated */}
            {viewState?.active && (
              <div className="m-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
                <div className="flex items-center gap-1.5 text-xs font-black">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Đang xem dưới quyền học sinh:</span>
                </div>
                <div className="text-[11px] font-bold text-amber-950 truncate mt-0.5">
                  {viewState.studentName}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearViewAsStudent();
                    setIsOpen(false);
                    router.push("/admin/users");
                  }}
                  className="mt-2 w-full px-2.5 py-1 text-[11px] font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer text-center block"
                >
                  Thoát về Cổng Quản Trị
                </button>
              </div>
            )}

            {/* Menu Links */}
            <div className="py-1">
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors"
              >
                <LayoutDashboard className="w-4 h-4 text-slate-400" />
                <span>Bảng tiến độ học tập</span>
              </Link>

              {isStaff && !isAdmin && (
                <Link
                  href="/admin/notifications"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
                >
                  <Bell className="w-4 h-4 text-blue-600" />
                  <span>Viết & Quản lý Thông báo</span>
                </Link>
              )}

              {isAdmin && (
                <>
                  <Link
                    href="/admin/notifications"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 transition-colors"
                  >
                    <Bell className="w-4 h-4 text-blue-600" />
                    <span>Viết & Quản lý Thông báo</span>
                  </Link>
                  <Link
                    href="/admin/exams"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-purple-700 hover:bg-purple-50 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    <span>Cổng Quản Trị (Admin Hub)</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      setIsModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between px-4 py-2 text-xs font-bold text-blue-700 hover:bg-blue-50 transition-colors text-left cursor-pointer group"
                  >
                    <span className="flex items-center gap-2.5">
                      <Eye className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform" />
                      <span>Góc nhìn học sinh</span>
                    </span>
                    <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                      Read-Only
                    </span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setIsAvatarModalOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors text-left cursor-pointer"
              >
                <Camera className="w-4 h-4 text-slate-400" />
                <span>Cài đặt & Đổi Avatar</span>
              </button>
            </div>

            {/* Logout Action */}
            <div className="pt-1 border-t border-slate-100">
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Đăng xuất</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* View As Student Modal */}
      <ViewAsStudentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />

      {/* Avatar Selector Modal */}
      <AvatarSelectorModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatarUrl={session.avatarUrl}
        userFullName={session.fullName}
      />
    </>
  );
}

