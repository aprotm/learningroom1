"use client";

import React, { useState, useId } from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle, CheckCircle2, Sparkles } from "lucide-react";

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
    id: "balanced-85",
    name: "Cân bằng cơ bản",
    description: "Nhắm mốc 85 - 90 điểm an toàn",
    quant: 30,
    qual: 28,
    part3: 27,
  },
  {
    id: "science-focus",
    name: "Thế mạnh Tự nhiên",
    description: "Dành cho khối A/B (Toán - KHTN gánh điểm)",
    quant: 38,
    qual: 25,
    part3: 35,
  },
  {
    id: "language-focus",
    name: "Thế mạnh Ngôn ngữ",
    description: "Dành cho khối D (Văn & Tiếng Anh bứt phá)",
    quant: 27,
    qual: 36,
    part3: 40,
  },
  {
    id: "social-focus",
    name: "Thế mạnh Xã hội",
    description: "Dành cho khối C (Văn & Sử - Địa chủ lực)",
    quant: 24,
    qual: 37,
    part3: 35,
  },
];

export function TargetScoreCalculator() {
  const quantId = useId();
  const qualId = useId();
  const part3Id = useId();

  // Custom scores for 3 sections (0 - 50 each), allowing empty string while typing
  const [quantScore, setQuantScore] = useState<number | "">(32);
  const [qualScore, setQualScore] = useState<number | "">(30);
  const [part3Score, setPart3Score] = useState<number | "">(30);
  const [activePreset, setActivePreset] = useState<string | null>("balanced-85");

  const numQuant = typeof quantScore === "number" ? quantScore : 0;
  const numQual = typeof qualScore === "number" ? qualScore : 0;
  const numPart3 = typeof part3Score === "number" ? part3Score : 0;
  const totalScore = numQuant + numQual + numPart3;

  const handleApplyPreset = (preset: Preset) => {
    setQuantScore(preset.quant);
    setQualScore(preset.qual);
    setPart3Score(preset.part3);
    setActivePreset(preset.id);
  };

  const handleSliderChange = (
    type: "quant" | "qual" | "part3",
    value: number
  ) => {
    const clamped = Math.max(0, Math.min(50, Math.round(value) || 0));
    setActivePreset(null);
    if (type === "quant") setQuantScore(clamped);
    if (type === "qual") setQualScore(clamped);
    if (type === "part3") setPart3Score(clamped);
  };

  const handleInputChange = (
    type: "quant" | "qual" | "part3",
    rawValue: string
  ) => {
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

  // Tactical Insight based on specific section targets
  const getQuantAdvice = (score: number) => {
    if (score < 25) {
      return "Mức dưới 25: Cần ăn chắc 20-25 câu trắc nghiệm thông hiểu để không bị kéo tụt điểm.";
    }
    if (score < 35) {
      return "Mức khả thi (25 - 34): Cần đúng 28 câu trắc nghiệm và ăn thêm 3-4 câu điền số cơ bản.";
    }
    if (score < 40) {
      return "Mức khá giỏi (35 - 39): Đòi hỏi làm chắc 32 câu trắc nghiệm và giải đúng ít nhất 5-7 câu điền số.";
    }
    return "Mức cực khó (40 - 50): Thuộc top 2% thí sinh. Cần giải đúng tối thiểu 8/15 câu điền số nâng cao và tuyệt đối không sai câu cơ bản.";
  };

  const getQualAdvice = (score: number) => {
    if (score < 25) {
      return "Mức dưới 25: Cần rà soát lại kiến thức từ vựng, ngữ pháp và lỗi diễn đạt.";
    }
    if (score < 35) {
      return "Mức khả thi (25 - 34): Đạt kết quả tốt ở 25 câu đơn và xử lý chính xác 3 trong 5 bài đọc chùm.";
    }
    return "Mức gắt gao (35 - 50): Áp lực thời gian cực lớn (72 giây/câu). Cần kỹ năng quét lướt từ khóa nhanh ở cả 5 bài đọc dài.";
  };

  const getPart3Advice = (score: number) => {
    if (score < 25) {
      return "Mức dưới 25: Tương đương đúng khoảng 7-8 câu cho mỗi môn trong 3 môn tự chọn.";
    }
    if (score < 35) {
      return "Mức khả thi (25 - 34): Chia đều khoảng 10-11 câu đúng/môn (hoặc 30-34 câu nếu thi Tiếng Anh).";
    }
    return "Mức bứt phá (35 - 50): Cần từ 12-14 câu đúng/môn (hoặc 40+ câu Tiếng Anh). Đây là vùng điểm tạo lợi thế cạnh tranh lớn.";
  };

  // Overall Target Evaluation
  const getOverallEvaluation = (score: number) => {
    if (score < 75) {
      return {
        level: "Dưới ngưỡng an toàn",
        color: "text-amber-700 bg-amber-50 border-amber-300",
        benchmark: "Dưới điểm trung bình toàn đợt thi HSA (~76 điểm).",
        targetSchools: "Cần tập trung củng cố kiến thức nền tảng THPT để nâng tổng điểm lên trên 80.",
      };
    }
    if (score < 90) {
      return {
        level: "Mức Khá · Đạt chuẩn xét tuyển",
        color: "text-blue-700 bg-blue-50 border-blue-300",
        benchmark: "Thuộc top 30% thí sinh tham gia kỳ thi.",
        targetSchools: "Đủ điều kiện xét tuyển vào nhiều ngành thuộc khối Xã hội, Kinh tế cơ bản, Ngôn ngữ của ĐHQGHN, ĐH Thương mại, ĐH Mở.",
      };
    }
    if (score < 110) {
      return {
        level: "Mức Giỏi · Cạnh tranh cao",
        color: "text-indigo-700 bg-indigo-50 border-indigo-300",
        benchmark: "Thuộc top 10% thí sinh có điểm cao nhất.",
        targetSchools: "Cơ hội rộng mở vào các ngành kinh tế, công nghệ trọng điểm của ĐHQGHN (VNU), ĐH Kinh tế Quốc dân (NEU), ĐH Ngoại thương (FTU).",
      };
    }
    return {
      level: "Mức Xuất Sắc · Top 2% Toàn quốc",
      color: "text-emerald-700 bg-emerald-50 border-emerald-300",
      benchmark: "Thuộc nhóm thí sinh xuất sắc nhất toàn đợt thi.",
      targetSchools: "Đủ năng lực cạnh tranh vào các ngành đào tạo mũi nhọn như Khoa học máy tính ĐHQGHN (UET), Y Dược, Kinh tế đối ngoại.",
    };
  };

  const evalResult = getOverallEvaluation(totalScore);

  return (
    <section id="tinh-diem-muc-tieu" className="scroll-mt-20 bg-white rounded-2xl border-2 border-slate-900 p-6 sm:p-8 space-y-6 shadow-brutal-lg">
      
      {/* 1. Header with Clean Sans-Serif Typography (No Vietnamese font glyph issues) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b-2 border-slate-900 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-100 border border-blue-300 text-blue-800 font-mono font-bold text-[11px] mb-2 uppercase">
            <span>●</span>
            <span>HOẠCH ĐỊNH CHIẾN THUẬT HSA</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-sans font-black text-slate-950 tracking-tight">
            Tự Cân Đối Điểm Mục Tiêu 3 Phần Thi
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-sans leading-relaxed">
            Mỗi thí sinh có thế mạnh riêng. Tự điền hoặc kéo thanh trượt theo đúng năng lực của bạn để xem tổng điểm và đánh giá tính khả thi.
          </p>
        </div>

        {/* Quick Tactical Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono font-bold text-slate-500 uppercase shrink-0">
            Thế mạnh:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleApplyPreset(preset)}
              className={`px-3 py-1.5 rounded-lg border-2 text-xs font-mono font-bold transition-all cursor-pointer ${
                activePreset === preset.id
                  ? "bg-slate-900 text-white border-slate-900 shadow-brutal-sm"
                  : "bg-white text-slate-700 border-slate-300 hover:border-slate-900"
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Realtime Total Score HUD Strip */}
      <div className="bg-slate-950 text-white p-5 rounded-2xl border-2 border-slate-900 shadow-brutal flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1">
          <div className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            Tổng Điểm Mục Tiêu Dự Phóng (Thang 150)
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-mono font-black text-amber-400">
              {totalScore}
            </span>
            <span className="text-base sm:text-lg font-mono text-slate-400">
              / 150 điểm
            </span>
            <span className={`ml-2 text-xs font-mono font-bold px-2.5 py-1 rounded-md border ${evalResult.color}`}>
              {evalResult.level}
            </span>
          </div>
          <p className="text-xs text-slate-300 font-sans leading-relaxed max-w-xl">
            {evalResult.benchmark} {evalResult.targetSchools}
          </p>
        </div>

        {/* Mini Breakdown Bar */}
        <div className="w-full md:w-72 space-y-2 shrink-0">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-blue-400 font-bold">Toán: {numQuant}</span>
            <span className="text-amber-400 font-bold">Văn: {numQual}</span>
            <span className="text-emerald-400 font-bold">T.Chọn: {numPart3}</span>
          </div>
          <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex border border-slate-700">
            <div 
              style={{ width: `${(numQuant / 150) * 100}%` }} 
              className="bg-blue-500 h-full transition-all duration-300"
              title={`Toán: ${numQuant}`}
            />
            <div 
              style={{ width: `${(numQual / 150) * 100}%` }} 
              className="bg-amber-500 h-full transition-all duration-300"
              title={`Văn: ${numQual}`}
            />
            <div 
              style={{ width: `${(numPart3 / 150) * 100}%` }} 
              className="bg-emerald-500 h-full transition-all duration-300"
              title={`Tự chọn: ${numPart3}`}
            />
          </div>
          <div className="relative h-4 text-[10px] font-mono text-slate-400 select-none">
            <span className="absolute left-0">0</span>
            <span className="absolute left-[50%] -translate-x-1/2">Mốc 75</span>
            <span className="absolute left-[60%] -translate-x-1/2">Mốc 90</span>
            <span className="absolute left-[73.3%] -translate-x-1/2">Mốc 110</span>
            <span className="absolute right-0">150</span>
          </div>
        </div>
      </div>

      {/* 3. Three Interactive Cards (Student Inputs & Sliders) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Phần 1: Toán học & Xử lí số liệu */}
        <div className="p-5 rounded-2xl border-2 border-slate-900 bg-white space-y-4 shadow-brutal flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor={quantId} className="text-xs font-mono font-bold text-slate-700 uppercase">
                Phần 1: Toán học
              </label>
              <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono font-black text-xs border border-blue-300">
                50 câu · 75p
              </span>
            </div>

            {/* Editable Number Input */}
            <div className="flex items-center gap-3">
              <input
                id={quantId}
                type="number"
                min={0}
                max={50}
                value={quantScore}
                onChange={(e) => handleInputChange("quant", e.target.value)}
                onBlur={() => handleInputBlur("quant")}
                className="w-20 px-3 py-2 text-2xl font-mono font-black text-blue-700 bg-slate-50 border-2 border-slate-900 rounded-xl focus:bg-white focus:outline-none shadow-brutal-sm"
              />
              <span className="text-sm font-mono font-bold text-slate-700">/ 50 câu</span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={0}
              max={50}
              step={1}
              value={numQuant}
              onChange={(e) => handleSliderChange("quant", parseInt(e.target.value, 10))}
              aria-label="Thanh trượt điểm Phần 1: Toán học"
              className="w-full accent-blue-600 cursor-pointer"
            />

            {/* Practical Advice */}
            <p className="text-xs text-slate-700 font-sans leading-relaxed pt-1 border-t border-slate-200">
              {getQuantAdvice(numQuant)}
            </p>
          </div>

          {numQuant >= 40 && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-[11px] font-sans text-amber-900 leading-tight flex items-start gap-1.5 mt-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>Toán 40+ đòi hỏi giải quyết rất nhanh 15 câu điền số. Nếu không thuộc khối chuyên Toán, cân nhắc bù điểm ở Phần 2 hoặc 3.</span>
            </div>
          )}
        </div>

        {/* Phần 2: Ngôn ngữ & Văn học */}
        <div className="p-5 rounded-2xl border-2 border-slate-900 bg-white space-y-4 shadow-brutal flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor={qualId} className="text-xs font-mono font-bold text-slate-700 uppercase">
                Phần 2: Ngữ văn
              </label>
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-mono font-black text-xs border border-amber-300">
                50 câu · 60p
              </span>
            </div>

            {/* Editable Number Input */}
            <div className="flex items-center gap-3">
              <input
                id={qualId}
                type="number"
                min={0}
                max={50}
                value={qualScore}
                onChange={(e) => handleInputChange("qual", e.target.value)}
                onBlur={() => handleInputBlur("qual")}
                className="w-20 px-3 py-2 text-2xl font-mono font-black text-amber-700 bg-slate-50 border-2 border-slate-900 rounded-xl focus:bg-white focus:outline-none shadow-brutal-sm"
              />
              <span className="text-sm font-mono font-bold text-slate-700">/ 50 câu</span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={0}
              max={50}
              step={1}
              value={numQual}
              onChange={(e) => handleSliderChange("qual", parseInt(e.target.value, 10))}
              aria-label="Thanh trượt điểm Phần 2: Ngữ văn"
              className="w-full accent-amber-600 cursor-pointer"
            />

            {/* Practical Advice */}
            <p className="text-xs text-slate-700 font-sans leading-relaxed pt-1 border-t border-slate-200">
              {getQualAdvice(numQual)}
            </p>
          </div>

          {numQual >= 38 && (
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 text-[11px] font-sans text-amber-900 leading-tight flex items-start gap-1.5 mt-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>Văn 38+ là mức hiếm gặp do thời lượng đọc 5 bài chùm rất gấp. Cần rèn thói quen bấm giờ 72s/câu khi luyện đề.</span>
            </div>
          )}
        </div>

        {/* Phần 3: Khoa học HOẶC Tiếng Anh */}
        <div className="p-5 rounded-2xl border-2 border-slate-900 bg-white space-y-4 shadow-brutal flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor={part3Id} className="text-xs font-mono font-bold text-slate-700 uppercase">
                Phần 3: Tự chọn
              </label>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono font-black text-xs border border-emerald-300">
                50 câu · 60p
              </span>
            </div>

            {/* Editable Number Input */}
            <div className="flex items-center gap-3">
              <input
                id={part3Id}
                type="number"
                min={0}
                max={50}
                value={part3Score}
                onChange={(e) => handleInputChange("part3", e.target.value)}
                onBlur={() => handleInputBlur("part3")}
                className="w-20 px-3 py-2 text-2xl font-mono font-black text-emerald-700 bg-slate-50 border-2 border-slate-900 rounded-xl focus:bg-white focus:outline-none shadow-brutal-sm"
              />
              <span className="text-sm font-mono font-bold text-slate-700">/ 50 câu</span>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={0}
              max={50}
              step={1}
              value={numPart3}
              onChange={(e) => handleSliderChange("part3", parseInt(e.target.value, 10))}
              aria-label="Thanh trượt điểm Phần 3: Tự chọn"
              className="w-full accent-emerald-600 cursor-pointer"
            />

            {/* Practical Advice */}
            <p className="text-xs text-slate-700 font-sans leading-relaxed pt-1 border-t border-slate-200">
              {getPart3Advice(numPart3)}
            </p>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-sans text-slate-600 leading-tight flex items-start gap-1.5 mt-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>Phần 3 là mỏ điểm để bù cho môn bạn yếu hơn ở Phần 1 hoặc Phần 2.</span>
          </div>
        </div>

      </div>

      {/* 4. Action Banner to Verify Target against Real Level */}
      <div className="bg-blue-50 border-2 border-slate-900 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="font-sans font-bold text-slate-950 text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-700" />
            <span>Muốn biết năng lực hiện tại của bạn đang ở mốc nào?</span>
          </div>
          <p className="text-xs text-slate-600 font-sans">
            Làm bài khảo sát 10 phút gồm 10 câu quét đủ 3 phần thi để đo khoảng cách tới mục tiêu {totalScore} điểm.
          </p>
        </div>

        <Link
          href="/fast-scan"
          className="btn-brutal px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs border-2 border-slate-900 shadow-brutal flex items-center justify-center gap-2 shrink-0"
        >
          <span>Khảo sát nhanh 10 phút</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

    </section>
  );
}
