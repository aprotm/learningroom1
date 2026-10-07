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
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] text-xs font-bold uppercase tracking-wider border border-[#DBE7F8]">
            <Layers className="w-3.5 h-3.5 text-[#005fff]" />
            <span>Hệ Sinh Thái Khảo Thí Toàn Diện</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F1730] tracking-[-0.035em]">
            3 Trụ Cột Tạo Nên Điểm Số 110+ HSA
          </h2>
          <p className="text-xs sm:text-sm text-[#405F7F] max-w-2xl mx-auto leading-relaxed">
            Không học dàn trải vô định. HSA Master vận hành trên 3 trụ cột khoa học: Mô phỏng chuẩn xác phòng thi, chẩn đoán đúng điểm nghẽn năng lực và thu hồi điểm số qua cơ chế lặp lại ngắt quãng.
          </p>
        </div>
      </ScrollReveal>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* ============================================================== */}
        {/* CARD 1: PHÒNG THI CHUẨN 150 CÂU (Lg: 7 cols) — 9study Soft Look */}
        {/* ============================================================== */}
        <ScrollReveal direction="up" delay={0.08} className="lg:col-span-7 flex flex-col">
          <div className="relative h-full group">
            {/* Ambient Blue Glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#5fbfff]/20 to-[#3b82f6]/20 blur-2xl opacity-70 group-hover:opacity-100 transition duration-500 rounded-[28px] pointer-events-none" />

            <div className="relative h-full bg-[#F8FAFF]/95 backdrop-blur-xl text-[#0F1730] rounded-[24px] p-6 sm:p-8 border border-[#EAEDF4] shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] flex flex-col justify-between space-y-6 transition-all duration-300 hover:border-[#DBE7F8]">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] text-xs font-bold border border-[#DBE7F8]">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    TRỤ CỘT 01 · EXAM ENGINE
                  </span>
                  <span className="text-xs font-semibold text-[#526180]">150 câu · 195 phút</span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-[#0F1730] tracking-[-0.035em]">
                    Phòng Thi Khảo Thí Chuẩn Ma Trận 2026
                  </h3>
                  <p className="text-xs sm:text-sm text-[#405F7F] mt-2 leading-relaxed">
                    Tái hiện 100% không gian thi thật của ĐHQGHN với 3 phần độc lập, kiểm soát thời gian nghiêm ngặt, bảng màu chuyển câu tức thì và lưu trữ bài thi tự động chống mất dữ liệu khi rớt mạng.
                  </p>
                </div>

                {/* Micro feature pills */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] shadow-2xs space-y-1">
                    <div className="text-[11px] text-[#005fff] font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#005fff]" />
                      PHẦN 1: 75 PHÚT
                    </div>
                    <div className="text-xs font-bold text-[#0F1730]">50 câu Toán học</div>
                    <div className="text-[10px] text-[#526180]">Tư duy Định lượng</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] shadow-2xs space-y-1">
                    <div className="text-[11px] text-[#3b82f6] font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#3b82f6]" />
                      PHẦN 2: 60 PHÚT
                    </div>
                    <div className="text-xs font-bold text-[#0F1730]">50 câu Ngữ văn</div>
                    <div className="text-[10px] text-[#526180]">Tư duy Định tính</div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] shadow-2xs space-y-1">
                    <div className="text-[11px] text-[#0284c7] font-bold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#0284c7]" />
                      PHẦN 3: 60 PHÚT
                    </div>
                    <div className="text-xs font-bold text-[#0F1730]">50 câu Tự chọn</div>
                    <div className="text-[10px] text-[#526180]">KHTN / KHXH / Anh</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAEDF4] flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-[#526180] font-medium flex items-center gap-1.5 self-start sm:self-auto">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Chấm điểm tự động theo thang 150
                </span>

                <Link
                  href="/exams"
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-gradient-to-r from-[#005fff] to-[#3b82f6] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_8px_16px_-4px_rgba(59,130,246,0.5)] transform active:scale-95 hover:brightness-105"
                >
                  <span>Vào xem kho đề thi</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* ============================================================== */}
        {/* CARD 2: CHẨN ĐOÁN LỖ HỔNG & TARGET READINESS (Lg: 5 cols)       */}
        {/* ============================================================== */}
        <ScrollReveal direction="up" delay={0.16} className="lg:col-span-5 flex flex-col">
          <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] rounded-[24px] p-6 sm:p-8 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] transition-all flex flex-col justify-between space-y-6 group hover:border-[#DBE7F8]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] text-xs font-bold border border-[#DBE7F8]">
                  <Target className="w-3.5 h-3.5 text-[#005fff]" />
                  TRỤ CỘT 02 · CHẨN ĐOÁN
                </span>
                <span className="text-xs font-bold text-[#005fff]">Target 110+</span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F1730] tracking-[-0.035em]">
                  Chẩn Đoán Năng Lực & Dự Báo Điểm Số
                </h3>
                <p className="text-xs sm:text-sm text-[#405F7F] mt-2 leading-relaxed">
                  Hệ thống tự động bóc tách từng nhóm kỹ năng, chỉ rõ bạn đang mất điểm ở phần nào (Cực trị hàm số, Hình không gian hay Đọc hiểu văn bản).
                </p>
              </div>

              {/* Visual Competency Breakdown Bars */}
              <div className="space-y-3 p-4 rounded-2xl bg-white border border-[#EAEDF4] text-xs shadow-2xs">
                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold text-[#0F1730]">
                    <span>Tư duy Định lượng (Toán)</span>
                    <span className="font-bold text-[#005fff]">78%</span>
                  </div>
                  <div className="w-full bg-[#EAEDF4] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#005fff] h-full rounded-full" style={{ width: "78%" }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold text-[#0F1730]">
                    <span>Tư duy Định tính (Văn)</span>
                    <span className="font-bold text-[#3b82f6]">64%</span>
                  </div>
                  <div className="w-full bg-[#EAEDF4] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#3b82f6] h-full rounded-full" style={{ width: "64%" }} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-semibold text-[#0F1730]">
                    <span>Phần Tự Chọn (Tiếng Anh/KHTN)</span>
                    <span className="font-bold text-emerald-600">82%</span>
                  </div>
                  <div className="w-full bg-[#EAEDF4] h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full" style={{ width: "82%" }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAEDF4] flex items-center justify-between">
              <span className="text-xs text-[#526180] font-medium">
                Chỉ ra việc cần làm tiếp theo
              </span>
              <Link
                href="/dashboard"
                className="text-xs font-bold text-[#005fff] hover:text-blue-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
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
          <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] rounded-[24px] p-6 sm:p-8 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] transition-all flex flex-col justify-between space-y-6 group hover:border-[#DBE7F8]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] text-xs font-bold border border-[#DBE7F8]">
                  <Repeat className="w-3.5 h-3.5 text-[#005fff]" />
                  TRỤ CỘT 03 · SPACED REPETITION
                </span>
                <span className="text-xs font-bold text-[#005fff]">Ngày 1 → 3 → 7</span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F1730] tracking-[-0.035em]">
                  Sổ Lỗi Sai Thông Minh: Không Vấp Ngã 2 Lần
                </h3>
                <p className="text-xs sm:text-sm text-[#405F7F] mt-2 leading-relaxed">
                  Mọi câu làm sai trong bài thi đều được tự động gom vào sổ theo dõi kèm nguyên nhân sai sót. Thuật toán lặp lại ngắt quãng nhắc lịch làm lại cho đến khi thành thạo 100%.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
                <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] shadow-2xs">
                  <div className="text-base font-bold text-[#005fff]">1 Ngày</div>
                  <div className="text-[10px] text-[#526180] font-medium mt-0.5">Khắc phục ngay</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] shadow-2xs">
                  <div className="text-base font-bold text-[#3b82f6]">3 Ngày</div>
                  <div className="text-[10px] text-[#526180] font-medium mt-0.5">Củng cố trí nhớ</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] shadow-2xs">
                  <div className="text-base font-bold text-emerald-600">7 Ngày</div>
                  <div className="text-[10px] text-[#526180] font-medium mt-0.5">Thành thạo vĩnh viễn</div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAEDF4] flex items-center justify-between">
              <span className="text-xs text-[#526180] font-medium">
                Chuyển hóa câu sai thành điểm số
              </span>
              <Link
                href="/mistakes"
                className="text-xs font-bold text-[#005fff] hover:text-blue-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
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
          <div className="h-full bg-[#F8FAFF]/95 backdrop-blur-xl border border-[#EAEDF4] rounded-[24px] p-6 sm:p-8 shadow-[0_24px_52px_-38px_rgba(32,87,159,0.58)] transition-all flex flex-col justify-between space-y-6 group hover:border-[#DBE7F8]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF8FF] text-[#005fff] text-xs font-bold border border-[#DBE7F8]">
                  <Zap className="w-3.5 h-3.5 text-[#005fff]" />
                  VŨ KHÍ ĐẶC BIỆT · TƯ DUY TỐC ĐỘ
                </span>
                <span className="text-xs font-bold text-[#005fff]">Dưới 60s/câu</span>
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#0F1730] tracking-[-0.035em]">
                  Chuyên Đề Sơ Đồ V & Tối Ưu Casio Thực Chiến
                </h3>
                <p className="text-xs sm:text-sm text-[#405F7F] mt-2 leading-relaxed">
                  <MathText text="Phương pháp giải quyết dứt điểm các bài toán cực trị hàm hợp $f(u(x))$ và đồ thị biến đổi $|f(x)|$. Rút ngắn thời gian giải từ 10 phút xuống còn dưới 1 phút." />
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#EAEDF4] space-y-2 text-xs shadow-2xs">
                <div className="font-bold text-[#0F1730] flex items-center gap-1 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#005fff]" />
                  Hiệu quả thực chiến đã kiểm chứng:
                </div>
                <ul className="space-y-1.5 text-[11px] text-[#405F7F]">
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Quy trình 2 cửa đọc mốc cực trị không sai sót</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Xử lý triệt để bẫy điểm tiếp xúc đáy & nghiệm kép</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAEDF4] flex items-center justify-between">
              <span className="text-xs text-[#526180] font-medium">
                5 bài học cô đọng 5–8 phút
              </span>
              <Link
                href="/courses/so-do-v-l1"
                className="text-xs font-bold text-[#005fff] hover:text-blue-700 flex items-center gap-1 group-hover:translate-x-0.5 transition-all"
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
