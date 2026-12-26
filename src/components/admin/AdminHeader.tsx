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
  Settings, 
  Sparkles,
  ExternalLink,
  Menu,
  X,
  FileText,
  HelpCircle,
  Radio,
  RefreshCw,
  History,
  Sigma,
  Upload,
  Shuffle,
  ShieldAlert
} from "lucide-react";
import { ViewAsStudentModal } from "./ViewAsStudentModal";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { isViewAsStudentActive, getViewAsStudentData } from "@/components/layout/ViewAsStudentBanner";

interface AdminHeaderProps {
  adminEmail?: string;
  adminName?: string;
}

export function AdminHeader({ 
  adminEmail = "admin@hsa.edu.vn", 
  adminName = "Quản Trị Viên Hệ Thống" 
}: AdminHeaderProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [viewState, setViewState] = useState<any>(null);
  const accountRef = useRef<HTMLDivElement>(null);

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

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3 flex items-center justify-between gap-4 transition-all">
        {/* Left: Mobile Menu Drawer Toggle & System Status Pill */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="md:hidden p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer shadow-2xs"
            title="Mở menu quản trị từ xa"
            aria-label="Mở menu quản trị"
          >
            <Menu className="w-5 h-5 text-slate-700" />
          </button>

          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-extrabold text-emerald-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Control Plane Live</span>
          </div>

          <div className="hidden lg:flex items-center text-xs font-semibold text-slate-400">
            <span>HSA Master Management Suite</span>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <NotificationBell />
          
          {/* Quick Search Shortcut */}
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
            }}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 text-xs text-slate-500 font-medium transition-all cursor-pointer group"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
            <span className="text-[11px]">Lệnh (Ctrl K)</span>
          </button>

          {/* Primary CTA: Switch to Student Perspective */}
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-black shadow-xs shadow-blue-600/20 hover:shadow-md hover:shadow-blue-600/30 transition-all cursor-pointer"
            title="Chuyển sang trải nghiệm của học sinh"
          >
            <Eye className="w-4 h-4 text-amber-300" />
            <span>Góc Nhìn Học Sinh</span>
            <span className="hidden md:inline px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-white/20 text-white">
              Read-Only
            </span>
          </button>

          {/* Admin Account Dropdown */}
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setIsAccountOpen(!isAccountOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 transition-all cursor-pointer group"
              aria-expanded={isAccountOpen}
              aria-haspopup="true"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center font-black text-xs text-white shadow-xs">
                A
              </div>
              <div className="text-left hidden md:block pr-1">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  Quản Trị Viên
                </div>
                <div className="text-[10px] font-extrabold text-purple-600 uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-purple-600" />
                  <span>Super Admin</span>
                </div>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isAccountOpen ? "rotate-180" : ""}`} />
            </button>

            {isAccountOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                {/* Account Details Header */}
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-xs font-extrabold text-slate-900 truncate">{adminName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{adminEmail}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-purple-50 text-purple-700 border border-purple-200/60">
                      <ShieldCheck className="w-3 h-3 text-purple-600" />
                      Quyền Quản Trị Cấp Cao
                    </span>
                  </div>
                </div>

                {/* Perspective Switching Action (Highlighted) */}
                <div className="p-2 border-b border-slate-100 bg-blue-50/50">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAccountOpen(false);
                      setIsModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-blue-50 border border-blue-200 text-left transition-all cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Eye className="w-4 h-4 text-amber-300" />
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-blue-900 leading-tight group-hover:text-blue-600 transition-colors">
                          Góc Nhìn Học Sinh
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Mô phỏng trải nghiệm thí sinh
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60">
                      Read-Only
                    </span>
                  </button>
                </div>

                {/* Navigation Items */}
                <div className="py-1">
                  <Link
                    href="/admin/users"
                    onClick={() => setIsAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors"
                  >
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>Quản lý học sinh & Phân quyền</span>
                  </Link>

                  <Link
                    href="/admin/analytics"
                    onClick={() => setIsAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors"
                  >
                    <BarChart3 className="w-4 h-4 text-slate-400" />
                    <span>Phổ điểm & Lỗ hổng học thuật</span>
                  </Link>

                  <Link
                    href="/dashboard"
                    onClick={() => setIsAccountOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-400" />
                    <span>Dashboard Học Sinh (Trực tiếp)</span>
                  </Link>
                </div>

                {/* Logout Action */}
                <div className="pt-1 border-t border-slate-100">
                  <form action={logout}>
                    <button
                      type="submit"
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Đăng xuất Quản trị</span>
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Mobile Navigation Drawer cho Quản Trị Viên (Hỗ trợ Remote trên Điện Thoại / Tablet) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-in fade-in duration-200">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {/* Header Drawer */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-xs font-black text-xs">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-extrabold text-xs text-slate-900 block leading-tight">Admin Remote</span>
                  <span className="text-[10px] text-slate-500 font-medium">HSA Control Plane</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
                title="Đóng menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Menu Links Body */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs font-sans">
              {/* Nhóm 1: Tổng quan & Nội dung */}
              <div className="space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider px-2">
                  Nội Dung & Kho Đề
                </span>
                <Link
                  href="/admin"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4 text-slate-500" />
                  <span>Bảng điều khiển (Dashboard)</span>
                </Link>

                <Link
                  href="/admin/questions"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <HelpCircle className="w-4 h-4 text-purple-600" />
                  <span>Ngân hàng câu hỏi</span>
                </Link>

                <Link
                  href="/admin/exams"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span>Quản lý đề thi HSA</span>
                </Link>

                <Link
                  href="/admin/reports"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>Báo cáo câu hỏi & Lỗi</span>
                </Link>

                <Link
                  href="/admin/import"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Nạp đề OCR / Markdown</span>
                </Link>

                <Link
                  href="/admin/latex-studio"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <Sigma className="w-4 h-4 text-indigo-600" />
                  <span>LaTeX Studio & Công thức</span>
                </Link>
              </div>

              {/* Nhóm 2: Học viên */}
              <div className="space-y-1 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider px-2">
                  Học Viên & Năng Lực
                </span>
                <Link
                  href="/admin/users"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <Users className="w-4 h-4 text-slate-500" />
                  <span>Học sinh & Phân quyền</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileDrawerOpen(false);
                    setIsModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors cursor-pointer text-left"
                >
                  <Eye className="w-4 h-4 text-amber-600" />
                  <span>Góc nhìn học sinh (Read-Only)</span>
                </button>
              </div>

              {/* Nhóm 3: Vận hành & Bảo mật */}
              <div className="space-y-1 pt-2 border-t border-slate-100">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider px-2">
                  Vận Hành & An Ninh
                </span>
                <Link
                  href="/admin/regrading"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <RefreshCw className="w-4 h-4 text-emerald-600" />
                  <span>Chấm lại điểm (Re-grade)</span>
                </Link>

                <Link
                  href="/admin/audit"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-blue-600 font-bold transition-colors"
                >
                  <History className="w-4 h-4 text-slate-500" />
                  <span>Nhật ký kiểm toán</span>
                </Link>

                <Link
                  href="/admin/security"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-rose-600 font-bold transition-colors"
                >
                  <Radio className="w-4 h-4 text-rose-600" />
                  <span>Cảnh báo & Anti-Cheat</span>
                </Link>
              </div>
            </div>

            {/* Footer Drawer */}
            <div className="p-3 border-t border-slate-200 bg-slate-50 space-y-2">
              <Link
                href="/dashboard"
                onClick={() => setIsMobileDrawerOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 font-bold text-xs transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Trang Học Sinh</span>
              </Link>

              <form action={logout}>
                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Đăng xuất Quản trị</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View As Student Modal */}
      <ViewAsStudentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </>
  );
}
