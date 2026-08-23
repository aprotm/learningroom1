"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { BankQuestion } from "@/types/questionBank";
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
  Pencil,
  RotateCcw,
  Check,
} from "lucide-react";

interface QuestionEditModalProps {
  question: BankQuestion;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedQuestion: BankQuestion) => void;
}

type ActiveTab = "question" | "options" | "explanation" | "images";

export function QuestionEditModal({ question, isOpen, onClose, onSave }: QuestionEditModalProps) {
  const [text, setText] = useState(question.text || "");
  const [type, setType] = useState(question.type || "multiple-choice");
  const [correctAnswerId, setCorrectAnswerId] = useState(question.correctAnswerId || "opt-A");
  const [explanation, setExplanation] = useState(question.explanation || "");
  const [sharedPassage, setSharedPassage] = useState(question.sharedPassage || "");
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

  // Image fields
  const [imageUrl, setImageUrl] = useState(question.imageUrl || "");
  const [keyImageUrl, setKeyImageUrl] = useState(""); // ảnh key/lời giải riêng

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("question");
  const [preview, setPreview] = useState(false);
  const [uploadingQuestionImg, setUploadingQuestionImg] = useState(false);
  const [uploadingKeyImg, setUploadingKeyImg] = useState(false);

  const questionImgInputRef = useRef<HTMLInputElement>(null);
  const keyImgInputRef = useRef<HTMLInputElement>(null);

  // Reset state khi câu hỏi thay đổi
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
    setKeyImageUrl("");
    setError(null);
    setPreview(false);
    setActiveTab("question");
  }, [question.id]);

  const handleOptionTextChange = (id: string, newText: string) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text: newText } : opt)));
  };

  // Upload ảnh câu hỏi: chuyển file → base64 và lưu vào DB
  const handleQuestionImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Chỉ hỗ trợ file ảnh (JPG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Ảnh quá lớn (tối đa 8MB).");
      return;
    }
    try {
      setUploadingQuestionImg(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setImageUrl(base64);
        setUploadingQuestionImg(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setError("Lỗi khi đọc file ảnh.");
      setUploadingQuestionImg(false);
    }
  };

  // Upload ảnh lời giải (key)
  const handleKeyImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Chỉ hỗ trợ file ảnh (JPG, PNG, WEBP, GIF).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Ảnh quá lớn (tối đa 8MB).");
      return;
    }
    try {
      setUploadingKeyImg(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        // Nhúng link ảnh vào lời giải nếu chưa có
        const markdownImg = `\n\n![Hình minh họa lời giải](${base64})\n`;
        setExplanation((prev) => prev + markdownImg);
        setKeyImageUrl(base64);
        setUploadingKeyImg(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setError("Lỗi khi đọc file ảnh key.");
      setUploadingKeyImg(false);
    }
  };

  // Paste ảnh từ clipboard
  const handlePasteImage = useCallback(
    (e: React.ClipboardEvent<HTMLDivElement>, target: "question" | "key") => {
      const items = e.clipboardData.items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const file = items[i].getAsFile();
          if (file) {
            if (target === "question") {
              handleQuestionImageFile(file);
            } else {
              handleKeyImageFile(file);
            }
          }
          break;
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
      setActiveTab("question");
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
        sharedPassage: question.isGroup || question.groupId ? sharedPassage.trim() : undefined,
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

  const tabs: { key: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { key: "question", label: "Đề bài", icon: <Pencil className="w-3.5 h-3.5" /> },
    { key: "options", label: "Đáp án A-D", icon: <Check className="w-3.5 h-3.5" /> },
    { key: "explanation", label: "Lời giải", icon: <Key className="w-3.5 h-3.5" /> },
    { key: "images", label: "Hình ảnh", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-auto">
        {/* ===== HEADER ===== */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80 shrink-0">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              ✏️ Chỉnh Sửa Câu Hỏi
              <span className="font-mono text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200">
                {question.id}
              </span>
            </h3>
            <span className="text-xs text-slate-500">
              Môn: <strong>{question.subject || question.section}</strong>
              {question.groupId && ` • Chùm: ${question.groupId}`}
              {question.source && ` • Nguồn: ${question.source}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Preview toggle */}
            <button
              type="button"
              onClick={() => setPreview((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                preview
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              }`}
              title="Xem trước kết quả hiển thị"
            >
              {preview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {preview ? "Ẩn xem trước" : "Xem trước"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ===== TAB NAV ===== */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 shrink-0 px-4 pt-1 gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-t-xl transition-all cursor-pointer -mb-px border-b-2 ${
                activeTab === tab.key
                  ? "border-purple-600 text-purple-700 bg-white"
                  : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/70"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* ===== BODY ===== */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 overflow-y-auto flex-1 space-y-5 custom-scrollbar min-h-[380px] max-h-[65vh]">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 font-semibold text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* ===== TAB: ĐỀ BÀI ===== */}
            {activeTab === "question" && (
              <div className="space-y-5">
                {/* Shared Passage (nếu là chùm) */}
                {(question.isGroup || question.groupId) && (
                  <div className="space-y-2 p-4 bg-purple-50/50 rounded-2xl border border-purple-200">
                    <label className="font-extrabold text-purple-950 flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
                      <BookOpen className="w-4 h-4 text-purple-600" /> Bài Đọc Hiểu / Dữ Kiện Chung:
                    </label>
                    <textarea
                      rows={4}
                      value={sharedPassage}
                      onChange={(e) => setSharedPassage(e.target.value)}
                      placeholder="Nhập nội dung bài đọc hoặc dữ kiện dùng chung..."
                      className="w-full p-3 bg-white border border-purple-200 rounded-xl font-mono text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed text-slate-900 resize-y"
                    />
                    {preview && sharedPassage && (
                      <div className="p-3 bg-white rounded-xl border border-purple-100 prose prose-xs max-w-none text-slate-800 leading-relaxed">
                        <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}>
                          {sharedPassage}
                        </ReactMarkdown>
                      </div>
                    )}
                  </div>
                )}

                {/* Nội dung đề bài */}
                <div className="space-y-2">
                  <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] block">
                    📝 Nội Dung Đề Bài (Hỗ trợ Markdown & LaTeX $...$):
                  </label>
                  <textarea
                    rows={6}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Nhập nội dung câu hỏi..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-purple-500 focus:outline-none leading-relaxed resize-y"
                  />
                  {preview && text && (
                    <div className="p-4 bg-blue-50/40 rounded-xl border border-blue-100 prose prose-sm max-w-none text-slate-900 leading-relaxed font-medium">
                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}>
                        {text}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Dạng câu hỏi */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] block mb-1.5">
                      Dạng Câu Hỏi:
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as "multiple-choice" | "fill-in-the-blank")}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="multiple-choice">Trắc nghiệm 4 lựa chọn (A, B, C, D)</option>
                      <option value="fill-in-the-blank">Điền số / Đáp án ngắn</option>
                    </select>
                  </div>

                  {type === "fill-in-the-blank" && (
                    <div>
                      <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] block mb-1.5">
                        Đáp Án Điền Số:
                      </label>
                      <input
                        type="text"
                        value={correctAnswerId}
                        onChange={(e) => setCorrectAnswerId(e.target.value)}
                        placeholder="Ví dụ: 12 hoặc -3.5"
                        className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== TAB: ĐÁP ÁN A-D ===== */}
            {activeTab === "options" && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 font-medium">
                  👆 Bấm vào <strong>chữ cái A, B, C, D</strong> để đặt làm đáp án đúng. Chỉnh sửa nội dung từng phương án trong ô bên cạnh.
                </p>
                <div className="space-y-3">
                  {options.map((opt, idx) => {
                    const keyLetter = String.fromCharCode(65 + idx);
                    const isCorrect =
                      correctAnswerId === opt.id ||
                      correctAnswerId.toUpperCase() === `OPT-${keyLetter}` ||
                      correctAnswerId.toUpperCase() === keyLetter;

                    return (
                      <div
                        key={opt.id}
                        className={`rounded-2xl border transition-all ${
                          isCorrect
                            ? "border-emerald-500 bg-emerald-50/50 ring-2 ring-emerald-100"
                            : "border-slate-200 bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-start gap-3 p-3">
                          {/* Nút chọn đáp án đúng */}
                          <button
                            type="button"
                            onClick={() => setCorrectAnswerId(opt.id)}
                            className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shrink-0 transition-colors cursor-pointer mt-0.5 ${
                              isCorrect
                                ? "bg-emerald-600 text-white shadow-xs"
                                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                            }`}
                            title="Bấm để chọn làm đáp án đúng"
                          >
                            {isCorrect ? <CheckCircle2 className="w-5 h-5" /> : keyLetter}
                          </button>

                          <div className="flex-1 space-y-2">
                            {/* Textarea cho nội dung phương án hỗ trợ LaTeX */}
                            <textarea
                              rows={2}
                              value={opt.text}
                              onChange={(e) => handleOptionTextChange(opt.id, e.target.value)}
                              placeholder={`Nội dung phương án ${keyLetter}... (hỗ trợ LaTeX $...$)`}
                              className="w-full p-2 bg-transparent text-xs text-slate-900 focus:outline-none font-medium font-mono leading-relaxed resize-none"
                            />
                            {/* Preview phương án nếu bật */}
                            {preview && opt.text && (
                              <div className={`px-3 py-2 rounded-xl text-xs prose prose-xs max-w-none leading-relaxed ${
                                isCorrect ? "bg-emerald-50 text-emerald-900" : "bg-white text-slate-800"
                              }`}>
                                <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}>
                                  {opt.text}
                                </ReactMarkdown>
                              </div>
                            )}
                          </div>

                          {isCorrect && (
                            <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0 mt-2.5 border border-emerald-200">
                              ✓ Đúng
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ===== TAB: LỜI GIẢI ===== */}
            {activeTab === "explanation" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="font-extrabold text-blue-800 uppercase tracking-wider text-[11px] block">
                    💡 Lời Giải Chi Tiết (Hỗ trợ Markdown & LaTeX $...$):
                  </label>
                  <textarea
                    rows={10}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Nhập lời giải, hướng dẫn làm bài, hoặc công thức áp dụng...&#10;&#10;Hỗ trợ LaTeX: $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$"
                    className="w-full p-3 bg-blue-50/40 border border-blue-200 rounded-xl font-mono text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none leading-relaxed resize-y"
                  />
                  {preview && explanation && (
                    <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 prose prose-sm max-w-none text-slate-800 leading-relaxed">
                      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeRaw, [rehypeKatex, { strict: false, throwOnError: false }]]}>
                        {explanation}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Upload ảnh key riêng cho lời giải */}
                <div className="space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-amber-600" /> Import Ảnh Key / Lời Giải Riêng:
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Upload ảnh bài giải hoặc dán ảnh (Ctrl+V) để tự động nhúng vào phần lời giải phía trên.
                  </p>

                  <div
                    tabIndex={0}
                    onPaste={(e) => handlePasteImage(e, "key")}
                    className="p-5 border-2 border-dashed border-amber-300 bg-amber-50/50 rounded-2xl text-center cursor-pointer hover:bg-amber-100/50 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
                    onClick={() => keyImgInputRef.current?.click()}
                    title="Click để chọn file ảnh, hoặc dán ảnh từ clipboard"
                  >
                    <Key className="w-6 h-6 text-amber-500 mx-auto mb-1.5" />
                    <p className="text-xs font-bold text-amber-900 mb-0.5">
                      Click để upload hoặc <kbd className="bg-white px-1.5 py-0.5 rounded border font-mono text-[11px]">Ctrl+V</kbd> để dán ảnh key
                    </p>
                    <p className="text-[11px] text-amber-600">(Ảnh sẽ được chèn vào cuối lời giải)</p>
                    {uploadingKeyImg && <p className="text-xs text-amber-700 font-bold mt-1 animate-pulse">⏳ Đang xử lý ảnh key...</p>}
                  </div>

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

                  {keyImageUrl && (
                    <div className="relative mt-2 p-2 bg-white border border-amber-200 rounded-xl inline-block max-w-sm">
                      <p className="text-[10px] font-black text-amber-700 mb-1">✓ Ảnh key đã nhúng vào lời giải:</p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={keyImageUrl} alt="Key" className="max-h-48 rounded-lg object-contain" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ===== TAB: HÌNH ẢNH CÂU HỎI ===== */}
            {activeTab === "images" && (
              <div className="space-y-5">
                {/* Ảnh minh họa câu hỏi */}
                <div className="space-y-3">
                  <label className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <FileImage className="w-4 h-4 text-blue-600" /> Ảnh Minh Họa Câu Hỏi:
                  </label>
                  <p className="text-[11px] text-slate-400">
                    Dán ảnh từ clipboard (Ctrl+V), chọn file ảnh, hoặc nhập URL ảnh trực tiếp bên dưới.
                  </p>

                  {/* Vùng dán / upload ảnh câu hỏi */}
                  <div
                    tabIndex={0}
                    onPaste={(e) => handlePasteImage(e, "question")}
                    className="p-6 border-2 border-dashed border-blue-300 bg-blue-50/40 rounded-2xl text-center cursor-pointer hover:bg-blue-100/50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                    onClick={() => questionImgInputRef.current?.click()}
                    title="Click để chọn file ảnh, hoặc dán ảnh từ clipboard"
                  >
                    <ImageIcon className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-xs font-bold text-blue-900 mb-0.5">
                      Click để chọn file ảnh, hoặc <kbd className="bg-white px-1.5 py-0.5 rounded border font-mono text-[11px]">Ctrl+V</kbd> để dán ảnh
                    </p>
                    <p className="text-[11px] text-blue-500">JPG, PNG, WEBP, GIF — Tối đa 8MB</p>
                    {uploadingQuestionImg && (
                      <p className="text-xs text-blue-700 font-bold mt-2 animate-pulse">⏳ Đang xử lý ảnh...</p>
                    )}
                  </div>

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

                  {/* Nhập URL ảnh thủ công */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-600 text-[11px] uppercase tracking-wider">
                      Hoặc nhập URL ảnh trực tiếp:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={imageUrl.startsWith("data:") ? "(Ảnh từ file)" : imageUrl}
                        onChange={(e) => {
                          if (!e.target.value.startsWith("data:")) setImageUrl(e.target.value);
                        }}
                        placeholder="https://example.com/hinh-minh-hoa.png"
                        className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl("")}
                          className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                          title="Xóa ảnh"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Xem trước ảnh câu hỏi */}
                  {imageUrl && (
                    <div className="p-3 bg-white rounded-2xl border border-blue-200 space-y-2">
                      <p className="text-[11px] font-black text-blue-700">✓ Xem trước ảnh minh họa câu hỏi:</p>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imageUrl}
                        alt="Minh họa câu hỏi"
                        className="max-h-64 rounded-xl object-contain mx-auto border border-slate-100"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* ===== FOOTER ACTIONS ===== */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/80 shrink-0">
            <button
              type="button"
              onClick={() => {
                setText(question.text || "");
                setOptions(question.options && question.options.length > 0 ? question.options : [{ id: "opt-A", text: "" }, { id: "opt-B", text: "" }, { id: "opt-C", text: "" }, { id: "opt-D", text: "" }]);
                setCorrectAnswerId(question.correctAnswerId || "opt-A");
                setExplanation(question.explanation || "");
                setImageUrl(question.imageUrl || "");
                setKeyImageUrl("");
                setError(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục
            </button>

            <div className="flex items-center gap-2">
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
