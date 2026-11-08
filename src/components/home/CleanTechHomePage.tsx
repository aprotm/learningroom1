"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ExamSummary } from "@/types/exam";
import { UserSession } from "@/types/user";
import { MathText } from "@/components/ui/MathText";
import { TargetScoreCalculator } from "@/components/home/TargetScoreCalculator";
import { HeroSection } from "./HeroSection";
import { ExamStructureMatrix } from "./ExamStructureMatrix";
import FormulaHandbookModal from "@/components/exam/FormulaHandbookModal";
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
  AlertTriangle,
  Monitor,
  Flag,
  Keyboard,
  Calendar,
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
    passageTitle: "Đoạn trích đọc hiểu · Năng lượng & Hạ tầng (Chùm câu 16 - 20)",
    passage: "Although renewable energy has seen exponential growth over the past decade, fossil fuels still account for over 70% of global energy consumption due to existing infrastructure inertia, capital lock-in, and intermittency management challenges across industrialized grids.",
    stem: "What can be inferred from the passage regarding the global transition to renewable energy?",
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
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [hasCheckedIn, setHasCheckedIn] = useState<boolean>(false);
  const [showCelebration, setShowCelebration] = useState<boolean>(false);
  const [isHandbookOpen, setIsHandbookOpen] = useState<boolean>(false);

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

  // Dynamic calendar date formatting for the Daily Quiz Header
  const todayFormatted = useMemo(() => {
    const d = new Date();
    const dayNames = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
    const dayName = dayNames[d.getDay()];
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${dayName}, ${day}/${month}/${year}`;
  }, []);

  // Compute resolved daily questions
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
      const isFull = e.category === "full" || (e.sectionsCount && e.sectionsCount >= 3) || e.durationMinutes >= 180;
      if (isFull) {
        full++;
      } else if (e.category === "quantitative" || e.title.toLowerCase().includes("định lượng")) {
        quant++;
      } else if (e.category === "qualitative" || e.title.toLowerCase().includes("định tính")) {
        qual++;
      } else if (e.category === "english" || e.title.toLowerCase().includes("tiếng anh")) {
        eng++;
      } else if (e.category === "science" || e.title.toLowerCase().includes("khoa học")) {
        sci++;
      }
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
    <div className="w-full text-[#0F172A] font-sans selection:bg-[#2563EB] selection:text-white">
      
      {/* =====================================================================
          1. EDTECH HIGH-CONVERSION HERO SECTION
         ===================================================================== */}
      <HeroSection />

      {/* =====================================================================
          2. CRISP DIGITAL SLATE SHEET OVERLAP (UNIFIED BENCHMARK + DAILY CBT + CATALOG)
         ===================================================================== */}
      <div className="bg-[#F8FAFC] cbt-grid-canvas rounded-t-[36px] sm:rounded-t-[48px] -mt-10 relative z-10 pt-10 sm:pt-14 pb-14 space-y-14">

        {/* SECTION A: UNIFIED 432-MAJOR BENCHMARK EXPLORER & 3-SECTION TACTICAL PLANNER */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <TargetScoreCalculator />
        </div>

        {/* SECTION B: DAILY QUIZ CBT TERMINAL ("CÂU HỎI MỖI NGÀY TRÊN MÁY") */}
        <section id="sample-question" className="scroll-mt-24 max-w-6xl mx-auto px-4 sm:px-6 relative">
          <div className="max-w-3xl mx-auto text-center space-y-2.5 mb-8">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#059669] text-xs font-mono font-bold uppercase tracking-wider">
              TRẠM LUYỆN PHẢN XẠ CBT MỖI NGÀY
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-[-0.03em]">
              Câu hỏi mỗi ngày — <span className="text-[#059669]">Trải nghiệm giao diện thi trên máy</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Chọn phần thi bên dưới để thao tác chọn đáp án, gõ bàn phím điền đáp số ngắn và xem phân tích sư phạm tức thì.
            </p>
          </div>

          <div className="cbt-card overflow-hidden relative">
            
            {/* Floating Celebration Toast when answering correctly */}
            <AnimatePresence>
              {showCelebration && (
                <motion.div
                  initial={{ opacity: 0, y: -24, scale: 0.85 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.9 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-[#0B1528] text-white border border-[#34D399] px-5 py-2.5 rounded-full shadow-lg flex items-center gap-2.5 text-xs font-sans font-bold select-none pointer-events-none"
                >
                  <Sparkles className="w-4 h-4 text-[#FBBF24] animate-spin" style={{ animationDuration: "3s" }} />
                  <span>+20 XP · Điểm danh chuỗi thành công!</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-black text-xs">
                    Lưu tiến độ
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Authentic Digital CBT Header Bar (No macOS fake URL, no paper OMR) */}
            <div className="bg-[#0B1528] border-b border-slate-800 px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#059669] text-white font-mono font-bold text-xs shadow-2xs">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>CÂU HỎI MỖI NGÀY</span>
                </div>

                <span
                  className="px-3 py-1.5 rounded-xl bg-white/10 text-slate-200 border border-white/15 font-mono text-xs font-semibold"
                  suppressHydrationWarning
                >
                  {todayFormatted}
                </span>

                {/* Daily Check-in XP Status Pill */}
                <div>
                  {hasCheckedIn ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-sans font-bold text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Đã hoàn thành nhiệm vụ hôm nay (+20 XP)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/15 border border-amber-300/30 text-[#FBBF24] font-sans font-bold text-xs">
                      <span className="w-2 h-2 rounded-full bg-[#FBBF24] animate-pulse"></span>
                      <span>Giải đúng 1 câu để điểm danh (+20 XP)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* 4 CBT Subject Tabs (P1 Toán học, P2 Ngữ văn, P3 Khoa học, P3 Tiếng Anh) */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-white/10 rounded-xl border border-white/15 shrink-0">
                {SUBJECT_TABS.map((tab) => {
                  const isActive = activeSubject === tab.id || (tab.id === "science" && activeSubject === "phys");
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabChange(tab.id)}
                      className={`relative min-h-[44px] px-3 py-2 rounded-lg text-xs font-sans font-bold transition-colors cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 ${
                        isActive ? "text-[#0F172A]" : "text-slate-200 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeDailyQuizTab"
                          className="absolute inset-0 bg-white rounded-lg shadow-xs"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <span className={`font-mono text-xs px-1.5 py-0.5 rounded font-extrabold ${
                          isActive ? "bg-emerald-100 text-[#059669]" : "bg-white/10 text-slate-300"
                        }`}>
                          {tab.id === "math" ? "P1" : tab.id === "lit" ? "P2" : "P3"}
                        </span>
                        <span>{tab.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

            </div>

            {/* Question Body: Auto-Toggle Split View when Passage is Present */}
            <div className="p-6 sm:p-8 space-y-6 bg-white">
              
              {/* Question Meta Bar + CBT Bookmark Flag Button */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0] text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
                    {currentQ.badge}
                  </span>
                  {currentQ.scienceSubject && (
                    <span className="font-bold text-[#059669] bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 text-xs">
                      Môn hôm nay: {currentQ.scienceSubject}
                    </span>
                  )}
                  <span className="text-[#475569] font-mono font-medium">
                    {currentQ.indexInfo}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Tra cứu công thức nhanh */}
                  <button
                    type="button"
                    onClick={() => setIsHandbookOpen(true)}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl font-sans text-xs font-bold border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#F1F5F9] hover:border-[#2563EB] flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Mở sổ tay công thức tra cứu nhanh Toán & Khoa học"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Sổ tay công thức</span>
                  </button>

                  {/* CBT Bookmark / Flag Button */}
                  <button
                    type="button"
                    onClick={() => setIsBookmarked((prev) => !prev)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl font-mono text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                      isBookmarked
                        ? "bg-amber-50 border-amber-300 text-amber-800"
                        : "bg-[#F8FAFC] border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]"
                    }`}
                  >
                    <Flag className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-500 text-amber-600" : ""}`} />
                    <span>{isBookmarked ? "Đã gắn cờ xem lại" : "Đánh dấu cờ"}</span>
                  </button>

                  {/* Sub-selector under Math: Question 1 vs Question 2 */}
                  {activeSubject === "math" && (
                    <div className="inline-flex p-1 bg-[#F1F5F9] rounded-xl border border-[#E2E8F0] text-xs font-sans">
                      <button
                        type="button"
                        onClick={() => handleMathSubChange(0)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg transition-all cursor-pointer font-sans text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          activeMathIndex === 0
                            ? "bg-[#0B1528] text-white font-bold shadow-xs"
                            : "text-[#0F172A] hover:text-[#059669] font-medium"
                        }`}
                      >
                        Dạng 1: Trắc nghiệm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMathSubChange(1)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg transition-all cursor-pointer font-sans text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          activeMathIndex === 1
                            ? "bg-[#0B1528] text-white font-bold shadow-xs"
                            : "text-[#0F172A] hover:text-[#059669] font-medium"
                        }`}
                      >
                        Dạng 2: Nhập bàn phím
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Split View 2-column if passage exists, else single-column */}
              {currentQ.passage ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Reading Passage (CBT Split Screen) */}
                  <div className="lg:col-span-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-3.5 max-h-[580px] overflow-y-auto">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB] uppercase tracking-wider">
                        <FileText className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>{currentQ.passageTitle || "Ngữ liệu đọc hiểu tham chiếu"}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        Giao diện chùm CBT
                      </span>
                    </div>
                    {currentQ.instruction && (
                      <div className="text-xs font-medium text-slate-700 bg-blue-50/70 border border-blue-100 rounded-lg px-3 py-2 italic leading-relaxed">
                        <MathText text={currentQ.instruction} />
                      </div>
                    )}
                    <div className="text-sm text-[#0F172A] leading-relaxed font-sans prose prose-slate max-w-none whitespace-pre-line">
                      <MathText text={currentQ.passage} />
                    </div>
                  </div>

                  {/* Right Column: Question Stem & Interactive Controls */}
                  <div className="lg:col-span-6 space-y-5">
                    <div className="text-base text-[#0F172A] font-medium leading-relaxed">
                      <MathText text={currentQ.stem} />
                    </div>

                    {/* Interactive Response Area */}
                    <div className="pt-2">
                      {currentQ.type === "fill-in" ? (
                        <div className="space-y-3">
                          <label className="block text-xs font-semibold text-[#0F172A]">
                            <MathText text={currentQ.id === "q-math-fillin" ? "Gõ bàn phím đáp số biểu thức $T$:" : "Gõ đáp án của bạn (số nguyên hoặc số thập phân):"} />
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
                              className="flex-1 min-w-[140px] px-4 py-2.5 min-h-[44px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-base font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all"
                            />
                            {!isSubmitted ? (
                              <>
                                <button
                                  type="button"
                                  onClick={handleFillSubmit}
                                  className="px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs shadow-xs hover:shadow transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                                >
                                  Lưu & Chấm điểm
                                </button>
                                <button
                                  type="button"
                                  onClick={handleSurrender}
                                  className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-sans font-bold text-xs border border-[#CBD5E1] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                                >
                                  Xem lời giải
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={handleReset}
                                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-sans font-bold text-xs border border-[#CBD5E1] flex items-center gap-1.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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
                            <label className="block text-xs font-semibold text-[#0F172A]">
                              Click chuột chọn một phương án đúng nhất:
                            </label>
                            {!isSubmitted && (
                              <button
                                type="button"
                                onClick={handleSurrender}
                                className="text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer focus-visible:outline-none"
                              >
                                Chưa rõ cách giải? Xem hướng dẫn
                              </button>
                            )}
                          </div>

                          {/* Options Stack in Split View */}
                          <div className="grid grid-cols-1 gap-2.5">
                            {currentQ.options?.map((opt) => {
                              const isChosen = selectedOption === opt.id;
                              const isAnswer = opt.id === currentQ.correctAnswer;

                              let cardStyle = "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#2563EB] text-[#0F172A]";
                              if (isSubmitted) {
                                if (isAnswer) {
                                  cardStyle = "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-500";
                                } else if (isChosen && !isAnswer) {
                                  cardStyle = "border-rose-500 bg-rose-50 text-rose-950 line-through";
                                } else {
                                  cardStyle = "border-[#E2E8F0] bg-[#F8FAFC]/60 text-[#475569]";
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
                                  className={`min-h-[50px] p-3.5 rounded-xl border text-left text-xs transition-colors flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${cardStyle}`}
                                >
                                  <div className="flex items-center gap-3">
                                    <span className={`w-7 h-7 rounded-lg border flex items-center justify-center font-mono font-bold text-xs shrink-0 transition-all ${
                                      isChosen
                                        ? "bg-[#2563EB] text-white border-[#2563EB]"
                                        : "bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]"
                                    }`}>
                                      {opt.label}
                                    </span>
                                    <span className="font-sans font-medium text-[#0F172A]">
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
                                        <XCircle className="w-5 h-5 text-rose-600 shrink-0 ml-2" />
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

                    {/* Pedagogical Explanation */}
                    {isSubmitted && (
                      <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-3.5">
                        {/* Status Banner */}
                        <div
                          className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                            isSurrendered
                              ? "bg-amber-50/90 border-amber-300 text-amber-950"
                              : isCorrect
                              ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                              : "bg-rose-50/80 border-rose-200 text-rose-900"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {isSurrendered ? (
                              <>
                                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                                <span className="font-bold">
                                  Bạn đã xem hướng dẫn giải. Hãy đọc kỹ rồi bấm làm lại để tự giải lại.
                                </span>
                              </>
                            ) : isCorrect ? (
                              <>
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                <span className="font-bold">
                                  Chính xác! Hệ thống đã ghi nhận điểm và lưu tiến độ của bạn.
                                </span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                                <span className="font-bold">
                                  Chưa chính xác. Xem phân tích bẫy sai lầm và các bước chi tiết dưới đây.
                                </span>
                              </>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={handleReset}
                            className="px-3 py-1.5 min-h-[32px] rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#0F172A] font-sans font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-2xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Làm lại</span>
                          </button>
                        </div>

                        {/* Solution Content */}
                        <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 space-y-3 text-xs">
                          <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-lg text-emerald-950 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-emerald-800 uppercase tracking-wider">Đáp án máy chấm:</span>
                              <span className="font-bold font-mono text-sm px-2 py-0.5 bg-emerald-100 border border-emerald-300 rounded text-emerald-950">
                                {currentQ.correctAnswer}
                              </span>
                            </div>
                          </div>

                          {currentQ.methodHint && currentQ.methodHint.trim().length > 0 && currentQ.methodHint !== currentQ.reason && (
                            <div className="bg-white p-3 rounded-lg border border-[#E2E8F0] text-xs">
                              <div className="font-bold text-[#2563EB] mb-1 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                                <span>Mấu chốt tư duy:</span>
                              </div>
                              <p className="text-[#0F172A] leading-relaxed font-sans">
                                <MathText text={currentQ.methodHint} />
                              </p>
                            </div>
                          )}

                          <div>
                            <div className="font-bold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-[#475569]" />
                              <span>Lời giải chi tiết:</span>
                            </div>
                            <div className="space-y-1 pl-3 border-l-2 border-[#059669]/40 text-[#0F172A] leading-relaxed font-sans">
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

                          {currentQ.trapWarning && currentQ.trapWarning.trim().length > 0 && (
                            <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-amber-950 flex items-start gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold block mb-0.5 text-amber-900">Bẫy sai lầm:</span>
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
              ) : (
                /* Single Column for Math & Science */
                <div className="max-w-3xl mx-auto space-y-6">
                  {/* Question Stem Text */}
                  <div className="text-base text-[#0F172A] font-normal leading-relaxed">
                    <MathText text={currentQ.stem} />
                  </div>

                  {/* Clean Centered Diagram Box */}
                  {currentQ.hasImage && currentQ.imageSrc && (
                    <div className="p-4 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] flex flex-col items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={currentQ.imageSrc}
                        alt="Hình vẽ đề thi HSA"
                        className="max-h-64 w-auto object-contain bg-white p-2 rounded-xl border border-[#E2E8F0] shadow-xs"
                      />
                      {currentQ.imageCaption && (
                        <div className="text-xs text-[#475569] mt-2 text-center">
                          <MathText text={currentQ.imageCaption} />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Interactive Response Area */}
                  <div className="pt-2">
                    {currentQ.type === "fill-in" ? (
                      <div className="space-y-3">
                        <label className="block text-xs font-semibold text-[#0F172A]">
                          <MathText text={currentQ.id === "q-math-fillin" ? "Gõ bàn phím đáp số biểu thức $T$:" : "Gõ đáp án của bạn (số nguyên hoặc số thập phân):"} />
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
                            className="flex-1 min-w-[140px] px-4 py-2.5 min-h-[44px] bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-base font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#2563EB] focus:bg-white transition-all"
                          />
                          {!isSubmitted ? (
                            <>
                              <button
                                type="button"
                                onClick={handleFillSubmit}
                                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs shadow-xs hover:shadow transition-all cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                              >
                                Lưu & Chấm điểm
                              </button>
                              <button
                                type="button"
                                onClick={handleSurrender}
                                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-sans font-bold text-xs border border-[#CBD5E1] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                              >
                                Xem lời giải
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={handleReset}
                              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] font-sans font-bold text-xs border border-[#CBD5E1] flex items-center gap-1.5 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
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
                          <label className="block text-xs font-semibold text-[#0F172A]">
                            Click chuột chọn một phương án đúng nhất:
                          </label>
                          {!isSubmitted && (
                            <button
                              type="button"
                              onClick={handleSurrender}
                              className="text-xs text-[#2563EB] hover:underline font-semibold cursor-pointer focus-visible:outline-none"
                            >
                              Chưa rõ cách giải? Xem hướng dẫn
                            </button>
                          )}
                        </div>

                        {/* 2-Column CBT Radio Option Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {currentQ.options?.map((opt) => {
                            const isChosen = selectedOption === opt.id;
                            const isAnswer = opt.id === currentQ.correctAnswer;

                            let cardStyle = "border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#2563EB] text-[#0F172A]";
                            if (isSubmitted) {
                              if (isAnswer) {
                                cardStyle = "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold ring-2 ring-emerald-500";
                              } else if (isChosen && !isAnswer) {
                                cardStyle = "border-rose-500 bg-rose-50 text-rose-950 line-through";
                              } else {
                                cardStyle = "border-[#E2E8F0] bg-[#F8FAFC]/60 text-[#475569]";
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
                                className={`min-h-[52px] p-4 rounded-xl border text-left text-xs transition-colors flex items-center justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${cardStyle}`}
                              >
                                <div className="flex items-center gap-3">
                                  <span className={`w-7 h-7 rounded-lg border flex items-center justify-center font-mono font-bold text-xs shrink-0 transition-all ${
                                    isChosen
                                      ? "bg-[#2563EB] text-white border-[#2563EB]"
                                      : "bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]"
                                  }`}>
                                    {opt.label}
                                  </span>
                                  <span className="font-sans font-medium text-[#0F172A]">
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
                                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 ml-2" />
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

                  {/* Pedagogical Explanation & Trap Breakdown */}
                  {isSubmitted && (
                    <div className="mt-6 pt-6 border-t border-[#E2E8F0] space-y-4">
                      {/* Status Banner */}
                      <div
                        className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                          isSurrendered
                            ? "bg-amber-50/90 border-amber-300 text-amber-950"
                            : isCorrect
                            ? "bg-emerald-50/80 border-emerald-200 text-emerald-900"
                            : "bg-rose-50/80 border-rose-200 text-rose-900"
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
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              <span className="font-bold">
                                Chưa chính xác. Xem phân tích bẫy sai lầm và các bước biến đổi chi tiết dưới đây.
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={handleReset}
                          className="px-3.5 py-2 min-h-[36px] rounded-lg bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] text-[#0F172A] font-sans font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-2xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Làm lại câu này</span>
                        </button>
                      </div>

                      {/* Pedagogical Breakdown Cards */}
                      <div className="bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-5 space-y-4 text-xs">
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
                              <span className="text-[#0F172A] font-medium">
                                — <MathText text={currentQ.options.find((o) => o.label === currentQ.correctAnswer || o.id === currentQ.correctAnswer)?.text || ""} />
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Thinking Anchor */}
                        {currentQ.methodHint && currentQ.methodHint.trim().length > 0 && currentQ.methodHint !== currentQ.reason && (
                          <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0] text-sm">
                            <h3 className="font-bold mb-1 text-xs uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                              <span>Mấu chốt tư duy:</span>
                            </h3>
                            <p className="text-[#0F172A] leading-relaxed font-sans text-xs">
                              <MathText text={currentQ.methodHint} />
                            </p>
                          </div>
                        )}

                        {/* Step-by-Step Derivation */}
                        <div>
                          <h3 className="font-bold text-[#0F172A] mb-2 text-xs uppercase tracking-wider flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5 text-[#475569]" />
                            <span>Lời giải chi tiết:</span>
                          </h3>
                          <div className="space-y-1.5 pl-3 border-l-2 border-[#059669]/40 text-[#0F172A] leading-relaxed font-sans">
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

                        {/* Trap Warning Box */}
                        {currentQ.trapWarning && currentQ.trapWarning.trim().length > 0 && (
                          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-amber-950 flex items-start gap-2.5">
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
              )}

            </div>

          </div>
        </section>

        {/* SECTION C: HSA EXAM MATRIX SUMMARY (HIGH-END DARK GLASSMORPHIC CBT CARDS) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <ExamStructureMatrix />
        </div>

        {/* SECTION D: LIVE EXAM CATALOG ("KHO ĐỀ THI MÁY TÍNH CBT") */}
        <section id="catalog" className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6 pt-2">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#059669] uppercase tracking-wider">
                <Monitor className="w-3.5 h-3.5" />
                <span>PHÒNG LUYỆN ĐỀ TRÊN MÁY (CBT)</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-[-0.028em] mt-1">
                Danh Mục Đề Thi HSA Chính Thức
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Tìm kiếm mã đề hoặc tên đề thi..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#CBD5E1] bg-white text-xs font-medium text-[#0F172A] focus:outline-none focus:border-[#059669]"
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
                    ? "bg-[#0B1528] text-white font-bold shadow-xs"
                    : "bg-white text-[#0F172A] hover:border-[#059669] border border-[#E2E8F0]"
                }`}
              >
                <span>{pill.label}</span>
                <span className={`px-2 py-0.5 rounded-full font-sans text-xs font-bold tabular-nums ${
                  activeFilter === pill.id ? "bg-white/20 text-white" : "bg-[#F1F5F9] text-[#475569]"
                }`}>
                  {pill.count}
                </span>
              </button>
            ))}
          </div>

          {/* Exam Cards Grid or Empty Search State */}
          {displayedExams.length === 0 ? (
            <div className="cbt-card p-8 sm:p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center mx-auto">
                <Search className="w-6 h-6 text-[#059669]" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#0F172A] font-sans">
                  Không tìm thấy đề thi phù hợp
                </h3>
                <p className="text-xs text-[#475569] max-w-md mx-auto">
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
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans font-bold text-xs shadow-xs hover:shadow transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Xóa bộ lọc tìm kiếm
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedExams.map((exam) => (
                <div
                  key={exam.id}
                  className="cbt-card hover:border-[#059669] hover:-translate-y-0.5 transition-all p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#0F172A] font-mono font-bold text-xs border border-[#E2E8F0]">
                        {exam.id.toUpperCase()}
                      </span>
                      <div className="flex items-center gap-2 text-xs font-mono text-[#475569] font-medium">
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

                    <h3 className="font-bold text-[#0F172A] text-sm line-clamp-2 leading-snug">
                      {exam.title}
                    </h3>

                    {exam.description && (
                      <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
                        {exam.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-end">
                    <Link
                      href={`/exam/${exam.id}`}
                      className="px-4 py-2 min-h-[38px] rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-sans font-bold text-xs shadow-2xs flex items-center gap-1 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    >
                      <span>Vào phòng thi</span>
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
                className="px-6 py-2.5 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A] text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                Xem thêm đề thi (còn {filteredExams.length - visibleCount} đề)
              </button>
            </div>
          )}

        </section>

        {/* SECTION E: LOGGED-IN SESSION BANNER */}
        {session && (
          <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-2">
            <div className="cbt-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-bold text-[#059669] uppercase">
                  TÀI KHOẢN THÍ SINH ĐANG KẾT NỐI
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">
                  Đã đăng nhập: {session.fullName || session.username} ({session.email})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold transition-all"
                >
                  Bàn làm việc
                </Link>
                <Link
                  href="/mistakes"
                  className="px-4 py-2 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0] text-xs font-semibold transition-all"
                >
                  Sổ tay câu sai
                </Link>
              </div>
            </div>
          </section>
        )}

      </div>

      {/* FORMULA HANDBOOK MODAL */}
      <FormulaHandbookModal
        isOpen={isHandbookOpen}
        onClose={() => setIsHandbookOpen(false)}
      />

    </div>
  );
}
