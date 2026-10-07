"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  BrainCircuit, 
  ShieldAlert, 
  Clock, 
  Zap, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  Sparkles
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";

export function HsaAutopsyHeroSpotlight() {
  const [activeArchetype, setActiveArchetype] = useState<"TRAP" | "PACING" | "HESITATION" | "GAP">("TRAP");

  const archetypeData = {
    TRAP: {
      badge: "TỬ HUYỆT 01 · BẪY GÀI ĐHQGHN",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      title: "Sập bẫy điều kiện xác định & từ khóa phủ định",
      scenario: "Tìm tập xác định của $y = \\log_3(x^2 - 4x + 3)$",
      pitfall: "64% thí sinh chọn nhầm phương án có dấu ngoặc vuông $[1; 3]$ vì quên điều kiện $u > 0$ của hàm logarit.",
      antidote: "Liều vắc-xin 3 câu đặc trị phản xạ phân biệt điều kiện $> 0$ và $\\ge 0$ ngay sau bài thi.",
      evidence: "Đáp án chọn: B (Bẫy) | Đáp án đúng: A",
    },
    PACING: {
      badge: "TỬ HUYỆT 02 · NGHẼN NHỊP ĐỘ THỜI GIAN",
      badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      title: "Sa lầy thời gian (Time Sink) & Đánh bừa cuối giờ (Panic Rush)",
      scenario: "Câu 18/50 phần Tư duy Định lượng: Cực trị hàm hợp chứa dấu giá trị tuyệt đối $|f(x)|$",
      pitfall: "Thí sinh dành tới 3 phút 45 giây (vượt 150% chuẩn 90s) để giải câu khó, dẫn tới thiếu 12 phút ở 8 câu cuối.",
      antidote: "Biểu đồ nhiệt phát hiện chính xác số giây bị thiêu rụi vô ích và rèn chiến thuật buông bỏ đúng thời điểm.",
      evidence: "Thời gian làm: 225s / Chuẩn: 90s (Thiêu rụi 135s)",
    },
    HESITATION: {
      badge: "TỬ HUYỆT 03 · DAO ĐỘNG TÂM LÝ",
      badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
      title: "Tự hủy trực giác đúng (Đổi đáp án Đúng → Sai)",
      scenario: "Câu 34: Phát biểu nào sau đây là KHÔNG đúng về dao động điều hòa?",
      pitfall: "Thí sinh ban đầu đã bấm chọn phương án đúng A, nhưng sau đó đọc lại, hoang mang và tự sửa sang phương án sai C.",
      antidote: "Ghi nhận toàn bộ hành trình đổi đáp án (Trail) và huấn luyện độ tự tin định lượng để chấm dứt tình trạng tự trừ điểm.",
      evidence: "Lịch sử bấm: A → B → C (Đổi từ Đúng sang Sai)",
    },
    GAP: {
      badge: "TỬ HUYỆT 04 · HỔNG KIẾN THỨC NỀN THEO DAG",
      badgeClass: "bg-[#EEF8FF] text-[#005fff] border-[#DBE7F8]",
      title: "Truy vết lỗ hổng tiền đề theo Đồ thị Tri thức (Skill Taxonomy)",
      scenario: "Sai liên tiếp dạng bài: 'Cực trị của hàm số $y = f(u(x))$'",
      pitfall: "Không phải vì chưa biết công thức sơ đồ V, mà vì rỗng kiến thức gốc về 'Bảng xét dấu đạo hàm đơn điệu'.",
      antidote: "Hệ thống tự động kích hoạt lộ trình học đảo ngược (Backtracking), vá dứt điểm bài học gốc trước khi thi thử lại.",
      evidence: "Lỗ hổng gốc: QUANT_FUNC_MONOTONICITY (Tính đơn điệu)",
    },
  };

  const current = archetypeData[activeArchetype];

  return (
    <section id="autopsy-spotlight" className="scroll-mt-20 relative">
      <div className="relative group">
        {/* Ambient Glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-[#5fbfff]/20 to-[#3b82f6]/20 blur-2xl opacity-75 group-hover:opacity-100 transition duration-500 rounded-[28px] pointer-events-none" />

        <div className="relative bg-[#F8FAFF]/95 backdrop-blur-xl rounded-[24px] p-6 sm:p-10 border border-[#EAEDF4] shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] text-[#0F1730] overflow-hidden space-y-8 transition-all hover:border-[#DBE7F8]">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#EAEDF4]">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] border border-[#DBE7F8] text-xs font-bold uppercase tracking-wider">
                <BrainCircuit className="w-3.5 h-3.5 text-[#005fff]" />
                <span>TÍNH NĂNG ĐỘC BẢN KHẢO THÍ 2026</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.035em] text-[#0F1730] leading-tight">
                HSA Exam Autopsy™: Hệ Thống Khám Nghiệm Tử Huyệt Bài Thi
              </h2>
              <p className="text-xs sm:text-sm text-[#405F7F] leading-relaxed">
                Đừng chỉ dừng lại ở việc biết mình được bao nhiêu điểm. Thuật toán phân tích hành vi độc quyền của HSA Master giải phẫu chính xác <strong>vì sao bạn mất điểm</strong> và tiêm vắc-xin miễn nhiễm bẫy đề trong 3 phút.
              </p>
            </div>

            <Link
              href="/exams"
              className="px-6 py-3 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105 self-start md:self-auto shrink-0 cursor-pointer"
            >
              <span>Trải Nghiệm Khám Nghiệm Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Interactive 4 Archetypes Selector Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveArchetype("TRAP")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "TRAP"
                  ? "bg-white border-rose-300 shadow-xs text-[#0F1730]"
                  : "bg-white/60 border-[#EAEDF4] text-[#526180] hover:bg-white hover:text-[#0F1730]"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-rose-600">
                  <ShieldAlert className="w-3.5 h-3.5" /> Tử Huyệt 01
                </span>
                {activeArchetype === "TRAP" && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate text-[#0F1730]">Bẫy Gài Đề Thi</div>
              <div className="text-[11px] text-[#526180] mt-0.5 truncate">Quên ĐK, đảo dấu, từ phủ định</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveArchetype("PACING")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "PACING"
                  ? "bg-white border-amber-300 shadow-xs text-[#0F1730]"
                  : "bg-white/60 border-[#EAEDF4] text-[#526180] hover:bg-white hover:text-[#0F1730]"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-amber-600">
                  <Clock className="w-3.5 h-3.5" /> Tử Huyệt 02
                </span>
                {activeArchetype === "PACING" && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate text-[#0F1730]">Nghẽn Nhịp Độ Giờ</div>
              <div className="text-[11px] text-[#526180] mt-0.5 truncate">Time Sink & Panic Rush</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveArchetype("HESITATION")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "HESITATION"
                  ? "bg-white border-blue-300 shadow-xs text-[#0F1730]"
                  : "bg-white/60 border-[#EAEDF4] text-[#526180] hover:bg-white hover:text-[#0F1730]"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-[#005fff]">
                  <Zap className="w-3.5 h-3.5" /> Tử Huyệt 03
                </span>
                {activeArchetype === "HESITATION" && <span className="w-2 h-2 rounded-full bg-[#005fff] animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate text-[#0F1730]">Dao Động Đúng → Sai</div>
              <div className="text-[11px] text-[#526180] mt-0.5 truncate">Tự hủy trực giác ban đầu</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveArchetype("GAP")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "GAP"
                  ? "bg-white border-blue-300 shadow-xs text-[#0F1730]"
                  : "bg-white/60 border-[#EAEDF4] text-[#526180] hover:bg-white hover:text-[#0F1730]"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-[#005fff]">
                  <Activity className="w-3.5 h-3.5" /> Tử Huyệt 04
                </span>
                {activeArchetype === "GAP" && <span className="w-2 h-2 rounded-full bg-[#005fff] animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate text-[#0F1730]">Hổng Kiến Thức DAG</div>
              <div className="text-[11px] text-[#526180] mt-0.5 truncate">Thiếu kỹ năng tiền đề</div>
            </button>
          </div>

          {/* Active Diagnostic Preview Card */}
          <div className="bg-white rounded-2xl p-5 sm:p-7 border border-[#EAEDF4] space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAEDF4]">
              <div className="flex items-center gap-2.5">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${current.badgeClass}`}>
                  {current.badge}
                </span>
                <span className="text-xs text-[#526180]">Khám nghiệm hành vi thời gian thực</span>
              </div>
              <div className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {current.evidence}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-lg sm:text-xl font-bold text-[#0F1730] leading-snug">
                  {current.title}
                </h3>
                <div className="p-4 rounded-xl bg-[#F8FAFF] border border-[#EAEDF4] text-xs sm:text-sm text-[#0F1730]">
                  <span className="text-[#526180] block mb-1 font-semibold">Tình huống thực tế:</span>
                  <MathText text={current.scenario} />
                </div>
                <div className="text-xs sm:text-sm text-[#405F7F] leading-relaxed">
                  <strong className="text-rose-600 font-bold">Căn nguyên thất bại:</strong>{" "}
                  <MathText text={current.pitfall} />
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#EEF8FF] p-5 rounded-2xl border border-[#DBE7F8] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#005fff]">
                  <Sparkles className="w-4 h-4 text-[#005fff]" />
                  Liều Vắc-Xin 3 Câu Đặc Trị
                </div>
                <div className="text-xs text-[#405F7F] leading-relaxed">
                  <MathText text={current.antidote} />
                </div>
                <div className="pt-2">
                  <Link
                    href="/exams"
                    className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105"
                  >
                    <span>Xem Báo Cáo Giải Phẫu Mẫu</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-[#526180] font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#005fff] shrink-0" />
              <span>Ghi nhận thời gian từng câu âm thầm (Zero Lag)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#005fff] shrink-0" />
              <span>Bản đồ nhiệt nhịp độ 150 câu chuẩn ĐHQGHN</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#005fff] shrink-0" />
              <span>Tự động gỡ lỗi trong Sổ lỗi sau khi đạt 3/3</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
