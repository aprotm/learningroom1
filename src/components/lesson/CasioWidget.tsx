"use client";

import React from "react";
import { Calculator, AlertTriangle, CheckCircle, Clock } from "lucide-react";

interface CasioWidgetProps {
  status: string;
  purpose: string;
  steps: string[];
}

export const CasioWidget: React.FC<CasioWidgetProps> = ({ status, purpose, steps }) => {
  const normStatus = status.toUpperCase().trim();

  let statusBadge = null;
  if (normStatus === "UNVERIFIED") {
    statusBadge = (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 text-xs font-bold border border-amber-300">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
        Chưa kiểm chứng — tự kiểm tra trên máy của bạn
      </span>
    );
  } else if (normStatus === "EDITOR_CHECK") {
    statusBadge = (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-200 text-xs font-bold border border-blue-300">
        <Clock className="w-3.5 h-3.5 text-blue-600" />
        Đang soát bởi Lead Editor
      </span>
    );
  } else if (normStatus === "VERIFIED") {
    statusBadge = (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200 text-xs font-bold border border-emerald-300">
        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
        Đã kiểm chứng trên fx-580VN X
      </span>
    );
  }

  return (
    <div className="my-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 px-5 py-3.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Công cụ máy tính Casio
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {purpose}
            </p>
          </div>
        </div>
        <div>{statusBadge}</div>
      </div>

      {/* Steps List */}
      <div className="p-5">
        <ol className="space-y-3">
          {steps.map((step, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                {step.split(/(MENU|Table|Range|Start|End|Step)/g).map((part, pIdx) => {
                  if (["MENU", "Table", "Range", "Start", "End", "Step"].includes(part)) {
                    return (
                      <kbd
                        key={pIdx}
                        className="mx-1 px-2 py-0.5 text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded shadow-xs text-slate-900 dark:text-slate-100"
                      >
                        {part}
                      </kbd>
                    );
                  }
                  return <span key={pIdx}>{part}</span>;
                })}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Hỗ trợ: Casio fx-580VN X, fx-880BTG</span>
          <span>Dùng để kiểm tra nhanh trong phòng thi</span>
        </div>
      </div>
    </div>
  );
};
