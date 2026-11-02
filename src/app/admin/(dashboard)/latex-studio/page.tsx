"use client";

import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import { preprocessLatex, detectBareLatex } from "@/lib/latexHelper";
import { 
  Code2, 
  Eye, 
  Sparkles, 
  Copy, 
  Check, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  Smartphone, 
  Monitor, 
  FileCode, 
  Table, 
  Sigma, 
  Calculator, 
  Binary, 
  HelpCircle,
  ShieldCheck,
  RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";

const PRESETS = [
  {
    name: "Bảng biến thiên & Xét dấu",
    code: `Cho hàm số $y = f(x)$ có bảng xét dấu đạo hàm như sau:

$$
\\begin{array}{|c|ccccccc|}
\\hline
x & -\\infty & & -1 & & 2 & & +\\infty \\\\
\\hline
f'(x) & & + & 0 & - & 0 & + & \\\\
\\hline
\\end{array}
$$

Hàm số đã cho đồng biến trên khoảng nào dưới đây?
- **A.** $(-1; 2)$
- **B.** $(-\\infty; -1)$
- **C.** $(-\\infty; 2)$
- **D.** $(-1; +\\infty)$`,
  },
  {
    name: "Phân số căn thức & Giới hạn",
    code: `Tính giới hạn sau:

$$L = \\lim_{x \\to 0} \\frac{\\sqrt{x+4} - 2}{x^2 - x}$$

Lời giải: Nhân liên hợp ở tử số:
$$\\frac{\\sqrt{x+4} - 2}{x(x - 1)} = \\frac{x+4 - 4}{x(x - 1)(\\sqrt{x+4} + 2)} = \\frac{1}{(x - 1)(\\sqrt{x+4} + 2)}$$

Khi $x \\to 0$:
$$L = \\frac{1}{(0 - 1)(\\sqrt{4} + 2)} = -\\frac{1}{4}$$`,
  },
  {
    name: "Hệ phương trình (cases)",
    code: `Tìm nghiệm của hệ phương trình sau:

$$
\\begin{cases}
2x + 3y = 7 \\\\
x^2 - y^2 = 3
\\end{cases}
$$`,
  },
  {
    name: "Hóa học & Hạt nhân (substack)",
    code: `Phương trình phân rã phóng xạ của đồng vị hạt nhân:

$$^{238}_{92}\\text{U} \\to \\; ^{234}_{90}\\text{Th} + \\; ^{4}_{2}\\alpha$$

Số hạt nơtron có trong hạt nhân $^{238}_{92}\\text{U}$ là:
$$N = A - Z = 238 - 92 = 146$$`,
  },
  {
    name: "Hình không gian Oxyz & Vector",
    code: `Trong không gian $Oxyz$, cho mặt phẳng $(P): 2x - y + 2z - 5 = 0$. 
Vectơ pháp tuyến của mặt phẳng $(P)$ là:

$$\\vec{n} = (2; -1; 2)$$

Góc giữa hai vectơ $\\vec{u}$ và $\\vec{v}$ được tính theo công thức:
$$\\cos(\\vec{u}, \\vec{v}) = \\frac{\\vec{u} \\cdot \\vec{v}}{|\\vec{u}| \\cdot |\\vec{v}|}$$`,
  },
];

const SNIPPETS = [
  { label: "Phân số", insert: "\\frac{a}{b}" },
  { label: "Căn thức", insert: "\\sqrt{x}" },
  { label: "Căn bậc n", insert: "\\sqrt[n]{x}" },
  { label: "Tích phân", insert: "\\int_{a}^{b} f(x)\\,dx" },
  { label: "Giới hạn", insert: "\\lim_{x \\to x_0}" },
  { label: "Tổng", insert: "\\sum_{i=1}^{n}" },
  { label: "Vector", insert: "\\vec{u}" },
  { label: "Hệ PT", insert: "\\begin{cases}\nx + y = 1 \\\\\n2x - y = 3\n\\end{cases}" },
  { label: "Bảng array", insert: "\\begin{array}{|c|c|}\n\\hline\nx & y \\\\\n\\hline\n1 & 2 \\\\\n\\hline\n\\end{array}" },
  { label: "Ma trận", insert: "\\begin{pmatrix}\na & b \\\\\nc & d\n\\end{pmatrix}" },
  { label: "Đồng vị", insert: "^{A}_{Z}\\text{X}" },
];

export default function LatexStudioPage() {
  const [source, setSource] = useState(PRESETS[0].code);
  const [copied, setCopied] = useState(false);
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");

  // Syntax validation
  const validationErrors = useMemo(() => {
    const errs: string[] = [];
    if (!source.trim()) return errs;

    // Check unbalanced $
    const rawMatches = source.match(/(?<!\\)\$/g);
    if (rawMatches && rawMatches.length % 2 !== 0) {
      errs.push("Chưa đóng dấu $: Số lượng dấu '$' bị lẻ, công thức KaTeX sẽ không hiển thị đúng.");
    }

    // Check bare LaTeX
    if (detectBareLatex(source)) {
      errs.push("Phát hiện ký hiệu LaTeX trần (\\frac, \\sqrt,...) chưa được bao bọc bởi cặp dấu $ hoặc $$.");
    }

    // Check unclosed environments
    const beginMatches = source.match(/\\begin\{([a-zA-Z*]+)\}/g) || [];
    const endMatches = source.match(/\\end\{([a-zA-Z*]+)\}/g) || [];
    if (beginMatches.length !== endMatches.length) {
      errs.push(`Môi trường LaTeX chưa đóng mở cân xứng (${beginMatches.length} \\begin vs ${endMatches.length} \\end).`);
    }

    // Check malformed HTML tags
    if (/<\\s+(\\/)?\\s*(u|b|i|strong|em|mark)|<(\\/)?(u|b|i|strong|em|mark)\\s+>/i.test(source)) {
      errs.push("Phát hiện thẻ HTML có khoảng trắng lỗi (<u >, </u >), có thể gây lỗi hiển thị KaTeX.");
    }

    // Check split Vietnamese syllables
    if (/\\b([a-zA-Z])\\s+([àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ][a-zA-Z]*)\\b/i.test(source)) {
      errs.push("Cảnh báo: Phát hiện chữ tiếng Việt bị tách rời dấu do lỗi trích xuất OCR (ví dụ: 't ổ', 'v ề', 'v ới').");
    }

    // Check relative image path
    if (/!\\[[^\\]]*\\]\\(Images\\//.test(source)) {
      errs.push("Đường dẫn ảnh thiếu gạch chéo đầu (/Images/...), cần chuyển thành dạng tuyệt đối.");
    }

    return errs;
  }, [source]);

  const processedLatex = useMemo(() => {
    return preprocessLatex(source);
  }, [source]);

  const handleInsertSnippet = (snippet: string) => {
    setSource((prev) => prev + " " + (snippet.startsWith("\\begin") || snippet.startsWith("^{") ? `$$${snippet}$$` : `$${snippet}$`) + " ");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(source);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header Bar */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
            <Sigma className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black text-slate-900">LaTeX Studio & Math Typography</h1>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                HSA Engine 2026
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Trình biên soạn split-screen thời gian thực, linter cú pháp và chuẩn hóa công thức chuẩn ĐHQGHN
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Preset Selector */}
          <select
            aria-label="Chọn mẫu công thức"
            className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-200 transition-colors focus:outline-none"
            onChange={(e) => {
              const selected = PRESETS.find((p) => p.name === e.target.value);
              if (selected) setSource(selected.code);
            }}
            defaultValue=""
          >
            <option value="" disabled>-- Chọn mẫu công thức HSA --</option>
            {PRESETS.map((p) => (
              <option key={p.name} value={p.name}>
                {p.name}
              </option>
            ))}
          </select>

          {/* Viewport Mode */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setPreviewMode("desktop")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                previewMode === "desktop" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"
              }`}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPreviewMode("mobile")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                previewMode === "mobile" ? "bg-white text-slate-900 shadow-2xs" : "text-slate-500 hover:text-slate-900"
              }`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {/* Copy Button */}
          <Button
            onClick={handleCopy}
            variant="outline"
            size="sm"
            className="text-xs font-bold gap-1.5 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-100"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? "Đã sao chép!" : "Sao chép"}
          </Button>
        </div>
      </div>

      {/* Snippet Quick Toolbar */}
      <div className="bg-slate-100 border-b border-slate-200 px-6 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0 select-none">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-2 shrink-0">
          Chèn nhanh:
        </span>
        {SNIPPETS.map((sn) => (
          <button
            key={sn.label}
            onClick={() => handleInsertSnippet(sn.insert)}
            className="px-2.5 py-1 text-xs font-semibold bg-white hover:bg-purple-50 text-slate-700 hover:text-purple-700 border border-slate-200 hover:border-purple-200 rounded-lg transition-all shadow-2xs shrink-0 cursor-pointer"
          >
            {sn.label}
          </button>
        ))}
      </div>

      {/* Main Split-Screen Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
        {/* Left Pane: Source Editor */}
        <div className="flex flex-col border-r border-slate-200 bg-white overflow-hidden">
          <div className="h-10 border-b border-slate-100 px-4 flex items-center justify-between bg-slate-50/70 select-none">
            <span className="text-xs font-black uppercase text-slate-500 flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-purple-600" />
              Mã nguồn LaTeX / Markdown
            </span>
            <span className="text-[11px] font-medium text-slate-400">
              {source.length} ký tự · {source.split("\n").length} dòng
            </span>
          </div>

          <textarea
            aria-label="Mã nguồn LaTeX / Markdown"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Nhập đề bài hoặc công thức toán học... Ví dụ: Cho $f(x) = \frac{x^2 - 1}{x + 1}$..."
            className="flex-1 p-5 font-mono text-xs text-slate-900 bg-white resize-none focus:outline-none leading-relaxed selection:bg-purple-100"
            spellCheck={false}
          />

          {/* Validation Status Footer */}
          <div className="border-t border-slate-200 p-3 bg-slate-50">
            {validationErrors.length === 0 ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Cú pháp KaTeX hợp lệ. Sẵn sàng nhúng vào ngân hàng câu hỏi.</span>
              </div>
            ) : (
              <div className="space-y-1.5">
                {validationErrors.map((err, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{err}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Live KaTeX Preview */}
        <div className="flex flex-col bg-slate-50/50 overflow-hidden">
          <div className="h-10 border-b border-slate-200 px-4 flex items-center justify-between bg-white select-none">
            <span className="text-xs font-black uppercase text-slate-600 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-blue-600" />
              Xem trước thực tế (Live Render)
            </span>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] font-bold text-slate-400">KaTeX 0.16.47</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex justify-center">
            <div
              className={`w-full transition-all duration-300 ${
                previewMode === "mobile" ? "max-w-sm bg-white p-5 rounded-3xl shadow-lg border border-slate-200 h-fit" : "max-w-2xl bg-white p-8 rounded-2xl shadow-xs border border-slate-200/80"
              }`}
            >
              {source.trim() ? (
                <div className="prose prose-slate max-w-none text-sm text-slate-900 leading-relaxed font-sans select-text">
                  <ReactMarkdown
                    remarkPlugins={[remarkMath, remarkGfm]}
                    rehypePlugins={[rehypeRaw, rehypeKatex]}
                  >
                    {processedLatex}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="text-center py-16 text-slate-400">
                  <Sparkles className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs">Chưa có nội dung. Hãy nhập mã LaTeX ở khung bên trái hoặc chọn mẫu có sẵn.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
