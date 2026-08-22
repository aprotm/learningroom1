"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Upload, 
  AlertTriangle, 
  Image as ImageIcon, 
  Save, 
  CheckCircle2, 
  FolderPlus,
  ArrowLeft,
  FileDown,
  HelpCircle,
  Layers,
  FileText,
  BookOpen
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
import { Exam, ExamCategory, Question } from "@/types/exam";
import { parseExamMarkdown } from "@/lib/markdownParser";
import Link from "next/link";

interface ExtendedImportQuestion extends Question {
  needs_manual_image?: boolean;
  groupId?: string;
  groupInstruction?: string;
  groupRange?: string;
  groupOrder?: number;
  groupTotal?: number;
  isGroup?: boolean;
  sharedPassage?: string;
}

interface ExamImportData {
  id?: string;
  title?: string;
  category?: ExamCategory;
  durationMinutes?: number;
  questions: ExtendedImportQuestion[];
}

interface ImportGroupBlock {
  type: "group";
  groupId: string;
  groupInstruction?: string;
  sharedPassage?: string;
  questions: ExtendedImportQuestion[];
}

interface ImportSingleBlock {
  type: "single";
  question: ExtendedImportQuestion;
}

type ImportDisplayBlock = ImportGroupBlock | ImportSingleBlock;

export default function AdminImportPage() {
  const router = useRouter();
  const [data, setData] = useState<ExamImportData | null>(null);
  const [fileName, setFileName] = useState("");
  const [examTitle, setExamTitle] = useState("");
  const [examId, setExamId] = useState("");
  const [examCategory, setExamCategory] = useState<ExamCategory>("quantitative");
  const [duration, setDuration] = useState(75);
  const [saving, setSaving] = useState(false);
  const [sourceDir, setSourceDir] = useState("");
  const [imageCopyStatus, setImageCopyStatus] = useState<"idle" | "copying" | "done" | "error">("idle");
  const [imagesCopied, setImagesCopied] = useState(0);

  // Normalizer: Converts raw AI OCR questions into standard web Question objects
  const normalizeOcrQuestion = (raw: any, index: number, currentExamId: string): ExtendedImportQuestion => {
    const isFillInTheBlank = !raw.options || !Array.isArray(raw.options) || raw.options.length === 0;

    const options = isFillInTheBlank
      ? undefined
      : raw.options.map((opt: any, oIdx: number) => {
          const key = opt.key || opt.id || String.fromCharCode(65 + oIdx);
          return {
            id: `opt-${key.trim()}`,
            text: opt.text || opt.content || "",
          };
        });

    let rawCorrect = raw.correct_option || raw.correctAnswerId || raw.answer || "";
    let correctAnswerId = rawCorrect;
    if (!isFillInTheBlank && rawCorrect && !rawCorrect.startsWith("opt-")) {
      correctAnswerId = `opt-${rawCorrect.trim()}`;
    }

    // Replace relative Images/ path with public /exams/{examId}/Images/
    let content = raw.content || raw.text || "";
    if (content.includes("Images/")) {
      content = content.replace(/\]\(Images\//g, `](/exams/${currentExamId}/Images/`);
    }

    let explanation = raw.explanation || "";
    if (explanation.includes("Images/")) {
      explanation = explanation.replace(/\]\(Images\//g, `](/exams/${currentExamId}/Images/`);
    }

    const hasImageMention = content.includes("Images/") || content.includes("Hình minh họa") || content.includes("hình vẽ");
    const needsImage = raw.needs_manual_image ?? (hasImageMention && !raw.imageUrl && !content.includes("/exams/"));

    return {
      id: raw.id ? `q-${raw.id}` : `q-${raw.number || index + 1}`,
      questionNumber: raw.number || raw.questionNumber || index + 1,
      text: content,
      options,
      type: isFillInTheBlank ? "fill-in-the-blank" : "multiple-choice",
      correctAnswerId,
      explanation,
      needs_manual_image: Boolean(needsImage),
      imageUrl: raw.imageUrl || undefined,
      groupId: raw.groupId,
      groupInstruction: raw.groupInstruction,
      groupRange: raw.groupRange,
      groupOrder: raw.groupOrder,
      groupTotal: raw.groupTotal,
      isGroup: raw.isGroup,
      sharedPassage: raw.sharedPassage,
    };
  };

  // Hàm kiểm tra phương án có phải đáp án đúng không
  const isOptionCorrect = (opt: { id: string; text: string }, q: ExtendedImportQuestion): boolean => {
    if (!q.correctAnswerId) return false;
    const cId = q.correctAnswerId.trim();
    if (opt.id === cId) return true;
    if (opt.id.toLowerCase() === cId.toLowerCase()) return true;

    const optKey = opt.id.replace(/^opt-/, "").toUpperCase();
    const cKey = cId.replace(/^opt-/, "").toUpperCase();
    if (optKey.length === 1 && cKey.length === 1 && optKey === cKey) return true;

    const cleanStr = (s: string) =>
      (s || "")
        .toLowerCase()
        .replace(/\(\d+\)/g, "")
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”]/g, "")
        .trim();

    const normOpt = cleanStr(opt.text);
    const normAns = cleanStr(cId);
    if (normOpt && normAns && (normOpt === normAns || normOpt.includes(normAns) || normAns.includes(normOpt))) {
      return true;
    }

    return false;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const baseName = file.name.replace(/\.[^/.]+$/, "").replace(/_Bank$/, "");
    const generatedId = baseName.toLowerCase().replace(/[^a-z0-9_-]/g, "-");
    const generatedTitle = `Đề Thi Đánh Giá Năng Lực: ${baseName}`;

    setExamId(generatedId);
    setExamTitle(generatedTitle);

    const isMarkdown = file.name.toLowerCase().endsWith(".md");

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const fileContent = event.target?.result as string;

        if (isMarkdown) {
          // Parse Markdown using parseExamMarkdown
          const blocks = parseExamMarkdown(fileContent);
          const flatQuestions: ExtendedImportQuestion[] = [];
          let currentQNum = 1;

          for (const block of blocks) {
            if (block.type === "group") {
              const grpTotal = block.questions.length;
              block.questions.forEach((subQ, sIdx) => {
                flatQuestions.push({
                  id: subQ.id ? `q-${subQ.id}` : `q-grp-${block.group_id}-${sIdx + 1}`,
                  questionNumber: subQ.number || currentQNum++,
                  text: subQ.content,
                  options: subQ.options.map((o, oIdx) => ({
                    id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
                    text: o.text,
                  })),
                  type: subQ.options.length > 0 ? "multiple-choice" : "fill-in-the-blank",
                  correctAnswerId: subQ.correct_option ? (subQ.correct_option.startsWith("opt-") ? subQ.correct_option : `opt-${subQ.correct_option}`) : "",
                  explanation: subQ.explanation,
                  groupId: block.group_id,
                  groupInstruction: block.group_instruction,
                  groupRange: block.group_range,
                  groupOrder: sIdx + 1,
                  groupTotal: grpTotal,
                  isGroup: true,
                  sharedPassage: block.shared_passage,
                });
              });
            } else {
              // Single question
              const single = block.data;
              flatQuestions.push({
                id: single.id ? `q-${single.id}` : `q-${single.number || currentQNum++}`,
                questionNumber: single.number || currentQNum++,
                text: single.content,
                options: single.options.map((o, oIdx) => ({
                  id: `opt-${o.key || String.fromCharCode(65 + oIdx)}`,
                  text: o.text,
                })),
                type: single.options.length > 0 ? "multiple-choice" : "fill-in-the-blank",
                correctAnswerId: single.correct_option ? (single.correct_option.startsWith("opt-") ? single.correct_option : `opt-${single.correct_option}`) : "",
                explanation: single.explanation,
                isGroup: false,
              });
            }
          }

          if (flatQuestions.length > 0) {
            setData({
              id: generatedId,
              title: generatedTitle,
              category: examCategory,
              durationMinutes: duration,
              questions: flatQuestions,
            });
          } else {
            alert("Không tìm thấy câu hỏi hợp lệ trong file Markdown!");
          }
        } else {
          // Parse JSON
          const json = JSON.parse(fileContent);
          let rawList: any[] = [];

          if (Array.isArray(json)) {
            rawList = json;
          } else if (json.questions && Array.isArray(json.questions)) {
            rawList = json.questions;
          } else if (json.sections && Array.isArray(json.sections)) {
            rawList = json.sections.flatMap((s: any) => s.questions || []);
          }

          if (rawList.length > 0) {
            const normalized = rawList.map((q, idx) => normalizeOcrQuestion(q, idx, baseName));
            setData({
              id: generatedId,
              title: generatedTitle,
              category: examCategory,
              durationMinutes: duration,
              questions: normalized,
            });
          } else {
            alert("Lỗi: Không tìm thấy danh sách câu hỏi trong file JSON!");
          }
        }
      } catch (err) {
        alert("Lỗi: File tải lên không đúng định dạng!");
      }
    };
    reader.readAsText(file);

    // Auto copy images from sourceDir if provided
    if (sourceDir.trim()) {
      setTimeout(async () => {
        try {
          setImageCopyStatus("copying");
          const res = await fetch("/api/admin/copy-images", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sourceDir: sourceDir.trim(),
              examId: baseName,
            }),
          });
          const result = await res.json();
          if (result.success) {
            setImageCopyStatus("done");
            setImagesCopied(result.copied || 0);
          } else {
            setImageCopyStatus("error");
          }
        } catch {
          setImageCopyStatus("error");
        }
      }, 100);
    }
  };

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLDivElement>, qId: string) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const base64Str = event.target?.result as string;
            setData((prev) => {
              if (!prev) return prev;
              const newQuestions = prev.questions.map((q) => {
                if (q.id === qId) {
                  return {
                    ...q,
                    imageUrl: base64Str,
                    needs_manual_image: false,
                  };
                }
                return q;
              });
              return { ...prev, questions: newQuestions };
            });
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  }, []);

  const handleSaveToBank = async () => {
    if (!data || !data.questions) return;
    if (!examId.trim() || !examTitle.trim()) {
      alert("Vui lòng điền đầy đủ Mã Đề (ID) và Tên Đề Thi.");
      return;
    }

    const fullExam: Exam = {
      id: examId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
      title: examTitle.trim(),
      category: examCategory,
      durationMinutes: duration,
      isPublished: true,
      totalQuestions: data.questions.length,
      sections: [
        {
          id: "sec-1",
          title: `Phần thi: ${examTitle}`,
          durationMinutes: duration,
          questions: data.questions.map((q, idx) => ({
            id: q.id || `q-${idx + 1}`,
            questionNumber: idx + 1,
            text: q.text,
            options: q.options,
            type: q.type,
            correctAnswerId: q.correctAnswerId,
            explanation: q.explanation,
            imageUrl: q.imageUrl,
          })),
        },
      ],
    };

    try {
      setSaving(true);
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fullExam),
      });

      if (res.ok) {
        alert("Đã lưu và xuất bản đề thi vào Kho Đề thành công!");
        router.push("/admin/exams");
      } else {
        const err = await res.json();
        alert(`Lỗi: ${err.error || "Không thể lưu đề thi."}`);
      }
    } catch (err) {
      alert("Lỗi kết nối khi lưu đề thi.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveToQuestionBank = async () => {
    if (!data || !data.questions || data.questions.length === 0) return;

    try {
      setSaving(true);
      const payload = data.questions.map((q) => ({
        section: examCategory === "full" ? "quantitative" : examCategory,
        subject: examCategory === "quantitative" ? "Toán học" : examCategory === "qualitative" ? "Ngữ văn" : examCategory === "english" ? "Tiếng Anh" : "Khoa học",
        type: q.type || "multiple-choice",
        text: q.text,
        options: q.options,
        correctAnswerId: q.correctAnswerId || "",
        explanation: q.explanation,
        imageUrl: q.imageUrl,
        groupId: q.groupId,
        groupInstruction: q.groupInstruction,
        groupRange: q.groupRange,
        groupOrder: q.groupOrder,
        groupTotal: q.groupTotal,
        isGroup: q.isGroup,
        sharedPassage: q.sharedPassage,
        source: examTitle,
      }));

      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();

      if (res.ok && resData.success) {
        alert(`Đã nạp thành công ${resData.addedCount} câu hỏi (kèm chùm câu hỏi) vào Ngân Hàng Câu Hỏi Tổng!`);
        router.push("/admin/questions");
      } else {
        alert(`Lỗi: ${resData.error || "Không thể nạp vào ngân hàng câu hỏi."}`);
      }
    } catch (err) {
      alert("Lỗi kết nối khi nạp câu hỏi vào ngân hàng.");
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FINAL_${fileName || "exam.json"}`;
    a.click();
  };

  // Gom các câu hỏi thuộc cùng chùm thành 1 Box duy nhất trong trang preview
  const displayBlocks = useMemo(() => {
    if (!data || !data.questions) return [];
    const blocks: ImportDisplayBlock[] = [];
    const groupMap = new Map<string, ImportGroupBlock>();

    for (const q of data.questions) {
      if (q.groupId && (q.isGroup || q.sharedPassage)) {
        let existing = groupMap.get(q.groupId);
        if (!existing) {
          existing = {
            type: "group",
            groupId: q.groupId,
            groupInstruction: q.groupInstruction,
            sharedPassage: q.sharedPassage,
            questions: [],
          };
          groupMap.set(q.groupId, existing);
          blocks.push(existing);
        }
        existing.questions.push(q);
      } else {
        blocks.push({
          type: "single",
          question: q,
        });
      }
    }

    groupMap.forEach((grp) => {
      grp.questions.sort((a, b) => (a.groupOrder || 0) - (b.groupOrder || 0));
    });

    return blocks;
  }, [data]);

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/exams"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Kiểm Duyệt & Nhập Liệu OCR / Markdown
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Hỗ trợ tải file JSON và file Markdown (<code>_Bank.md</code>), tự động tách chùm câu hỏi và nạp vào Ngân Hàng Tổng.
            </p>
          </div>
        </div>

        {data && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <FileDown className="w-4 h-4" /> Tải JSON
            </button>

            <button
              type="button"
              onClick={handleSaveToQuestionBank}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black shadow-xs hover:shadow transition-all disabled:opacity-50 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              {saving ? "Đang nạp..." : "Nạp vào Ngân Hàng Tổng"}
            </button>

            <button
              type="button"
              onClick={handleSaveToBank}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs hover:shadow transition-all disabled:opacity-50 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              {saving ? "Đang lưu..." : "Lưu thành Đề Riêng"}
            </button>
          </div>
        )}
      </div>

      {/* Upload Zone */}
      {!data && (
        <div className="border-2 border-dashed border-slate-300 rounded-3xl p-12 text-center bg-white shadow-xs space-y-6">
          <div>
            <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">Tải lên file Markdown (.md) hoặc JSON (.json)</h3>
            <p className="text-xs text-slate-500 mb-6 max-w-md mx-auto leading-relaxed">
              Hỗ trợ cấu trúc <code>_Bank.md</code> (có chùm câu hỏi <code>:::question-group</code>) hoặc file JSON từ script OCR.
            </p>
            <input
              type="file"
              accept=".json,.md"
              onChange={handleFileUpload}
              className="block w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer mx-auto max-w-xs"
            />
          </div>

          {/* Source directory for auto image copy */}
          <div className="max-w-lg mx-auto text-left">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              📁 Thư mục nguồn chứa ảnh đồ thị (tùy chọn)
            </label>
            <input
              type="text"
              value={sourceDir}
              onChange={(e) => setSourceDir(e.target.value)}
              placeholder={`Ví dụ: E:\\testcapture\\Trich_Xuat_De_Thi_AI\\Tư duy định lượng\\De_0006`}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Nhập đường dẫn thư mục chứa đề thi (thư mục chứa file JSON/MD và thư mục Images/). Hệ thống sẽ tự động copy ảnh vào web khi tải file.
            </p>
          </div>
        </div>
      )}

      {/* Image copy status banner */}
      {data && imageCopyStatus !== "idle" && (
        <div className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
          imageCopyStatus === "copying" ? "bg-blue-50 text-blue-700 border border-blue-200" :
          imageCopyStatus === "done" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
          "bg-rose-50 text-rose-700 border border-rose-200"
        }`}>
          {imageCopyStatus === "copying" && <span className="animate-spin">⏳</span>}
          {imageCopyStatus === "done" && <CheckCircle2 className="w-4 h-4" />}
          {imageCopyStatus === "error" && <AlertTriangle className="w-4 h-4" />}
          {imageCopyStatus === "copying" && "Đang copy ảnh đồ thị vào thư mục web..."}
          {imageCopyStatus === "done" && `Đã copy ${imagesCopied} ảnh đồ thị vào web thành công — ảnh sẽ hiển thị ngay trong đề thi!`}
          {imageCopyStatus === "error" && "Không tìm thấy thư mục ảnh hoặc lỗi copy — bạn có thể dán ảnh thủ công (Ctrl+V)"}
        </div>
      )}

      {/* Editing & Reviewing Panel */}
      {data && (
        <div className="space-y-6">
          {/* Metadata Setting Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mã Đề (ID):
              </label>
              <input
                type="text"
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Tên Đề Thi:
              </label>
              <input
                type="text"
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phân Loại Phần Thi:
              </label>
              <select
                value={examCategory}
                onChange={(e) => setExamCategory(e.target.value as ExamCategory)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="quantitative">Định lượng (Toán)</option>
                <option value="qualitative">Định tính (Văn)</option>
                <option value="science">Khoa học</option>
                <option value="english">Tiếng Anh</option>
                <option value="full">Đề thi Full HSA</option>
              </select>
            </div>
          </div>

          {/* Questions Review List */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Danh Sách Câu Hỏi Đã Bóc Tách ({data.questions.length} câu)
              </h2>
            </div>

            {displayBlocks.map((block, bIdx) => {
              // 1. TRƯỜNG HỢP: CHÙM CÂU HỎI (HIỂN THỊ TRONG 1 BOX DUY NHẤT VỚI BÀI ĐỌC Ở ĐẦU)
              if (block.type === "group") {
                return (
                  <div
                    key={`import-group-${block.groupId || bIdx}`}
                    className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-purple-300 shadow-sm space-y-6 bg-gradient-to-b from-purple-50/20 to-white font-sans"
                  >
                    {/* Header Chùm */}
                    <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider bg-purple-600 text-white shadow-xs">
                          <Layers className="w-4 h-4" />
                          Chùm Câu Hỏi Đọc Hiểu ({block.questions.length} câu con)
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-mono font-bold">
                          Mã: {block.groupId}
                        </span>
                      </div>
                    </div>

                    {/* Bài Đọc Hiểu / Dữ Kiện Chung */}
                    {block.sharedPassage && (
                      <div className="p-5 bg-purple-50/80 rounded-2xl border border-purple-200 text-sm space-y-2">
                        <div className="flex items-center gap-2 text-purple-950 font-bold text-xs uppercase tracking-wider">
                          <BookOpen className="w-4 h-4 text-purple-600" />
                          <span>{block.groupInstruction || "Dữ kiện / Bài đọc hiểu chung của chùm:"}</span>
                        </div>
                        <div className="prose prose-purple prose-sm max-w-none text-slate-800 leading-relaxed font-sans font-normal">
                          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                            {block.sharedPassage}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}

                    {/* Danh Sách Các Câu Hỏi Con Trong Chùm */}
                    <div className="space-y-4 pt-1">
                      <h4 className="text-xs font-black text-purple-900 uppercase tracking-wider">
                        ✍️ Các câu hỏi con thuộc chùm ({block.questions.length} câu):
                      </h4>

                      {block.questions.map((q, qIdx) => (
                        <div
                          key={`import-sub-q-${q.id || qIdx}`}
                          className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-3 hover:border-purple-300 transition-all font-sans"
                        >
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <span className="font-black text-xs text-purple-700 bg-purple-100 px-2.5 py-1 rounded-lg">
                              Câu {q.questionNumber || qIdx + 1} (Câu con {q.groupOrder || qIdx + 1}/{block.questions.length})
                            </span>

                            {q.needs_manual_image ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                                <AlertTriangle className="w-3.5 h-3.5" /> Cần dán ảnh
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Đầy đủ
                              </span>
                            )}
                          </div>

                          {/* Nội dung câu hỏi con */}
                          <div className="prose prose-slate prose-sm max-w-none text-slate-900 font-medium leading-relaxed font-sans">
                            <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                              {q.text}
                            </ReactMarkdown>
                          </div>

                          {/* Dán ảnh đồ thị nếu có */}
                          {q.needs_manual_image && (
                            <div
                              tabIndex={0}
                              onPaste={(e) => handlePaste(e, q.id)}
                              className="p-6 border-2 border-dashed border-amber-300 bg-amber-50/50 rounded-2xl text-center cursor-pointer hover:bg-amber-100/50 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors my-2"
                            >
                              <ImageIcon className="w-6 h-6 text-amber-500 mx-auto mb-1.5" />
                              <p className="text-xs font-bold text-amber-900 mb-1">
                                Click vào đây và ấn <kbd className="bg-white px-2 py-0.5 rounded border border-amber-200 font-mono text-[11px] shadow-xs">Ctrl + V</kbd> để dán ảnh
                              </p>
                            </div>
                          )}

                          {q.imageUrl && (
                            <div className="my-2 p-2 bg-slate-50 border border-slate-200 rounded-xl inline-block max-w-md">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={q.imageUrl} alt="Đồ thị" className="w-full h-auto rounded-lg" />
                            </div>
                          )}

                          {/* Các phương án A, B, C, D */}
                          {q.options && q.options.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                              {q.options.map((opt, oIdx) => {
                                const isCorrect = isOptionCorrect(opt, q);
                                return (
                                  <div
                                    key={`q-${q.id}-opt-${opt.id || oIdx}`}
                                    className={`p-3 border rounded-xl flex items-center gap-2 text-xs transition-all ${
                                      isCorrect
                                        ? "border-emerald-400 bg-emerald-50 ring-1 ring-emerald-200 font-semibold"
                                        : "border-slate-200 bg-slate-50/60 font-normal"
                                    }`}
                                  >
                                    <span className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[10px] shrink-0 ${
                                      isCorrect ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"
                                    }`}>
                                      {String.fromCharCode(65 + oIdx)}
                                    </span>
                                    <div className={`prose prose-xs max-w-none font-sans ${
                                      isCorrect ? "text-emerald-900" : "text-slate-700"
                                    }`}>
                                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                        {opt.text}
                                      </ReactMarkdown>
                                    </div>
                                    {isCorrect && (
                                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-auto" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Điền số */}
                          {(!q.options || q.options.length === 0) && q.correctAnswerId && (
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="font-bold text-emerald-800">Đáp án đúng:</span>
                              <span className="font-mono font-black text-emerald-700">{q.correctAnswerId}</span>
                            </div>
                          )}

                          {/* Lời giải chi tiết */}
                          {q.explanation && (
                            <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-xs font-sans">
                              <span className="font-extrabold text-blue-700 block mb-1">💡 Lời giải chi tiết:</span>
                              <div className="prose prose-slate prose-xs max-w-none text-slate-700 leading-relaxed font-sans">
                                <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                  {q.explanation}
                                </ReactMarkdown>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              // 2. TRƯỜNG HỢP: CÂU HỎI ĐƠN LẺ
              const q = block.question;
              return (
                <div
                  key={`imported-q-${q.id || bIdx}`}
                  className={`bg-white rounded-2xl border p-6 transition-all shadow-xs space-y-3 font-sans ${
                    q.needs_manual_image
                      ? "border-amber-300 ring-2 ring-amber-100 bg-amber-50/10"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="font-extrabold text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
                      Câu {q.questionNumber || bIdx + 1}
                    </span>

                    {q.needs_manual_image ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                        <AlertTriangle className="w-3.5 h-3.5" /> Có đồ thị / Cần dán ảnh
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đầy đủ nội dung
                      </span>
                    )}
                  </div>

                  {/* Question Text */}
                  <div className="prose prose-slate prose-sm max-w-none text-slate-800 text-sm font-sans leading-relaxed">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                      {q.text}
                    </ReactMarkdown>
                  </div>

                  {/* Paste Area for Images */}
                  {q.needs_manual_image && (
                    <div
                      tabIndex={0}
                      onPaste={(e) => handlePaste(e, q.id)}
                      className="p-8 border-2 border-dashed border-amber-300 bg-amber-50/50 rounded-2xl text-center cursor-pointer hover:bg-amber-100/50 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors my-3"
                    >
                      <ImageIcon className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                      <p className="text-xs font-bold text-amber-900 mb-1">
                        Click vào đây và ấn <kbd className="bg-white px-2 py-0.5 rounded border border-amber-200 font-mono text-[11px] shadow-xs">Ctrl + V</kbd> để dán ảnh đồ thị
                      </p>
                      <p className="text-[11px] text-amber-700">Dùng Snipping Tool (Win+Shift+S) để cắt riêng hình vẽ rồi dán vào đây.</p>
                    </div>
                  )}

                  {/* Pasted Image Preview */}
                  {q.imageUrl && (
                    <div className="my-3 p-3 bg-slate-50 border border-slate-200 rounded-xl inline-block max-w-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={q.imageUrl} alt="Đồ thị" className="w-full h-auto rounded-lg" />
                    </div>
                  )}

                  {/* Options List */}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-3">
                      {q.options.map((opt, oIdx) => {
                        const isCorrect = isOptionCorrect(opt, q);
                        return (
                          <div
                            key={`q-${q.id}-opt-${opt.id || oIdx}`}
                            className={`p-3 border rounded-xl flex items-center gap-2 text-xs transition-all ${
                              isCorrect
                                ? "border-emerald-400 bg-emerald-50 ring-1 ring-emerald-200 font-semibold"
                                : "border-slate-200 bg-slate-50/60 font-normal"
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[10px] shrink-0 ${
                              isCorrect ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"
                            }`}>
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <div className={`prose prose-xs max-w-none font-sans ${
                              isCorrect ? "text-emerald-900 font-semibold" : "text-slate-700"
                            }`}>
                              <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                {opt.text}
                              </ReactMarkdown>
                            </div>
                            {isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-auto" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Fill-in-blank answer key */}
                  {(!q.options || q.options.length === 0) && q.correctAnswerId && (
                    <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-300 rounded-xl text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="font-bold text-emerald-800">Đáp án đúng:</span>
                      <span className="font-mono font-black text-emerald-700">{q.correctAnswerId}</span>
                    </div>
                  )}

                  {/* Lời giải chi tiết */}
                  {q.explanation && (
                    <div className="mt-3 p-4 bg-blue-50/60 border border-blue-100 rounded-xl font-sans">
                      <div className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700 mb-1.5">
                        <span>💡</span>
                        <span>Lời giải chi tiết:</span>
                      </div>
                      <div className="prose prose-slate prose-xs max-w-none text-slate-700 leading-relaxed font-sans">
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                          {q.explanation}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
