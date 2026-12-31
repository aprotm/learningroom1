"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { logout } from "@/actions/auth";
import {
  Eye,
  Search,
  ShieldCheck,
  Users,
  BarChart3,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Menu,
  X,
  FileText,
  HelpCircle,
  Radio,
  RefreshCw,
  History,
  Sigma,
  Upload,
  ShieldAlert,
  Layers,
  Bell,
} from "lucide-react";
import { ViewAsStudentModal } from "./ViewAsStudentModal";
import { NotificationBell } from "@/components/layout/NotificationBell";

interface AdminHeaderProps {
  adminEmail?: string;
  adminName?: string;
}

export function AdminHeader({
  adminEmail = "admin@hsa.edu.vn",
  adminName = "Quản trị viên",
}: AdminHeaderProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const mobileLinkClass =
    "flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors";

  return (
    <>
      <header className="sticky top-0 z-30 h-14 w-full bg-[#FAF9F5]/95 backdrop-blur-sm border-b border-[#E6E2D8] px-4 sm:px-8 flex items-center justify-between gap-3">
        {/* Left */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="md:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#E6E2D8] bg-white hover:bg-[#F2EFE9] text-[#141413] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            aria-label="Mở menu quản trị"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-2 text-xs font-medium text-[#047857]">
            <span className="w-2 h-2 rounded-full bg-[#047857] shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Trạm điều hành trực tuyến</span>
          </div>

          <span className="hidden lg:inline text-[#C7C2B6]" aria-hidden="true">
            /
          </span>
          <span className="hidden lg:inline text-xs text-[#57534E] truncate">
            HSARoom Admin
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2 shrink-0">
          <NotificationBell />

          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
            }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 min-h-[36px] rounded-lg bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-xs text-[#57534E] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ctrl K</span>
          </button>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 min-h-[36px] rounded-lg border border-[#047857]/30 bg-white hover:bg-[#ECFDF5] text-[#047857] text-xs font-semibold active:scale-[0.98] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Góc nhìn học sinh</span>
          </button>

          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setIsAccountOpen((prev) => !prev)}
              aria-expanded={isAccountOpen}
              aria-haspopup="menu"
              className="flex items-center gap-2 px-2 py-1 min-h-[38px] rounded-lg bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            >
              <span className="w-7 h-7 rounded-md bg-[#047857] flex items-center justify-center font-mono text-xs font-semibold text-white shrink-0">
                {(adminName || "A").slice(0, 1).toUpperCase()}
              </span>
              <span className="text-left hidden md:block">
                <span className="text-xs font-semibold text-[#141413] block leading-tight">
                  {adminName}
                </span>
                <span className="text-xs text-[#57534E] block leading-tight">
                  Quản trị viên
                </span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#57534E] transition-transform ${
                  isAccountOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {isAccountOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 rounded-xl bg-white border border-[#E6E2D8] shadow-[0_12px_32px_-12px_rgba(20,20,19,0.16)] py-2 z-50"
              >
                <div className="px-4 py-2.5 border-b border-[#E6E2D8]">
                  <p className="text-xs font-semibold text-[#141413] truncate">
                    {adminName}
                  </p>
                  <p className="text-xs text-[#57534E] truncate">{adminEmail}</p>
                  <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                    <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                    Quyền quản trị cao nhất
                  </span>
                </div>

                <div className="py-1">
                  <Link
                    href="/admin/users"
                    onClick={() => setIsAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors"
                  >
                    <Users className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                    <span>Quản lý học viên</span>
                  </Link>
                  <Link
                    href="/admin/analytics"
                    onClick={() => setIsAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors"
                  >
                    <BarChart3 className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                    <span>Phổ điểm học thuật</span>
                  </Link>
                  <Link
                    href="/dashboard"
                    onClick={() => setIsAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                    <span>Trang học sinh</span>
                  </Link>
                </div>

                <div className="pt-1 border-t border-[#E6E2D8]">
                  <form action={logout}>
                    <button
                      type="submit"
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#B4342E] hover:bg-[#FEF2F2] transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Đăng xuất quản trị</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#141413]/45 backdrop-blur-xs"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          <div className="relative w-72 max-w-[85vw] bg-[#FAF9F5] h-full border-r border-[#E6E2D8] flex flex-col z-10">
            <div className="px-4 py-3 border-b border-[#E6E2D8] flex items-center justify-between bg-white">
              <div>
                <span className="font-bold text-sm text-[#141413] block leading-tight">
                  HSARoom Admin
                </span>
                <span className="text-xs text-[#57534E]">Control Plane</span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
                aria-label="Đóng menu"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#57534E] px-3 pb-1">
                  Nội dung và kho đề
                </p>
                <Link href="/admin" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <LayoutDashboard className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  <span>Tổng quan vận hành</span>
                </Link>
                <Link href="/admin/studio" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <Layers className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  <span>Admin Studio</span>
                </Link>
                <Link href="/admin/questions" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <HelpCircle className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Ngân hàng câu hỏi</span>
                </Link>
                <Link href="/admin/exams" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <FileText className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Kho đề thi HSA</span>
                </Link>
                <Link href="/admin/reports" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <ShieldAlert className="w-4 h-4 text-[#9A4326]" aria-hidden="true" />
                  <span>Báo lỗi đề thi</span>
                </Link>
                <Link href="/admin/import" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <Upload className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Nhập liệu OCR / AI</span>
                </Link>
                <Link href="/admin/latex-studio" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <Sigma className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>LaTeX Studio</span>
                </Link>
              </div>

              <div className="space-y-0.5 pt-3 border-t border-[#E6E2D8]">
                <p className="text-xs font-semibold text-[#57534E] px-3 pb-1">
                  Học viên và vận hành
                </p>
                <Link href="/admin/users" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <Users className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Học sinh và phân quyền</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileDrawerOpen(false);
                    setIsModalOpen(true);
                  }}
                  className={`${mobileLinkClass} w-full text-left cursor-pointer`}
                >
                  <Eye className="w-4 h-4 text-[#047857]" aria-hidden="true" />
                  <span>Góc nhìn học sinh</span>
                </button>
                <Link href="/admin/notifications" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <Bell className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Thông báo hệ thống</span>
                </Link>
                <Link href="/admin/regrading" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <RefreshCw className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Chấm lại điểm</span>
                </Link>
                <Link href="/admin/audit" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <History className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                  <span>Nhật ký kiểm toán</span>
                </Link>
                <Link href="/admin/security" onClick={() => setIsMobileDrawerOpen(false)} className={mobileLinkClass}>
                  <Radio className="w-4 h-4 text-[#B4342E]" aria-hidden="true" />
                  <span>Cảnh báo Anti-Cheat</span>
                </Link>
              </div>
            </div>

            <div className="p-3 border-t border-[#E6E2D8] bg-white space-y-2">
              <form action={logout}>
                <button
                  type="submit"
                  className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-lg bg-[#FEF2F2] text-[#B4342E] hover:bg-[#FEE2E2] font-semibold text-xs transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Đăng xuất quản trị</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <ViewAsStudentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
