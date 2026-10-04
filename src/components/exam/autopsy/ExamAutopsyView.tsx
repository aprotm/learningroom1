"use client";

import React, { useState, useMemo } from "react";
import { ExamAutopsyReport, AutopsyFinding, FailureArchetype, MicroAntidoteQuestion } from "@/types/autopsy";
import { autopsyService } from "@/lib/autopsyService";
import { MathText } from "@/components/ui/MathText";
import { MicroAntidoteModal } from "./MicroAntidoteModal";
import { 
  AlertTriangle, 
  Clock, 
  Zap, 
  CheckCircle2, 
  ShieldAlert, 
  Sparkles, 
  Filter, 
  Activity, 
  Flame, 
  ArrowRight,
  HelpCircle,
  TrendingDown,
  BrainCircuit
} from "lucide-react";

interface ExamAutopsyViewProps {
  report: ExamAutopsyReport;
  onRetakeExam?: () => void;
  onReviewFull?: () => void;
}

export function ExamAutopsyView({
  report,
  onRetakeExam,
  onReviewFull,
}: ExamAutopsyViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>("ALL");
  const [masteredFindings, setMasteredFindings] = useState<Record<string, boolean>>({});
  
  // Modal State for Micro-Antidote Drill
  const [activeDrillFinding, setActiveDrillFinding] = useState<AutopsyFinding | null>(null);
  const [drillQuestions, setDrillQuestions] = useState<MicroAntidoteQuestion[]>([]);

  // Filter findings
  const filteredFindings = useMemo(() => {
    if (selectedFilter === "ALL") return report.findings;
    return report.findings.filter((f) => f.archetype === selectedFilter);
  }, [report.findings, selectedFilter]);

  // Counts per archetype
  const archetypeCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: report.findings.length,
      TRAP_DISTRACTOR: 0,
      DOUBT_HESITATION: 0,
      TIME_ASYMMETRY: 0,
      FOUNDATIONAL_GAP: 0,
    };
    report.findings.forEach((f) => {
      counts[f.archetype] = (counts[f.archetype] || 0) + 1;
    });
    return counts;
  }, [report.findings]);

  // Open drill for a specific finding
  const handleOpenDrill = (finding: AutopsyFinding) => {
    const drill = autopsyService.generateAntidoteDrill(finding.antidoteSkillId, finding.questionId);
    setDrillQuestions(drill);
    setActiveDrillFinding(finding);
  };

  const handleDrillMastered = () => {
    if (activeDrillFinding) {
      setMasteredFindings((prev) => ({
        ...prev,
        [activeDrillFinding.questionId]: true,
      }));
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    if (m === 0) return `${s}s`;
    return `${m}m ${s > 0 ? `${s}s` : ""}`;
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* ===== 1. HERO COGNITIVE METRICS STRIP ===== */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        {/* Glow background accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800/80">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold tracking-wide uppercase mb-2">
                <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
                HSA Exam Autopsy™ Studio
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
                Báo Cáo Khám Nghiệm Tử Huyệt Hành Vi
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Hệ thống giải phẫu tư duy độc quyền nhận diện 4 rào cản ngăn bạn đạt 100+ ĐHQGHN: bẫy gài đề thi, nghẽn nhịp độ, tự hủy đáp án đúng và hổng kiến thức gốc.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">
                Phát hiện <strong className="text-rose-400 font-bold text-base">{report.findings.length}</strong> tử huyệt
              </span>
            </div>
          </div>

          {/* 3 Core Forensic KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            
            {/* KPI 1: Time Burned */}
            <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-800 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Flame className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Thời Gian Bị Thiêu Rụi</p>
                <div className="text-xl sm:text-2xl font-extrabold text-amber-300 mt-0.5">
                  {formatSeconds(report.pacingSummary.timeWastedSeconds)}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Do sa lầy vào {report.pacingSummary.timeSinkCount} câu quá thời gian chuẩn mà vẫn làm sai.
                </p>
              </div>
            </div>

            {/* KPI 2: Hesitation Penalty */}
            <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-800 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Dao Động (Đúng → Sai)</p>
                <div className="text-xl sm:text-2xl font-extrabold text-purple-300 mt-0.5">
                  {report.hesitationSummary.switchedCorrectToWrongCount} câu
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Đã chọn đúng từ đầu nhưng sau đó thiếu tự tin và tự đổi thành đáp án sai.
                </p>
              </div>
            </div>

            {/* KPI 3: Trap Victims */}
            <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-slate-800 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Sập Bẫy Gài ĐHQGHN</p>
                <div className="text-xl sm:text-2xl font-extrabold text-rose-400 mt-0.5">
                  {archetypeCounts.TRAP_DISTRACTOR} câu
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Vấp phải các phương án nhiễu quen thuộc (quên điều kiện, đảo dấu, từ phủ định).
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ===== 2. PACING HEATMAP BAR (VISUAL QUESTION STRIP) ===== */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              Bản Đồ Nhịp Độ & Tử Huyệt Từng Câu
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Nhấp vào ô câu hỏi để cuộn trực tiếp tới chẩn đoán chi tiết và bài luyện vắc-xin tương ứng.
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Bẫy đề
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" /> Đổi Đúng→Sai
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Sa lầy giờ
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" /> Kiến thức nền
            </span>
          </div>
        </div>

        {/* Heatmap Grid */}
        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-15 gap-2 pt-2">
          {report.findings.map((f) => {
            let bgClass = "bg-slate-100 text-slate-700 hover:border-slate-400";
            if (f.archetype === "TRAP_DISTRACTOR") {
              bgClass = "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 hover:border-rose-400";
            } else if (f.archetype === "DOUBT_HESITATION") {
              bgClass = "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 hover:border-purple-400";
            } else if (f.archetype === "TIME_ASYMMETRY") {
              bgClass = "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100 hover:border-amber-400";
            }

            const isMastered = Boolean(masteredFindings[f.questionId]);

            return (
              <button
                key={f.questionId}
                onClick={() => {
                  const el = document.getElementById(`finding-${f.questionId}`);
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" });
                  }
                }}
                className={`h-11 rounded-xl border text-xs font-bold flex flex-col items-center justify-center transition-all duration-150 relative ${bgClass}`}
                title={`Câu ${f.questionNumber}: ${f.title}`}
              >
                <span>Câu {f.questionNumber}</span>
                <span className="text-[10px] font-normal opacity-80">
                  {formatSeconds(f.evidence.timeSpent)}
                </span>
                {isMastered && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full text-white flex items-center justify-center text-[9px] shadow-xs">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== 3. FILTER TABS & FINDING CARDS ===== */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-bold p-1 bg-slate-100 rounded-xl w-fit">
            <button
              onClick={() => setSelectedFilter("ALL")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedFilter === "ALL"
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tất cả ({archetypeCounts.ALL})
            </button>
            <button
              onClick={() => setSelectedFilter("TRAP_DISTRACTOR")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                selectedFilter === "TRAP_DISTRACTOR"
                  ? "bg-white text-rose-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🎯 Bẫy Đề ({archetypeCounts.TRAP_DISTRACTOR})
            </button>
            <button
              onClick={() => setSelectedFilter("DOUBT_HESITATION")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                selectedFilter === "DOUBT_HESITATION"
                  ? "bg-white text-purple-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ⚡ Dao Động ({archetypeCounts.DOUBT_HESITATION})
            </button>
            <button
              onClick={() => setSelectedFilter("TIME_ASYMMETRY")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                selectedFilter === "TIME_ASYMMETRY"
                  ? "bg-white text-amber-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              ⏱️ Nghẽn Nhịp ({archetypeCounts.TIME_ASYMMETRY})
            </button>
            <button
              onClick={() => setSelectedFilter("FOUNDATIONAL_GAP")}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                selectedFilter === "FOUNDATIONAL_GAP"
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🧬 Kiến Thức Nền ({archetypeCounts.FOUNDATIONAL_GAP})
            </button>
          </div>

          <span className="text-xs text-slate-500 font-medium">
            Hiển thị <strong>{filteredFindings.length}</strong> trường hợp cần khắc phục
          </span>
        </div>

        {/* List of Finding Cards */}
        <div className="space-y-4">
          {filteredFindings.map((finding) => {
            const isMastered = Boolean(masteredFindings[finding.questionId]);

            let badgeConfig = {
              label: "Kiến thức nền",
              badgeStyle: "bg-slate-100 text-slate-700 border-slate-200",
              icon: "🧬",
            };

            if (finding.archetype === "TRAP_DISTRACTOR") {
              badgeConfig = {
                label: "Bẫy Gài ĐHQGHN",
                badgeStyle: "bg-rose-50 text-rose-700 border-rose-200",
                icon: "🎯",
              };
            } else if (finding.archetype === "DOUBT_HESITATION") {
              badgeConfig = {
                label: "Dao Động Tâm Lý",
                badgeStyle: "bg-purple-50 text-purple-700 border-purple-200",
                icon: "⚡",
              };
            } else if (finding.archetype === "TIME_ASYMMETRY") {
              badgeConfig = {
                label: "Nghẽn Nhịp Độ",
                badgeStyle: "bg-amber-50 text-amber-700 border-amber-200",
                icon: "⏱️",
              };
            }

            return (
              <div
                key={finding.questionId}
                id={`finding-${finding.questionId}`}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 sm:p-6 transition-all hover:shadow-md relative overflow-hidden"
              >
                {/* Top strip */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-white">
                      Câu #{finding.questionNumber}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${badgeConfig.badgeStyle}`}>
                      <span>{badgeConfig.icon}</span>
                      {badgeConfig.label}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold px-2 py-0.5 rounded-md bg-slate-50">
                      {finding.subject}
                    </span>
                  </div>

                  {/* Mastered Status or Evidence Pill */}
                  <div className="flex items-center gap-2">
                    {isMastered ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Đã Tiêm Miễn Nhiễm
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {finding.evidence.timeSpent}s / chuẩn {finding.evidence.benchmarkTime}s
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Context Snippet */}
                <div className="mt-4 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 text-xs sm:text-sm text-slate-800 leading-relaxed font-sans">
                  <MathText text={finding.text} />
                </div>

                {/* Forensic Diagnostic Body */}
                <div className="mt-4 space-y-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span className="text-rose-500 font-extrabold">▶</span>
                      {finding.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                      {finding.diagnosis}
                    </p>
                  </div>

                  {/* Forensic Evidence Detail Box */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span>
                        Đáp án bạn chọn:{" "}
                        <strong className="text-rose-600 font-bold uppercase">
                          {finding.evidence.selectedAnswer}
                        </strong>
                      </span>
                      <span>
                        Đáp án chính xác:{" "}
                        <strong className="text-emerald-700 font-bold uppercase">
                          {finding.evidence.correctAnswer}
                        </strong>
                      </span>
                      {finding.evidence.answerTrail && finding.evidence.answerTrail.length > 1 && (
                        <span>
                          Lịch sử đổi:{" "}
                          <code className="px-1.5 py-0.5 rounded bg-slate-200 font-mono text-[11px] text-slate-800">
                            {finding.evidence.answerTrail.join(" → ")}
                          </code>
                        </span>
                      )}
                    </div>

                    {finding.evidence.trapExplanation && (
                      <div className="text-[11px] text-amber-800/90 bg-amber-50/80 p-2 rounded-lg border border-amber-200/60 mt-1">
                        <strong className="font-bold">⚠️ Phân tích bẫy:</strong>{" "}
                        <MathText text={finding.evidence.trapExplanation} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary Action Button: Tiêm Vắc-Xin 3 Câu */}
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-[11px] text-slate-500">
                    Luyện dứt điểm trong 3 phút để không lặp lại lỗi sai tương tự trong đề thi chính thức.
                  </div>

                  <button
                    onClick={() => handleOpenDrill(finding)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs sm:text-sm hover:bg-blue-700 active:scale-[0.98] transition-all shadow-xs hover:shadow-blue-500/20"
                  >
                    <span>💉</span>
                    <span>Tiêm Vắc-Xin: Luyện 3 Câu Cùng Bẫy</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ===== 4. MICRO-ANTIDOTE DRILL MODAL ===== */}
      <MicroAntidoteModal
        isOpen={Boolean(activeDrillFinding)}
        onClose={() => setActiveDrillFinding(null)}
        questions={drillQuestions}
        skillName={activeDrillFinding?.title || "Phản xạ chống bẫy HSA"}
        onMastered={handleDrillMastered}
      />

    </div>
  );
}
