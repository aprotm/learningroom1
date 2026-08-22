"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Code, CheckCircle2, AlertCircle, FileText } from "lucide-react";
import { Exam, ExamCategory } from "@/types/exam";

export default function AdminNewExamPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"form" | "json">("json");
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Default Template JSON
  const sampleJson: Exam = {
    id: "de-thi-moi-01",
    title: "Đề Thi Thử HSA Mới 2026",
    description: "Bộ đề thi thử đánh giá năng lực ĐHQG Hà Nội.",
    category: "full",
    durationMinutes: 195,
    isPublished: true,
    sections: [
      {
        id: "sec-1",
        title: "Phần 1: Tư duy định lượng",
        durationMinutes: 75,
        questions: [
          {
            id: "q-1",
            questionNumber: 1,
            subject: "Toán học",
            text: "Cho hàm số $y = f(x)$ có bảng biến thiên... Giá trị cực đại của hàm số là:",
            options: [
              { id: "opt-1-a", text: "$y = 3$" },
              { id: "opt-1-b", text: "$y = -1$" },
              { id: "opt-1-c", text: "$x = 2$" },
              { id: "opt-1-d", text: "$x = 0$" }
            ],
            correctAnswerId: "opt-1-a",
            explanation: "Dựa vào bảng biến thiên, hàm số đạt cực đại tại $x = 0$ và giá trị cực đại là $y = 3$."
          }
        ]
      }
    ]
  };

  const handleUseSample = () => {
    setJsonInput(JSON.stringify(sampleJson, null, 2));
    setError(null);
  };

  const handleSaveJson = async () => {
    setError(null);
    if (!jsonInput.trim()) {
      setError("Vui lòng nhập nội dung JSON của đề thi.");
      return;
    }

    try {
      const parsedExam: Exam = JSON.parse(jsonInput);
      if (!parsedExam.id || !parsedExam.title || !parsedExam.sections) {
        setError("JSON phải chứa các trường bắt buộc: 'id', 'title', 'sections'.");
        return;
      }

      setSaving(true);
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedExam),
      });

      if (res.ok) {
        alert("Đã lưu đề thi mới vào hệ thống thành công!");
        router.push("/admin/exams");
      } else {
        const data = await res.json();
        setError(data.error || "Có lỗi xảy ra khi lưu đề thi.");
      }
    } catch (err: any) {
      setError(`Lỗi cú pháp JSON: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/exams"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Thêm Đề Thi Mới
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Nhập cấu trúc đề thi dạng JSON hoặc dán kết quả từ Python OCR.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveJson}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs hover:shadow transition-all disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Đang lưu..." : "Lưu & Xuất Bản"}
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Editor Box */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Code className="w-4 h-4 text-blue-600" />
            Trình soạn thảo JSON (Exam Data Schema)
          </div>

          <button
            type="button"
            onClick={handleUseSample}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Nạp mẫu JSON chuẩn
          </button>
        </div>

        <div className="p-4">
          <textarea
            rows={22}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder="Dán nội dung JSON của đề thi vào đây..."
            className="w-full p-4 font-mono text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white leading-relaxed"
          />
        </div>
      </div>
    </div>
  );
}
