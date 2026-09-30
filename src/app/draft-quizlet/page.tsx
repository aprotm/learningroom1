"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Play,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  ShieldCheck,
  Zap,
  Target,
  Terminal,
  MousePointer,
  HelpCircle,
  BarChart3,
  Sliders,
  Maximize2
} from "lucide-react";
import { HsaLogoIcon } from "@/components/ui/HsaLogo";

export default function CleanShotDraftPage() {
  const [activeTab, setActiveTab] = useState<"math" | "verbal" | "science">("math");
  const [activeTestimonialIdx, setActiveTestimonialIdx] = useState(0);

  const testimonials = [
    {
      name: "Nguyễn Hoàng Nam",
      score: "122 / 150 Điểm HSA 2025",
      school: "THPT Chuyên KHTN • Trúng tuyển Khoa học Máy tính ĐHQGHN",
      quote: "Giao diện thi thử của HSA Master tĩnh lặng và mượt mà hệt như các ứng dụng native trên macOS. Phương pháp Sơ đồ V trong khóa học đã giúp mình tiết kiệm ít nhất 20 phút ở phần Tư duy định lượng để dồn sức cho các câu khó.",
      avatar: "HN"
    },
    {
      name: "Trần Minh Châu",
      score: "116 / 150 Điểm HSA 2025",
      school: "THPT Chuyên Hà Nội - Amsterdam • Trúng tuyển Kinh tế Quốc tế FTU",
      quote: "Phần đọc hiểu ngữ liệu văn bản dài thường làm mình mất tập trung ở các trang web khác vì quá nhiều quảng cáo và màu mè. CleanShot studio layout của HSA Master đem lại trải nghiệm đọc tuyệt đối tập trung.",
      avatar: "MC"
    },
    {
      name: "Lê Quốc Bảo",
      score: "119 / 150 Điểm HSA 2025",
      school: "THPT Chu Văn An • Trúng tuyển Kỹ thuật Cơ điện tử Bách Khoa",
      quote: "Sổ lỗi sai với thuật toán Spaced Repetition phân tích chính xác từng bẫy tiếp xúc đỉnh parabol. Mình không còn bị mất điểm ở những câu hỏi cực trị trị tuyệt đối nữa.",
      avatar: "QB"
    }
  ];

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#161618] font-sans antialiased selection:bg-[#0d44e8]/10 selection:text-[#0d44e8]">

      {/* ========================================================================= */}
      {/* 1. PUBLIC NAVIGATION BAR                                                  */}
      {/* 15px/550 Graphite #161618 labels, 8px icon gap, 14px Electric Blue button */}
      {/* ========================================================================= */}
      <header className="sticky top-0 z-50 bg-[#ffffff]/90 backdrop-blur-md border-b border-[#161618]/10">
        <div className="max-w-[1200px] mx-auto h-16 px-6 flex items-center justify-between">
          
          {/* Left: Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-white border border-[#161618]/15 flex items-center justify-center p-0.5 shadow-xs group-hover:border-[#0d44e8] group-hover:scale-105 transition-all">
              <HsaLogoIcon size={28} />
            </div>
            <div className="flex items-center gap-1.5 font-semibold text-[17px] tracking-tight text-[#000000]">
              <span>HSA Master</span>
              <span className="text-[11px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded-[6px] bg-[#161618]/5 text-[#6a6a6b]">
                Studio
              </span>
            </div>
          </Link>

          {/* Center: Navigation Links (15px / weight 550) */}
          <nav className="hidden md:flex items-center gap-8 text-[15px] font-[550] text-[#161618]">
            <Link href="/courses" className="hover:text-[#0d44e8] transition-colors">
              Chuyên đề Sơ Đồ V
            </Link>
            <Link href="/exams" className="hover:text-[#0d44e8] transition-colors">
              Phòng Thi Chuẩn 150c
            </Link>
            <Link href="/mistakes" className="hover:text-[#0d44e8] transition-colors flex items-center gap-1.5">
              <span>Sổ Lỗi Sai</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#0d44e8]" />
            </Link>
            <Link href="/courses/preview-plots" className="hover:text-[#0d44e8] transition-colors">
              Đồ Thị Tương Tác
            </Link>
          </nav>

          {/* Right: Actions */}
          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="text-[14px] font-[550] text-[#161618] hover:text-[#0d44e8] transition-colors hidden sm:inline-block"
            >
              Đăng nhập
            </Link>
            {/* Electric Purchase / Action Button: 14px radius, #0d44e8, blue inset shadow */}
            <Link
              href="/exams"
              className="inline-flex items-center justify-center px-4 py-2 bg-[#0d44e8] hover:bg-[#0b3ccf] text-white text-[14px] font-[550] rounded-[14px] border border-white/20 shadow-[0_2px_6px_-1px_rgba(4,24,85,0.28),inset_0_6px_14px_0_rgba(66,174,247,0.48)] transition-all active:scale-[0.98]"
            >
              Vào Thi Thử Miễn Phí
            </Link>
          </div>

        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. HERO SECTION: White Spacious Canvas with Ambient Blue Lighting         */}
      {/* 60px/600 Absolute Ink headline, Studio Black badge, Dual Buttons          */}
      {/* ========================================================================= */}
      <section className="relative pt-16 pb-12 px-6 overflow-hidden">
        
        {/* Ambient Blue Volumetric Glow behind hero */}
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[480px] pointer-events-none -z-10 opacity-70 blur-[90px]"
          style={{
            background: "radial-gradient(ellipse at 50% 40%, rgba(13, 68, 232, 0.16), transparent 70%)"
          }}
        />

        <div className="max-w-[1040px] mx-auto text-center space-y-6">
          
          {/* Studio Announcement Badge: 14px radius, Studio Black #0f0f12, White text */}
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-[#0f0f12] text-white text-[13px] font-[550] tracking-[0.14px] rounded-[14px] shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#0d44e8] animate-pulse" />
            <span>CHUẨN HÓA HSA 2026 · HỆ THỐNG LUYỆN THI ĐGNL ĐHQGHN THẾ HỆ MỚI</span>
            <span className="text-[#6a6a6b]">|</span>
            <span className="text-[#6a6a6b] font-normal hover:text-white transition-colors cursor-pointer">
              Xem cập nhật →
            </span>
          </div>

          {/* Display Headline: 60px/600 Google Sans Flex, Absolute Ink #000000, Electric Blue Sweep */}
          <h1 className="text-4xl sm:text-5xl md:text-[60px] md:leading-[66px] font-[600] text-[#000000] tracking-[-1.2px]">
            Không gian số tĩnh lặng cho mục tiêu{" "}
            <span className="bg-gradient-to-r from-[#161618] via-[#161618] to-[#174ef2] bg-clip-text text-transparent">
              HSA 110+
            </span>
          </h1>

          {/* Subtitle: 18px/450 Soft Charcoal #6a6a6b, 30px line-height */}
          <p className="text-base sm:text-lg md:text-[18px] md:leading-[30px] font-normal text-[#6a6a6b] max-w-[740px] mx-auto">
            Học ít hơn nhưng sâu sắc hơn. Trải nghiệm phòng thi mô phỏng 1:1 định dạng ĐHQGHN, bóc tách cực trị hàm hợp bằng Sơ đồ V và ghi nhận điểm mù kiến thức với độ chuẩn xác từng giây.
          </p>

          {/* Two-Button Conversion Group */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            
            {/* 1. Electric Capture Blue Purchase/Action Button */}
            <Link
              href="/exams"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-[#0d44e8] hover:bg-[#0b3ccf] text-white text-[15px] font-[550] rounded-[14px] border border-white/25 shadow-[0_2px_6px_-1px_rgba(4,24,85,0.28),inset_0_6px_14px_0_rgba(66,174,247,0.48)] transition-all active:scale-[0.98]"
            >
              <span>Vào Làm Đề 150 Câu Ngay</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>

            {/* 2. White Outline Demonstration Button (14px radius, 1px Graphite border, Play icon) */}
            <Link
              href="/courses/so-do-v-l1"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#ffffff] hover:bg-[#f6f7fb] text-[#161618] text-[15px] font-[550] rounded-[14px] border border-[#161618]/25 shadow-xs transition-all active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-[#161618] text-[#161618]" />
              <span>Xem Demo Bài Giảng Sơ Đồ V</span>
            </Link>

          </div>

          {/* Reassurance Guarantee Line */}
          <div className="pt-1 text-[13px] text-[#6a6a6b] flex flex-wrap items-center justify-center gap-6">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#0d44e8]" /> Miễn phí tài khoản ôn luyện
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#0d44e8]" /> 3 phần thi độc lập chuẩn ĐHQGHN
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#0d44e8]" /> Phân tích năng lực radar AI
            </span>
          </div>

        </div>

        {/* ======================================================================= */}
        {/* HERO PRODUCT MEDIA CARD (Layered Mac Window in 20px Container)           */}
        {/* Using AI-generated cleanshot_hsa_hero.jpg with authentic Mac Frame     */}
        {/* ======================================================================= */}
        <div className="mt-14 max-w-[1140px] mx-auto">
          <div className="relative rounded-[20px] overflow-hidden p-3 sm:p-5 bg-gradient-to-b from-[#161618]/10 via-[#0d44e8]/5 to-[#161618]/10 border border-[#161618]/15 shadow-[0_25px_60px_-15px_rgba(22,22,24,0.18),0_0_0_1px_rgba(22,22,24,0.05)]">
            
            {/* macOS Window Top Chrome Bar */}
            <div className="h-9 px-4 bg-[#0f0f12] rounded-t-[14px] flex items-center justify-between border-b border-white/10">
              {/* Traffic Light Controls */}
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#ff5f56] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#ffbd2e] inline-block" />
                <span className="w-3 h-3 rounded-full bg-[#27c93f] inline-block" />
              </div>
              <div className="text-[12px] text-[#6a6a6b] font-mono tracking-tight flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>HSA Master Studio 2026 — Đề Thi Chuẩn Hóa #04 (Phần 1: Tư Duy Định Lượng)</span>
              </div>
              <div className="w-12 text-right">
                <span className="text-[11px] text-[#6a6a6b] font-mono">195:00</span>
              </div>
            </div>

            {/* AI Generated CleanShot Hero Image */}
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-b-[14px] bg-[#0f0f12]">
              <Image
                src="/images/cleanshot_hsa_hero.jpg"
                alt="HSA Master macOS Studio Exam Interface"
                fill
                priority
                className="object-cover object-center select-none"
              />

              {/* Light Utility Badge overlay on image */}
              <div className="absolute bottom-5 left-5 hidden sm:flex items-center gap-2.5 px-3.5 py-2 bg-[#ffffff]/90 backdrop-blur-md text-[#161618] text-[13px] font-[550] rounded-[14px] shadow-[0_2px_6px_-1px_rgba(22,22,24,0.2),0_0_0_1px_rgba(22,22,24,0.16)]">
                <Clock className="w-4 h-4 text-[#0d44e8]" />
                <span>Đồng hồ đếm ngược từng giây không gián đoạn</span>
              </div>

              <div className="absolute top-5 right-5 hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#0f0f12]/80 backdrop-blur-md text-white text-[12px] font-mono rounded-[10px] border border-white/10">
                <span className="w-2 h-2 rounded-full bg-[#0d44e8]" />
                <span>Engine Điền Số & Trắc Nghiệm Độc Lập</span>
              </div>
            </div>

          </div>
        </div>

      </section>

      {/* ========================================================================= */}
      {/* 3. MONOCHROME TRUST LOGO STRIP                                            */}
      {/* Muted social-proof row between major product sections                     */}
      {/* ========================================================================= */}
      <section className="py-10 border-y border-[#161618]/10 bg-[#ffffff]">
        <div className="max-w-[1200px] mx-auto px-6">
          <p className="text-center text-[12px] font-[550] uppercase tracking-wider text-[#6a6a6b] mb-6">
            Được tin dùng bởi học sinh các trường THPT Chuyên & các thủ khoa HSA toàn quốc
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-60 grayscale hover:grayscale-0 transition-all">
            <span className="text-sm font-semibold tracking-tight text-[#161618]">THPT Chuyên KHTN</span>
            <span className="text-sm font-semibold tracking-tight text-[#161618]">Chuyên Hà Nội - Amsterdam</span>
            <span className="text-sm font-semibold tracking-tight text-[#161618]">Chuyên Sư Phạm</span>
            <span className="text-sm font-semibold tracking-tight text-[#161618]">THPT Chu Văn An</span>
            <span className="text-sm font-semibold tracking-tight text-[#161618]">Chuyên Ngoại Ngữ</span>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. SPLIT FEATURE ROW 1: Kỹ Thuật Sơ Đồ V & Hàm Trị Tuyệt Đối             */}
      {/* 40px/600 Section Heading, 18px Soft Charcoal copy, Layered Media Right   */}
      {/* ========================================================================= */}
      <section className="py-20 px-6 max-w-[1200px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Left Text Column */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#161618]/5 text-[#161618] text-[13px] font-[550] rounded-[14px]">
              <Sparkles className="w-3.5 h-3.5 text-[#0d44e8]" />
              <span>ĐỘT PHÁ TƯ DUY ĐỊNH LƯỢNG</span>
            </div>

            <h2 className="text-3xl sm:text-[40px] sm:leading-[48px] font-[600] text-[#000000] tracking-[-0.8px]">
              Kỹ thuật Sơ Đồ V. Đếm cực trị hàm hợp trong 30 giây.
            </h2>

            <p className="text-[18px] leading-[30px] font-normal text-[#6a6a6b]">
              Loại bỏ hoàn toàn các bước lập bảng biến thiên cồng kềnh kéo dài cả trang giấy. Phương pháp Sơ đồ V giúp bạn phân rã đạo hàm <span className="font-mono text-[#000000] font-semibold bg-[#161618]/5 px-1.5 py-0.5 rounded-[6px]">g′(x) = u′ · f′(u)</span> thành các đường cắt xuyên trên parabol và hạch toán cực trị chính xác tuyệt đối.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 text-[15px] text-[#161618]">
                <div className="w-5 h-5 rounded-full bg-[#0d44e8]/10 text-[#0d44e8] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <span><strong>Bẫy tiếp xúc đỉnh:</strong> Phân biệt rõ điểm chạm tiếp xúc (loại) và điểm cắt xuyên (đếm).</span>
              </div>
              <div className="flex items-start gap-3 text-[15px] text-[#161618]">
                <div className="w-5 h-5 rounded-full bg-[#0d44e8]/10 text-[#0d44e8] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <span><strong>Hàm trị tuyệt đối:</strong> Nắm vững quy tắc 3 nguồn cho <span className="font-mono text-[#000000] font-semibold bg-[#161618]/5 px-1.5 py-0.5 rounded-[6px]">|f(u)|</span> và phép gấp đầu vào cho <span className="font-mono text-[#000000] font-semibold bg-[#161618]/5 px-1.5 py-0.5 rounded-[6px]">f(|u|)</span>.</span>
              </div>
              <div className="flex items-start gap-3 text-[15px] text-[#161618]">
                <div className="w-5 h-5 rounded-full bg-[#0d44e8]/10 text-[#0d44e8] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <span><strong>Khôi phục mốc biến đổi:</strong> Thao tác song trục thế mốc <span className="font-mono text-[#000000] font-semibold bg-[#161618]/5 px-1.5 py-0.5 rounded-[6px]">t = ax + b</span> không bao giờ nhầm cao độ.</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/courses/so-do-v-l1"
                className="inline-flex items-center gap-2 text-[15px] font-[550] text-[#0d44e8] hover:underline"
              >
                <span>Khám phá 5 bài giảng chuyên đề Sơ đồ V</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Media Column: Layered 20px macOS Card with AI generated V-diagram */}
          <div className="relative rounded-[20px] overflow-hidden p-3 bg-[#0f0f12] border border-[#161618]/20 shadow-[0_20px_50px_-10px_rgba(22,22,24,0.25)]">
            <div className="h-8 px-3 bg-[#161618] rounded-t-[14px] flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>
              <span className="text-[11px] text-[#6a6a6b] font-mono">MathGraph Studio — f(x) = |x² - 1|</span>
              <div className="w-8" />
            </div>
            <div className="relative aspect-[16/9] w-full rounded-b-[14px] overflow-hidden">
              <Image
                src="/images/cleanshot_hsa_vdiag.jpg"
                alt="Sơ Đồ V và Đồ thị hàm trị tuyệt đối"
                fill
                className="object-cover object-center"
              />
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. SPLIT FEATURE ROW 2: Sổ Lỗi Sai Spaced Repetition                      */}
      {/* Media Left, Text Right                                                   */}
      {/* ========================================================================= */}
      <section className="py-20 px-6 max-w-[1200px] mx-auto border-t border-[#161618]/10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* Left Media: Interactive Dark Studio Mockup (20px container) */}
          <div className="order-2 lg:order-1 rounded-[20px] p-6 bg-[#0f0f12] text-white border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.3)] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                <span className="font-mono text-[#6a6a6b] ml-2">SpacedRepetition_Engine.v2</span>
              </div>
              <span className="px-2 py-0.5 rounded-[6px] bg-[#0d44e8] text-white font-mono text-[11px]">
                7 Câu Cần Ôn Lại
              </span>
            </div>

            {/* List of mistake cards inside Mac studio */}
            <div className="space-y-3">
              <div className="p-4 rounded-[14px] bg-[#161618] border border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-semibold text-white">Câu 14 (Định lượng): Đếm cực trị |f(x² - 1)|</div>
                  <div className="text-[12px] text-[#6a6a6b] mt-0.5">Bị bẫy đếm trùng đỉnh (0; -1) ở cả nguồn A và nguồn C</div>
                </div>
                <span className="px-2 py-1 rounded-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-mono">
                  Sai 2 lần
                </span>
              </div>

              <div className="p-4 rounded-[14px] bg-[#161618] border border-white/5 flex items-center justify-between">
                <div>
                  <div className="text-[14px] font-semibold text-white">Câu 28 (Định tính): Phong cách ngôn ngữ Báo chí</div>
                  <div className="text-[12px] text-[#6a6a6b] mt-0.5">Nhầm lẫn phương thức biểu đạt Thuyết minh và Nghị luận</div>
                </div>
                <span className="px-2 py-1 rounded-[8px] bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-mono">
                  Ôn hôm nay
                </span>
              </div>

              <div className="p-4 rounded-[14px] bg-[#161618] border border-white/5 flex items-center justify-between opacity-80">
                <div>
                  <div className="text-[14px] font-semibold text-white">Câu 42 (Khoa học): Con lắc đơn dao động biên độ lớn</div>
                  <div className="text-[12px] text-[#6a6a6b] mt-0.5">Chu kỳ T tăng theo biên độ góc, không còn điều hòa</div>
                </div>
                <span className="px-2 py-1 rounded-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono">
                  Đã thành thạo
                </span>
              </div>
            </div>

            <div className="pt-2 text-center text-[12px] font-mono text-[#6a6a6b]">
              Thuật toán tự động kích hoạt chu kỳ nhắc lại: 24h ➔ 72h ➔ 7 ngày ➔ 14 ngày
            </div>
          </div>

          {/* Right Text Column */}
          <div className="order-1 lg:order-2 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#161618]/5 text-[#161618] text-[13px] font-[550] rounded-[14px]">
              <Target className="w-3.5 h-3.5 text-[#0d44e8]" />
              <span>KHẮC PHỤC LỖ HỔNG KIẾN THỨC</span>
            </div>

            <h2 className="text-3xl sm:text-[40px] sm:leading-[48px] font-[600] text-[#000000] tracking-[-0.8px]">
              Sổ lỗi sai thông minh. Không vấp ngã hai lần.
            </h2>

            <p className="text-[18px] leading-[30px] font-normal text-[#6a6a6b]">
              Sai lầm là tài sản quý giá nhất trong quá trình luyện thi. HSA Master tự động ghi lại từng câu trả lời sai, gắn nhãn nguyên nhân sai và yêu cầu bạn làm lại câu hỏi tương tự cho đến khi đạt độ phản xạ chuẩn xác 100%.
            </p>

            <div className="pt-2">
              <Link
                href="/mistakes"
                className="inline-flex items-center justify-center px-6 py-3.5 bg-[#161618] hover:bg-[#000000] text-white text-[15px] font-[550] rounded-[14px] shadow-sm transition-all"
              >
                <span>Mở Sổ Lỗi Sai Của Bạn</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. ELEVATED TESTIMONIAL CARDS CAROUSEL                                    */}
      {/* 20px Radius Paper White, Multi-layer Graphite Shadow Token                */}
      {/* ========================================================================= */}
      <section className="py-20 px-6 max-w-[1200px] mx-auto border-t border-[#161618]/10">
        
        <div className="flex items-end justify-between mb-10">
          <div>
            <div className="text-[13px] font-[550] uppercase tracking-wider text-[#0d44e8] mb-2">
              KẾT QUẢ THỰC TẾ
            </div>
            <h2 className="text-3xl sm:text-[40px] sm:leading-[48px] font-[600] text-[#000000] tracking-[-0.8px]">
              Đồng hành cùng hàng ngàn thủ khoa HSA
            </h2>
          </div>

          {/* 40px Circular Icon Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTestimonialIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
              className="w-10 h-10 rounded-full bg-[#161618]/5 hover:bg-[#161618]/10 text-[#161618] flex items-center justify-center transition-colors"
              title="Xem trước"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveTestimonialIdx((prev) => (prev + 1) % testimonials.length)}
              className="w-10 h-10 rounded-full bg-[#161618]/5 hover:bg-[#161618]/10 text-[#161618] flex items-center justify-center transition-colors"
              title="Tiếp theo"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 3 Elevated Testimonial Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className={`bg-[#ffffff] rounded-[20px] p-6 transition-all duration-200 flex flex-col justify-between ${
                idx === activeTestimonialIdx
                  ? "shadow-[0_7px_20px_-8px_rgba(22,22,24,0.06),0_29px_33px_-4px_rgba(22,22,24,0.04),0_22px_30px_-8px_rgba(22,22,24,0.05),0_0_0_1px_rgba(22,22,24,0.12)] -translate-y-1"
                  : "shadow-[0_7px_20px_-8px_rgba(22,22,24,0.02),0_29px_33px_-4px_rgba(22,22,24,0.02),0_22px_30px_-8px_rgba(22,22,24,0.05),0_0_0_1px_rgba(22,22,24,0.06)]"
              }`}
            >
              <div className="space-y-4">
                <div className="inline-block px-2.5 py-1 rounded-[10px] bg-[#0d44e8]/10 text-[#0d44e8] font-mono text-xs font-[550]">
                  {t.score}
                </div>
                <p className="text-[15px] leading-[24px] text-[#161618] font-normal italic">
                  "{t.quote}"
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-[#161618]/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#161618] text-white flex items-center justify-center font-bold text-xs">
                  {t.avatar}
                </div>
                <div>
                  <div className="text-[14px] font-[550] text-[#000000]">{t.name}</div>
                  <div className="text-[12px] text-[#6a6a6b]">{t.school}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* ========================================================================= */}
      {/* 7. STUDIO BLACK BAND (#0f0f12) WITH ELECTRIC BLUE SWEEP                   */}
      {/* Transparent Dark Surface Input (16px radius), Electric Purchase Button   */}
      {/* ========================================================================= */}
      <section className="bg-[#0f0f12] text-white py-20 px-6 my-10 relative overflow-hidden">
        
        {/* Subtle glowing blue sweep on right edge */}
        <div
          className="absolute -right-40 top-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none opacity-40 blur-[100px]"
          style={{
            background: "radial-gradient(circle, #174ef2 0%, transparent 70%)"
          }}
        />

        <div className="max-w-[900px] mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 text-white text-[13px] font-[550] rounded-[14px]">
            <span>BẮT ĐẦU NGAY HÔM NAY</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-[44px] md:leading-[52px] font-[600] tracking-[-1px] text-white">
            Sẵn sàng bứt phá điểm số HSA trong kì thi tới?
          </h2>

          <p className="text-[16px] sm:text-[18px] text-[#6a6a6b] max-w-[620px] mx-auto leading-relaxed">
            Tham gia cùng hơn 12.000 học sinh đang rèn luyện mỗi ngày trên nền tảng HSA Master Studio.
          </p>

          {/* Dark Surface Input Group */}
          <div className="pt-4 max-w-[480px] mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Nhập họ và tên hoặc email của bạn..."
              className="flex-1 h-12 px-5 bg-transparent text-white placeholder-[#6a6a6b] text-[14px] rounded-[16px] border border-white/25 focus:border-[#0d44e8] outline-none transition-colors"
            />
            <Link
              href="/exams"
              className="h-12 px-6 bg-[#0d44e8] hover:bg-[#0b3ccf] text-white text-[14px] font-[550] rounded-[14px] flex items-center justify-center whitespace-nowrap shadow-[0_2px_6px_-1px_rgba(4,24,85,0.28),inset_0_6px_14px_0_rgba(66,174,247,0.48)] transition-all active:scale-[0.98]"
            >
              Tạo Tài Khoản
            </Link>
          </div>

          <p className="text-[12px] text-[#6a6a6b] pt-2">
            Không cần thẻ tín dụng. Làm bài thi thử 150 câu hoàn toàn miễn phí.
          </p>
        </div>

      </section>

      {/* ========================================================================= */}
      {/* 8. CLEAN MINIMAL MAC FOOTER                                               */}
      {/* Paper White canvas, Graphite #161618 links, 40px section gap              */}
      {/* ========================================================================= */}
      <footer className="bg-[#ffffff] border-t border-[#161618]/10 py-12 px-6">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-[13px] text-[#6a6a6b]">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-[6px] bg-[#161618] flex items-center justify-center text-white text-xs font-bold">
              H
            </div>
            <span>© 2026 HSA Master Studio. Thiết kế theo tiêu chuẩn CleanShot X Desktop Architecture.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-[#161618] transition-colors">Quyền riêng tư</Link>
            <Link href="/terms" className="hover:text-[#161618] transition-colors">Điều khoản</Link>
            <Link href="/disclaimer" className="hover:text-[#161618] transition-colors">Miễn trừ trách nhiệm</Link>
            <Link href="/admin/exams" className="hover:text-[#0d44e8] transition-colors font-[550]">Cổng Giáo Viên</Link>
          </div>
        </div>
      </footer>

    </div>
  );
}
