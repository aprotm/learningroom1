"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Printer, 
  RotateCcw, 
  Share2, 
  Check, 
  Award, 
  User, 
  X,
  Sparkles,
  ShieldCheck,
  GraduationCap
} from "lucide-react";

export interface ScoreReportData {
  candidateName: string;
  candidateDob?: string; // can be "2008" or "18-12-2008"
  candidateNumber?: string; // SBD e.g. "HSA-10322"
  testDate?: string; // fallback if needed
  testTime?: string;
  testCode?: string; // Q01, Q21...
  examTitle: string;
  totalScore: number; // scaled score / 150
  sectionScores: {
    sectionId: string;
    sectionTitle: string;
    score: number;
    maxScore: number;
    compulsory?: boolean;
    subjectName?: string;
  }[];
  avatarUrl?: string;
}

interface ScoreReportCertificateProps {
  data: ScoreReportData;
  isOpen?: boolean;
  onClose?: () => void;
  isModal?: boolean;
}

/**
 * Web Audio API synthesizer for the tactile rubber-stamp "BỤP / THUMP" sound.
 * Zero external audio files required, 100% offline.
 */
function playStampThumpSound() {
  try {
    const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxClass) return;
    const ctx = new AudioCtxClass();
    
    // Deep physical impact oscillator
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    // Pitch plummets from 180Hz down to 32Hz in 120ms (simulates heavy wood/rubber stamp striking paper)
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 0.12);

    // Punchy envelope
    gain.gain.setValueAtTime(0.9, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.16);

    // Subtle crisp paper tap
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "sine";
    clickOsc.frequency.setValueAtTime(600, ctx.currentTime);
    clickGain.gain.setValueAtTime(0.3, ctx.currentTime);
    clickGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start();
    clickOsc.stop(ctx.currentTime + 0.04);
  } catch {
    // Audio autoplay restrictions handled silently
  }
}

export function ScoreReportCertificate({
  data,
  isOpen = true,
  onClose,
  isModal = false,
}: ScoreReportCertificateProps) {
  const [stampKey, setStampKey] = useState(0);
  const [hasStamped, setHasStamped] = useState(false);
  const [showShockwave, setShowShockwave] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [editableName, setEditableName] = useState(data.candidateName || "HỌC VIÊN HSAROOM");
  const [isEditingName, setIsEditingName] = useState(false);

  // Live time generated on client to always show live completion time
  const [liveDateTime, setLiveDateTime] = useState<{
    dateStr: string;
    timeStr: string;
    day: string;
    month: string;
    year: string;
  }>({
    dateStr: "11-10-2026",
    timeStr: "22:00",
    day: "11",
    month: "10",
    year: "2026"
  });

  useEffect(() => {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, "0");
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const y = String(now.getFullYear());
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setLiveDateTime({
      dateStr: `${d}-${m}-${y}`,
      timeStr: `${hh}:${mm}`,
      day: d,
      month: m,
      year: y
    });
  }, []);

  // Extract year of birth (only birth year as requested, e.g. 2008)
  const birthYear = useMemo(() => {
    if (!data.candidateDob) return "2008";
    const parts = data.candidateDob.split("-");
    return parts[parts.length - 1] || "2008";
  }, [data.candidateDob]);

  // Trigger stamp animation and sound
  const triggerStamp = () => {
    setStampKey((prev) => prev + 1);
    setHasStamped(false);
    setShowShockwave(false);

    setTimeout(() => {
      playStampThumpSound();
      setHasStamped(true);
      setShowShockwave(true);
      setTimeout(() => setShowShockwave(false), 700);
    }, 450);
  };

  useEffect(() => {
    if (isOpen) {
      triggerStamp();
    }
  }, [isOpen]);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  // Derive Section 1, 2, 3 values accurately
  const sec1 = data.sectionScores[0] || { score: 0, maxScore: 50 };
  const sec2 = data.sectionScores[1] || { score: 0, maxScore: 50 };
  const sec3 = data.sectionScores[2] || { score: 0, maxScore: 50 };

  const sbd = data.candidateNumber || "HSA-10322";

  const certificateContent = (
    <div className="relative bg-[#ffffff] text-slate-900 border border-slate-300 shadow-2xl rounded-sm print:shadow-none print:border-none print:m-0 w-full max-w-[850px] mx-auto overflow-hidden font-serif">
      
      {/* ===== PRINT STYLES ===== */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #hsaroom-exclusive-certificate, #hsaroom-exclusive-certificate * {
            visibility: visible;
          }
          #hsaroom-exclusive-certificate {
            position: absolute;
            left: 0;
            top: 0;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div id="hsaroom-exclusive-certificate" className="p-6 sm:p-10 relative bg-[#fdfdfd]">
        
        {/* Subtle Certificate Security Border Line */}
        <div className="absolute inset-2 sm:inset-3 border-2 border-emerald-900/30 pointer-events-none rounded-xs" />
        <div className="absolute inset-3 sm:inset-4 border border-dashed border-emerald-800/20 pointer-events-none" />

        {/* 1. TOP HEADER BANNER (ĐỘC BẢN HSAROOM) */}
        <div className="bg-[#0f5132] text-white px-4 py-3 sm:py-3.5 rounded-xs flex items-center justify-between shadow-xs mb-6 sm:mb-8">
          <div className="text-left font-serif">
            <h2 className="text-xs sm:text-sm font-bold tracking-wider uppercase leading-tight">
              HỆ THỐNG LUYỆN THI CHUẨN HÓA HSAROOM
            </h2>
            <h3 className="text-[11px] sm:text-xs font-semibold tracking-wide uppercase text-emerald-100 flex items-center gap-1.5 mt-0.5">
              <span>BAN KHẢO THÍ & ĐÁNH GIÁ NĂNG LỰC HỌC SINH</span>
            </h3>
          </div>

          {/* Exclusive Brand Badge */}
          <div className="bg-white px-2.5 sm:px-3 py-1 rounded-sm shadow-xs flex items-center gap-1.5 shrink-0">
            <GraduationCap className="w-4 h-4 text-[#0f5132]" />
            <span className="font-sans font-black text-sm sm:text-base tracking-tight text-[#0f5132]">
              HSAROOM
            </span>
          </div>
        </div>

        {/* 2. CERTIFICATE TITLE (BILINGUAL) */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 sm:mb-8 pb-4 border-b border-slate-200">
          <div className="text-left">
            <h1 className="text-base sm:text-xl font-bold text-[#0f5132] tracking-wide uppercase leading-snug">
              CHỨNG NHẬN KẾT QUẢ THI THỬ
            </h1>
            <h2 className="text-sm sm:text-base font-bold text-slate-800 tracking-wide uppercase leading-tight mt-0.5">
              BÀI THI ĐÁNH GIÁ NĂNG LỰC HSA
            </h2>
            <h3 className="text-xs sm:text-sm font-semibold text-slate-700 tracking-wider uppercase leading-tight mt-0.5">
              HỌC SINH TRUNG HỌC PHỔ THÔNG
            </h3>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-base sm:text-xl font-bold text-[#0f5132] tracking-wider uppercase">
              MOCK SCORE REPORT
            </div>
            <div className="text-xs sm:text-sm italic font-normal text-slate-600 mt-0.5">
              Highschool Student Assessment Practice
            </div>
          </div>
        </div>

        {/* 3. CANDIDATE ESSENTIAL PROFILE (TÊN, NĂM SINH, ĐIỂM, LIVE TIME) */}
        <div className="flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-6 mb-8">
          
          {/* Candidate Details (Key - Value Pairs) */}
          <div className="flex-1 w-full space-y-2 text-xs sm:text-[13px] font-sans text-slate-800">
            
            {/* Full Name */}
            <div className="grid grid-cols-12 items-baseline py-0.5">
              <span className="col-span-5 text-slate-600 font-medium">Người dự thi <span className="font-serif italic text-slate-400 font-normal">- Full Name:</span></span>
              <div className="col-span-7 font-bold uppercase tracking-wide text-slate-950 flex items-center gap-2">
                {isEditingName ? (
                  <input
                    type="text"
                    value={editableName}
                    onChange={(e) => setEditableName(e.target.value)}
                    onBlur={() => setIsEditingName(false)}
                    autoFocus
                    className="border-b border-blue-500 font-bold uppercase px-1 py-0.5 outline-none bg-blue-50/50 w-full"
                  />
                ) : (
                  <span 
                    onClick={() => setIsEditingName(true)}
                    className="hover:underline cursor-pointer group flex items-center gap-1.5"
                    title="Bấm để đổi tên hiển thị trên chứng nhận"
                  >
                    <span>{editableName}</span>
                    <span className="no-print opacity-0 group-hover:opacity-100 text-[10px] text-blue-600 lowercase font-normal">(sửa)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Year of Birth Only */}
            <div className="grid grid-cols-12 items-baseline py-0.5">
              <span className="col-span-5 text-slate-600 font-medium">Năm sinh <span className="font-serif italic text-slate-400 font-normal">- Birth Year:</span></span>
              <span className="col-span-7 font-semibold text-slate-900">{birthYear}</span>
            </div>

            {/* Live Test Time */}
            <div className="grid grid-cols-12 items-baseline py-0.5">
              <span className="col-span-5 text-slate-600 font-medium">Thời gian nộp bài <span className="font-serif italic text-slate-400 font-normal">- Completed:</span></span>
              <span className="col-span-7 font-semibold text-slate-900 flex items-center gap-2">
                <span>{liveDateTime.dateStr}</span>
                <span className="text-slate-500 font-normal">• {liveDateTime.timeStr}</span>
              </span>
            </div>

            {/* Candidate Number (SBD) */}
            <div className="grid grid-cols-12 items-baseline py-0.5">
              <span className="col-span-5 text-slate-600 font-medium">Số báo danh <span className="font-serif italic text-slate-400 font-normal">- Candidate No:</span></span>
              <span className="col-span-7 font-black font-mono text-base text-blue-900 tracking-wider">{sbd}</span>
            </div>

            {/* Exam Name */}
            <div className="grid grid-cols-12 items-baseline py-0.5">
              <span className="col-span-5 text-slate-600 font-medium">Đề thi <span className="font-serif italic text-slate-400 font-normal">- Exam:</span></span>
              <span className="col-span-7 font-semibold text-slate-800 line-clamp-1" title={data.examTitle}>
                {data.examTitle}
              </span>
            </div>
          </div>

          {/* Student Avatar / Profile Frame */}
          <div className="shrink-0 relative">
            <div className="w-24 sm:w-28 h-32 sm:h-36 bg-slate-900 border-2 border-slate-300 shadow-sm rounded-xs flex flex-col items-center justify-end overflow-hidden relative pb-2 group">
              {data.avatarUrl ? (
                <img 
                  src={data.avatarUrl} 
                  alt={data.candidateName} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-end bg-gradient-to-t from-slate-900 via-slate-800 to-slate-700 pb-2">
                  <User className="w-14 h-14 text-slate-300" />
                  <span className="text-[10px] text-white/90 font-sans font-semibold tracking-wider uppercase mt-1">Học Viên</span>
                </div>
              )}

              {/* Verified Platform Pill Badge */}
              <div className="absolute top-2 right-2 bg-emerald-600 text-white p-1 rounded-full shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* 4. THE 4 COLORED SCORE BLOCKS (THE ESSENTIAL CORE) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3 my-6 sm:my-8 text-center">
          
          {/* BLOCK 1: TỔNG ĐIỂM (CRIMSON RED) */}
          <div className="bg-[#a30000] text-white p-3 sm:p-4 rounded-xs shadow-xs flex flex-col justify-between">
            <div>
              <div className="font-serif text-xs sm:text-sm font-bold tracking-wide">Tổng điểm</div>
              <div className="font-serif italic text-[11px] sm:text-xs text-red-100 font-light">Total score</div>
            </div>
            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-4xl tracking-tight leading-none">
                {data.totalScore}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-red-200 ml-1">/ 150</span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-sans font-semibold text-red-100 border-t border-red-700/60 pt-1">
              Thang điểm 150
            </div>
          </div>

          {/* BLOCK 2: PHẦN 1 - TOÁN HỌC (FOREST GREEN) */}
          <div className="bg-[#0f5132] text-white p-3 sm:p-4 rounded-xs shadow-xs flex flex-col justify-between">
            <div>
              <div className="font-serif text-xs sm:text-sm font-bold tracking-wide">Phần 1 — Section 1</div>
              <div className="font-serif text-[11px] sm:text-xs text-emerald-100 leading-tight mt-0.5 font-medium">Toán học và Xử lý số liệu</div>
              <div className="font-serif italic text-[10px] text-emerald-200">Math & Data Analysis</div>
            </div>
            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-3xl tracking-tight leading-none">
                {sec1.score}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-emerald-200 ml-1">/ 50</span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-sans font-semibold text-emerald-100 border-t border-emerald-700/60 pt-1">
              Bắt buộc - Compulsory
            </div>
          </div>

          {/* BLOCK 3: PHẦN 2 - VĂN HỌC (FOREST GREEN) */}
          <div className="bg-[#0f5132] text-white p-3 sm:p-4 rounded-xs shadow-xs flex flex-col justify-between">
            <div>
              <div className="font-serif text-xs sm:text-sm font-bold tracking-wide">Phần 2 — Section 2</div>
              <div className="font-serif text-[11px] sm:text-xs text-emerald-100 leading-tight mt-0.5 font-medium">Ngôn ngữ và Văn học</div>
              <div className="font-serif italic text-[10px] text-emerald-200">Linguistics & Literature</div>
            </div>
            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-3xl tracking-tight leading-none">
                {sec2.score}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-emerald-200 ml-1">/ 50</span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-sans font-semibold text-emerald-100 border-t border-emerald-700/60 pt-1">
              Bắt buộc - Compulsory
            </div>
          </div>

          {/* BLOCK 4: PHẦN 3 - TỰ CHỌN (SLATE/GRAY) */}
          <div className="bg-[#475569] text-white p-3 sm:p-4 rounded-xs shadow-xs flex flex-col justify-between">
            <div>
              <div className="font-serif text-xs sm:text-sm font-bold tracking-wide">Phần 3 — Section 3</div>
              <div className="font-serif text-[11px] sm:text-xs text-slate-100 leading-tight mt-0.5 font-medium">Khoa học hoặc Tiếng Anh</div>
              <div className="font-serif italic text-[10px] text-slate-200">Science or English</div>
            </div>
            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-3xl tracking-tight leading-none">
                {sec3.score}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-slate-200 ml-1">/ 50</span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-sans font-semibold text-slate-100 border-t border-slate-600/60 pt-1">
              Tự chọn* - Elective*
            </div>
          </div>
        </div>

        {/* 5. VERIFICATION QR, SIGNATURE & BỤP RUBBER STAMP */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end mt-8 pt-4 border-t border-slate-200">
          
          {/* Left: Platform Verification QR Code */}
          <div className="sm:col-span-5 flex items-start gap-3 text-slate-700">
            <div className="w-16 h-16 bg-white p-1 border border-slate-300 rounded-xs shadow-2xs shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 29 29" className="w-full h-full text-slate-900 fill-current">
                <path d="M0 0h7v7H0zM2 2h3v3H2zM22 0h7v7h-7zM24 2h3v3h-3zM0 22h7v7H0zM2 24h3v3H2z" />
                <path d="M10 2h1v1h-1zM13 2h3v1h-3zM18 2h2v1h-2zM9 5h2v1H9zM13 5h1v1h-1zM16 5h2v1h-2zM10 8h2v2h-2zM14 9h3v1h-3zM2 10h1v2H2zM5 11h2v1H5zM8 12h2v2H8zM12 12h1v1h-1zM18 12h3v2h-3zM24 12h2v1h-2zM15 14h2v2h-2zM0 16h2v1H0zM4 16h3v1H4zM10 16h3v1h-3zM22 16h2v2h-2zM2 19h2v1H2zM8 19h1v2H8zM12 19h2v1h-2zM18 19h2v2h-2zM10 22h1v2h-1zM14 22h3v1h-3zM22 22h1v1h-1zM25 22h2v1h-2zM12 25h1v2h-1zM15 25h2v1h-2zM23 25h3v2h-3z" />
              </svg>
            </div>
            
            <div className="text-[10px] sm:text-[11px] leading-tight space-y-1 font-sans">
              <p className="font-semibold text-slate-900">
                Xác thực điện tử: <span className="font-normal text-slate-600">Bài làm được lưu trữ an toàn trên hệ thống HSARoom.</span>
              </p>
              <p className="text-emerald-700 font-mono text-[10px]">
                https://hsaroom.edu.vn/verify
              </p>
              <p className="text-slate-500 italic font-serif">
                Hệ thống Khảo thí Độc bản HSARoom
              </p>
            </div>
          </div>

          {/* Right: Live Date, Academic Board, and THE "BỤP" STAMP */}
          <div className="sm:col-span-7 text-center sm:text-right relative">
            <div className="font-serif italic text-xs sm:text-[13px] text-slate-700">
              Hà Nội, ngày {liveDateTime.day} tháng {liveDateTime.month} năm {liveDateTime.year}
            </div>
            
            <div className="font-serif font-bold text-xs sm:text-sm text-slate-900 uppercase tracking-wider mt-1">
              HỘI ĐỒNG CHUYÊN MÔN KHẢO THÍ
            </div>
            <div className="font-serif italic text-[11px] text-slate-600 uppercase tracking-wide">
              HSAROOM ACADEMIC ASSESSMENT BOARD
            </div>

            {/* STAMP LANDING ZONE */}
            <div className="h-20 sm:h-24 relative flex items-center justify-center sm:justify-end my-1">
              
              {/* SHOCKWAVE RIPPLE (Fires when stamp lands) */}
              {showShockwave && (
                <div className="absolute right-6 sm:right-14 top-1/2 -translate-y-1/2 w-32 h-20 rounded-xl border-2 border-red-500/80 animate-ping pointer-events-none" />
              )}

              {/* ANIMATED RED RUBBER STAMP "BỤP!" */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={stampKey}
                  initial={{ scale: 3.2, opacity: 0, rotate: -28, y: -70 }}
                  animate={{ scale: 1, opacity: 0.95, rotate: -7, y: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 15,
                    mass: 0.8,
                    delay: 0.45,
                  }}
                  className="relative cursor-pointer select-none"
                  onClick={triggerStamp}
                  title="Bấm để đóng dấu 'bụp' lại"
                >
                  {/* Outer Exclusive Stamp Box */}
                  <div className="border-[3px] border-red-600 rounded-lg px-4 py-2 bg-red-500/5 backdrop-blur-2xs shadow-xs text-center">
                    <div className="text-[9px] font-sans font-black tracking-widest text-red-600 uppercase border-b border-red-600/60 pb-0.5">
                      ★ HSAROOM ASSESSMENT ★
                    </div>
                    <div className="my-0.5">
                      <span className="font-serif italic font-black text-xl sm:text-2xl text-red-600 tracking-wider inline-block">
                        ĐÃ XÁC THỰC
                      </span>
                    </div>
                    <div className="text-[8px] font-sans font-bold text-red-600 uppercase tracking-tight">
                      KẾT QUẢ THI THỬ HSA
                    </div>
                  </div>

                  {/* Stamp Speckles Effect */}
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-600/30" />
                  <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 rounded-full bg-red-600/40" />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="font-serif font-bold text-xs sm:text-sm text-slate-900 mt-0.5">
              BAN CHUYÊN MÔN KHẢO THÍ HSAROOM
            </div>
            <div className="font-serif text-[11px] text-slate-600 uppercase font-semibold">
              ACADEMIC COMMITTEE
            </div>
          </div>
        </div>

        {/* 6. BOTTOM INSTITUTIONAL FOOTER */}
        <div className="mt-8 pt-4 border-t border-slate-200 text-slate-600 text-[10px] sm:text-[11px] font-sans leading-relaxed">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <p className="font-semibold text-slate-800">
                Nền tảng Luyện thi & Khảo thí Đánh giá Năng lực HSA Master (HSARoom.edu.vn)
              </p>
              <p className="text-slate-500">
                Dành riêng cho học sinh ôn luyện kỳ thi Đánh giá Năng lực HSA
              </p>
            </div>
            <div className="text-left sm:text-right text-slate-500 font-mono text-[10px]">
              <p>Hệ thống Khảo thí Trực tuyến</p>
              <p>support@hsaroom.edu.vn</p>
            </div>
          </div>

          <p className="mt-2 text-[9px] text-slate-400 font-serif italic border-t border-slate-100 pt-1">
            * Lưu ý: Bản chứng nhận này phản ánh kết quả thi thử trên hệ thống HSARoom nhằm mục đích định hướng và rèn luyện năng lực cá nhân, không thay thế phiếu báo điểm chính thức do Hội đồng Khảo thí ĐHQGHN cấp.
          </p>
        </div>

      </div>
    </div>
  );

  // If used as a standalone / inline view
  if (!isModal) {
    return (
      <div className="space-y-6">
        {/* Floating Action Bar */}
        <div className="no-print bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 max-w-[850px] mx-auto">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <Award className="w-5 h-5" />
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Phiếu Báo Điểm HSA (Bản Web Độc Quyền)</h4>
              <p className="text-xs text-slate-500">Ghi nhận thành tích thi thử trên HSARoom</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerStamp}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-50 text-red-700 hover:bg-red-100 transition-colors cursor-pointer border border-red-200"
              title="Kích hoạt lại hiệu ứng đóng dấu bụp"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đóng Dấu Lại (Bụp!)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{isCopied ? "Đã chép link" : "Chia sẻ"}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800 shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>In / Tải PDF</span>
            </button>
          </div>
        </div>

        {certificateContent}
      </div>
    );
  }

  // Modal Mode
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-[900px] my-auto bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* Modal Header Bar */}
            <div className="no-print bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">Chứng Nhận Kết Quả Thi Thử HSA</h3>
                  <p className="text-[11px] text-slate-400">Hệ thống Khảo thí Độc bản HSARoom</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerStamp}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600/20 text-red-300 hover:bg-red-600/30 transition-colors cursor-pointer border border-red-500/30 hidden sm:inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Đóng dấu lại</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-500 shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In / PDF</span>
                </button>

                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-2 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-8 max-h-[85vh] overflow-y-auto bg-slate-100/50">
              {certificateContent}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
