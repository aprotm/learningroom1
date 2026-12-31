"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";

export interface LoadingScreenProps {
  title?: string;
  subtitle?: string;
  mode?: "exam" | "dashboard" | "general" | "analysis";
  onComplete?: () => void;
  fullScreen?: boolean;
}

const HSA_TIPS = [
  {
    title: "Quy chế chấm điểm",
    content:
      "Bài thi ĐGNL ĐHQGHN không trừ điểm câu trả lời sai. Nên rà soát và điền đủ các câu trước khi hết giờ từng phần.",
  },
  {
    title: "Phân bổ thời gian Phần 1",
    content:
      "Phần Tư duy định lượng gồm 50 câu trong 75 phút (35 câu trắc nghiệm và 15 câu điền đáp án). Giữ nhịp trung bình khoảng 90 giây mỗi câu.",
  },
  {
    title: "Đọc hiểu ngữ liệu Phần 2",
    content:
      "Phần Ngôn ngữ - Văn học gồm 25 câu đơn lẻ và 5 chùm đọc hiểu (mỗi chùm 5 câu). Đọc câu hỏi trước giúp định vị nhanh đoạn dẫn chứng.",
  },
  {
    title: "Định dạng điền đáp án",
    content:
      "Với các câu điền đáp án ngắn, chỉ nhập số nguyên, số thập phân hoặc phân số tối giản; không ghi kèm đơn vị đo.",
  },
  {
    title: "Đồng hồ khóa theo phần",
    content:
      "Mỗi phần thi có đồng hồ đếm ngược độc lập. Khi hết giờ một phần, hệ thống tự động khóa và chuyển sang phần tiếp theo.",
  },
];

const EXAM_STEPS = [
  { label: "Khởi tạo phiên phòng thi chuẩn HSA", progress: 25 },
  { label: "Tải gói câu hỏi và công thức toán học KaTeX", progress: 55 },
  { label: "Kiểm tra bố cục hình học và đồng hồ đếm ngược", progress: 82 },
  { label: "Phòng thi đã sẵn sàng", progress: 100 },
];

const DASHBOARD_STEPS = [
  { label: "Tải hồ sơ luyện thi và lịch sử bài làm", progress: 30 },
  { label: "Tổng hợp điểm số theo từng phần thi", progress: 65 },
  { label: "Cập nhật gợi ý ôn tập phù hợp", progress: 88 },
  { label: "Hoàn tất bảng tổng quan", progress: 100 },
];

const GENERAL_STEPS = [
  { label: "Kết nối hệ thống học liệu HSARoom", progress: 35 },
  { label: "Tải nội dung chuyên đề và công thức KaTeX", progress: 75 },
  { label: "Hoàn tất chuẩn bị trang", progress: 100 },
];

const MODE_LABELS: Record<NonNullable<LoadingScreenProps["mode"]>, string> = {
  exam: "CBT · ĐHQGHN",
  dashboard: "PHÂN TÍCH NĂNG LỰC",
  general: "HỌC LIỆU HSA",
  analysis: "HỌC LIỆU HSA",
};

export function KnowledgeGyroscope({ progress = 35 }: { progress?: number }) {
  const clamped = Math.max(0, Math.min(100, progress));
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div
      className="relative w-14 h-14 shrink-0 flex items-center justify-center select-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 56 56"
        className="w-14 h-14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer architectural hexagon */}
        <polygon
          points="28,3 49.6,15.5 49.6,40.5 28,53 6.4,40.5 6.4,15.5"
          stroke="#E6E2D8"
          strokeWidth="1.25"
        />
        {/* Inner precision crosshair ticks */}
        <line x1="28" y1="7" x2="28" y2="11" stroke="#D6D1C4" strokeWidth="1" />
        <line x1="28" y1="45" x2="28" y2="49" stroke="#D6D1C4" strokeWidth="1" />
        <line x1="7" y1="28" x2="11" y2="28" stroke="#D6D1C4" strokeWidth="1" />
        <line x1="45" y1="28" x2="49" y2="28" stroke="#D6D1C4" strokeWidth="1" />
        {/* Track circle */}
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="#E6E2D8"
          strokeWidth="2"
        />
        {/* Progress arc */}
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="#047857"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 28 28)"
          className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
        />
      </svg>
      <span className="absolute font-mono text-xs font-semibold tracking-wider text-[#047857]">
        HSA
      </span>
    </div>
  );
}

export function LoadingScreen({
  title = "Đang chuẩn bị phòng thi HSA",
  subtitle = "Cấu hình đồng hồ đếm ngược, đề thi và môi trường hiển thị chuẩn ĐHQGHN.",
  mode = "exam",
  onComplete,
  fullScreen = true,
}: LoadingScreenProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(15);
  const [tipIndex, setTipIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);
  const [canSkip, setCanSkip] = useState(false);

  const steps =
    mode === "dashboard"
      ? DASHBOARD_STEPS
      : mode === "general" || mode === "analysis"
      ? GENERAL_STEPS
      : EXAM_STEPS;

  // Step progression timer
  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < steps.length - 1) {
          const next = prev + 1;
          setProgress(steps[next].progress);
          return next;
        }
        clearInterval(stepInterval);
        if (onComplete) onComplete();
        return prev;
      });
    }, 850);

    return () => clearInterval(stepInterval);
  }, [steps, onComplete]);

  // Auto-dismiss once complete so users are never trapped
  useEffect(() => {
    if (progress >= 100) {
      const dismissTimer = setTimeout(() => {
        if (onComplete) {
          onComplete();
        } else {
          setIsDismissed(true);
        }
      }, 650);
      return () => clearTimeout(dismissTimer);
    }
  }, [progress, onComplete]);

  // Allow manual skip after 2.5s if hydration or network stalls
  useEffect(() => {
    const skipTimer = setTimeout(() => {
      setCanSkip(true);
    }, 2500);
    return () => clearTimeout(skipTimer);
  }, []);

  // Rotate factual exam notes every 4 seconds
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % HSA_TIPS.length);
    }, 4000);
    return () => clearInterval(tipInterval);
  }, []);

  // Mount state for SSR portal safety
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background body scroll when fullscreen loading is visible
  useEffect(() => {
    if (fullScreen && !isDismissed && typeof document !== "undefined") {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [fullScreen, isDismissed]);

  const activeTip = HSA_TIPS[tipIndex];

  if (isDismissed) return null;

  const containerClasses = fullScreen
    ? "fixed inset-0 z-[999999] w-screen h-screen flex items-center justify-center bg-[#FAF9F5] p-4 sm:p-6 overflow-hidden select-none"
    : "w-full py-16 flex items-center justify-center p-4";

  const content = (
    <div
      className={containerClasses}
      role="status"
      aria-live="polite"
      style={
        fullScreen
          ? {
              backgroundImage:
                "radial-gradient(rgba(20, 20, 19, 0.045) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }
          : undefined
      }
    >
      <div className="relative w-full max-w-[520px] bg-white border border-[#E6E2D8] rounded-2xl shadow-[0_12px_32px_-12px_rgba(20,20,19,0.08)] overflow-hidden">
        {/* Top Metadata Strip */}
        <div className="px-6 py-3.5 bg-[#FAF9F5] border-b border-[#E6E2D8] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#047857] text-white font-mono text-xs font-bold shrink-0">
              H
            </span>
            <span className="text-sm font-bold text-[#141413] tracking-tight whitespace-nowrap">
              HSARoom
            </span>
            <span className="text-[#C7C2B6]" aria-hidden="true">
              /
            </span>
            <span className="font-mono text-xs text-[#57534E] truncate">
              {MODE_LABELS[mode]}
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-[#047857] tabular-nums shrink-0">
            {progress}%
          </span>
        </div>

        {/* Main Body */}
        <div className="px-6 py-6 sm:px-7 sm:py-7 space-y-6">
          {/* Heading + Geometric Calibration Emblem */}
          <div className="flex items-start justify-between gap-5">
            <div className="min-w-0">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#141413] tracking-[-0.02em] leading-snug">
                {title}
              </h2>
              <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
                {subtitle}
              </p>
            </div>
            <KnowledgeGyroscope progress={progress} />
          </div>

          {/* Hairline Progress Bar */}
          <div
            className="h-1 w-full bg-[#E6E2D8] rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full w-full origin-left bg-[#047857] rounded-full transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={{
                transform: `scaleX(${Math.max(0, Math.min(100, progress)) / 100})`,
              }}
            />
          </div>

          {/* Step Calibration Rail */}
          <div className="space-y-2.5">
            {steps.map((step, idx) => {
              const isDone = idx < currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div
                  key={step.label}
                  className="flex items-center justify-between gap-3 text-xs sm:text-[13px]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-[#78716C] tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="w-4 h-4 flex items-center justify-center shrink-0">
                      {isDone ? (
                        <Check className="w-3.5 h-3.5 text-[#047857]" strokeWidth={2.5} />
                      ) : isCurrent ? (
                        <span className="w-2 h-2 rounded-full bg-[#047857]" />
                      ) : (
                        <span className="w-2 h-2 rounded-full border border-[#C7C2B6]" />
                      )}
                    </span>
                    <span
                      className={`truncate transition-colors duration-200 motion-reduce:transition-none ${
                        isCurrent
                          ? "text-[#141413] font-semibold"
                          : isDone
                          ? "text-[#57534E]"
                          : "text-[#78716C]"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {(isDone || isCurrent) && (
                    <span className="font-mono text-xs text-[#047857] shrink-0 whitespace-nowrap">
                      {isDone ? "Xong" : "Đang xử lý"}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Note Band */}
        <div className="px-6 py-4 sm:px-7 bg-[#F2EFE9] border-t border-[#E6E2D8]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs font-semibold text-[#9A4326]">
              {activeTip.title}
            </span>
            <span className="font-mono text-xs text-[#57534E] tabular-nums shrink-0">
              0{tipIndex + 1} / 0{HSA_TIPS.length}
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed">
            {activeTip.content}
          </p>

          {canSkip && (
            <div className="mt-3 pt-3 border-t border-[#E6E2D8] flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (onComplete) onComplete();
                  setIsDismissed(true);
                }}
                className="text-xs font-semibold text-[#57534E] hover:text-[#141413] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] rounded-md px-2 py-1 min-h-[32px] transition-colors cursor-pointer"
              >
                Bỏ qua màn hình chờ
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (fullScreen && mounted && typeof document !== "undefined") {
    return createPortal(content, document.body);
  }

  return content;
}
