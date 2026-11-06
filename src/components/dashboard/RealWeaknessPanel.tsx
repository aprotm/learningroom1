"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { 
  AlertTriangle, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  BookOpen, 
  Target, 
  FileText
} from "lucide-react";
import { ExamAttempt } from "@/types/user";
import { ExamSummary } from "@/types/exam";
import { MistakeItem } from "@/types/mistake";
import { getLocalMistakes } from "@/lib/mistakeStorage";

export interface RealWeaknessPanelProps {
  attempts: ExamAttempt[];
  availableExams?: ExamSummary[];
}

export function RealWeaknessPanel({
  attempts,
  availableExams = [],
}: RealWeaknessPanelProps) {
  const [mistakes, setMistakes] = useState<MistakeItem[]>(() => {
    if (typeof window === "undefined") return [];
    return getLocalMistakes();
  });

  useEffect(() => {
    const handleMistakesUpdate = () => {
      setMistakes(getLocalMistakes());
    };

    window.addEventListener("hsa_mistakes_updated", handleMistakesUpdate);
    return () => {
      window.removeEventListener("hsa_mistakes_updated", handleMistakesUpdate);
    };
  }, []);

  const unmasteredMistakes = useMemo(() => {
    return mistakes.filter(m => !m.isMastered);
  }, [mistakes]);

  const mistakesBySubject = useMemo(() => {
    const map = new Map<string, number>();
    unmasteredMistakes.forEach(m => {
      const subj = m.subject?.trim() || m.section?.trim() || "Chung";
      map.set(subj, (map.get(subj) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([subject, count]) => ({ subject, count }))
      .sort((a, b) => b.count - a.count);
  }, [unmasteredMistakes]);

  const weaknessDiagnosis = useMemo(() => {
    if (!attempts || attempts.length === 0) return null;

    const quant = { correct: 0, total: 0 };
    const qual = { correct: 0, total: 0 };
    const sci = { correct: 0, total: 0, title: "Khoa học / Tiếng Anh" };

    attempts.forEach(att => {
      att.sectionScores?.forEach(sec => {
        const title = sec.sectionTitle.toLowerCase();
        if (title.includes("toán") || title.includes("định lượng")) {
          quant.correct += sec.correctCount;
          quant.total += sec.totalQuestions;
        } else if (title.includes("văn") || title.includes("định tính")) {
          qual.correct += sec.correctCount;
          qual.total += sec.totalQuestions;
        } else if (
          title.includes("khoa học") || 
          title.includes("tiếng anh") || 
          title.includes("english") || 
          title.includes("khtn") || 
          title.includes("khxh") || 
          title.includes("lý") || 
          title.includes("hóa") || 
          title.includes("sinh") || 
          title.includes("sử") || 
          title.includes("địa")
        ) {
          sci.correct += sec.correctCount;
          sci.total += sec.totalQuestions;
          if (title.includes("tiếng anh") || title.includes("english")) {
            sci.title = "Ngoại ngữ (Tiếng Anh)";
          } else if (title.includes("khtn") || title.includes("lý") || title.includes("hóa") || title.includes("sinh")) {
            sci.title = "Khoa học Tự nhiên";
          } else if (title.includes("khxh") || title.includes("sử") || title.includes("địa")) {
            sci.title = "Khoa học Xã hội";
          }
        }
      });
    });

    const sections = [
      {
        id: "quant",
        title: "Tư duy Định lượng (Toán học)",
        correct: quant.correct,
        total: quant.total,
        acc: quant.total > 0 ? Math.round((quant.correct / quant.total) * 100) : null,
        incorrect: quant.total - quant.correct,
        guidance: "Rà soát chuyên đề Hình không gian Oxyz (khoảng cách & góc), cực trị hàm số và xác suất thống kê.",
        category: "quantitative" as const,
      },
      {
        id: "qual",
        title: "Tư duy Định tính (Ngữ văn)",
        correct: qual.correct,
        total: qual.total,
        acc: qual.total > 0 ? Math.round((qual.correct / qual.total) * 100) : null,
        incorrect: qual.total - qual.correct,
        guidance: "Rèn kỹ năng định vị từ khóa đoạn trích văn học, nhận diện biện pháp tu từ và lỗi diễn đạt.",
        category: "qualitative" as const,
      },
      {
        id: "sci",
        title: `Phần 3: ${sci.title}`,
        correct: sci.correct,
        total: sci.total,
        acc: sci.total > 0 ? Math.round((sci.correct / sci.total) * 100) : null,
        incorrect: sci.total - sci.correct,
        guidance: "Củng cố kiến thức thực nghiệm, đọc biểu đồ số liệu và các câu suy luận khoa học / từ vựng ngữ cảnh.",
        category: "science" as const,
      },
    ];

    const attemptedSections = sections.filter(s => s.total > 0 && s.acc !== null);
    if (attemptedSections.length === 0) return null;

    attemptedSections.sort((a, b) => {
      if ((a.acc ?? 0) !== (b.acc ?? 0)) {
        return (a.acc ?? 0) - (b.acc ?? 0);
      }
      return b.incorrect - a.incorrect;
    });

    return attemptedSections[0];
  }, [attempts]);

  const recommendedExams = useMemo(() => {
    if (!availableExams || availableExams.length === 0) return [];
    
    if (weaknessDiagnosis) {
      const matched = availableExams.filter(e => {
        if (weaknessDiagnosis.category === "quantitative") {
          return e.category === "quantitative" || e.title.toLowerCase().includes("toán");
        }
        if (weaknessDiagnosis.category === "qualitative") {
          return e.category === "qualitative" || e.title.toLowerCase().includes("văn");
        }
        if (weaknessDiagnosis.category === "science") {
          return e.category === "science" || e.category === "english" || e.title.toLowerCase().includes("khoa học") || e.title.toLowerCase().includes("anh");
        }
        return false;
      });

      if (matched.length >= 2) return matched.slice(0, 2);
      if (matched.length === 1) {
        const other = availableExams.find(e => e.id !== matched[0].id);
        return other ? [matched[0], other] : matched;
      }
    }

    return availableExams.slice(0, 2);
  }, [availableExams, weaknessDiagnosis]);

  if (attempts.length === 0 && mistakes.length === 0) {
    return (
      <section className="w-full fervid-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E7E8EA]">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#821A2C] uppercase tracking-wider">
              <Target className="w-3.5 h-3.5 text-[#821A2C]" />
              Chẩn Đoán &amp; Sổ Lỗi Sai
            </div>
            <h2 className="text-base font-bold text-[#1A1315] tracking-tight">
              Điểm Nghẽn Kiến Thức Thực Tế
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-[#FAF7F5] text-[#6B5A5E] border border-[#E7E8EA] text-xs font-bold">
            Trống
          </span>
        </div>

        <div className="py-4 px-3 text-center flex flex-col items-center">
          <div className="w-10 h-10 rounded-xl bg-[#FFF0F2] border border-[#FFDEE0] flex items-center justify-center text-[#821A2C] mb-2">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-[#1A1315] mb-1">
            Chưa phát hiện điểm yếu &amp; câu hỏi sai
          </h3>
          <p className="text-xs text-[#6B5A5E] leading-relaxed mb-3">
            Mọi câu làm sai trong đề thi thử sẽ tự động lưu vào <strong>Sổ Lỗi Sai</strong> để ôn tập lặp lại ngắt quãng.
          </p>
          <Link
            href="/mistakes"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFF0F2] hover:bg-[#FFDEE0] text-[#821A2C] border border-[#FFDEE0] text-xs font-bold transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#821A2C]" />
            <span>Mở Sổ Lỗi Sai</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full fervid-card p-5 space-y-3.5">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E7E8EA]">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#821A2C] uppercase tracking-wider">
            <Target className="w-3.5 h-3.5 text-[#821A2C]" />
            Chẩn Đoán Lỗ Hổng
          </div>
          <h2 className="text-base font-bold text-[#1A1315] tracking-tight">
            Điểm Nghẽn &amp; Sổ Lỗi Sai
          </h2>
        </div>

        <Link
          href="/mistakes"
          className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-[#FFF0F2] hover:bg-[#FFDEE0] text-[#821A2C] border border-[#FFDEE0] text-xs font-bold transition-colors cursor-pointer shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#821A2C]" />
          <span>Sổ Lỗi Sai ({unmasteredMistakes.length})</span>
        </Link>
      </div>

      {/* Block 1: Weakest Section Diagnosis */}
      <div className="p-4 rounded-2xl bg-[#FFF7F5] border border-[#FFDEE0] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#821A2C] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#821A2C]" />
            Phần Thi Tỷ Lệ Đúng Thấp Nhất
          </span>
          {weaknessDiagnosis && weaknessDiagnosis.acc !== null && (
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#821A2C] text-white">
              {weaknessDiagnosis.acc}% đúng
            </span>
          )}
        </div>

        {weaknessDiagnosis ? (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <h3 className="text-sm font-bold text-[#1A1315]">
                {weaknessDiagnosis.title}
              </h3>
              <span className="text-xs font-mono font-bold text-[#821A2C]">
                Sai {weaknessDiagnosis.incorrect}/{weaknessDiagnosis.total} câu
              </span>
            </div>
            <p className="text-xs text-[#6B5A5E] leading-relaxed">
              {weaknessDiagnosis.guidance}
            </p>
          </div>
        ) : (
          <p className="text-xs text-[#6B5A5E]">
            Chưa có dữ liệu điểm thành phần để bóc tách phần yếu nhất.
          </p>
        )}
      </div>

      {/* Block 2: Mistake Notebook & Recommended Practice */}
      <div className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E7E8EA] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1A1315] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-[#821A2C]" />
            Đề Bồi Đắp &amp; Ôn Lỗi Sai
          </span>
          <span className="font-mono text-xs font-bold text-[#821A2C]">
            {unmasteredMistakes.length} câu chờ ôn
          </span>
        </div>

        {mistakesBySubject.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {mistakesBySubject.map(({ subject, count }) => (
              <span
                key={subject}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white border border-[#E7E8EA] text-xs font-bold text-[#1A1315]"
              >
                <span>{subject}</span>
                <span className="px-1.5 rounded bg-[#FFF0F2] text-[#821A2C] text-xs font-mono">
                  {count}
                </span>
              </span>
            ))}
          </div>
        )}

        {recommendedExams.length > 0 && (
          <div className="space-y-1.5">
            {recommendedExams.map(exam => (
              <Link
                key={exam.id}
                href={`/exam/${exam.id}`}
                className="p-2.5 rounded-xl bg-white hover:bg-[#FFF0F2] border border-[#E7E8EA] hover:border-[#FFDEE0] transition-all flex items-center justify-between gap-2 text-xs group cursor-pointer"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#821A2C] shrink-0" />
                  <span className="font-bold text-[#1A1315] truncate group-hover:text-[#821A2C]">
                    {exam.title}
                  </span>
                </div>
                <span className="shrink-0 text-[#821A2C] font-bold text-xs flex items-center gap-0.5">
                  Làm đề <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
