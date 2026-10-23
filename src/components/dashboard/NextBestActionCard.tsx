"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Play } from "lucide-react";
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
      <div className="bg-white border-2 border-blue-500/30 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60">
            🎯 VIỆC NÊN LÀM HÔM NAY
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
            Thi Thử Chuẩn Hóa HSA để định vị năng lực
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Hệ thống cần dữ liệu bài làm đầu tiên để phân tích điểm mạnh, phát hiện điểm nghẽn kiến thức và thiết kế lộ trình luyện tập mục tiêu cho bạn.
          </p>
        </div>

        <div className="shrink-0">
          <Link
            href={`/exam/${recommendedExamId}`}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Bắt đầu thi thử ngay (150 câu)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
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
      <div className="bg-white border-2 border-blue-500/30 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="space-y-2 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/60">
          🎯 VIỆC NÊN LÀM HÔM NAY
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight">
          Củng cố: {skillName} — Bạn đang sai {wrongCount}/{totalCount} câu gần nhất
        </h2>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {topWeakSkill?.reason ||
            `Dựa trên các bài thi gần nhất, bạn đang gặp khó khăn ở dạng câu hỏi này (${wrongCount} câu sai). Hệ thống khuyến nghị làm bài luyện tập 10 câu trọng tâm để bồi đắp kiến thức.`}
        </p>
      </div>

      <div className="shrink-0">
        <button
          type="button"
          onClick={handleStartTargetedDrill}
          disabled={isLoading}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black text-sm shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang chuẩn bị đề...</span>
            </>
          ) : (
            <>
              <span>Bắt đầu luyện ngay (10 câu)</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
    </>
  );
}
