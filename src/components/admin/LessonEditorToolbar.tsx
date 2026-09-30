"use client";

import React from "react";
import {
  Save,
  Undo2,
  Type,
  Sigma,
  Highlighter,
  AlertTriangle,
  Lightbulb,
  MessageSquare,
  Table2,
  ImageIcon,
  CheckSquare,
  XCircle,
  ChevronDown,
  Calculator,
  ArrowRight,
  Eye,
  ExternalLink,
} from "lucide-react";

interface ToolbarProps {
  onInsertTag: (before: string, after: string) => void;
  onSave: () => void;
  isSaving: boolean;
  lessonId: string;
}

interface ToolbarItem {
  label: string;
  icon: React.ReactNode;
  before: string;
  after: string;
  color: string;
  tooltip: string;
}

const TOOLBAR_ITEMS: ToolbarItem[] = [
  {
    label: "H2",
    icon: <Type className="w-4 h-4" />,
    before: "\n## ",
    after: "\n",
    color: "text-slate-700 hover:bg-slate-100",
    tooltip: "Tiêu đề mục (##)",
  },
  {
    label: "Math",
    icon: <Sigma className="w-4 h-4" />,
    before: "[math: ",
    after: "]",
    color: "text-blue-700 hover:bg-blue-50",
    tooltip: "Công thức toán [math: ...]",
  },
  {
    label: "Highlight",
    icon: <Highlighter className="w-4 h-4" />,
    before: "[highlight: ",
    after: "]",
    color: "text-amber-700 hover:bg-amber-50",
    tooltip: "Đánh dấu nổi bật [highlight: ...]",
  },
  {
    label: "Warning",
    icon: <AlertTriangle className="w-4 h-4" />,
    before: "\n[warning: ",
    after: "]\n",
    color: "text-red-700 hover:bg-red-50",
    tooltip: "Cảnh báo [warning: ...]",
  },
  {
    label: "Tip",
    icon: <Lightbulb className="w-4 h-4" />,
    before: "\n[tip: ",
    after: "]\n",
    color: "text-emerald-700 hover:bg-emerald-50",
    tooltip: "Mẹo hay [tip: ...]",
  },
  {
    label: "Mentor",
    icon: <MessageSquare className="w-4 h-4" />,
    before: "\n[mentor_note: ",
    after: "]\n",
    color: "text-indigo-700 hover:bg-indigo-50",
    tooltip: "Lời mentor [mentor_note: ...]",
  },
  {
    label: "Bảng",
    icon: <Table2 className="w-4 h-4" />,
    before:
      "\n[add_table: Tiêu đề bảng | Cột 1 | Cột 2 | Cột 3\nDòng 1 | Giá trị | Giá trị | Giá trị\nDòng 2 | Giá trị | Giá trị | Giá trị",
    after: "]\n",
    color: "text-cyan-700 hover:bg-cyan-50",
    tooltip: "Bảng dữ liệu [add_table: ...]",
  },
  {
    label: "Hình",
    icon: <ImageIcon className="w-4 h-4" />,
    before:
      "\n[add_img: Mục đích minh họa | Mô tả hình | chi tiết các phần tử | nhãn1, nhãn2 | minimalist_math_hsa | nền trắng, 16:9",
    after: "]\n",
    color: "text-violet-700 hover:bg-violet-50",
    tooltip: "Hình minh họa SVG [add_img: ...]",
  },
  {
    label: "Checkpoint",
    icon: <CheckSquare className="w-4 h-4" />,
    before: "\n[checkpoint: chk_lesson_id_01 | instant_feedback",
    after: "]\n",
    color: "text-green-700 hover:bg-green-50",
    tooltip: "Câu hỏi kiểm tra [checkpoint: ...]",
  },
  {
    label: "Lỗi hay gặp",
    icon: <XCircle className="w-4 h-4" />,
    before: "\n[common_mistake: Mô tả sai lầm | Cách sửa",
    after: "]\n",
    color: "text-rose-700 hover:bg-rose-50",
    tooltip: "Lỗi thường gặp [common_mistake: ...]",
  },
  {
    label: "Reveal",
    icon: <ChevronDown className="w-4 h-4" />,
    before: "\n[reveal: Tiêu đề khối kiểm chứng | \nNội dung chi tiết ở đây...",
    after: "]\n",
    color: "text-indigo-600 hover:bg-indigo-50",
    tooltip: "Khối kiểm chứng thu phóng [reveal: ...]",
  },
  {
    label: "Casio",
    icon: <Calculator className="w-4 h-4" />,
    before:
      "\n[casio_steps: UNVERIFIED | Mục đích | Bước 1 | Bước 2 | Bước 3",
    after: "]\n",
    color: "text-slate-600 hover:bg-slate-50",
    tooltip: "Hướng dẫn bấm máy [casio_steps: ...]",
  },
  {
    label: "Bài tiếp",
    icon: <ArrowRight className="w-4 h-4" />,
    before: "\n[next_lesson: lesson_id_here | Mô tả bài kế tiếp",
    after: "]\n",
    color: "text-teal-700 hover:bg-teal-50",
    tooltip: "Liên kết bài kế tiếp [next_lesson: ...]",
  },
];

export function LessonEditorToolbar({ onInsertTag, onSave, isSaving, lessonId }: ToolbarProps) {
  return (
    <div className="flex items-center gap-1 flex-wrap bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-xs">
      {/* Save Button */}
      <button
        type="button"
        onClick={onSave}
        disabled={isSaving}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors mr-2 cursor-pointer"
        title="Lưu (Ctrl+S)"
      >
        <Save className="w-3.5 h-3.5" />
        {isSaving ? "Đang lưu..." : "Lưu"}
      </button>

      {/* Preview Link */}
      <a
        href={`/courses/so-do-v-l2`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors mr-2 cursor-pointer"
        title="Xem trước toàn trang (tab mới)"
      >
        <ExternalLink className="w-3.5 h-3.5" />
        Xem trang
      </a>

      {/* Divider */}
      <div className="w-px h-6 bg-slate-200 mx-1" />

      {/* Tag Insertion Buttons */}
      {TOOLBAR_ITEMS.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onInsertTag(item.before, item.after)}
          className={`flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${item.color}`}
          title={item.tooltip}
        >
          {item.icon}
          <span className="hidden xl:inline">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
