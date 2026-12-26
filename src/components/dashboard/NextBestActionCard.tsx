"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Play, Crosshair } from "lucide-react";
import Link from "next/link";
import { LoadingScreen } from "@/components/ui/LoadingScreen";

export interface NextBestActionProps {
  hasAttempts: boolean;
  topWeakSkill?: {
    id: string;
    name: string;
    wrongCount: number;
    totalEncountered: number;
    reason?: string;
    expectedHsaGain?: number;
  } | null;
  recommendedExamId?: string;
  predictedScore?: number;
  targetScore?: number;
}

export function NextBestActionCard({
  hasAttempts,
  topWeakSkill,
  recommendedExamId = "hsa-full-en-4833",
}: NextBestActionProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleStartTargetedDrill = async () => {
    const targetSkillId = topWeakSkill?.id || "QUANT_OXYZ_DISTANCE_ANGLE";
    setIsLoading(true);
    try {
      const res = await fetch("/api/practice/targeted", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillIds: [targetSkillId],
          count: 10,
        }),
      });
      const data = await res.json();
      if (data.success && data.exam?.id) {
        router.push(`/exam/${data.exam.id}`);
      } else {
        alert(data.error || "Không thể khởi tạo bài luyện tập lúc này.");
        setIsLoading(false);
      }
    } catch (err) {
      console.error("Error starting drill:", err);
      alert("Lỗi kết nối khi khởi tạo bài luyện tập mục tiêu.");
      setIsLoading(false);
    }
  };

  // Cold start mode (Chưa có bài thi nào)
  if (!hasAttempts) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-blue-50 text-[#2563EB] border border-blue-200">
            <Crosshair className="w-3.5 h-3.5" />
            <span>Nhiệm Vụ Trọng Tâm Hôm Nay</span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight leading-snug">
            Thi Thử Chuẩn Hóa HSA để định vị năng lực
          </h2>

          <p className="text-xs text-slate-600 leading-relaxed">
            Hệ thống cần dữ liệu bài làm đầu tiên để bóc tách điểm nghẽn kiến thức và lập lộ trình luyện tập 10 câu trọng tâm.
          </p>
        </div>

        <Link
          href={`/exam/${recommendedExamId}`}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          <Play className="w-3.5 h-3.5 fill-white text-white" />
          <span>Bắt đầu thi thử ngay (150 câu)</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  // Active student mode (Đã có dữ liệu luyện tập)
  const skillName = topWeakSkill?.name || "Kỹ năng trọng tâm";
  const wrongCount = topWeakSkill?.wrongCount || 3;
  const totalCount = topWeakSkill?.totalEncountered || 5;

  return (
    <>
      {isLoading && (
        <LoadingScreen
          title="Đang Khởi Tạo Bài Luyện Trọng Tâm"
          subtitle="Hệ thống đang cấu hình 10 câu hỏi theo ma trận năng lực..."
          mode="exam"
          fullScreen={true}
        />
      )}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-blue-50 text-[#2563EB] border border-blue-200">
              <Crosshair className="w-3.5 h-3.5" />
              <span>Việc Cần Làm Ngay</span>
            </div>
            <span className="text-xs font-mono font-bold text-[#DC2626] bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
              Sai {wrongCount}/{totalCount} câu gần nhất
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight leading-snug">
            Củng cố: {skillName}
          </h2>

          <p className="text-xs text-slate-600 leading-relaxed">
            {topWeakSkill?.reason ||
              `Dựa trên các bài thi gần nhất, bạn đang mất điểm ở dạng câu hỏi này (${wrongCount} câu sai). Hoàn thành 10 câu mục tiêu để gỡ điểm.`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartTargetedDrill}
          disabled={isLoading}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Đang chuẩn bị đề...</span>
            </>
          ) : (
            <>
              <span>Luyện ngay chuyên đề này (10 câu)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </>
  );
}
