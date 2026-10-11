"use client";

import React, { useEffect, useState, useRef } from "react";
import { Clock } from "lucide-react";
import { clsx } from "clsx";

interface TimerProps {
  durationMinutes: number;
  onExpire?: () => void;
  onTimeUp?: () => void;
  isPaused?: boolean;
  initialSeconds?: number;
  onTick?: (seconds: number) => void;
  variant?: "default" | "hsa-minimal";
}

export function Timer({ 
  durationMinutes, 
  onExpire, 
  onTimeUp, 
  isPaused = false, 
  initialSeconds, 
  onTick,
  variant = "hsa-minimal"
}: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialSeconds ?? durationMinutes * 60);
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

  const isLowTime = timeLeft < 300; // Under 5 minutes

  if (variant === "hsa-minimal") {
    return (
      <span
        className={clsx(
          "font-mono font-bold text-sm sm:text-base tracking-tight select-none",
          isLowTime ? "text-rose-600 animate-pulse" : "text-[#D84315]"
        )}
      >
        {formatTime(timeLeft)}
      </span>
    );
  }

  return (
    <div className={clsx(
      "flex items-center space-x-2 font-mono text-xs sm:text-sm font-extrabold px-3.5 py-1.5 rounded-full border shadow-xs transition-colors",
      isLowTime ? "bg-rose-50 text-rose-600 border-rose-200 animate-pulse" : "bg-slate-50 text-slate-800 border-slate-200"
    )}>
      <Clock className={clsx("w-4 h-4", isLowTime ? "text-rose-500" : "text-blue-600")} />
      <span>{formatTime(timeLeft)}</span>
    </div>
  );
}
