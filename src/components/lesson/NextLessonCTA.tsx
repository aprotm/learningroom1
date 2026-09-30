"use client";

import React from "react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";

interface NextLessonCTAProps {
  lessonId: string;
  reason: string;
}

export const NextLessonCTA: React.FC<NextLessonCTAProps> = ({ lessonId, reason }) => {
  return (
    <div className="my-8 p-6 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            BÀI HỌC TIẾP THEO
          </div>
          <h4 className="text-lg font-bold text-white tracking-tight">
            L3: Khôi phục cực trị từ đồ thị biến đổi
          </h4>
          <p className="text-sm text-blue-100/90 leading-relaxed">
            {reason}
          </p>
        </div>

        <button
          onClick={() => alert(`Chuyển sang bài học tiếp theo: ${lessonId}`)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-blue-700 font-bold text-sm hover:bg-blue-50 transition-all shadow-md shrink-0 cursor-pointer active:scale-98"
        >
          <span>Bắt đầu bài tiếp theo</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
