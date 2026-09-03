/**
 * Utility helper to preprocess and sanitize LaTeX strings before rendering in KaTeX / ReactMarkdown
 */

export function preprocessLatex(content: string): string {
  if (!content) return "";

  let text = content;

  // 1. Chuẩn hóa ký tự xuống dòng
  text = text.replace(/\r\n/g, "\n");

  // 2. Bảo vệ ngắt dòng trong văn bản Markdown (đặc biệt là Lời giải chi tiết nhiều bước)
  // Trong Markdown tiêu chuẩn, 1 dấu xuống dòng \n bị coi là khoảng trắng và ép vào 1 dòng.
  // Ta thêm 2 khoảng trắng ở cuối mỗi dòng để Markdown ngắt dòng tự nhiên, đẹp mắt.
  text = text
    .split("\n")
    .map((line) => {
      const trimmed = line.trimEnd();
      if (!trimmed) return "";
      // Nếu dòng đã có 2 space, hoặc là blockquote, list, header, thì giữ nguyên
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
  // OCR thường quét thành c_9^0 hoặc c_{9}^{0} thay vì chữ hoa C đứng \mathrm{C}_n^k
  text = text.replace(
    /\b([cC])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _c, n, k) => `\\mathrm{C}_{${n}}^{${k}}`
  );
  text = text.replace(
    /\b([aA])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _a, n, k) => `\\mathrm{A}_{${n}}^{${k}}`
  );

  // 4. Xử lý môi trường \begin{cases} / \begin{bmatrix}
  // Chỉ bọc $$...$$ nếu môi trường này nằm ngoài dấu $; tránh lỗi $ $$ ... $$ $ khi đã có dấu $
  text = text.replace(
    /(\\begin\{(cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(cases|bmatrix|aligned|matrix)\})/g,
    (match, envContent, _type1, _type2, offset) => {
      // Đếm số dấu $ trước vị trí này để biết đang ở trong hay ngoài math block
      const prefix = text.slice(0, offset);
      const dollarCount = (prefix.match(/\$/g) || []).length;
      const isInsideMath = dollarCount % 2 === 1;

      if (isInsideMath) {
        // Đã nằm trong $...$, chỉ cần giữ nguyên nội dung
        return match;
      }
      // Nằm ngoài math, bọc trong $$...$$ riêng biệt
      return `\n$$\n${envContent}\n$$\n`;
    }
  );

  // 5. Tự động sửa lỗi khoảng cách giữa công thức toán $...$ và chữ tiếng Việt
  // Tránh tình trạng: "khoảng$(-1; 1)$" hoặc "$(-1; 1)$khi"
  text = text.replace(/([a-zA-Zà-ỹÀ-Ỹ0-9])\$([^\$]+)\$/g, "$1 $$2$");
  text = text.replace(/\$([^\$]+)\$([a-zA-Zà-ỹÀ-Ỹ])/g, "$$1$ $2");

  // 6. Sửa các lỗi OCR LaTeX phổ biến:
  // - `\sqrt [3]{` -> `\sqrt[3]{`
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  // - `\frac {` -> `\frac{`
  text = text.replace(/\\frac\s+\{/g, "\\frac{");
  // - Dấu căn Unicode √ biến thành \sqrt
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");

  return text;
}
