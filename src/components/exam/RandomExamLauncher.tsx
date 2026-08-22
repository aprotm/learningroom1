"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shuffle, Sparkles, Layers, Calculator, FileText, Compass } from "lucide-react";
import { BankSection } from "@/types/questionBank";

export function RandomExamLauncher() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("");

  const handleLaunchRandomExam = async (type: "full" | "quantitative" | "qualitative" | "science") => {
    try {
      setLoading(true);
      const suffix = Math.floor(1000 + Math.random() * 9000);

      let config: any;

      if (type === "full") {
        setLoadingText("Đang bốc ngẫu nhiên 150 câu từ kho (Toán + Văn + Khoa học)...");
        config = {
          id: `hsa-random-${suffix}`,
          title: `Đề Thi ĐGNL Chuẩn HSA (Sinh Ngẫu Nhiên #${suffix})`,
          category: "full",
          durationMinutes: 195,
          sections: [
            {
              id: "sec-quant",
              title: "Phần 1: Tư duy định lượng (Toán học)",
              sectionType: "quantitative" as BankSection,
              count: 50,
              durationMinutes: 75,
            },
            {
              id: "sec-qual",
              title: "Phần 2: Tư duy định tính (Ngữ văn)",
              sectionType: "qualitative" as BankSection,
              count: 50,
              durationMinutes: 60,
            },
            {
              id: "sec-sci",
              title: "Phần 3: Khoa học Tự nhiên & Xã hội",
              sectionType: "science" as BankSection,
              count: 50,
              durationMinutes: 60,
            },
          ],
        };
      } else if (type === "quantitative") {
        setLoadingText("Đang bốc ngẫu nhiên 50 câu Tư duy định lượng...");
        config = {
          id: `dinh-luong-random-${suffix}`,
          title: `Đề Luyện Tư Duy Định Lượng (Sinh Ngẫu Nhiên #${suffix})`,
          category: "quantitative",
          durationMinutes: 75,
          sections: [
            {
              id: "sec-quant",
              title: "Phần 1: Tư duy định lượng (Toán học)",
              sectionType: "quantitative" as BankSection,
              count: 50,
              durationMinutes: 75,
            },
          ],
        };
      } else if (type === "qualitative") {
        setLoadingText("Đang bốc ngẫu nhiên 50 câu Tư duy định tính...");
        config = {
          id: `dinh-tinh-random-${suffix}`,
          title: `Đề Luyện Tư Duy Định Tính (Sinh Ngẫu Nhiên #${suffix})`,
          category: "qualitative",
          durationMinutes: 60,
          sections: [
            {
              id: "sec-qual",
              title: "Phần 2: Tư duy định tính (Ngữ văn)",
              sectionType: "qualitative" as BankSection,
              count: 50,
              durationMinutes: 60,
            },
          ],
        };
      } else if (type === "science") {
        setLoadingText("Đang bốc ngẫu nhiên 50 câu Khoa học...");
        config = {
          id: `khoa-hoc-random-${suffix}`,
          title: `Đề Luyện Khoa Học (Sinh Ngẫu Nhiên #${suffix})`,
          category: "science",
          durationMinutes: 60,
          sections: [
            {
              id: "sec-sci",
              title: "Phần 3: Khoa học Tự nhiên & Xã hội",
              sectionType: "science" as BankSection,
              count: 50,
              durationMinutes: 60,
            },
          ],
        };
      }

      const res = await fetch("/api/exams/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      const data = await res.json();
      if (data.success && data.examId) {
        router.push(`/exam/${data.examId}`);
      } else {
        alert(data.error || "Không thể sinh đề ngẫu nhiên lúc này.");
        setLoading(false);
      }
    } catch {
      alert("Lỗi kết nối khi tạo đề ngẫu nhiên.");
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-3xl p-6 sm:p-7 text-white shadow-md relative overflow-hidden">
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-[11px] font-extrabold uppercase tracking-wider mb-2 border border-white/30 backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-200" /> Tính năng mới: Random Generator
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
            Luyện Đề Ngẫu Nhiên Không Trùng Lặp
          </h2>
          <p className="text-xs text-amber-100 mt-1 max-w-xl">
            Hệ thống tự động bốc ngẫu nhiên câu hỏi từ Ngân hàng tổng hợp (Toán, Văn, Khoa học), sinh đề thi độc nhất cho từng lượt luyện tập!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => handleLaunchRandomExam("full")}
            className="px-5 py-3 rounded-2xl bg-white text-slate-900 font-black text-xs shadow-md hover:bg-amber-50 hover:scale-105 transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
          >
            <Shuffle className="w-4 h-4 text-amber-600" />
            {loading ? "Đang sinh đề..." : "⚡ Thi Thử Full 150 Câu"}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => handleLaunchRandomExam("quantitative")}
            className="px-4 py-3 rounded-2xl bg-black/20 hover:bg-black/30 text-white font-bold text-xs border border-white/20 backdrop-blur-xs transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
          >
            <Calculator className="w-4 h-4" /> Đề Toán 50 câu
          </button>
        </div>
      </div>

      {loading && (
        <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-2 text-xs font-bold text-white animate-pulse">
          <span className="animate-spin">⏳</span> {loadingText}
        </div>
      )}
    </div>
  );
}
