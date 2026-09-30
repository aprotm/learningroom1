"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  HelpCircle, 
  FileText, 
  BookOpen, 
  Shuffle, 
  Upload, 
  ShieldAlert, 
  Sparkles, 
  ArrowRight,
  Command,
  X,
  Lock,
  Layers,
  BarChart3,
  Sigma,
  RefreshCw,
  Bot,
  Users,
  Radio,
  Eye
} from "lucide-react";
import { quickSwitchToDefaultStudent } from "@/components/layout/ViewAsStudentBanner";

interface PaletteItem {
  id: string;
  title: string;
  category: "Content" | "Assessment" | "Learning" | "Users" | "AI Ops" | "Security" | "Operations";
  description: string;
  href: string;
  icon: any;
  badge?: string;
}

const COMMAND_ITEMS: PaletteItem[] = [
  // 01. Content
  {
    id: "content-questions",
    title: "Ngân Hàng Câu Hỏi Tổng",
    category: "Content",
    description: "Tìm kiếm, lọc ma trận, sửa câu hỏi và kiểm tra chất lượng",
    href: "/admin/questions",
    icon: HelpCircle,
    badge: "Question Bank",
  },
  {
    id: "content-latex-studio",
    title: "LaTeX Studio & Soạn Thảo Toán",
    category: "Content",
    description: "Biên soạn split-screen, xem trước KaTeX thời gian thực và linter cú pháp",
    href: "/admin/latex-studio",
    icon: Sigma,
    badge: "KaTeX Studio",
  },
  {
    id: "content-import",
    title: "Nhập Liệu Đề Thi OCR & AI",
    category: "Content",
    description: "Trích xuất PDF/DOCX, cấu trúc hóa và kiểm duyệt",
    href: "/admin/import",
    icon: Upload,
    badge: "AI Pipeline",
  },
  // 02. Assessment
  {
    id: "assess-exams",
    title: "Kho Đề Thi Đã Xuất Bản",
    category: "Assessment",
    description: "Quản lý 54+ đề thi chuẩn HSA, cấu hình và xem trước",
    href: "/admin/exams",
    icon: FileText,
  },
  {
    id: "assess-regrading",
    title: "Batch Re-grading: Chấm Lại Hàng Loạt",
    category: "Assessment",
    description: "Phân tích ảnh hưởng khi sửa key, preview điểm và re-score an toàn",
    href: "/admin/regrading",
    icon: RefreshCw,
    badge: "Safety Rollback",
  },
  {
    id: "assess-generate",
    title: "Sinh Đề Chuẩn HSA Ngẫu Nhiên",
    category: "Assessment",
    description: "Tạo đề thi 150 câu theo ma trận tỷ lệ môn/kỹ năng",
    href: "/admin/exams/generate",
    icon: Shuffle,
    badge: "Matrix Generator",
  },
  // 05. AI Ops
  {
    id: "ai-ops-center",
    title: "AI Operations & Queue Center",
    category: "AI Ops",
    description: "Giám sát hàng đợi OCR/LLM, telemetry worker, tỷ lệ 429 và quản lý quota",
    href: "/admin/ai-ops",
    icon: Bot,
    badge: "Telemetry",
  },
  {
    id: "assess-new",
    title: "Tạo Đề Thi Mới Thủ Công",
    category: "Assessment",
    description: "Biên tập đề thi mới từ form nhập liệu",
    href: "/admin/exams/new",
    icon: FileText,
  },
  // 03. Learning
  {
    id: "learning-courses",
    title: "Quản Lý Chuyên Đề & Bài Học",
    category: "Learning",
    description: "Cấu hình chuyên đề Sơ đồ V, bài giảng Markdown và hình vẽ TikZ",
    href: "/admin/courses",
    icon: BookOpen,
  },
  // 04. Users & CRM
  {
    id: "users-crm",
    title: "User CRM & Quản Trị Học Sinh",
    category: "Users",
    description: "Quản lý thí sinh, ban tài khoản, cấp quyền vai trò (RBAC) và View As",
    href: "/admin/users",
    icon: Users,
    badge: "CRM & Ban",
  },
  {
    id: "users-view-as",
    title: "Chuyển Sang Góc Nhìn Học Sinh (View As Student)",
    category: "Users",
    description: "Mô phỏng giao diện thí sinh HSA (Dashboard, Luyện tập, Sổ sai) ở chế độ Chỉ đọc (Read-Only)",
    href: "/dashboard",
    icon: Eye,
    badge: "Read-Only Simulator",
  },
  // 06. Analytics
  {
    id: "academic-analytics",
    title: "Phổ Điểm & Academic Analytics",
    category: "Operations",
    description: "Phân tích phổ điểm HSA 150, mức độ sẵn sàng 110+ và lỗ hổng kiến thức",
    href: "/admin/analytics",
    icon: BarChart3,
    badge: "Live Telemetry",
  },
  // 07. Security & Control Plane
  {
    id: "sec-incident-center",
    title: "Trung Tâm Cảnh Báo An Ninh & Anti-Cheat",
    category: "Security",
    description: "Phát hiện nộp bài quá nhanh, gian lận rời màn hình, IP hopping và spam",
    href: "/admin/security",
    icon: Radio,
    badge: "Anti-Cheat",
  },
  {
    id: "sec-break-glass",
    title: "Break-Glass: Kiểm Soát Khẩn Cấp",
    category: "Security",
    description: "Tạm dừng nộp bài, kích hoạt bảo trì hoặc thu hồi phiên làm việc",
    href: "/admin/break-glass",
    icon: ShieldAlert,
    badge: "Dual-Auth",
  },
];

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  // Listen to Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredItems = useMemo(() => {
    if (!query.trim()) return COMMAND_ITEMS;
    const q = query.toLowerCase();
    return COMMAND_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
    );
  }, [query]);

  // Reset selected index when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleSelect = (item: PaletteItem) => {
    setIsOpen(false);
    setQuery("");
    if (item.id === "users-view-as") {
      quickSwitchToDefaultStudent();
    }
    router.push(item.href);
  };

  // Keyboard navigation
  const handleKeyNav = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % filteredItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % filteredItems.length);
    } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredItems[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-start justify-center pt-20 px-4 animate-in fade-in duration-150"
      onClick={() => setIsOpen(false)}
    >
      <div 
        className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden space-y-0"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyNav}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm hành động, câu hỏi, đề thi, chuyên đề... (Ctrl + K)"
            className="flex-1 bg-transparent text-sm sm:text-base font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-1 text-[10px] font-black uppercase text-slate-400 bg-white border border-slate-200 rounded-md shadow-xs">
            ESC
          </kbd>
          <button 
            type="button" 
            onClick={() => setIsOpen(false)} 
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 sm:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              Không tìm thấy thao tác hoặc đối tượng phù hợp với &quot;{query}&quot;
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;

              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all ${
                    isSelected
                      ? "bg-blue-50 border border-blue-200/80 shadow-xs"
                      : "hover:bg-slate-50 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {item.category}
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 ${isSelected ? "text-blue-600" : "text-slate-300"}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
          <div className="flex items-center gap-3">
            <span>↑↓ di chuyển</span>
            <span>↵ chọn</span>
            <span>ESC thoát</span>
          </div>
          <span className="font-semibold text-purple-700">HSA Control Plane</span>
        </div>
      </div>
    </div>
  );
}
