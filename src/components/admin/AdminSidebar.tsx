"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/actions/auth";
import {
  LayoutDashboard,
  FileText,
  HelpCircle,
  LogOut,
  Upload,
  BookOpen,
  Search,
  ShieldAlert,
  History,
  Sigma,
  RefreshCw,
  Users,
  Radio,
  Eye,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  AlertTriangle,
  Layers,
  Bell,
} from "lucide-react";
import { ViewAsStudentModal } from "./ViewAsStudentModal";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

const SIDEBAR_STORAGE_KEY = "hsa_admin_sidebar_folders_v3";

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeVariant?: "emerald" | "terracotta" | "danger" | "neutral";
  isActive: boolean;
}

function NavItem({
  href,
  label,
  icon: Icon,
  badge,
  badgeVariant = "neutral",
  isActive,
}: NavItemProps) {
  const badgeClasses = {
    emerald: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    terracotta: "bg-[#FBF2EE] text-[#9A4326] border-[#F0D5C8]",
    danger: "bg-[#FEF2F2] text-[#B4342E] border-[#FECACA]",
    neutral: "bg-[#F2EFE9] text-[#57534E] border-[#E6E2D8]",
  };

  return (
    <Link
      href={href}
      className={`group flex items-center justify-between px-2.5 py-2 min-h-[36px] rounded-lg text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
        isActive
          ? "bg-white text-[#141413] font-semibold border border-[#E6E2D8]"
          : "text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] border border-transparent"
      }`}
    >
      <div className="flex items-center min-w-0">
        <Icon
          className={`w-4 h-4 mr-2.5 shrink-0 transition-colors ${
            isActive ? "text-[#047857]" : "text-[#78716C] group-hover:text-[#141413]"
          }`}
          aria-hidden="true"
        />
        <span className="truncate">{label}</span>
      </div>

      {badge && (
        <span
          className={`px-1.5 py-0.5 rounded text-xs font-mono font-medium border shrink-0 ml-1.5 ${badgeClasses[badgeVariant]}`}
        >
          {badge}
        </span>
      )}
    </Link>
  );
}

interface FolderHeaderProps {
  label: string;
  count: number;
  isOpen: boolean;
  onToggle: () => void;
}

function FolderHeader({ label, count, isOpen, onToggle }: FolderHeaderProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={isOpen}
      className="w-full flex items-center justify-between px-2 py-1.5 rounded-md text-xs font-semibold text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
    >
      <span className="truncate">{label}</span>
      <span className="flex items-center gap-1.5 shrink-0 text-[#78716C]">
        <span className="font-mono text-xs tabular-nums">{count}</span>
        {isOpen ? (
          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </span>
    </button>
  );
}

export function AdminSidebar() {
  const pathname = usePathname();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDangerTab, setIsDangerTab] = useState(false);
  const [isVipBankView, setIsVipBankView] = useState(false);
  const [folders, setFolders] = useState({
    content: true,
    students: true,
    operations: true,
    security: true,
  });
  const [pendingReportsCount, setPendingReportsCount] = useState<number>(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved) setFolders(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    setIsDangerTab(window.location.search.includes("tab=danger"));
    setIsVipBankView(
      pathname === "/admin/questions" && window.location.search.includes("pool=vip")
    );
  }, [pathname]);

  useEffect(() => {
    fetch("/api/admin/reports")
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.stats?.pending === "number") {
          setPendingReportsCount(data.stats.pending);
        }
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    if (!pathname) return;
    if (
      pathname.startsWith("/admin/studio") ||
      pathname.startsWith("/admin/questions") ||
      pathname.startsWith("/admin/reports") ||
      pathname.startsWith("/admin/latex-studio") ||
      pathname.startsWith("/admin/import") ||
      pathname.startsWith("/admin/courses") ||
      pathname.startsWith("/admin/exams")
    ) {
      setFolders((prev) => ({ ...prev, content: true }));
    } else if (pathname.startsWith("/admin/users")) {
      setFolders((prev) => ({ ...prev, students: true }));
    } else if (
      pathname.startsWith("/admin/regrading") ||
      pathname.startsWith("/admin/audit") ||
      pathname.startsWith("/admin/notifications")
    ) {
      setFolders((prev) => ({ ...prev, operations: true }));
    } else if (
      pathname.startsWith("/admin/security") ||
      pathname.startsWith("/admin/break-glass")
    ) {
      setFolders((prev) => ({ ...prev, security: true }));
    }
  }, [pathname]);

  const toggleFolder = (key: keyof typeof folders) => {
    setFolders((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const areAllOpen = Object.values(folders).every(Boolean);

  const toggleAllFolders = () => {
    const nextState = !areAllOpen;
    const next = {
      content: nextState,
      students: nextState,
      operations: nextState,
      security: nextState,
    };
    setFolders(next);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    if (href === "/admin/exams") {
      return (
        pathname === "/admin/exams" ||
        (Boolean(pathname?.startsWith("/admin/exams/")) &&
          !pathname?.startsWith("/admin/exams/generate"))
      );
    }
    return pathname === href || Boolean(pathname?.startsWith(`${href}/`));
  };

  return (
    <aside className="w-60 bg-[#FAF9F5] border-r border-[#E6E2D8] hidden md:flex flex-col shrink-0 select-none h-screen sticky top-0">
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-[#E6E2D8]">
        <Link
          href="/admin"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
        >
          <HsaLogoIcon size={28} />
          <div className="min-w-0">
            <span className="font-bold text-sm text-[#141413] block leading-tight">
              HSARoom
            </span>
            <span className="text-xs text-[#57534E] block leading-tight">
              Control Plane
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={toggleAllFolders}
          aria-label={areAllOpen ? "Thu gọn tất cả nhóm" : "Mở tất cả nhóm"}
          title={areAllOpen ? "Thu gọn tất cả nhóm" : "Mở tất cả nhóm"}
          className="p-1.5 rounded-md text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
        >
          <ChevronsUpDown className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Search & Overview */}
      <div className="p-3 pb-2 space-y-1.5 border-b border-[#E6E2D8]">
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
          }}
          className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg bg-white hover:bg-[#F2EFE9] border border-[#E6E2D8] text-xs text-[#57534E] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
        >
          <span className="flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
            <span>Tìm lệnh...</span>
          </span>
          <kbd className="px-1.5 py-0.5 text-xs font-mono text-[#57534E] bg-[#FAF9F5] border border-[#E6E2D8] rounded">
            Ctrl K
          </kbd>
        </button>

        <NavItem
          href="/admin"
          label="Tổng quan vận hành"
          icon={LayoutDashboard}
          isActive={isActive("/admin")}
        />
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto min-h-0">
        <div className="space-y-0.5">
          <FolderHeader
            label="Nội dung và đề thi"
            count={8}
            isOpen={folders.content}
            onToggle={() => toggleFolder("content")}
          />
          {folders.content && (
            <div className="space-y-0.5 pt-1 pl-1">
              <NavItem
                href="/admin/studio"
                label="Admin Studio"
                icon={Layers}
                isActive={isActive("/admin/studio")}
              />
              <NavItem
                href="/admin/questions"
                label="Kho Đề Tổng"
                icon={HelpCircle}
                isActive={isActive("/admin/questions") && !isVipBankView}
              />
              <Link
                href="/admin/questions?pool=vip"
                className={`group flex items-center justify-between px-2.5 py-2 min-h-[36px] rounded-lg text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] ${
                  isVipBankView
                    ? "hsa-vip-tab-active font-bold"
                    : "text-[#57534E] hover:text-[#141413] hover:bg-[#FEF9E7] border border-transparent hover:border-[#D4AF37]/40"
                }`}
              >
                <div className="flex items-center min-w-0">
                  <Layers
                    className={`w-4 h-4 mr-2.5 shrink-0 ${
                      isVipBankView ? "text-[#FDE047]" : "text-[#B4860B]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">Kho Đề VIP</span>
                </div>
                <span className="hsa-vip-3d-badge px-2 py-0.5 text-xs leading-none shrink-0 ml-1.5">
                  VIP
                </span>
              </Link>
              <NavItem
                href="/admin/exams"
                label="Kho đề và sinh đề"
                icon={FileText}
                isActive={isActive("/admin/exams") || isActive("/admin/exams/generate")}
              />
              <NavItem
                href="/admin/courses"
                label="Chuyên đề bài giảng"
                icon={BookOpen}
                isActive={isActive("/admin/courses")}
              />
              <NavItem
                href="/admin/import"
                label="Nhập liệu OCR / AI"
                icon={Upload}
                isActive={isActive("/admin/import")}
              />
              <NavItem
                href="/admin/reports"
                label="Báo lỗi đề thi"
                icon={AlertTriangle}
                badge={pendingReportsCount > 0 ? String(pendingReportsCount) : undefined}
                badgeVariant="danger"
                isActive={isActive("/admin/reports")}
              />
              <NavItem
                href="/admin/latex-studio"
                label="LaTeX Studio"
                icon={Sigma}
                isActive={isActive("/admin/latex-studio")}
              />
            </div>
          )}
        </div>

        <div className="space-y-0.5">
          <FolderHeader
            label="Học viên"
            count={2}
            isOpen={folders.students}
            onToggle={() => toggleFolder("students")}
          />
          {folders.students && (
            <div className="space-y-0.5 pt-1 pl-1">
              <NavItem
                href="/admin/users"
                label="Học sinh và phân quyền"
                icon={Users}
                isActive={isActive("/admin/users")}
              />
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="w-full flex items-center justify-between px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-medium text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
              >
                <span className="flex items-center min-w-0">
                  <Eye className="w-4 h-4 mr-2.5 text-[#78716C] shrink-0" aria-hidden="true" />
                  <span className="truncate">Góc nhìn học sinh</span>
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="space-y-0.5">
          <FolderHeader
            label="Vận hành"
            count={3}
            isOpen={folders.operations}
            onToggle={() => toggleFolder("operations")}
          />
          {folders.operations && (
            <div className="space-y-0.5 pt-1 pl-1">
              <NavItem
                href="/admin/notifications"
                label="Thông báo hệ thống"
                icon={Bell}
                isActive={isActive("/admin/notifications")}
              />
              <NavItem
                href="/admin/regrading"
                label="Chấm lại điểm"
                icon={RefreshCw}
                isActive={isActive("/admin/regrading")}
              />
              <NavItem
                href="/admin/audit"
                label="Nhật ký kiểm toán"
                icon={History}
                isActive={isActive("/admin/audit")}
              />
            </div>
          )}
        </div>

        <div className="space-y-0.5">
          <FolderHeader
            label="Bảo mật"
            count={2}
            isOpen={folders.security}
            onToggle={() => toggleFolder("security")}
          />
          {folders.security && (
            <div className="space-y-0.5 pt-1 pl-1">
              <NavItem
                href="/admin/security"
                label="Cảnh báo Anti-Cheat"
                icon={Radio}
                isActive={isActive("/admin/security") && !isDangerTab}
              />
              <NavItem
                href="/admin/security?tab=danger"
                label="Vùng nguy hiểm"
                icon={ShieldAlert}
                badgeVariant="danger"
                isActive={isActive("/admin/security") && isDangerTab}
              />
            </div>
          )}
        </div>
      </nav>

      {/* Bottom Footer */}
      <div className="p-3 border-t border-[#E6E2D8] bg-[#FAF9F5]">
        <form action={logout}>
          <button
            type="submit"
            className="w-full flex items-center gap-2.5 px-2.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold text-[#57534E] hover:text-[#B4342E] hover:bg-[#FEF2F2] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Đăng xuất quản trị</span>
          </button>
        </form>
      </div>

      <ViewAsStudentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </aside>
  );
}
