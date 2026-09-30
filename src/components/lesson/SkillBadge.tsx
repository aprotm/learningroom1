"use client";

import React from "react";
import { Target, Sparkles } from "lucide-react";

interface SkillBadgeProps {
  skillId: string;
  displayName: string;
}

export const SkillBadge: React.FC<SkillBadgeProps> = ({ skillId, displayName }) => {
  return (
    <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-900 shadow-2xs">
      <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-600 text-white shadow-xs">
        <Target className="w-4 h-4" />
      </div>
      <div className="flex flex-col text-left">
        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-amber-500" /> Kỹ năng mục tiêu
        </span>
        <span className="text-sm font-semibold text-slate-900 line-clamp-1">
          {displayName}
        </span>
      </div>
    </div>
  );
};
