"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { BankQuestion, BankSection } from "@/types/questionBank";
import { Option } from "@/types/exam";
import { preprocessLatex } from "@/lib/latexHelper";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import {
  X,
  Save,
  CheckCircle2,
  BookOpen,
  AlertCircle,
  Image as ImageIcon,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  FileImage,
  Key,
  RotateCcw,
  Sparkles,
  Link2,
  HelpCircle,
  Scissors,
} from "lucide-react";
import { ImageCropModal } from "./ImageCropModal";
import { normalizeImageSrc, isRenderableImageSrc } from "@/lib/utils";

function EditModalSafeImg({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  const [errorSrc, setErrorSrc] = useState<string | null>(null);
  const hasError = errorSrc === src;

  if (hasError) {
    return (
      <span className="block py-2 px-3 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-600">
        Không thể tải hình ảnh
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={() => setErrorSrc(src)} className={className} />
  );
}

const editPreviewMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-2 w-full max-w-md">
        <EditModalSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa"}
          className="max-h-56 max-w-full w-auto h-auto rounded-xl object-contain"
        />
      </span>
    );
  },
};

const editPreviewOptionMarkdownComponents = {
  img: ({ src, alt }: React.ImgHTMLAttributes<HTMLImageElement>) => {
    if (typeof src !== "string" || !isRenderableImageSrc(src)) return null;
    return (
      <span className="block my-1.5 w-full max-w-xs">
        <EditModalSafeImg
          src={normalizeImageSrc(src)}
          alt={alt || "Hình minh họa phương án"}
          className="max-h-36 max-w-full w-auto h-auto rounded-lg object-contain"
        />
      </span>
    );
  },
};


interface QuestionEditModalProps {
  question: BankQuestion;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedQuestion: BankQuestion) => void;
}

export function QuestionEditModal({
  question,
  isOpen,
  onClose,
  onSave,
}: QuestionEditModalProps) {
  const [text, setText] = useState(question.text || "");
  const [type, setType] = useState(question.type || "multiple-choice");
  const [section, setSection] = useState(question.section || "quantitative");
  const [subject, setSubject] = useState(question.subject || "Toán học");
  const [topic, setTopic] = useState(question.topic || "");
  const [correctAnswerId, setCorrectAnswerId] = useState(
    question.correctAnswerId || "opt-A"
  );

  const [explanation, setExplanation] = useState(question.explanation || "");
  const [sharedPassage, setSharedPassage] = useState(
    question.sharedPassage || ""
  );
  const [options, setOptions] = useState<Option[]>(
    question.options && question.options.length > 0
      ? question.options
      : [
          { id: "opt-A", text: "" },
          { id: "opt-B", text: "" },
          { id: "opt-C", text: "" },
          { id: "opt-D", text: "" },
        ]
  );

  // Separate image fields: Ảnh đề bài vs Ảnh lời giải (key)
  const [imageUrl, setImageUrl] = useState(question.imageUrl || "");
  const [keyImageUrl, setKeyImageUrl] = useState(question.keyImageUrl || "");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [uploadingQuestionImg, setUploadingQuestionImg] = useState(false);
  const [uploadingKeyImg, setUploadingKeyImg] = useState(false);
  const [croppingTarget, setCroppingTarget] = useState<"question" | "key" | null>(null);


  const questionTextareaRef = useRef<HTMLTextAreaElement>(null);
  const questionImgInputRef = useRef<HTMLInputElement>(null);
  const keyImgInputRef = useRef<HTMLInputElement>(null);

  // Sync state when question prop changes
  useEffect(() => {
    setText(question.text || "");
    setType(question.type || "multiple-choice");
    setSection(question.section || "quantitative");
    setSubject(question.subject || "Toán học");
    setTopic(question.topic || "");
    setCorrectAnswerId(question.correctAnswerId || "opt-A");
    setExplanation(question.explanation || "");
    setSharedPassage(question.sharedPassage || "");

    setOptions(
      question.options && question.options.length > 0
        ? question.options
        : [
            { id: "opt-A", text: "" },
            { id: "opt-B", text: "" },
            { id: "opt-C", text: "" },
            { id: "opt-D", text: "" },
          ]
    );
    setImageUrl(question.imageUrl || "");
    setKeyImageUrl(question.keyImageUrl || "");
    setError(null);
  }, [question.id]);

  const handleOptionTextChange = (id: string, newText: string) => {
    setOptions((prev) =>
      prev.map((opt) => (opt.id === id ? { ...opt, text: newText } : opt))
    );
  };

  // Helper: Chèn công thức Toán nhanh vào vị trí con trỏ trong ô đề bài
  const insertMathSnippet = (snippet: string) => {
    const textarea = questionTextareaRef.current;
    if (!textarea) {
      setText((prev) => prev + snippet);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentText = text;
    const newText =
      currentText.substring(0, start) + snippet + currentText.substring(end);
    setText(newText);
    setTimeout(() => {
      textarea.focus();
      const newCursor = start + snippet.length;
      textarea.setSelectionRange(newCursor, newCursor);
    }, 50);
  };

  // Xử lý file ảnh đề bài
  const handleQuestionImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Chỉ chấp nhận định dạng ảnh (JPG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Dung lượng ảnh tối đa 8MB.");
      return;
    }
    setUploadingQuestionImg(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      setImageUrl(e.target?.result as string);
      setUploadingQuestionImg(false);
    };
    reader.onerror = () => {
      setError("Lỗi khi đọc file ảnh.");
      setUploadingQuestionImg(false);
    };
    reader.readAsDataURL(file);
  };

  // Xử lý file ảnh lời giải / key riêng
  const handleKeyImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Chỉ chấp nhận định dạng ảnh (JPG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Dung lượng ảnh tối đa 8MB.");
      return;
    }
    setUploadingKeyImg(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      setKeyImageUrl(e.target?.result as string);
      setUploadingKeyImg(false);
    };
    reader.onerror = () => {
      setError("Lỗi khi đọc file ảnh key.");
      setUploadingKeyImg(false);
    };
    reader.readAsDataURL(file);
  };

  // Xử lý Paste ảnh từ clipboard (Ctrl+V)
  const handlePasteImage = useCallback(
    (e: React.ClipboardEvent<HTMLDivElement>, target: "question" | "key") => {
      const items = e.clipboardData.items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            if (target === "question") {
              handleQuestionImageFile(file);
            } else {
              handleKeyImageFile(file);
            }
            break;
          }
        }
      }
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!text.trim()) {
      setError("Vui lòng nhập nội dung câu hỏi.");
      return;
    }

    try {
      setSaving(true);
      let cleanText = text.trim();
      const cleanImg = imageUrl.trim();
      const cleanKeyImg = keyImageUrl.trim();

      // If user cleared imageUrl, also ensure no leftover markdown/HTML image remains in text
      if (!cleanImg) {
        cleanText = cleanText
          .replace(/!\[[\s\S]*?\]\([^)]+\)\s*/gi, "")
          .replace(/<img[^>]*\/?>\s*/gi, "")
          .trim();
      }

      const payload: Record<string, any> = {
        text: cleanText,
        type,
        section,
        subject,
        topic: topic.trim() || undefined,
        correctAnswerId: correctAnswerId.trim(),
        explanation: explanation.trim(),

        options: type === "multiple-choice" ? options : undefined,
        imageUrl: cleanImg ? cleanImg : null,
        keyImageUrl: cleanKeyImg ? cleanKeyImg : null,
        sharedPassage:
          question.isGroup || question.groupId ? sharedPassage.trim() : undefined,
      };

      const res = await fetch(`/api/questions/${question.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onSave(data.question);
        onClose();
      } else {
        setError(data.error || "Không thể lưu thay đổi.");
      }
    } catch {
      setError("Lỗi kết nối khi cập nhật câu hỏi.");
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  // Danh sách các phím tắt công thức Toán nhanh
  const mathShortcuts = [
    { label: "a/b", snippet: "$\\frac{a}{b}$", title: "Phân số" },
    { label: "√x", snippet: "$\\sqrt{x}$", title: "Căn bậc hai" },
    { label: "x²", snippet: "$x^2$", title: "Số mũ" },
    { label: "x₁", snippet: "$x_1$", title: "Chỉ số dưới" },
    { label: "Cₙᵏ", snippet: "$\\mathrm{C}_n^k$", title: "Tổ hợp" },
    { label: "Aₙᵏ", snippet: "$\\mathrm{A}_n^k$", title: "Chỉnh hợp" },
    { label: "≤", snippet: "$\\le$", title: "Nhỏ hơn hoặc bằng" },
    { label: "≥", snippet: "$\\ge$", title: "Lớn hơn hoặc bằng" },
    { label: "≠", snippet: "$\\neq$", title: "Khác" },
    { label: "±", snippet: "$\\pm$", title: "Cộng trừ" },
    { label: "Δ", snippet: "$\\Delta$", title: "Delta" },
    { label: "u⃗", snippet: "$\\vec{u}$", title: "Vectơ" },
    { label: "α", snippet: "$\\alpha$", title: "Alpha" },
    { label: "π", snippet: "$\\pi$", title: "Số Pi" },
    {
      label: "{ Hệ phương trình",
      snippet: "\n$$\\begin{cases} x = 1 \\\\ y = 2 \\end{cases}$$\n",
      title: "Hệ phương trình",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[94vh] my-auto">
        {/* ===== MODAL HEADER ===== */}
        <div className="px-6 sm:px-8 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/90 shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
              ✏️ Chỉnh Sửa Câu Hỏi
            </span>
            <span className="font-mono text-xs sm:text-sm text-purple-700 bg-purple-100/90 px-3 py-1 rounded-xl border border-purple-200 font-bold">
              ID: {question.id}
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-700 bg-slate-200/80 px-3 py-1 rounded-xl">
              {question.subject || question.section}
            </span>
            {question.groupId && (
              <span className="text-xs sm:text-sm font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-100">
                Chùm: {question.groupId}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                showPreview
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
              title="Bật/Tắt xem trước KaTeX real-time"
            >
              {showPreview ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{showPreview ? "Xem trước: BẬT" : "Xem trước: TẮT"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* ===== MODAL FORM BODY (All-in-One Scrollable, Generous Fonts) ===== */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-7 custom-scrollbar text-slate-900">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl flex items-center gap-3 font-bold text-sm">
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {/* Phân loại Môn học & Phần thi */}
            <div className="p-4 sm:p-5 rounded-2xl bg-purple-50/70 border border-purple-200 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-black text-purple-950 uppercase tracking-wider">
                  📚 Phân Loại Môn Học:
                </span>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500">Phần thi:</span>
                  <select
                    value={section}
                    onChange={(e) => {
                      const newSec = e.target.value as BankSection;
                      setSection(newSec);
                      if (newSec === "quantitative") setSubject("Toán học");
                      else if (newSec === "qualitative") setSubject("Ngữ văn");
                      else if (newSec === "english") setSubject("Tiếng Anh");
                      else if (newSec === "science") setSubject("Vật lí");
                    }}
                    className="p-2 bg-white border border-purple-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="quantitative">Định lượng (Toán học)</option>
                    <option value="qualitative">Định tính (Ngữ văn)</option>
                    <option value="science">Khoa học (Lý, Hóa, Sinh, Sử, Địa)</option>
                    <option value="english">Ngoại ngữ (Tiếng Anh)</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500">Môn học:</span>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="p-2 bg-white border border-purple-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-purple-500"
                  >
                    {section === "quantitative" && <option value="Toán học">Toán học</option>}
                    {section === "qualitative" && <option value="Ngữ văn">Ngữ văn</option>}
                    {section === "english" && <option value="Tiếng Anh">Tiếng Anh</option>}
                    {section === "science" && (
                      <>
                        <option value="Vật lí">Vật lí</option>
                        <option value="Hóa học">Hóa học</option>
                        <option value="Sinh học">Sinh học</option>
                        <option value="Lịch sử">Lịch sử</option>
                        <option value="Địa lí">Địa lí</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-500">Chuyên đề (Topic):</span>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="VD: Hàm số và Đồ thị, Grammar..."
                    className="p-2 bg-white border border-purple-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 focus:ring-2 focus:ring-purple-500 min-w-[200px]"
                  />
                </div>
              </div>
            </div>


            {/* Bài đọc chung (Nếu câu hỏi thuộc chùm đọc hiểu) */}
            {(question.isGroup || question.groupId) && (
              <div className="space-y-2.5 p-5 bg-purple-50/60 rounded-2xl border border-purple-200">
                <label className="font-extrabold text-purple-950 flex items-center gap-2 uppercase tracking-wider text-xs sm:text-sm">
                  <BookOpen className="w-5 h-5 text-purple-600" /> Văn Bản Bài Đọc Hiểu / Dữ Kiện Chung:
                </label>
                <textarea
                  rows={4}
                  value={sharedPassage}
                  onChange={(e) => setSharedPassage(e.target.value)}
                  placeholder="Nhập nội dung bài đọc hoặc dữ kiện chung của chùm câu hỏi..."
                  className="w-full p-4 bg-white border border-purple-200 rounded-2xl font-sans text-sm sm:text-base focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed text-slate-900"
                />
              </div>
            )}

            {/* ===== KHỐI 1: ĐỀ BÀI & ẢNH MINH HỌA ĐỀ BÀI ===== */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="font-black text-slate-900 uppercase tracking-wider text-xs sm:text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" /> Nội Dung Đề Bài (Hỗ trợ Markdown & LaTeX $...$):
                </label>
                <span className="text-xs text-slate-500 font-semibold">
                  Bấm ký hiệu bên dưới để chèn nhanh vào ô soạn thảo
                </span>
              </div>

              {/* Thanh chèn nhanh ký hiệu Toán (Font to, nút bấm dễ bấm) */}
              <div className="flex items-center gap-1.5 flex-wrap bg-white p-2.5 rounded-2xl border border-slate-200 shadow-2xs">
                <span className="text-xs font-black text-purple-700 mr-1 uppercase">Toán nhanh:</span>
                {mathShortcuts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => insertMathSnippet(item.snippet)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-purple-100 hover:text-purple-800 text-xs sm:text-sm font-mono font-bold text-slate-700 transition-all cursor-pointer shadow-2xs active:scale-95"
                    title={item.title}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Ô soạn thảo đề bài (Font to rõ ràng text-base / text-lg) */}
              <textarea
                ref={questionTextareaRef}
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Nhập nội dung đề bài... Ví dụ: Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông..."
                className="w-full p-4 bg-white border border-slate-300 rounded-2xl font-sans text-base sm:text-[17px] text-slate-900 focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed font-medium"
              />

              {/* KHU VỰC IMPORT ẢNH ĐỀ BÀI THỦ CÔNG */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2">
                    <FileImage className="w-4 h-4 text-blue-600" /> Ảnh Minh Họa Đề Bài (Tải file / Dán Ctrl+V):
                  </span>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setImageUrl("");
                        setText((prev) =>
                          prev
                            .replace(/!\[[\s\S]*?\]\([^)]+\)\s*/gi, "")
                            .replace(/<img[^>]*\/?>\s*/gi, "")
                            .trim()
                        );
                      }}
                      className="text-rose-600 hover:text-rose-700 text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" /> Xóa ảnh đề
                    </button>
                  )}
                </div>

                {!imageUrl ? (
                  <div
                    tabIndex={0}
                    onPaste={(e) => handlePasteImage(e, "question")}
                    className="p-6 border-2 border-dashed border-blue-200 hover:border-blue-400 bg-white rounded-2xl text-center cursor-pointer transition-all space-y-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    onClick={() => questionImgInputRef.current?.click()}
                  >
                    <Upload className="w-8 h-8 text-blue-500 mx-auto" />
                    <p className="text-sm sm:text-base font-bold text-slate-800">
                      Bấm để tải ảnh đề từ máy tính, hoặc nhấn <kbd className="px-2 py-0.5 rounded-md bg-slate-100 border text-xs font-mono font-bold">Ctrl+V</kbd> để dán ảnh trực tiếp
                    </p>
                    <p className="text-xs text-slate-500">Hỗ trợ định dạng JPG, PNG, WEBP (tối đa 8MB)</p>
                    {uploadingQuestionImg && (
                      <p className="text-sm text-blue-600 font-bold animate-pulse">⏳ Đang xử lý ảnh...</p>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-white rounded-2xl border border-blue-200 flex items-center gap-5">
                    {isRenderableImageSrc(imageUrl) ? (
                      <EditModalSafeImg
                        src={normalizeImageSrc(imageUrl)}
                        alt="Ảnh đề bài"
                        className="max-h-48 max-w-[240px] w-auto h-auto rounded-xl object-contain border border-slate-100"
                      />
                    ) : null}
                    <div className="space-y-2.5 flex-1">
                      <p className="text-sm font-bold text-emerald-700">✓ Đã gắn ảnh minh họa đề bài</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setCroppingTarget("question")}
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                          title="Cắt cúp ảnh, loại bỏ chữ thừa dính ở mép trên/dưới"
                        >
                          <Scissors className="w-4 h-4" /> Cắt cúp ảnh (Crop)
                        </button>
                        <button
                          type="button"
                          onClick={() => questionImgInputRef.current?.click()}
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                        >
                          Đổi ảnh khác...
                        </button>
                      </div>
                    </div>

                  </div>
                )}

                <input
                  ref={questionImgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleQuestionImageFile(f);
                  }}
                />

                {/* Hoặc nhập URL ảnh */}
                <div className="flex items-center gap-2.5 pt-1">
                  <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={imageUrl.startsWith("data:") ? "(Ảnh đính kèm từ file)" : imageUrl}
                    onChange={(e) => {
                      if (!e.target.value.startsWith("data:")) setImageUrl(e.target.value);
                    }}
                    placeholder="Hoặc dán liên kết URL ảnh đề bài (https://...)"
                    className="flex-1 p-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* ===== KHỐI 2: DẠNG CÂU HỎI & CÁC PHƯƠNG ÁN LỰA CHỌN ===== */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="font-black text-slate-900 uppercase tracking-wider text-xs sm:text-sm">
                  Dạng Câu Hỏi & Phương Án:
                </label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as "multiple-choice" | "fill-in-the-blank")
                  }
                  className="p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-800 text-xs sm:text-sm focus:ring-2 focus:ring-purple-500"
                >
                  <option value="multiple-choice">Trắc nghiệm 4 lựa chọn (A, B, C, D)</option>
                  <option value="fill-in-the-blank">Điền số / Đáp án ngắn</option>
                </select>
              </div>

              {/* Trắc nghiệm A, B, C, D */}
              {type === "multiple-choice" ? (
                <div className="space-y-3">
                  <div className="text-xs sm:text-sm text-slate-600 flex items-center justify-between">
                    <span className="font-semibold">Nội dung các phương án:</span>
                    <span className="text-emerald-700 font-bold">● Bấm vào chữ cái để chọn làm Đáp án đúng</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      const isCorrect =
                        correctAnswerId === opt.id ||
                        correctAnswerId.toUpperCase() === `OPT-${letter}` ||
                        correctAnswerId.toUpperCase() === letter;

                      return (
                        <div
                          key={opt.id}
                          className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                            isCorrect
                              ? "border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-200 font-bold"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setCorrectAnswerId(opt.id)}
                            className={`w-10 h-10 rounded-xl font-black text-sm flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isCorrect
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                            title="Bấm để đặt làm đáp án đúng"
                          >
                            {isCorrect ? <CheckCircle2 className="w-5 h-5" /> : letter}
                          </button>

                          <div className="flex-1 min-w-0">
                            <input
                              type="text"
                              value={opt.text}
                              onChange={(e) =>
                                handleOptionTextChange(opt.id, e.target.value)
                              }
                              placeholder={`Nội dung phương án ${letter}...`}
                              className="w-full p-2 bg-transparent text-sm sm:text-base text-slate-900 focus:outline-none font-medium"
                            />
                            {opt.imageUrl && (
                              <div className="mt-1 flex items-center gap-2 p-1 bg-white border border-slate-200 rounded-lg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={normalizeImageSrc(opt.imageUrl)} alt="" className="h-10 w-auto rounded object-contain" />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOptions((prev) =>
                                      prev.map((o) =>
                                        o.id === opt.id ? { ...o, imageUrl: undefined } : o
                                      )
                                    )
                                  }
                                  className="text-xs text-rose-600 hover:underline"
                                >
                                  Xóa ảnh
                                </button>
                              </div>
                            )}
                          </div>

                          {isCorrect && (
                            <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                              Đúng
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Điền số */
                <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 max-w-md">
                  <label className="font-extrabold text-slate-700 text-xs sm:text-sm uppercase tracking-wider block">
                    Giá trị số đáp án chính xác:
                  </label>
                  <input
                    type="text"
                    value={correctAnswerId}
                    onChange={(e) => setCorrectAnswerId(e.target.value)}
                    placeholder="Ví dụ: 12 hoặc -3.5"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 text-center"
                  />
                </div>
              )}
            </div>

            {/* ===== KHỐI 3: LỜI GIẢI CHI TIẾT & IMPORT ẢNH KEY RIÊNG BIỆT ===== */}
            <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
              <label className="font-black text-blue-950 uppercase tracking-wider text-xs sm:text-sm flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-blue-600" /> 💡 Lời Giải Chi Tiết (Markdown & LaTeX):
              </label>

              <textarea
                rows={6}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Nhập lời giải hoặc hướng dẫn từng bước... Ví dụ:&#10;Ta có: $y' = 3x^2 - 6x$&#10;Hàm số đồng biến khi..."
                className="w-full p-4 bg-white border border-blue-200 rounded-2xl font-sans text-base sm:text-[17px] text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed font-medium"
              />

              {/* KHU VỰC IMPORT ẢNH KEY / LỜI GIẢI RIÊNG BIỆT */}
              <div className="pt-3 border-t border-blue-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-blue-900 text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2">
                    <Key className="w-4 h-4 text-amber-600" /> Import Ảnh Minh Họa Lời Giải / Key (Riêng Biệt):
                  </span>
                  {keyImageUrl && (
                    <button
                      type="button"
                      onClick={() => setKeyImageUrl("")}
                      className="text-rose-600 hover:text-rose-700 text-xs sm:text-sm font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" /> Xóa ảnh key
                    </button>
                  )}
                </div>

                {!keyImageUrl ? (
                  <div
                    tabIndex={0}
                    onPaste={(e) => handlePasteImage(e, "key")}
                    className="p-6 border-2 border-dashed border-amber-200 hover:border-amber-400 bg-white rounded-2xl text-center cursor-pointer transition-all space-y-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    onClick={() => keyImgInputRef.current?.click()}
                  >
                    <Upload className="w-8 h-8 text-amber-500 mx-auto" />
                    <p className="text-sm sm:text-base font-bold text-amber-900">
                      Bấm để tải ảnh Lời giải/Key từ máy tính, hoặc nhấn <kbd className="px-2 py-0.5 rounded-md bg-slate-100 border text-xs font-mono font-bold">Ctrl+V</kbd> để dán ảnh key
                    </p>
                    <p className="text-xs text-slate-500">Ảnh này chỉ hiển thị trong phần lời giải của học sinh</p>
                    {uploadingKeyImg && (
                      <p className="text-sm text-amber-600 font-bold animate-pulse">⏳ Đang xử lý ảnh key...</p>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-white rounded-2xl border border-amber-200 flex items-center gap-5">
                    {isRenderableImageSrc(keyImageUrl) ? (
                      <EditModalSafeImg
                        src={normalizeImageSrc(keyImageUrl)}
                        alt="Ảnh lời giải key"
                        className="max-h-48 max-w-[240px] w-auto h-auto rounded-xl object-contain border border-slate-100"
                      />
                    ) : null}
                    <div className="space-y-2.5 flex-1">
                      <p className="text-sm font-bold text-amber-700">✓ Đã gắn ảnh minh họa lời giải / key</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setCroppingTarget("key")}
                          className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                          title="Cắt cúp ảnh key, loại bỏ chữ thừa dính ở mép trên/dưới"
                        >
                          <Scissors className="w-4 h-4" /> Cắt cúp ảnh key (Crop)
                        </button>
                        <button
                          type="button"
                          onClick={() => keyImgInputRef.current?.click()}
                          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                        >
                          Đổi ảnh key khác...
                        </button>
                      </div>
                    </div>

                  </div>
                )}

                <input
                  ref={keyImgInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleKeyImageFile(f);
                  }}
                />

                {/* Hoặc nhập URL ảnh key */}
                <div className="flex items-center gap-2.5 pt-1">
                  <Link2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={keyImageUrl.startsWith("data:") ? "(Ảnh đính kèm từ file)" : keyImageUrl}
                    onChange={(e) => {
                      if (!e.target.value.startsWith("data:")) setKeyImageUrl(e.target.value);
                    }}
                    placeholder="Hoặc dán URL ảnh key lời giải (https://...)"
                    className="flex-1 p-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-mono text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* ===== KHỐI 4: XEM TRƯỚC TRỰC TIẾP KATEX (LIVE PREVIEW) ===== */}
            {showPreview && (
              <div className="p-6 rounded-3xl bg-purple-50/50 border border-purple-200 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-purple-100">
                  <span className="font-black text-purple-950 text-sm sm:text-base flex items-center gap-2 uppercase tracking-wide">
                    <Eye className="w-4 h-4 text-purple-600" /> Kết Quả Xem Trước Trực Quan (Live Preview):
                  </span>
                  <span className="text-xs font-bold text-purple-700 bg-purple-100 px-3 py-1 rounded-lg">
                    KaTeX Math Rendering
                  </span>
                </div>

                {/* Preview đề bài */}
                <div className="prose prose-slate max-w-none text-slate-900 text-base sm:text-lg font-medium leading-relaxed font-sans">
                  <ReactMarkdown
                    components={editPreviewMarkdownComponents}
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(text || "*Chưa có nội dung đề bài*")}
                  </ReactMarkdown>
                </div>

                {/* Preview ảnh đề */}
                {imageUrl && isRenderableImageSrc(imageUrl) && (
                  <div className="p-3 bg-white rounded-2xl border border-slate-200 block w-full max-w-md">
                    <EditModalSafeImg
                      src={normalizeImageSrc(imageUrl)}
                      alt="Preview đề"
                      className="max-h-56 max-w-full w-auto h-auto rounded-xl object-contain"
                    />
                  </div>
                )}

                {/* Preview phương án */}
                {type === "multiple-choice" && options.some((o) => o.text) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {options.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      const isCorrect =
                        correctAnswerId === opt.id ||
                        correctAnswerId.toUpperCase() === `OPT-${letter}` ||
                        correctAnswerId.toUpperCase() === letter;

                      return (
                        <div
                          key={opt.id}
                          className={`p-3.5 rounded-2xl border flex items-center gap-3 text-sm sm:text-base ${
                            isCorrect
                              ? "border-emerald-400 bg-emerald-50/90 font-semibold"
                              : "border-slate-200 bg-white text-slate-800"
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center text-xs shrink-0 ${
                              isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {letter}
                          </span>
                          <div className="prose prose-sm max-w-none">
                            <ReactMarkdown
                              components={editPreviewOptionMarkdownComponents}
                              remarkPlugins={[remarkGfm, remarkMath]}
                              rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                            >
                              {preprocessLatex(opt.text || "")}
                            </ReactMarkdown>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Preview Lời giải */}
                {explanation && (
                  <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-2xl text-sm sm:text-base space-y-2 mt-3">
                    <span className="font-black text-blue-900 block text-xs sm:text-sm uppercase tracking-wider">💡 Lời giải chi tiết:</span>
                    <div className="prose prose-slate prose-base max-w-none text-slate-900 leading-relaxed font-sans">
                      <ReactMarkdown
                        components={editPreviewMarkdownComponents}
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(explanation)}
                      </ReactMarkdown>
                    </div>
                    {keyImageUrl && isRenderableImageSrc(keyImageUrl) && (
                      <div className="p-3 bg-white rounded-xl border border-blue-100 block w-full max-w-md mt-2">
                        <EditModalSafeImg
                          src={normalizeImageSrc(keyImageUrl)}
                          alt="Preview key"
                          className="max-h-44 max-w-full w-auto h-auto rounded-lg object-contain"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ===== FOOTER ACTIONS ===== */}
          <div className="px-6 sm:px-8 py-5 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/90 shrink-0">
            <button
              type="button"
              onClick={() => {
                setText(question.text || "");
                setType(question.type || "multiple-choice");
                setOptions(
                  question.options && question.options.length > 0
                    ? question.options
                    : [
                        { id: "opt-A", text: "" },
                        { id: "opt-B", text: "" },
                        { id: "opt-C", text: "" },
                        { id: "opt-D", text: "" },
                      ]
                );
                setCorrectAnswerId(question.correctAnswerId || "opt-A");
                setExplanation(question.explanation || "");
                setImageUrl(question.imageUrl || "");
                setKeyImageUrl(question.keyImageUrl || "");
                setError(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Khôi phục
            </button>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Hủy
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow-sm hover:shadow transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer text-xs sm:text-sm"
              >
                <Save className="w-4 h-4" />
                {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ===== IMAGE CROPPER MODAL OVERLAY ===== */}
      {croppingTarget && (
        <ImageCropModal
          isOpen={true}
          imageSrc={normalizeImageSrc(croppingTarget === "question" ? imageUrl : keyImageUrl)}
          title={
            croppingTarget === "question"
              ? "✂️ Cắt Cúp Ảnh Minh Họa Đề Bài"
              : "✂️ Cắt Cúp Ảnh Lời Giải / Key"
          }
          onClose={() => setCroppingTarget(null)}
          onCropComplete={(croppedDataUrl) => {
            if (croppingTarget === "question") {
              setImageUrl(croppedDataUrl);
            } else {
              setKeyImageUrl(croppedDataUrl);
            }
            setCroppingTarget(null);
          }}
        />
      )}
    </div>
  );
}

