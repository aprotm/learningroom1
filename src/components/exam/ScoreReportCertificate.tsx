"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ScoreReportData {
  candidateName: string;
  candidateDob?: string; // can be "2008" or "18-12-2008"
  candidateNumber?: string; // SBD e.g. "HSA-10322"
  testDate?: string;
  testTime?: string;
  testCode?: string;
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
 * NFC Unicode normalizer to completely eliminate decomposed diacritics
 * and prevent letter-spacing splitting on Vietnamese text.
 */
function nfc(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return "";
  return String(text).normalize("NFC");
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

  // Live date & time generated on client to always show live completion time
  const [liveDateTime, setLiveDateTime] = useState<{
    dateStr: string;
    timeStr: string;
    day: string;
    month: string;
    year: string;
  }>({
    dateStr: "19-10-2026",
    timeStr: "20:55",
    day: "19",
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

  const sbd = data.candidateNumber || "HSA-41648";

  // Score qualification evaluation
  const scoreTier = useMemo(() => {
    const s = data.totalScore;
    if (s >= 110) {
      return {
        label: "Xuất Sắc (Top 5% Toàn Quốc)",
        badgeBg: "bg-amber-100 text-amber-900 border-amber-300",
        summary: "Đạt ngưỡng tuyển thẳng các trường đại học trọng điểm",
      };
    }
    if (s >= 90) {
      return {
        label: "Khá Giỏi (Cạnh Tranh Cao)",
        badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-300",
        summary: "Điểm số cạnh tranh vào các ngành đào tạo hot",
      };
    }
    if (s >= 75) {
      return {
        label: "Đạt Ngưỡng Xét Tuyển",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        summary: "Đủ điều kiện xét tuyển theo phương thức ĐGNL",
      };
    }
    return {
      label: "Cần Củng Cố Năng Lực",
      badgeBg: "bg-slate-100 text-slate-800 border-slate-300",
      summary: "Cần ôn tập chuyên sâu các chuyên đề còn hổng",
    };
  }, [data.totalScore]);

  const certificateContent = (
    <div 
      className="relative bg-white text-slate-900 border-2 border-[#09351e]/30 shadow-2xl rounded-sm print:shadow-none print:border-none print:m-0 w-full max-w-[860px] mx-auto overflow-hidden"
      style={{
        fontFeatureSettings: "normal",
        letterSpacing: "normal",
      }}
    >
      {/* ===== PRINT STYLES ===== */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #hsaroom-exclusive-certificate, #hsaroom-exclusive-certificate * {
            visibility: visible !important;
          }
          #hsaroom-exclusive-certificate {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 16px !important;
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

      {/* Decorative Outer Certificate Frame */}
      <div 
        id="hsaroom-exclusive-certificate" 
        className="p-6 sm:p-10 relative bg-[#fffefc]"
        style={{
          fontFeatureSettings: "normal",
          letterSpacing: "normal",
        }}
      >
        {/* Classical Double Frame Certificate Border with Ornate Corners */}
        <div className="absolute inset-2 sm:inset-3 border-2 border-[#09351e]/50 pointer-events-none rounded-xs" />
        <div className="absolute inset-3 sm:inset-4 border border-[#b89758]/60 pointer-events-none" />

        {/* Ornate Corner Accents */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#b89758] pointer-events-none" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#b89758] pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#b89758] pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#b89758] pointer-events-none" />

        {/* Subtle Background Guilloche Seal Watermark */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.03] flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          <svg viewBox="0 0 600 600" className="w-[500px] h-[500px] text-emerald-950 fill-current">
            <circle cx="300" cy="300" r="280" stroke="currentColor" strokeWidth="4" fill="none" />
            <circle cx="300" cy="300" r="240" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" fill="none" />
            <circle cx="300" cy="300" r="200" stroke="currentColor" strokeWidth="3" fill="none" />
            <path d="M300 120 L330 240 L450 240 L355 315 L390 435 L300 360 L210 435 L245 315 L150 240 L270 240 Z" />
          </svg>
        </div>

        {/* 1. TOP INSTITUTIONAL HEADER (SOLEMN NATIONAL ACADEMIC BANNER) */}
        <div className="bg-[#08331e] text-white px-6 py-4 rounded-xs flex items-center justify-between shadow-xs mb-6 sm:mb-8 border-b-2 border-[#b89758]/50">
          <div className="text-left flex items-center gap-4">
            
            {/* Custom SVG Official Academic Crest (Replacing generic Lucide GraduationCap) */}
            <div className="w-12 h-12 rounded-full bg-white/5 border border-[#b89758]/70 flex items-center justify-center shrink-0 shadow-inner">
              <svg viewBox="0 0 100 100" className="w-9 h-9" fill="none">
                {/* Concentric rings */}
                <circle cx="50" cy="50" r="46" stroke="#b89758" strokeWidth="1.5" />
                <circle cx="50" cy="50" r="42" stroke="#b89758" strokeWidth="0.8" strokeDasharray="2 2" />
                {/* Classical Crossed Laurels */}
                <path d="M26 68 C 22 55, 25 38, 38 28 C 36 38, 38 52, 48 62" stroke="#f5d77f" strokeWidth="1.3" strokeLinecap="round" />
                <path d="M74 68 C 78 55, 75 38, 62 28 C 64 38, 62 52, 52 62" stroke="#f5d77f" strokeWidth="1.3" strokeLinecap="round" />
                {/* Open Book of Knowledge */}
                <path d="M34 54 C 42 50, 48 52, 50 56 C 52 52, 58 50, 66 54 L 66 40 C 58 37, 52 39, 50 43 C 48 39, 42 37, 34 40 Z" fill="#b89758" fillOpacity="0.3" stroke="#f5d77f" strokeWidth="1.2" />
                <line x1="50" y1="43" x2="50" y2="56" stroke="#f5d77f" strokeWidth="1.2" />
                {/* Guiding Knowledge Star */}
                <polygon points="50,22 52,27 57,27 53,30 55,35 50,32 45,35 47,30 43,27 48,27" fill="#f5d77f" />
              </svg>
            </div>

            <div>
              <h2 className="text-xs sm:text-sm font-bold tracking-normal uppercase leading-tight text-white font-serif">
                {nfc("HỆ THỐNG KHẢO THÍ CHUẨN HÓA HSAROOM")}
              </h2>
              <h3 className="text-[11px] sm:text-xs font-semibold tracking-normal text-emerald-100 flex items-center gap-1.5 mt-0.5">
                <span>{nfc("HỘI ĐỒNG ĐÁNH GIÁ NĂNG LỰC HỌC SINH TRUNG HỌC PHỔ THÔNG")}</span>
              </h3>
              <p className="text-[9.5px] italic text-[#f5d77f]/80 tracking-normal mt-0.5 font-serif">
                National Standardized Assessment & Aptitude Testing System
              </p>
            </div>
          </div>

          {/* Safe Brand Practice Badge (Zero VNU trademark infringement) */}
          <div className="bg-[#052214] px-3.5 py-1.5 rounded-xs border border-[#b89758]/50 shadow-xs text-right shrink-0">
            <span className="block font-black text-xs text-[#f5d77f] tracking-tight uppercase leading-none">
              HSAROOM
            </span>
            <span className="block text-[8px] font-bold text-emerald-200 tracking-normal uppercase mt-0.5">
              BẢN THI THỬ
            </span>
          </div>
        </div>

        {/* 2. CERTIFICATE TITLE (ELEGANT BILINGUAL CEREMONIAL PRESENTATION) */}
        <div className="text-center mb-6 sm:mb-8 pb-5 border-b border-slate-200/90 relative">
          <div className="inline-block">
            <span className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#b89758] block mb-1">
              BẢN GHI NHẬN KẾT QUẢ KHẢO THÍ • OFFICIAL MOCK REPORT
            </span>
            <h1 className="text-lg sm:text-2xl font-black text-[#08331e] tracking-normal uppercase leading-snug font-serif">
              {nfc("CHỨNG NHẬN KẾT QUẢ THI THỬ HSA")}
            </h1>
            <h2 className="text-xs sm:text-sm font-bold text-slate-700 tracking-normal uppercase mt-0.5">
              {nfc("BÀI THI ĐÁNH GIÁ NĂNG LỰC HỌC SINH TRUNG HỌC PHỔ THÔNG")}
            </h2>
            <p className="text-[11px] sm:text-xs italic font-normal text-slate-500 mt-1">
              High School Student Assessment Standardized Practice Examination
            </p>
          </div>

          {/* Classical Ornamental Center Divider */}
          <div className="flex items-center justify-center gap-2 mt-3 text-[#b89758]/70">
            <span className="h-[1px] w-20 bg-[#b89758]/40" />
            <span className="text-xs">◆</span>
            <span className="h-[1px] w-20 bg-[#b89758]/40" />
          </div>
        </div>

        {/* 3. CANDIDATE OFFICIAL ROSTER CARD */}
        <div className="bg-[#fbfbf9] border border-slate-200 rounded-xl p-4 sm:p-5 mb-6 sm:mb-8 flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-5">
          
          {/* Candidate Details Grid */}
          <div className="flex-1 w-full space-y-2.5 text-xs sm:text-[13px] text-slate-800">
            
            {/* Full Name */}
            <div className="grid grid-cols-12 items-baseline py-0.5 border-b border-slate-200/70 pb-1.5">
              <span className="col-span-5 text-slate-600 font-medium">
                {nfc("Người dự thi")} <span className="italic text-slate-400 font-normal">- Full Name:</span>
              </span>
              <div className="col-span-7 font-bold uppercase tracking-normal text-slate-950 flex items-center gap-2">
                {isEditingName ? (
                  <input
                    type="text"
                    value={editableName}
                    onChange={(e) => setEditableName(e.target.value)}
                    onBlur={() => setIsEditingName(false)}
                    autoFocus
                    className="border-b border-emerald-700 font-bold uppercase px-1 py-0.5 outline-none bg-emerald-50/50 w-full"
                  />
                ) : (
                  <span 
                    onClick={() => setIsEditingName(true)}
                    className="hover:underline cursor-pointer group flex items-center gap-1.5"
                    title="Bấm để chỉnh sửa tên hiển thị trên phiếu"
                  >
                    <span>{nfc(editableName)}</span>
                    <span className="no-print opacity-0 group-hover:opacity-100 text-[10px] text-emerald-800 lowercase font-normal">(sửa)</span>
                  </span>
                )}
              </div>
            </div>

            {/* Candidate ID / Số Báo Danh */}
            <div className="grid grid-cols-12 items-baseline py-0.5 border-b border-slate-200/70 pb-1.5">
              <span className="col-span-5 text-slate-600 font-medium">
                {nfc("Số báo danh")} <span className="italic text-slate-400 font-normal">- Candidate No:</span>
              </span>
              <span className="col-span-7 font-mono font-bold text-sm text-[#08331e] tracking-wider">
                {sbd}
              </span>
            </div>

            {/* Year of Birth */}
            <div className="grid grid-cols-12 items-baseline py-0.5 border-b border-slate-200/70 pb-1.5">
              <span className="col-span-5 text-slate-600 font-medium">
                {nfc("Năm sinh")} <span className="italic text-slate-400 font-normal">- Birth Year:</span>
              </span>
              <span className="col-span-7 font-semibold text-slate-900">{birthYear}</span>
            </div>

            {/* Completed Live Time */}
            <div className="grid grid-cols-12 items-baseline py-0.5 border-b border-slate-200/70 pb-1.5">
              <span className="col-span-5 text-slate-600 font-medium">
                {nfc("Thời gian nộp bài")} <span className="italic text-slate-400 font-normal">- Completed:</span>
              </span>
              <span className="col-span-7 font-semibold text-slate-900 flex items-center gap-2">
                <span>{liveDateTime.dateStr}</span>
                <span className="text-slate-500 font-normal">• {liveDateTime.timeStr}</span>
              </span>
            </div>

            {/* Exam Name */}
            <div className="grid grid-cols-12 items-baseline py-0.5">
              <span className="col-span-5 text-slate-600 font-medium">
                {nfc("Đề thi")} <span className="italic text-slate-400 font-normal">- Exam:</span>
              </span>
              <span className="col-span-7 font-medium text-slate-800 line-clamp-1" title={data.examTitle}>
                {nfc(data.examTitle)}
              </span>
            </div>
          </div>

          {/* Student Profile / Photo Box (Solemn 3x4 Examination Mount with Dry Seal) */}
          <div className="shrink-0 relative">
            <div className="w-24 sm:w-28 h-32 sm:h-36 bg-[#f4f2ec] border-2 border-slate-300 rounded-sm shadow-2xs flex flex-col items-center justify-between p-2 relative overflow-hidden group">
              {data.avatarUrl ? (
                <img 
                  src={data.avatarUrl} 
                  alt={data.candidateName} 
                  className="w-full h-full object-cover" 
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center relative">
                  {/* Subtle Guilloche photo background */}
                  <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(#08331e_1px,transparent_1px)] [background-size:8px_8px]" />

                  {/* Dignified Classical Silhouette (No generic cartoon icons) */}
                  <svg viewBox="0 0 60 70" className="w-14 h-16 text-slate-400 fill-current opacity-85" aria-hidden="true">
                    {/* Head */}
                    <circle cx="30" cy="22" r="13" />
                    {/* Torso & Formal Collared Attire */}
                    <path d="M10 65 C 10 46, 20 40, 30 40 C 40 40, 50 46, 50 65 Z" />
                    <polygon points="30,42 26,52 34,52" fill="#f4f2ec" />
                  </svg>
                  
                  <span className="text-[8.5px] text-slate-500 font-bold uppercase tracking-wider mt-1 relative z-10">
                    ẢNH THẺ 3x4
                  </span>
                </div>
              )}

              {/* Official Electronic Embossed Dry Seal (Dấu giáp lai ảnh chuẩn khảo thí) */}
              <div 
                className="absolute -bottom-3 -right-3 w-16 h-16 rounded-full border border-red-600/40 pointer-events-none select-none flex items-center justify-center rotate-[-15deg] opacity-75"
                title="Dấu giáp lai điện tử"
              >
                <div className="w-14 h-14 rounded-full border border-dashed border-red-600/50 flex flex-col items-center justify-center p-0.5 text-center">
                  <span className="text-[5.5px] font-black tracking-tight text-red-700 uppercase leading-none">
                    HỘI ĐỒNG KHẢO THÍ
                  </span>
                  <span className="text-[7px] text-red-600 font-black my-0.5">★</span>
                  <span className="text-[5.5px] font-bold tracking-tight text-red-700 uppercase leading-none">
                    ĐÃ ĐỐI CHIẾU
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. REFINED 4 SCORE CARDS (ACADEMIC ASSESSMENT RUBRIC) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 my-6 sm:my-8 text-center">
          
          {/* CARD 1: TỔNG ĐIỂM (PREMIUM FEATURE CARD) */}
          <div className="bg-[#f5f9f6] border-2 border-[#08331e]/50 rounded-xl p-3 sm:p-4 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#08331e]" />
            <div>
              <div className="text-xs sm:text-sm font-bold tracking-normal text-[#08331e] uppercase font-serif">
                {nfc("Tổng điểm bài thi")}
              </div>
              <div className="italic text-[11px] text-emerald-900 font-medium">
                Total Scaled Score
              </div>
            </div>
            
            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-3xl sm:text-4xl text-[#08331e] tracking-tight leading-none">
                {data.totalScore}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-emerald-800 ml-1">/ 150</span>
            </div>

            <div className="text-[10px] sm:text-[11px] font-semibold text-[#08331e] border-t border-emerald-300/70 pt-1.5">
              {scoreTier.label}
            </div>
          </div>

          {/* CARD 2: PHẦN 1 - TOÁN HỌC & XỬ LÝ SỐ LIỆU */}
          <div className="bg-white border-2 border-slate-200 border-t-4 border-t-blue-700 rounded-xl p-3 sm:p-4 shadow-xs flex flex-col justify-between">
            <div>
              <div className="text-xs sm:text-sm font-bold tracking-normal text-slate-900">
                {nfc("Phần 1 — Section 1")}
              </div>
              <div className="text-[11px] sm:text-xs text-blue-950 font-semibold leading-tight mt-0.5">
                {nfc("Toán học & Xử lý số liệu")}
              </div>
              <div className="italic text-[10px] text-slate-500">
                Quantitative Reasoning
              </div>
            </div>

            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-3xl text-slate-900 tracking-tight leading-none">
                {sec1.score}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-slate-400 ml-1">/ 50</span>
            </div>

            <div className="text-[10px] sm:text-[11px] font-semibold text-blue-800 border-t border-slate-100 pt-1.5">
              {nfc("Bắt buộc • Compulsory")}
            </div>
          </div>

          {/* CARD 3: PHẦN 2 - NGÔN NGỮ & VĂN HỌC */}
          <div className="bg-white border-2 border-slate-200 border-t-4 border-t-indigo-700 rounded-xl p-3 sm:p-4 shadow-xs flex flex-col justify-between">
            <div>
              <div className="text-xs sm:text-sm font-bold tracking-normal text-slate-900">
                {nfc("Phần 2 — Section 2")}
              </div>
              <div className="text-[11px] sm:text-xs text-indigo-950 font-semibold leading-tight mt-0.5">
                {nfc("Ngôn ngữ — Văn học")}
              </div>
              <div className="italic text-[10px] text-slate-500">
                Qualitative Reasoning
              </div>
            </div>

            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-3xl text-slate-900 tracking-tight leading-none">
                {sec2.score}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-slate-400 ml-1">/ 50</span>
            </div>

            <div className="text-[10px] sm:text-[11px] font-semibold text-indigo-800 border-t border-slate-100 pt-1.5">
              {nfc("Bắt buộc • Compulsory")}
            </div>
          </div>

          {/* CARD 4: PHẦN 3 - TỰ CHỌN KHOA HỌC HOẶC TIẾNG ANH */}
          <div className="bg-white border-2 border-slate-200 border-t-4 border-t-amber-600 rounded-xl p-3 sm:p-4 shadow-xs flex flex-col justify-between">
            <div>
              <div className="text-xs sm:text-sm font-bold tracking-normal text-slate-900">
                {nfc("Phần 3 — Section 3")}
              </div>
              <div className="text-[11px] sm:text-xs text-amber-950 font-semibold leading-tight mt-0.5">
                {nfc("Khoa học / Tiếng Anh")}
              </div>
              <div className="italic text-[10px] text-slate-500">
                Elective Domain
              </div>
            </div>

            <div className="my-2 sm:my-3">
              <span className="font-sans font-black text-2xl sm:text-3xl text-slate-900 tracking-tight leading-none">
                {sec3.score}
              </span>
              <span className="font-sans text-xs sm:text-sm font-bold text-slate-400 ml-1">/ 50</span>
            </div>

            <div className="text-[10px] sm:text-[11px] font-semibold text-amber-800 border-t border-slate-100 pt-1.5">
              {nfc("Tự chọn • Elective*")}
            </div>
          </div>
        </div>

        {/* 5. CEREMONIAL RATIFICATION FOOTER (IMAGE 1 QR CODE REMOVED, SOLEMN ADMINISTRATIVE SEAL) */}
        <div className="mt-10 pt-6 border-t-2 border-slate-200 flex flex-col sm:flex-row items-end justify-between gap-6">
          
          {/* Left: Security Checksum & Reference Code (Solemn & Minimalist, No Clunky QR) */}
          <div className="w-full sm:w-auto text-left space-y-1.5 text-[10px] sm:text-[11px] text-slate-500">
            <div className="font-mono text-slate-700 font-semibold flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
              <span>{nfc(`MÃ BẢN GHI: HSA-${sbd}-${liveDateTime.year}`)}</span>
            </div>
            <p className="text-slate-500">
              {nfc("Hệ thống Khảo thí Độc bản HSARoom")}
            </p>
            <p className="font-mono text-[9.5px] text-slate-400">
              Tra cứu trực tuyến: hsaroom.edu.vn/verify
            </p>
          </div>

          {/* Right: Institutional Date, Committee Title, Hand Signature & Official Red Stamp */}
          <div className="w-full sm:w-72 text-center sm:text-right relative">
            
            {/* DATE LINE: NO "Hà Nội," prefix */}
            <div className="italic text-xs sm:text-[13px] text-slate-800 font-medium font-serif">
              {nfc(`Ngày ${liveDateTime.day} tháng ${liveDateTime.month} năm ${liveDateTime.year}`)}
            </div>
            
            <div className="font-bold text-xs sm:text-sm text-slate-900 uppercase tracking-normal mt-1 font-serif">
              {nfc("TM. HỘI ĐỒNG KHẢO THÍ ĐGNL HSA")}
            </div>
            <div className="italic text-[10.5px] text-slate-600 uppercase tracking-normal">
              TRƯỞNG BAN CHUYÊN MÔN KHẢO THÍ
            </div>

            {/* STAMP & SIGNATURE LANDING ZONE */}
            <div className="min-h-[110px] relative flex items-center justify-center sm:justify-end my-1">
              
              {/* Authentic Cursive Digital Signature Art */}
              <div className="absolute right-8 sm:right-20 top-4 text-blue-950/70 pointer-events-none select-none">
                <svg width="150" height="55" viewBox="0 0 150 55" fill="none">
                  <path 
                    d="M10 38 C 25 15, 35 10, 48 30 C 58 45, 62 25, 75 18 C 90 10, 95 35, 110 22 C 122 12, 130 28, 142 20" 
                    stroke="currentColor" 
                    strokeWidth="2.2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                  />
                  <path 
                    d="M30 46 C 45 42, 85 40, 135 36" 
                    stroke="currentColor" 
                    strokeWidth="1.5" 
                    strokeLinecap="round" 
                  />
                </svg>
                <span className="block text-[10px] font-serif italic text-blue-950/80 text-center -mt-2">
                  Ban Chuyên Môn Khảo Thí
                </span>
              </div>

              {/* SHOCKWAVE RIPPLE (Fires when stamp lands) */}
              {showShockwave && (
                <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 w-32 h-20 rounded-xl border-2 border-red-500/80 animate-ping pointer-events-none" />
              )}

              {/* ANIMATED OFFICIAL RED RUBBER STAMP "BỤP!" */}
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
                  className="relative cursor-pointer select-none z-10 mr-1 sm:mr-3"
                  onClick={triggerStamp}
                  title="Bấm để đóng dấu xác thực lại"
                  role="button"
                  tabIndex={0}
                  aria-label="Đóng dấu xác thực lại"
                >
                  {/* Official Double-Border Circular / Rectangular Assessment Seal */}
                  <div className="border-[2.5px] border-red-600 rounded-lg px-3.5 py-1.5 bg-red-500/5 backdrop-blur-2xs shadow-xs text-center border-double">
                    <div className="text-[8px] font-sans font-black tracking-normal text-red-600 uppercase border-b border-red-600/50 pb-0.5">
                      ★ HSAROOM ASSESSMENT ★
                    </div>
                    <div className="my-0.5">
                      <span className="font-serif italic font-black text-lg sm:text-xl text-red-600 tracking-normal inline-block">
                        {nfc("ĐÃ XÁC THỰC")}
                      </span>
                    </div>
                    <div className="text-[7.5px] font-sans font-bold text-red-600 uppercase tracking-normal">
                      {nfc("KẾT QUẢ THI THỬ HSA")}
                    </div>
                  </div>

                  {/* Stamp Speckles Effect */}
                  <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-600/30" />
                  <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 rounded-full bg-red-600/40" />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="font-bold text-xs sm:text-sm text-slate-900 mt-1 font-serif">
              {nfc("BAN CHUYÊN MÔN KHẢO THÍ HSAROOM")}
            </div>
            <div className="text-[9.5px] text-slate-500 font-semibold uppercase">
              {nfc("(ĐÃ KÝ SỐ VÀ ĐÓNG DẤU ĐIỆN TỬ)")}
            </div>
          </div>
        </div>

        {/* 6. BOTTOM INSTITUTIONAL FOOTER */}
        <div className="mt-8 pt-4 border-t border-slate-200 text-slate-500 text-[9.5px] sm:text-[10px] leading-relaxed">
          <p className="italic">
            {nfc("* Lưu ý: Phiếu báo điểm này phản ánh kết quả thi thử trên hệ thống khảo thí chuẩn hóa HSARoom nhằm mục đích định hướng và rèn luyện năng lực học sinh, không thay thế giấy báo điểm chính thức do Hội đồng Khảo thí Đại học Quốc gia Hà Nội cấp.")}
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
        <div className="no-print bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3 max-w-[860px] mx-auto">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-[#08331e] border border-emerald-200/80 flex items-center justify-center font-serif font-black text-sm">
              HSA
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                {nfc("Phiếu Báo Điểm HSA (Bản Web Độc Quyền)")}
              </h4>
              <p className="text-xs text-slate-500">
                {nfc("Ghi nhận thành tích thi thử trên hệ thống khảo thí HSARoom")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={triggerStamp}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-50 text-red-700 hover:bg-red-100 transition-colors cursor-pointer border border-red-200"
              title="Kích hoạt lại hiệu ứng đóng dấu bụp"
              aria-label="Đóng dấu lại"
            >
              <span>{nfc("Đóng Dấu Lại (Bụp!)")}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
              aria-label="Chia sẻ kết quả"
            >
              <span>{isCopied ? nfc("Đã chép link") : nfc("Chia sẻ")}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#08331e] text-white hover:bg-[#052214] shadow-sm transition-all cursor-pointer"
              aria-label="In phiếu báo điểm hoặc tải PDF"
            >
              <span>{nfc("In / Tải PDF")}</span>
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
            <div className="no-print bg-[#08331e] text-white px-6 py-4 flex items-center justify-between border-b border-[#b89758]/50">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white/10 border border-[#b89758]/60 flex items-center justify-center text-[#f5d77f] font-serif font-black text-xs">
                  HSA
                </span>
                <div>
                  <h3 className="text-sm font-bold leading-tight font-serif">
                    {nfc("Chứng Nhận Kết Quả Thi Thử HSA")}
                  </h3>
                  <p className="text-[11px] text-emerald-200">
                    {nfc("Hệ thống Khảo thí Độc bản HSARoom")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerStamp}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600/20 text-red-300 hover:bg-red-600/30 transition-colors cursor-pointer border border-red-500/30 hidden sm:inline-flex items-center gap-1"
                >
                  <span>{nfc("Đóng dấu lại")}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#b89758] text-[#08331e] hover:bg-[#d4af37] shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 font-bold"
                >
                  <span>{nfc("In / PDF")}</span>
                </button>

                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900/60 transition-colors ml-2 cursor-pointer font-bold text-lg leading-none"
                    aria-label="Đóng cửa sổ"
                  >
                    ×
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
