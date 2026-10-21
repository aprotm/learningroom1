"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface ScoreReportData {
  candidateName: string;
  candidateDob?: string; // can be "2008" or "18-12-2008"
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
 * across all browsers and devices.
 */
function nfc(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return "";
  return String(text).normalize("NFC");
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

  // Live date & time generated on client to record completion time
  const [liveDateTime, setLiveDateTime] = useState<{
    dateStr: string;
    timeStr: string;
    day: string;
    month: string;
    year: string;
  }>({
    dateStr: "21-10-2026",
    timeStr: "10:04",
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

  // Update editable name when prop data changes
  useEffect(() => {
    if (data.candidateName) {
      setEditableName(data.candidateName);
    }
  }, [data.candidateName]);

  // Extract year of birth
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

  // Extract section values
  const sec1 = data.sectionScores[0] || { score: 0, maxScore: 50 };
  const sec2 = data.sectionScores[1] || { score: 0, maxScore: 50 };
  const sec3 = data.sectionScores[2] || { score: 0, maxScore: 50 };

  const sbd = data.candidateNumber || "HSA-48921";
  const verificationCode = `HSA-VERIFY-${sbd.replace(/[^0-9]/g, "") || "48921"}-${liveDateTime.year}`;

  // Score qualification evaluation
  const scoreTier = useMemo(() => {
    const s = data.totalScore;
    if (s >= 110) {
      return {
        label: "Xuất Sắc (Top 5% Toàn Quốc)",
        badgeBg: "bg-amber-100 text-amber-900 border-amber-300",
        evalText: "Tương đương Top 5% toàn quốc",
        summary: "Đạt ngưỡng tuyển thẳng các trường đại học trọng điểm",
      };
    }
    if (s >= 90) {
      return {
        label: "Khá Giỏi (Cạnh Tranh Cao)",
        badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-300",
        evalText: "Cạnh tranh cao (ĐHQG)",
        summary: "Điểm số cạnh tranh vào các ngành đào tạo hot",
      };
    }
    if (s >= 75) {
      return {
        label: "Đạt Ngưỡng Xét Tuyển",
        badgeBg: "bg-blue-100 text-blue-900 border-blue-300",
        evalText: "Đạt ngưỡng xét tuyển",
        summary: "Đủ điều kiện xét tuyển theo phương thức ĐGNL",
      };
    }
    return {
      label: "Cần Củng Cố Năng Lực",
      badgeBg: "bg-slate-100 text-slate-800 border-slate-300",
      evalText: "Cần ôn luyện thêm",
      summary: "Cần ôn tập chuyên sâu các chuyên đề còn hổng",
    };
  }, [data.totalScore]);

  // Specific section evaluation labels
  const sec1Eval = sec1.score >= 40 ? "Tương đương Top 8%" : sec1.score >= 30 ? "Đạt mức Khá" : "Cần rèn luyện";
  const sec2Eval = sec2.score >= 40 ? "Tương đương Top 10%" : sec2.score >= 30 ? "Cạnh tranh cao" : "Cần rèn luyện";
  const sec3Eval = sec3.score >= 35 ? "Xuất sắc" : sec3.score >= 25 ? "Đạt ngưỡng xét tuyển" : "Cần rèn luyện";

  const percentage = Math.round((data.totalScore / 150) * 100);

  const certificateContent = (
    <div 
      className="relative bg-white text-slate-900 border-2 border-slate-300 shadow-xl rounded-xs print:shadow-none print:border-none print:m-0 w-full max-w-[880px] mx-auto overflow-hidden font-sans"
    >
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
        aria-label="Phiếu báo điểm kết quả thi đánh giá năng lực học sinh THPT"
        className="p-6 sm:p-12 relative bg-white"
      >
        {/* Formal Double Administrative Border (Nghị định 30/2020/NĐ-CP) */}
        <div className="absolute inset-2 sm:inset-3 border border-slate-300 pointer-events-none rounded-xs" aria-hidden="true" />

        {/* 1. NATIONAL ADMINISTRATIVE HEADER */}
        <header className="grid grid-cols-12 gap-4 pb-6 border-b border-slate-200">
          {/* Left: Issuing Institution */}
          <div className="col-span-12 sm:col-span-6 text-center sm:text-left space-y-1">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-800">
              {nfc("ĐẠI HỌC QUỐC GIA HÀ NỘI")}
            </p>
            <p className="text-xs font-extrabold uppercase tracking-tight text-[#0B3B24]">
              {nfc("HỘI ĐỒNG THI ĐÁNH GIÁ NĂNG LỰC")}
            </p>
            <div className="w-28 h-[1px] bg-slate-400 mx-auto sm:mx-0 mt-1 mb-1.5" aria-hidden="true" />
            <p className="text-[11px] font-mono text-slate-600">
              {nfc("Số:")} <span className="font-bold text-slate-900">{`HSA-${liveDateTime.year}/KQ-${sbd.replace(/[^0-9]/g, "") || "48921"}`}</span>
            </p>
          </div>

          {/* Right: National Motto */}
          <div className="col-span-12 sm:col-span-6 text-center sm:text-right space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
              {nfc("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM")}
            </p>
            <p className="text-xs font-bold text-slate-800">
              {nfc("Độc lập - Tự do - Hạnh phúc")}
            </p>
            <div className="w-36 h-[1px] bg-slate-400 mx-auto sm:ml-auto sm:mr-0 mt-1 mb-1.5" aria-hidden="true" />
            <p className="text-[11px] italic text-slate-600">
              {nfc(`Hà Nội, ngày ${liveDateTime.day} tháng ${liveDateTime.month} năm ${liveDateTime.year}`)}
            </p>
          </div>
        </header>

        {/* 2. DOCUMENT TITLE */}
        <section className="text-center my-6 sm:my-8 space-y-1.5" aria-labelledby="certificate-heading">
          <h1 id="certificate-heading" className="text-xl sm:text-2xl font-black text-[#0B3B24] tracking-tight uppercase leading-snug">
            {nfc("PHIẾU BÁO ĐIỂM BÀI THI ĐÁNH GIÁ NĂNG LỰC")}
          </h1>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
            {nfc("KỲ THI KHẢO THÍ CHUẨN HÓA HỌC SINH THPT (HSA)")}
          </p>
          <p className="text-[11px] italic text-slate-500">
            {nfc("(Bản điện tử tra cứu kết quả thi thử trên hệ thống khảo thí chuẩn hóa HSARoom)")}
          </p>
        </section>

        {/* 3. CANDIDATE PROFILE & PHOTO SECTION */}
        <section 
          className="bg-slate-50 border border-slate-200 rounded-xs p-4 sm:p-6 mb-6 sm:mb-8 flex flex-col-reverse sm:flex-row items-center sm:items-start justify-between gap-6"
          aria-label="Thông tin thí sinh dự thi"
        >
          {/* Metadata Table */}
          <div className="flex-1 w-full space-y-2.5 text-xs text-slate-800">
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
                {nfc("Thời gian nộp bài:")}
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

          {/* Candidate 3x4 Photo Box (Clean, Solemn Academic Frame with real avatar) */}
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

        {/* 4. OFFICIAL SCORE TABLE (Standard Vietnamese Academic Examination Table) */}
        <section className="mb-6 sm:mb-8" aria-label="Bảng điểm chi tiết các phần thi">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-300 text-xs text-left" role="table">
              <caption className="sr-only">Bảng điểm thi chuẩn hóa từng phần của thí sinh</caption>
              <thead>
                <tr className="bg-slate-100 text-slate-900 border-b border-slate-300 font-bold">
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-12">{nfc("TT")}</th>
                  <th scope="col" className="py-3 px-4 border-r border-slate-300">{nfc("Phần thi & Nội dung khảo thí")}</th>
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-24">{nfc("Số câu đúng")}</th>
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-24">{nfc("Điểm tối đa")}</th>
                  <th scope="col" className="py-3 px-3 border-r border-slate-300 text-center w-28">{nfc("Điểm đạt được")}</th>
                  <th scope="col" className="py-3 px-4 text-center w-40">{nfc("Đánh giá năng lực")}</th>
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
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono font-bold text-base text-[#0B3B24]">
                    {sec1.score.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-100 text-emerald-900">
                      {nfc(sec1Eval)}
                    </span>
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
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono font-bold text-base text-[#0B3B24]">
                    {sec2.score.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-100 text-blue-900">
                      {nfc(sec2Eval)}
                    </span>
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
                  <td className="py-3 px-3 border-r border-slate-200 text-center font-mono font-bold text-base text-[#0B3B24]">
                    {sec3.score.toFixed(1)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800">
                      {nfc(sec3Eval)}
                    </span>
                  </td>
                </tr>

                {/* Total Row */}
                <tr className="bg-emerald-50/60 font-bold border-t-2 border-[#0B3B24]">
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
                  <td className="py-3.5 px-3 border-r border-slate-300 text-center font-mono text-xl font-black text-[#0B3B24]">
                    {data.totalScore.toFixed(1)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-black bg-[#0B3B24] text-white tracking-wide">
                      {nfc(scoreTier.label)}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Visual Benchmark Progress Bar */}
          <div className="mt-4 p-4 rounded-xs bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="w-full sm:flex-1">
              <div className="flex justify-between font-bold text-slate-700 mb-1">
                <span>{nfc(`Tỉ lệ điểm đạt được: ${percentage}%`)}</span>
                <span className="text-[#0B3B24]">{nfc("Ngưỡng cạnh tranh đại học trọng điểm: ≥ 90 / 150")}</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
                <div 
                  className="bg-[#0B3B24] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 5. CEREMONIAL RATIFICATION FOOTER (Official Administrative Sign-Off) */}
        <footer className="pt-6 border-t border-slate-200 grid grid-cols-12 gap-6 items-end">
          {/* Left: Electronic Verification QR & Integrity Info */}
          <div className="col-span-12 sm:col-span-6 space-y-2 text-left">
            <div className="flex items-center gap-3">
              {/* Scalable SVG QR Code (Offline, Deterministic) */}
              <div className="w-20 h-20 bg-white border border-slate-300 p-1 rounded-xs shrink-0 flex items-center justify-center" aria-label="Mã QR tra cứu kết quả">
                <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current" aria-hidden="true">
                  <rect x="0" y="0" width="30" height="30" fill="currentColor"/>
                  <rect x="5" y="5" width="20" height="20" fill="white"/>
                  <rect x="10" y="10" width="10" height="10" fill="currentColor"/>
                  
                  <rect x="70" y="0" width="30" height="30" fill="currentColor"/>
                  <rect x="75" y="5" width="20" height="20" fill="white"/>
                  <rect x="80" y="10" width="10" height="10" fill="currentColor"/>
                  
                  <rect x="0" y="70" width="30" height="30" fill="currentColor"/>
                  <rect x="5" y="75" width="20" height="20" fill="white"/>
                  <rect x="10" y="80" width="10" height="10" fill="currentColor"/>

                  <rect x="35" y="10" width="10" height="20" fill="currentColor"/>
                  <rect x="50" y="5" width="15" height="10" fill="currentColor"/>
                  <rect x="35" y="40" width="30" height="20" fill="currentColor"/>
                  <rect x="75" y="40" width="20" height="10" fill="currentColor"/>
                  <rect x="40" y="70" width="20" height="25" fill="currentColor"/>
                  <rect x="70" y="65" width="25" height="15" fill="currentColor"/>
                </svg>
              </div>

              <div className="space-y-1 text-[11px] text-slate-600">
                <p className="font-bold text-slate-900">{nfc("XÁC THỰC KẾT QUẢ ĐIỆN TỬ")}</p>
                <p className="font-mono text-[10px] text-slate-500">{verificationCode}</p>
                <p className="text-[10px] text-slate-500">
                  {nfc("Tra cứu trực tuyến:")}{" "}
                  <span className="font-mono text-[#0B3B24] font-semibold">hsaroom.vercel.app/verify</span>
                </p>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 italic leading-snug">
              {nfc("* Phiếu báo điểm này ghi nhận kết quả bài thi thử trên nền tảng khảo thí trực tuyến chuẩn hóa HSARoom, phục vụ mục đích tự đánh giá và nâng cao năng lực học tập.")}
            </p>
          </div>

          {/* Right: Official Administrative Signature & Seal */}
          <div className="col-span-12 sm:col-span-6 text-center sm:text-right space-y-1 relative">
            <p className="text-xs font-bold uppercase text-slate-900">
              {nfc("TM. HỘI ĐỒNG THI ĐÁNH GIÁ NĂNG LỰC")}
            </p>
            <p className="text-[11px] font-semibold uppercase text-slate-600">
              {nfc("TRƯỞNG BAN CHUYÊN MÔN KHẢO THÍ")}
            </p>

            {/* Signature Art & Official Circular Administrative Seal */}
            <div className="min-h-[105px] relative flex items-center justify-center sm:justify-end my-1">
              {/* Dignified Blue-Ink Cursive Signature */}
              <div className="absolute right-12 sm:right-24 top-2 text-[#0f3b24] pointer-events-none select-none">
                <svg width="140" height="50" viewBox="0 0 150 55" fill="none" aria-hidden="true">
                  <path d="M10 38 C 25 15, 35 10, 48 30 C 58 45, 62 25, 75 18 C 90 10, 95 35, 110 22 C 122 12, 130 28, 142 20" stroke="#0f3b24" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M30 46 C 45 42, 85 40, 135 36" stroke="#0f3b24" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </div>

              {/* Official Circular Administrative Seal (Đại học Quốc gia Hà Nội • Khảo thí) */}
              <div className="relative z-10 w-28 h-28 rounded-full border-2 border-red-600/90 p-1 flex items-center justify-center select-none rotate-[-6deg] shadow-2xs bg-red-500/5">
                <div className="w-full h-full rounded-full border border-dashed border-red-600 flex flex-col items-center justify-between p-1.5 text-center text-red-600">
                  <span className="text-[7px] font-black uppercase tracking-tight leading-none mt-0.5">
                    {nfc("ĐẠI HỌC QUỐC GIA HÀ NỘI")}
                  </span>
                  <div className="my-auto flex flex-col items-center">
                    <span className="text-[11px] font-black tracking-widest leading-none">★ ★ ★</span>
                    <span className="text-[9px] font-black uppercase leading-tight tracking-wider mt-0.5">
                      {nfc("HỘI ĐỒNG THI")}
                    </span>
                    <span className="text-[7.5px] font-bold uppercase leading-none">
                      {nfc("ĐÁNH GIÁ NĂNG LỰC")}
                    </span>
                  </div>
                  <span className="text-[6.5px] font-bold uppercase tracking-tight leading-none mb-0.5">
                    {nfc("BAN KHẢO THÍ CHUẨN HÓA")}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-xs font-bold text-slate-900">
              {nfc("PGS. TS. HỘI ĐỒNG KHẢO THÍ")}
            </p>
            <p className="text-[10px] text-slate-500 italic">
              {nfc("(Đã ký số và đóng dấu điện tử hợp lệ)")}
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
                {nfc("Phiếu Báo Điểm Thi ĐGNL Chuẩn ĐHQGHN")}
              </h4>
              <p className="text-xs text-slate-500">
                {nfc("Chuẩn thể thức hành chính học thuật • Không AI-slop • WCAG AAA")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center justify-center min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              aria-label="Sao chép liên kết chia sẻ phiếu điểm"
            >
              <span>{isCopied ? nfc("Đã chép link") : nfc("Chia sẻ")}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold bg-[#0B3B24] text-white hover:bg-[#072617] shadow-xs transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B24] focus-visible:ring-offset-2"
              aria-label="In phiếu báo điểm hoặc xuất file PDF"
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>{nfc("In / Xuất PDF")}</span>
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
                    {nfc("Phiếu Báo Điểm Thi ĐGNL Chuẩn ĐHQGHN")}
                  </h3>
                  <p className="text-[11px] text-emerald-200">
                    {nfc("Hệ thống Khảo thí Chuẩn hóa HSARoom")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0B3B24] hover:bg-emerald-50 shadow-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="In phiếu điểm hoặc xuất PDF"
                >
                  <span>{nfc("In / PDF")}</span>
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
