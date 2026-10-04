"use client";

import React from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Layers, 
  BarChart3, 
  BookMarked, 
  ArrowRight, 
  Sparkles, 
  Clock, 
  Target, 
  TrendingUp, 
  Repeat, 
  CheckCircle2, 
  Cpu, 
  Compass, 
  Zap, 
  Check
} from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function BentoPillarsShowcase() {
  return (
    <section id="pillars-section" className="space-y-8 scroll-mt-20">
      {/* Section Header */}
      <ScrollReveal direction="up" delay={0.05}>
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider border border-blue-200/80">
            <Layers className="w-3.5 h-3.5 text-blue-600" />
            <span>Hệ Sinh Thái Khảo Thí Toàn Diện</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
            3 Trụ Cột Tạo Nên Điểm Số 110+ HSA
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Không học dàn trải vô định. HSA Master vận hành trên 3 trụ cột khoa học: Mô phỏng chuẩn xác phòng thi, chẩn đoán đúng điểm nghẽn năng lực và thu hồi điểm số qua cơ chế lặp lại ngắt quãng.
          </p>
        </div>
      </ScrollReveal>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ============================================================== */}
        {/* CARD 1: PHÒNG THI CHUẨN 150 CÂU (Lg: 7 cols)                   */}
        {/* ============================================================== */}
        <ScrollReveal direction="up" delay={0.08} className="lg:col-span-7 flex flex-col">
          <div className="h-full bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between space-y-6 group">
          {/* Subtle Ambient Light */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

          <div className="space-y-4 relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 font-mono text-xs font-bold border border-blue-400/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                TRỤ CỘT 01 · EXAM ENGINE
              </span>
              <span className="text-xs font-mono text-slate-400">150 câu · 195 phút</span>
            </div>

            <div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Phòng Thi Khảo Thí Chuẩn Ma Trận 2026
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                Tái hiện 100% không gian thi thật của ĐHQGHN với 3 phần độc lập, kiểm soát thời gian nghiêm ngặt, bảng màu chuyển câu tức thì và lưu trữ bài thi tự động chống mất dữ liệu khi rớt mạng.
              </p>
            </div>

            {/* Micro feature pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
                <div className="text-[11px] font-mono text-blue-300 font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-blue-400" />
                  PHẦN 1: 75 PHÚT
                </div>
                <div className="text-xs font-bold text-white">50 câu Toán học</div>
                <div className="text-[10px] text-slate-400">Tư duy Định lượng</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
                <div className="text-[11px] font-mono text-indigo-300 font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-indigo-400" />
                  PHẦN 2: 60 PHÚT
                </div>
                <div className="text-xs font-bold text-white">50 câu Ngữ văn</div>
                <div className="text-[10px] text-slate-400">Tư duy Định tính</div>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md space-y-1">
                <div className="text-[11px] font-mono text-purple-300 font-semibold flex items-center gap-1">
                  <Clock className="w-3 h-3 text-purple-400" />
                  PHẦN 3: 60 PHÚT
                </div>
                <div className="text-xs font-bold text-white">50 câu Tự chọn</div>
                <div className="text-[10px] text-slate-400">KHTN / KHXH / Anh</div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
            <span className="text-xs text-slate-400 flex items-center gap-1.5 self-start sm:self-auto">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Chấm điểm tự động theo thang 150
            </span>

            <Link
              href="/exams"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md shadow-blue-600/30"
            >
              <span>Vào xem kho đề thi</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        </ScrollReveal>

        {/* ============================================================== */}
        {/* CARD 2: CHẨN ĐOÁN LỖ HỔNG & TARGET READINESS (Lg: 5 cols)       */}
        {/* ============================================================== */}
        <ScrollReveal direction="up" delay={0.16} className="lg:col-span-5 flex flex-col">
          <div className="h-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-6 group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-mono text-xs font-bold border border-indigo-200/60">
                  <Target className="w-3 h-3 text-indigo-600" />
                  TRỤ CỘT 02 · CHẨN ĐOÁN
                </span>
                <span className="text-xs font-bold text-indigo-600">Target 110+</span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                  Chẩn Đoán Năng Lực & Dự Báo Điểm Số
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Hệ thống tự động bóc tách từng nhóm kỹ năng, chỉ rõ bạn đang mất điểm ở phần nào (Cực trị hàm số, Hình không gian hay Đọc hiểu văn bản).
                </p>
              </div>

              {/* Visual Competency Breakdown Bars */}
              <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Tư duy Định lượng (Toán)</span>
                    <span className="font-mono font-bold text-blue-600">78%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: "78%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Tư duy Định tính (Văn)</span>
                    <span className="font-mono font-bold text-indigo-600">64%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full rounded-full" style={{ width: "64%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-semibold text-slate-700">
                    <span>Phần Tự Chọn (Tiếng Anh/KHTN)</span>
                    <span className="font-mono font-bold text-emerald-600">82%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: "82%" }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Chỉ ra việc cần làm tiếp theo
              </span>
              <Link
                href="/dashboard"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
              >
                <span>Xem bảng tiến độ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* ============================================================== */}
        {/* CARD 3: SỔ LỖI SAI SPACED REPETITION (Lg: 6 cols)               */}
        {/* ============================================================== */}
        <ScrollReveal direction="up" delay={0.12} className="lg:col-span-6 flex flex-col">
          <div className="h-full bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-6 group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 font-mono text-xs font-bold border border-emerald-200/60">
                  <Repeat className="w-3 h-3 text-emerald-600" />
                  TRỤ CỘT 03 · SPACED REPETITION
                </span>
                <span className="text-xs font-mono text-emerald-600 font-bold">Ngày 1 → 3 → 7</span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight group-hover:text-emerald-700 transition-colors">
                  Sổ Lỗi Sai Thông Minh: Không Vấp Ngã 2 Lần
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Mọi câu làm sai trong bài thi đều được tự động gom vào sổ theo dõi kèm nguyên nhân sai sót. Thuật toán lặp lại ngắt quãng nhắc lịch làm lại cho đến khi thành thạo 100%.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/60">
                  <div className="text-base font-black text-emerald-700 font-mono">1 Ngày</div>
                  <div className="text-[10px] text-emerald-800 font-medium mt-0.5">Khắc phục ngay</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/60">
                  <div className="text-base font-black text-emerald-700 font-mono">3 Ngày</div>
                  <div className="text-[10px] text-emerald-800 font-medium mt-0.5">Củng cố trí nhớ</div>
                </div>
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/60">
                  <div className="text-base font-black text-emerald-700 font-mono">7 Ngày</div>
                  <div className="text-[10px] text-emerald-800 font-medium mt-0.5">Thành thạo vĩnh viễn</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Chuyển hóa câu sai thành điểm số
              </span>
              <Link
                href="/mistakes"
                className="text-xs font-bold text-emerald-600 hover:text-emerald-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
              >
                <span>Vào sổ lỗi sai</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* ============================================================== */}
        {/* CARD 4: PHƯƠNG PHÁP ĐỘC QUYỀN SƠ ĐỒ V (Lg: 6 cols)              */}
        {/* ============================================================== */}
        <ScrollReveal direction="up" delay={0.2} className="lg:col-span-6 flex flex-col">
          <div className="h-full bg-gradient-to-br from-indigo-50/80 via-white to-white border border-indigo-200/80 rounded-3xl p-6 sm:p-8 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-6 group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 font-mono text-xs font-bold border border-indigo-200">
                  <Zap className="w-3 h-3 text-indigo-600" />
                  VŨ KHÍ ĐẶC BIỆT · TƯ DUY TỐC ĐỘ
                </span>
                <span className="text-xs font-mono text-indigo-700 font-bold">Dưới 60s/câu</span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                  Chuyên Đề Sơ Đồ V & Tối Ưu Casio Thực Chiến
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  <MathText text="Phương pháp giải quyết dứt điểm các bài toán cực trị hàm hợp $f(u(x))$ và đồ thị biến đổi $|f(x)|$. Rút ngắn thời gian giải từ 10 phút xuống còn dưới 1 phút." />
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-indigo-100 space-y-1.5 text-xs text-slate-700">
                <div className="font-bold text-indigo-900 flex items-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                  Hiệu quả thực chiến đã kiểm chứng:
                </div>
                <ul className="space-y-1 text-[11px]">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-indigo-600 shrink-0" />
                    <span>Quy trình 2 cửa đọc mốc cực trị không sai sót</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3 h-3 text-indigo-600 shrink-0" />
                    <span>Xử lý triệt để bẫy điểm tiếp xúc đáy & nghiệm kép</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-indigo-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                5 bài học cô đọng 5–8 phút
              </span>
              <Link
                href="/courses/so-do-v-l1"
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
              >
                <span>Học chuyên đề ngay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
