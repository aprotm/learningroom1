"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Flag, AlertCircle, Lightbulb, ArrowRight } from "lucide-react";

interface ThreePillarsBreakdownProps {
  pillarProgress: {
    quant: number;
    qual: number;
    sci: number;
    trackTitle: string;
    trackPillarBadge: string;
    trackExplanation: string;
    trackAccuracy: number;
    eng: number;
    natSci: number;
    socSci: number;
  };
  selectedTrack: "english" | "natural-sci" | "social-sci";
  onSelectTrack: (track: "english" | "natural-sci" | "social-sci") => void;
  onViewCompetencyModal?: () => void;
}

export function ThreePillarsBreakdown({
  pillarProgress,
  selectedTrack,
  onSelectTrack,
  onViewCompetencyModal,
}: ThreePillarsBreakdownProps) {
  const quantScore = ((pillarProgress.quant / 100) * 50).toFixed(1);
  const qualScore = ((pillarProgress.qual / 100) * 50).toFixed(1);
  const sciScore = ((pillarProgress.trackAccuracy / 100) * 50).toFixed(1);

  return (
    <section className="w-full flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
            Khung Đánh Giá Năng Lực
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Phân Tích 3 Trụ Cột Đề Thi ĐHQGHN
          </h2>
        </div>

        {/* Track Selector Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200/80 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onSelectTrack("english")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedTrack === "english"
                ? "bg-white text-blue-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tổ Hợp 1: Tiếng Anh
          </button>
          <button
            type="button"
            onClick={() => onSelectTrack("natural-sci")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedTrack === "natural-sci"
                ? "bg-white text-blue-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tổ Hợp 2: KHTN
          </button>
          <button
            type="button"
            onClick={() => onSelectTrack("social-sci")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              selectedTrack === "social-sci"
                ? "bg-white text-blue-700 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tổ Hợp 3: KHXH
          </button>
        </div>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pillar 1: Quantitative / Math */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-base font-black text-slate-900">
                Phần 1: Tư duy Định lượng (Toán)
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                50 Câu · 75 Phút
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Toán học &amp; Tư duy giải thuật số liệu</p>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {quantScore}
              </span>
              <span className="text-xs text-slate-400 font-medium">/ 50.0 đ</span>
              <span className="font-mono text-xs text-slate-500 ml-auto font-semibold">
                Hiệu suất {pillarProgress.quant}% (MT: 42.0)
              </span>
            </div>

            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2.5">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${pillarProgress.quant}%` }}
              />
            </div>

            <div className="mt-5 flex flex-col gap-2.5 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Thế mạnh:</span>{" "}
                  <span className="text-slate-600">Tích phân suy rộng, Nhị thức Newton</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Flag className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Điểm rơi:</span>{" "}
                  <span className="text-slate-600">Cực trị hàm hợp f(u), Khối đa diện</span>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/exams"
            className="mt-5 w-full py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 text-xs font-bold text-center transition-colors block"
          >
            Chi tiết 50 câu Định lượng →
          </Link>
        </div>

        {/* Pillar 2: Qualitative / Literature */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-base font-black text-slate-900">
                Phần 2: Tư duy Định tính (Văn)
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                50 Câu · 60 Phút
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Ngữ văn &amp; Ngôn ngữ ứng dụng</p>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {qualScore}
              </span>
              <span className="text-xs text-slate-400 font-medium">/ 50.0 đ</span>
              <span className="font-mono text-xs text-slate-500 ml-auto font-semibold">
                Hiệu suất {pillarProgress.qual}% (MT: 42.0)
              </span>
            </div>

            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2.5">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${pillarProgress.qual}%` }}
              />
            </div>

            <div className="mt-5 flex flex-col gap-2.5 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Thế mạnh:</span>{" "}
                  <span className="text-slate-600">Văn học trung đại, Phong cách nghị luận</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Flag className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Điểm rơi:</span>{" "}
                  <span className="text-slate-600">Đọc hiểu văn bản khoa học, Biện pháp tu từ</span>
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/exams"
            className="mt-5 w-full py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 text-xs font-bold text-center transition-colors block"
          >
            Chi tiết 50 câu Định tính →
          </Link>
        </div>

        {/* Pillar 3: Science / Elective */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-base font-black text-slate-900">
                Phần 3: Khoa học (KHTN / KHXH)
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-semibold">
                50 Câu · 60 Phút
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">{pillarProgress.trackTitle}</p>

            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 tracking-tight">
                {sciScore}
              </span>
              <span className="text-xs text-slate-400 font-medium">/ 50.0 đ</span>
              <span className="font-mono text-xs text-rose-600 ml-auto font-bold">
                Cần bù điểm ({pillarProgress.trackAccuracy}%)
              </span>
            </div>

            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-2.5">
              <div
                className="bg-blue-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${pillarProgress.trackAccuracy}%` }}
              />
            </div>

            <div className="mt-5 flex flex-col gap-2.5 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Lỗ hổng:</span>{" "}
                  <span className="text-slate-600">
                    {selectedTrack === "english"
                      ? "Đảo ngữ phủ định, Mệnh đề quan hệ rút gọn"
                      : selectedTrack === "natural-sci"
                      ? "Dao động cơ học, Thuyết lượng tử & Axit vô cơ"
                      : "Lịch sử cận đại & Địa lý kinh tế vùng"}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-800">Khuyến nghị:</span>{" "}
                  <span className="text-slate-600">Luyện cấu trúc 20p mỗi tối theo ma trận 2026</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            <Link
              href="/exams"
              className="flex-1 py-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 text-xs font-bold text-center transition-colors block"
            >
              Chi tiết Phần 3 →
            </Link>
            {onViewCompetencyModal && (
              <button
                type="button"
                onClick={onViewCompetencyModal}
                className="px-3.5 py-2.5 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Xem chi tiết phân tích năng lực
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
