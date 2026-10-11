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
  BookOpen,
  Trash2,
  Edit3,
  Sparkles,
  Check
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { Exam, ExamCategory, Question, Context } from "@/types/exam";
import { parseExamMarkdown } from "@/lib/markdownParser";
import { preprocessLatex } from "@/lib/latexHelper";
import { QuestionEditModal } from "@/components/admin/QuestionEditModal";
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
  contexts?: Context[];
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

  // Edit Question Modal state
  const [editingQuestion, setEditingQuestion] = useState<ExtendedImportQuestion | null>(null);

  // Helper to resolve image path from extractor JSON
  const resolveImportImagePath = (imgPath?: string, currentExamId?: string): string | undefined => {
    if (!imgPath || typeof imgPath !== "string") return undefined;
    const trimmed = imgPath.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:") || trimmed.startsWith("/")) {
      return trimmed;
    }
    if (trimmed.startsWith("Images/")) {
      return `/${trimmed}`;
    }
    // Bare filename like "page_0005_BEMPK0003_fig_1.png" -> "/Images/page_0005_BEMPK0003_fig_1.png"
    return `/Images/${trimmed}`;
  };

  // Normalizer: Converts raw AI OCR / QII Extractor questions into standard web Question objects
  const normalizeOcrQuestion = (
    raw: any,
    index: number,
    currentExamId: string,
    contextLookup?: Map<string, string>
  ): ExtendedImportQuestion => {
    const rawType = String(raw.type || "").toLowerCase();
    const isFillInTheBlank =
      rawType.includes("điền") ||
      rawType === "fill-in-the-blank" ||
      rawType === "short_answer" ||
      !raw.options ||
      !Array.isArray(raw.options) ||
      raw.options.length === 0;

    const options = isFillInTheBlank
      ? undefined
      : raw.options.map((opt: any, oIdx: number) => {
          const key = opt.key || opt.label || opt.id || String.fromCharCode(65 + oIdx);
          const optImg = resolveImportImagePath(opt.imageUrl || opt.image, currentExamId);
          return {
            id: `opt-${String(key).replace(/^opt-/i, "").trim()}`,
            text: preprocessLatex(opt.text || opt.content || ""),
            imageUrl: optImg,
          };
        });

    let rawCorrect = raw.correct_option || raw.correctAnswerId || raw.answer || "";
    let correctAnswerId = String(rawCorrect).trim();
    if (!isFillInTheBlank && correctAnswerId && !correctAnswerId.startsWith("opt-")) {
      correctAnswerId = `opt-${correctAnswerId}`;
    }

    // Support "question" (QII Extractor), "content", and "text"
    let content = preprocessLatex(raw.question || raw.content || raw.text || "");
    if (content.includes("](Images/")) {
      content = content.replace(/\]\(Images\//g, `](/Images/`);
    }

    // Support "solution" (QII Extractor) and "explanation"
    let explanation = preprocessLatex(raw.solution || raw.explanation || "");
    if (explanation.includes("](Images/")) {
      explanation = explanation.replace(/\]\(Images\//g, `](/Images/`);
    }

    // Resolve stem image (_images[0] or imageUrl) and solution image (_solution_images[0] or keyImageUrl)
    const rawStemImage =
      raw.imageUrl ||
      (Array.isArray(raw._images) && raw._images.length > 0 ? raw._images[0] : undefined);
    const rawSolutionImage =
      raw.keyImageUrl ||
      (Array.isArray(raw._solution_images) && raw._solution_images.length > 0
        ? raw._solution_images[0]
        : undefined);

    const resolvedImageUrl = resolveImportImagePath(rawStemImage, currentExamId);
    const resolvedKeyImageUrl = resolveImportImagePath(rawSolutionImage, currentExamId);

    const hasImageMention =
      content.includes("hình vẽ bên") ||
      content.includes("như hình vẽ") ||
      content.includes("đồ thị như hình");
    const needsImage =
      raw.needs_manual_image ??
      (hasImageMention && !resolvedImageUrl && !content.includes("!["));

    const rawGroupId = raw.groupId || raw.group_id || undefined;
    const groupInstruction = raw.groupInstruction || raw.group_instruction || undefined;
    const groupRange = raw.groupRange || raw.group_range || undefined;
    const groupOrder = raw.groupOrder || raw.group_order || undefined;
    const groupTotal = raw.groupTotal || raw.group_total || undefined;
    const isGroup = Boolean(raw.isGroup ?? raw.is_group ?? (rawGroupId != null));

    let sharedPassage =
      raw.sharedPassage ||
      raw.shared_passage ||
      (raw.contextId && contextLookup ? contextLookup.get(raw.contextId) : undefined) ||
      undefined;

    if (sharedPassage) {
      sharedPassage = preprocessLatex(sharedPassage);
      if (sharedPassage.includes("](Images/")) {
        sharedPassage = sharedPassage.replace(/\]\(Images\//g, `](/Images/`);
      }
    }

    // Tự động gán groupId nếu có contextId hoặc có sharedPassage
    let groupId = rawGroupId;
    if (!groupId && raw.contextId) {
      groupId = String(raw.contextId).replace(/^ctx-/, "");
    }

    return {
      id: raw.id ? String(raw.id) : `q-${raw.number || index + 1}`,
      questionNumber: raw.number || raw.questionNumber || index + 1,
      text: content,
      options,
      type: isFillInTheBlank ? "fill-in-the-blank" : "multiple-choice",
      correctAnswerId,
      explanation,
      needs_manual_image: Boolean(needsImage),
      imageUrl: resolvedImageUrl,
      keyImageUrl: resolvedKeyImageUrl,
      contextId: raw.contextId || (groupId ? `ctx-${groupId}` : undefined),
      groupId,
      groupInstruction,
      groupRange,
      groupOrder,
      groupTotal,
      isGroup,
      sharedPassage,
      subject: raw.subject || undefined,
    };
  };

  // Hàm kiểm tra phương án có phải đáp án đúng không (Khắc phục lỗi tick nhiều đáp án khi text trùng substring)
  const isOptionCorrect = (opt: { id: string; text: string }, q: ExtendedImportQuestion): boolean => {
    if (!q.correctAnswerId) return false;
    const cId = q.correctAnswerId.trim();
    if (opt.id === cId) return true;
    if (opt.id.toLowerCase() === cId.toLowerCase()) return true;

    const optKey = opt.id.replace(/^opt-/, "").trim().toUpperCase();
    const cKey = cId.replace(/^opt-/, "").trim().toUpperCase();
    if (optKey.length === 1 && cKey.length === 1 && optKey === cKey) return true;

    // So sánh chuỗi chính xác (Strict Exact Match, KHÔNG dùng includes để tránh trùng lặp đáp án con)
    const cleanStr = (s: string) =>
      (s || "")
        .toLowerCase()
        .replace(/\(\d+\)/g, "")
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    const normOpt = cleanStr(opt.text);
    const normAns = cleanStr(cId);
    if (normOpt && normAns && normOpt === normAns) {
      return true;
    }

    return false;
  };

  // Helper kiểm tra câu hỏi rỗng hoặc lỗi nội dung
  const checkQuestionHealth = (q: ExtendedImportQuestion): { isEmpty: boolean; reason?: string } => {
    const text = (q.text || "").trim();
    if (text.length < 5) {
      return { isEmpty: true, reason: "Đề bài bị rỗng hoặc quá ngắn (< 5 ký tự)" };
    }
    if (q.type === "multiple-choice" && (!q.options || q.options.length < 2)) {
      return { isEmpty: true, reason: "Thiếu các lựa chọn A, B, C, D" };
    }
    return { isEmpty: false };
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
              });
            }
          }

          setData({
            id: generatedId,
            title: generatedTitle,
            category: examCategory,
            durationMinutes: duration,
            questions: flatQuestions,
          });
        } else {
          // Parse JSON
          const raw = JSON.parse(fileContent);

          const detectedId = raw.id || raw.exam_id || generatedId;
          const detectedTitle = raw.title || generatedTitle;
          const detectedCategory: ExamCategory = raw.category || examCategory;
          const detectedDuration = raw.durationMinutes || duration;

          setExamId(detectedId);
          setExamTitle(detectedTitle);
          if (raw.category) setExamCategory(detectedCategory);
          if (raw.durationMinutes) setDuration(detectedDuration);

          let rawList: any[] = [];
          const contextLookup = new Map<string, string>();
          const existingContexts: Context[] = [];

          if (Array.isArray(raw)) {
            rawList = raw;
          } else if (raw.questions && Array.isArray(raw.questions)) {
            rawList = raw.questions;
          } else if (raw.sections && Array.isArray(raw.sections)) {
            for (const s of raw.sections) {
              if (s.contexts && Array.isArray(s.contexts)) {
                existingContexts.push(...s.contexts);
                s.contexts.forEach((c: Context) => {
                  if (c.id && c.text) contextLookup.set(c.id, c.text);
                });
              }
              if (s.questions && Array.isArray(s.questions)) {
                rawList.push(...s.questions);
              }
            }
          }

          if (rawList.length > 0) {
            const normalized = rawList.map((q: any, idx: number) =>
              normalizeOcrQuestion(q, idx, detectedId, contextLookup)
            );
            setData({
              id: detectedId,
              title: detectedTitle,
              category: detectedCategory,
              durationMinutes: detectedDuration,
              questions: normalized,
              contexts: existingContexts.length > 0 ? existingContexts : undefined,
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

  // Chọn đáp án đúng thủ công bằng cách bấm trực tiếp vào phương án A, B, C, D
  const handleSetCorrectAnswer = (questionId: string, optionId: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const newQuestions = prev.questions.map((q) => {
        if (q.id === questionId) {
          return {
            ...q,
            correctAnswerId: optionId,
          };
        }
        return q;
      });
      return { ...prev, questions: newQuestions };
    });
  };

  // Xóa thủ công 1 câu hỏi khỏi danh sách import
  const handleDeleteQuestion = (questionId: string) => {
    setData((prev) => {
      if (!prev) return prev;
      const newQuestions = prev.questions
        .filter((q) => q.id !== questionId)
        .map((q, idx) => ({ ...q, questionNumber: idx + 1 }));
      return { ...prev, questions: newQuestions };
    });
  };

  // Tự động loại bỏ toàn bộ câu hỏi rỗng/không hợp lệ
  const handleAutoPurgeInvalidQuestions = () => {
    if (!data || !data.questions) return;
    const beforeCount = data.questions.length;
    const validQuestions = data.questions.filter((q) => !checkQuestionHealth(q).isEmpty);
    const removedCount = beforeCount - validQuestions.length;

    if (removedCount === 0) {
      alert("Tất cả câu hỏi đều hợp lệ, không có câu hỏi rỗng nào cần loại bỏ.");
      return;
    }

    const renumbered = validQuestions.map((q, idx) => ({
      ...q,
      questionNumber: idx + 1,
    }));

    setData({
      ...data,
      questions: renumbered,
    });

    alert(`Đã tự động loại bỏ ${removedCount} câu hỏi rỗng/lỗi khỏi đề thi!`);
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

  // Lưu thành Đề Thi Riêng (tự động lọc bỏ các câu rỗng)
  const handleSaveToBank = async () => {
    if (!data || !data.questions) return;
    if (!examId.trim() || !examTitle.trim()) {
      alert("Vui lòng điền đầy đủ Mã Đề (ID) và Tên Đề Thi.");
      return;
    }

    // Tự động loại bỏ câu hỏi rỗng khi lưu
    const validQuestions = data.questions.filter((q) => !checkQuestionHealth(q).isEmpty);

    if (validQuestions.length === 0) {
      alert("Lỗi: Toàn bộ danh sách câu hỏi đều rỗng, không thể lưu!");
      return;
    }

    // 1. Thu thập tất cả các ngữ cảnh / bài đọc hiểu chung từ các câu hỏi chùm
    const contextsMap = new Map<string, { id: string; text: string; imageUrl?: string }>();

    // Giữ lại contexts có sẵn từ file import nếu có
    if (data.contexts && Array.isArray(data.contexts)) {
      data.contexts.forEach((c) => {
        if (c.id && c.text) contextsMap.set(c.id, c);
      });
    }

    // Thu thập từ các câu hỏi có groupId và sharedPassage
    validQuestions.forEach((q) => {
      const ctxId = q.groupId ? `ctx-${q.groupId}` : q.contextId;
      if (ctxId && q.sharedPassage) {
        if (!contextsMap.has(ctxId)) {
          contextsMap.set(ctxId, {
            id: ctxId,
            text: q.groupInstruction
              ? `**${q.groupInstruction}**\n\n${q.sharedPassage}`
              : q.sharedPassage,
          });
        }
      }
    });
    const contexts = Array.from(contextsMap.values());

    const fullExam: Exam = {
      id: examId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-"),
      title: examTitle.trim(),
      category: examCategory,
      durationMinutes: duration,
      isPublished: true,
      totalQuestions: validQuestions.length,
      sections: [
        {
          id: "sec-1",
          title: `Phần thi: ${examTitle}`,
          durationMinutes: duration,
          contexts: contexts.length > 0 ? contexts : undefined,
          questions: validQuestions.map((q, idx) => ({
            id: q.id || `q-${idx + 1}`,
            questionNumber: idx + 1,
            text: q.text,
            options: q.options,
            type: q.type,
            correctAnswerId: q.correctAnswerId,
            explanation: q.explanation,
            imageUrl: q.imageUrl,
            keyImageUrl: q.keyImageUrl,
            contextId: q.groupId ? `ctx-${q.groupId}` : (q.contextId || undefined),
            subject: q.subject,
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

      const result = await res.json();
      if (res.ok && result.success) {
        alert(`Đã lưu thành công đề thi [${examTitle}] với ${validQuestions.length} câu hỏi hợp lệ!`);
        router.push("/admin/exams");
      } else {
        alert(result.error || "Không thể lưu đề thi.");
      }
    } catch {
      alert("Lỗi kết nối khi lưu đề thi.");
    } finally {
      setSaving(false);
    }
  };

  // Nạp vào Ngân Hàng Câu Hỏi Tổng (tự động lọc bỏ các câu rỗng)
  const handleSaveToQuestionBank = async () => {
    if (!data || !data.questions) return;

    // Tự động lọc bỏ câu hỏi rỗng
    const validQuestions = data.questions.filter((q) => !checkQuestionHealth(q).isEmpty);

    if (validQuestions.length === 0) {
      alert("Lỗi: Không có câu hỏi hợp lệ nào để nạp vào ngân hàng tổng!");
      return;
    }

    const bankQuestions = validQuestions.map((q) => {
      let section: any = examCategory;
      if (examCategory === "full") section = "quantitative";

      return {
        id: `bq-${examId || "imp"}-${q.id}`,
        section,
        subject: examCategory === "quantitative" ? "Toán học" : examCategory === "qualitative" ? "Ngữ văn" : examCategory === "english" ? "Tiếng Anh" : "Khoa học",
        type: q.type,
        text: q.text,
        options: q.options,
        correctAnswerId: q.correctAnswerId || "",
        explanation: q.explanation,
        imageUrl: q.imageUrl,
        keyImageUrl: q.keyImageUrl,
        groupId: q.groupId,
        groupInstruction: q.groupInstruction,
        groupRange: q.groupRange,
        groupOrder: q.groupOrder,
        groupTotal: q.groupTotal,
        isGroup: q.isGroup,
        sharedPassage: q.sharedPassage,
        source: examTitle || "Đề import thủ công",
      };
    });

    try {
      setSaving(true);
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: bankQuestions }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        alert(`Đã nạp thành công ${result.addedCount} câu hỏi hợp lệ vào Ngân Hàng Câu Hỏi Tập Trung!`);
        router.push("/admin/questions");
      } else {
        alert(result.error || "Không thể nạp vào ngân hàng câu hỏi.");
      }
    } catch {
      alert("Lỗi kết nối khi nạp ngân hàng câu hỏi.");
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${examId || "exam"}_cleaned.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Group display blocks for UI preview
  const displayBlocks = useMemo<ImportDisplayBlock[]>(() => {
    if (!data || !data.questions) return [];
    const blocks: ImportDisplayBlock[] = [];
    const groupMap = new Map<string, ImportGroupBlock>();

    for (const q of data.questions) {
      const gId = q.groupId || q.contextId;
      if (gId) {
        let existing = groupMap.get(gId);
        if (!existing) {
          existing = {
            type: "group",
            groupId: gId,
            groupInstruction: q.groupInstruction,
            sharedPassage: q.sharedPassage,
            questions: [],
          };
          groupMap.set(gId, existing);
          blocks.push(existing);
        } else {
          if (!existing.sharedPassage && q.sharedPassage) {
            existing.sharedPassage = q.sharedPassage;
          }
          if (!existing.groupInstruction && q.groupInstruction) {
            existing.groupInstruction = q.groupInstruction;
          }
        }
        existing.questions.push(q);
      } else {
        blocks.push({
          type: "single",
          question: q,
        });
      }
    }

    return blocks;
  }, [data]);

  // Đếm số lượng câu hỏi rỗng/lỗi
  const invalidCount = useMemo(() => {
    if (!data || !data.questions) return 0;
    return data.questions.filter((q) => checkQuestionHealth(q).isEmpty).length;
  }, [data]);

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <Upload className="w-7 h-7 text-blue-600" />
            Nhập & Chuẩn Hóa Đề Thi AI OCR
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Tự động bóc tách cấu trúc đề thi, tự động loại bỏ câu hỏi rỗng và cho phép sửa đáp án thủ công.
          </p>
        </div>

        {data && (
          <div className="flex flex-wrap items-center gap-2.5">
            {invalidCount > 0 && (
              <button
                type="button"
                onClick={handleAutoPurgeInvalidQuestions}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-black shadow-xs transition-all cursor-pointer animate-pulse"
                title="Tự động xóa các câu hỏi bị rỗng"
              >
                <Trash2 className="w-4 h-4" /> Loại bỏ {invalidCount} câu rỗng
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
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
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs hover:shadow transition-all disabled:opacity-50 cursor-pointer"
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

      {/* Editing & Reviewing Panel */}
      {data && (
        <div className="space-y-6">
          {/* Status Warning Banner if invalid questions exist */}
          {invalidCount > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-amber-900">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                <span>Phát hiện <strong>{invalidCount}</strong> câu hỏi bị rỗng hoặc thiếu nội dung trong file tải lên.</span>
              </div>
              <button
                type="button"
                onClick={handleAutoPurgeInvalidQuestions}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-xs transition-colors cursor-pointer shrink-0"
              >
                Tự động xóa {invalidCount} câu rỗng
              </button>
            </div>
          )}

          {/* Metadata Setting Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Mã Đề (ID):
              </label>
              <input
                type="text"
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold"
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
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phân Loại Phần Thi:
              </label>
              <select
                value={examCategory}
                onChange={(e) => setExamCategory(e.target.value as ExamCategory)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Danh Sách Câu Hỏi ({data.questions.length} câu)
              </h2>
              <span className="text-xs text-slate-500 italic">
                💡 Mẹo: Bạn có thể bấm trực tiếp vào đáp án A, B, C, D để đổi đáp án đúng thủ công.
              </span>
            </div>

            {displayBlocks.map((block, bIdx) => {
              // 1. TRƯỜNG HỢP: CHÙM CÂU HỎI
              if (block.type === "group") {
                return (
                  <div
                    key={`import-group-${block.groupId || bIdx}`}
                    className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-purple-300 shadow-xs space-y-6 bg-gradient-to-b from-purple-50/20 to-white font-sans"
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
                        <div className="prose prose-purple prose-sm max-w-none text-slate-800 leading-relaxed font-sans font-normal whitespace-pre-line">
                          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                            {preprocessLatex(block.sharedPassage)}
                          </ReactMarkdown>
                        </div>
                      </div>
                    )}

                    {/* Danh Sách Các Câu Hỏi Con Trong Chùm */}
                    <div className="space-y-4 pt-1">
                      {block.questions.map((q, qIdx) => {
                        const health = checkQuestionHealth(q);

                        return (
                          <div
                            key={`import-sub-q-${q.id || qIdx}`}
                            className={`p-5 rounded-2xl bg-white border shadow-2xs space-y-3 transition-all font-sans ${
                              health.isEmpty ? "border-rose-400 bg-rose-50/20" : "border-slate-200/90 hover:border-purple-300"
                            }`}
                          >
                            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                              <div className="flex items-center gap-2">
                                <span className="font-black text-xs text-purple-700 bg-purple-100 px-2.5 py-1 rounded-lg">
                                  Câu {q.questionNumber || qIdx + 1}
                                </span>

                                {health.isEmpty ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                                    <AlertTriangle className="w-3.5 h-3.5" /> {health.reason || "Lỗi rỗng nội dung"}
                                  </span>
                                ) : q.needs_manual_image ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                                    <AlertTriangle className="w-3.5 h-3.5" /> Cần dán ảnh
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3.5 h-3.5" /> Đầy đủ
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteQuestion(q.id)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                  title="Xóa câu này"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Nội dung câu hỏi con */}
                            <div className="prose prose-slate prose-sm max-w-none text-slate-900 font-medium leading-relaxed font-sans whitespace-pre-line">
                              <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                {preprocessLatex(q.text || "*(Nội dung câu hỏi rỗng)*")}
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

                            {/* Các phương án A, B, C, D (Cho phép click chọn đáp án đúng) */}
                            {q.options && q.options.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                {q.options.map((opt, oIdx) => {
                                  const isCorrect = isOptionCorrect(opt, q);
                                  return (
                                    <div
                                      key={`q-${q.id}-opt-${opt.id || oIdx}`}
                                      onClick={() => handleSetCorrectAnswer(q.id, opt.id)}
                                      className={`p-3 border rounded-xl flex items-center gap-2 text-xs transition-all cursor-pointer select-none ${
                                        isCorrect
                                          ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200 font-bold"
                                          : "border-slate-200 bg-slate-50/60 hover:bg-slate-100 hover:border-slate-300"
                                      }`}
                                      title="Bấm để đặt làm đáp án đúng"
                                    >
                                      <span className={`w-6 h-6 rounded-full font-bold flex items-center justify-center text-xs shrink-0 ${
                                        isCorrect ? "bg-emerald-600 text-white shadow-xs" : "bg-slate-200 text-slate-700"
                                      }`}>
                                        {String.fromCharCode(65 + oIdx)}
                                      </span>
                                      <div className={`prose prose-xs max-w-none font-sans flex-1 ${
                                        isCorrect ? "text-emerald-950 font-bold" : "text-slate-700"
                                      }`}>
                                        {opt.text && (
                                          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                            {preprocessLatex(opt.text)}
                                          </ReactMarkdown>
                                        )}
                                        {opt.imageUrl && (
                                          <div className="mt-1 p-1 bg-white border border-slate-200 rounded-lg inline-block">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={opt.imageUrl} alt={`Ảnh ${String.fromCharCode(65 + oIdx)}`} className="max-h-24 rounded object-contain" />
                                          </div>
                                        )}
                                      </div>
                                      {isCorrect && (
                                        <Check className="w-4 h-4 text-emerald-600 shrink-0 ml-auto" />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Lời giải chi tiết */}
                            {q.explanation && (
                              <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-xs font-sans">
                                <span className="font-extrabold text-blue-700 block mb-1">💡 Lời giải chi tiết:</span>
                                <div className="prose prose-slate prose-xs max-w-none text-slate-700 leading-relaxed font-sans whitespace-pre-line">
                                  <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                    {preprocessLatex(q.explanation)}
                                  </ReactMarkdown>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              // 2. TRƯỜNG HỢP: CÂU HỎI ĐƠN LẺ
              const singleQ = block.question;
              const health = checkQuestionHealth(singleQ);

              return (
                <div
                  key={`import-single-q-${singleQ.id || bIdx}`}
                  className={`bg-white rounded-3xl p-6 border shadow-xs space-y-4 font-sans transition-all ${
                    health.isEmpty ? "border-rose-400 bg-rose-50/20" : "border-slate-200/90 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-xl">
                        Câu {singleQ.questionNumber || bIdx + 1}
                      </span>

                      {health.isEmpty ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                          <AlertTriangle className="w-3.5 h-3.5" /> {health.reason || "Lỗi rỗng nội dung"}
                        </span>
                      ) : singleQ.needs_manual_image ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                          <AlertTriangle className="w-3.5 h-3.5" /> Cần dán ảnh
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đầy đủ nội dung
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(singleQ.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Xóa câu hỏi này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Nội dung câu hỏi đơn */}
                  <div className="prose prose-slate max-w-none text-slate-900 text-sm sm:text-base font-medium leading-relaxed whitespace-pre-line">
                    <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                      {preprocessLatex(singleQ.text || "*(Nội dung câu hỏi rỗng)*")}
                    </ReactMarkdown>
                  </div>

                  {/* Dán ảnh nếu có */}
                  {singleQ.needs_manual_image && (
                    <div
                      tabIndex={0}
                      onPaste={(e) => handlePaste(e, singleQ.id)}
                      className="p-6 border-2 border-dashed border-amber-300 bg-amber-50/50 rounded-2xl text-center cursor-pointer hover:bg-amber-100/50 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors my-2"
                    >
                      <ImageIcon className="w-6 h-6 text-amber-500 mx-auto mb-1.5" />
                      <p className="text-xs font-bold text-amber-900 mb-1">
                        Click vào đây và ấn <kbd className="bg-white px-2 py-0.5 rounded border border-amber-200 font-mono text-[11px] shadow-xs">Ctrl + V</kbd> để dán ảnh
                      </p>
                    </div>
                  )}

                  {singleQ.imageUrl && (
                    <div className="my-2 p-2 bg-slate-50 border border-slate-200 rounded-xl inline-block max-w-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={singleQ.imageUrl} alt="Đồ thị" className="w-full h-auto rounded-lg" />
                    </div>
                  )}

                  {/* Các phương án A, B, C, D (Cho phép click chọn đáp án đúng thủ công) */}
                  {singleQ.options && singleQ.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {singleQ.options.map((opt, oIdx) => {
                        const isCorrect = isOptionCorrect(opt, singleQ);
                        return (
                          <div
                            key={`single-q-${singleQ.id}-opt-${opt.id || oIdx}`}
                            onClick={() => handleSetCorrectAnswer(singleQ.id, opt.id)}
                            className={`p-3.5 border rounded-2xl flex items-center gap-3 text-xs sm:text-sm transition-all cursor-pointer select-none ${
                              isCorrect
                                ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200 font-bold"
                                : "border-slate-200 bg-slate-50/60 hover:bg-slate-100 hover:border-slate-300"
                            }`}
                            title="Bấm vào đây để chọn làm đáp án đúng"
                          >
                            <span className={`w-7 h-7 rounded-full font-black flex items-center justify-center text-xs shrink-0 ${
                              isCorrect ? "bg-emerald-600 text-white shadow-xs" : "bg-slate-200 text-slate-700"
                            }`}>
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <div className={`prose prose-xs sm:prose-sm max-w-none font-sans flex-1 ${
                              isCorrect ? "text-emerald-950 font-bold" : "text-slate-700"
                            }`}>
                              {opt.text && (
                                <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                                  {preprocessLatex(opt.text)}
                                </ReactMarkdown>
                              )}
                              {opt.imageUrl && (
                                <div className="mt-1 p-1 bg-white border border-slate-200 rounded-lg inline-block">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img src={opt.imageUrl} alt={`Ảnh ${String.fromCharCode(65 + oIdx)}`} className="max-h-24 rounded object-contain" />
                                </div>
                              )}
                            </div>
                            {isCorrect && (
                              <Check className="w-5 h-5 text-emerald-600 shrink-0 ml-auto" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Đáp án câu điền khuyết */}
                  {singleQ.type === "fill-in-the-blank" && singleQ.correctAnswerId && (
                    <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-900 font-bold">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Đáp số điền khuyết:</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-emerald-300 font-mono text-emerald-800">
                        {singleQ.correctAnswerId}
                      </span>
                    </div>
                  )}

                  {/* Lời giải chi tiết + Ảnh lời giải (_solution_images) */}
                  {(singleQ.explanation || singleQ.keyImageUrl) && (
                    <div className="p-4 bg-blue-50/60 border border-blue-100 rounded-2xl text-xs sm:text-sm font-sans space-y-2.5">
                      <span className="font-extrabold text-blue-700 block">💡 Lời giải chi tiết:</span>
                      {singleQ.explanation && (
                        <div className="prose prose-slate prose-xs sm:prose-sm max-w-none text-slate-700 leading-relaxed font-sans whitespace-pre-line">
                          <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false }]]}>
                            {preprocessLatex(singleQ.explanation)}
                          </ReactMarkdown>
                        </div>
                      )}
                      {singleQ.keyImageUrl && (
                        <div className="pt-1">
                          <span className="text-[11px] font-bold text-slate-500 block mb-1">Hình vẽ lời giải (_solution_images):</span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={singleQ.keyImageUrl}
                            alt="Hình lời giải"
                            className="max-h-56 w-auto rounded-lg border border-blue-200 bg-white p-1.5 object-contain"
                          />
                        </div>
                      )}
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
