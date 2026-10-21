"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toPng } from "html-to-image";
import { Camera, Check, Loader2, Printer, Share2, Zap } from "lucide-react";

export interface ScoreReportData {
  candidateName: string;
  candidateDob?: string; // e.g. "2008" or "18-12-2008"
  candidateNumber?: string; // SBD e.g. "HSA-48921"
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
 * NFC Unicode normalizer to ensure consistent character representation
 */
function nfc(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return "";
  return String(text).normalize("NFC");
}

/**
 * Tính toán vị trí phân vị (Percentile Rank) và đánh giá khách quan dựa trên
 * phổ điểm thực tế công bố từ 116.839 lượt thi ĐGNL (Điểm TB: 79.39, Trung vị: 79.0, ĐLC: 15.0).
 */
function getHsaBenchmarkStats(score: number) {
  const s = Math.max(0, Math.min(150, score));
  const mean = 79.39;
  const median = 79.0;
  const diffFromMean = (s - mean).toFixed(1);

  if (s >= 115) {
    return {
      topRank: "Top 1.5%",
      percentile: 98.5,
      tierBadge: "Xuất Sắc (Top 1.5%)",
      badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
      diffFromMean: `+${diffFromMean}`,
      comparisonText: "Vượt qua 98.5% tổng số lượt thi trong phổ điểm tham chiếu",
      admissionContext: "Mức điểm thuộc nhóm tinh hoa, đủ điều kiện xét tuyển thẳng vào các ngành cạnh tranh nhất của các trường đại học hàng đầu.",
    };
  }
  if (s >= 105) {
    return {
      topRank: "Top 5.2%",
      percentile: 94.8,
      tierBadge: "Giỏi (Top 5.2%)",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-300",
      diffFromMean: `+${diffFromMean}`,
      comparisonText: "Vượt qua 94.8% tổng số lượt thi trong phổ điểm tham chiếu",
      admissionContext: "Thuộc nhóm có điểm số cạnh tranh rất cao, mở rộng cơ hội trúng tuyển vào các ngành 'hot' của các trường đại học trọng điểm.",
    };
  }
  if (s >= 100) {
    return {
      topRank: "Top 10.1%",
      percentile: 89.9,
      tierBadge: "Khá Giỏi (Top 10.1%)",
      badgeColor: "bg-emerald-100 text-emerald-900 border-emerald-300",
      diffFromMean: `+${diffFromMean}`,
      comparisonText: "Vượt qua 89.9% tổng số lượt thi trong phổ điểm tham chiếu",
      admissionContext: "Mức điểm có lợi thế lớn khi xét tuyển đại học bằng phương thức ĐGNL THPT.",
    };
  }
  if (s >= 90) {
    return {
      topRank: "Top 26.2%",
      percentile: 73.8,
      tierBadge: "Khá (Top 26.2%)",
      badgeColor: "bg-blue-100 text-blue-900 border-blue-300",
      diffFromMean: `+${diffFromMean}`,
      comparisonText: "Vượt qua 73.8% tổng số lượt thi trong phổ điểm tham chiếu",
      admissionContext: "Mức điểm an toàn và phổ biến để xét tuyển vào nhiều trường đại học đào tạo đa ngành.",
    };
  }
  if (s >= 80) {
    return {
      topRank: "Top 48.8%",
      percentile: 51.2,
      tierBadge: "Trên Trung Bình (Top 48.8%)",
      badgeColor: "bg-slate-100 text-slate-800 border-slate-300",
      diffFromMean: `+${diffFromMean}`,
      comparisonText: "Nằm trên mức trung bình chung của kỳ thi tham chiếu (Trung vị: 79.0)",
      admissionContext: "Đạt ngưỡng xét tuyển vào các trường đại học có mức cạnh tranh vừa phải.",
    };
  }
  if (s >= 75) {
    return {
      topRank: "Top 61.1%",
      percentile: 38.9,
      tierBadge: "Đạt Ngưỡng Cơ Bản (Top 61.1%)",
      badgeColor: "bg-slate-100 text-slate-800 border-slate-300",
      diffFromMean: `${diffFromMean}`,
      comparisonText: "Thuộc 61.1% thí sinh vượt qua ngưỡng sàn đảm bảo chất lượng",
      admissionContext: "Đạt ngưỡng đảm bảo chất lượng đầu vào của nhiều trường đại học xét tuyển ĐGNL.",
    };
  }
  return {
    topRank: "Dưới Ngưỡng 75",
    percentile: Math.max(5, Math.round((s / 75) * 35)),
    tierBadge: "Cần Tăng Cường Ôn Luyện",
    badgeColor: "bg-rose-100 text-rose-900 border-rose-300",
    diffFromMean: `${diffFromMean}`,
    comparisonText: "Điểm số đang thấp hơn điểm trung bình chung toàn quốc (79.39)",
    admissionContext: "Cần tập trung củng cố lại các chuyên đề định lượng và định tính còn hổng để cải thiện điểm số.",
  };
}

export function ScoreReportCertificate({
  data,
  isOpen = true,
  onClose,
  isModal = false,
}: ScoreReportCertificateProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [editableName, setEditableName] = useState(data.candidateName || "HỌC VIÊN HSAROOM");
  const [isEditingName, setIsEditingName] = useState(false);

  // Live date & time
  const [liveDateTime, setLiveDateTime] = useState<{
    dateStr: string;
    timeStr: string;
    day: string;
    month: string;
    year: string;
  }>({
    dateStr: "21-10-2026",
    timeStr: "13:02",
    day: "21",
    month: "10",
    year: "2026",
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
      year: y,
    });
  }, []);

  useEffect(() => {
    if (data.candidateName) {
      setEditableName(data.candidateName);
    }
  }, [data.candidateName]);

  const [isExportingPng, setIsExportingPng] = useState(false);
  const [pngSuccess, setPngSuccess] = useState(false);

  const birthYear = useMemo(() => {
    if (!data.candidateDob) return "2008";
    const parts = data.candidateDob.split("-");
    return parts[parts.length - 1] || "2008";
  }, [data.candidateDob]);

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

  // Section scores
  const sec1 = data.sectionScores[0] || { score: 0, maxScore: 50 };
  const sec2 = data.sectionScores[1] || { score: 0, maxScore: 50 };
  const sec3 = data.sectionScores[2] || { score: 0, maxScore: 50 };

  const sbd = data.candidateNumber || "HSA-48921";

  // Deterministic checksum for telemetry & digital record
  const checksum = useMemo(() => {
    let hash = 0x5a17;
    const str = `${sbd}-${data.totalScore}-${data.candidateName || ""}`;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash + str.charCodeAt(i)) & 0xffffffff;
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(8, "0");
  }, [sbd, data.totalScore, data.candidateName]);

  // Exam performance telemetry
  const telemetry = useMemo(() => {
    const s1 = sec1.score;
    const s2 = sec2.score;
    const s3 = sec3.score;
    let peakName = "Tư duy định lượng";
    let peakPct = Math.round((s1 / 50) * 100);
    if (s2 / 50 > s1 / 50 && s2 / 50 >= s3 / 50) {
      peakName = "Tư duy định tính";
      peakPct = Math.round((s2 / 50) * 100);
    } else if (s3 / 50 > s1 / 50 && s3 / 50 > s2 / 50) {
      peakName = "Khoa học / Ngoại ngữ";
      peakPct = Math.round((s3 / 50) * 100);
    }
    const totalCorrect = s1 + s2 + s3;
    const accuracy = ((totalCorrect / 150) * 100).toFixed(1);
    return {
      peakName,
      peakPct,
      totalCorrect,
      accuracy,
    };
  }, [sec1.score, sec2.score, sec3.score]);

  // PNG Screenshot download handler
  const handleDownloadPng = async () => {
    const node = document.getElementById("hsaroom-official-certificate");
    if (!node) return;
    try {
      setIsExportingPng(true);
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        quality: 0.98,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      const cleanName = editableName.replace(/\s+/g, "_").toUpperCase();
      link.download = `Phieu_Diem_Thi_Thu_HSA_${cleanName}_${sbd}.png`;
      link.href = dataUrl;
      link.click();
      setPngSuccess(true);
      setTimeout(() => setPngSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to generate PNG screenshot:", err);
    } finally {
      setIsExportingPng(false);
    }
  };

  // Benchmark analysis
  const benchmarkStats = useMemo(() => {
    return getHsaBenchmarkStats(data.totalScore);
  }, [data.totalScore]);

  const certificateContent = (
    <div className="relative bg-white text-slate-900 border-2 border-slate-300 shadow-xl rounded-xs print:shadow-none print:border-none print:m-0 w-full max-w-[880px] mx-auto overflow-hidden font-sans">
      {/* ===== PRINT STYLES ===== */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #hsaroom-official-certificate, #hsaroom-official-certificate * {
            visibility: visible !important;
          }
          #hsaroom-official-certificate {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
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

      {/* Main Document Content Area */}
      <div 
        id="hsaroom-official-certificate" 
        role="region"
        aria-label="Phiếu báo điểm thi thử đánh giá năng lực học sinh THPT trên HSARoom"
        className="p-6 sm:p-12 relative bg-white"
      >
        {/* Subtle Frame */}
        <div className="absolute inset-2 sm:inset-3 border border-slate-200 pointer-events-none rounded-xs" aria-hidden="true" />

        {/* 1. PLATFORM HEADER & TEST COMPLETION TIMESTAMP (Zero Impersonation, Legally Safe) */}
        <header className="grid grid-cols-12 gap-4 pb-5 border-b border-slate-200">
          {/* Left: Practice Platform Info */}
          <div className="col-span-12 sm:col-span-7 text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="w-6 h-6 rounded-md bg-[#0B3B24] text-white flex items-center justify-center font-black text-xs">
                H
              </span>
              <p className="text-xs font-black uppercase tracking-wide text-slate-900">
                {nfc("HỆ THỐNG KHẢO THÍ TRỰC TUYẾN HSAROOM")}
              </p>
            </div>
            <p className="text-[11px] font-semibold text-slate-600">
              {nfc("Nền tảng thi thử & rèn luyện phương pháp chuẩn ĐGNL")}
            </p>
            <p className="text-[10.5px] font-mono text-slate-500">
              {nfc("Mã bài làm:")} <span className="font-bold text-slate-800">{sbd}</span> • {nfc("Khóa thi:")} {liveDateTime.year}
            </p>
          </div>

          {/* Right: Timestamp & Status */}
          <div className="col-span-12 sm:col-span-5 text-center sm:text-right space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
              {nfc("BẢN GHI THI THỬ TRỰC TUYẾN")}
            </span>
            <p className="text-xs font-semibold text-slate-700">
              {nfc(`Thời gian: ${liveDateTime.timeStr} • Ngày ${liveDateTime.dateStr}`)}
            </p>
            <p className="text-[10px] text-slate-400 italic">
              {nfc("Hệ thống tự động ghi nhận")}
            </p>
          </div>
        </header>

        {/* LEGAL DISCLAIMER BANNER (Khuyến cáo minh bạch) */}
        <div className="my-4 p-3 bg-amber-50/70 border border-amber-200/80 rounded-xs text-[11px] text-amber-900 leading-relaxed">
          <p>
            <strong>{nfc("Khuyến cáo:")}</strong> {nfc("Phiếu báo điểm này ghi nhận kết quả bài thi thử trên nền tảng luyện thi trực tuyến HSARoom nhằm mục đích tự học, định hướng phương pháp và đánh giá năng lực cá nhân. Nền tảng hoạt động độc lập, không đại diện và không có quan hệ pháp lý với bất kỳ trường đại học hay hội đồng khảo thí nhà nước nào. Kết quả thi thử này không có giá trị thay thế cho Giấy chứng nhận kết quả thi chính thức.")}
          </p>
        </div>

        {/* 2. DOCUMENT TITLE */}
        <section className="text-center my-6 space-y-1" aria-labelledby="certificate-heading">
          <h1 id="certificate-heading" className="text-xl sm:text-2xl font-black text-[#0B3B24] tracking-tight uppercase leading-snug">
            {nfc("PHIẾU BÁO ĐIỂM BÀI THI ĐÁNH GIÁ NĂNG LỰC")}
          </h1>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
            {nfc("BÀI KHẢO THÍ CHUẨN HÓA THEO CẤU TRÚC HSA (150 CÂU • 195 PHÚT)")}
          </p>
          <p className="text-[11px] italic text-slate-500">
            {nfc("(Ghi nhận kết quả làm bài trực tuyến trên nền tảng HSARoom)")}
          </p>
        </section>

        {/* 3. CANDIDATE PROFILE & PHOTO SECTION */}
        <section 
          className="bg-slate-50 border border-slate-200 rounded-xs p-4 sm:p-5 mb-6 flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-5"
          aria-label="Thông tin thí sinh dự thi"
        >
          {/* Metadata Table */}
          <div className="flex-1 w-full space-y-2 text-xs text-slate-800">
            <div className="grid grid-cols-12 py-1 border-b border-slate-200">
              <span className="col-span-5 sm:col-span-4 text-slate-600 font-medium">
                {nfc("Họ và tên thí sinh:")}
              </span>
              <div className="col-span-7 sm:col-span-8 font-bold uppercase text-slate-950 text-sm tracking-wide flex items-center gap-2">
                {isEditingName ? (
                  <input
                    type="text"
                    value={editableName}
                    onChange={(e) => setEditableName(e.target.value)}
                    onBlur={() => setIsEditingName(false)}
                    autoFocus
                    className="border-b border-[#0B3B24] font-bold uppercase px-1 py-0.5 outline-none bg-emerald-50/50 w-full"
                    aria-label="Chỉnh sửa họ và tên thí sinh"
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

            <div className="grid grid-cols-12 py-1 border-b border-slate-200">
              <span className="col-span-5 sm:col-span-4 text-slate-600 font-medium">
                {nfc("Số báo danh (SBD):")}
              </span>
              <span className="col-span-7 sm:col-span-8 font-mono font-bold text-slate-900 text-sm tracking-wider">
                {sbd}
              </span>
            </div>

            <div className="grid grid-cols-12 py-1 border-b border-slate-200">
              <span className="col-span-5 sm:col-span-4 text-slate-600 font-medium">
                {nfc("Năm sinh:")}
              </span>
              <span className="col-span-7 sm:col-span-8 font-semibold text-slate-900">
                {birthYear}
              </span>
            </div>

            <div className="grid grid-cols-12 py-1 border-b border-slate-200">
              <span className="col-span-5 sm:col-span-4 text-slate-600 font-medium">
                {nfc("Thời gian hoàn thành:")}
              </span>
              <span className="col-span-7 sm:col-span-8 text-slate-900">
                <strong>{liveDateTime.timeStr}</strong> • {nfc(`Ngày ${liveDateTime.dateStr}`)}
              </span>
            </div>

            <div className="grid grid-cols-12 py-1">
              <span className="col-span-5 sm:col-span-4 text-slate-600 font-medium">
                {nfc("Đề thi khảo thí:")}
              </span>
              <span className="col-span-7 sm:col-span-8 font-semibold text-slate-900 line-clamp-1" title={data.examTitle}>
                {nfc(data.examTitle)}
              </span>
            </div>
          </div>

          {/* Candidate 3x4 Photo Box (Clean, Professional Academic Frame with User Avatar) */}
          <div className="shrink-0 flex flex-col items-center">
            <div className="w-28 h-36 bg-white border-2 border-slate-300 shadow-xs flex flex-col items-center justify-center relative overflow-hidden rounded-xs p-1">
              {data.avatarUrl ? (
                <img 
                  src={data.avatarUrl} 
                  alt={`Ảnh thẻ thí sinh ${editableName}`} 
                  className="w-full h-full object-cover rounded-xs" 
                />
              ) : (
                <div className="w-full h-full bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-400">
                  <svg className="w-12 h-14" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                  <span className="text-[9px] font-bold text-slate-500 uppercase mt-1 tracking-wider">
                    {nfc("ẢNH THẺ 3x4")}
                  </span>
                </div>
              )}
            </div>
            <span className="text-[10px] text-slate-500 mt-1 font-mono">CCCD / SBD</span>
          </div>
        </section>

        {/* 4. OFFICIAL SCORE TABLE (Pure Objective Data - Removed Subjective Column) */}
        <section className="mb-6" aria-label="Bảng điểm chi tiết các phần thi">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-300 text-xs text-left" role="table">
              <caption className="sr-only">Bảng điểm thi chuẩn hóa từng phần của thí sinh</caption>
              <thead>
                <tr className="bg-slate-100 text-slate-900 border-b border-slate-300 font-bold">
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-12">{nfc("TT")}</th>
                  <th scope="col" className="py-3 px-4 border-r border-slate-300">{nfc("Phần thi & Nội dung khảo thí")}</th>
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-28">{nfc("Số câu đúng")}</th>
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-28">{nfc("Điểm tối đa")}</th>
                  <th scope="col" className="py-3 px-4 text-center w-36">{nfc("Điểm đạt được")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {/* Row 1: Section 1 */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-medium text-slate-600">1</td>
                  <td className="py-3 px-4 border-r border-slate-200">
                    <p className="font-bold text-slate-900">{nfc("Phần 1: Toán học và Xử lí số liệu")}</p>
                    <p className="text-[11px] text-slate-500 italic">{nfc("Tư duy định lượng • Bắt buộc (75 phút)")}</p>
                  </td>
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono font-semibold text-slate-800">
                    {sec1.score} / 50
                  </td>
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono text-slate-600">50.0</td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-base text-[#0B3B24]">
                    {sec1.score.toFixed(1)}
                  </td>
                </tr>

                {/* Row 2: Section 2 */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-medium text-slate-600">2</td>
                  <td className="py-3 px-4 border-r border-slate-200">
                    <p className="font-bold text-slate-900">{nfc("Phần 2: Ngôn ngữ - Văn học")}</p>
                    <p className="text-[11px] text-slate-500 italic">{nfc("Tư duy định tính • Bắt buộc (60 phút)")}</p>
                  </td>
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono font-semibold text-slate-800">
                    {sec2.score} / 50
                  </td>
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono text-slate-600">50.0</td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-base text-[#0B3B24]">
                    {sec2.score.toFixed(1)}
                  </td>
                </tr>

                {/* Row 3: Section 3 */}
                <tr className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-medium text-slate-600">3</td>
                  <td className="py-3 px-4 border-r border-slate-200">
                    <p className="font-bold text-slate-900">{nfc(sec3.sectionTitle || "Phần 3: Khoa học hoặc Tiếng Anh")}</p>
                    <p className="text-[11px] text-slate-500 italic">{nfc("Phần Tự chọn • (60 phút)")}</p>
                  </td>
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono font-semibold text-slate-800">
                    {sec3.score} / 50
                  </td>
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono text-slate-600">50.0</td>
                  <td className="py-3 px-4 text-center font-mono font-bold text-base text-[#0B3B24]">
                    {sec3.score.toFixed(1)}
                  </td>
                </tr>

                {/* Total Row */}
                <tr className="bg-emerald-50/70 font-bold border-t-2 border-[#0B3B24]">
                  <td colSpan={2} className="py-3.5 px-4 border-r border-slate-300 text-left">
                    <p className="text-sm font-black uppercase text-[#0B3B24] tracking-wide">
                      {nfc("TỔNG ĐIỂM CHUNG (QUY ĐỔI THANG ĐIỂM 150):")}
                    </p>
                    <p className="text-[11px] font-normal text-slate-600 italic">
                      {nfc("Tổng thời gian làm bài: 195 phút • 150 câu hỏi")}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 border-r border-slate-300 text-center font-mono text-sm text-slate-900">
                    {sec1.score + sec2.score + sec3.score} / 150
                  </td>
                  <td className="py-3.5 px-3 border-r border-slate-300 text-center font-mono text-sm text-slate-700">
                    150.0
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono text-xl font-black text-[#0B3B24]">
                    {data.totalScore.toFixed(1)} <span className="text-xs font-semibold text-slate-600">/ 150</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. STATISTICAL BENCHMARK & PERCENTILE EVALUATION (Dựa trên số liệu phổ điểm chính thức) */}
        <section className="mb-8 bg-slate-50 border border-slate-200 rounded-xs p-4 sm:p-5" aria-label="Phân tích phổ điểm tham chiếu">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 mb-3">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wide text-slate-900 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0B3B24]" />
                {nfc("PHÂN TÍCH VỊ TRÍ NĂNG LỰC THEO PHỔ ĐIỂM THAM CHIẾU")}
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {nfc("Dựa trên số liệu phổ điểm ĐGNL chuẩn (116.839 lượt thi: Điểm trung bình 79.39, Trung vị 79.0, Độ lệch chuẩn 15.0)")}
              </p>
            </div>
            <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${benchmarkStats.badgeColor} shrink-0`}>
              {nfc(benchmarkStats.tierBadge)}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs mb-3">
            <div className="bg-white p-3 rounded-xs border border-slate-200">
              <span className="text-slate-500 block text-[11px] font-medium">{nfc("Thứ hạng bách phân vị:")}</span>
              <p className="font-mono text-lg font-black text-[#0B3B24] mt-0.5">{benchmarkStats.topRank}</p>
              <p className="text-[10.5px] text-slate-600 mt-0.5 leading-tight">{nfc(benchmarkStats.comparisonText)}</p>
            </div>

            <div className="bg-white p-3 rounded-xs border border-slate-200">
              <span className="text-slate-500 block text-[11px] font-medium">{nfc("So với điểm trung bình (79.39):")}</span>
              <p className="font-mono text-lg font-black text-slate-900 mt-0.5">{benchmarkStats.diffFromMean} {nfc("điểm")}</p>
              <p className="text-[10.5px] text-slate-600 mt-0.5 leading-tight">
                {Number(benchmarkStats.diffFromMean) >= 0 ? nfc("Nằm phía trên nửa phân bố phổ điểm") : nfc("Nằm phía dưới điểm trung bình toàn kỳ")}
              </p>
            </div>

            <div className="bg-white p-3 rounded-xs border border-slate-200">
              <span className="text-slate-500 block text-[11px] font-medium">{nfc("Định hướng tuyển sinh tham khảo:")}</span>
              <p className="text-[11px] font-semibold text-slate-800 mt-1 leading-snug">
                {nfc(benchmarkStats.admissionContext)}
              </p>
            </div>
          </div>

          {/* Normal Distribution Benchmark Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-600 font-medium">
              <span>{nfc(`Vị trí phân vị: ${benchmarkStats.percentile}%`)}</span>
              <span>{nfc("Ngưỡng sàn cạnh tranh cao: ≥ 90/150 (Top 26.2%) • Xuất sắc: ≥ 105/150 (Top 5.2%)")}</span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden" role="progressbar" aria-valuenow={benchmarkStats.percentile} aria-valuemin={0} aria-valuemax={100}>
              <div 
                className="bg-[#0B3B24] h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, Math.max(0, benchmarkStats.percentile))}%` }}
              />
            </div>
          </div>
        </section>

        {/* 6. VERIFICATION FOOTER & PLATFORM STAMP (Tượng trưng cho việc học sinh đã thi ở web HSARoom) */}
        <footer className="pt-6 border-t border-slate-200 grid grid-cols-12 gap-6 items-end">
          {/* Left: Exam Performance Telemetry & Digital Watermark (Thay thế QR tra cứu bằng thông số chiến thuật và mã vạch số hóa) */}
          <div className="col-span-12 sm:col-span-6 space-y-2.5 text-left">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-md bg-emerald-100 flex items-center justify-center text-[#0B3B24]">
                <Zap className="w-3 h-3" />
              </span>
              <p className="text-xs font-black uppercase tracking-wider text-slate-800">
                {nfc("CHỈ SỐ THỰC CHIẾN • EXAM TELEMETRY")}
              </p>
            </div>

            {/* 3 Metric Mini Cards */}
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-50 border border-slate-200 rounded-xs p-2">
                <span className="text-[10px] text-slate-500 block leading-tight">{nfc("Tốc độ TB:")}</span>
                <p className="font-mono text-xs font-bold text-slate-900 mt-0.5">~1.3 {nfc("phút/câu")}</p>
                <p className="text-[9px] text-slate-400 mt-0.5">{nfc("Nhịp độ tối ưu")}</p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xs p-2">
                <span className="text-[10px] text-slate-500 block leading-tight">{nfc("Độ chính xác:")}</span>
                <p className="font-mono text-xs font-bold text-emerald-800 mt-0.5">{telemetry.accuracy}%</p>
                <p className="text-[9px] text-slate-400 mt-0.5">{telemetry.totalCorrect}/150 {nfc("câu")}</p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xs p-2">
                <span className="text-[10px] text-slate-500 block leading-tight">{nfc("Thế mạnh:")}</span>
                <p className="font-mono text-xs font-bold text-[#0B3B24] mt-0.5 truncate" title={telemetry.peakName}>
                  {telemetry.peakPct}%
                </p>
                <p className="text-[9px] text-slate-500 mt-0.5 truncate">{nfc(telemetry.peakName)}</p>
              </div>
            </div>

            {/* Digital Barcode Strip & Secure Hash */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <svg viewBox="0 0 160 16" className="w-40 h-3.5 text-slate-800 fill-current opacity-80" aria-hidden="true">
                  <rect x="0" y="0" width="2" height="16" />
                  <rect x="3" y="0" width="1" height="16" />
                  <rect x="6" y="0" width="3" height="16" />
                  <rect x="11" y="0" width="1" height="16" />
                  <rect x="14" y="0" width="2" height="16" />
                  <rect x="18" y="0" width="4" height="16" />
                  <rect x="24" y="0" width="1" height="16" />
                  <rect x="27" y="0" width="2" height="16" />
                  <rect x="31" y="0" width="1" height="16" />
                  <rect x="34" y="0" width="3" height="16" />
                  <rect x="39" y="0" width="2" height="16" />
                  <rect x="43" y="0" width="1" height="16" />
                  <rect x="46" y="0" width="4" height="16" />
                  <rect x="52" y="0" width="2" height="16" />
                  <rect x="56" y="0" width="1" height="16" />
                  <rect x="59" y="0" width="3" height="16" />
                  <rect x="64" y="0" width="1" height="16" />
                  <rect x="67" y="0" width="2" height="16" />
                  <rect x="71" y="0" width="4" height="16" />
                  <rect x="77" y="0" width="1" height="16" />
                  <rect x="80" y="0" width="2" height="16" />
                  <rect x="84" y="0" width="3" height="16" />
                  <rect x="89" y="0" width="1" height="16" />
                  <rect x="92" y="0" width="2" height="16" />
                  <rect x="96" y="0" width="4" height="16" />
                  <rect x="102" y="0" width="2" height="16" />
                  <rect x="106" y="0" width="1" height="16" />
                  <rect x="109" y="0" width="3" height="16" />
                  <rect x="114" y="0" width="2" height="16" />
                  <rect x="118" y="0" width="1" height="16" />
                  <rect x="121" y="0" width="3" height="16" />
                  <rect x="126" y="0" width="2" height="16" />
                  <rect x="130" y="0" width="4" height="16" />
                  <rect x="136" y="0" width="1" height="16" />
                  <rect x="139" y="0" width="2" height="16" />
                  <rect x="143" y="0" width="3" height="16" />
                  <rect x="148" y="0" width="1" height="16" />
                  <rect x="151" y="0" width="2" height="16" />
                  <rect x="155" y="0" width="4" height="16" />
                </svg>
                <p className="font-mono text-[9px] text-slate-500 tracking-tight">
                  SER: {sbd} • CHK: 0x{checksum} • WEB-RECORD
                </p>
              </div>
              <p className="text-[10px] text-slate-400 italic text-right leading-tight max-w-[130px]">
                {nfc("* Lưu trữ trong hồ sơ rèn luyện cá nhân.")}
              </p>
            </div>
          </div>

          {/* Right: Platform Online Verification Stamp (Tượng trưng hoàn thành bài thi tại web) */}
          <div className="col-span-12 sm:col-span-6 text-center sm:text-right space-y-1 relative">
            <p className="text-xs font-bold uppercase text-slate-900">
              {nfc("BỘ PHẬN ĐIỀU HÀNH HỆ THỐNG")}
            </p>
            <p className="text-[11px] font-semibold uppercase text-slate-600">
              {nfc("NỀN TẢNG LUYỆN THI HSAROOM")}
            </p>

            {/* Signature & Web Assessment Verification Stamp */}
            <div className="min-h-[105px] relative flex items-center justify-center sm:justify-end my-1">
              {/* Dignified Digital Signature */}
              <div className="absolute right-12 sm:right-24 top-2 text-[#0f3b24] pointer-events-none select-none">
                <svg width="140" height="50" viewBox="0 0 150 55" fill="none" aria-hidden="true">
                  <path d="M10 38 C 25 15, 35 10, 48 30 C 58 45, 62 25, 75 18 C 90 10, 95 35, 110 22 C 122 12, 130 28, 142 20" stroke="#0f3b24" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M30 46 C 45 42, 85 40, 135 36" stroke="#0f3b24" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </div>

              {/* Web Assessment Verification Stamp (Con dấu xác nhận thi ở web HSARoom) */}
              <div className="relative z-10 w-28 h-28 rounded-full border-2 border-emerald-700/90 p-1 flex items-center justify-center select-none rotate-[-6deg] shadow-2xs bg-emerald-500/5">
                <div className="w-full h-full rounded-full border border-dashed border-emerald-700 flex flex-col items-center justify-between p-1.5 text-center text-emerald-800">
                  <span className="text-[6.5px] font-black uppercase tracking-tight leading-none mt-0.5">
                    {nfc("NỀN TẢNG LUYỆN THI HSAROOM")}
                  </span>
                  <div className="my-auto flex flex-col items-center">
                    <span className="text-[10px] font-black tracking-widest leading-none text-emerald-700">★ ★ ★</span>
                    <span className="text-[8.5px] font-black uppercase leading-tight tracking-wider mt-0.5">
                      {nfc("ĐÃ HOÀN THÀNH")}
                    </span>
                    <span className="text-[7.5px] font-bold uppercase leading-none text-emerald-700">
                      {nfc("BÀI THI THỬ")}
                    </span>
                  </div>
                  <span className="text-[6.5px] font-bold uppercase tracking-tight leading-none mb-0.5">
                    {nfc("XÁC THỰC HỆ THỐNG")}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs font-bold text-slate-800">
              {nfc("BAN QUẢN TRỊ HSAROOM")}
            </p>
            <p className="text-[10px] text-slate-500 italic">
              {nfc("(Xác nhận hoàn thành bài làm trên hệ thống)")}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );

  // Standalone Inline View
  if (!isModal) {
    return (
      <div className="space-y-6">
        {/* Floating Action Bar */}
        <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 max-w-[880px] mx-auto">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#0B3B24] text-white flex items-center justify-center font-bold text-xs tracking-wider">
              HSA
            </span>
            <div>
              <h4 className="text-sm font-bold text-slate-900 leading-tight">
                {nfc("Phiếu Báo Điểm Thi Thử HSA")}
              </h4>
              <p className="text-xs text-slate-500">
                {nfc("Ghi nhận kết quả làm bài • Tham chiếu phổ điểm thực tế 116.839 lượt thi")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isExportingPng}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold bg-[#0B3B24] text-white hover:bg-[#072617] shadow-xs transition-all cursor-pointer disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B24] focus-visible:ring-offset-2"
              aria-label="Chụp màn hình và tải phiếu điểm định dạng PNG"
            >
              {isExportingPng ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span>{nfc("Đang tạo ảnh PNG...")}</span>
                </>
              ) : pngSuccess ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-emerald-300" />
                  <span>{nfc("Đã lưu ảnh PNG!")}</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4 mr-2 text-emerald-300" />
                  <span>{nfc("Chụp & Tải Ảnh PNG")}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              aria-label="Sao chép liên kết chia sẻ phiếu điểm"
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              <span>{isCopied ? nfc("Đã chép link") : nfc("Chia sẻ")}</span>
            </button>
          </div>
        </div>

        {certificateContent}
      </div>
    );
  }

  // Modal View
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-[920px] my-auto bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden"
          >
            {/* Modal Header Bar */}
            <div className="no-print bg-[#0B3B24] text-white px-6 py-3.5 flex items-center justify-between border-b border-emerald-900">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white font-bold text-xs tracking-wider">
                  HSA
                </span>
                <div>
                  <h3 className="text-sm font-bold leading-tight">
                    {nfc("Phiếu Báo Điểm Thi Thử HSA")}
                  </h3>
                  <p className="text-[11px] text-emerald-200">
                    {nfc("Hệ thống Khảo thí Trực tuyến HSARoom")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={isExportingPng}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0B3B24] hover:bg-emerald-50 shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60"
                  aria-label="Tải ảnh PNG phiếu điểm"
                >
                  {isExportingPng ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>{nfc("Đang tạo...")}</span>
                    </>
                  ) : pngSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{nfc("Đã lưu!")}</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>{nfc("Tải PNG")}</span>
                    </>
                  )}
                </button>

                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900 transition-colors ml-1 cursor-pointer font-bold text-lg leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label="Đóng cửa sổ phiếu điểm"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-8 max-h-[85vh] overflow-y-auto bg-slate-100">
              {certificateContent}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
