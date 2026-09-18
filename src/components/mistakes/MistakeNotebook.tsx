"use client";

import React, { useState, useEffect, useMemo } from "react";
import { MistakeItem } from "@/types/mistake";
import { 
  getLocalMistakes, 
  toggleMistakeMastered, 
  deleteMistakeItem,
  clearAllMasteredMistakes 
} from "@/lib/mistakeStorage";
import { preprocessLatex } from "@/lib/latexHelper";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { 
  BookMarked, 
  CheckCircle2, 
  AlertCircle, 
  RotateCcw, 
  Trash2, 
  Eye, 
  EyeOff, 
  Sparkles, 
  Zap, 
  Flame, 
  ArrowRight,
  Filter,
  Check,
  X,
  Layers,
  HelpCircle,
  ZoomIn
} from "lucide-react";
import Link from "next/link";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export function MistakeNotebook() {
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [activeTab, setActiveTab] = useState<string>("all");
  const [expandedExplanations, setExpandedExplanations] = useState<Record<string, boolean>>({});
  
  // Practice Mode state
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceAnswers, setPracticeAnswers] = useState<Record<string, string>>({});
  const [practiceSubmitted, setPracticeSubmitted] = useState(false);

  // Lightbox state
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [lightboxAlt, setLightboxAlt] = useState<string>("");

  const loadMistakes = () => {
    setMistakes(getLocalMistakes());
  };

  useEffect(() => {
    loadMistakes();
    const handleUpdate = () => loadMistakes();
    window.addEventListener("hsa_mistakes_updated", handleUpdate);
    return () => window.removeEventListener("hsa_mistakes_updated", handleUpdate);
  }, []);

  // Filtered mistakes
  const filteredMistakes = useMemo(() => {
    return mistakes.filter(item => {
      if (activeTab === "all") return true;
      if (activeTab === "unmastered") return !item.isMastered;
      if (activeTab === "mastered") return item.isMastered;
      return item.subject === activeTab || item.section === activeTab;
    });
  }, [mistakes, activeTab]);

  // Subjects available in mistakes
  const availableSubjects = useMemo(() => {
    const set = new Set<string>();
    mistakes.forEach(m => {
      if (m.subject) set.add(m.subject);
    });
    return Array.from(set);
  }, [mistakes]);

  // Stats
  const totalCount = mistakes.length;
  const masteredCount = mistakes.filter(m => m.isMastered).length;
  const unmasteredCount = totalCount - masteredCount;

  const toggleExplanation = (id: string) => {
    setExpandedExplanations(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Start Practice with up to 10 unmastered mistakes
  const practiceQuestions = useMemo(() => {
    const list = mistakes.filter(m => !m.isMastered);
    return list.slice(0, 10);
  }, [mistakes]);

  const handleStartPractice = () => {
    if (practiceQuestions.length === 0) return;
    setPracticeIndex(0);
    setPracticeAnswers({});
    setPracticeSubmitted(false);
    setPracticeMode(true);
  };

  const handlePracticeSubmit = () => {
    setPracticeSubmitted(true);
  };

  if (practiceMode && practiceQuestions.length > 0) {
    const currentQ = practiceQuestions[practiceIndex];
    const isLast = practiceIndex === practiceQuestions.length - 1;
    const answeredCount = Object.keys(practiceAnswers).length;

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-200">
        {/* Practice Mode Header */}
        <div className="bg-gradient-to-r from-rose-900 via-purple-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-rose-500/30 border border-rose-400/40 text-xs font-black uppercase tracking-wider text-rose-200">
              ⚡ Chế độ Luyện Lại Câu Sai (Spaced Repetition)
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-2">
              Câu hỏi {practiceIndex + 1} / {practiceQuestions.length}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPracticeMode(false)}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Thoát luyện tập
            </button>

            {!practiceSubmitted && (
              <button
                type="button"
                onClick={handlePracticeSubmit}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer"
              >
                Chấm điểm ({answeredCount}/{practiceQuestions.length})
              </button>
            )}
          </div>
        </div>

        {/* Current Practice Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-black">
              {currentQ.subject || "Toán học"}
            </span>
            <span className="text-xs text-slate-400 font-semibold">
              Nguồn: {currentQ.examTitle}
            </span>
          </div>

          {/* Question Text */}
          <div className="prose prose-slate max-w-none text-slate-900 text-base sm:text-lg font-medium leading-relaxed">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
            >
              {preprocessLatex(currentQ.text)}
            </ReactMarkdown>
          </div>

          {/* Question Image if any */}
          {currentQ.imageUrl && (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 inline-block max-w-md group cursor-zoom-in">
              <button
                type="button"
                onClick={() => {
                  setLightboxSrc(currentQ.imageUrl || "");
                  setLightboxAlt("Hình ảnh câu hỏi");
                }}
                className="w-full text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={currentQ.imageUrl} alt="Hình minh họa" className="max-h-56 rounded-xl object-contain" />
              </button>
            </div>
          )}

          {/* Options */}
          {currentQ.options && currentQ.options.length > 0 && (
            <div className="space-y-3 pt-2">
              {currentQ.options.map((opt, oIdx) => {
                const letter = String.fromCharCode(65 + oIdx);
                const isSelected = practiceAnswers[currentQ.questionId] === opt.id;
                const isCorrect = currentQ.correctAnswerId === opt.id;

                let optClass = "border-slate-200 bg-white hover:border-blue-400 text-slate-800";
                if (practiceSubmitted) {
                  if (isCorrect) {
                    optClass = "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
                  } else if (isSelected) {
                    optClass = "border-rose-500 bg-rose-50 text-rose-900 font-bold";
                  } else {
                    optClass = "border-slate-200 bg-slate-50/50 text-slate-400 opacity-60";
                  }
                } else if (isSelected) {
                  optClass = "border-blue-600 bg-blue-50/70 text-blue-950 font-bold shadow-xs";
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={practiceSubmitted}
                    onClick={() => {
                      setPracticeAnswers(prev => ({ ...prev, [currentQ.questionId]: opt.id }));
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${optClass}`}
                  >
                    <span className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center text-xs font-black shrink-0">
                      {letter}
                    </span>
                    <div className="flex-1 pt-0.5 text-sm sm:text-base">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(opt.text)}
                      </ReactMarkdown>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Explanation if submitted */}
          {practiceSubmitted && (
            <div className="p-5 bg-purple-50/60 border border-purple-200 rounded-2xl space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between text-purple-900 font-black text-sm">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-600" /> Lời giải chi tiết:
                </span>
                <button
                  type="button"
                  onClick={() => toggleMistakeMastered(currentQ.questionId)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-colors flex items-center gap-1 cursor-pointer ${
                    currentQ.isMastered
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-purple-200 hover:bg-purple-300 text-purple-900"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" /> {currentQ.isMastered ? "Đã thành thạo" : "Đánh dấu đã hiểu"}
                </button>
              </div>
              <div className="prose prose-purple max-w-none text-slate-800 text-sm sm:text-base leading-relaxed">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkMath]}
                  rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                >
                  {preprocessLatex(currentQ.explanation || "*Chưa có lời giải chi tiết cho câu này.*")}
                </ReactMarkdown>
              </div>
              {currentQ.keyImageUrl && (
                <div className="p-2 bg-white rounded-xl border border-purple-100 inline-block max-w-md group cursor-zoom-in">
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxSrc(currentQ.keyImageUrl || "");
                      setLightboxAlt("Ảnh lời giải");
                    }}
                    className="w-full text-left"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={currentQ.keyImageUrl} alt="Ảnh lời giải key" className="max-h-56 rounded-lg object-contain" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Navigation Prev / Next */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={practiceIndex === 0}
              onClick={() => setPracticeIndex(prev => prev - 1)}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs sm:text-sm hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              &larr; Câu trước
            </button>

            <button
              type="button"
              disabled={isLast}
              onClick={() => setPracticeIndex(prev => prev + 1)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm disabled:opacity-40 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Câu tiếp theo &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* ===== HERO BANNER: SỔ LỖI SAI ===== */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-indigo-950 text-white p-6 sm:p-10 rounded-3xl shadow-xl border border-rose-900/30 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-3 relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-black uppercase tracking-wider">
            <BookMarked className="w-3.5 h-3.5 text-rose-400" /> Sổ Lỗi Sai Thông Minh (Mistake Notebook)
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Khắc Phục Lỗ Hổng — Không Vấp Ngã 2 Lần!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Hệ thống tự động lưu giữ toàn bộ các câu hỏi bạn đã trả lời sai trong tất cả các bài thi thử. Hãy ôn tập lại thường xuyên để biến điểm yếu thành điểm tựa bứt phá 100+ HSA!
          </p>
        </div>

        {/* Quick Action Box */}
        <div className="p-5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/15 text-center space-y-3 shrink-0 relative z-10">
          <div className="text-3xl sm:text-4xl font-black text-rose-400">
            {unmasteredCount}
          </div>
          <div className="text-xs text-slate-300 font-semibold">
            câu sai chưa khắc phục
          </div>
          <button
            type="button"
            disabled={unmasteredCount === 0}
            onClick={handleStartPractice}
            className="w-full py-2.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-98 text-white text-xs sm:text-sm font-black shadow-lg shadow-rose-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-40 cursor-pointer"
          >
            <Zap className="w-4 h-4" /> Luyện lại 10 câu sai
          </button>
        </div>

      </div>

      {/* ===== BENTO MASTERY PROGRESS BAR & STATS ===== */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" /> Tiến độ làm chủ kiến thức (Mastery Rate)
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
              {totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0}% Lỗi sai đã được giải quyết
            </div>
          </div>
          <div className="text-xs text-slate-500 font-medium bg-slate-50 border border-slate-100 px-3 py-2 rounded-xl">
            💡 Phương pháp lặp lại ngắt quãng (Spaced Repetition) giúp tăng 80% độ nhớ dài hạn
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden p-0.5">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" /> Tổng số câu đã sai
            </div>
            <div className="text-2xl font-black text-slate-900">{totalCount} câu</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Đã khắc phục triệt để
            </div>
            <div className="text-2xl font-black text-emerald-700">{masteredCount} câu</div>
          </div>

          <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-100 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-rose-600" /> Cần ôn lại ngay
            </div>
            <div className="text-2xl font-black text-rose-700">{unmasteredCount} câu</div>
          </div>
        </div>
      </div>

      {/* ===== FILTER TABS ===== */}
      <div className="flex items-center justify-between gap-4 flex-wrap pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            Tất cả ({totalCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("unmastered")}
            className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "unmastered"
                ? "bg-rose-600 text-white shadow-xs"
                : "bg-white text-rose-700 hover:bg-rose-50 border border-rose-200"
            }`}
          >
            Cần ôn gấp ({unmasteredCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("mastered")}
            className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === "mastered"
                ? "bg-emerald-600 text-white shadow-xs"
                : "bg-white text-emerald-700 hover:bg-emerald-50 border border-emerald-200"
            }`}
          >
            Đã hiểu ({masteredCount})
          </button>

          {availableSubjects.map(sub => (
            <button
              key={sub}
              type="button"
              onClick={() => setActiveTab(sub)}
              className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === sub
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {masteredCount > 0 && (
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Bạn có chắc chắn muốn dọn sạch các câu hỏi đã đánh dấu hiểu bài?")) {
                clearAllMasteredMistakes();
              }
            }}
            className="text-xs text-slate-500 hover:text-rose-600 font-bold flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Dọn câu đã hiểu
          </button>
        )}
      </div>

      {/* ===== MISTAKES LIST ===== */}
      {filteredMistakes.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-black text-slate-900">
            {totalCount === 0 ? "Chưa có câu sai nào trong sổ!" : "Không có câu hỏi phù hợp với bộ lọc."}
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            {totalCount === 0
              ? "Khi bạn làm bài thi trên nền tảng, hệ thống sẽ tự động lưu các câu làm sai vào đây để bạn tiện ôn tập lại."
              : "Thử chọn mục khác hoặc tiếp tục làm bài thi mới để củng cố kiến thức."}
          </p>
          <Link
            href="/exams"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs sm:text-sm shadow-xs transition-colors"
          >
            Vào kho đề luyện tập ngay &rarr;
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredMistakes.map((item, idx) => {
            const isExpanded = Boolean(expandedExplanations[item.questionId]);

            return (
              <div
                key={item.questionId}
                className={`p-6 sm:p-7 rounded-3xl border transition-all bg-white shadow-2xs space-y-4 ${
                  item.isMastered
                    ? "border-emerald-200 bg-emerald-50/20"
                    : "border-slate-200/90 hover:border-slate-300"
                }`}
              >
                {/* Card Header */}
                <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-slate-900 text-white text-xs font-black flex items-center justify-center">
                      #{idx + 1}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                      {item.subject || "Toán học"}
                    </span>
                    {item.failedCount > 1 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-black">
                        Sai {item.failedCount} lần
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                      {item.examTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteMistakeItem(item.questionId)}
                      className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                      title="Xóa khỏi sổ lỗi sai"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Question Text */}
                <div className="prose prose-slate max-w-none text-slate-900 text-base font-medium leading-relaxed">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(item.text)}
                  </ReactMarkdown>
                </div>

                {/* Question Image */}
                {item.imageUrl && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 inline-block max-w-md group cursor-zoom-in">
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxSrc(item.imageUrl || "");
                        setLightboxAlt("Hình ảnh đề bài");
                      }}
                      className="w-full text-left"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.imageUrl} alt="Hình ảnh đề bài" className="max-h-56 rounded-xl object-contain" />
                    </button>
                  </div>
                )}

                {/* Options Comparison */}
                {item.options && item.options.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {item.options.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      const isUserChoice = item.userAnswerId === opt.id;
                      const isCorrect = item.correctAnswerId === opt.id;

                      let optBoxStyle = "border-slate-200 bg-white text-slate-700";
                      let badge = null;

                      if (isCorrect) {
                        optBoxStyle = "border-emerald-500 bg-emerald-50/70 text-emerald-950 font-bold";
                        badge = (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black flex items-center gap-1">
                            <Check className="w-3 h-3" /> Đáp án đúng
                          </span>
                        );
                      } else if (isUserChoice) {
                        optBoxStyle = "border-rose-400 bg-rose-50/70 text-rose-950 line-through opacity-80";
                        badge = (
                          <span className="px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-black flex items-center gap-1">
                            <X className="w-3 h-3" /> Lựa chọn của bạn
                          </span>
                        );
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`p-3 rounded-2xl border-2 transition-all flex items-start justify-between gap-2 text-xs sm:text-sm ${optBoxStyle}`}
                        >
                          <div className="flex items-start gap-2">
                            <span className="w-5 h-5 rounded-md bg-slate-100 flex items-center justify-center font-bold text-[11px] shrink-0">
                              {letter}
                            </span>
                            <div className="pt-0.5">
                              <ReactMarkdown
                                remarkPlugins={[remarkGfm, remarkMath]}
                                rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                              >
                                {preprocessLatex(opt.text)}
                              </ReactMarkdown>
                            </div>
                          </div>
                          {badge}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Explanation Expandable Block */}
                {isExpanded && (
                  <div className="p-5 bg-purple-50/60 border border-purple-200 rounded-2xl space-y-3 animate-in fade-in">
                    <div className="flex items-center gap-1.5 text-purple-900 font-bold text-xs uppercase tracking-wide">
                      <Sparkles className="w-4 h-4 text-purple-600" /> Lời giải chi tiết:
                    </div>
                    <div className="prose prose-purple max-w-none text-slate-800 text-sm sm:text-base leading-relaxed">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(item.explanation || "*Chưa có lời giải chi tiết cho câu hỏi này.*")}
                      </ReactMarkdown>
                    </div>
                    {item.keyImageUrl && (
                      <div className="p-2 bg-white rounded-xl border border-purple-100 inline-block max-w-md group cursor-zoom-in">
                        <button
                          type="button"
                          onClick={() => {
                            setLightboxSrc(item.keyImageUrl || "");
                            setLightboxAlt("Ảnh lời giải key");
                          }}
                          className="w-full text-left"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={item.keyImageUrl} alt="Ảnh lời giải key" className="max-h-56 rounded-lg object-contain" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Card Action Bar */}
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleExplanation(item.questionId)}
                    className="text-xs sm:text-sm font-bold text-purple-700 hover:text-purple-800 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        <EyeOff className="w-4 h-4" /> Ẩn lời giải
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" /> Xem lời giải chi tiết
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMistakeMastered(item.questionId)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                      item.isMastered
                        ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300"
                        : "bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 border border-slate-200"
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {item.isMastered ? "✓ Đã hiểu bài" : "Đánh dấu đã hiểu"}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <ImageLightbox
          src={lightboxSrc}
          alt={lightboxAlt}
          isOpen={Boolean(lightboxSrc)}
          onClose={() => setLightboxSrc(null)}
        />
      )}

    </div>
  );
}
