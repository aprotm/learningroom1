"use client";

import React, { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock } from "lucide-react";
import { clsx } from "clsx";

import { motionTokens } from "@/lib/motionTokens";

interface TimerProps {
  durationMinutes: number;
  onExpire?: () => void;
  onTimeUp?: () => void;
  isPaused?: boolean;
  initialSeconds?: number;
  onTick?: (seconds: number) => void;
  variant?: "default" | "hsa-minimal";
}

function RollingDigit({ char, reduced }: { char: string; reduced: boolean }) {
  if (reduced || char === ":") {
    return (
      <span className="inline-block text-center" aria-hidden="true">
        {char}
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-[1.15em] w-[0.62em] items-center justify-center overflow-hidden align-middle"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={char}
          initial={{ y: "-75%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "75%", opacity: 0 }}
          transition={motionTokens.spring.roll}
          className="inline-block will-change-transform"
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Timer({
  durationMinutes,
  onExpire,
  onTimeUp,
  isPaused = false,
  initialSeconds,
  onTick,
  variant = "hsa-minimal",
}: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds ?? durationMinutes * 60);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const onTickRef = useRef(onTick);
  const onExpireRef = useRef(onTimeUp || onExpire);

  // Keep refs updated
  useEffect(() => {
    onTickRef.current = onTick;
    onExpireRef.current = onTimeUp || onExpire;
  }, [onTick, onTimeUp, onExpire]);

  // Main countdown interval
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(() => {
            onExpireRef.current?.();
          }, 0);
          return 0;
        }
        const newTime = prev - 1;
        setTimeout(() => {
          onTickRef.current?.(newTime);
        }, 0);
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    if (h > 0) {
      return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
    }
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatted = formatTime(timeLeft);
  const isLowTime = timeLeft < 300; // Under 5 minutes

  const rollingReadout = (
    <>
      <span className="sr-only">{formatted}</span>
      <span className="inline-flex items-center">
        {formatted.split("").map((ch, idx) => (
          <RollingDigit key={idx} char={ch} reduced={prefersReducedMotion} />
        ))}
      </span>
    </>
  );

  if (variant === "hsa-minimal") {
    return (
      <span
        role="timer"
        aria-live="off"
        aria-label="Thời gian làm bài còn lại"
        className={clsx(
          "inline-flex items-center font-mono font-extrabold text-sm sm:text-base tracking-tight tabular-nums select-none",
          isLowTime ? "text-[#B91C1C]" : "text-[#DC2626]"
        )}
      >
        {rollingReadout}
      </span>
    );
  }

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label="Thời gian làm bài còn lại"
      className={clsx(
        "flex items-center space-x-2 font-mono text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full border shadow-xs transition-colors tabular-nums",
        isLowTime
          ? "bg-red-50 text-[#B91C1C] border-red-200"
          : "bg-[#FAF9F5] text-[#DC2626] border-[#E7E5E4]"
      )}
    >
      <Clock className={clsx("w-4 h-4", isLowTime ? "text-[#B91C1C]" : "text-[#DC2626]")} />
      {rollingReadout}
    </div>
  );
}
