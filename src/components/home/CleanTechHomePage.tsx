"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ExamSummary } from "@/types/exam";
import { UserSession } from "@/types/user";
import { MathText } from "@/components/ui/MathText";
import { TargetScoreCalculator } from "@/components/home/TargetScoreCalculator";
import { isAnswerCorrect } from "@/lib/scoringHelper";
import { STREAK_STORAGE_KEY, StudentStreakData } from "./StudentActivityStreakCard";
import {
  SampleQuestionItem,
  getScheduledScienceSubject,
  BUILTIN_SCIENCE_FALLBACKS,
} from "@/lib/dailyQuizTypes";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Clock,
  FileText,
  Search,
  Sparkles,
  Layers,
  ChevronRight,
  AlertTriangle
} from "lucide-react";

export type { SampleQuestionItem } from "@/lib/dailyQuizService";

const SAMPLE_QUESTIONS: SampleQuestionItem[] = [
  {
    id: "q-math-graph",
    badge: "Phần 1: Tư Duy Định Lượng",
    indexInfo: "Câu 08 / 50 · Trắc Nghiệm 4 Lựa Chọn",
    subjectTab: "math",
    mathIndex: 0,
    type: "mcq",
    stem: "Biết hàm số $y = \\frac{x + a}{x + 1}$ ($a$ là số thực cho trước, $a \\neq 1$) có đồ thị như trong hình bên. Mệnh đề nào dưới đây đúng?",
    hasImage: true,
    imageSrc: "/Images/fig_cau_0008_stem_0_431f8e.png",
    imageCaption: "Hình vẽ minh họa: Đồ thị hàm phân thức bậc nhất trên bậc nhất $y = \\frac{x + a}{x + 1}$",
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
    id: "q-math-fillin",
    badge: "Phần 1: Tư Duy Định Lượng",
    indexInfo: "Câu 35 / 50 · Điền Đáp Án Ngắn",
    subjectTab: "math",
    mathIndex: 1,
    type: "fill-in",
    stem: "Cho hình chóp $S.ABC$ có đáy là tam giác đều, $SA$ vuông góc với đáy. Thiết lập hệ trục tọa độ $Oxyz$ như hình vẽ, khi đó điểm $N \\in SA$ sao cho $SN = 2NA$ và tọa độ $N\\left(0; 2\\sqrt{3}; 1\\right)$. Biết rằng tọa độ vectơ $\\overrightarrow{SB}$ là $\\left(a; b\\sqrt{3}; c\\right)$. Giá trị biểu thức $T = a - b + 2c$ bằng bao nhiêu?",
    hasImage: true,
    imageSrc: "/Images/fig_cau_0035_stem_0_133247.png",
    imageCaption: "Hình vẽ minh họa: Khối chóp $S.ABC$ gắn hệ trục tọa độ $Oxyz$",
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
    id: "q-lit",
    badge: "Phần 2: Tư Duy Định Tính",
    indexInfo: "Câu 01 / 50 · Trắc Nghiệm Ngôn Ngữ",
    subjectTab: "lit",
    type: "mcq",
    stem: "Chọn một từ/cụm từ mà nghĩa của nó **KHÔNG** cùng nhóm với các từ/cụm từ còn lại sau đây:",
    hasImage: false,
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
    id: "q-phys",
    badge: "Phần 3: Khoa Học",
    indexInfo: "Môn: Vật lí · Hiện tượng Cảm ứng điện từ · Trắc nghiệm 4 lựa chọn",
    subjectTab: "science",
    scienceSubject: "Vật lí",
    type: "mcq",
    stem: "Cách làm nào dưới đây có thể tạo ra dòng điện cảm ứng trong một cuộn dây dẫn kín?",
    hasImage: false,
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
    badge: "Phần 3: Ngoại Ngữ",
    indexInfo: "Câu 18 / 50 · Trắc Nghiệm Đọc Hiểu",
    subjectTab: "eng",
    type: "mcq",
    stem: "Read the sentence and determine the valid inference:\n\n*\"Although renewable energy has seen exponential growth, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia.\"*\n\nWhat can be inferred from the sentence?",
    hasImage: false,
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
      "Mệnh đề 'due to existing infrastructure inertia' xác nhận các rào cản thuộc về hệ thống hạ tầng sẵn có.",
      "Phương án B phản ánh chính xác nhất ý nghĩa này thông qua cụm từ 'structural obstacles'."
    ],
    trapWarning: "Học sinh dễ bị phân tâm bởi cụm 'exponential growth' mà vội vàng chọn A (nghĩ rằng năng lượng tái tạo đã thay thế hoàn toàn)."
  }
];

const SUBJECT_TABS = [
  { id: "math", label: "Toán" },
  { id: "lit", label: "Ngữ văn" },
  { id: "science", label: "Khoa học" },
  { id: "eng", label: "Tiếng Anh" },
] as const;

export type DailyQuizSubjectTab = (typeof SUBJECT_TABS)[number]["id"] | "phys";

interface CleanTechHomePageProps {
  initialExams: ExamSummary[];
  session?: UserSession | null;
  dailyQuestions?: Record<"math" | "lit" | "science" | "eng", SampleQuestionItem>;
}

export function CleanTechHomePage({
  initialExams = [],
  session = null,
  dailyQuestions,
}: CleanTechHomePageProps) {
  // Sample Question State
  const [activeSubject, setActiveSubject] = useState<DailyQuizSubjectTab>("math");
  const [activeMathIndex, setActiveMathIndex] = useState<number>(0);
  const [fillValue, setFillValue] = useState<string>("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSurrendered, setIsSurrendered] = useState<boolean>(false);
  const [hasCheckedIn, setHasCheckedIn] = useState<boolean>(false);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);

  // Check streak check-in status on mount and sync with event bus
  useEffect(() => {
    const checkStreak = () => {
      try {
        if (typeof window !== "undefined") {
          const todayStr = new Date().toISOString().slice(0, 10);
          const raw = localStorage.getItem(STREAK_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw) as StudentStreakData;
            if (parsed.checkInDates && parsed.checkInDates.includes(todayStr)) {
              setHasCheckedIn(true);
            }
          }
        }
      } catch (err) {
        console.error("Lỗi kiểm tra streak ban đầu:", err);
      }
    };

    checkStreak();

    const handleStreakUpdate = () => {
      checkStreak();
    };

    window.addEventListener("hsa_streak_updated", handleStreakUpdate);
    window.addEventListener("storage", handleStreakUpdate);
    return () => {
      window.removeEventListener("hsa_streak_updated", handleStreakUpdate);
      window.removeEventListener("storage", handleStreakUpdate);
    };
  }, []);

  const triggerDailyCheckIn = () => {
    setHasCheckedIn(true);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3500);

    // Sync streak activity to localStorage and dispatch event for streak widget
    try {
      if (typeof window !== "undefined") {
        const todayStr = new Date().toISOString().slice(0, 10);
        const raw = localStorage.getItem(STREAK_STORAGE_KEY);
        const currentData: StudentStreakData = raw
          ? JSON.parse(raw)
          : {
              checkInDates: [],
              streakDays: 0,
              lastCheckInDate: null,
              totalMinutesToday: 0,
              totalQuestionsToday: 0,
              totalCorrectToday: 0,
              lastActiveDate: todayStr,
            };

        const currentDates = currentData.checkInDates || [];
        const isAlreadyCheckedIn = currentDates.includes(todayStr);
        const updatedDates = isAlreadyCheckedIn ? currentDates : [...currentDates, todayStr];

        const updatedData: StudentStreakData = {
          ...currentData,
          checkInDates: updatedDates,
          streakDays: isAlreadyCheckedIn ? (currentData.streakDays || 1) : ((currentData.streakDays || 0) + 1),
          lastCheckInDate: todayStr,
          totalMinutesToday: Math.max((currentData.totalMinutesToday || 0) + 5, 5),
          totalQuestionsToday: (currentData.totalQuestionsToday || 0) + 1,
          totalCorrectToday: (currentData.totalCorrectToday || 0) + 1,
          lastActiveDate: todayStr,
        };

        localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(updatedData));
        window.dispatchEvent(new Event("hsa_streak_updated"));
      }
    } catch (err) {
      console.error("Lỗi đồng bộ streak:", err);
    }
  };

  // Dynamic calendar date formatting for the title bar badge
  const todayFormatted = useMemo(() => {
    const d = new Date();
    const dayNames = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
    const dayName = dayNames[d.getDay()];
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${dayName}, ${day}/${month}/${year}`;
  }, []);

  // Compute resolved daily questions: prioritize dailyQuestions prop, fallback to rotated dynamic computation
  const resolvedDailyQuestions = useMemo(() => {
    if (dailyQuestions && dailyQuestions.science) {
      return dailyQuestions;
    }
    const scheduledSci = getScheduledScienceSubject(new Date());
    return {
      math: SAMPLE_QUESTIONS.find((q) => q.subjectTab === "math" && q.mathIndex === 0) || SAMPLE_QUESTIONS[0],
      lit: SAMPLE_QUESTIONS.find((q) => q.subjectTab === "lit") || SAMPLE_QUESTIONS[2],
      science: BUILTIN_SCIENCE_FALLBACKS[scheduledSci] || SAMPLE_QUESTIONS.find((q) => q.subjectTab === "science") || SAMPLE_QUESTIONS[3],
      eng: SAMPLE_QUESTIONS.find((q) => q.subjectTab === "eng") || SAMPLE_QUESTIONS[4],
    };
  }, [dailyQuestions]);

  // Exam Catalog State
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "quantitative" | "qualitative" | "english" | "science" | "full">("all");
  const [visibleCount, setVisibleCount] = useState<number>(12);

  // Compute current question based on active tab and math index
  const currentQ = useMemo(() => {
    const normSubject = activeSubject === "phys" ? "science" : activeSubject;

    if (normSubject === "math") {
      if (activeMathIndex === 1) {
        return SAMPLE_QUESTIONS.find((q) => q.subjectTab === "math" && q.mathIndex === 1) || SAMPLE_QUESTIONS[1];
      }
      return resolvedDailyQuestions?.math || SAMPLE_QUESTIONS.find((q) => q.subjectTab === "math" && q.mathIndex === 0) || SAMPLE_QUESTIONS[0];
    }
    if (normSubject === "science") {
      return resolvedDailyQuestions?.science || SAMPLE_QUESTIONS.find((q) => q.subjectTab === "science") || SAMPLE_QUESTIONS[3];
    }
    if (normSubject === "lit") {
      return resolvedDailyQuestions?.lit || SAMPLE_QUESTIONS.find((q) => q.subjectTab === "lit") || SAMPLE_QUESTIONS[2];
    }
    if (normSubject === "eng") {
      return resolvedDailyQuestions?.eng || SAMPLE_QUESTIONS.find((q) => q.subjectTab === "eng") || SAMPLE_QUESTIONS[4];
    }
    return SAMPLE_QUESTIONS[0];
  }, [activeSubject, activeMathIndex, resolvedDailyQuestions]);

  const handleTabChange = (subj: DailyQuizSubjectTab) => {
    setActiveSubject(subj);
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
  };

  const handleMathSubChange = (idx: number) => {
    setActiveMathIndex(idx);
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
  };

  const handleFillSubmit = () => {
    if (!fillValue.trim()) return;
    setIsSubmitted(true);
    setIsSurrendered(false);
    if (isAnswerCorrect(fillValue, currentQ.correctAnswer, "fill-in-the-blank")) {
      triggerDailyCheckIn();
    }
  };

  const handleOptionSelect = (optId: string) => {
    if (isSubmitted) return;
    setSelectedOption(optId);
    setIsSubmitted(true);
    setIsSurrendered(false);
    if (isAnswerCorrect(optId, currentQ.correctAnswer, "multiple-choice")) {
      triggerDailyCheckIn();
    }
  };

  const handleSurrender = () => {
    setIsSurrendered(true);
    setIsSubmitted(true);
  };

  const handleReset = () => {
    setFillValue("");
    setSelectedOption(null);
    setIsSubmitted(false);
    setIsSurrendered(false);
  };

  const isCorrect = currentQ.type === "fill-in"
    ? isAnswerCorrect(fillValue, currentQ.correctAnswer, "fill-in-the-blank")
    : isAnswerCorrect(selectedOption ?? undefined, currentQ.correctAnswer, "multiple-choice");

  // Filter exams dynamically
  const { filteredExams, counts } = useMemo(() => {
    let quant = 0;
    let qual = 0;
    let eng = 0;
    let sci = 0;
    let full = 0;

    initialExams.forEach((e) => {
      const isQuant = e.category === "quantitative" || e.title.toLowerCase().includes("định lượng");
      const isQual = e.category === "qualitative" || e.title.toLowerCase().includes("định tính");
      const isEng = e.category === "english" || e.title.toLowerCase().includes("tiếng anh");
      const isSci = e.category === "science" || e.title.toLowerCase().includes("khoa học");
      const isFull = e.category === "full" || (e.durationMinutes > 60 && !isQuant && !isQual && !isEng && !isSci);

      if (isQuant) quant++;
      if (isQual) qual++;
      if (isEng) eng++;
      if (isSci) sci++;
      if (isFull) full++;
    });

    const filtered = initialExams.filter((exam) => {
      const matchesSearch =
        exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (exam.description && exam.description.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;

      if (activeFilter === "all") return true;
      if (activeFilter === "quantitative") {
        return exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
      }
      if (activeFilter === "qualitative") {
        return exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
      }
      if (activeFilter === "english") {
        return exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
      }
      if (activeFilter === "science") {
        return exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
      }
      if (activeFilter === "full") {
        const isQuant = exam.category === "quantitative" || exam.title.toLowerCase().includes("định lượng");
        const isQual = exam.category === "qualitative" || exam.title.toLowerCase().includes("định tính");
        const isEng = exam.category === "english" || exam.title.toLowerCase().includes("tiếng anh");
        const isSci = exam.category === "science" || exam.title.toLowerCase().includes("khoa học");
        return exam.category === "full" || (exam.durationMinutes > 60 && !isQuant && !isQual && !isEng && !isSci);
      }
      return true;
    });

    return {
      filteredExams: filtered,
      counts: {
        all: initialExams.length,
        quantitative: quant,
        qualitative: qual,
        english: eng,
        science: sci,
        full,
      },
    };
  }, [initialExams, searchQuery, activeFilter]);

  const displayedExams = filteredExams.slice(0, visibleCount);

  return (
    <div className="w-full text-slate-900 font-sans selection:bg-[#1D4ED8] selection:text-white">
      
      {/* 1. TOP HERO SECTION */}
      <section className="pt-8 sm:pt-12 pb-8 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b-2 border-slate-900/10">
          <div className="space-y-3 max-w-2xl">
            {/* Standard Exam Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse"></span>
              <span>Khảo Thí Chuẩn Hóa ĐHQGHN · 150 Câu · 195 Phút</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Luyện Thi Đánh Giá Năng Lực (HSA)
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Mô phỏng 100% định dạng đề thi thật của Trung tâm Khảo thí ĐHQGHN. Tích hợp trắc nghiệm khách quan 4 lựa chọn và 15 câu điền số tự luận với hệ thống giải thích sư phạm đa tầng.
            </p>
          </div>

          {/* CTA Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#catalog"
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-sm border-2 border-slate-900 shadow-brutal hover:shadow-brutal-lg transition-all flex items-center gap-2 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <span>Vào Kho Đề Thi HSA</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#sample-question"
              className="px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-900 font-sans font-bold text-sm border-2 border-slate-900 shadow-brutal-sm hover:shadow-none transition-all flex items-center gap-1.5 cursor-pointer active:translate-x-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Chẩn đoán 10 phút (Miễn phí)</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE SAMPLE QUESTION STUDIO (MAC WINDOW STYLE) */}
      <section id="sample-question" className="py-6 max-w-6xl mx-auto px-4 sm:px-6 relative">
        <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-brutal-lg overflow-hidden relative">
          
          {/* Floating Celebration Toast when answering correctly */}
          <AnimatePresence>
            {showCelebration && (
              <motion.div
                initial={{ opacity: 0, y: -24, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="absolute top-2 left-1/2 -translate-x-1/2 z-30 bg-slate-900 text-white border-2 border-amber-400 px-5 py-2.5 rounded-full shadow-brutal flex items-center gap-2.5 text-xs font-sans font-bold select-none pointer-events-none"
              >
                <Sparkles className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: "3s" }} />
                <span>+20 XP · Điểm danh chuỗi thành công!</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-xs">
                  Lưu tiến độ
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mac Window Title Bar */}
          <div className="bg-slate-100 border-b-2 border-slate-900 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            
            {/* Retro 3 Dots & File Name & Daily Streak XP Badge */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500 border border-red-700 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-amber-400 border border-amber-600 inline-block"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500 border border-emerald-700 inline-block"></span>
              </div>

              <div className="flex items-center gap-2 pl-2 border-l border-slate-300">
                <span className="font-mono font-bold text-xs text-slate-900">
                  khảo-thí-hsa-2026.tex
                </span>
                <span
                  className="hidden sm:inline-block px-2.5 py-1 rounded bg-slate-200 text-slate-800 font-sans text-xs font-bold"
                  suppressHydrationWarning
                >
                  {todayFormatted}
                </span>
              </div>

              {/* XP Check-in Pill */}
              <div className="ml-1">
                {hasCheckedIn ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 font-sans font-bold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Đã điểm danh hôm nay (+20 XP)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-amber-100 border border-amber-300 text-amber-900 font-sans font-bold text-xs">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                    <span>Giải đúng 1 câu để điểm danh (+20 XP)</span>
                  </span>
                )}
              </div>
            </div>

            {/* 4 PURE SUBJECT TABS (Toán, Ngữ văn, Khoa học, Tiếng Anh) */}
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/80 rounded-xl border border-slate-300">
              {SUBJECT_TABS.map((tab) => {
                const isActive = activeSubject === tab.id || (tab.id === "science" && activeSubject === "phys");
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`relative min-h-[44px] px-4 py-2.5 rounded-lg text-xs font-sans font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                      isActive ? "text-white" : "text-slate-700 hover:text-slate-950"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeDailyQuizTab"
                        className="absolute inset-0 bg-slate-900 rounded-lg shadow-brutal-sm"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Question Body: Clean Local Presentation Style */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* Question Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                  {currentQ.badge}
                </span>
                {currentQ.scienceSubject && (
                  <span className="font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 text-xs">
                    Môn hôm nay: {currentQ.scienceSubject}
                  </span>
                )}
                <span className="text-slate-600 font-medium">
                  {currentQ.indexInfo}
                </span>
              </div>

              {/* Sub-selector under Math: Question 1 vs Question 2 */}
              {activeSubject === "math" ? (
                <div className="inline-flex p-1 bg-slate-100 rounded-lg border border-slate-300 text-xs font-sans">
                  <button
                    type="button"
                    onClick={() => handleMathSubChange(0)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-md transition-all cursor-pointer font-sans text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      activeMathIndex === 0
                        ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-300"
                        : "text-slate-700 hover:text-slate-900 font-medium"
                    }`}
                  >
                    Câu 1: Trắc nghiệm
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMathSubChange(1)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-md transition-all cursor-pointer font-sans text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      activeMathIndex === 1
                        ? "bg-white text-slate-900 font-bold shadow-xs border border-slate-300"
                        : "text-slate-700 hover:text-slate-900 font-medium"
                    }`}
                  >
                    Câu 2: Điền số
                  </button>
                </div>
              ) : (
                <span className="text-slate-600 text-xs font-medium">
                  {currentQ.type === "fill-in" ? "Nhập số nguyên / thập phân" : "Chọn 1 trong 4 phương án"}
                </span>
              )}
            </div>

            {/* Question Stem Text */}
            <div className="text-base text-slate-900 font-normal leading-relaxed">
              <MathText text={currentQ.stem} />
            </div>

            {/* Clean Centered Diagram Box */}
            {currentQ.hasImage && currentQ.imageSrc && (
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentQ.imageSrc}
                  alt="Hình vẽ đề thi HSA"
                  className="max-h-64 w-auto object-contain bg-white p-2 rounded-lg border border-slate-200 shadow-xs"
                />
                {currentQ.imageCaption && (
                  <div className="text-xs text-slate-600 mt-2 text-center">
                    <MathText text={currentQ.imageCaption} />
                  </div>
                )}
              </div>
            )}

            {/* Interactive Response Area */}
            <div className="pt-2">
              {currentQ.type === "fill-in" ? (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-700">
                    <MathText text={currentQ.id === "q-math-fillin" ? "Nhập đáp số biểu thức $T$:" : "Nhập đáp án của bạn (số nguyên hoặc số thập phân):"} />
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5 max-w-md">
                    <input
                      type="text"
                      value={fillValue}
                      onChange={(e) => setFillValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleFillSubmit();
                      }}
                      placeholder="Ví dụ: -6"
                      disabled={isSubmitted}
                      className="flex-1 min-w-[140px] px-4 py-2.5 min-h-[44px] bg-slate-50 border border-slate-300 rounded-xl text-base font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 transition-all"
                    />
                    {!isSubmitted ? (
                      <>
                        <button
                          type="button"
                          onClick={handleFillSubmit}
                          className="px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs border border-slate-900 shadow-brutal-sm hover:shadow-none transition-all cursor-pointer active:translate-x-0.5 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                        >
                          Chấm điểm
                        </button>
                        <button
                          type="button"
                          onClick={handleSurrender}
                          className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-sans font-bold text-xs border border-slate-300 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                        >
                          Xem lời giải
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-sans font-bold text-xs border border-slate-300 flex items-center gap-1.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Làm lại</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-slate-700">
                      Chọn một phương án đúng nhất:
                    </label>
                    {!isSubmitted && (
                      <button
                        type="button"
                        onClick={handleSurrender}
                        className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer focus-visible:outline-none focus-visible:underline"
                      >
                        Chưa rõ cách giải? Xem hướng dẫn
                      </button>
                    )}
                  </div>

                  {/* 2-Column Options Grid (Local Presentation Style) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentQ.options?.map((opt) => {
                      const isChosen = selectedOption === opt.id;
                      const isAnswer = opt.id === currentQ.correctAnswer;

                      let cardStyle = "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-400 text-slate-800";
                      if (isSubmitted) {
                        if (isAnswer) {
                          cardStyle = "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-500";
                        } else if (isChosen && !isAnswer) {
                          cardStyle = "border-red-500 bg-red-50 text-red-950 line-through";
                        } else {
                          cardStyle = "border-slate-200 bg-slate-50/50 text-slate-600";
                        }
                      }

                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          onClick={() => handleOptionSelect(opt.id)}
                          disabled={isSubmitted}
                          whileTap={!isSubmitted ? { scale: 0.98 } : undefined}
                          animate={isSubmitted && isChosen && !isAnswer ? { x: [-4, 4, -4, 4, 0] } : {}}
                          transition={{ duration: 0.3 }}
                          className={`min-h-[52px] p-4 rounded-xl border-2 text-left text-xs transition-colors flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${cardStyle}`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={`w-7 h-7 rounded-lg border-2 border-slate-900 flex items-center justify-center font-sans font-bold text-xs shrink-0 shadow-brutal-sm ${
                              isChosen ? "bg-slate-900 text-white" : "bg-white text-slate-800"
                            }`}>
                              {opt.label}
                            </span>
                            <span className="font-sans font-medium text-slate-900">
                              <MathText text={opt.text} />
                            </span>
                          </div>

                          <AnimatePresence>
                            {isSubmitted && isAnswer && (
                              <motion.div
                                key="correct-icon"
                                initial={{ scale: 0, rotate: -45 }}
                                animate={{ scale: 1, rotate: 0 }}
                                exit={{ scale: 0 }}
                                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                              >
                                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 ml-2" />
                              </motion.div>
                            )}
                            {isSubmitted && isChosen && !isAnswer && (
                              <motion.div
                                key="wrong-icon"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ type: "spring", stiffness: 450, damping: 20 }}
                              >
                                <XCircle className="w-5 h-5 text-red-500 shrink-0 ml-2" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Pedagogical Explanation & Trap Breakdown (When Answered or Surrendered) */}
            {isSubmitted && (
              <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
                
                {/* Result Status Banner or Surrender Notice */}
                <div
                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                    isSurrendered
                      ? "bg-amber-50/90 border-amber-300 text-amber-950"
                      : isCorrect
                      ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                      : "bg-red-50/80 border-red-200 text-red-900"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isSurrendered ? (
                      <>
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="font-bold">
                          Bạn đã xem hướng dẫn giải. Hãy đọc kỹ mấu chốt tư duy rồi bấm làm lại để tự tay giải lại câu hỏi.
                        </span>
                      </>
                    ) : isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="font-bold">
                          Chính xác! Bạn đã ghi nhớ đúng quy tắc khảo thí và nhận diện đúng bản chất bài toán.
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                        <span className="font-bold">
                          Chưa chính xác. Xem phân tích bẫy sai lầm và các bước biến đổi chi tiết dưới đây.
                        </span>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3.5 py-2 min-h-[36px] rounded-lg bg-white border-2 border-slate-900 hover:bg-slate-50 text-slate-800 font-sans font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-brutal-sm hover:shadow-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm lại câu này</span>
                  </button>
                </div>

                {/* Pedagogical Breakdown Cards */}
                <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4 text-xs">
                  
                  {/* Official Correct Answer Banner */}
                  <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-950 flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-emerald-800 uppercase tracking-wider">Đáp án chính xác:</span>
                      <span className="font-bold font-mono text-sm px-2 py-0.5 bg-emerald-100 border border-emerald-300 rounded text-emerald-950">
                        {currentQ.correctAnswer}
                      </span>
                      {currentQ.options?.find(
                        (o) => o.label === currentQ.correctAnswer || o.id === currentQ.correctAnswer
                      ) && (
                        <span className="text-slate-700 font-medium">
                          — <MathText text={currentQ.options.find((o) => o.label === currentQ.correctAnswer || o.id === currentQ.correctAnswer)?.text || ""} />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Thinking Anchor - Only show when there is a distinct methodHint different from the full solution */}
                  {currentQ.methodHint &&
                    currentQ.methodHint.trim().length > 0 &&
                    currentQ.methodHint !== currentQ.reason && (
                      <div className="bg-blue-50/70 p-3.5 rounded-xl border border-blue-200/80 text-sm">
                        <h3 className="font-bold text-slate-900 mb-1 text-xs uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                          <span>Mấu chốt tư duy:</span>
                        </h3>
                        <p className="text-slate-700 leading-relaxed font-sans text-xs">
                          <MathText text={currentQ.methodHint} />
                        </p>
                      </div>
                    )}

                  {/* Step-by-Step Derivation */}
                  <div>
                    <h3 className="font-bold text-slate-900 mb-2 text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-600" />
                      <span>Lời giải chi tiết:</span>
                    </h3>
                    <div className="space-y-1.5 pl-3 border-l-2 border-blue-500/30 text-slate-800 leading-relaxed font-sans">
                      {currentQ.steps && currentQ.steps.length > 1 ? (
                        currentQ.steps.map((st, i) => (
                          <div key={i} className="leading-relaxed">
                            <MathText text={st.startsWith("-") ? st : `- ${st}`} />
                          </div>
                        ))
                      ) : (
                        <div className="leading-relaxed">
                          <MathText text={currentQ.reason || currentQ.steps?.[0] || ""} />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Amber Trap Warning Box */}
                  {currentQ.trapWarning && currentQ.trapWarning.trim().length > 0 && (
                    <div className="p-3 bg-amber-50/90 rounded-lg border border-amber-300 text-amber-950 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold block mb-0.5 text-amber-900">Cảnh báo bẫy sai lầm:</span>
                        <span className="leading-relaxed">
                          <MathText text={currentQ.trapWarning} />
                        </span>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>

        </div>
      </section>

      {/* 3. TARGET SCORE CALCULATOR SECTION (Requested from Image 1) */}
      <section className="py-8 max-w-6xl mx-auto px-4 sm:px-6">
        <TargetScoreCalculator />
      </section>

      {/* 4. HSA EXAM MATRIX SUMMARY */}
      <section className="py-8 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border-2 border-slate-900 shadow-brutal-sm p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Cấu Trúc Khảo Thí</span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">Ma Trận Đề Thi HSA Toàn Phần (195 Phút)</h2>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-300 self-start sm:self-auto">
              ĐHQGHN Chuẩn Hóa
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">Phần 1: Toán Học</span>
                <span className="px-2.5 py-0.5 rounded bg-blue-100 text-blue-900 text-xs font-bold">75 phút</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                50 câu hỏi: 35 câu trắc nghiệm 4 lựa chọn + 15 câu điền số ngắn. Đại số, giải tích, hình học không gian, thống kê.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">Phần 2: Ngữ Văn</span>
                <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-xs font-bold">60 phút</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                50 câu hỏi trắc nghiệm: 25 câu đơn lẻ từ vựng - ngữ pháp + 25 câu thuộc 5 chùm bài đọc hiểu chuyên sâu.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">Phần 3: Tự Chọn</span>
                <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 text-xs font-bold">60 phút</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                50 câu hỏi: Tuyến Khoa Học (chọn 3 trong 5 môn Lí, Hóa, Sinh, Sử, Địa) HOẶC Tuyến Tiếng Anh (30 câu đơn + 20 câu đọc hiểu).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LIVE EXAM CATALOG (DATA INTEGRATION) */}
      <section id="catalog" className="py-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kho Đề Thi Chuẩn Hóa</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
              Danh Mục Đề Thi HSA Chính Thức
            </h2>
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(12);
              }}
              placeholder="Tìm kiếm đề thi..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 shadow-2xs"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs">
          {[
            { id: "all", label: "Tất cả đề thi", count: counts.all },
            { id: "quantitative", label: "Tư duy định lượng (Toán)", count: counts.quantitative },
            { id: "qualitative", label: "Tư duy định tính (Văn)", count: counts.qualitative },
            { id: "science", label: "Khoa học tự nhiên - xã hội", count: counts.science },
            { id: "english", label: "Tiếng Anh", count: counts.english },
            { id: "full", label: "Đề thi chuẩn 150 câu", count: counts.full },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => {
                setActiveFilter(pill.id as "all" | "quantitative" | "qualitative" | "english" | "science" | "full");
                setVisibleCount(12);
              }}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 font-sans text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                activeFilter === pill.id
                  ? "bg-slate-900 text-white font-bold shadow-brutal-sm"
                  : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-300"
              }`}
            >
              <span>{pill.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                activeFilter === pill.id ? "bg-slate-700 text-white" : "bg-slate-100 text-slate-700"
              }`}>
                {pill.count}
              </span>
            </button>
          ))}
        </div>

        {/* Exam Cards Grid or Empty Search State */}
        {displayedExams.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-slate-900 p-8 sm:p-12 text-center space-y-4 shadow-brutal-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 border-2 border-slate-900 flex items-center justify-center mx-auto shadow-brutal-sm">
              <Search className="w-6 h-6 text-slate-700" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900 font-sans">
                Không tìm thấy đề thi phù hợp
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                {searchQuery.trim()
                  ? `Không có đề thi nào khớp với từ khóa "${searchQuery}" trong bộ lọc hiện tại.`
                  : "Không có đề thi nào trong phân loại đã chọn."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFilter("all");
                setVisibleCount(12);
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs border-2 border-slate-900 shadow-brutal-sm hover:shadow-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              Xóa bộ lọc tìm kiếm
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedExams.map((exam) => (
              <div
                key={exam.id}
                className="bg-white rounded-xl border-2 border-slate-900 shadow-brutal-sm hover:shadow-brutal hover:-translate-y-0.5 transition-all p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-sans font-bold text-xs border border-blue-200">
                      {exam.id.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {exam.durationMinutes}p
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        {exam.totalQuestions} câu
                      </span>
                    </div>
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm line-clamp-2 leading-snug">
                    {exam.title}
                  </h3>

                  {exam.description && (
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {exam.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-xs text-slate-600 font-medium">
                    Thang 150 điểm
                  </span>

                  <Link
                    href={`/exam/${exam.id}`}
                    className="px-4 py-2 min-h-[36px] rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs border border-slate-900 shadow-brutal-sm hover:shadow-none flex items-center gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                  >
                    <span>Vào làm đề</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {visibleCount < filteredExams.length && (
          <div className="text-center pt-4">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 12)}
              className="px-5 py-2.5 rounded-xl border-2 border-slate-900 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold shadow-brutal-sm hover:shadow-none transition-all cursor-pointer"
            >
              Xem thêm đề thi (còn {filteredExams.length - visibleCount} đề)
            </button>
          </div>
        )}

      </section>

      {/* 6. LOGGED-IN SESSION BANNER */}
      {session && (
        <section className="py-6 border-t-2 border-slate-900/10 bg-white/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-blue-600 uppercase">Tài khoản thí sinh</div>
              <p className="text-sm font-semibold text-slate-900">
                Đã đăng nhập: {session.fullName || session.username} ({session.email})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all"
              >
                Bàn làm việc
              </Link>
              <Link
                href="/mistakes"
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-all"
              >
                Sổ tay câu sai
              </Link>
            </div>
          </div>
        </section>
      )}

    </div>
  );
}
