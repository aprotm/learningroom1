"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { MathText } from "@/components/ui/MathText";
import { ArrowRight, CheckCircle2, XCircle, RotateCcw, Sparkles, BookOpen, HelpCircle, Info } from "lucide-react";
import { STREAK_STORAGE_KEY, StudentStreakData } from "./StudentActivityStreakCard";

export interface HeroQuestionItem {
  id: string;
  badge: string;
  indexInfo: string;
  type: "fill-in" | "mcq";
  stem: string;
  hasImage: boolean;
  imageSrc: string;
  imageCaption?: string;
  correctAnswer: string;
  methodHint: string;
  options?: {
    id: string;
    label: string;
    text: string;
  }[];
  reason: string;
  steps: string[];
  trapWarning: string;
}

export const HERO_QUESTIONS: HeroQuestionItem[] = [
  {
    id: "q-math-3d",
    badge: "Phần 1: Tư Duy Định Lượng",
    indexInfo: "Câu 35 / 50 · Điền Đáp Án Ngắn",
    type: "fill-in",
    stem: "Cho hình chóp $S.ABC$ có đáy là tam giác đều, $SA$ vuông góc với đáy. Thiết lập hệ trục tọa độ $Oxyz$ như hình vẽ, khi đó điểm $N \\in SA$ sao cho $SN = 2NA$ và tọa độ $N\\left(0; 2\\sqrt{3}; 1\\right)$. Biết rằng tọa độ vectơ $\\overrightarrow{SB}$ là $\\left(a; b\\sqrt{3}; c\\right)$. Giá trị biểu thức $T = a - b + 2c$ bằng bao nhiêu?",
    hasImage: true,
    imageSrc: "/Images/fig_cau_0035_stem_0_133247.png",
    imageCaption: "Hình vẽ TikZ: Khối chóp $S.ABC$ gắn hệ trục tọa độ $Oxyz$ và phép chiếu không gian",
    correctAnswer: "-6",
    methodHint: "Xác định chân đường cao $O$ là trung điểm $BC$ do $Ox \\perp Oy$ và tam giác đều. Từ cao độ $N(0; 2\\sqrt{3}; 1)$ suy ra $OA = 2\\sqrt{3}$, tính cạnh $BC$, suy ra tọa độ $B(-2; 0; 0)$ và đỉnh $S(0; 2\\sqrt{3}; 3)$.",
    reason: "Căn cứ vào giả thiết $N\\left(0; 2\\sqrt{3}; 1\\right)$ và tính chất tam giác đều $ABC$ để xác định tọa độ các đỉnh $B, S$, từ đó tìm tọa độ vectơ $\\overrightarrow{SB}$.",
    steps: [
      "Do $Ox \\perp Oy$ mà $A \\in Oy \\Rightarrow O$ là trung điểm cạnh $BC$ (do $ABC$ là tam giác đều).",
      "Tọa độ $N\\left(0; 2\\sqrt{3}; 1\\right) \\Rightarrow OA = 2\\sqrt{3}$ và $NA = 1$.",
      "Trong tam giác đều: $OA = \\frac{BC\\sqrt{3}}{2} \\Leftrightarrow 2\\sqrt{3} = \\frac{BC\\sqrt{3}}{2} \\Rightarrow BC = 4 \\Rightarrow B(-2; 0; 0)$.",
      "Vì $SA = 3NA = 3$ và $SA \\perp (Oxy)$ nên $S\\left(0; 2\\sqrt{3}; 3\\right)$.",
      "Suy ra $\\overrightarrow{SB} = \\left(-2; -2\\sqrt{3}; -3\\right) \\Rightarrow a = -2, b = -2, c = -3$.",
      "Giá trị biểu thức: $T = a - b + 2c = -2 - (-2) + 2(-3) = -6$."
    ],
    trapWarning: "Học sinh dễ nhầm dấu của điểm $B$ thành $(2; 0; 0)$ do thói quen chiều dương trục $Ox$, dẫn đến kết quả sai lệch."
  },
  {
    id: "q-math-graph",
    badge: "Phần 1: Tư Duy Định Lượng",
    indexInfo: "Câu 08 / 50 · Trắc Nghiệm 4 Lựa Chọn",
    type: "mcq",
    stem: "Biết hàm số $y = \\frac{x + a}{x + 1}$ ($a$ là số thực cho trước, $a \\neq 1$) có đồ thị như trong hình bên. Mệnh đề nào dưới đây đúng?",
    hasImage: true,
    imageSrc: "/Images/fig_cau_0008_stem_0_431f8e.png",
    imageCaption: "Hình vẽ: Đồ thị hàm phân thức bậc nhất trên bậc nhất $y = \\frac{x + a}{x + 1}$",
    options: [
      { id: "A", label: "A", text: "$y' < 0, \\forall x \\in \\mathbb{R}$." },
      { id: "B", label: "B", text: "$y' > 0, \\forall x \\neq -1$." },
      { id: "C", label: "C", text: "$y' < 0, \\forall x \\neq -1$." },
      { id: "D", label: "D", text: "$y' > 0, \\forall x \\in \\mathbb{R}$." }
    ],
    correctAnswer: "C",
    methodHint: "Quan sát hướng đi xuống của hai nhánh đồ thị trên từng khoảng xác định. Lưu ý loại trừ giá trị gián đoạn tại tiệm cận đứng $x = -1$.",
    reason: "Quan sát hướng đi của đồ thị: Trên từng khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$, đồ thị hàm số đều đi xuống từ trái sang phải, suy ra hàm số nghịch biến trên từng khoảng xác định.",
    steps: [
      "Tập xác định của hàm số: $D = \\mathbb{R} \\setminus \\{-1\\}$.",
      "Hàm số nghịch biến trên từng khoảng $(-\\infty; -1)$ và $(-1; +\\infty) \\implies y' < 0, \\forall x \\neq -1$."
    ],
    trapWarning: "Nhiều học sinh chọn phương án A ($y' < 0, \\forall x \\in \\mathbb{R}$). Đây là lỗi sai cơ bản do bỏ quên điều kiện hàm số không xác định tại $x = -1$."
  },
  {
    id: "q-lit",
    badge: "Phần 2: Tư Duy Định Tính",
    indexInfo: "Câu 01 / 50 · Trắc Nghiệm Ngôn Ngữ",
    type: "mcq",
    stem: "Chọn một từ/cụm từ mà nghĩa của nó **KHÔNG** cùng nhóm với các từ/cụm từ còn lại sau đây:",
    hasImage: false,
    imageSrc: "",
    options: [
      { id: "A", label: "A", text: "Tài trợ." },
      { id: "B", label: "B", text: "Giúp đỡ." },
      { id: "C", label: "C", text: "Doanh thu." },
      { id: "D", label: "D", text: "Chi phí." }
    ],
    correctAnswer: "B",
    methodHint: "So sánh phạm vi áp dụng giữa thuật ngữ kinh tế - tài chính doanh nghiệp với từ chỉ hành vi đạo đức xã hội thông thường.",
    reason: "Căn cứ vào trường nghĩa và mục đích sử dụng trong ngữ cảnh kinh tế - xã hội để phân nhóm từ vựng.",
    steps: [
      "Các từ tài trợ, doanh thu, chi phí đều thuộc trường từ vựng kinh tế - tài chính doanh nghiệp.",
      "Từ giúp đỡ thuộc trường nghĩa quan hệ xã hội thông thường."
    ],
    trapWarning: "Học sinh dễ nhầm 'tài trợ' và 'giúp đỡ' là hoàn toàn tương đương mà bỏ qua tính chất tài chính đặc thù của văn bản kinh tế."
  },
  {
    id: "q-sci-phys",
    badge: "Phần 3: Tự Chọn Khoa Học (Vật Lí)",
    indexInfo: "Câu 11 / 50 · Trắc Nghiệm Khoa Học",
    type: "mcq",
    stem: "Cách làm nào dưới đây có thể tạo ra dòng điện cảm ứng trong một cuộn dây dẫn kín?",
    hasImage: false,
    imageSrc: "",
    options: [
      { id: "A", label: "A", text: "Nối hai cực của một quả pin vào hai đầu cuộn dây dẫn." },
      { id: "B", label: "B", text: "Nối hai cực của một nam châm vào hai đầu cuộn dây dẫn." },
      { id: "C", label: "C", text: "Đưa một cực của ắc quy từ ngoài vào trong lòng cuộn dây dẫn kín." },
      { id: "D", label: "D", text: "Đưa một cực của thanh nam châm từ ngoài vào trong lòng cuộn dây dẫn kín." }
    ],
    correctAnswer: "D",
    methodHint: "Dòng điện cảm ứng chỉ sinh ra khi từ thông qua mạch kín có sự biến thiên theo thời gian (hiện tượng cảm ứng điện từ Faraday).",
    reason: "Theo định luật cảm ứng điện từ Faraday, dòng điện cảm ứng chỉ sinh ra khi có sự biến thiên từ thông qua diện tích mạch kín.",
    steps: [
      "Khi đưa một cực nam châm lại gần hoặc ra xa lòng cuộn dây, số đường sức từ xuyên qua tiết diện cuộn dây biến thiên, làm phát sinh dòng điện cảm ứng.",
      "Pin và ắc quy chỉ cung cấp dòng điện một chiều thông qua mạch dẫn nối trực tiếp."
    ],
    trapWarning: "Học sinh thường nhầm giữa dòng điện một chiều (nguồn điện hóa học) và hiện tượng cảm ứng điện từ (cần sự biến thiên từ thông)."
  },
  {
    id: "q-eng",
    badge: "Phần 3: Tiếng Anh Khảo Thí",
    indexInfo: "Câu 18 / 50 · Trắc Nghiệm Đọc Hiểu",
    type: "mcq",
    stem: "Read the sentence and determine the valid inference:\n\n*\"Although renewable energy has seen exponential growth, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia.\"*\n\nWhat can be inferred from the sentence?",
    hasImage: false,
    imageSrc: "",
    options: [
      { id: "A", label: "A", text: "Renewable energy has completely replaced traditional fuels." },
      { id: "B", label: "B", text: "Transitioning away from fossil fuels faces structural obstacles." },
      { id: "C", label: "C", text: "Infrastructure plays no role in global energy adoption." },
      { id: "D", label: "D", text: "Governments have halted renewable energy investments." }
    ],
    correctAnswer: "B",
    methodHint: "Chú ý mệnh đề nhượng bộ 'Although...' và cụm từ 'infrastructure inertia' (sức ì hạ tầng) chỉ rào cản mang tính cấu trúc.",
    reason: "Cụm từ then chốt 'infrastructure inertia' (sức ì của hạ tầng cũ) giải thích nguyên nhân nhiên liệu hóa thạch vẫn chiếm tỉ trọng áp đảo, tương ứng với trở ngại mang tính cấu trúc (structural obstacles).",
    steps: [
      "Phương án A mâu thuẫn trực tiếp với 'still account for over 70%'.",
      "Phương án C sai với nội dung câu; phương án D không được đề cập trong trích đoạn. Chọn B."
    ],
    trapWarning: "Thí sinh đọc lướt thấy 'exponential growth' dễ vội vàng chọn phương án A mà bỏ quên mệnh đề chính khẳng định vị thế của năng lượng truyền thống."
  }
];

export function LatexEditorialHero() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [fillValue, setFillValue] = useState<string>("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSurrendered, setIsSurrendered] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);

  // Streak & Auto Check-in State
  const [mounted, setMounted] = useState(false);
  const [streakDays, setStreakDays] = useState(0);
  const [isCheckedInToday, setIsCheckedInToday] = useState(false);
  const [celebrationStreak, setCelebrationStreak] = useState<number | null>(null);

  const todayIso = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);

  const todayDateFormatted = useMemo(() => {
    const d = new Date();
    const weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    return `${weekdays[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }, []);

  useEffect(() => {
    setMounted(true);

    // Dynamic rotation: Automatically select question of the day based on day of year
    try {
      const d = new Date();
      const startOfYear = new Date(d.getFullYear(), 0, 1);
      const diffDays = Math.floor((d.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
      const dailyIndex = diffDays % HERO_QUESTIONS.length;
      setActiveTab(dailyIndex);
    } catch {}

    const syncStreak = () => {
      try {
        const raw = localStorage.getItem(STREAK_STORAGE_KEY);
        if (raw) {
          const parsed: StudentStreakData = JSON.parse(raw);
          setStreakDays(parsed.streakDays || 0);
          if (parsed.checkInDates && parsed.checkInDates.includes(todayIso)) {
            setIsCheckedInToday(true);
          }
        }
      } catch {}
    };
    syncStreak();
    window.addEventListener("hsa_streak_updated", syncStreak);
    return () => window.removeEventListener("hsa_streak_updated", syncStreak);
  }, [todayIso]);

  const currentQ = HERO_QUESTIONS[activeTab];

  const handleTabChange = (idx: number) => {
    setActiveTab(idx);
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
    setShowHint(false);
  };

  const triggerAutoCheckIn = () => {
    try {
      const raw = localStorage.getItem(STREAK_STORAGE_KEY);
      let currentDates: string[] = [];
      let parsed: Partial<StudentStreakData> = {};
      if (raw) {
        try {
          parsed = JSON.parse(raw);
          currentDates = parsed.checkInDates || [];
        } catch {}
      }

      const isAlreadyCheckedIn = currentDates.includes(todayIso);
      const updatedDates = Array.from(new Set([...currentDates, todayIso]));

      // Calculate streak
      const sorted = Array.from(new Set(updatedDates)).sort().reverse();
      let streak = 0;
      let expected = new Date();
      expected.setHours(0, 0, 0, 0);

      for (const dateStr of sorted) {
        const parts = dateStr.split("-").map(Number);
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        d.setHours(0, 0, 0, 0);

        const diffDays = Math.round((expected.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) {
          streak++;
          expected.setDate(expected.getDate() - 1);
        } else if (diffDays === 1 && streak === 0) {
          streak++;
          expected = new Date(d);
          expected.setDate(expected.getDate() - 1);
        } else {
          break;
        }
      }

      const newStreak = Math.max(streak, 1);
      const updatedData: StudentStreakData = {
        checkInDates: updatedDates,
        streakDays: newStreak,
        lastCheckInDate: todayIso,
        totalMinutesToday: Math.max((parsed.totalMinutesToday || 0) + 5, 5),
        totalQuestionsToday: (parsed.totalQuestionsToday || 0) + 1,
        totalCorrectToday: (parsed.totalCorrectToday || 0) + 1,
        lastActiveDate: todayIso,
      };

      localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updatedData));
      window.dispatchEvent(new Event("hsa_streak_updated"));

      setIsCheckedInToday(true);
      setStreakDays(newStreak);

      if (!isAlreadyCheckedIn) {
        setCelebrationStreak(newStreak);
        setTimeout(() => setCelebrationStreak(null), 5000);
      }
    } catch (err) {
      console.error("Auto check-in error:", err);
    }
  };

  const handleFillSubmit = () => {
    if (!fillValue.trim()) return;
    setIsSubmitted(true);
    setIsSurrendered(false);
    if (fillValue.trim() === currentQ.correctAnswer) {
      triggerAutoCheckIn();
    }
  };

  const handleOptionSelect = (optId: string) => {
    setSelectedOption(optId);
    setIsSubmitted(true);
    setIsSurrendered(false);
    if (optId === currentQ.correctAnswer) {
      triggerAutoCheckIn();
    }
  };

  const handleSurrenderAndShowSolution = () => {
    setIsSubmitted(true);
    setIsSurrendered(true);
  };

  const handleReset = () => {
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
    setShowHint(false);
  };

  const isCorrect = currentQ.type === "fill-in" 
    ? fillValue.trim() === currentQ.correctAnswer
    : selectedOption === currentQ.correctAnswer;

  return (
    <section className="space-y-6">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-slate-900 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-red-100 border border-red-300 text-red-600 font-mono font-bold text-[11px] mb-2">
            <span>●</span>
            <span>KHẢO THÍ CHUẨN HÓA ĐHQGHN · 150 CÂU · 195 PHÚT</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-sans font-black text-slate-950 tracking-tight">
            Luyện Thi Đánh Giá Năng Lực (HSA)
          </h1>
          <p className="text-xs sm:text-sm text-slate-700 mt-2 max-w-2xl leading-relaxed font-sans">
            Mô phỏng 100% định dạng đề thi thật của Trung tâm Khảo thí ĐHQGHN. Tích hợp trắc nghiệm khách quan 4 lựa chọn và 15 câu điền số tự luận với hình học TikZ chuẩn xác.
          </p>
        </div>

        {/* Primary CTA: Chẩn Đoán Nhanh 10 Phút */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <Link
            href="/fast-scan"
            className="btn-brutal px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-black text-xs border-2 border-slate-900 shadow-brutal flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Chẩn đoán 10 phút (Miễn phí)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Auto Check-in Celebration Banner */}
      {celebrationStreak !== null && (
        <div className="bg-emerald-600 text-white p-4 rounded-2xl border-2 border-slate-900 shadow-brutal flex items-center justify-between gap-3 text-xs sm:text-sm font-mono font-bold animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-amber-300 shrink-0" />
            <span>Xuất sắc! Bạn đã giải đúng & Tự động điểm danh hôm nay · Duy trì chuỗi Streak {celebrationStreak} ngày (+20 XP)!</span>
          </div>
          <span className="bg-emerald-800 text-amber-300 px-3 py-1 rounded-lg text-xs shrink-0 font-black">+20 XP</span>
        </div>
      )}

      {/* 2. Neobrutalist Desktop Mockup Window */}
      <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-brutal-lg overflow-hidden">
        
        {/* Window Title Bar */}
        <div className="bg-slate-100 border-b-2 border-slate-900 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          
          {/* Retro 3 Dots & Streak Check-in Badge */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500 border border-red-700 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-amber-400 border border-amber-600 inline-block"></span>
              <span className="w-3 h-3 rounded-full bg-emerald-500 border border-emerald-700 inline-block"></span>
            </div>
            <div className="flex items-center gap-2 pl-1 border-l border-slate-300">
              <span className="font-mono font-bold text-xs text-slate-900">
                khảo-thí-hsa-2026.tex
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-mono text-[10px] font-semibold">
                {todayDateFormatted}
              </span>
            </div>

            {/* Daily Streak & Check-in Pill */}
            {mounted && (
              <div className="ml-1">
                {isCheckedInToday ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 font-mono font-bold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Đã điểm danh hôm nay · Streak {streakDays} ngày</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 font-mono font-bold text-[11px]">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    <span>Giải đúng 1 câu để điểm danh (+20 XP)</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* 5 Subject Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
            {[
              { label: "Toán 3D (TikZ)", idx: 0 },
              { label: "Toán Đồ Thị", idx: 1 },
              { label: "Ngữ Văn", idx: 2 },
              { label: "Vật Lí", idx: 3 },
              { label: "Tiếng Anh", idx: 4 },
            ].map((tab) => (
              <button
                key={tab.idx}
                type="button"
                onClick={() => handleTabChange(tab.idx)}
                className={`px-3 py-1 rounded-lg border transition-all cursor-pointer ${
                  activeTab === tab.idx
                    ? "bg-slate-900 text-white font-bold border-slate-900 shadow-brutal-sm"
                    : "bg-white text-slate-800 font-semibold border-slate-300 hover:border-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

        </div>

        {/* Window Body: 7 Cols Left / 5 Cols Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y-2 lg:divide-y-0 lg:divide-x-2 divide-slate-900">
          
          {/* LEFT PANE (7 Cols): Stem, Image & Solution */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 text-xs">
              <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-mono font-bold border border-blue-200">
                {currentQ.badge}
              </span>
              <span className="font-mono text-slate-500 font-semibold">
                {currentQ.indexInfo}
              </span>
            </div>

            {/* Stem Text */}
            <div className="text-sm sm:text-[15px] text-slate-950 font-sans font-normal leading-relaxed">
              <MathText text={currentQ.stem} />
            </div>

            {/* TikZ Image Box */}
            {currentQ.hasImage && currentQ.imageSrc && (
              <div className="p-4 bg-slate-50 rounded-xl border-2 border-slate-200 flex flex-col items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={currentQ.imageSrc} 
                  alt="Hình vẽ đề thi HSA" 
                  className="max-h-60 w-auto object-contain bg-white p-2 rounded-lg border border-slate-300 shadow-xs"
                />
                {currentQ.imageCaption && (
                  <div className="text-xs font-mono text-slate-600 mt-2.5 text-center">
                    <MathText text={currentQ.imageCaption} />
                  </div>
                )}
              </div>
            )}

            {/* Solution Drawer */}
            {isSubmitted && (
              <div className="p-5 rounded-xl bg-slate-50 border-2 border-slate-900 space-y-3 text-xs leading-relaxed animate-in fade-in duration-200">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  {isSurrendered ? (
                    <span className="font-bold text-sm font-sans flex items-center gap-1.5 text-blue-900">
                      <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
                      <span>Chế độ học tập: Đáp án chuẩn là {currentQ.correctAnswer}.</span>
                    </span>
                  ) : isCorrect ? (
                    <span className="font-bold text-sm font-sans flex items-center gap-1.5 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Chính xác! Kết quả đúng là {currentQ.correctAnswer}.</span>
                    </span>
                  ) : (
                    <span className="font-bold text-sm font-sans flex items-center gap-1.5 text-red-600">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Chưa chính xác (Bạn chọn: {currentQ.type === "fill-in" ? fillValue : selectedOption}). Đáp án chuẩn là {currentQ.correctAnswer}.</span>
                    </span>
                  )}
                  <button 
                    type="button" 
                    onClick={handleReset} 
                    className="text-slate-600 hover:text-slate-950 underline font-mono text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Thử lại</span>
                  </button>
                </div>

                {isSurrendered && (
                  <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-950 font-sans text-xs flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Bạn đã mở hướng dẫn giải chi tiết để tiếp thu phương pháp tư duy. Do chưa tự hoàn thành, câu hỏi này không tính điểm danh streak hôm nay. Hãy nghiên cứu kỹ các bước biến đổi bên dưới!
                    </p>
                  </div>
                )}

                {/* Thinking Anchor - Only show when there is a distinct methodHint different from the full solution */}
                {currentQ.methodHint &&
                  currentQ.methodHint.trim().length > 0 &&
                  currentQ.methodHint !== currentQ.reason && (
                    <div className="bg-blue-50/70 p-3 rounded-lg border border-blue-200/80">
                      <span className="font-bold text-slate-900 font-mono text-[11px] uppercase tracking-wider block mb-1">
                        Mấu chốt tư duy:
                      </span>
                      <div className="text-slate-700 leading-relaxed font-sans text-xs">
                        <MathText text={currentQ.methodHint} />
                      </div>
                    </div>
                  )}

                {/* Step-by-Step Derivation */}
                <div>
                  <span className="font-bold text-slate-900 font-mono text-[11px] uppercase tracking-wider">
                    Các bước biến đổi:
                  </span>
                  <div className="mt-1 p-3 bg-white rounded-lg border border-slate-200 font-mono text-slate-800 space-y-1.5">
                    {currentQ.steps && currentQ.steps.length > 1 ? (
                      currentQ.steps.map((st, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <span className="text-blue-600 font-bold">•</span>
                          <MathText text={st} />
                        </div>
                      ))
                    ) : (
                      <div className="leading-relaxed">
                        <MathText text={currentQ.reason || currentQ.steps?.[0] || ""} />
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-lg border border-amber-300 text-amber-950">
                  <span className="font-bold font-mono text-[11px] uppercase">Lưu ý bẫy sai lầm:</span>
                  <p className="mt-0.5 text-amber-900 font-sans">
                    {currentQ.trapWarning}
                  </p>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT PANE (5 Cols): Response Sheet */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-slate-50/70 flex flex-col justify-between space-y-6">
            
            <div className="space-y-4">
              
              <div className="border-b-2 border-slate-900 pb-2.5 flex items-center justify-between">
                <div>
                  <h3 className="font-sans font-black text-slate-950 text-base">Phiếu Trả Lời Điện Tử</h3>
                  <p className="text-[11px] text-slate-500 font-sans mt-0.5">
                    {currentQ.type === "fill-in" 
                      ? "Nhập đáp số nguyên hoặc phân số tối giản" 
                      : "Nhấp vào một phương án để chọn đáp án"}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono text-[10px] font-bold">
                  CHẤM TỰ ĐỘNG
                </span>
              </div>

              {/* Mode 1: Fill-in Numeric Input */}
              {currentQ.type === "fill-in" ? (
                <div className="space-y-3">
                  <label className="block text-xs font-mono font-bold text-slate-700">
                    <MathText text="Nhập giá trị biểu thức $T$:" />
                  </label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={fillValue}
                      onChange={(e) => setFillValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleFillSubmit();
                      }}
                      placeholder="Ví dụ: -6" 
                      className="w-full px-4 py-3 bg-white border-2 border-slate-900 rounded-xl text-lg font-mono font-black text-slate-950 focus:outline-none focus:border-blue-600"
                    />
                    <button 
                      type="button" 
                      onClick={handleFillSubmit}
                      className="btn-brutal px-5 py-3 rounded-xl bg-slate-900 text-white font-mono font-bold text-xs border-2 border-slate-900 shadow-brutal shrink-0 cursor-pointer"
                    >
                      Chấm bài
                    </button>
                  </div>
                </div>
              ) : (
                /* Mode 2: Multiple Choice OMR Bubbles */
                <div className="space-y-2.5">
                  <label className="block text-xs font-mono font-bold text-slate-700">
                    Chọn một phương án đúng nhất:
                  </label>
                  <div className="space-y-2">
                    {currentQ.options?.map((opt) => {
                      const isChosen = selectedOption === opt.id;
                      const isAnswer = opt.id === currentQ.correctAnswer;
                      
                      let btnClass = "w-full p-3 rounded-xl border-2 border-slate-300 bg-white hover:border-slate-900 text-left text-xs font-semibold flex items-center justify-between transition-all cursor-pointer";
                      if (isSubmitted) {
                        if (isAnswer) {
                          btnClass = "w-full p-3 rounded-xl border-2 border-emerald-600 bg-emerald-50 text-emerald-950 font-bold text-xs flex items-center justify-between";
                        } else if (isChosen && !isAnswer) {
                          btnClass = "w-full p-3 rounded-xl border-2 border-red-600 bg-red-50 text-red-950 font-bold text-xs flex items-center justify-between";
                        } else {
                          btnClass = "w-full p-3 rounded-xl border border-slate-200 opacity-40 text-slate-400 text-xs flex items-center justify-between";
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleOptionSelect(opt.id)}
                          className={btnClass}
                          disabled={isSubmitted}
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-lg border-2 border-slate-900 font-mono font-bold text-xs flex items-center justify-center text-slate-900 bg-slate-50 shrink-0">
                              {opt.label}
                            </span>
                            <span className="text-slate-950 font-sans">
                              <MathText text={opt.text} />
                            </span>
                          </div>
                          {isSubmitted && isAnswer && (
                            <span className="font-mono text-xs text-emerald-700 font-bold">✓ Đáp án đúng</span>
                          )}
                          {isSubmitted && isChosen && !isAnswer && (
                            <span className="font-mono text-xs text-red-600 font-bold">✗ Bạn đã chọn</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Pedagogy Actions: Method Clue & "Chưa nghĩ ra" Surrender Button */}
              <div className="space-y-2.5 pt-1">
                {/* Method Clue Toggle */}
                <div>
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{showHint ? "Ẩn gợi ý phương pháp" : "Gợi ý định hướng (Không mất lượt)"}</span>
                  </button>

                  {showHint && (
                    <div className="mt-2 p-3 bg-blue-50/80 border border-blue-200 rounded-xl text-xs text-blue-950 font-sans leading-relaxed animate-in fade-in">
                      <span className="font-bold font-mono text-[10.5px] uppercase block text-blue-800 mb-1">Định hướng giải:</span>
                      <MathText text={currentQ.methodHint} />
                    </div>
                  )}
                </div>

                {/* Honest Learning Exit: Chưa giải được */}
                {!isSubmitted && (
                  <button
                    type="button"
                    onClick={handleSurrenderAndShowSolution}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-slate-500" />
                    <span>Chưa nghĩ ra · Mở hướng dẫn giải chi tiết</span>
                  </button>
                )}
              </div>

              {/* Guidelines Info */}
              <div className="p-3 bg-white rounded-xl border border-slate-300 text-xs text-slate-600 space-y-1.5">
                <div className="font-bold text-slate-900 flex items-center justify-between text-[11.5px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    <span>Cơ chế câu hỏi hằng ngày:</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">Tự động xoay tua</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 font-sans">
                  Hệ thống tự động thay đổi câu hỏi trọng tâm mỗi ngày từ ngân hàng đề chuẩn HSA, luân phiên 5 cấu phần: Hình học không gian TikZ, Đồ thị giải tích, Ngữ văn, Khoa học tự nhiên và Tiếng Anh khảo thí.
                </p>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t-2 border-slate-900 space-y-2.5">
              <Link 
                href="/fast-scan" 
                className="btn-brutal w-full py-3.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-2 border-2 border-slate-900 shadow-brutal"
              >
                <span>Bắt đầu bài chẩn đoán 10 phút</span>
                <span className="font-mono text-sm">→</span>
              </Link>
              <div className="text-center font-mono text-[11px] text-slate-500">
                10 câu đa phổ năng lực · Dự báo dải điểm tức thì
              </div>
            </div>

          </div>

        </div>

      </div>

    </section>
  );
}
