"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { BankQuestion } from "@/types/questionBank";
import { preprocessLatex } from "@/lib/latexHelper";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import "katex/dist/katex.min.css";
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
} from "lucide-react";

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
  const [correctAnswerId, setCorrectAnswerId] = useState(
    question.correctAnswerId || "opt-A"
  );
  const [explanation, setExplanation] = useState(question.explanation || "");
  const [sharedPassage, setSharedPassage] = useState(
    question.sharedPassage || ""
  );
  const [options, setOptions] = useState<Array<{ id: string; text: string }>>(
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

  const questionTextareaRef = useRef<HTMLTextAreaElement>(null);
  const questionImgInputRef = useRef<HTMLInputElement>(null);
  const keyImgInputRef = useRef<HTMLInputElement>(null);

  // Sync state when question prop changes
  useEffect(() => {
    setText(question.text || "");
    setType(question.type || "multiple-choice");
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
      const payload: Partial<BankQuestion> = {
        text: text.trim(),
        type,
        correctAnswerId: correctAnswerId.trim(),
        explanation: explanation.trim(),
        options: type === "multiple-choice" ? options : undefined,
        imageUrl: imageUrl.trim() || undefined,
        keyImageUrl: keyImageUrl.trim() || undefined,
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
      label: "{ Hệ pt",
      snippet: "\n$$\\begin{cases} x = 1 \\\\ y = 2 \\end{cases}$$\n",
      title: "Hệ phương trình",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] my-auto">
        {/* ===== MODAL HEADER ===== */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/90 shrink-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-base font-black text-slate-900 flex items-center gap-1.5">
              ✏️ Chỉnh Sửa Câu Hỏi
            </span>
            <span className="font-mono text-xs text-purple-700 bg-purple-100/80 px-2.5 py-0.5 rounded-lg border border-purple-200 font-bold">
              ID: {question.id}
            </span>
            <span className="text-xs font-bold text-slate-600 bg-slate-200/70 px-2.5 py-0.5 rounded-lg">
              {question.subject || question.section}
            </span>
            {question.groupId && (
              <span className="text-xs font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                Chùm: {question.groupId}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                showPreview
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
              title="Bật/Tắt xem trước KaTeX real-time"
            >
              {showPreview ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{showPreview ? "Xem trước: BẬT" : "Xem trước: TẮT"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ===== MODAL FORM BODY (All-in-One Scrollable) ===== */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar text-xs">
            {error && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl flex items-center gap-2.5 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Bài đọc chung (Nếu câu hỏi thuộc chùm đọc hiểu) */}
            {(question.isGroup || question.groupId) && (
              <div className="space-y-2 p-4 bg-purple-50/50 rounded-2xl border border-purple-200">
                <label className="font-extrabold text-purple-950 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                  <BookOpen className="w-4 h-4 text-purple-600" /> Văn Bản Bài Đọc Hiểu / Dữ Kiện Chung:
                </label>
                <textarea
                  rows={4}
                  value={sharedPassage}
                  onChange={(e) => setSharedPassage(e.target.value)}
                  placeholder="Nhập nội dung bài đọc hoặc dữ kiện chung của chùm câu hỏi..."
                  className="w-full p-3 bg-white border border-purple-200 rounded-xl font-sans text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed text-slate-900"
                />
              </div>
            )}

            {/* ===== KHỐI 1: ĐỀ BÀI & ẢNH MINH HỌA ĐỀ BÀI ===== */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3.5">
              <div className="flex items-center justify-between">
                <label className="font-black text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" /> Nội Dung Đề Bài (Hỗ trợ Markdown & LaTeX $...$):
                </label>
                <span className="text-[10px] text-slate-400 font-semibold">
                  Bấm ký hiệu bên dưới để chèn nhanh
                </span>
              </div>

              {/* Thanh chèn nhanh ký hiệu Toán */}
              <div className="flex items-center gap-1 flex-wrap bg-white p-2 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-purple-700 mr-1 uppercase">Toán nhanh:</span>
                {mathShortcuts.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => insertMathSnippet(item.snippet)}
                    className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-purple-100 hover:text-purple-800 text-[11px] font-mono font-bold text-slate-700 transition-colors cursor-pointer"
                    title={item.title}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Ô soạn thảo đề bài */}
              <textarea
                ref={questionTextareaRef}
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Nhập nội dung đề bài... Ví dụ: Cho hình chóp $S.ABC$ có đáy $ABC$ là tam giác vuông..."
                className="w-full p-3.5 bg-white border border-slate-200 rounded-xl font-sans text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed font-medium"
              />

              {/* KHU VỰC IMPORT ẢNH ĐỀ BÀI THỦ CÔNG */}
              <div className="pt-2 border-t border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <FileImage className="w-3.5 h-3.5 text-blue-600" /> Ảnh Minh Họa Đề Bài:
                  </span>
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="text-rose-600 hover:text-rose-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Xóa ảnh đề
                    </button>
                  )}
                </div>

                {!imageUrl ? (
                  <div
                    tabIndex={0}
                    onPaste={(e) => handlePasteImage(e, "question")}
                    className="p-4 border-2 border-dashed border-blue-200 hover:border-blue-400 bg-white rounded-xl text-center cursor-pointer transition-all space-y-1.5 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    onClick={() => questionImgInputRef.current?.click()}
                  >
                    <Upload className="w-5 h-5 text-blue-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-800">
                      Bấm để tải ảnh đề từ máy tính, hoặc nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border text-[10px] font-mono">Ctrl+V</kbd> để dán
                    </p>
                    <p className="text-[10px] text-slate-400">Hỗ trợ định dạng JPG, PNG, WEBP (tối đa 8MB)</p>
                    {uploadingQuestionImg && (
                      <p className="text-xs text-blue-600 font-bold animate-pulse">⏳ Đang xử lý ảnh...</p>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-white rounded-xl border border-blue-200 flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageUrl}
                      alt="Ảnh đề bài"
                      className="max-h-36 max-w-[200px] rounded-lg object-contain border border-slate-100"
                    />
                    <div className="space-y-1.5 flex-1">
                      <p className="text-xs font-bold text-emerald-700">✓ Đã gắn ảnh minh họa đề bài</p>
                      <button
                        type="button"
                        onClick={() => questionImgInputRef.current?.click()}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Đổi ảnh khác...
                      </button>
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
                <div className="flex items-center gap-2 pt-1">
                  <Link2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={imageUrl.startsWith("data:") ? "(Ảnh đính kèm từ file)" : imageUrl}
                    onChange={(e) => {
                      if (!e.target.value.startsWith("data:")) setImageUrl(e.target.value);
                    }}
                    placeholder="Hoặc dán liên kết URL ảnh đề bài (https://...)"
                    className="flex-1 p-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-mono text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* ===== KHỐI 2: DẠNG CÂU HỎI & CÁC PHƯƠNG ÁN LỰA CHỌN ===== */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <label className="font-black text-slate-800 uppercase tracking-wider text-[11px]">
                  Dạng Câu Hỏi & Đáp Án:
                </label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as "multiple-choice" | "fill-in-the-blank")
                  }
                  className="p-1.5 bg-white border border-slate-200 rounded-lg font-bold text-slate-800 text-xs focus:ring-2 focus:ring-purple-500"
                >
                  <option value="multiple-choice">Trắc nghiệm 4 lựa chọn (A, B, C, D)</option>
                  <option value="fill-in-the-blank">Điền số / Đáp án ngắn</option>
                </select>
              </div>

              {/* Trắc nghiệm A, B, C, D */}
              {type === "multiple-choice" ? (
                <div className="space-y-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Nhập nội dung các phương án:</span>
                    <span className="text-emerald-700 font-bold">● Bấm vào chữ cái để chọn làm Đáp án đúng</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      const isCorrect =
                        correctAnswerId === opt.id ||
                        correctAnswerId.toUpperCase() === `OPT-${letter}` ||
                        correctAnswerId.toUpperCase() === letter;

                      return (
                        <div
                          key={opt.id}
                          className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                            isCorrect
                              ? "border-emerald-500 bg-emerald-50/80 ring-2 ring-emerald-200 font-bold"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setCorrectAnswerId(opt.id)}
                            className={`w-8 h-8 rounded-lg font-black text-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                              isCorrect
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                            title="Bấm để đặt làm đáp án đúng"
                          >
                            {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : letter}
                          </button>

                          <input
                            type="text"
                            value={opt.text}
                            onChange={(e) =>
                              handleOptionTextChange(opt.id, e.target.value)
                            }
                            placeholder={`Nội dung phương án ${letter}...`}
                            className="w-full p-1.5 bg-transparent text-xs text-slate-900 focus:outline-none font-medium"
                          />

                          {isCorrect && (
                            <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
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
                <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1.5 max-w-sm">
                  <label className="font-extrabold text-slate-700 text-[11px] uppercase tracking-wider block">
                    Giá trị số đáp án chính xác:
                  </label>
                  <input
                    type="text"
                    value={correctAnswerId}
                    onChange={(e) => setCorrectAnswerId(e.target.value)}
                    placeholder="Ví dụ: 12 hoặc -3.5"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-mono text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500 text-center"
                  />
                </div>
              )}
            </div>

            {/* ===== KHỐI 3: LỜI GIẢI CHI TIẾT & IMPORT ẢNH KEY RIÊNG BIỆT ===== */}
            <div className="p-5 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3.5">
              <label className="font-black text-blue-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-blue-600" /> 💡 Lời Giải Chi Tiết (Markdown & LaTeX):
              </label>

              <textarea
                rows={5}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Nhập lời giải hoặc hướng dẫn từng bước... Ví dụ:&#10;Ta có: $y' = 3x^2 - 6x$&#10;Hàm số đồng biến khi..."
                className="w-full p-3.5 bg-white border border-blue-200 rounded-xl font-sans text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed font-medium"
              />

              {/* KHU VỰC IMPORT ẢNH KEY / LỜI GIẢI RIÊNG BIỆT */}
              <div className="pt-2 border-t border-blue-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-600" /> Import Ảnh Minh Họa Lời Giải / Key (Riêng Biệt):
                  </span>
                  {keyImageUrl && (
                    <button
                      type="button"
                      onClick={() => setKeyImageUrl("")}
                      className="text-rose-600 hover:text-rose-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Xóa ảnh key
                    </button>
                  )}
                </div>

                {!keyImageUrl ? (
                  <div
                    tabIndex={0}
                    onPaste={(e) => handlePasteImage(e, "key")}
                    className="p-4 border-2 border-dashed border-amber-200 hover:border-amber-400 bg-white rounded-xl text-center cursor-pointer transition-all space-y-1.5 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    onClick={() => keyImgInputRef.current?.click()}
                  >
                    <Upload className="w-5 h-5 text-amber-500 mx-auto" />
                    <p className="text-xs font-bold text-amber-900">
                      Bấm để tải ảnh Lời giải/Key từ máy tính, hoặc nhấn <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border text-[10px] font-mono">Ctrl+V</kbd> để dán ảnh key
                    </p>
                    <p className="text-[10px] text-slate-400">Ảnh này chỉ hiển thị trong phần lời giải</p>
                    {uploadingKeyImg && (
                      <p className="text-xs text-amber-600 font-bold animate-pulse">⏳ Đang xử lý ảnh key...</p>
                    )}
                  </div>
                ) : (
                  <div className="p-3 bg-white rounded-xl border border-amber-200 flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={keyImageUrl}
                      alt="Ảnh lời giải key"
                      className="max-h-36 max-w-[200px] rounded-lg object-contain border border-slate-100"
                    />
                    <div className="space-y-1.5 flex-1">
                      <p className="text-xs font-bold text-amber-700">✓ Đã gắn ảnh minh họa lời giải / key</p>
                      <button
                        type="button"
                        onClick={() => keyImgInputRef.current?.click()}
                        className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Đổi ảnh key khác...
                      </button>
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
                <div className="flex items-center gap-2 pt-1">
                  <Link2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={keyImageUrl.startsWith("data:") ? "(Ảnh đính kèm từ file)" : keyImageUrl}
                    onChange={(e) => {
                      if (!e.target.value.startsWith("data:")) setKeyImageUrl(e.target.value);
                    }}
                    placeholder="Hoặc dán URL ảnh key lời giải (https://...)"
                    className="flex-1 p-1.5 bg-white border border-slate-200 rounded-lg text-[11px] font-mono text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* ===== KHỐI 4: XEM TRƯỚC TRỰC TIẾP KATEX (LIVE PREVIEW) ===== */}
            {showPreview && (
              <div className="p-5 rounded-2xl bg-purple-50/40 border border-purple-200 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-purple-100">
                  <span className="font-black text-purple-900 text-xs flex items-center gap-1.5 uppercase tracking-wide">
                    <Eye className="w-3.5 h-3.5 text-purple-600" /> Kết Quả Xem Trước Trực Quan (Live Preview):
                  </span>
                  <span className="text-[10px] font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded-md">
                    KaTeX Math Rendering
                  </span>
                </div>

                {/* Preview đề bài */}
                <div className="prose prose-slate max-w-none text-slate-900 text-xs sm:text-sm font-medium leading-relaxed font-sans">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                  >
                    {preprocessLatex(text || "*Chưa có nội dung đề bài*")}
                  </ReactMarkdown>
                </div>

                {/* Preview ảnh đề */}
                {imageUrl && (
                  <div className="p-2 bg-white rounded-xl border border-slate-200 inline-block max-w-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl} alt="Preview đề" className="max-h-44 rounded-lg object-contain" />
                  </div>
                )}

                {/* Preview phương án */}
                {type === "multiple-choice" && options.some((o) => o.text) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                    {options.map((opt, oIdx) => {
                      const letter = String.fromCharCode(65 + oIdx);
                      const isCorrect =
                        correctAnswerId === opt.id ||
                        correctAnswerId.toUpperCase() === `OPT-${letter}` ||
                        correctAnswerId.toUpperCase() === letter;

                      return (
                        <div
                          key={opt.id}
                          className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs ${
                            isCorrect
                              ? "border-emerald-400 bg-emerald-50/90 font-semibold"
                              : "border-slate-200 bg-white text-slate-700"
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-md font-bold flex items-center justify-center text-[10px] shrink-0 ${
                              isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {letter}
                          </span>
                          <div className="prose prose-xs max-w-none">
                            <ReactMarkdown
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
                  <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl text-xs space-y-2 mt-2">
                    <span className="font-extrabold text-blue-700 block text-[11px]">💡 Lời giải:</span>
                    <div className="prose prose-slate prose-xs max-w-none text-slate-800 leading-relaxed font-sans">
                      <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkMath]}
                        rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}
                      >
                        {preprocessLatex(explanation)}
                      </ReactMarkdown>
                    </div>
                    {keyImageUrl && (
                      <div className="p-2 bg-white rounded-lg border border-blue-100 inline-block max-w-xs mt-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={keyImageUrl} alt="Preview key" className="max-h-36 rounded object-contain" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ===== FOOTER ACTIONS ===== */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/90 shrink-0">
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
              >
                Hủy
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black shadow-xs hover:shadow transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer text-xs"
              >
                <Save className="w-4 h-4" />
                {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
