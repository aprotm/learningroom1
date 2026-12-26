"use client";

import React from "react";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
} from "lucide-react";
import {
  HsiCriticalError,
  HsiDiagnosis,
  HsiPedagogicalMode,
  HsiSolution,
  HsiVerificationStatus,
} from "@/types/hsiSolution";
import {
  DIMENSION_NAMES,
  isSolutionDisplayableAsVerified,
  resolveEffectiveVerificationStatus,
} from "@/lib/hsiSolutionAdapter";

export interface SolutionStatusBannerProps {
  status?: HsiVerificationStatus | string | null;
  verificationStatus?: HsiVerificationStatus | string | null;
  hsiSolution?: HsiSolution | null;
  pedagogicalMode?: HsiPedagogicalMode | string | null;
  diagnosis?: HsiDiagnosis | null;
  criticalErrors?: HsiCriticalError[] | null;
  refusedForcedChoice?: boolean;
  compact?: boolean;
  className?: string;
}

export function SolutionStatusBanner({
  status,
  verificationStatus,
  hsiSolution,
  pedagogicalMode,
  diagnosis,
  criticalErrors,
  refusedForcedChoice,
  compact = false,
  className = "",
}: SolutionStatusBannerProps) {
  const rawStatus =
    status ??
    verificationStatus ??
    hsiSolution?.verification_status ??
    (hsiSolution as any)?.verificationStatus;
  const effectiveDiag = diagnosis ?? hsiSolution?.diagnosis ?? null;
  const effectiveCritErrors: HsiCriticalError[] =
    criticalErrors ?? hsiSolution?.critical_errors ?? [];
  const effectiveMode =
    pedagogicalMode ?? hsiSolution?.pedagogical_mode ?? null;
  const isRefusal =
    refusedForcedChoice === true ||
    effectiveMode === "diagnostic_refusal" ||
    hsiSolution?.final_answer?.refused_forced_choice === true ||
    effectiveDiag?.is_solvable === false;

  // Determine honest verification status
  let effectiveStatus: HsiVerificationStatus;
  if (hsiSolution) {
    effectiveStatus = resolveEffectiveVerificationStatus(
      hsiSolution,
      typeof rawStatus === "string" ? rawStatus : null
    );
  } else {
    const norm =
      typeof rawStatus === "string" ? rawStatus.trim().toUpperCase() : "UNVERIFIED";
    if (norm === "FAILED" || effectiveCritErrors.length > 0) {
      effectiveStatus = "FAILED";
    } else if (isRefusal) {
      effectiveStatus = norm === "NEEDS_REVIEW" ? "NEEDS_REVIEW" : "FAILED";
    } else if (
      norm === "NEEDS_REVIEW" ||
      effectiveDiag?.prompt_defect_detected === true ||
      effectiveDiag?.answer_key_match === "MISMATCH" ||
      effectiveDiag?.answer_key_match === false
    ) {
      effectiveStatus = "NEEDS_REVIEW";
    } else if (norm === "VERIFIED") {
      effectiveStatus = "VERIFIED";
    } else {
      effectiveStatus = "UNVERIFIED";
    }
  }

  // Final safety guard: never allow VERIFIED if refusal, critical errors, or invalid hsiSolution
  if (
    effectiveStatus === "VERIFIED" &&
    (isRefusal ||
      effectiveCritErrors.length > 0 ||
      (hsiSolution && !isSolutionDisplayableAsVerified(hsiSolution)))
  ) {
    effectiveStatus =
      effectiveCritErrors.length > 0 || isRefusal ? "FAILED" : "UNVERIFIED";
  }

  // Collect blocking errors & warnings from validation_dimensions if present
  const dimensionBlockingErrors: string[] = [];
  const dimensionWarnings: string[] = [];
  if (hsiSolution?.validation_dimensions) {
    for (const dimName of DIMENSION_NAMES) {
      const dim = hsiSolution.validation_dimensions[dimName];
      if (!dim) continue;
      if (Array.isArray(dim.blocking_errors)) {
        for (const b of dim.blocking_errors) {
          if (b && !dimensionBlockingErrors.includes(b)) {
            dimensionBlockingErrors.push(b);
          }
        }
      }
      if (Array.isArray(dim.warnings)) {
        for (const w of dim.warnings) {
          if (w && !dimensionWarnings.includes(w)) {
            dimensionWarnings.push(w);
          }
        }
      }
    }
  }

  // 1. VERIFIED STATE
  if (effectiveStatus === "VERIFIED") {
    return (
      <div
        role="status"
        data-testid="solution-status-banner"
        data-verification-status="VERIFIED"
        data-pedagogical-mode={effectiveMode || "step_by_step"}
        data-refused-forced-choice="false"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2 text-xs text-emerald-900 ${className}`}
      >
        <div className="flex items-center gap-2 font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>Đã kiểm định HSI v1.0</span>
          <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-emerald-800">
            VERIFIED
          </span>
        </div>
        {!compact && (
          <span className="text-[11.5px] font-medium text-emerald-700">
            Lời giải và đáp án đã vượt qua 4 tầng kiểm định tự động
          </span>
        )}
      </div>
    );
  }

  // 2. FAILED STATE (or Diagnostic Refusal with FAILED)
  if (effectiveStatus === "FAILED") {
    const bannerTitle = isRefusal
      ? "Cảnh báo đề bài: Từ chối chọn đáp án gượng ép"
      : "Cảnh báo: Lời giải không vượt qua kiểm định tự động";
    const bannerSubtitle = isRefusal
      ? "Phát hiện đề bài thiếu dữ kiện, giả thiết mâu thuẫn hoặc không có phương án A–D nào khớp kết quả đúng."
      : "Lời giải hoặc khóa đáp án có sai lệch chuyên môn, không được dùng làm đáp án chuẩn.";

    return (
      <div
        role="alert"
        data-testid="solution-status-banner"
        data-verification-status="FAILED"
        data-pedagogical-mode={effectiveMode || undefined}
        data-refused-forced-choice={isRefusal ? "true" : "false"}
        className={`rounded-xl border border-rose-300 bg-rose-50/95 p-3.5 text-xs text-rose-950 shadow-2xs space-y-2 ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-rose-900">
            <AlertOctagon className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{bannerTitle}</span>
          </div>
          <span className="rounded-md bg-rose-200/80 px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase text-rose-900">
            {isRefusal ? "FAILED · TỪ CHỐI CHỌN GƯỢNG" : "FAILED · KHÔNG ĐẠT KIỂM ĐỊNH"}
          </span>
        </div>

        <p className="text-[12px] leading-relaxed text-rose-800 font-medium">
          {bannerSubtitle}
        </p>

        {effectiveDiag?.summary && (
          <div
            data-testid="solution-diagnosis-summary"
            className="rounded-lg border border-rose-200 bg-white/80 px-3 py-2 text-[12px] leading-relaxed text-rose-900"
          >
            <strong className="font-bold">Chẩn đoán: </strong>
            <span>{effectiveDiag.summary}</span>
            {effectiveDiag.defect_type && (
              <span className="ml-1.5 inline-block rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-800">
                {effectiveDiag.defect_type}
              </span>
            )}
          </div>
        )}

        {(effectiveCritErrors.length > 0 || dimensionBlockingErrors.length > 0) && (
          <ul
            data-testid="solution-critical-errors"
            className="list-disc pl-5 space-y-1 text-[11.5px] text-rose-900 font-medium"
          >
            {effectiveCritErrors.map((ce, idx) => (
              <li key={`${ce.code}-${idx}`}>
                <span className="font-mono font-bold text-rose-800">[{ce.code}]</span>{" "}
                <span>{ce.message}</span>
              </li>
            ))}
            {effectiveCritErrors.length === 0 &&
              dimensionBlockingErrors.map((errText, idx) => (
                <li key={`dim-err-${idx}`}>{errText}</li>
              ))}
          </ul>
        )}
      </div>
    );
  }

  // 3. NEEDS_REVIEW STATE
  if (effectiveStatus === "NEEDS_REVIEW") {
    const reviewTitle = isRefusal
      ? "Chẩn đoán đề bài: Từ chối chọn đáp án gượng ép (Cần rà soát đề gốc)"
      : "Lưu ý: Lời giải cần rà soát chuyên môn";

    return (
      <div
        role={isRefusal ? "alert" : "status"}
        data-testid="solution-status-banner"
        data-verification-status="NEEDS_REVIEW"
        data-pedagogical-mode={effectiveMode || undefined}
        data-refused-forced-choice={isRefusal ? "true" : "false"}
        className={`rounded-xl border border-amber-300 bg-amber-50/90 p-3.5 text-xs text-amber-950 space-y-2 ${className}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <span>{reviewTitle}</span>
          </div>
          <span className="rounded-md bg-amber-200/80 px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase text-amber-900">
            {isRefusal ? "NEEDS_REVIEW · TỪ CHỐI CHỌN GƯỢNG" : "NEEDS_REVIEW · CẦN RÀ SOÁT"}
          </span>
        </div>

        {effectiveDiag?.summary && (
          <div
            data-testid="solution-diagnosis-summary"
            className="rounded-lg border border-amber-200 bg-white/80 px-3 py-2 text-[12px] leading-relaxed text-amber-900"
          >
            <strong className="font-bold">Chẩn đoán: </strong>
            <span>{effectiveDiag.summary}</span>
            {effectiveDiag.defect_type && (
              <span className="ml-1.5 inline-block rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                {effectiveDiag.defect_type}
              </span>
            )}
          </div>
        )}

        {(effectiveCritErrors.length > 0 || dimensionWarnings.length > 0) && (
          <ul
            data-testid="solution-review-warnings"
            className="list-disc pl-5 space-y-1 text-[11.5px] text-amber-900"
          >
            {effectiveCritErrors.map((ce, idx) => (
              <li key={`${ce.code}-${idx}`}>
                <span className="font-mono font-bold">[{ce.code}]</span> {ce.message}
              </li>
            ))}
            {dimensionWarnings.map((w, idx) => (
              <li key={`warn-${idx}`}>{w}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // 4. UNVERIFIED STATE (Default honest state for legacy markdown or not_checked items)
  return (
    <div
      role="status"
      data-testid="solution-status-banner"
      data-verification-status="UNVERIFIED"
      data-pedagogical-mode={effectiveMode || undefined}
      data-refused-forced-choice={isRefusal ? "true" : "false"}
      className={`rounded-xl border border-slate-300 bg-slate-100/90 px-3.5 py-2.5 text-xs text-slate-800 space-y-1.5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-slate-700">
          <Clock className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <span>Lời giải tham khảo (Chưa kiểm định tự động)</span>
        </div>
        <span className="rounded-md bg-slate-200 px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase text-slate-700">
          UNVERIFIED
        </span>
      </div>
      {!compact &&
        effectiveDiag?.summary &&
        (effectiveDiag.prompt_defect_detected ||
          effectiveDiag.answer_key_match === "MISMATCH" ||
          effectiveDiag.answer_key_match === false) && (
          <div
            data-testid="solution-diagnosis-summary"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11.5px] text-slate-700 flex items-start gap-1.5"
          >
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600 mt-0.5" aria-hidden="true" />
            <span>{effectiveDiag.summary}</span>
          </div>
        )}
    </div>
  );
}
