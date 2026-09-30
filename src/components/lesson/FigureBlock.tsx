"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";

interface FigureBlockProps {
  purpose: string;
  subject: string;
  elements?: string[];
  labels?: string[];
  style?: string;
  constraints?: string;
}

export const FigureBlock: React.FC<FigureBlockProps> = ({
  purpose,
  subject,
  elements,
  labels,
  style = "minimalist_math_hsa",
  constraints,
}) => {
  const lowerSub = (subject + " " + purpose).toLowerCase();

  // Mapping subject & purpose to compiled TikZ SVG vector
  let svgSrc = "/tikz/l3_parabol_y1_y3.svg";

  if (
    lowerSub.includes("hai thứ tự khoác áo") ||
    (lowerSub.includes("thứ tự") && lowerSub.includes("giá trị tuyệt đối")) ||
    lowerSub.includes("f(|u|)") && lowerSub.includes("|f(u)|")
  ) {
    svgSrc = "/tikz/l5_two_orders.svg";
  } else if (
    lowerSub.includes("đếm trên parabol u với ba đường ngang") ||
    (lowerSub.includes("ba đường ngang") && lowerSub.includes("parabol"))
  ) {
    svgSrc = "/tikz/l5_parabol_three_lines.svg";
  } else if (
    lowerSub.includes("vì sao phải gấp") ||
    lowerSub.includes("so sánh f gốc và f đã gấp") ||
    (lowerSub.includes("so sánh f gốc") && lowerSub.includes("chữ w"))
  ) {
    svgSrc = "/tikz/l5_compare_f_and_F.svg";
  } else if (
    lowerSub.includes("ba nguồn cực trị") ||
    lowerSub.includes("nguồn a: u'(x)") ||
    lowerSub.includes("nguồn c: u(x) = z_j") ||
    (lowerSub.includes("ba nguồn") && lowerSub.includes("tuyệt đối"))
  ) {
    svgSrc = "/tikz/l4_three_sources.svg";
  } else if (
    lowerSub.includes("ví dụ mẫu ba nguồn") ||
    (lowerSub.includes("x² - 1") && lowerSub.includes("nguồn")) ||
    (lowerSub.includes("y = 0") && lowerSub.includes("y = -1") && lowerSub.includes("y = 1"))
  ) {
    svgSrc = "/tikz/l4_parabol_three_sources.svg";
  } else if (
    lowerSub.includes("bẫy đếm trùng") ||
    lowerSub.includes("đếm ở a, gạch ở c") ||
    lowerSub.includes("đỉnh parabol") && lowerSub.includes("bẫy")
  ) {
    svgSrc = "/tikz/l4_double_count_trap.svg";
  } else if (
    lowerSub.includes("hai trục số song song") ||
    lowerSub.includes("phép thế mốc") ||
    lowerSub.includes("t = 2x + 1")
  ) {
    svgSrc = "/tikz/l3_milestone_recovery.svg";
  } else if (
    lowerSub.includes("hậu quả quên thế mốc") ||
    lowerSub.includes("sai cao độ y=0") ||
    (lowerSub.includes("y=0") && lowerSub.includes("y=1"))
  ) {
    svgSrc = "/tikz/l3_parabol_y0_y1_trap.svg";
  } else if (
    lowerSub.includes("y=1 và y=3") ||
    lowerSub.includes("y=1, y=3") ||
    lowerSub.includes("sau khi đã thế mốc")
  ) {
    svgSrc = "/tikz/l3_parabol_y1_y3.svg";
  } else if (
    lowerSub.includes("chuỗi hộp đen") ||
    (lowerSub.includes("ba khối hộp") && lowerSub.includes("x^3")) ||
    lowerSub.includes("nhánh phương trình bên dưới")
  ) {
    svgSrc = "/tikz/l1_black_box.svg";
  } else if (
    lowerSub.includes("hai cánh cửa") ||
    lowerSub.includes("phân nhánh từ phương trình tích") ||
    lowerSub.includes("tích đạo hàm mở ra") ||
    lowerSub.includes("tách hai họ phương trình")
  ) {
    svgSrc = "/tikz/l1_two_doors.svg";
  } else if (
    lowerSub.includes("hộp đen") ||
    lowerSub.includes("sơ đồ luồng ba khối") ||
    lowerSub.includes("ba khối ngang")
  ) {
    svgSrc = "/tikz/l2_black_box.svg";
  } else if (
    lowerSub.includes("mũi tên chữ v") ||
    lowerSub.includes("mũi tên màu xanh lá chụm xuống dạng chữ v")
  ) {
    svgSrc = "/tikz/l2_vdiagram_arrows.svg";
  } else if (
    lowerSub.includes("bẫy tiếp xúc") ||
    lowerSub.includes("chỗ chạm phải loại") ||
    (lowerSub.includes("x²-1") && lowerSub.includes("y=-1"))
  ) {
    svgSrc = "/tikz/l2_tangency_trap.svg";
  } else if (
    lowerSub.includes("u(x)=x² cùng hai đường ngang") ||
    (lowerSub.includes("y=1") && lowerSub.includes("y=4"))
  ) {
    svgSrc = "/tikz/l2_parabol_y1_y4.svg";
  }

  return (
    <figure className="my-8 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
      {/* Header bar: Clean icon & subject title only */}
      <div className="flex items-center px-5 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200/80 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2.5 font-bold text-slate-800 dark:text-slate-200">
          <ImageIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-bold">Hình minh họa: {subject}</span>
        </div>
      </div>

      {/* SVG Canvas: Spacious, centered, large & high resolution */}
      <div className="w-full bg-white dark:bg-slate-900 flex items-center justify-center p-4 sm:p-8">
        <img
          src={svgSrc}
          alt={subject}
          className="w-full max-w-[740px] h-auto object-contain drop-shadow-xs select-none transition-all"
          loading="eager"
        />
      </div>

      {/* Caption bar */}
      <figcaption className="px-5 py-3 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
        <span className="font-bold text-slate-900 dark:text-slate-100 shrink-0">Mục đích:</span>
        <span className="leading-relaxed">{purpose}</span>
      </figcaption>
    </figure>
  );
};
