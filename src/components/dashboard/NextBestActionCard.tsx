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
      <div className="chalkboard-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-white/10 text-[#FACC15] border border-white/15">
            <Crosshair className="w-3.5 h-3.5" />
            <span>Nhiệm Vụ Trọng Tâm Hôm Nay</span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug">
            Thi Thử Chuẩn Hóa HSA để định vị năng lực
          </h2>

          <p className="text-xs text-white/80 leading-relaxed">
            Hệ thống cần dữ liệu bài làm đầu tiên để bóc tách điểm nghẽn kiến thức và lập lộ trình luyện tập 10 câu trọng tâm.
          </p>
        </div>

        <Link
          href={`/exam/${recommendedExamId}`}
          className="w-full px-4 py-2.5 rounded-xl bg-white hover:bg-[#FFF0F2] text-[#490012] font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Play className="w-3.5 h-3.5 fill-[#821A2C] text-[#821A2C]" />
          <span>Bắt đầu thi thử ngay (150 câu)</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#821A2C]" />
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
      <div className="chalkboard-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider bg-white/10 text-[#FACC15] border border-white/15">
              <Crosshair className="w-3.5 h-3.5" />
              <span>Việc Cần Làm Ngay</span>
            </div>
            <span className="text-xs font-mono font-bold text-[#FFD9DF]">
              Sai {wrongCount}/{totalCount} câu gần nhất
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug">
            Củng cố: {skillName}
          </h2>

          <p className="text-xs text-white/80 leading-relaxed">
            {topWeakSkill?.reason ||
              `Dựa trên các bài thi gần nhất, bạn đang mất điểm ở dạng câu hỏi này (${wrongCount} câu sai). Hoàn thành 10 câu mục tiêu để gỡ điểm.`}
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartTargetedDrill}
          disabled={isLoading}
          className="w-full px-4 py-2.5 rounded-xl bg-white hover:bg-[#FFF0F2] disabled:opacity-50 text-[#490012] font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-[#821A2C]" />
              <span>Đang chuẩn bị đề...</span>
            </>
          ) : (
            <>
              <span>Luyện ngay chuyên đề này (10 câu)</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#821A2C]" />
            </>
          )}
        </button>
      </div>
    </>
  );
}
