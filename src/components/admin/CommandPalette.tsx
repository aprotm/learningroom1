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
  ArrowRight,
  X,
  BarChart3,
  Sigma,
  RefreshCw,
  Bot,
  Users,
  Radio,
  Eye,
  Layers,
  Bell,
} from "lucide-react";
import { quickSwitchToDefaultStudent } from "@/components/layout/ViewAsStudentBanner";

interface PaletteItem {
  id: string;
  title: string;
  category: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const COMMAND_ITEMS: PaletteItem[] = [
  {
    id: "admin-studio",
    title: "HSARoom Admin Studio",
    category: "Nội dung",
    description: "Duyệt ngân hàng câu hỏi, nạp lô AI, trạm cách ly và 25 chuyên đề",
    href: "/admin/studio",
    icon: Layers,
  },
  {
    id: "content-questions",
    title: "Ngân hàng câu hỏi tổng",
    category: "Nội dung",
    description: "Tìm kiếm, lọc ma trận, sửa câu hỏi và kiểm tra chất lượng",
    href: "/admin/questions",
    icon: HelpCircle,
  },
  {
    id: "content-latex-studio",
    title: "LaTeX Studio",
    category: "Nội dung",
    description: "Biên soạn chia đôi màn hình, xem trước KaTeX và kiểm tra cú pháp",
    href: "/admin/latex-studio",
    icon: Sigma,
  },
  {
    id: "content-import",
    title: "Nhập liệu đề thi OCR và AI",
    category: "Nội dung",
    description: "Trích xuất PDF/DOCX, cấu trúc hóa và kiểm duyệt",
    href: "/admin/import",
    icon: Upload,
  },
  {
    id: "assess-exams",
    title: "Kho đề thi đã xuất bản",
    category: "Đề thi",
    description: "Quản lý đề thi chuẩn HSA, cấu hình và xem trước",
    href: "/admin/exams",
    icon: FileText,
  },
  {
    id: "assess-generate",
    title: "Sinh đề ma trận HSA",
    category: "Đề thi",
    description: "Tạo đề thi 150 câu theo tỷ lệ phân môn và kỹ năng",
    href: "/admin/exams/generate",
    icon: Shuffle,
  },
  {
    id: "assess-regrading",
    title: "Chấm lại điểm hàng loạt",
    category: "Vận hành",
    description: "Phân tích ảnh hưởng khi sửa đáp án và cập nhật điểm an toàn",
    href: "/admin/regrading",
    icon: RefreshCw,
  },
  {
    id: "ops-notifications",
    title: "Thông báo hệ thống",
    category: "Vận hành",
    description: "Gửi và quản lý thông báo tới học viên và nhân sự",
    href: "/admin/notifications",
    icon: Bell,
  },
  {
    id: "ai-ops-center",
    title: "AI Ops và hàng đợi",
    category: "Vận hành",
    description: "Giám sát tác vụ OCR/LLM và hạn mức API",
    href: "/admin/ai-ops",
    icon: Bot,
  },
  {
    id: "learning-courses",
    title: "Chuyên đề và bài giảng",
    category: "Học liệu",
    description: "Quản lý bài học, công thức KaTeX và mô hình 3D",
    href: "/admin/courses",
    icon: BookOpen,
  },
  {
    id: "users-crm",
    title: "Học sinh và phân quyền",
    category: "Học viên",
    description: "Quản lý tài khoản thí sinh và cấp quyền RBAC",
    href: "/admin/users",
    icon: Users,
  },
  {
    id: "users-view-as",
    title: "Góc nhìn học sinh",
    category: "Học viên",
    description: "Mô phỏng giao diện thí sinh ở chế độ chỉ đọc",
    href: "/dashboard",
    icon: Eye,
  },
  {
    id: "academic-analytics",
    title: "Phổ điểm học thuật",
    category: "Phân tích",
    description: "Theo dõi phổ điểm và lỗ hổng kiến thức theo phần thi",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    id: "sec-incident-center",
    title: "Cảnh báo an ninh và Anti-Cheat",
    category: "Bảo mật",
    description: "Phát hiện hành vi bất thường trong phòng thi",
    href: "/admin/security",
    icon: Radio,
  },
  {
    id: "sec-break-glass",
    title: "Kiểm soát khẩn cấp",
    category: "Bảo mật",
    description: "Tạm dừng nộp bài hoặc thu hồi phiên khi có sự cố",
    href: "/admin/break-glass",
    icon: ShieldAlert,
  },
];

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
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
        item.description.toLowerCase().includes(q)
    );
  }, [query]);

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

  const handleKeyNav = (e: React.KeyboardEvent) => {
    if (filteredItems.length === 0) return;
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
      className="fixed inset-0 z-50 bg-[#141413]/45 backdrop-blur-xs flex items-start justify-center pt-20 px-4"
      onClick={() => setIsOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm kiếm lệnh quản trị"
        className="max-w-xl w-full bg-white rounded-2xl shadow-[0_20px_50px_-20px_rgba(20,20,19,0.28)] border border-[#E6E2D8] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyNav}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#E6E2D8] bg-[#FAF9F5]">
          <Search className="w-4 h-4 text-[#57534E] shrink-0" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm chức năng, kho đề, studio..."
            className="flex-1 bg-transparent text-sm font-medium text-[#141413] placeholder:text-[#78716C] outline-none"
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs font-mono text-[#57534E] bg-white border border-[#E6E2D8] rounded">
            Esc
          </kbd>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng hộp tìm lệnh"
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#141413] hover:bg-[#F2EFE9] sm:hidden cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-2 space-y-0.5">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-[#57534E] text-xs">
              Không tìm thấy mục nào khớp với từ khóa đang nhập.
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left cursor-pointer transition-colors ${
                    isSelected ? "bg-[#F2EFE9]" : "hover:bg-[#FAF9F5]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? "text-[#047857]" : "text-[#57534E]"
                      }`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-semibold text-[#141413] block truncate">
                        {item.title}
                      </span>
                      <span className="text-xs text-[#57534E] block truncate">
                        {item.description}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <span className="text-xs text-[#57534E] hidden sm:inline">
                      {item.category}
                    </span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected ? "text-[#047857]" : "text-[#C7C2B6]"
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#FAF9F5] border-t border-[#E6E2D8] flex items-center justify-between text-xs text-[#57534E]">
          <span>Lên/xuống để chọn · Enter để mở</span>
          <span className="font-semibold text-[#047857]">HSARoom Admin</span>
        </div>
      </div>
    </div>
  );
}
