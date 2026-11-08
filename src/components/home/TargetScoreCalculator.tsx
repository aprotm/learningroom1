"use client";

import React, { useState, useId, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  HSA_UNIVERSITY_BENCHMARKS_2026,
  TOTAL_HSA_BENCHMARK_MAJORS,
} from "@/data/hsaBenchmarks2026";
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  TrendingUp,
  Minus,
  Plus,
} from "lucide-react";
import { UniversityLogoBadge } from "@/components/ui/UniversityLogoBadge";

interface Preset {
  id: string;
  name: string;
  description: string;
  quant: number;
  qual: number;
  part3: number;
}

const PRESETS: Preset[] = [
  {
    id: "balanced-105",
    name: "Cân bằng 105đ",
    description: "Phân bổ đều 3 phần thi (36 - 34 - 35)",
    quant: 36,
    qual: 34,
    part3: 35,
  },
  {
    id: "science-focus",
    name: "Thế mạnh Tự nhiên",
    description: "Dành cho khối A/B (Toán & KHTN gánh điểm)",
    quant: 42,
    qual: 29,
    part3: 39,
  },
  {
    id: "language-focus",
    name: "Thế mạnh Ngôn ngữ",
    description: "Dành cho khối D (Văn & Tiếng Anh bứt phá)",
    quant: 31,
    qual: 38,
    part3: 42,
  },
  {
    id: "social-focus",
    name: "Thế mạnh Xã hội",
    description: "Dành cho khối C (Văn & Sử - Địa chủ lực)",
    quant: 28,
    qual: 39,
    part3: 38,
  },
];

type PassTierFilter = "all" | "safe" | "competitive" | "need_effort";

export function TargetScoreCalculator() {
  const totalInputId = useId();
  const quantId = useId();
  const qualId = useId();
  const part3Id = useId();

  // Custom scores for 3 sections (0 - 50 each), allowing empty string while typing
  const [quantScore, setQuantScore] = useState<number | "">(36);
  const [qualScore, setQualScore] = useState<number | "">(34);
  const [part3Score, setPart3Score] = useState<number | "">(35);
  const [totalInputRaw, setTotalInputRaw] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>("balanced-105");
  const [isTacticalOpen, setIsTacticalOpen] = useState<boolean>(false);

  // Benchmark Explorer filters
  const [selectedUniCode, setSelectedUniCode] = useState<string>("ALL");
  const [tierFilter, setTierFilter] = useState<PassTierFilter>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [visibleMajorCount, setVisibleMajorCount] = useState<number>(30);

  const numQuant = typeof quantScore === "number" ? quantScore : 0;
  const numQual = typeof qualScore === "number" ? qualScore : 0;
  const numPart3 = typeof part3Score === "number" ? part3Score : 0;
  const totalScore = numQuant + numQual + numPart3;

  // Distribute a direct total score (0 - 150) proportionally across the 3 sections
  const applyDirectTotalScore = (targetTotal: number) => {
    const clampedTotal = Math.max(0, Math.min(150, Math.round(targetTotal) || 0));
    setActivePreset(null);

    const currentSum = numQuant + numQual + numPart3;
    if (currentSum === 0) {
      const q1 = Math.min(50, Math.round(clampedTotal / 3));
      const q2 = Math.min(50, Math.round((clampedTotal - q1) / 2));
      const q3 = Math.max(0, Math.min(50, clampedTotal - q1 - q2));
      setQuantScore(q1);
      setQualScore(q2);
      setPart3Score(q3);
      return;
    }

    let nextQuant = Math.min(50, Math.round((numQuant / currentSum) * clampedTotal));
    let nextQual = Math.min(50, Math.round((numQual / currentSum) * clampedTotal));
    let nextPart3 = Math.max(0, Math.min(50, clampedTotal - nextQuant - nextQual));

    let remainder = clampedTotal - (nextQuant + nextQual + nextPart3);
    while (remainder > 0) {
      if (nextQuant < 50) {
        nextQuant++;
        remainder--;
      } else if (nextPart3 < 50) {
        nextPart3++;
        remainder--;
      } else if (nextQual < 50) {
        nextQual++;
        remainder--;
      } else {
        break;
      }
    }
    while (remainder < 0) {
      if (nextPart3 > 0) {
        nextPart3--;
        remainder++;
      } else if (nextQual > 0) {
        nextQual--;
        remainder++;
      } else if (nextQuant > 0) {
        nextQuant--;
        remainder++;
      } else {
        break;
      }
    }

    setQuantScore(nextQuant);
    setQualScore(nextQual);
    setPart3Score(nextPart3);
  };

  const handleTotalInputChange = (rawValue: string) => {
    setTotalInputRaw(rawValue);
    if (rawValue === "") return;
    const parsed = parseInt(rawValue, 10);
    if (isNaN(parsed)) return;
    applyDirectTotalScore(parsed);
  };

  const handleTotalInputBlur = () => {
    if (totalInputRaw === "") {
      applyDirectTotalScore(0);
    }
    setTotalInputRaw(null);
  };

  const handleStepTotal = (delta: number) => {
    setTotalInputRaw(null);
    const next = Math.max(0, Math.min(150, totalScore + delta));
    applyDirectTotalScore(next);
  };

  const handleApplyPreset = (preset: Preset) => {
    setTotalInputRaw(null);
    setQuantScore(preset.quant);
    setQualScore(preset.qual);
    setPart3Score(preset.part3);
    setActivePreset(preset.id);
  };

  const handleSliderChange = (
    type: "quant" | "qual" | "part3",
    value: number
  ) => {
    setTotalInputRaw(null);
    const clamped = Math.max(0, Math.min(50, Math.round(value) || 0));
    setActivePreset(null);
    if (type === "quant") setQuantScore(clamped);
    if (type === "qual") setQualScore(clamped);
    if (type === "part3") setPart3Score(clamped);
  };

  const handleStep = (type: "quant" | "qual" | "part3", delta: number) => {
    setTotalInputRaw(null);
    setActivePreset(null);
    if (type === "quant") setQuantScore(Math.max(0, Math.min(50, numQuant + delta)));
    if (type === "qual") setQualScore(Math.max(0, Math.min(50, numQual + delta)));
    if (type === "part3") setPart3Score(Math.max(0, Math.min(50, numPart3 + delta)));
  };

  const handleInputChange = (
    type: "quant" | "qual" | "part3",
    rawValue: string
  ) => {
    setTotalInputRaw(null);
    setActivePreset(null);
    if (rawValue === "") {
      if (type === "quant") setQuantScore("");
      if (type === "qual") setQualScore("");
      if (type === "part3") setPart3Score("");
      return;
    }
    const parsed = parseInt(rawValue, 10);
    if (isNaN(parsed)) return;
    const clamped = Math.max(0, Math.min(50, parsed));
    if (type === "quant") setQuantScore(clamped);
    if (type === "qual") setQualScore(clamped);
    if (type === "part3") setPart3Score(clamped);
  };

  const handleInputBlur = (type: "quant" | "qual" | "part3") => {
    if (type === "quant" && quantScore === "") setQuantScore(0);
    if (type === "qual" && qualScore === "") setQualScore(0);
    if (type === "part3" && part3Score === "") setPart3Score(0);
  };

  const getQuantAdvice = (score: number) => {
    if (score < 25) {
      return "Cần ăn chắc 20-25 câu trắc nghiệm thông hiểu để không bị kéo tụt điểm.";
    }
    if (score < 35) {
      return "Mục tiêu 25 - 34: Cần đúng 28 câu trắc nghiệm và ăn thêm 3-4 câu điền số cơ bản.";
    }
    if (score < 40) {
      return "Mục tiêu 35 - 39: Đòi hỏi làm chắc 32 câu trắc nghiệm và giải đúng ít nhất 5-7 câu điền số.";
    }
    return "Mục tiêu 40 - 50: Thuộc top 2% thí sinh. Cần giải đúng tối thiểu 8/15 câu điền số nâng cao và không sai câu nhận biết.";
  };

  const getQualAdvice = (score: number) => {
    if (score < 25) {
      return "Cần củng cố kiến thức từ vựng, ngữ pháp và nhận diện tác phẩm văn học sử.";
    }
    if (score < 35) {
      return "Mục tiêu 25 - 34: Đạt kết quả tốt ở 25 câu đơn và xử lý chính xác 3 trong 5 bài đọc chùm.";
    }
    return "Mục tiêu 35 - 50: Áp lực 72s/câu. Cần rèn kỹ năng định vị từ khóa quét nhanh ở cả 5 bài đọc chùm ngữ cảnh.";
  };

  const getPart3Advice = (score: number) => {
    if (score < 25) {
      return "Tương đương khoảng 7-8 câu đúng cho mỗi môn trong 3 môn tự chọn.";
    }
    if (score < 35) {
      return "Mục tiêu 25 - 34: Chia đều khoảng 10-11 câu đúng/môn (hoặc 30-34 câu nếu thi Tiếng Anh).";
    }
    return "Mục tiêu 35 - 50: Cần từ 12-14 câu đúng/môn (hoặc 40+ câu Tiếng Anh). Vùng bứt phá điểm số quyết định.";
  };

  const getOverallEvaluation = (score: number) => {
    if (score < 75) {
      return {
        level: "Dưới ngưỡng sàn",
        benchmark: "Dưới điểm trung bình toàn đợt thi HSA (~76 điểm).",
        targetSchools: "Cần củng cố kiến thức nền tảng để nâng tổng điểm lên trên mốc 80.",
      };
    }
    if (score < 90) {
      return {
        level: "Mức Khá · Đạt chuẩn xét tuyển",
        benchmark: "Thuộc top 30% thí sinh tham gia kỳ thi.",
        targetSchools: "Đủ điều kiện xét tuyển vào nhiều ngành thuộc khối Xã hội, Kinh tế cơ bản, Ngôn ngữ của ĐHQGHN, ĐH Thương mại, ĐH Công nghiệp.",
      };
    }
    if (score < 110) {
      return {
        level: "Mức Giỏi · Cạnh tranh cao",
        benchmark: "Thuộc top 10% thí sinh điểm cao nhất.",
        targetSchools: "Cơ hội rộng mở vào các ngành kinh tế, công nghệ trọng điểm của ĐHQGHN (VNU), ĐH Kinh tế Quốc dân (NEU), ĐH Ngoại thương (FTU).",
      };
    }
    return {
      level: "Mức Xuất Sắc · Top 2% Toàn quốc",
      benchmark: "Thuộc nhóm thí sinh xuất sắc nhất kỳ thi.",
      targetSchools: "Đủ năng lực cạnh tranh vào các ngành đào tạo mũi nhọn: Khoa học máy tính ĐHQGHN (UET), Kiểm toán NEU, Kinh tế đối ngoại FTU.",
    };
  };

  const evalResult = getOverallEvaluation(totalScore);

  // Flatten all 432 majors or filter by selected university
  const baseMajors = useMemo(() => {
    const list: Array<{
      uniCode: string;
      uniShortName: string;
      uniFullName: string;
      majorName: string;
      combo: string;
      originalScore: string;
      hsaScore: number;
      diff: number;
      tier: "safe" | "competitive" | "need_effort";
    }> = [];

    const sourceUnis =
      selectedUniCode === "ALL"
        ? HSA_UNIVERSITY_BENCHMARKS_2026
        : HSA_UNIVERSITY_BENCHMARKS_2026.filter((u) => u.code === selectedUniCode);

    for (const uni of sourceUnis) {
      for (const m of uni.majors) {
        const diff = Math.round((totalScore - m.hsaScore) * 100) / 100;
        const tier =
          diff >= 5 ? "safe" : diff >= 0 ? "competitive" : "need_effort";
        list.push({
          uniCode: uni.code,
          uniShortName: uni.shortName,
          uniFullName: uni.fullName,
          majorName: m.majorName,
          combo: m.combo,
          originalScore: m.originalScore,
          hsaScore: m.hsaScore,
          diff,
          tier,
        });
      }
    }

    return list;
  }, [selectedUniCode, totalScore]);

  // Search filter applied before tier counts
  const searchedMajors = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return baseMajors;
    return baseMajors.filter(
      (item) =>
        item.majorName.toLowerCase().includes(q) ||
        item.uniShortName.toLowerCase().includes(q) ||
        item.uniFullName.toLowerCase().includes(q)
    );
  }, [baseMajors, searchTerm]);

  // Tier counts
  const tierCounts = useMemo(() => {
    let safe = 0;
    let competitive = 0;
    let need_effort = 0;
    for (const item of searchedMajors) {
      if (item.tier === "safe") safe++;
      else if (item.tier === "competitive") competitive++;
      else need_effort++;
    }
    return {
      all: searchedMajors.length,
      safe,
      competitive,
      need_effort,
      totalQualified: safe + competitive,
    };
  }, [searchedMajors]);

  // Final filtered majors by active tier
  const finalMajors = useMemo(() => {
    if (tierFilter === "all") return searchedMajors;
    return searchedMajors.filter((item) => item.tier === tierFilter);
  }, [searchedMajors, tierFilter]);

  const displayedMajors = finalMajors.slice(0, visibleMajorCount);
  const passRatePercent = Math.round(
    (tierCounts.totalQualified / Math.max(1, searchedMajors.length)) * 100
  );

  const selectedUniObj = useMemo(() => {
    if (selectedUniCode === "ALL") return null;
    return HSA_UNIVERSITY_BENCHMARKS_2026.find((u) => u.code === selectedUniCode) || null;
  }, [selectedUniCode]);

  return (
    <section
      id="tinh-diem-muc-tieu"
      className="scroll-mt-24 cbt-card p-5 sm:p-8 lg:p-10 space-y-7"
    >
      {/* 1. Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-mono font-bold text-[#059669] uppercase tracking-wider">
            <GraduationCap className="w-3.5 h-3.5 text-[#059669]" />
            <span>TRẠM TRA CỨU 432 NGÀNH & CHIẾN THUẬT 3 PHẦN THI (CHUẨN 2026)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em] leading-tight">
            Nhập điểm hoặc kéo thanh trượt — kiểm tra ngay cơ hội trúng tuyển <span className="text-[#059669]">14 trường Đại học</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-3xl">
            Dữ liệu trích xuất đầy đủ 100% ({TOTAL_HSA_BENCHMARK_MAJORS} ngành/chương trình đào tạo) từ NEU, FTU, 8 trường thành viên ĐHQGHN, TMU, PTIT, UTC và HAUI. Tự do gõ số điểm tổng hoặc bung ngăn chia chiến thuật 3 phần thi trên máy.
          </p>
        </div>

        {/* Toggle Tactical Breakdown Button */}
        <button
          type="button"
          onClick={() => setIsTacticalOpen((prev) => !prev)}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl font-sans text-xs font-bold border transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
            isTacticalOpen
              ? "bg-[#0B1528] text-white border-[#0B1528] shadow-xs"
              : "bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0] hover:border-[#059669] hover:text-[#059669]"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-[#059669]" />
          <span>
            {isTacticalOpen
              ? "Thu gọn chia điểm 3 phần"
              : `Chia theo 3 phần thi (Toán ${numQuant} · Văn ${numQual} · Tự chọn ${numPart3})`}
          </span>
          {isTacticalOpen ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* 2. Master Score Control Bar (Direct Input + Smooth Continuous Slider 0-150) */}
      <div className="chalkboard-surface rounded-2xl p-5 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left 5 Cols: Direct Numeric Input Box + Evaluation Badge */}
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor={totalInputId}
              className="block text-xs font-mono text-slate-300 uppercase tracking-wider font-bold"
            >
              1. Gõ số điểm hoặc kéo thanh trượt (Thang 150 điểm CBT)
            </label>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex items-center bg-slate-900/90 rounded-xl border border-emerald-500/40 p-1 shadow-inner focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/30 transition-all">
                <button
                  type="button"
                  onClick={() => handleStepTotal(-1)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/15 active:scale-90 transition-all cursor-pointer bg-slate-800/80 border border-slate-700/80"
                  aria-label="Giảm 1 điểm"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id={totalInputId}
                  type="number"
                  min={0}
                  max={150}
                  value={totalInputRaw !== null ? totalInputRaw : totalScore}
                  onChange={(e) => handleTotalInputChange(e.target.value)}
                  onBlur={handleTotalInputBlur}
                  aria-label="Nhập tổng điểm HSA mục tiêu từ 0 đến 150"
                  className="w-16 sm:w-20 px-1 py-0.5 bg-transparent text-center text-2xl sm:text-3xl font-mono font-bold text-[#34D399] focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none tabular-nums cursor-text"
                />
                <button
                  type="button"
                  onClick={() => handleStepTotal(1)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/15 active:scale-90 transition-all cursor-pointer bg-slate-800/80 border border-slate-700/80"
                  aria-label="Tăng 1 điểm"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-bold text-slate-200">
                    / 150 điểm
                  </span>
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[#059669] text-white border border-emerald-400/30">
                    {evalResult.level}
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-300">
                  Đủ điểm đỗ:{" "}
                  <strong className="text-[#34D399] font-extrabold">
                    {tierCounts.totalQualified} / {searchedMajors.length}
                  </strong>{" "}
                  ngành ({passRatePercent}%)
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {evalResult.benchmark} {evalResult.targetSchools}
            </p>
          </div>

          {/* Right 7 Cols: Continuous Slider 0-150 + Section Distribution Bar */}
          <div className="lg:col-span-7 space-y-4 bg-slate-950/45 p-4 sm:p-5 rounded-xl border border-slate-700/60">
            <div className="flex items-center justify-between gap-2 text-xs font-mono">
              <span className="text-slate-200 font-bold">
                THANH TRƯỢT TỔNG ĐIỂM MÁY CHẤM (0 – 150Đ)
              </span>
              <div className="flex items-center gap-3 text-white">
                <span>
                  Toán: <strong className="text-[#60A5FA]">{numQuant}</strong>
                </span>
                <span>
                  Văn: <strong className="text-[#FBBF24]">{numQual}</strong>
                </span>
                <span>
                  Tự chọn: <strong className="text-[#34D399]">{numPart3}</strong>
                </span>
              </div>
            </div>

            {/* Interactive Continuous Range Slider (0 - 150) */}
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={150}
                step={1}
                value={totalScore}
                onChange={(e) =>
                  applyDirectTotalScore(parseInt(e.target.value, 10))
                }
                aria-label="Thanh kéo tổng điểm HSA từ 0 đến 150"
                className="w-full h-3 bg-slate-700 rounded-lg accent-[#10B981] cursor-pointer touch-none"
              />

              {/* Segmented Visual Bar with Milestone Ticks (Clickable) */}
              <div
                className="relative cursor-pointer py-1 select-none"
                title="Nhấp vào thanh để nhảy điểm nhanh"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                  applyDirectTotalScore(Math.round(ratio * 150));
                }}
              >
                <div className="h-3 w-full bg-slate-900 border border-slate-700 rounded-full overflow-hidden flex shadow-inner">
                  <div
                    style={{ width: `${(numQuant / 150) * 100}%` }}
                    className="bg-[#2563EB] h-full transition-all duration-200"
                    title={`Toán: ${numQuant}`}
                  />
                  <div
                    style={{ width: `${(numQual / 150) * 100}%` }}
                    className="bg-[#F59E0B] h-full transition-all duration-200"
                    title={`Văn: ${numQual}`}
                  />
                  <div
                    style={{ width: `${(numPart3 / 150) * 100}%` }}
                    className="bg-[#10B981] h-full transition-all duration-200"
                    title={`Tự chọn: ${numPart3}`}
                  />
                </div>
                {/* White tick marks for milestones: 75 (50%), 90 (60%), 110 (73.3%) */}
                <div
                  className="absolute inset-y-0 left-[50%] w-0.5 bg-white/80 pointer-events-none"
                  title="Mốc 75đ (Sàn)"
                />
                <div
                  className="absolute inset-y-0 left-[60%] w-0.5 bg-white/80 pointer-events-none"
                  title="Mốc 90đ (Khá/Giỏi)"
                />
                <div
                  className="absolute inset-y-0 left-[73.3%] w-0.5 bg-white/80 pointer-events-none"
                  title="Mốc 110đ (Top đầu)"
                />
              </div>

              {/* Clickable Quick Milestone Reference Pills */}
              <div className="grid grid-cols-4 gap-1 pt-1 text-xs font-mono select-none">
                <button
                  type="button"
                  onClick={() => applyDirectTotalScore(60)}
                  className="flex items-center gap-1 text-slate-300 hover:text-white font-medium cursor-pointer text-left"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span>0đ – 60đ</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyDirectTotalScore(75)}
                  className="flex items-center justify-center gap-1 text-[#FBBF24] hover:underline font-semibold cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] shrink-0" />
                  <span>75đ Sàn</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyDirectTotalScore(90)}
                  className="flex items-center justify-center gap-1 text-[#60A5FA] hover:underline font-semibold cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] shrink-0" />
                  <span>90đ Khá</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyDirectTotalScore(115)}
                  className="flex items-center justify-end gap-1 text-[#34D399] hover:underline font-bold cursor-pointer"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shrink-0" />
                  <span>110đ+ Top</span>
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* 3. Expandable 3-Section Tactical Breakdown Drawer */}
        <AnimatePresence initial={false}>
          {isTacticalOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden pt-4 border-t border-slate-700/60 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
                  CHIẾN THUẬT PHÂN BỔ ĐIỂM 3 PHẦN THI ĐỘC LẬP TRÊN MÁY
                </span>

                {/* 4 Tactical Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        activePreset === preset.id
                          ? "bg-[#059669] text-white shadow-xs"
                          : "bg-white/10 text-slate-200 hover:bg-white/20"
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Section Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[#0F172A]">
                {/* Phần 1: Toán học */}
                <div className="p-4 sm:p-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={quantId}
                        className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider"
                      >
                        PHẦN 1: TOÁN HỌC
                      </label>
                      <span className="px-2 py-0.5 rounded bg-white text-[#475569] font-mono text-xs border border-[#E2E8F0]">
                        50 câu · 75p
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStep("quant", -1)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold flex items-center justify-center text-xs cursor-pointer"
                          title="Giảm 1 câu"
                        >
                          -
                        </button>
                        <input
                          id={quantId}
                          type="number"
                          min={0}
                          max={50}
                          value={quantScore}
                          onChange={(e) =>
                            handleInputChange("quant", e.target.value)
                          }
                          onBlur={() => handleInputBlur("quant")}
                          className="w-14 text-center py-1 text-lg font-mono font-extrabold text-[#2563EB] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#2563EB]"
                        />
                        <button
                          type="button"
                          onClick={() => handleStep("quant", 1)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold flex items-center justify-center text-xs cursor-pointer"
                          title="Tăng 1 câu"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-mono text-[#475569]">
                        / 50 câu đúng
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={1}
                      value={numQuant}
                      onChange={(e) =>
                        handleSliderChange("quant", parseInt(e.target.value, 10))
                      }
                      aria-label="Thanh trượt điểm Phần 1: Toán học"
                      className="w-full accent-[#2563EB] cursor-pointer h-1.5 bg-[#CBD5E1] rounded-lg"
                    />

                    <p className="text-xs text-[#475569] leading-relaxed pt-2 border-t border-[#E2E8F0]">
                      {getQuantAdvice(numQuant)}
                    </p>
                  </div>

                  {numQuant >= 40 && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-1.5 mt-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        Toán 40+ cần gõ đúng 8/15 câu điền số. Nếu không chuyên Toán, hãy bù điểm ở Phần 2 hoặc 3.
                      </span>
                    </div>
                  )}
                </div>

                {/* Phần 2: Ngữ văn */}
                <div className="p-4 sm:p-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={qualId}
                        className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider"
                      >
                        PHẦN 2: NGỮ VĂN
                      </label>
                      <span className="px-2 py-0.5 rounded bg-white text-[#475569] font-mono text-xs border border-[#E2E8F0]">
                        50 câu · 60p
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStep("qual", -1)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold flex items-center justify-center text-xs cursor-pointer"
                          title="Giảm 1 câu"
                        >
                          -
                        </button>
                        <input
                          id={qualId}
                          type="number"
                          min={0}
                          max={50}
                          value={qualScore}
                          onChange={(e) =>
                            handleInputChange("qual", e.target.value)
                          }
                          onBlur={() => handleInputBlur("qual")}
                          className="w-14 text-center py-1 text-lg font-mono font-extrabold text-[#D97706] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#D97706]"
                        />
                        <button
                          type="button"
                          onClick={() => handleStep("qual", 1)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold flex items-center justify-center text-xs cursor-pointer"
                          title="Tăng 1 câu"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-mono text-[#475569]">
                        / 50 câu đúng
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={1}
                      value={numQual}
                      onChange={(e) =>
                        handleSliderChange("qual", parseInt(e.target.value, 10))
                      }
                      aria-label="Thanh trượt điểm Phần 2: Ngữ văn"
                      className="w-full accent-[#D97706] cursor-pointer h-1.5 bg-[#CBD5E1] rounded-lg"
                    />

                    <p className="text-xs text-[#475569] leading-relaxed pt-2 border-t border-[#E2E8F0]">
                      {getQualAdvice(numQual)}
                    </p>
                  </div>

                  {numQual >= 38 && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-1.5 mt-2">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        Văn 38+ đòi hỏi tốc độ đọc lướt 5 bài đọc chùm trên màn hình chia đôi trong 72s/câu.
                      </span>
                    </div>
                  )}
                </div>

                {/* Phần 3: Tự chọn */}
                <div className="p-4 sm:p-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] space-y-3 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={part3Id}
                        className="text-xs font-extrabold text-[#0F172A] uppercase tracking-wider"
                      >
                        PHẦN 3: TỰ CHỌN
                      </label>
                      <span className="px-2 py-0.5 rounded bg-white text-[#475569] font-mono text-xs border border-[#E2E8F0]">
                        50 câu · 60p
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStep("part3", -1)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold flex items-center justify-center text-xs cursor-pointer"
                          title="Giảm 1 câu"
                        >
                          -
                        </button>
                        <input
                          id={part3Id}
                          type="number"
                          min={0}
                          max={50}
                          value={part3Score}
                          onChange={(e) =>
                            handleInputChange("part3", e.target.value)
                          }
                          onBlur={() => handleInputBlur("part3")}
                          className="w-14 text-center py-1 text-lg font-mono font-extrabold text-[#059669] bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#059669]"
                        />
                        <button
                          type="button"
                          onClick={() => handleStep("part3", 1)}
                          className="w-8 h-8 rounded-lg border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] font-bold flex items-center justify-center text-xs cursor-pointer"
                          title="Tăng 1 câu"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-xs font-mono text-[#475569]">
                        / 50 câu đúng
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={50}
                      step={1}
                      value={numPart3}
                      onChange={(e) =>
                        handleSliderChange("part3", parseInt(e.target.value, 10))
                      }
                      aria-label="Thanh trượt điểm Phần 3: Tự chọn"
                      className="w-full accent-[#059669] cursor-pointer h-1.5 bg-[#CBD5E1] rounded-lg"
                    />

                    <p className="text-xs text-[#475569] leading-relaxed pt-2 border-t border-[#E2E8F0]">
                      {getPart3Advice(numPart3)}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] text-xs text-[#0F172A] flex items-start gap-1.5 mt-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5" />
                    <span>
                      Phần 3 là mỏ điểm để bù cho môn bạn yếu hơn ở Phần 1 hoặc Phần 2.
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. University Filter Pills (All 14 Individual Universities + ALL button) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
            2. Chọn trường Đại học ({HSA_UNIVERSITY_BENCHMARKS_2026.length} trường độc lập · {TOTAL_HSA_BENCHMARK_MAJORS} ngành)
          </span>
          {selectedUniObj && (
            <span className="text-xs font-mono font-semibold text-[#059669]">
              Biên độ điểm chuẩn {selectedUniObj.shortName}: {selectedUniObj.minHsa} – {selectedUniObj.maxHsa} / 150đ ({selectedUniObj.totalMajors} ngành)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedUniCode("ALL");
              setVisibleMajorCount(30);
            }}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              selectedUniCode === "ALL"
                ? "bg-[#059669] text-white shadow-xs"
                : "bg-[#F8FAFC] text-[#0F172A] hover:border-[#059669] hover:text-[#059669] border border-[#E2E8F0]"
            }`}
          >
            <span>Tất cả 14 trường</span>
            <span
              className={`px-1.5 py-0.5 rounded-md font-mono text-xs ${
                selectedUniCode === "ALL"
                  ? "bg-white/20 text-white"
                  : "bg-white text-[#475569]"
              }`}
            >
              {TOTAL_HSA_BENCHMARK_MAJORS}
            </span>
          </button>

          {HSA_UNIVERSITY_BENCHMARKS_2026.map((uni) => {
            const isActive = uni.code === selectedUniCode;
            return (
              <button
                key={uni.code}
                type="button"
                onClick={() => {
                  setSelectedUniCode(uni.code);
                  setVisibleMajorCount(50);
                  const el = document.getElementById("benchmark-major-table");
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
                  }
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                  isActive
                    ? "bg-[#059669] text-white shadow-md ring-2 ring-emerald-400 font-extrabold"
                    : "bg-[#F8FAFC] text-[#0F172A] hover:border-[#059669] hover:text-[#059669] border border-[#CBD5E1]"
                }`}
              >
                <UniversityLogoBadge shortName={uni.shortName} fullName={uni.fullName} size="sm" />
                <span>{uni.shortName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded font-mono text-xs ${
                    isActive
                      ? "bg-white/25 text-white font-black"
                      : "bg-white text-[#475569]"
                  }`}
                >
                  {uni.totalMajors}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Pass-Probability Tier Tabs & Instant Major Search */}
      <div className="bg-[#F8FAFC] rounded-2xl p-4 sm:p-5 border border-[#E2E8F0] space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* 4 Tier Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setTierFilter("all");
                setVisibleMajorCount(30);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                tierFilter === "all"
                  ? "bg-[#0B1528] text-white shadow-2xs"
                  : "bg-white text-[#0F172A] border border-[#E2E8F0] hover:border-[#0B1528]"
              }`}
            >
              <span>Tất cả ngành</span>
              <span className="font-mono px-1.5 py-0.5 rounded bg-black/10 text-xs">
                {tierCounts.all}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTierFilter("safe");
                setVisibleMajorCount(30);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                tierFilter === "safe"
                  ? "bg-[#059669] text-white shadow-2xs"
                  : "bg-white text-[#059669] border border-emerald-300 hover:bg-emerald-50"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Chắc đỗ (dư ≥ 5đ)</span>
              <span
                className={`font-mono px-1.5 py-0.5 rounded text-xs ${
                  tierFilter === "safe"
                    ? "bg-white/20 text-white"
                    : "bg-emerald-50 text-[#059669]"
                }`}
              >
                {tierCounts.safe}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTierFilter("competitive");
                setVisibleMajorCount(30);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                tierFilter === "competitive"
                  ? "bg-[#2563EB] text-white shadow-2xs"
                  : "bg-white text-[#2563EB] border border-blue-300 hover:bg-blue-50"
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 shrink-0" />
              <span>Vừa đủ / Cạnh tranh (0 đến +4.9đ)</span>
              <span
                className={`font-mono px-1.5 py-0.5 rounded text-xs ${
                  tierFilter === "competitive"
                    ? "bg-white/20 text-white"
                    : "bg-blue-50 text-[#2563EB]"
                }`}
              >
                {tierCounts.competitive}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setTierFilter("need_effort");
                setVisibleMajorCount(30);
              }}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                tierFilter === "need_effort"
                  ? "bg-rose-600 text-white shadow-2xs"
                  : "bg-white text-rose-600 border border-rose-300 hover:bg-rose-50"
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Cần nỗ lực thêm (thiếu điểm)</span>
              <span
                className={`font-mono px-1.5 py-0.5 rounded text-xs ${
                  tierFilter === "need_effort"
                    ? "bg-white/20 text-white"
                    : "bg-rose-50 text-rose-600"
                }`}
              >
                {tierCounts.need_effort}
              </span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleMajorCount(30);
              }}
              placeholder="Tìm tên ngành (VD: CNTT, Kiểm toán, Sư phạm)..."
              className="w-full pl-9 pr-3 py-2.5 min-h-[42px] rounded-xl bg-white border border-[#CBD5E1] text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#059669]"
            />
          </div>
        </div>

        {/* Full Major Table */}
        <div id="benchmark-major-table" className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
          <div className="px-4 py-3 bg-[#F1F5F9] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-extrabold text-[#0F172A]">
              {selectedUniObj
                ? `${selectedUniObj.fullName} — Danh sách đầy đủ ${selectedUniObj.totalMajors} ngành`
                : `Toàn bộ 14 trường Đại học — Hiển thị ${displayedMajors.length} / ${finalMajors.length} ngành khớp bộ lọc`}
            </span>
            <span className="font-mono font-semibold text-[#475569]">
              Mức điểm đang so sánh: <strong className="text-[#059669]">{totalScore} / 150đ</strong>
            </span>
          </div>

          <div className="max-h-[460px] overflow-y-auto divide-y divide-[#F1F5F9] custom-scrollbar">
            {displayedMajors.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-xs font-bold text-[#0F172A]">
                  Không có ngành nào trong phân nhóm này khớp với bộ lọc hiện tại.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTierFilter("all");
                    setSearchTerm("");
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#059669] text-white text-xs font-bold cursor-pointer"
                >
                  Xem tất cả các ngành
                </button>
              </div>
            ) : (
              displayedMajors.map((item, idx) => {
                const absDiff =
                  Math.abs(item.diff) % 1 === 0
                    ? Math.abs(item.diff).toString()
                    : Math.abs(item.diff).toFixed(2);

                return (
                  <div
                    key={`${item.uniCode}-${item.majorName}-${idx}`}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="min-w-0 flex items-start gap-2.5">
                      <UniversityLogoBadge
                        shortName={item.uniShortName}
                        fullName={item.uniFullName}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-[#0F172A] leading-snug">
                          {item.majorName}
                        </div>
                        <div className="text-xs text-[#475569] font-mono flex flex-wrap items-center gap-2 mt-0.5">
                          <span>Trường: {item.uniFullName}</span>
                          <span>•</span>
                          <span>Tổ hợp: {item.combo}</span>
                          <span>•</span>
                          <span>Điểm gốc: {item.originalScore}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-10 sm:pl-0">
                      <div className="text-right">
                        <span className="text-sm font-mono font-extrabold text-[#0F172A] tabular-nums">
                          {item.hsaScore}{" "}
                          <span className="text-xs font-normal text-[#475569]">
                            / 150đ
                          </span>
                        </span>
                      </div>

                      {item.tier === "safe" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-[#059669] text-xs font-mono font-bold min-w-[116px] justify-center">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                          <span>Chắc đỗ (+{absDiff}đ)</span>
                        </span>
                      ) : item.tier === "competitive" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-300 text-[#2563EB] text-xs font-mono font-bold min-w-[116px] justify-center">
                          <TrendingUp className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                          <span>Vừa đủ (+{absDiff}đ)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-300 text-rose-700 text-xs font-mono font-bold min-w-[116px] justify-center">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                          <span>Thiếu {absDiff}đ</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Load More Majors Button */}
          {visibleMajorCount < finalMajors.length && (
            <div className="p-3 bg-[#F8FAFC] border-t border-[#E2E8F0] text-center flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleMajorCount((prev) => prev + 50)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1] text-xs font-bold cursor-pointer transition-all"
              >
                Xem thêm 50 ngành (còn {finalMajors.length - visibleMajorCount} ngành)
              </button>
              <button
                type="button"
                onClick={() => setVisibleMajorCount(finalMajors.length)}
                className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold cursor-pointer transition-all"
              >
                Hiển thị toàn bộ {finalMajors.length} ngành
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 6. Diagnostic CTA Bar */}
      <div className="bg-[#F1F5F9] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="font-extrabold text-[#0F172A] text-xs sm:text-sm">
            Bạn muốn kiểm tra xem năng lực hiện tại cách mục tiêu {totalScore} điểm bao xa?
          </div>
          <p className="text-xs text-[#475569] mt-0.5">
            Bài khảo sát nhanh 10 phút trên máy gồm 10 câu phủ đều 3 phần thi để đo lường khoảng cách điểm số thực tế.
          </p>
        </div>

        <Link
          href="/fast-scan"
          className="px-5 py-2.5 min-h-[44px] bg-[#059669] hover:bg-[#047857] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shrink-0 shadow-xs"
        >
          <span>Khảo sát nhanh 10 phút</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}
