"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Sparkles, Brain, GraduationCap, Clock, CheckCircle2, Lightbulb, Compass, Zap, Atom, BookOpen, Sigma } from "lucide-react";

interface LoadingScreenProps {
  title?: string;
  subtitle?: string;
  mode?: "exam" | "dashboard" | "general" | "analysis";
  onComplete?: () => void;
  fullScreen?: boolean;
}

const HSA_TIPS = [
  {
    icon: Lightbulb,
    title: "Mẹo vàng phòng thi HSA",
    content: "Đề thi ĐGNL không trừ điểm khi làm sai. Tuyệt đối không để trống bất kỳ câu trả lời nào trước khi hết giờ!",
  },
  {
    icon: Clock,
    title: "Chiến thuật phân bổ thời gian",
    content: "Phần Tư duy Định lượng có 50 câu trong 75 phút (trung bình 90s/câu). Đừng dừng lại quá 2 phút ở một câu khó.",
  },
  {
    icon: Compass,
    title: "Kỹ năng Định tính (Ngữ văn)",
    content: "Đọc kỹ câu hỏi trước khi đọc toàn văn bài đọc dài để định hướng tìm kiếm thông tin nhanh hơn 40%.",
  },
  {
    icon: Zap,
    title: "Tối ưu hóa điểm số",
    content: "Làm chắc chắn các câu nhận biết và thông hiểu trước để nắm chắc 70+ điểm nền tảng trước khi giải câu vận dụng cao.",
  },
  {
    icon: Brain,
    title: "Tâm lý thi cử",
    content: "Hít thở sâu 3 nhịp trước khi bắt đầu. Não bộ sẽ duy trì sự tập trung sắc bén nhất khi ở trạng thái thư giãn.",
  },
];

const EXAM_STEPS = [
  { label: "Khởi tạo phòng thi bảo mật chuẩn HSA", progress: 20 },
  { label: "Đồng bộ hóa 150 câu hỏi & công thức toán học KaTeX", progress: 50 },
  { label: "Kiểm định định dạng đề thi & dữ liệu hình học", progress: 80 },
  { label: "Phòng thi đã sẵn sàng! Đang đưa bạn vào bàn thi...", progress: 100 },
];

const DASHBOARD_STEPS = [
  { label: "Đang tải dữ liệu học tập cá nhân...", progress: 25 },
  { label: "Phân tích ma trận năng lực & đồ thị kỹ năng...", progress: 60 },
  { label: "Xác định Next-Best-Action tối ưu hôm nay...", progress: 85 },
  { label: "Hoàn tất! Đang mở bảng tổng quan...", progress: 100 },
];

const GENERAL_STEPS = [
  { label: "Đang kết nối hệ thống dữ liệu...", progress: 35 },
  { label: "Đồng bộ hóa tài nguyên học tập & giao diện...", progress: 75 },
  { label: "Hoàn tất! Đang mở trang...", progress: 100 },
];

export function KnowledgeGyroscope() {
  return (
    <div className="relative flex flex-col items-center justify-center my-2 mb-6 select-none">
      {/* Main Visual Stage (224px x 192px) */}
      <div className="relative w-56 h-48 flex items-center justify-center">
        {/* Outer Atmospheric Rotating Ring Wave */}
        <div className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-blue-500/15 via-sky-400/15 to-amber-400/15 blur-xl animate-pulse" />

        {/* SVG Orbital Vector System with High-Speed Laser Trails */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 224 192" fill="none">
          <defs>
            {/* Blue Gradient for Quantitative */}
            <linearGradient id="gradBlueGyro" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            {/* Cyan Gradient for Science */}
            <linearGradient id="gradCyanGyro" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#67E8F9" />
            </linearGradient>
            {/* Amber Gold Gradient for Verbal */}
            <linearGradient id="gradGoldGyro" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>

          {/* Ellipse 1: Quantitative / Định lượng (Tilt -28deg) */}
          <ellipse cx="112" cy="96" rx="84" ry="38" stroke="#E2E8F0" strokeWidth="2" transform="rotate(-28 112 96)" />
          <ellipse cx="112" cy="96" rx="84" ry="38" stroke="url(#gradBlueGyro)" strokeWidth="3.5" strokeLinecap="round" className="laser-line-1" transform="rotate(-28 112 96)" />

          {/* Ellipse 2: Science / Khoa học (Tilt 38deg) */}
          <ellipse cx="112" cy="96" rx="76" ry="34" stroke="#E2E8F0" strokeWidth="1.8" transform="rotate(38 112 96)" />
          <ellipse cx="112" cy="96" rx="76" ry="34" stroke="url(#gradCyanGyro)" strokeWidth="3" strokeLinecap="round" className="laser-line-2" transform="rotate(38 112 96)" />

          {/* Ellipse 3: Verbal & General / Định tính (Tilt 82deg) */}
          <ellipse cx="112" cy="96" rx="68" ry="28" stroke="#E2E8F0" strokeWidth="1.8" transform="rotate(82 112 96)" />
          <ellipse cx="112" cy="96" rx="68" ry="28" stroke="url(#gradGoldGyro)" strokeWidth="3" strokeLinecap="round" className="laser-line-3" transform="rotate(82 112 96)" />
        </svg>

        {/* Orbiting Satellites with Upright Counter-Rotation */}
        {/* Satellite 1: Quantitative (Sigma) on Ring 1 */}
        <div className="absolute w-44 h-44 animate-orbit-1 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div 
              className="animate-counter-1 w-7 h-7 rounded-full bg-gradient-to-tr from-blue-700 to-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/50 border-2 border-white text-xs font-black"
              title="Định lượng (Toán học)"
            >
              ∑
            </div>
          </div>
          {/* Opposite Sparkle Photon */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2.5 h-2.5 rounded-full bg-sky-300 shadow-[0_0_10px_#38bdf8]" />
        </div>

        {/* Satellite 2: Science (Atom) on Ring 2 */}
        <div className="absolute w-36 h-36 animate-orbit-2 pointer-events-none">
          <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 pointer-events-auto">
            <div 
              className="animate-counter-2 w-7 h-7 rounded-full bg-gradient-to-tr from-sky-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-cyan-500/50 border-2 border-white"
              title="Khoa học Tự nhiên & Xã hội"
            >
              <Atom className="w-3.5 h-3.5 drop-shadow-xs" />
            </div>
          </div>
          <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
        </div>

        {/* Satellite 3: Verbal / Wisdom (Book) on Ring 3 */}
        <div className="absolute w-28 h-28 animate-orbit-3 pointer-events-none">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 pointer-events-auto">
            <div 
              className="animate-counter-3 w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 to-amber-400 text-white flex items-center justify-center shadow-lg shadow-amber-500/50 border-2 border-white"
              title="Định tính (Ngữ văn)"
            >
              <BookOpen className="w-3 h-3 drop-shadow-xs" />
            </div>
          </div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_8px_#fcd34d]" />
        </div>

        {/* Dynamic Core Reactor: Logo 3B Academic Spark Core */}
        <div className="relative z-10 animate-core-pulse">
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 p-0.5 shadow-xl shadow-blue-600/30">
            <div className="w-full h-full rounded-[14px] bg-gradient-to-b from-blue-900 via-indigo-950 to-slate-950 flex flex-col items-center justify-center relative overflow-hidden border border-white/30">
              {/* Shimmer Conic Backlight */}
              <div className="absolute inset-0 opacity-40 bg-[conic-gradient(from_0deg,transparent_0_300deg,#38bdf8_360deg)] animate-conic-spin" />

              {/* Brand HSA Monogram */}
              <span className="relative z-10 text-white font-black text-sm tracking-wider drop-shadow-md">
                HSA
              </span>
              
              {/* Academic Gold Spark */}
              <div className="absolute -top-1 -right-1 w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: "8s" }}>
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                </svg>
              </div>

              {/* Micro Pulsing Dot */}
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#f59e0b] mt-0.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Tri-pillar Section Status Indicators */}
      <div className="flex items-center gap-2 mt-1 px-3.5 py-1.5 bg-slate-50/90 rounded-full border border-slate-200/80 text-[11px] font-bold text-slate-600 shadow-xs">
        <span className="flex items-center gap-1.5 text-blue-600">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-600" />
          </span>
          Định lượng
        </span>
        <span className="text-slate-300">•</span>
        <span className="flex items-center gap-1.5 text-sky-600">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          Khoa học
        </span>
        <span className="text-slate-300">•</span>
        <span className="flex items-center gap-1.5 text-amber-600">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Định tính
        </span>
      </div>
    </div>
  );
}


export function LoadingScreen({
  title = "Đang Chuẩn Bị Phòng Thi HSA",
  subtitle = "Hệ thống đang cấu hình môi trường khảo thí tiêu chuẩn ĐHQGHN",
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
      : mode === "general"
      ? GENERAL_STEPS
      : EXAM_STEPS;

  // Step progression animation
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
    }, 900);

    return () => clearInterval(stepInterval);
  }, [steps, onComplete]);

  // Safety auto-dismiss on 100% completion so user is never trapped
  useEffect(() => {
    if (progress >= 100) {
      const dismissTimer = setTimeout(() => {
        if (onComplete) {
          onComplete();
        } else {
          setIsDismissed(true);
        }
      }, 700);
      return () => clearTimeout(dismissTimer);
    }
  }, [progress, onComplete]);

  // Allow manual skip after 2.5s if network or hydration stalls
  useEffect(() => {
    const skipTimer = setTimeout(() => {
      setCanSkip(true);
    }, 2500);
    return () => clearTimeout(skipTimer);
  }, []);

  // Rotate tips every 3.5 seconds
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % HSA_TIPS.length);
    }, 3500);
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
  const TipIcon = activeTip.icon;

  if (isDismissed) return null;

  const containerClasses = fullScreen
    ? "fixed inset-0 z-[999999] w-screen h-screen flex items-center justify-center bg-slate-950/85 backdrop-blur-xl p-4 sm:p-6 overflow-hidden select-none"
    : "w-full py-16 flex items-center justify-center p-4";

  const content = (
    <div className={containerClasses} role="status" aria-live="polite">
      {/* Background Decorative Ambient Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 left-1/2 -translate-x-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-700" />
      </div>

      {/* Main Glassmorphism Loading Card */}
      <div className="relative w-full max-w-lg bg-white border border-slate-200/90 rounded-3xl shadow-2xl shadow-slate-900/10 p-6 sm:p-8 overflow-hidden transition-all duration-300">
        {/* Subtle Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />

        {/* 3D Knowledge Gyroscope Animation */}
        <KnowledgeGyroscope />

        {/* Text Header */}
        <div className="text-center space-y-1.5 mb-6">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
            {subtitle}
          </p>
        </div>

        {/* Progress Bar with Shimmer Animation */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between items-center text-xs font-bold">
            <span className="text-blue-600 flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600" />
              </span>
              {steps[currentStepIndex].label}
            </span>
            <span className="text-slate-700 font-mono">{progress}%</span>
          </div>

          <div className="relative h-2.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
            <div
              className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 rounded-full transition-all duration-700 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              {/* Shimmer Light Streak */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]" />
            </div>
          </div>
        </div>

        {/* Micro Step Checklist */}
        <div className="bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3.5 space-y-2 mb-5">
          {steps.map((step, idx) => {
            const isDone = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            return (
              <div
                key={idx}
                className={`flex items-center gap-2.5 text-xs transition-colors duration-300 ${
                  isDone
                    ? "text-slate-400 line-through"
                    : isCurrent
                    ? "text-blue-700 font-bold"
                    : "text-slate-400 opacity-50"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                ) : isCurrent ? (
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-blue-600 border-t-transparent animate-spin shrink-0" />
                ) : (
                  <div className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0" />
                )}
                <span className="truncate">{step.label}</span>
              </div>
            );
          })}
        </div>

        {/* Rotating Knowledge / HSA Exam Tip Pill */}
        <div className="relative bg-amber-50/70 border border-amber-200/70 rounded-2xl p-3.5 transition-all duration-500">
          <div className="flex items-start gap-3">
            <div className="p-1.5 rounded-lg bg-amber-100/80 text-amber-700 shrink-0 mt-0.5">
              <TipIcon className="w-4 h-4 animate-pulse" />
            </div>
            <div className="space-y-0.5 text-left">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-800">
                {activeTip.title}
              </div>
              <div className="text-xs text-amber-900/90 leading-relaxed font-medium">
                {activeTip.content}
              </div>
            </div>
          </div>
        </div>

        {/* Skip button if loading takes longer than 2.5s */}
        {canSkip && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                if (onComplete) onComplete();
                setIsDismissed(true);
              }}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              Bỏ qua chờ đợi &rarr;
            </button>
          </div>
        )}
      </div>
    </div>
  );

  if (fullScreen && mounted && typeof document !== "undefined") {
    return createPortal(content, document.body);
  }

  return content;
}
