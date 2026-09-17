/**
 * Utility helper to preprocess and sanitize LaTeX strings before rendering in KaTeX / ReactMarkdown
 */

export function preprocessLatex(content: string): string {
  if (!content) return "";

  let text = content;

  // 1. Chuẩn hóa ký tự xuống dòng
  text = text.replace(/\r\n/g, "\n");

  // 2. Bảo vệ ngắt dòng trong văn bản Markdown (đặc biệt là Lời giải chi tiết nhiều bước)
  text = text
    .split("\n")
    .map((line) => {
      const trimmed = line.trimEnd();
      if (!trimmed) return "";
      if (
        trimmed.endsWith("  ") ||
        trimmed.startsWith("#") ||
        trimmed.startsWith("- ") ||
        trimmed.startsWith("* ") ||
        trimmed.startsWith("> ")
      ) {
        return trimmed;
      }
      return trimmed + "  ";
    })
    .join("\n");

  // 3. Chuẩn hóa ký hiệu Tổ hợp / Chỉnh hợp theo quy chuẩn Toán học Việt Nam
  text = text.replace(
    /\b([cC])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _c, n, k) => {
      const cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
      const cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
      return `\\mathrm{C}_{${cleanN}}^{${cleanK}}`;
    }
  );
  text = text.replace(
    /\b([aA])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _a, n, k) => {
      const cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
      const cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
      return `\\mathrm{A}_{${cleanN}}^{${cleanK}}`;
    }
  );

  // 4. Xử lý môi trường \begin{cases} / \begin{bmatrix}
  text = text.replace(
    /(\\begin\{(cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(cases|bmatrix|aligned|matrix)\})/g,
    (match, envContent, _type1, _type2, offset) => {
      const prefix = text.slice(0, offset);
      const dollarCount = (prefix.match(/\$/g) || []).length;
      const isInsideMath = dollarCount % 2 === 1;

      if (isInsideMath) {
        return match;
      }
      return `\n$$\n${envContent}\n$$\n`;
    }
  );

  // 5. Sửa các lỗi OCR LaTeX phổ biến:
  // - Sửa khoảng trắng giữa hàm và chỉ số dưới: \log _3 -> \log_3, \ln _2 -> \ln_2
  text = text.replace(/\\(log|ln|sin|cos|tan|cot|lim|max|min)\s+_/g, "\\$1_");
  // - Sửa dấu căn \sqrt [3]{ -> \sqrt[3]{
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  // - Sửa phân số \frac { -> \frac{
  text = text.replace(/\\frac\s+\{/g, "\\frac{");
  // - Dấu căn Unicode √ biến thành \sqrt
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");

  // 6. Tách khoảng trắng tự nhiên giữa chữ tiếng Việt và khối công thức $...$
  // Tránh dính chữ gây lỗi hiển thị hoặc chèn ép ký hiệu
  text = text.replace(/([a-zA-Z0-9à-ỹÀ-Ỹ])(\$[^$\n]+\$)/g, "$1 $2");
  text = text.replace(/(\$[^$\n]+\$)([a-zA-Z0-9à-ỹÀ-Ỹ])/g, "$1 $2");

  // 7. Tự động bọc $...$ cho đáp án hoặc biểu thức toán đơn lẻ chưa có delimiter
  const trimmed = text.trim();
  if (
    !trimmed.includes("$") &&
    !/[à-ỹÀ-Ỹ]/.test(trimmed) &&
    /(\\frac|\\sqrt|\\int|\\sum|\\prod|\\log|\\ln|\\sin|\\cos|\\tan|\\cot|\\lim|\\alpha|\\beta|\\gamma|\\delta|\\theta|\\pi|\\lambda|\\mu|\\omega|\\Delta|\\Omega|\\infty|\\partial|\\le|\\ge|\\ne|\\approx|\\pm|\\mp|\\times|\\cdot|\\in|\\notin|\\subset|\\cup|\\cap|\\vec|\\rightarrow|\\leftarrow|\\Rightarrow|\\Leftarrow|\\Leftrightarrow|\^|\_\{)/.test(
      trimmed
    )
  ) {
    text = `$${trimmed}$`;
  }

  return text;
}
