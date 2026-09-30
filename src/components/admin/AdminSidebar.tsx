"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  FileText, 
  HelpCircle, 
  LogOut, 
  Brain, 
  Upload, 
  Shuffle, 
  ExternalLink,
  ShieldCheck, 
  BookOpen, 
  Search, 
  ShieldAlert, 
  History, 
  BarChart3, 
  Sigma, 
  RefreshCw, 
  Bot, 
  Users, 
  Radio, 
  Eye,
  GraduationCap
} from "lucide-react";
import { ViewAsStudentModal } from "./ViewAsStudentModal";

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: "blue" | "emerald" | "amber" | "rose" | "purple";
  isActive: boolean;
  isExternal?: boolean;
}

function NavItem({ href, label, icon: Icon, badge, badgeVariant = "blue", isActive, isExternal }: NavItemProps) {
  const badgeColors = {
    blue: "bg-blue-50 text-blue-700 border-blue-200/60",
    emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/60",
    amber: "bg-amber-50 text-amber-700 border-amber-200/60",
    rose: "bg-rose-50 text-rose-700 border-rose-200/60",
    purple: "bg-purple-50 text-purple-700 border-purple-200/60",
  };

  return (
    <Link
      href={href}
      className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
        isActive
          ? "bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/80"
          : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/70"
      }`}
    >
      <div className="flex items-center min-w-0">
        <Icon className={`w-4 h-4 mr-2.5 shrink-0 transition-colors ${
          isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
        }`} />
        <span className="truncate">{label}</span>
      </div>

      {badge && (
        <span className={`px-1.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border shrink-0 ml-1.5 ${badgeColors[badgeVariant]}`}>
          {badge}
        </span>
      )}

      {isExternal && (
        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 ml-1.5 shrink-0" />
      )}
    </Link>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/admin/exams") {
      return pathname === "/admin/exams" || (pathname?.startsWith("/admin/exams/") && !pathname?.startsWith("/admin/exams/generate"));
    }
    return pathname === href || pathname?.startsWith(href + "/");
  };

  return (
    <aside className="w-64 bg-slate-50/70 border-r border-slate-200 hidden md:flex flex-col shrink-0 select-none h-screen sticky top-0">
      
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200/80 bg-white/60">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-xs">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xs text-slate-900 leading-tight">Control Plane</span>
              <span className="px-1 py-0.2 rounded text-[9px] font-black bg-purple-100 text-purple-700 uppercase">v2.5</span>
            </div>
            <span className="text-[10px] font-medium text-slate-500 block leading-tight">HSA Master Admin</span>
          </div>
        </div>
      </div>

      {/* Command Palette Trigger */}
      <div className="p-3 pb-1">
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
          }}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100/80 border border-slate-200/80 text-xs text-slate-500 font-medium transition-all shadow-2xs group cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
            <span className="text-[11px]">Tìm kiếm lệnh...</span>
          </span>
          <kbd className="px-1.5 py-0.5 text-[9px] font-bold uppercase text-slate-400 bg-slate-50 border border-slate-200 rounded">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Navigation Links - Scrollable Container */}
      <nav className="flex-1 px-3 py-2 space-y-4 overflow-y-auto min-h-0 text-slate-700">
        
        {/* DOMAIN 1: NỘI DUNG & ĐỀ THI */}
        <div className="space-y-0.5">
          <div className="px-2 pb-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
            Nội Dung & Đề Thi
          </div>

          <NavItem
            href="/admin/questions"
            label="Ngân Hàng Câu Hỏi"
            icon={HelpCircle}
            isActive={isActive("/admin/questions")}
          />

          <NavItem
            href="/admin/latex-studio"
            label="LaTeX Studio & Math"
            icon={Sigma}
            isActive={isActive("/admin/latex-studio")}
          />

          <NavItem
            href="/admin/import"
            label="Nhập Liệu OCR / AI"
            icon={Upload}
            isActive={isActive("/admin/import")}
          />

          <NavItem
            href="/admin/courses"
            label="Chuyên Đề & Sơ Đồ V"
            icon={BookOpen}
            isActive={isActive("/admin/courses")}
          />

          <NavItem
            href="/admin/exams"
            label="Kho Đề Thi (54 Đề)"
            icon={FileText}
            isActive={isActive("/admin/exams")}
          />

          <NavItem
            href="/admin/exams/generate"
            label="Sinh Đề Ma Trận HSA"
            icon={Shuffle}
            isActive={isActive("/admin/exams/generate")}
          />

          <NavItem
            href="/admin/regrading"
            label="Batch Re-grading"
            icon={RefreshCw}
            isActive={isActive("/admin/regrading")}
          />
        </div>

        {/* DOMAIN 2: HỌC VIÊN & HỌC THUẬT */}
        <div className="space-y-0.5">
          <div className="px-2 pb-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
            Học Viên & Học Thuật
          </div>

          <NavItem
            href="/admin/users"
            label="Học Sinh & Cấp Quyền (RBAC)"
            icon={Users}
            isActive={isActive("/admin/users")}
          />

          <NavItem
            href="/admin/analytics"
            label="Phổ Điểm & Lỗ Hổng Học Thuật"
            icon={BarChart3}
            badge="Live"
            badgeVariant="emerald"
            isActive={isActive("/admin/analytics")}
          />
        </div>

        {/* DOMAIN 3: VẬN HÀNH & BẢO MẬT */}
        <div className="space-y-0.5">
          <div className="px-2 pb-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
            Vận Hành & Bảo Mật
          </div>

          <NavItem
            href="/admin/ai-ops"
            label="AI Operations & Queue"
            icon={Bot}
            isActive={isActive("/admin/ai-ops")}
          />

          <Link
            href="/admin/security"
            className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isActive("/admin/security")
                ? "bg-white text-slate-900 font-bold shadow-2xs border border-slate-200/80"
                : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/70"
            }`}
          >
            <div className="flex items-center min-w-0">
              <Radio className={`w-4 h-4 mr-2.5 shrink-0 transition-colors ${
                isActive("/admin/security") ? "text-rose-600" : "text-rose-500 animate-pulse"
              }`} />
              <span className="truncate">Cảnh Báo & Anti-Cheat</span>
            </div>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0 ml-1.5" />
          </Link>

          <NavItem
            href="/admin/audit"
            label="Nhật Ký Kiểm Toán (Audit)"
            icon={History}
            isActive={isActive("/admin/audit")}
          />

          <Link
            href="/admin/break-glass"
            className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isActive("/admin/break-glass")
                ? "bg-rose-50 text-rose-700 font-bold border border-rose-200 shadow-2xs"
                : "text-rose-600 hover:bg-rose-50/70 hover:text-rose-700"
            }`}
          >
            <div className="flex items-center min-w-0">
              <ShieldAlert className="w-4 h-4 mr-2.5 shrink-0 text-rose-600" />
              <span className="truncate">Break-Glass Khẩn Cấp</span>
            </div>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-rose-100 text-rose-700 shrink-0 ml-1.5">
              Danger
            </span>
          </Link>
        </div>

        {/* DOMAIN 4: GIAO DIỆN HỌC SINH */}
        <div className="space-y-0.5 pt-2 border-t border-slate-200/60">
          <div className="px-2 pb-1 text-[10px] font-black uppercase text-slate-400 tracking-wider">
            Giao Diện Học Sinh
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-bold text-blue-700 bg-blue-50/70 hover:bg-blue-100/80 border border-blue-200/60 transition-all cursor-pointer group shadow-2xs"
          >
            <div className="flex items-center min-w-0">
              <Eye className="w-4 h-4 mr-2 text-blue-600 group-hover:scale-110 transition-transform" />
              <span className="truncate">Góc Nhìn Học Sinh</span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0">
              Read-Only
            </span>
          </button>

          <NavItem
            href="/dashboard"
            label="Dashboard Học Sinh"
            icon={LayoutDashboard}
            isActive={false}
          />

          <NavItem
            href="/exams"
            label="Kho Đề Luyện Thi"
            icon={Brain}
            isActive={false}
            isExternal
          />
        </div>

      </nav>

      {/* Sticky Bottom Footer - Safe Area Elevated */}
      <div className="p-3 border-t border-slate-200/80 bg-white/95 backdrop-blur-xs space-y-2 pb-6">
        
        {/* Admin Account Card */}
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-2 shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center font-black text-xs text-white shrink-0 shadow-xs">
              A
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate leading-tight">
                Quản Trị Viên
              </div>
              <div className="text-[10px] text-slate-500 font-medium truncate">
                admin@hsa.edu.vn
              </div>
            </div>
          </div>
          
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="p-1.5 rounded-lg bg-white hover:bg-blue-50 text-slate-400 hover:text-blue-600 border border-slate-200 transition-colors cursor-pointer shrink-0"
            title="Chuyển sang góc nhìn học sinh"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Logout Action */}
        <form action={logout}>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-xs font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50/70 rounded-lg h-7.5 px-2 cursor-pointer transition-colors"
            type="submit"
          >
            <LogOut className="w-3.5 h-3.5 mr-2 text-rose-500" />
            Đăng xuất Quản trị
          </Button>
        </form>
      </div>

      {/* View As Student Modal */}
      <ViewAsStudentModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </aside>
  );
}
