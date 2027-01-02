"use client";

import React, { useMemo } from "react";
import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeKatex from "rehype-katex";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Lightbulb,
  ListChecks,
  Quote,
  ShieldAlert,
} from "lucide-react";
import { FigureItem, DiagramPayload } from "@/types/exam";
import {
  HsiSolution,
  HsiVerificationStatus,
} from "@/types/hsiSolution";
import {
  formatStepFormulaBlock,
  isSolutionDisplayableAsVerified,
  normalizeDistractorAnalysis,
  normalizeInlineLatexText,
  normalizeToHsiSolution,
  resolveEffectiveVerificationStatus,
} from "@/lib/hsiSolutionAdapter";
import { MathFigure } from "./MathFigure";
import { DiagramRenderer } from "./DiagramRenderer";
import { SolutionStatusBanner } from "./SolutionStatusBanner";
import { preprocessLatex } from "@/lib/latexHelper";

export interface SolutionRendererProps {
  solutionText?: string;
  hsiSolution?: HsiSolution | null;
  verificationStatus?: HsiVerificationStatus;
  figures?: FigureItem[];
  diagram?: DiagramPayload;
  isLoading?: boolean;
  error?: string | null;
  customMarkdownComponents?: Components | any;
  className?: string;
}

const EMPTY_PLACEHOLDER_PATTERNS = [
  /^\*?Chưa có lời giải chi tiết[^*]*\*?$/i,
  /^Chưa có lời giải\.?$/i,
];

function isEffectivelyEmptySolutionText(text?: string | null): boolean {
  if (!text || typeof text !== "string") return true;
  const trimmed = text.trim();
  if (!trimmed) return true;
  return EMPTY_PLACEHOLDER_PATTERNS.some((re) => re.test(trimmed));
}

function countPrecedingBackslashes(str: string, idx: number): number {
  let count = 0;
  let pos = idx - 1;
  while (pos >= 0 && str[pos] === "\\") {
    count++;
    pos--;
  }
  return count;
}

/**
 * Protects escaped currency dollar signs (\$50) both outside and inside math delimiters
 * so preprocessLatex and remark-math never misinterpret \$ as an unclosed math delimiter.
 */
function prepareSafeLatexMarkdown(rawText: string): string {
  if (!rawText || typeof rawText !== "string") return "";

  let processed = "";
  let inMath = false;
  let mathDelimiterLen = 0;
  let i = 0;

  while (i < rawText.length) {
    if (
      rawText[i] === "\\" &&
      rawText[i + 1] === "$" &&
      countPrecedingBackslashes(rawText, i) % 2 === 0
    ) {
      processed += inMath ? "\uE020" : "&#36;";
      i += 2;
      continue;
    }

    if (rawText[i] === "$" && countPrecedingBackslashes(rawText, i) % 2 === 0) {
      const isDouble = rawText[i + 1] === "$";
      if (!inMath) {
        inMath = true;
        mathDelimiterLen = isDouble ? 2 : 1;
        processed += isDouble ? "$$" : "$";
        i += mathDelimiterLen;
        continue;
      } else if ((isDouble && mathDelimiterLen === 2) || (!isDouble && mathDelimiterLen === 1)) {
        inMath = false;
        mathDelimiterLen = 0;
        processed += isDouble ? "$$" : "$";
        i += isDouble ? 2 : 1;
        continue;
      }
    }

    processed += rawText[i];
    i++;
  }

  const afterPreprocess = preprocessLatex(processed);
  return afterPreprocess.replace(/\uE020/g, "\\$");
}

export function SolutionRenderer({
  solutionText,
  hsiSolution,
  verificationStatus,
  figures,
  diagram,
  isLoading = false,
  error = null,
  customMarkdownComponents,
  className = "",
}: SolutionRendererProps) {
  // Normalize figure lookup map (supports both svg_code and svg, src_url and src/imageUrl)
  const figureMap = useMemo(() => {
    const map = new Map<string, FigureItem>();
    if (figures && Array.isArray(figures)) {
      figures.forEach((fig) => {
        if (fig && fig.key) {
          const anyFig = fig as any;
          const normalizedFig: FigureItem = {
            ...fig,
            type:
              fig.type ||
              (fig.svg_code || anyFig.svg
                ? "svg"
                : anyFig.latex_code
                ? "tikz"
                : "image"),
            svg_code: fig.svg_code || anyFig.svg,
            src_url:
              fig.src_url || anyFig.src || anyFig.imageUrl || anyFig.url,
          };
          map.set(fig.key.toUpperCase(), normalizedFig);
        }
      });
    }
    return map;
  }, [figures]);

  // Resolve structured HsiSolution if provided via hsiSolution prop or JSON/Markdown solutionText
  const resolvedHsi = useMemo<HsiSolution | null>(() => {
    if (hsiSolution && typeof hsiSolution === "object") {
      return normalizeToHsiSolution(hsiSolution);
    }
    if (!isEffectivelyEmptySolutionText(solutionText)) {
      return normalizeToHsiSolution(solutionText);
    }
    return null;
  }, [hsiSolution, solutionText]);

  // Effective verification status obeying HSI v1.0 honesty rules
  const effectiveStatus = useMemo<HsiVerificationStatus>(() => {
    return resolveEffectiveVerificationStatus(resolvedHsi, verificationStatus);
  }, [resolvedHsi, verificationStatus]);

  const isVerifiedDisplayable = useMemo<boolean>(() => {
    if (resolvedHsi) {
      return (
        effectiveStatus === "VERIFIED" &&
        isSolutionDisplayableAsVerified(resolvedHsi)
      );
    }
    return effectiveStatus === "VERIFIED";
  }, [resolvedHsi, effectiveStatus]);

  // Helper to render markdown text interleaved with [FIGURE_*] / [FIG_*] / [IMG_*] / [VIZ_*] tokens
  const renderRichSegments = (text: string, keyPrefix: string) => {
    if (!text) return null;
    const parts = text.split(/(\[[A-Z0-9_]+\])/g).filter(Boolean);

    return parts.map((segment, index) => {
      const match = segment.match(/^\[([A-Z0-9_]+)\]$/);
      if (match) {
        const key = match[1].toUpperCase();
        if (figureMap.has(key)) {
          return (
            <MathFigure
              key={`${keyPrefix}-fig-${key}-${index}`}
              figure={figureMap.get(key)}
              figureKey={key}
            />
          );
        }
        if (/^(FIGURE|FIG|IMG|VIZ)(_[A-Z0-9_]+)?$/.test(key)) {
          return (
            <MathFigure
              key={`${keyPrefix}-fig-missing-${key}-${index}`}
              figure={undefined}
              figureKey={key}
            />
          );
        }
      }

      return (
        <div
          key={`${keyPrefix}-md-${index}`}
          className="max-w-full overflow-x-clip [&_.katex-display]:overflow-x-auto [&_.katex-display]:max-w-full"
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[
              rehypeRaw,
              [rehypeKatex, { strict: false, throwOnError: false }],
            ]}
            components={customMarkdownComponents}
          >
            {prepareSafeLatexMarkdown(segment)}
          </ReactMarkdown>
        </div>
      );
    });
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        data-testid="solution-loading"
        data-solution-state="loading"
        className={`solution-content rounded-xl border border-slate-200 bg-slate-50/80 p-4 space-y-3 ${className}`}
      >
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB] animate-pulse" />
          <span>Đang tải lời giải chi tiết...</span>
        </div>
        <div className="space-y-2" aria-hidden="true">
          <div className="h-3 w-3/4 rounded bg-slate-200/80 animate-pulse" />
          <div className="h-3 w-full rounded bg-slate-200/80 animate-pulse" />
          <div className="h-8 w-2/3 rounded-lg bg-slate-200/70 animate-pulse" />
        </div>
      </div>
    );
  }

  // 2. Error State
  if (error && typeof error === "string" && error.trim().length > 0) {
    return (
      <div
        role="alert"
        data-testid="solution-error"
        data-solution-state="error"
        className={`solution-content rounded-xl border border-rose-300 bg-rose-50/90 p-4 text-xs text-rose-900 space-y-1.5 ${className}`}
      >
        <div className="flex items-center gap-2 font-bold text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <span>Không thể hiển thị lời giải</span>
        </div>
        <p className="text-[12px] leading-relaxed text-rose-800">{error.trim()}</p>
      </div>
    );
  }

  // 3. Empty State
  if (!resolvedHsi && isEffectivelyEmptySolutionText(solutionText) && !diagram) {
    return (
      <div
        role="status"
        data-testid="solution-empty"
        data-solution-state="empty"
        className={`solution-content rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600 italic ${className}`}
      >
        Chưa có lời giải chi tiết cho câu hỏi này.
      </div>
    );
  }

  // If only diagram is present without text/hsiSolution
  if (!resolvedHsi && diagram) {
    return (
      <div
        data-testid="solution-renderer"
        data-solution-state="ready"
        className={`solution-content space-y-3 ${className}`}
      >
        <DiagramRenderer diagram={diagram} />
      </div>
    );
  }

  const sol = resolvedHsi!;
  const isRefusal =
    sol.pedagogical_mode === "diagnostic_refusal" ||
    sol.final_answer?.refused_forced_choice === true;
  const steps = Array.isArray(sol.solution_steps) ? sol.solution_steps : [];
  const notes = sol.learning_notes;
  const trapWarnings =
    notes && Array.isArray(notes.trap_warnings)
      ? notes.trap_warnings.filter((t) => typeof t === "string" && t.trim().length > 0)
      : [];
  const quickTips =
    notes && Array.isArray(notes.quick_tips)
      ? notes.quick_tips.filter((t) => typeof t === "string" && t.trim().length > 0)
      : [];
  const allowsCasio = ["toan", "vat_ly", "hoa_hoc", "sinh_hoc", "khoa_hoc"].includes(
    sol.subject
  );
  const casioNote =
    allowsCasio &&
    notes &&
    typeof notes.casio_note === "string" &&
    notes.casio_note.trim().length > 0
      ? notes.casio_note.trim()
      : null;
  const distractorItems = notes
    ? normalizeDistractorAnalysis(notes.distractor_analysis)
    : [];
  const hasLearningNotes =
    trapWarnings.length > 0 ||
    quickTips.length > 0 ||
    Boolean(casioNote) ||
    distractorItems.length > 0;

  // Ensure any figure tokens present only in rendered_markdown / solutionText are also rendered
  const extraFigureKeys = useMemo(() => {
    const seenInSteps = new Set<string>();
    const scan = (s?: string | null) => {
      if (!s) return;
      const matches = s.match(/\[([A-Z0-9_]+)\]/g);
      if (matches) {
        matches.forEach((m) => seenInSteps.add(m.slice(1, -1).toUpperCase()));
      }
    };
    scan(sol.method_summary);
    steps.forEach((st) => {
      scan(st.title);
      scan(st.explanation);
      scan(st.evidence_quote);
    });

    const extra: string[] = [];
    const scanExtra = (s?: string | null) => {
      if (!s) return;
      const matches = s.match(/\[([A-Z0-9_]+)\]/g);
      if (!matches) return;
      for (const raw of matches) {
        const key = raw.slice(1, -1).toUpperCase();
        if (
          !seenInSteps.has(key) &&
          !extra.includes(key) &&
          (figureMap.has(key) || /^(FIGURE|FIG|IMG|VIZ)(_[A-Z0-9_]+)?$/.test(key))
        ) {
          extra.push(key);
        }
      }
    };
    scanExtra(sol.rendered_markdown);
    scanExtra(solutionText);
    return extra;
  }, [sol, steps, solutionText, figureMap]);

  return (
    <div
      data-testid="solution-renderer"
      data-solution-state="ready"
      data-verification-status={effectiveStatus}
      data-pedagogical-mode={sol.pedagogical_mode}
      className={`solution-content space-y-3.5 text-slate-800 ${className}`}
    >
      {/* 1. Honest Verification Status Banner */}
      <SolutionStatusBanner
        status={effectiveStatus}
        hsiSolution={sol}
        pedagogicalMode={sol.pedagogical_mode}
        diagnosis={sol.diagnosis}
        criticalErrors={sol.critical_errors}
        refusedForcedChoice={isRefusal}
      />

      {/* 2. Optional Diagram */}
      {diagram && <DiagramRenderer diagram={diagram} />}

      {/* 3. Method Summary (when present) */}
      {sol.method_summary && sol.method_summary.trim().length > 0 && (
        <div
          data-testid="solution-method-summary"
          className="border-l-2 border-[#2563EB] bg-blue-50/40 pl-3.5 pr-3 py-2 rounded-r-lg text-xs sm:text-[13.5px] text-slate-800 space-y-1"
        >
          <div className="font-bold text-[#1D4ED8] text-[11.5px] uppercase tracking-wide">
            Định hướng phương pháp
          </div>
          <div className="leading-relaxed">
            {renderRichSegments(
              normalizeInlineLatexText(sol.method_summary.trim()),
              "method"
            )}
          </div>
        </div>
      )}

      {/* 4. Pedagogical Steps Hierarchy (01, 02, ...) */}
      {steps.length > 0 && (
        <ol
          data-testid="solution-steps-list"
          className="space-y-3 list-none pl-0 my-0"
        >
          {steps.map((step, idx) => {
            const stepNum = step.step_number || idx + 1;
            const formattedStepNum = String(stepNum).padStart(2, "0");
            const formulaBlock = step.formula_latex
              ? formatStepFormulaBlock(step.formula_latex)
              : "";

            return (
              <li
                key={`step-${stepNum}-${idx}`}
                data-testid={`solution-step-${stepNum}`}
                data-step-number={formattedStepNum}
                className="flex items-start gap-2.5 sm:gap-3 pt-1 first:pt-0"
              >
                <span
                  aria-label={`Bước ${stepNum}`}
                  className="mt-0.5 inline-flex h-6 min-w-[26px] shrink-0 items-center justify-center rounded-md bg-slate-200/80 px-1.5 font-mono text-[11px] font-bold text-slate-700 select-none"
                >
                  {formattedStepNum}
                </span>

                <div className="min-w-0 flex-1 space-y-1.5">
                  {step.title && step.title.trim().length > 0 && (
                    <div
                      data-testid={`solution-step-title-${stepNum}`}
                      className="font-bold text-slate-900 text-xs sm:text-[13.5px] leading-snug"
                    >
                      {renderRichSegments(
                        normalizeInlineLatexText(step.title.trim()),
                        `step-${stepNum}-title`
                      )}
                    </div>
                  )}

                  <div
                    data-testid={`solution-step-explanation-${stepNum}`}
                    className="text-xs sm:text-[14px] text-slate-800 leading-relaxed"
                  >
                    {renderRichSegments(
                      normalizeInlineLatexText(step.explanation),
                      `step-${stepNum}-exp`
                    )}
                  </div>

                  {/* Evidence Quote for Literature / English / Reading Passages */}
                  {step.evidence_quote && step.evidence_quote.trim().length > 0 && (
                    <blockquote
                      data-testid="solution-evidence-quote"
                      className="my-1.5 border-l-2 border-slate-400 bg-slate-100/70 pl-3 pr-2.5 py-1.5 rounded-r-md text-xs italic text-slate-700 flex items-start gap-2"
                    >
                      <Quote
                        className="h-3.5 w-3.5 shrink-0 text-slate-500 mt-0.5"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        {renderRichSegments(
                          step.evidence_quote.trim(),
                          `step-${stepNum}-quote`
                        )}
                      </div>
                    </blockquote>
                  )}

                  {/* Display Formula Block (Mobile-Safe Horizontal Scroll on 375px viewports) */}
                  {formulaBlock && (
                    <div
                      data-testid="solution-formula-block"
                      className="katex-block-wrapper my-1.5 w-full max-w-full overflow-x-auto rounded-lg bg-white/90 border border-slate-200/80 px-3 py-2"
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[
                          rehypeRaw,
                          [rehypeKatex, { strict: false, throwOnError: false }],
                        ]}
                        components={customMarkdownComponents}
                      >
                        {prepareSafeLatexMarkdown(formulaBlock)}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* 4b. Extra Figures from rendered_markdown if not already inline in steps */}
      {extraFigureKeys.length > 0 && (
        <div className="space-y-3">
          {extraFigureKeys.map((key, idx) => (
            <MathFigure
              key={`extra-fig-${key}-${idx}`}
              figure={figureMap.get(key)}
              figureKey={key}
            />
          ))}
        </div>
      )}

      {/* 5. Optional Learning Notes (rendered ONLY when non-empty) */}
      {hasLearningNotes && (
        <div
          data-testid="solution-learning-notes"
          className="space-y-2 pt-2 border-t border-slate-200/80"
        >
          {trapWarnings.length > 0 && (
            <div
              data-testid="solution-trap-warnings"
              className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950 space-y-1"
            >
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                <span>Lưu ý bẫy thường gặp:</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5 text-amber-900">
                {trapWarnings.map((trap, i) => (
                  <li key={`trap-${i}`}>
                    {renderRichSegments(
                      normalizeInlineLatexText(trap),
                      `trap-${i}`
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {quickTips.length > 0 && (
            <div
              data-testid="solution-quick-tips"
              className="rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-xs text-slate-800 space-y-1"
            >
              <div className="flex items-center gap-1.5 font-bold text-[#1D4ED8]">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <span>Ghi chú giải nhanh:</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5">
                {quickTips.map((tip, i) => (
                  <li key={`tip-${i}`}>
                    {renderRichSegments(normalizeInlineLatexText(tip), `tip-${i}`)}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {casioNote && (
            <div
              data-testid="solution-casio-note"
              className="rounded-lg border border-slate-200 bg-slate-100/80 px-3 py-2 text-xs text-slate-800 flex items-start gap-2"
            >
              <Calculator className="h-3.5 w-3.5 shrink-0 text-slate-600 mt-0.5" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <strong className="font-bold text-slate-900">Casio: </strong>
                <span>
                  {renderRichSegments(
                    normalizeInlineLatexText(casioNote),
                    "casio"
                  )}
                </span>
              </div>
            </div>
          )}

          {distractorItems.length > 0 && (
            <div
              data-testid="solution-distractor-analysis"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 space-y-1"
            >
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <ListChecks className="h-3.5 w-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                <span>Loại trừ phương án nhiễu:</span>
              </div>
              <ul className="space-y-1 pl-1">
                {distractorItems.map((d, i) => (
                  <li key={`dist-${d.option_id}-${i}`} className="flex items-start gap-1.5">
                    <span className="inline-flex h-4 min-w-[18px] shrink-0 items-center justify-center rounded bg-slate-200 px-1 font-mono text-[10.5px] font-bold text-slate-700 mt-0.5">
                      {d.option_id}
                    </span>
                    <div className="min-w-0 flex-1 text-slate-700">
                      {renderRichSegments(
                        normalizeInlineLatexText(d.reason_wrong),
                        `dist-${i}`
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 6. Final Answer / Refusal Callout (Strictly gated on verification status) */}
      {isRefusal || effectiveStatus === "FAILED" ? (
        <div
          role="alert"
          data-testid="solution-final-answer-warning"
          data-answer-verified="false"
          className="rounded-xl border border-rose-300 bg-rose-50/90 px-3.5 py-2.5 text-xs text-rose-950 flex items-start gap-2.5"
        >
          <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="font-bold text-rose-900">
              {isRefusal
                ? "Từ chối chốt đáp án (Đề bài hoặc phương án có lỗi):"
                : "Kết luận chưa đạt kiểm định (Không hiển thị làm đáp án chuẩn):"}
            </div>
            <div className="text-rose-800 font-medium">
              {sol.final_answer?.display_text ||
                sol.diagnosis?.summary ||
                "Cần kiểm tra và hiệu đính lại đề gốc."}
            </div>
          </div>
        </div>
      ) : isVerifiedDisplayable ? (
        <div
          data-testid="solution-final-answer"
          data-answer-verified="true"
          className="rounded-xl border border-emerald-300 bg-emerald-50/80 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 font-bold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>Đáp án chính thức:</span>
          </div>
          <span className="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-1 font-mono text-xs sm:text-sm font-black text-white shadow-2xs">
            Đáp án: {sol.final_answer?.display_text || sol.final_answer?.value}
          </span>
        </div>
      ) : (
        <div
          data-testid="solution-final-answer"
          data-answer-verified="false"
          className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
            effectiveStatus === "NEEDS_REVIEW"
              ? "border-amber-300 bg-amber-50/80 text-amber-950"
              : "border-slate-300 bg-slate-100/90 text-slate-800"
          }`}
        >
          <span className="font-bold">
            {effectiveStatus === "NEEDS_REVIEW"
              ? "Đáp án gợi ý (Đang chờ rà soát):"
              : "Đáp án tham khảo (Chưa kiểm định tự động):"}
          </span>
          <span
            className={`inline-flex items-center rounded-lg px-2.5 py-0.5 font-mono text-xs font-bold ${
              effectiveStatus === "NEEDS_REVIEW"
                ? "bg-amber-200/90 text-amber-950"
                : "bg-slate-200 text-slate-800"
            }`}
          >
            Đáp án:{" "}
            {sol.final_answer?.display_text ||
              sol.final_answer?.value ||
              "Chưa xác định"}
          </span>
        </div>
      )}
    </div>
  );
}
