import { compileMathInText, compileRawMathToLatex } from "./mathCompiler";
export { compileMathInText, compileRawMathToLatex };

/**
 * Tự động cân bằng và chữa lành các dấu $ bị thiếu cặp (Delimiter Parity Healing)
 * Ngăn chặn triệt để hiện tượng Delimiter Parity Inversion khi một công thức bị thiếu dấu $ đóng
 */
export function healUnclosedDelimiters(content: string): string {
  if (!content || typeof content !== "string") return content;

  // Xử lý từng dòng nếu có xuống dòng
  const lines = content.split("\n");
  const healedLines = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed) return line;

    const matches = line.match(/(?<!\\)\$/g);
    const count = matches ? matches.length : 0;
    if (count % 2 === 0) return line;

    // Case 1: Dấu $ đơn độc ở cuối dòng do OCR cắt cụt (e.g. "nhóm $")
    if (/(?:\s|^)\$\s*$/.test(line)) {
      return line.replace(/(?:\s|^)\$\s*$/, "");
    }

    // Case 2: Phương án hoặc dòng bắt đầu bằng $ nhưng thiếu $ đóng trước dấu chấm hoặc ở cuối
    // e.g. "$x = \pm \frac{\pi}{3} + k2\pi, k \in \mathbb{Z}." -> "$x = \pm \frac{\pi}{3} + k2\pi, k \in \mathbb{Z}.$"
    if (trimmed.startsWith("$") && count === 1) {
      if (trimmed.endsWith(".")) {
        return line.replace(/\.\s*$/, ".$");
      }
      return line + "$";
    }

    // Case 3: Dòng chứa lệnh TeX, kết thúc bằng $ nhưng rụng $ ở đầu
    if (trimmed.endsWith("$") && count === 1) {
      if (/^(?:\\|[=<>+\-*/])/.test(trimmed)) {
        return "$" + line;
      }
    }

    // Case 4: Dòng có số lẻ dấu $ và phần sau dấu $ cuối cùng chứa biểu thức toán học
    const lastDollarIdx = line.lastIndexOf("$");
    if (lastDollarIdx !== -1) {
      const after = line.slice(lastDollarIdx + 1);
      if (/\\[a-zA-Z]+|[=<>^_{}]|[0-9]/.test(after)) {
        const matchPunct = after.match(/^([\s\S]*?)([.,;!?]?\s*)$/);
        if (matchPunct) {
          return line.slice(0, lastDollarIdx + 1) + matchPunct[1] + "$" + matchPunct[2];
        }
        return line + "$";
      }
    }

    return line;
  });

  let result = healedLines.join("\n");

  // Kiểm tra tổng thể toàn bộ chuỗi
  const totalMatches = result.match(/(?<!\\)\$/g);
  if (totalMatches && totalMatches.length % 2 !== 0) {
    if (/(?:\s|^)\$\s*$/.test(result)) {
      result = result.replace(/(?:\s|^)\$\s*$/, "");
    } else {
      const lastDollarIdx = result.lastIndexOf("$");
      if (lastDollarIdx !== -1) {
        const after = result.slice(lastDollarIdx + 1);
        if (/\\[a-zA-Z]+|[=<>^_{}]|[0-9]/.test(after)) {
          const matchPunct = after.match(/^([\s\S]*?)([.,;!?]?\s*)$/);
          if (matchPunct) {
            result = result.slice(0, lastDollarIdx + 1) + matchPunct[1] + "$" + matchPunct[2];
          } else {
            result = result + "$";
          }
        }
      }
    }
  }

  return result;
}

/**
 * Kiểm tra xem hình ảnh minh họa có đã được nhúng trong văn bản Markdown hay chưa.
 * Tránh triệt để lỗi lặp đôi hình vẽ (1 hình do ReactMarkdown vẽ, 1 hình do <img> độc lập vẽ).
 */
export function isImageEmbeddedInText(text?: string | null, imageUrl?: string | null): boolean {
  if (!text) return false;

  // Nếu text đã chứa cú pháp ảnh Markdown ![alt](url)
  if (/!\[.*?\]\([^)]+\)/.test(text)) {
    return true;
  }

  if (!imageUrl) return false;

  const cleanUrl = imageUrl.replace(/^\/+/, "").trim().toLowerCase();
  const filename = cleanUrl.split("/").pop()?.split("?")[0];
  const cleanText = text.toLowerCase();

  if (cleanText.includes(cleanUrl)) return true;
  if (filename && cleanText.includes(filename)) return true;

  return false;
}


export function autoWrapBareLatex(str: string): string {
  if (!str || typeof str !== "string") return str;
  str = healUnclosedDelimiters(str);
const parts = str.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);

  for (let i = 0; i < parts.length; i += 2) {
    let segment = parts[i];
    if (!segment) continue;

    // 1. Gom trọn khối \left ... \right (kèm tên điểm/hàm/vectơ đứng trước nếu có) vào chung 1 cặp placeholder
    const leftRightBlocks: string[] = [];
    segment = segment.replace(
      /((?:\\(?:vec|overrightarrow|overline|hat|tilde)\{[^{}]+\}|\\(?:cos|sin|tan|cot|log|ln)|[A-Za-z0-9_]+)?\\left\s*(?:[\(\[\{|.]|\\\{)[\s\S]*?\\right\s*(?:[\)\]\}|.]|\\\}))/g,
      (match) => {
        const idx = leftRightBlocks.length;
        leftRightBlocks.push(`$${match}$`);
        return `\uE010${idx}\uE011`;
      }
    );

    // 2. Bọc các lệnh LaTeX đơn lẻ còn lại (hỗ trợ dấu âm/dương và ngoặc nhọn lồng nhau sâu đến 3 cấp)
    segment = segment.replace(
      /([-+]?\\([a-zA-Z]+)(?:\{(?:[^{}]*|\{(?:[^{}]*|\{[^{}]*\})*\})*\}|\[[^\]]*\])*(?:_\{(?:[^{}]*|\{[^{}]*\})*\}|_\w+)?(?:\^\{(?:[^{}]*|\{[^{}]*\})*\}|\^\w+)?)/g,
      (match, expr, cmd) => {
        if (
          [
            "begin",
            "end",
            "left",
            "right",
            "newline",
            "indent",
            "vspace",
            "hspace",
            "Images",
            "href",
            "text",
          ].includes(cmd)
        ) {
          return match;
        }
        return `$${expr}$`;
      }
    );

    // 3. Khôi phục khối \left ... \right
    segment = segment.replace(/\uE010(\d+)\uE011/g, (_m, idx) => leftRightBlocks[Number(idx)]);

    parts[i] = segment;
  }

  return parts.join("");
}

/**
 * Giải mã các thực thể HTML (HTML Entities) thành ký tự toán học hoặc lệnh TeX tương ứng
 * Ngăn chặn lỗi KaTeX crash khi gặp '&' ngoài môi trường canh hàng matrix/aligned
 */
export function decodeHtmlEntities(content: string): string {
  if (!content || typeof content !== "string") return content;
  return content
    // TeX relation & mathematical operators
    .replace(/&(?:le|leq);/g, "\\le ")
    .replace(/&(?:ge|geq);/g, "\\ge ")
    .replace(/&ne;/g, "\\ne ")
    .replace(/&(?:pm|plusmn);/g, "\\pm ")
    .replace(/&times;/g, "\\times ")
    .replace(/&divide;/g, "\\div ")
    .replace(/&infin;/g, "\\infty ")
    .replace(/&radic;/g, "\\sqrt ")
    .replace(/&prop;/g, "\\propto ")
    .replace(/&sim;/g, "\\sim ")
    .replace(/&cong;/g, "\\cong ")
    .replace(/&equiv;/g, "\\equiv ")
    .replace(/&approx;/g, "\\approx ")
    // Greek letters commonly encoded
    .replace(/&alpha;/g, "\\alpha ")
    .replace(/&beta;/g, "\\beta ")
    .replace(/&gamma;/g, "\\gamma ")
    .replace(/&delta;/g, "\\delta ")
    .replace(/&theta;/g, "\\theta ")
    .replace(/&lambda;/g, "\\lambda ")
    .replace(/&mu;/g, "\\mu ")
    .replace(/&pi;/g, "\\pi ")
    .replace(/&sigma;/g, "\\sigma ")
    .replace(/&omega;/g, "\\omega ")
    .replace(/&Delta;/g, "\\Delta ")
    .replace(/&Omega;/g, "\\Omega ")
    .replace(/&Sigma;/g, "\\Sigma ")
    // General HTML entities & escaping
    .replace(/&lt;=/g, "\\le ")
    .replace(/&gt;=/g, "\\ge ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&Backslash;/g, "\\")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&(?:quot|ldquo|rdquo);/g, '"')
    .replace(/&(?:apos|#39|#x27|lsquo|rsquo);/g, "'");
}

/**
 * Gia cố đầu ra HTML của KaTeX để đảm bảo các toán tử mỏng nét (như dấu trừ đơn unary minus '-')
 * mang class rõ ràng (.math-minus), đồng bộ hoàn hảo với các toán tử .mrel (=) và .mbin (+, -).
 */
export function enhanceKatexHtml(html: string): string {
  if (!html || typeof html !== "string") return html;
  return html.replace(/<span class="mord">−<\/span>/g, '<span class="mord math-minus">−</span>');
}

/**
 * Tự động phát hiện và chuyển hóa các ký tự toán học thô trong văn bản sang công thức LaTeX ($...$)
 * Phục vụ chuẩn hóa tự động các chuỗi ký tự f(x), u'(x) = 0, u(x) = t_i, f(ax+b), f(|x|), |f(u)|, N = A + B, u >= 0
 */
export function autoConvertRawMathToLatex(content: string): string {
  if (!content || typeof content !== "string") return content;
  content = healUnclosedDelimiters(content);
// 0. Chạy qua Mathematical Code Compiler Engine để xử lý phân số phức, giải tích, vector, logarit
  const precompiled = compileMathInText(content);

  // 0a. Bảo vệ an toàn tuyệt đối các thẻ HTML (<u>, </u>, <b>, </b>, <i>, </i>, <strong>, <em>, <mark>, <br>, v.v.)
  // Ngăn chặn các regex toán học (như dấu so sánh <, >) phá hủy thẻ HTML
  const htmlTagPlaceholders: string[] = [];
  const protectedContent = precompiled.replace(/<\/?[a-zA-Z][^>]*>/g, (tag) => {
    const idx = htmlTagPlaceholders.length;
    htmlTagPlaceholders.push(tag);
    return `\uE004${idx}\uE005`;
  });

  // Tách theo các khối toán học đã có ($$...$$ hoặc $...$)
  const parts = protectedContent.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);

  for (let i = 0; i < parts.length; i += 2) {
    let segment = parts[i];
    if (!segment) continue;

    // 0. Bọc các lệnh LaTeX bị rò rỉ bên ngoài $...$ (hỗ trợ dấu âm/dương và ngoặc nhọn lồng nhau)
    segment = segment.replace(
      /([-+]?\\([a-zA-Z]+)(?:\{(?:[^{}]*|\{(?:[^{}]*|\{[^{}]*\})*\})*\}|\[[^\]]*\])*(?:_\{(?:[^{}]*|\{[^{}]*\})*\}|_\w+)?(?:\^\{(?:[^{}]*|\{[^{}]*\})*\}|\^\w+)?)/g,
      (match, expr, cmd) => {
        if (
          ["begin", "end", "newline", "indent", "vspace", "hspace", "Images", "href"].includes(
            cmd
          )
        ) {
          return match;
        }
        return `\uE000${expr}\uE001`;
      }
    );

    // 1. Hàm có trị tuyệt đối bao quanh: |f(u)|, |f(x)|, |f(u(x))|, |f(|u|)|
    segment = segment.replace(
      /(?<![a-zA-Z0-9$])\|([fghuvw]\'*)\s*\(([^)]+)\)\|(?![\$])/g,
      (_m, fn, inner) => `\uE000|${fn}(${inner})|\uE001`
    );

    // 2. Phương trình hàm số: u'(x) = 0, u(x) = t_i, f(x) = 0, g(x) = f(x^2 - 2x)
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001\\|])([fghuvw]\'*)\s*\(([^)\n]+)\)\s*(=|!=|<>|<=|>=|<|>)\s*([a-zA-Z0-9_\{\}\^\+\-\*\/\s\|]+?)(?=[,;\.\s\?]|$)/g,
      (_m, fn, arg, op, res) => {
        let latexOp = op;
        if (op === ">=") latexOp = "\\ge";
        else if (op === "<=") latexOp = "\\le";
        else if (op === "!=" || op === "<>") latexOp = "\\ne";
        return `\uE000${fn}(${arg}) ${latexOp} ${res.trim()}\uE001`;
      }
    );

    // 3. Hàm số đơn lẻ: f(ax+b), f(|x|), f(|u|), f(x), u(x), u'(x), g(x), h(x), f(u)
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001\\|])([fghuvw]\'*)\s*\(([^\)\n]+)\)(?![a-zA-Z0-9$\uE000\uE001\\|])/g,
      (match, fn, inner) => {
        if (/[à-ỹÀ-Ỹ]/.test(inner)) return match;
        return `\uE000${fn}(${inner})\uE001`;
      }
    );

    // 4. Biến & Bất phương trình: x = -1, x = 2, u >= 0, u <= 0, x >= -4, y = 2
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000-\uE00F\\|<>/])([xyzutkmn]\'*)\s*(=|!=|<>|<=|>=|<|>)\s*(-?\d+(?:[.,]\d+)?(?:\/\d+)?|[a-zA-Z](?:_[a-zA-Z0-9]+)?|\\pi|\\infty|e\b)(?![a-zA-Z0-9$\uE000-\uE00F\\|<>/])/g,
      (_m, v, op, val) => {
        let latexOp = op;
        if (op === ">=") latexOp = "\\ge";
        else if (op === "<=") latexOp = "\\le";
        else if (op === "!=" || op === "<>") latexOp = "\\ne";
        return `\uE000${v} ${latexOp} ${val}\uE001`;
      }
    );

    // 5. Biểu thức công thức chữ hoa: N = A + B
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001])([A-Z])\s*=\s*([A-Z])\s*([\+\-\*\/])\s*([A-Z])(?![a-zA-Z0-9$\uE000\uE001])/g,
      (_m, a, b, op, c) => `\uE000${a} = ${b} ${op} ${c}\uE001`
    );

    // 6. Biến có chỉ số dưới: t_i, x_i, u_min
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001])([utxy])_([a-zA-Z0-9]+)(?![a-zA-Z0-9$\uE000\uE001])/g,
      (_m, v, sub) => {
        if (sub === "min") return `\uE000${v}_{\\min}\uE001`;
        if (sub === "max") return `\uE000${v}_{\\max}\uE001`;
        return `\uE000${v}_{${sub}}\uE001`;
      }
    );

    // 7. Lũy thừa trần: 10^-6, 10^{-6}, 10^6
    segment = segment.replace(
      /(?<![a-zA-Z0-9$\uE000\uE001])(\d+)\^(\{?[\+\-]?[a-zA-Z0-9]+\}?)(?![a-zA-Z0-9$\uE000\uE001])/g,
      (_m, b, p) => {
        const cleanP = p.startsWith("{") && p.endsWith("}") ? p.slice(1, -1) : p;
        return `\uE000${b}^{${cleanP}}\uE001`;
      }
    );

    // Thay thế lại các marker tạm thành dấu $
    segment = segment.replace(/\uE000/g, "$").replace(/\uE001/g, "$");

    parts[i] = segment;
  }

  return parts.join("").replace(/\uE004(\d+)\uE005/g, (_m, idx) => htmlTagPlaceholders[Number(idx)]);
}

export function normalizeFractions(text: string): string {
  let result = "";
  let i = 0;

  while (i < text.length) {
    if (text[i] === "^" || text[i] === "_") {
      result += text[i];
      i++;
      while (i < text.length && /\s/.test(text[i])) {
        result += text[i];
        i++;
      }
      if (i < text.length && text[i] === "{") {
        result += text[i];
        i++;
        let depth = 1;
        while (i < text.length && depth > 0) {
          if (text[i] === "{") {
            depth++;
            result += text[i];
            i++;
          } else if (text[i] === "}") {
            depth--;
            result += text[i];
            i++;
          } else if (text.slice(i).startsWith("\\dfrac")) {
            result += "\\frac";
            i += 6;
          } else {
            result += text[i];
            i++;
          }
        }
      }
      continue;
    }

    // Upgrade independent fractions to \dfrac for optimal readability & clearance
    if (text.slice(i).startsWith("\\frac") && (i === 0 || !/[a-zA-Z0-9]/.test(text[i - 1]))) {
      const nextChar = text[i + 5];
      if (nextChar === "{" || /\s/.test(nextChar) || nextChar === undefined) {
        result += "\\dfrac";
        i += 5;
        continue;
      }
    }

    result += text[i];
    i++;
  }
  return result;
}

/**
 * Tự động cân bằng môi trường \begin{...} và \end{...} sử dụng ngăn xếp (stack-based matching).
 * Thay thế triệt để các regex không an toàn bắt chéo qua các cặp môi trường lồng nhau.
 */
export function alignBeginEndEnvironments(s: string): string {
  const tokenRegex = /\\(begin|end)\{([a-zA-Z*]+)\}/g;
  const stack: Array<{ env: string; index: number; length: number }> = [];
  const replacements: Array<{ start: number; end: number; text: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = tokenRegex.exec(s)) !== null) {
    const type = m[1];
    let env = m[2];
    if (env === "align" || env === "align*") {
      replacements.push({
        start: m.index,
        end: m.index + m[0].length,
        text: `\\${type}{aligned}`,
      });
      env = "aligned";
    }
    if (type === "begin") {
      stack.push({ env, index: m.index, length: m[0].length });
    } else {
      if (stack.length > 0) {
        const top = stack.pop()!;
        if (top.env !== env) {
          replacements.push({
            start: m.index,
            end: m.index + m[0].length,
            text: `\\end{${top.env}}`,
          });
        }
      } else {
        replacements.push({
          start: m.index,
          end: m.index + m[0].length,
          text: "",
        });
      }
    }
  }
  replacements.sort((a, b) => b.start - a.start);
  let out = s;
  for (const r of replacements) {
    out = out.slice(0, r.start) + r.text + out.slice(r.end);
  }
  while (stack.length > 0) {
    const top = stack.pop()!;
    out = out + ` \\end{${top.env}}`;
  }
  return out;
}

/**
 * Cân bằng số lượng dấu ngoặc nhọn { và } trong công thức toán.
 */
export function balanceBracesStrict(str: string): string {
  let out = "";
  let d = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "\\" && (str[i + 1] === "{" || str[i + 1] === "}")) {
      out += str[i] + str[i + 1];
      i++;
      continue;
    }
    if (str[i] === "{") {
      d++;
      out += "{";
    } else if (str[i] === "}") {
      if (d > 0) {
        d--;
        out += "}";
      }
    } else {
      out += str[i];
    }
  }
  if (d > 0) {
    out += "}".repeat(d);
  }
  return out;
}

export function matchNestedBraces(str: string, startIdx: number): number {
  if (str[startIdx] !== "{") return -1;
  let depth = 0;
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === "\\" && (str[i + 1] === "{" || str[i + 1] === "}")) {
      i++;
      continue;
    }
    if (str[i] === "{") depth++;
    else if (str[i] === "}") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Tự động làm sạch các phân số dị tật (\frac thiếu đối số hoặc rỗng)
 */
export function cleanMalformedFractions(str: string): string {
  let s = str;
  const rx = /\\(d?frac)\b/g;
  let m: RegExpExecArray | null;
  let out = "";
  let last = 0;
  while ((m = rx.exec(s)) !== null) {
    if (m.index < last) continue;
    out += s.slice(last, m.index);
    const afterCmd = m.index + m[0].length;
    const ws1 = (s.slice(afterCmd).match(/^\s*/) || [""])[0].length;
    const arg1Start = afterCmd + ws1;
    if (s[arg1Start] !== "{") {
      last = afterCmd;
      rx.lastIndex = last;
      continue;
    }
    const arg1End = matchNestedBraces(s, arg1Start);
    if (arg1End === -1) {
      last = afterCmd;
      rx.lastIndex = last;
      continue;
    }
    const arg1Content = s.slice(arg1Start + 1, arg1End);
    const ws2 = (s.slice(arg1End + 1).match(/^\s*/) || [""])[0].length;
    const arg2Start = arg1End + 1 + ws2;
    if (s[arg2Start] !== "{") {
      out += arg1Content;
      last = arg1End + 1;
      rx.lastIndex = last;
      continue;
    }
    const arg2End = matchNestedBraces(s, arg2Start);
    if (arg2End === -1) {
      out += arg1Content;
      last = arg1End + 1;
      rx.lastIndex = last;
      continue;
    }
    const arg2Content = s.slice(arg2Start + 1, arg2End);
    if (!arg1Content.trim() && !arg2Content.trim()) {
      last = arg2End + 1;
      rx.lastIndex = last;
      continue;
    }
    if (!arg1Content.trim()) {
      out += arg2Content;
      last = arg2End + 1;
      rx.lastIndex = last;
      continue;
    }
    if (!arg2Content.trim()) {
      out += arg1Content;
      last = arg2End + 1;
      rx.lastIndex = last;
      continue;
    }
    out += `\\${m[1]}{${cleanMalformedFractions(arg1Content)}}{${cleanMalformedFractions(arg2Content)}}`;
    last = arg2End + 1;
    rx.lastIndex = last;
  }
  out += s.slice(last);
  return out;
}

/**
 * Tự động chữa lành toàn diện cú pháp cho một khối công thức toán đơn lẻ (Inline hoặc Display)
 */
export function healSingleMathBlock(inner: string, isDisplay: boolean = false): string {
  let s = inner.trim();
  if (!s) return s;

  s = s.normalize("NFC");

  // Loại bỏ các dấu $ hoặc \$ bị lọt vào bên trong khối toán học
  s = s.replace(/\\+\$/g, "");
  s = s.replace(/(?<!\\)\$/g, "");

  // 1. Thoát dấu % trong chế độ toán học để tránh nuốt nửa sau công thức
  s = s.replace(/(?<!\\)%/g, "\\%");

  // 2. Chữa lành \\\n và \\begin trước khi xử lý \n
  s = s.replace(/\\\\begin\{/g, "\\\\ \\begin{");
  s = s.replace(/\\\\\\n(?![a-zA-Z])/g, "\\\\\n");

  // 3. Thay thế \n ký tự không phải TeX hợp lệ
  s = s.replace(
    /\\n(?!(?:eq|e\b|u\b|abla|otin|ot\b|atural|eg\b|i\b|oindent|ewline|ewpage|mid|parallel|vdash|vDash|cong|sim|prec|succ|subset|supset|leq|geq|less|gtr|leftarrow|rightarrow|leftrightarrow|Leftarrow|Rightarrow|Leftrightarrow))/g,
    "\n"
  );

  // 4. Khắc phục lỗi unescaped JSON control character / OCR
  s = s.replace(/\r(?=ight\b)/g, "\\r");
  s = s.replace(/\r(?=rightarrow\b)/g, "\\r");
  s = s.replace(/\f(?=rac\{)/g, "\\f");
  s = s.replace(/\\nightarrow\b/g, "\\rightarrow");
  s = s.replace(/\\night([\)\|\.|\]\}])/g, "\\right$1");
  s = s.replace(/\\night\b/g, "\\right");
  s = s.replace(/\\neft\b/g, "\\left");
  s = s.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");
  s = s.replace(/(?<![\\a-zA-Z])ightarrow/g, "\\rightarrow");
  s = s.replace(/(?<![\\a-zA-Z])ight\)/g, "\\right)");
  s = s.replace(/\\left\\\\\{/g, "\\left\\{");
  s = s.replace(/\\right\\\\\}/g, "\\right\\}");
  s = s.replace(/\/begin\{/g, "\\begin{");
  s = s.replace(/\/end\{/g, "\\end{");
  s = s.replace(/\\dấu/g, "\\text{dấu}");
  s = s.replace(/\\\\left(?![a-zA-Z])/g, "\\\\ \\left");
  s = s.replace(/\\\\right(?![a-zA-Z])/g, "\\right");

  // Sửa môi trường rỗng: \begin{} và \end{}
  s = s.replace(/\\begin\{\}\s*(?=\\begin\{)/g, "");
  s = s.replace(/\\begin\{\}/g, "\\begin{cases}");
  s = s.replace(/\\end\{\}/g, "\\end{cases}");

  // Sửa chỉ số dưới đơn độc trước \begin{cases}
  s = s.replace(/^_(?:\\[,;!:>\s]+|\s*)+(?=\\begin\{|$)/g, "");
  s = s.replace(/\\,\\!\s*(?=\\begin\{)/g, "");

  // Sửa \left trực tiếp theo sau bởi \begin mà thiếu dấu ngoặc
  s = s.replace(/\\left\s*(?=\\begin\{)/g, "\\left\\{");

  // Sửa \right trực tiếp theo sau bởi \Rightarrow / \Leftarrow / \Leftrightarrow mà thiếu '.'
  s = s.replace(/\\right\s*(?=\\(?:Rightarrow|Leftarrow|Leftrightarrow|iff|to|rightarrow)\b)/g, "\\right. ");

  // Sửa \left(\begin{cases}
  s = s.replace(/\\left\(\\begin\{cases\}/g, "\\left.\\begin{cases}");
  s = s.replace(/d\\left\(A,\s*BD'\\\)/g, "d\\left(A, BD'\\right)");

  // Sửa dấu \ đơn độc thay vì \\ trong cases
  s = s.replace(/\\(?=-|\b[a-zA-Z]\s*=)/g, "\\\\ ");

  // Sửa \text{ chưa đóng ngoặc
  s = s.replace(/\\text\{\s*([A-Za-z0-9]+(?:\s+[A-Za-z0-9]+)?)(?=\s*(?:\.|\\\\|\\(?:\n|$)|$))/g, "\\text{$1}");

  // Sửa dấu \ đơn độc ở cuối dòng
  s = s.replace(/(?<!\\)\\\s*\n/g, "\\\\\n");

  // Sửa \hline không có \\ đứng trước trong array (không chèn sau \begin{array}{...}, \\, hoặc \hline)
  s = s.replace(/(\\begin\{array\}\{[^}]+\})\s*\\\\\s*\\hline/g, "$1 \\hline");
  s = s.replace(/\\\\\s*\n?\s*\\\\\s*\\hline/g, "\\\\\n\\hline");
  s = s.replace(/\s*\\hline/g, (_match, offset, full) => {
    const before = full.slice(0, offset).trimEnd();
    if (/\\begin\{(?:array|tabular)\}\{[^}]+\}$/.test(before) || /\\\\$/.test(before) || /\\hline$/.test(before)) {
      return " \\hline";
    }
    return " \\\\ \\hline";
  });

  // Sửa \ lơ lửng ở cuối chuỗi
  s = s.replace(/(?<!\\)\\\s*$/g, "");
  s = s.replace(/[_^]\s*\{\s*(?=\\end\{)/g, "{");
  s = s.replace(/[_^]\s*(?=\\end\{|$)/g, "");

  // 5. Cân bằng \begin{...} và \end{...} bằng ngăn xếp
  s = alignBeginEndEnvironments(s);

  // 6. Xử lý \left và \right lơ lửng ở cuối
  s = s.replace(/\\left\s*$/g, "");
  s = s.replace(/\\right\s*$/g, "\\right.");

  // 7. Cân bằng số lượng \left và \right
  s = s.replace(/\\left\\\{([^{}]*?)(?<!\\right)\\\}/g, (_m, g1) => `\\left\\{${g1}\\right\\}`);

  const leftCount = (s.match(/\\left(?![a-zA-Z])/g) || []).length;
  const rightCount = (s.match(/\\right(?![a-zA-Z])/g) || []).length;
  if (leftCount > rightCount) {
    let diff = leftCount - rightCount;
    while (diff > 0) {
      if (/\\left\([^()]*\)$/.test(s) && !/\\right\)$/.test(s)) {
        s = s.replace(/\)$/, "\\right)");
      } else {
        s = s + " \\right.";
      }
      diff--;
    }
  } else if (rightCount > leftCount) {
    let diff = rightCount - leftCount;
    while (diff > 0) {
      s = "\\left. " + s;
      diff--;
    }
  }

  // 8. Cân bằng ngoặc nhọn { }
  s = s.replace(
    /(\\begin\{[a-zA-Z*]+\}(?:\{[^}]*\})?)([\s\S]*?)(\\end\{[a-zA-Z*]+\})/g,
    (_m, open, body, close) => `${open}${balanceBracesStrict(body)}${close}`
  );
  s = balanceBracesStrict(s);

  // 9. Dọn dẹp phân số dị tật
  s = cleanMalformedFractions(s);
  s = s.replace(/\\sqrt\{\s*\}/g, "");
  if (/^[_^\\\s]*$/.test(s)) return "";

  return s;
}

/**
 * Chuẩn hóa khoảng trắng an toàn giữa các khối toán ($...$ và $$...$$) và văn bản tiếng Việt.
 * Sử dụng cơ chế tokenization thay vì regex bắt chéo delimiter gây nuốt mất từ nối.
 */
export function cleanMathAndProseSpacing(content: string): string {
  if (!content || typeof content !== "string") return content;

  const parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);

  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      // Khối công thức toán: Chuẩn hóa khoảng trắng và chữa lành bên trong delimiter
      const seg = parts[i];
      if (seg.startsWith("$$") && seg.endsWith("$$")) {
        const inner = seg.slice(2, -2).trim();
        parts[i] = "\n$$\n" + healSingleMathBlock(inner, true) + "\n$$\n";
      } else if (seg.startsWith("$") && seg.endsWith("$")) {
        const inner = seg.slice(1, -1).trim();
        parts[i] = "$" + healSingleMathBlock(inner, false) + "$";
      }
    } else {
      // Đoạn văn bản xuôi: Đảm bảo có khoảng cách tự nhiên tại ranh giới với công thức
      let text = parts[i];
      if (!text) continue;

      // Nếu đứng ngay sau công thức toán (i > 0)
      if (i > 0 && !/^\s/.test(text)) {
        if (/^[a-zA-Z0-9\u00C0-\u1EF9]/.test(text) || /^\([a-zA-Z0-9\u00C0-\u1EF9]/.test(text)) {
          text = " " + text;
        }
      }

      // Nếu đứng ngay trước công thức toán (i < parts.length - 1)
      if (i < parts.length - 1 && !/\s$/.test(text)) {
        if (/[a-zA-Z0-9\u00C0-\u1EF9)]$/.test(text)) {
          text = text + " ";
        }
      }

      parts[i] = text;
    }
  }

  return parts.join("");
}

/**
 * Chuẩn hóa các định dạng nhấn mạnh Markdown bọc dấu ngoặc kép (e.g. **"..."**, *"..."*, hoặc biến thể ngoặc cong)
 * thành thẻ HTML hợp lệ (<strong> hoặc <em>) để tránh bị CommonMark render thành dấu hoa thị trần thô.
 * Đồng thời bảo toàn 100% các khối toán học LaTeX ($...$ và $$...$$).
 */
export function normalizeMarkdownQuotes(content: string): string {
  if (!content || typeof content !== "string") return content;

  // Tách biệt tuyệt đối các khối toán học $$...$$ và $...$
  const parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);

  for (let i = 0; i < parts.length; i += 2) {
    let seg = parts[i];
    if (!seg) continue;

    // 0. In đậm + In nghiêng bọc dấu ngoặc trong 3 dấu hoa thị: ***"..."***, ***“...”***
    seg = seg.replace(
      /\*\*\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*\*\*/g,
      "<strong><em>$1</em></strong>"
    );

    // 1. In đậm bọc dấu ngoặc kép/đơn/ngoặc cong/guillemets: **"..."**, **“...”**, **‘...’**, **'...'**, **«...»**, **„...”**, **\"...\"**
    // Hỗ trợ dấu câu đặt trước dấu hoa thị đóng: **"phát triển",** hoặc **"phát triển".**
    seg = seg.replace(
      /\*\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*\*/g,
      "<strong>$1</strong>"
    );

    // 2. In nghiêng bọc dấu ngoặc: *"..."*, *“...”*, *‘...’*, *'...'*, *«...»*, *„...”*, *\"...\"*
    // Hỗ trợ dấu câu trước hoa thị đóng: *"Mùa xuân nho nhỏ",*
    seg = seg.replace(
      /(?<!\*)\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*(?!\*)/g,
      "<em>$1</em>"
    );

    parts[i] = seg;
  }

  return parts.join("");
}


/**
 * Tự động chuyển đổi môi trường LaTeX tabular (\begin{tabular} ... \end{tabular})
 * sang bảng chuẩn GitHub Flavored Markdown (GFM).
 * KaTeX trên web không hỗ trợ \begin{tabular}, nên bảng dạng này sẽ bị vỡ hoặc không render được.
 */
export function convertTabularToMarkdown(content: string): string {
  if (!content || !content.includes("\\begin{tabular}")) return content;
  return content.replace(
    /\\begin\{tabular\}\{[^}]*\}\s*([\s\S]*?)\\end\{tabular\}/g,
    (match, inner) => {
      const rows = inner
        .split(/\\\\/)
        .map((r: string) => r.replace(/\\hline/g, "").trim())
        .filter((r: string) => r.length > 0);

      if (rows.length === 0) return match;

      const parsedRows = rows.map((r: string) =>
        r.split("&").map((c: string) => {
          let cell = c.trim();
          cell = cell.replace(/\\textbf\{([^}]+)\}/g, "**$1**");
          return cell;
        })
      );

      const colCount = Math.max(...parsedRows.map((r: string[]) => r.length));
      if (colCount === 0) return match;

      let md = "\n\n";
      const header = parsedRows[0];
      while (header.length < colCount) header.push("");
      md += "| " + header.join(" | ") + " |\n";
      md += "| " + Array(colCount).fill(":---:").join(" | ") + " |\n";

      for (let i = 1; i < parsedRows.length; i++) {
        const row = parsedRows[i];
        while (row.length < colCount) row.push("");
        md += "| " + row.join(" | ") + " |\n";
      }
      md += "\n";
      return md;
    }
  );
}

export function preprocessLatex(content: string): string {
  if (!content) return "";
  if (!content) return "";
  let text = healUnclosedDelimiters(content);
// 0000a. Chuẩn hóa khoảng trắng bên trong thẻ HTML định dạng văn bản (e.g. <u >, </u >, < / u >)
  text = text.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
  text = text.replace(/<\s*br\s*\/?\s*>/gi, "<br/>");

  // 0000. Tự chữa lành lỗi unescaped TeX & corrupted tokens TRƯỚC mọi bước khác
  // Phục hồi ký tự điều khiển JSON (CR=0x0D, FF=0x0C) bị unescape thành \r, \f
  text = text.replace(/\r(?=ight\b)/g, "\\r");
  text = text.replace(/\r(?=rightarrow\b)/g, "\\r");
  text = text.replace(/\r(?=ightleftharpoons\b)/g, "\\r");
  text = text.replace(/\f(?=rac\{)/g, "\\f");
  text = text.replace(/\\nightarrow\b/g, "\\rightarrow");
  text = text.replace(/\\nightleftharpoons\b/g, "\\rightleftharpoons");
  text = text.replace(/\\night([\)\|\.|\]\}])/g, "\\right$1");
  text = text.replace(/\\night\b/g, "\\right");
  text = text.replace(/\\neft\b/g, "\\left");
  text = text.replace(/[\x0c]rac\{/g, "\\frac{");
  text = text.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");

  // 0000b. Tự chữa lành các dị tật cú pháp LaTeX phổ biến trong dữ liệu trích xuất OCR cũ
  text = text.replace(/\\left\\\\\{/g, "\\left\\{");
  text = text.replace(/\\right\\\\\}/g, "\\right\\}");
  // Xóa dòng trống thừa trước \hline ở đầu/cuối bảng \begin{array} (tránh hàng rỗng cao bất thường)
  text = text.replace(/(\\begin\{array\}\{[^}]+\})\s*\\\\\s*\\hline/g, "$1 \\hline");
  text = text.replace(/\\\\\s*\n?\s*\\\\\s*\\hline/g, "\\\\\n\\hline");
  text = alignBeginEndEnvironments(text);
  // safe aligned
  // safe aligned
  // safe aligned
  text = text.replace(/(\\left\[[\s\S]*?\\end\{matrix\})(?!\s*\\right)/g, "$1\\right.");
  text = text.replace(/\\lim_\{([^}$\n]*)\$\s*\n\s*\$\s*(\\to[^}$\n]*)\}/g, "\\lim_{$1 $2}");
  text = text.replace(/\\left\\\{([^{}$]*?)(?<!\\right)\\\}/g, "\\left\\{$1\\right\\}");
  text = text.replace(/\\Leftrightarrow\s*\\left\$/g, "\\Leftrightarrow$");
  text = text.replace(/\\left\$(?=\s*(?:[.,;]|$))/g, "$");
  text = text.replace(/d\\left\(A,\s*BD'\\\)/g, "d\\left(A, BD'\\right)");
  text = text.replace(/g\\left\(\\log_6\s*\\left\(\\dfrac\{3\}\{\\ln 6\}\\right\)(?!\\right)/g, "g\\left(\\log_6 \\left(\\dfrac{3}{\\ln 6}\\right)\\right)");
  text = text.replace(/(?<![\\a-zA-Z])ightarrow\$/g, "\\rightarrow$");
  text = text.replace(/\\dfrac\{r\}\{R\}\$\s*\$\le\$\s*\$\dfrac\{1\}\{2\}/g, "\\dfrac{r}{R} \\le \\dfrac{1}{2}");

  // 000. Giải mã các thực thể HTML tránh lỗi sập bộ phân tích KaTeX
  text = decodeHtmlEntities(text);

  // 000b. Chuẩn hóa nhấn mạnh Markdown bọc dấu ngoặc kép (**"..."**, *"..."*, curly quotes) thành HTML emphasis tags
  text = normalizeMarkdownQuotes(text);

  // Bảo vệ ký hiệu đánh số phương trình (*) ngoài khối math khỏi bị Markdown hiểu nhầm là chữ nghiêng *...*
  text = text.replace(/\(\*\)/g, "(\\*)");

  // 00. Khử lỗi Markdown Ordered List hijacking khi đáp án hoặc dòng chỉ chứa số kèm dấu chấm (e.g. "2.", "77.")
  // Trong CommonMark, một số kèm dấu chấm ở đầu dòng (e.g. "77.") bị parse thành <ol><li></li></ol> rỗng
  text = text.replace(/^(\s*\d+(?:[.,]\d+)?)\.\s*$/gm, "$1");

  // 0a. Khử lỗi double-escaped "\\n" thành xuống dòng thật "\n" (trừ các lệnh TeX hợp lệ bắt đầu bằng \n như \neq, \nu, \nabla, \notin...)
  text = text.replace(
    /\\n(?!(?:eq|e\b|u\b|abla|otin|ot\b|atural|eg\b|i\b|oindent|ewline|ewpage|mid|parallel|vdash|vDash|cong|sim|prec|succ|subset|supset|leq|geq|less|gtr|leftarrow|rightarrow|leftrightarrow|Leftarrow|Rightarrow|Leftrightarrow))/g,
    "\n"
  );
  // 0a2. Chuẩn hóa môi trường rỗng \begin{} / \end{} do lỗi OCR
  text = text.replace(/\\begin\{\s*\}/g, "\\begin{cases}").replace(/\\end\{\s*\}/g, "\\end{cases}");

  // 0a3. Tự chữa lành lỗi OCR / JSON escape corruption:
  // - Lỗi rụng backslash trước frac: []rac{ hoặc bare rac{
  text = text.replace(/[\x0c]rac\{/g, "\\frac{");
  text = text.replace(/(?<![a-zA-Z\\])rac\{/g, "\\frac{");

  // - Lỗi rụng \r thành \night hoặc \nightarrow hoặc \nightleftharpoons
  text = text.replace(/\\nightarrow\b/g, "\\rightarrow");
  text = text.replace(/\\nightleftharpoons\b/g, "\\rightleftharpoons");
  text = text.replace(/\\night\b/g, "\\right");
  text = text.replace(/\\neft\b/g, "\\left");

  // 0b. Chuyển đổi chuẩn delimiter \[...\] -> $$...$$ và \(...\) -> $...$
  text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_m, inner) => `\n$$\n${inner.trim()}\n$$\n`);
  text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_m, inner) => `$${inner.trim()}$`);

  // 0c. Chuẩn hóa khoảng trắng bên trong dấu $...$ và $$...$$ bằng tokenizer an toàn
  text = cleanMathAndProseSpacing(text);

  // 1. Convert \begin{tabular} to \begin{array} and wrap in $$...$$
  // Strip inner $ delimiters and replace \textbf with \text for clean KaTeX rendering
  text = text.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      const cleanCols = colSpec.replace(/[lr]/g, "c");
      let cleanBody = body.replace(/\$/g, "").trim();
      cleanBody = cleanBody.replace(/\\textbf\{/g, "\\text{");
      // Add proper spacing around intermediate \hline so rows don't collide with the divider line
      // Do not append \rule{0pt}{14pt} on the final trailing \hline before \end{array}
      cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)(?!\s*$)/g, "\\\\[4pt] \\hline \\rule{0pt}{14pt}");
      cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)\s*$/g, "\\\\[4pt] \\hline");
      return `\n$$\n\\begin{array}{${cleanCols}}\n${cleanBody}\n\\end{array}\n$$\n`;
    }
  );

  // 1b. Thêm khoảng cách đệm cho đường kẻ ngang \hline trong bảng array để tránh chạm ký tự dòng dưới
  // Tuyệt đối không chèn \rule{0pt}{14pt} vào đường kẻ đáy ngay trước \end{array} / \end{tabular}
  text = text.replace(
    /\\\\(?:\s*\\hline|\\hline)(?!\s*\\end\{(?:array|tabular)\})\s*/g,
    "\\\\[4pt] \\hline \\rule{0pt}{14pt} "
  );
  text = text.replace(
    /\\\\(?:\s*\\hline|\\hline)\s*(?=\\end\{(?:array|tabular)\})/g,
    "\\\\[4pt] \\hline "
  );
  // Dọn dẹp an toàn: xóa \rule{0pt}{14pt} nếu còn sót ngay trước \end{array} hoặc \end{tabular}
  text = text.replace(/\\rule\{0pt\}\{14pt\}\s*(?=\\end\{(?:array|tabular)\})/g, "");

  // 2. Chuẩn hóa ký tự xuống dòng
  text = text.replace(/\r\n/g, "\n");

  // 2a. Anti-Cramped Pedagogy Rule: Tự động xuống dòng cho các bước suy luận bị viết dính liền nhau ngoài công thức toán
  {
    const textParts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$]+\$)/g);
    for (let i = 0; i < textParts.length; i += 2) {
      if (!textParts[i]) continue;
      textParts[i] = textParts[i].replace(
        /([.:;])\s+(?=(?:Theo (?:giả thiết|đề bài|bài ra)|Từ (?:giả thiết|đề bài|đó)|Gọi\s+[\$a-zA-Z0-9]|Ta có\b|Do đó\b|Suy ra\b|Khi đó\b|Mặt khác\b|Bài toán trở thành\b|Ta đi tìm\b|Vẽ (?:miền nghiệm|các đường thẳng|đồ thị)|Miền nghiệm là\b|Tập phương án\b|Xét tại các đỉnh\b|Thay (?:lần lượt|tọa độ)\b|Vậy\b|Kết luận\b|Bước \d+:|Lời giải chi tiết:))/g,
        "$1\n\n"
      );
    }
    text = textParts.join("");
  }

  // 2b. Xử lý môi trường \begin{cases} / \begin{bmatrix} / \begin{aligned} / \begin{matrix} TRƯỚC autoWrapBareLatex
  // Hỗ trợ cả chuỗi hệ phương trình nối nhau bằng \Leftrightarrow hoặc \Rightarrow
  {
    const mathSplit = text.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
    for (let i = 0; i < mathSplit.length; i++) {
      if (i % 2 === 1) {
        // Bên trong khối toán học đã có $...$ hoặc $$...$$: làm sạch dấu $ bị lọt vào bên trong \begin{cases}...\end{cases}
        mathSplit[i] = mathSplit[i].replace(
          /(\\begin\{(?:cases|bmatrix|aligned|matrix)\})([\s\S]*?)(\\end\{(?:cases|bmatrix|aligned|matrix)\})/g,
          (_m, openTag, innerBody, closeTag) => `${openTag}${innerBody.replace(/\$/g, "")}${closeTag}`
        );
      } else if (mathSplit[i]) {
        // Bên ngoài khối toán học: tự động gom chuỗi \begin{cases}...\end{cases} (kể cả nối qua \Leftrightarrow / \Rightarrow) vào $$...$$
        mathSplit[i] = mathSplit[i].replace(
          /((?:[a-zA-Z0-9_]+\s*=\s*)?\\begin\{(?:cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(?:cases|bmatrix|aligned|matrix)\}(?:\s*(?:\\Leftrightarrow|\\Rightarrow|\\Leftarrow|\\iff|<=>|=>)\s*\\begin\{(?:cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(?:cases|bmatrix|aligned|matrix)\})*(?:\s*\(\*\))?)/g,
          (match) => {
            const cleaned = match.replace(/\$/g, "").trim();
            return `\n$$\n${cleaned}\n$$\n`;
          }
        );
      }
    }
    text = mathSplit.join("");
  }

  // 2c. Tự động bọc \begin{aligned} ... \end{aligned} cho khối display math có ký tự canh hàng &
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (match, inner) => {
    const trimmed = inner.trim();
    if (
      trimmed.includes("&") &&
      !trimmed.includes("\\begin{aligned}") &&
      !trimmed.includes("\\begin{cases}") &&
      !trimmed.includes("\\begin{matrix}") &&
      !trimmed.includes("\\begin{bmatrix}") &&
      !trimmed.includes("\\begin{array}")
    ) {
      return `\n$$\n\\begin{aligned}\n${trimmed}\n\\end{aligned}\n$$\n`;
    }
    return match;
  });

  // 3. Auto-wrap bare LaTeX commands
  text = autoWrapBareLatex(text);

  // 4. Clean isolated dollar artifacts
  text = text.replace(/\$\$\s*\$\$/g, () => "\n\n");

  // 5. Chuẩn hóa ký hiệu Tổ hợp / Chỉnh hợp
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

  // 5b. Chuẩn hóa ký hiệu đồng vị / hạt nhân phóng xạ
  const chemElemPattern =
    "(?:U|He|Pu|Th|Ra|Po|Pb|Na|H|C|N|O|Fe|Cu|Al|Co|Kr|Xe|Rn|I|Cs|Sr|Y|Tc|Au|Ag|Li|Be|B|F|Ne|Mg|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Ni|Zn|Ga|Ge|As|Se|Br|Rb|Zr|Nb|Mo|Ru|Rh|Pd|Cd|In|Sn|Sb|Te|Ba|La|Ce|Pr|Nd|Pm|Sm|Eu|Gd|Tb|Dy|Ho|Er|Tm|Yb|Lu|Hf|Ta|W|Re|Os|Ir|Pt|Hg|Tl|Bi|At|Fr|Ac|Pa|Np|Am|Cm|Bk|Cf|Es|Fm|Md|No|Lr|Rf|Db|Sg|Bh|Hs|Mt|Ds|Rg|Cn|Nh|Fl|Mc|Lv|Ts|Og|\\\\text\\{[A-Z][a-z]?\\}|\\\\mathrm\\{[A-Z][a-z]?\\})";
  const isoRegex1 = new RegExp(
    `(?:\\{\\})?\\^\\{?(\\d+)\\}?_\\{?(\\d+)\\}?(${chemElemPattern})\\b`,
    "g"
  );
  const isoRegex2 = new RegExp(
    `(?:\\{\\})?_\\{?(\\d+)\}?\\^\\{?(\\d+)\}?(${chemElemPattern})\\b`,
    "g"
  );

  text = text.replace(isoRegex1, (_m, a, z, elem) => {
    const cleanElem =
      elem.startsWith("\\text{") || elem.startsWith("\\mathrm{")
        ? elem
        : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });
  text = text.replace(isoRegex2, (_m, z, a, elem) => {
    const cleanElem =
      elem.startsWith("\\text{") || elem.startsWith("\\mathrm{")
        ? elem
        : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });

  // 7. Sửa các lỗi OCR LaTeX phổ biến
  text = text.replace(/\\(log|ln|sin|cos|tan|cot|lim|max|min)\s+_/g, "\\$1_");
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  text = text.replace(/\\frac\s+\{/g, "\\frac{");

  // 7b. Chuẩn hóa tỷ lệ phân số theo ngữ cảnh toán học:
  // - Phân số độc lập được nâng cấp lên \dfrac để nét phân số thông thoáng, không cắt ngang chữ.
  // - Phân số bên trong chỉ số dưới (_{...}) hoặc chỉ số trên (^{...}) được giữ nguyên \frac
  //   để bảo tồn trục tọa độ TeX chuẩn, tránh kéo cơ số logarit hay số mũ tụt sâu xuống dưới dòng.
  text = normalizeFractions(text);
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");
  text = text.replace(/(\s+|\(|\$)\/=(\s+|\)|\$)/g, "$1\\neq $2");
  text = text.replace(/(\s+|\(|\$)!=(\s+|\)|\$)/g, "$1\\neq $2");

  // 8. Tách khoảng trắng tự nhiên và chuẩn hóa ranh giới công thức toán
  text = cleanMathAndProseSpacing(text);

  // 9. Tự động bọc $...$ cho đáp án hoặc biểu thức toán đơn lẻ chưa có delimiter
  const trimmed = text.trim();
  if (
    !trimmed.includes("$") &&
    !/[à-ỹÀ-Ỹ]/.test(trimmed) &&
    /(\\dfrac|\\frac|\\sqrt|\\int|\\sum|\\prod|\\log|\\ln|\\sin|\\cos|\\tan|\\cot|\\lim|\\alpha|\\beta|\\gamma|\\delta|\\theta|\\pi|\\lambda|\\mu|\\omega|\\Delta|\\Omega|\\infty|\\partial|\\le|\\ge|\\ne|\\approx|\\pm|\\mp|\\times|\\cdot|\\in|\\notin|\\subset|\\cup|\\cap|\\vec|\\rightarrow|\\leftarrow|\\Rightarrow|\\Leftarrow|\\Leftrightarrow|\^|\_\{)/.test(
      trimmed
    )
  ) {
    text = `$${trimmed}$`;
  }

  // 10. Tự động chuẩn hóa đường dẫn ảnh
  text = text.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");

  return text;
}

/**
 * Phát hiện ký hiệu công thức LaTeX trần chưa được bao bởi dấu $
 */
export function detectBareLatex(str: string): boolean {
  if (!str) return false;
  // Bỏ các khối display math $$...$$
  let stripped = str.replace(/\$\$[\s\S]*?\$\$/g, "");
  // Bỏ các khối inline math $...$
  stripped = stripped.replace(/\$[^\$]+?\$/g, "");
  // Kiểm tra các lệnh LaTeX toán học đặc trưng bị rò rỉ ra ngoài
  const bareLatexRegex = /\\(frac|dfrac|sqrt|ln|log|left|right|cdot|alpha|beta|gamma|theta|int|sum|lim|times|pm|approx|leq|geq|neq|rightarrow|Leftarrow|Leftrightarrow)\b/;
  return bareLatexRegex.test(stripped);
}

const VN_DIACRITICS_REGEX = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệđìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
const VN_COMMON_STOPWORDS = new Set([
  "va", "hoac", "hay", "voi", "trong", "cho", "tam", "giac", "co", "cac",
  "dinh", "diem", "goi", "la", "trong", "tam", "cua", "xac", "dinh", "de",
  "vuong", "tai", "phuong", "trinh", "duong", "tron", "tiep", "xuc", "hai",
  "truc", "neu", "thi", "vo", "nghiem", "vay", "dap", "so", "can", "dien",
  "ta", "ma", "tieu", "elip", "parabol", "hypebol"
]);

function isVietnameseWord(word: string): boolean {
  if (!word) return false;
  const clean = word.replace(/^[^\w\u00C0-\u1EF9]+|[^\w\u00C0-\u1EF9]+$/g, "").toLowerCase();
  if (!clean) return false;
  if (VN_DIACRITICS_REGEX.test(clean)) return true;
  if (VN_COMMON_STOPWORDS.has(clean)) return true;
  return false;
}

function isNakedMathChunk(text: string): boolean {
  if (!text) return false;
  if (/\\[a-zA-Z]+/.test(text)) return true;
  if (/[\^_]/.test(text) && !/[a-zA-Z]{3,}_/.test(text)) return true;
  if (/[=<>]\s*\d+/.test(text) && !VN_DIACRITICS_REGEX.test(text)) return true;
  return false;
}

function autoEncloseLine(line: string): string {
  let bullet = "";
  const mBullet = line.match(/^(\s*[-*•]\s+)(.*)$/);
  let content = line;
  if (mBullet) {
    bullet = mBullet[1];
    content = mBullet[2];
  }

  const parts = content.split(/(\s+)/);
  const tokenTypes: Array<{ type: "space" | "vn" | "non_vn"; val: string }> = [];
  for (const p of parts) {
    if (!p) continue;
    if (/^\s+$/.test(p)) {
      tokenTypes.push({ type: "space", val: p });
    } else if (isVietnameseWord(p)) {
      tokenTypes.push({ type: "vn", val: p });
    } else {
      tokenTypes.push({ type: "non_vn", val: p });
    }
  }

  const result: string[] = [];
  let i = 0;
  while (i < tokenTypes.length) {
    const t = tokenTypes[i];
    if (t.type === "vn" || t.type === "space") {
      result.push(t.val);
      i++;
    } else {
      const chunkTokens: string[] = [];
      while (
        i < tokenTypes.length &&
        (tokenTypes[i].type === "non_vn" ||
          (tokenTypes[i].type === "space" &&
            i + 1 < tokenTypes.length &&
            tokenTypes[i + 1].type === "non_vn"))
      ) {
        chunkTokens.push(tokenTypes[i].val);
        i++;
      }

      let chunkStr = chunkTokens.join("");
      let trail = "";
      const mTrail = chunkStr.match(/([.,;:!?]+)$/);
      if (mTrail) {
        trail = mTrail[1];
        chunkStr = chunkStr.slice(0, -trail.length);
      }

      if (isNakedMathChunk(chunkStr.trim())) {
        result.push(`$${chunkStr.trim()}$${trail}`);
      } else {
        result.push(`${chunkStr}${trail}`);
      }
    }
  }

  return bullet + result.join("");
}

export function autoEncloseNakedLatex(rawText: string): string {
  if (!rawText) return "";
  let str = String(rawText);

  // Bảo vệ an toàn các thẻ HTML định dạng văn bản
  const preservedHtmlTags: string[] = [];
  const hPrefix = "___EXISTING_HTML_TAG_";
  str = str.replace(/<\/?[a-zA-Z][^>]*>/g, (m) => {
    const id = preservedHtmlTags.length;
    preservedHtmlTags.push(m);
    return `${hPrefix}${id}___`;
  });

  const preservedTokens: string[] = [];
  const pPrefix = "___EXISTING_MATH_";

  str = str.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\])/g, (m) => {
    const id = preservedTokens.length;
    preservedTokens.push(m);
    return `${pPrefix}${id}___`;
  });

  str = str.replace(/(\$[^$\n]+\$|\\\([\s\S]*?\\\))/g, (m) => {
    const id = preservedTokens.length;
    preservedTokens.push(m);
    return `${pPrefix}${id}___`;
  });

  str = str.replace(/(\\begin\{(cases|matrix|pmatrix|bmatrix|aligned|array|gathered)\}[\s\S]*?\\end\{\2\})/g, (m) => {
    const id = preservedTokens.length;
    preservedTokens.push(`$$\n${m}\n$$`);
    return `${pPrefix}${id}___`;
  });

  const lines = str.split("\n");
  const newLines = lines.map((line) => {
    if (line.includes(pPrefix) || line.trim().startsWith("**")) {
      return line;
    }
    return autoEncloseLine(line);
  });

  str = newLines.join("\n");

  preservedTokens.forEach((tok, idx) => {
    str = str.replace(`${pPrefix}${idx}___`, () => tok);
  });

  preservedHtmlTags.forEach((tok, idx) => {
    str = str.replace(`${hPrefix}${idx}___`, () => tok);
  });

  return str;
}

