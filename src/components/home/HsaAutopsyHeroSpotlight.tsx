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
  Flame,
  HelpCircle,
  Sparkles
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";

export function HsaAutopsyHeroSpotlight() {
  const [activeArchetype, setActiveArchetype] = useState<"TRAP" | "PACING" | "HESITATION" | "GAP">("TRAP");

  const archetypeData = {
    TRAP: {
      badge: "🎯 BẪY GÀI ĐHQGHN",
      badgeClass: "bg-rose-500/20 text-rose-300 border-rose-400/40",
      title: "Sập bẫy điều kiện xác định & từ khóa phủ định",
      scenario: "Tìm tập xác định của $y = \\log_3(x^2 - 4x + 3)$",
      pitfall: "64% thí sinh chọn nhầm phương án có dấu ngoặc vuông $[1; 3]$ vì quên điều kiện $u > 0$ của hàm logarit.",
      antidote: "Liều vắc-xin 3 câu đặc trị phản xạ phân biệt điều kiện $> 0$ và $\\ge 0$ ngay sau bài thi.",
      evidence: "Đáp án chọn: B (Bẫy) | Đáp án đúng: A",
    },
    PACING: {
      badge: "⏱️ NGHẼN NHỊP ĐỘ THỜI GIAN",
      badgeClass: "bg-amber-500/20 text-amber-300 border-amber-400/40",
      title: "Sa lầy thời gian (Time Sink) & Đánh bừa cuối giờ (Panic Rush)",
      scenario: "Câu 18/50 phần Tư duy Định lượng: Cực trị hàm hợp chứa dấu giá trị tuyệt đối $|f(x)|$",
      pitfall: "Thí sinh dành tới 3 phút 45 giây (vượt 150% chuẩn 90s) để giải câu khó, dẫn tới thiếu 12 phút ở 8 câu cuối.",
      antidote: "Biểu đồ nhiệt phát hiện chính xác số giây bị thiêu rụi vô ích và rèn chiến thuật buông bỏ đúng thời điểm.",
      evidence: "Thời gian làm: 225s / Chuẩn: 90s (Thiêu rụi 135s)",
    },
    HESITATION: {
      badge: "⚡ DAO ĐỘNG TÂM LÝ",
      badgeClass: "bg-purple-500/20 text-purple-300 border-purple-400/40",
      title: "Tự hủy trực giác đúng (Đổi đáp án Đúng → Sai)",
      scenario: "Câu 34: Phát biểu nào sau đây là KHÔNG đúng về dao động điều hòa?",
      pitfall: "Thí sinh ban đầu đã bấm chọn phương án đúng A, nhưng sau đó đọc lại, hoang mang và tự sửa sang phương án sai C.",
      antidote: "Ghi nhận toàn bộ hành trình đổi đáp án (Trail) và huấn luyện độ tự tin định lượng để chấm dứt tình trạng tự trừ điểm.",
      evidence: "Lịch sử bấm: A → B → C (Đổi từ Đúng sang Sai)",
    },
    GAP: {
      badge: "🧬 HỔNG KIẾN THỨC NỀN THEO DAG",
      badgeClass: "bg-blue-500/20 text-blue-300 border-blue-400/40",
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
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl text-white relative overflow-hidden">
        
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-8">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
                <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
                <span>TÍNH NĂNG ĐỘC BẢN KHẢO THÍ 2026</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white leading-tight">
                HSA Exam Autopsy™: Hệ Thống Khám Nghiệm Tử Huyệt Bài Thi
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                Đừng chỉ dừng lại ở việc biết mình được bao nhiêu điểm. Thuật toán phân tích hành vi độc quyền của HSA Master giải phẫu chính xác <strong>vì sao bạn mất điểm</strong> và tiêm vắc-xin miễn nhiễm bẫy đề trong 3 phút.
              </p>
            </div>

            <Link
              href="/exams"
              className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/30 hover:shadow-xl self-start md:self-auto shrink-0 group cursor-pointer"
            >
              <span>Trải Nghiệm Khám Nghiệm Ngay</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Interactive 4 Archetypes Selector Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveArchetype("TRAP")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "TRAP"
                  ? "bg-slate-800/90 border-rose-500/80 shadow-md shadow-rose-500/10 text-white"
                  : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-rose-400">
                  <ShieldAlert className="w-3.5 h-3.5" /> Tử Huyệt 01
                </span>
                {activeArchetype === "TRAP" && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate">Bẫy Gài Đề Thi</div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">Quên ĐK, đảo dấu, từ phủ định</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveArchetype("PACING")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "PACING"
                  ? "bg-slate-800/90 border-amber-500/80 shadow-md shadow-amber-500/10 text-white"
                  : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-amber-400">
                  <Clock className="w-3.5 h-3.5" /> Tử Huyệt 02
                </span>
                {activeArchetype === "PACING" && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate">Nghẽn Nhịp Độ Giờ</div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">Time Sink & Panic Rush</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveArchetype("HESITATION")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "HESITATION"
                  ? "bg-slate-800/90 border-purple-500/80 shadow-md shadow-purple-500/10 text-white"
                  : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-purple-400">
                  <Zap className="w-3.5 h-3.5" /> Tử Huyệt 03
                </span>
                {activeArchetype === "HESITATION" && <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate">Dao Động Đúng → Sai</div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">Tự hủy trực giác ban đầu</div>
            </button>

            <button
              type="button"
              onClick={() => setActiveArchetype("GAP")}
              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                activeArchetype === "GAP"
                  ? "bg-slate-800/90 border-blue-500/80 shadow-md shadow-blue-500/10 text-white"
                  : "bg-slate-900/50 border-slate-800 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-bold flex items-center gap-1.5 text-blue-400">
                  <Activity className="w-3.5 h-3.5" /> Tử Huyệt 04
                </span>
                {activeArchetype === "GAP" && <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />}
              </div>
              <div className="font-bold text-xs sm:text-sm truncate">Hổng Kiến Thức DAG</div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">Thiếu kỹ năng tiền đề</div>
            </button>
          </div>

          {/* Active Diagnostic Preview Card */}
          <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl p-5 sm:p-7 border border-slate-800 space-y-5 animate-in fade-in duration-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border ${current.badgeClass}`}>
                  {current.badge}
                </span>
                <span className="text-xs text-slate-400">Khám nghiệm hành vi thời gian thực</span>
              </div>
              <div className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-800/60">
                {current.evidence}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-lg sm:text-xl font-bold text-white leading-snug">
                  {current.title}
                </h3>
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm text-slate-300 font-mono">
                  <span className="text-slate-500 block mb-1">Tình huống thực tế:</span>
                  <MathText text={current.scenario} />
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  <strong className="text-rose-400 font-bold">Căn nguyên thất bại:</strong> {current.pitfall}
                </p>
              </div>

              <div className="lg:col-span-5 bg-gradient-to-br from-blue-950/40 via-indigo-950/30 to-slate-900 p-5 rounded-2xl border border-blue-900/40 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-300">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  Liều Vắc-Xin 3 Câu Đặc Trị
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {current.antidote}
                </p>
                <div className="pt-2">
                  <Link
                    href="/exams"
                    className="w-full py-2.5 px-4 rounded-xl bg-blue-600/90 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
                  >
                    <span>Xem Báo Cáo Giải Phẫu Mẫu</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Indicators */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Ghi nhận thời gian từng câu âm thầm (Zero Lag)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Bản đồ nhiệt nhịp độ 150 câu chuẩn ĐHQGHN</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
              <span>Tự động gỡ lỗi trong Sổ lỗi sau khi đạt 3/3</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
