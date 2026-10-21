"use client";

import React, { useState } from "react";
import { ScoreReportCertificate, ScoreReportData } from "@/components/exam/ScoreReportCertificate";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

export default function ScoreReportPreviewPage() {
  const [reportData, setReportData] = useState<ScoreReportData>({
    candidateName: "NGÔ VIỆT ANH",
    candidateDob: "2008",
    candidateNumber: "HSA-10322",
    examTitle: "Đề Khảo Thí Chuẩn Hóa HSA ĐHQGHN #01",
    totalScore: 107,
    sectionScores: [
      {
        sectionId: "s1",
        sectionTitle: "Phần 1: Toán học và Xử lý số liệu",
        score: 41,
        maxScore: 50,
        compulsory: true,
      },
      {
        sectionId: "s2",
        sectionTitle: "Phần 2: Ngôn ngữ và Văn học",
        score: 36,
        maxScore: 50,
        compulsory: true,
      },
      {
        sectionId: "s3",
        sectionTitle: "Phần 3: Khoa học hoặc Tiếng Anh",
        score: 30,
        maxScore: 50,
        compulsory: false,
      },
    ],
  });

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Navigation Bar */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Độc Bản HSARoom
                </span>
                <span className="text-xs text-slate-400 font-medium">Phiếu Báo Điểm Thi Thử</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
                Chứng Nhận Kết Quả Thi Đánh Giá Năng Lực (Mock Score Report)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Sparkles className="w-4 h-4 text-[#0B3B24]" />
            <span>Thể thức hành chính chuẩn ĐHQGHN • Xác thực điện tử thời gian thực</span>
          </div>
        </div>

        {/* Certificate Display */}
        <ScoreReportCertificate data={reportData} isModal={false} />
      </div>
    </div>
  );
}
