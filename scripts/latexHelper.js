
/**
 * Tự động cân bằng và chữa lành các dấu $ bị thiếu cặp (Delimiter Parity Healing)
 * Ngăn chặn triệt để hiện tượng Delimiter Parity Inversion khi một công thức bị thiếu dấu $ đóng
 */
function healUnclosedDelimiters(content) {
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
function isImageEmbeddedInText(text, imageUrl) {
  if (!text) return false;
  if (/!\[.*?\]\([^)]+\)/.test(text)) return true;
  if (!imageUrl) return false;

  const cleanUrl = imageUrl.replace(/^\/+/, "").trim().toLowerCase();
  const filename = cleanUrl.split("/").pop()?.split("?")[0];
  const cleanText = text.toLowerCase();

  if (cleanText.includes(cleanUrl)) return true;
  if (filename && cleanText.includes(filename)) return true;

  return false;
}

"use strict";
/**
 * Utility helper to preprocess and sanitize LaTeX strings before rendering in KaTeX / ReactMarkdown
 */
const { compileMathInText, compileRawMathToLatex } = require("./mathCompiler.js");
Object.defineProperty(exports, "__esModule", { value: true });
exports.autoWrapBareLatex = autoWrapBareLatex;
exports.enhanceKatexHtml = enhanceKatexHtml;
exports.normalizeFractions = normalizeFractions;
exports.preprocessLatex = preprocessLatex;
exports.healUnclosedDelimiters = healUnclosedDelimiters;
exports.isImageEmbeddedInText = isImageEmbeddedInText;
exports.decodeHtmlEntities = decodeHtmlEntities;
exports.normalizeMarkdownQuotes = normalizeMarkdownQuotes;
exports.compileMathInText = compileMathInText;
exports.compileRawMathToLatex = compileRawMathToLatex;

function decodeHtmlEntities(content) {
    if (!content || typeof content !== "string")
        return content;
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

function enhanceKatexHtml(html) {
    if (!html || typeof html !== "string")
        return html;
    return html.replace(/<span class="mord">−<\/span>/g, '<span class="mord math-minus">−</span>');
}
function autoWrapBareLatex(str) {
    if (!str || typeof str !== "string")
        return str;
    var parts = str.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);
    for (var i = 0; i < parts.length; i += 2) {
        var segment = parts[i];
        if (!segment)
            continue;
        segment = segment.replace(/(\\([a-zA-Z]+)(?:\{[^}]*\}|\[[^\]]*\])*(?:_\{?[^}\s\\]+\}?)?(?:\^\{?[^}\s\\]+\}?)?)/g, function (match, expr, cmd) {
            if (["begin", "end", "newline", "indent", "vspace", "hspace", "Images", "href"].includes(cmd)) {
                return match;
            }
            return "$".concat(expr, "$");
        });
        parts[i] = segment;
    }
    return parts.join("");
}
function normalizeFractions(text) {
    var result = "";
    var i = 0;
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
                var depth = 1;
                while (i < text.length && depth > 0) {
                    if (text[i] === "{") {
                        depth++;
                        result += text[i];
                        i++;
                    }
                    else if (text[i] === "}") {
                        depth--;
                        result += text[i];
                        i++;
                    }
                    else if (text.slice(i).startsWith("\\dfrac")) {
                        result += "\\frac";
                        i += 6;
                    }
                    else {
                        result += text[i];
                        i++;
                    }
                }
            }
            continue;
        }
        // Upgrade independent fractions to \dfrac for optimal readability & clearance
        if (text.slice(i).startsWith("\\frac") && (i === 0 || !/[a-zA-Z0-9]/.test(text[i - 1]))) {
            var nextChar = text[i + 5];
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
function cleanMathAndProseSpacing(content) {
    if (!content || typeof content !== "string")
        return content;
    var parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);
    for (var i = 0; i < parts.length; i++) {
        if (i % 2 === 1) {
            var seg = parts[i];
            if (seg.startsWith("$$") && seg.endsWith("$$")) {
                parts[i] = "\n$$\n" + seg.slice(2, -2).trim() + "\n$$\n";
            } else if (seg.startsWith("$") && seg.endsWith("$")) {
                parts[i] = "$" + seg.slice(1, -1).trim() + "$";
            }
        } else {
            var text = parts[i];
            if (!text)
                continue;
            if (i > 0 && !/^\s/.test(text)) {
                if (/^[a-zA-Z0-9\u00C0-\u1EF9]/.test(text) || /^\([a-zA-Z0-9\u00C0-\u1EF9]/.test(text)) {
                    text = " " + text;
                }
            }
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
function normalizeMarkdownQuotes(content) {
    if (!content || typeof content !== "string")
        return content;
    var parts = content.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);
    for (var i = 0; i < parts.length; i += 2) {
        var seg = parts[i];
        if (!seg)
            continue;
        // 0. In đậm + In nghiêng bọc dấu ngoặc trong 3 dấu hoa thị: ***"..."***, ***“...”***
        seg = seg.replace(/\*\*\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*\*\*/g, "<strong><em>$1</em></strong>");
        // 1. In đậm bọc dấu ngoặc: **"..."**, **“...”**, **‘...’**, **'...'**, **«...»**, **„...”**, **\"...\"**
        seg = seg.replace(/\*\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*\*/g, "<strong>$1</strong>");
        // 2. In nghiêng bọc dấu ngoặc: *"..."*, *“...”*, *‘...’*, *'...'*, *«...»*, *„...”*, *\"...\"*
        seg = seg.replace(/(?<!\*)\*\s*(\\?[“"‘'«„](?:[^\n*]|\n(?!\n))*?\\?[”"’'»][,.;:!?]?)\s*\*(?!\*)/g, "<em>$1</em>");
        parts[i] = seg;
    }
    return parts.join("");
}

function convertTabularToMarkdown(content) {
  if (!content || !content.includes('\\begin{tabular}')) return content;
  return content.replace(
    /\\begin\{tabular\}\{[^}]*\}\s*([\s\S]*?)\\end\{tabular\}/g,
    (match, inner) => {
      const rows = inner
        .split(/\\\\/)
        .map((r) => r.replace(/\\hline/g, "").trim())
        .filter((r) => r.length > 0);

      if (rows.length === 0) return match;

      const parsedRows = rows.map((r) =>
        r.split("&").map((c) => {
          let cell = c.trim();
          cell = cell.replace(/\\textbf\{([^}]+)\}/g, "**$1**");
          return cell;
        })
      );

      const colCount = Math.max(...parsedRows.map((r) => r.length));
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

function preprocessLatex(content) {
  if (!content) return "";
    if (!content)
        return "";
    var text = healUnclosedDelimiters(content);
    // 0000a. Chuẩn hóa khoảng trắng bên trong thẻ HTML định dạng văn bản (e.g. <u >, </u >, < / u >)
    text = text.replace(/<\s*(\/)?\s*(u|b|i|strong|em|mark)\s*>/gi, "<$1$2>");
    text = text.replace(/<\s*br\s*\/?\s*>/gi, "<br/>");
    // 000. Giải mã các thực thể HTML tránh lỗi sập bộ phân tích KaTeX
    text = decodeHtmlEntities(text);
    // 000b. Chuẩn hóa nhấn mạnh Markdown bọc dấu ngoặc kép thành thẻ HTML emphasis tags
    text = normalizeMarkdownQuotes(text);

    // 0a2. Chuẩn hóa môi trường rỗng \begin{} / \end{} do lỗi OCR
    text = text.replace(/\\begin\{\s*\}/g, "\\begin{cases}").replace(/\\end\{\s*\}/g, "\\end{cases}");

    // 0c. Chuẩn hóa khoảng trắng bên trong dấu $...$ và $$...$$ bằng tokenizer an toàn
    text = cleanMathAndProseSpacing(text);

    // 1. Convert \begin{tabular} to \begin{array} and wrap in $$...$$
    // Strip inner $ delimiters and replace \textbf with \text for clean KaTeX rendering
    text = text.replace(/\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g, function (_m, colSpec, body) {
        var cleanCols = colSpec.replace(/[lr]/g, "c");
        var cleanBody = body.replace(/\$/g, "").trim();
        cleanBody = cleanBody.replace(/\\textbf\{/g, "\\text{");
        // Add proper spacing around intermediate \hline so rows don't collide with the divider line
        // Do not append \rule{0pt}{14pt} on the final trailing \hline before \end{array}
        cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)(?!\s*$)/g, "\\\\[4pt] \\hline \\rule{0pt}{14pt}");
        cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)\s*$/g, "\\\\[4pt] \\hline");
        return "\n$$\n\\begin{array}{".concat(cleanCols, "}\n").concat(cleanBody, "\n\\end{array}\n$$\n");
    });
    // 1b. Thêm khoảng cách đệm cho đường kẻ ngang \hline trong bảng array để tránh chạm ký tự dòng dưới
    // Tuyệt đối không chèn \rule{0pt}{14pt} vào đường kẻ đáy ngay trước \end{array} / \end{tabular}
    text = text.replace(/\\\\(?:\s*\\hline|\\hline)(?!\s*\\end\{(?:array|tabular)\})\s*/g, "\\\\[4pt] \\hline \\rule{0pt}{14pt} ");
    text = text.replace(/\\\\(?:\s*\\hline|\\hline)\s*(?=\\end\{(?:array|tabular)\})/g, "\\\\[4pt] \\hline ");
    // Dọn dẹp an toàn: xóa \rule{0pt}{14pt} nếu còn sót ngay trước \end{array} hoặc \end{tabular}
    text = text.replace(/\\rule\{0pt\}\{14pt\}\s*(?=\\end\{(?:array|tabular)\})/g, "");
    // 2. Chuẩn hóa ký tự xuống dòng
    text = text.replace(/\r\n/g, "\n");
    // 3. Auto-wrap bare LaTeX commands
    text = autoWrapBareLatex(text);
    // 4. Clean isolated dollar artifacts
    text = text.replace(/\$\$\s*\$\$/g, "$$");
    // 5. Chuẩn hóa ký hiệu Tổ hợp / Chỉnh hợp
    text = text.replace(/\b([cC])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g, function (_m, _c, n, k) {
        var cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
        var cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
        return "\\mathrm{C}_{".concat(cleanN, "}^{").concat(cleanK, "}");
    });
    text = text.replace(/\b([aA])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g, function (_m, _a, n, k) {
        var cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
        var cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
        return "\\mathrm{A}_{".concat(cleanN, "}^{").concat(cleanK, "}");
    });
    // 5b. Chuẩn hóa ký hiệu đồng vị / hạt nhân phóng xạ
    var chemElemPattern = "(?:U|He|Pu|Th|Ra|Po|Pb|Na|H|C|N|O|Fe|Cu|Al|Co|Kr|Xe|Rn|I|Cs|Sr|Y|Tc|Au|Ag|Li|Be|B|F|Ne|Mg|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Ni|Zn|Ga|Ge|As|Se|Br|Rb|Zr|Nb|Mo|Ru|Rh|Pd|Cd|In|Sn|Sb|Te|Ba|La|Ce|Pr|Nd|Pm|Sm|Eu|Gd|Tb|Dy|Ho|Er|Tm|Yb|Lu|Hf|Ta|W|Re|Os|Ir|Pt|Hg|Tl|Bi|At|Fr|Ac|Pa|Np|Am|Cm|Bk|Cf|Es|Fm|Md|No|Lr|Rf|Db|Sg|Bh|Hs|Mt|Ds|Rg|Cn|Nh|Fl|Mc|Lv|Ts|Og|\\\\text\\{[A-Z][a-z]?\\}|\\\\mathrm\\{[A-Z][a-z]?\\})";
    var isoRegex1 = new RegExp("(?:\\{\\})?\\^\\{?(\\d+)\\}?_\\{?(\\d+)\\}?(".concat(chemElemPattern, ")\\b"), "g");
    var isoRegex2 = new RegExp("(?:\\{\\})?_\\{?(\\d+)}?\\^\\{?(\\d+)}?(".concat(chemElemPattern, ")\\b"), "g");
    text = text.replace(isoRegex1, function (_m, a, z, elem) {
        var cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{")
            ? elem
            : "\\mathrm{".concat(elem, "}");
        return "{\\substack{".concat(a, "\\\\").concat(z, "}}").concat(cleanElem);
    });
    text = text.replace(isoRegex2, function (_m, z, a, elem) {
        var cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{")
            ? elem
            : "\\mathrm{".concat(elem, "}");
        return "{\\substack{".concat(a, "\\\\").concat(z, "}}").concat(cleanElem);
    });
    // 6. Xử lý môi trường \begin{cases} / \begin{bmatrix}
    text = text.replace(/(\\begin\{(cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(cases|bmatrix|aligned|matrix)\})/g, function (match, envContent, _type1, _type2, offset) {
        var prefix = text.slice(0, offset);
        var dollarCount = (prefix.match(/\$/g) || []).length;
        var isInsideMath = dollarCount % 2 === 1;
        if (isInsideMath) {
            return match;
        }
        return "\n$$\n".concat(envContent, "\n$$\n");
    });
    // 6b. Tự động bọc \begin{aligned} ... \end{aligned} cho khối display math có ký tự canh hàng &
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, function (match, inner) {
        var trimmed = inner.trim();
        if (
            trimmed.includes("&") &&
            !trimmed.includes("\\begin{aligned}") &&
            !trimmed.includes("\\begin{cases}") &&
            !trimmed.includes("\\begin{matrix}") &&
            !trimmed.includes("\\begin{bmatrix}") &&
            !trimmed.includes("\\begin{array}")
        ) {
            return "\n$$\n\\begin{aligned}\n" + trimmed + "\n\\end{aligned}\n$$\n";
        }
        return match;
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
    var trimmed = text.trim();
    if (!trimmed.includes("$") &&
        !/[à-ỹÀ-Ỹ]/.test(trimmed) &&
        /(\\dfrac|\\frac|\\sqrt|\\int|\\sum|\\prod|\\log|\\ln|\\sin|\\cos|\\tan|\\cot|\\lim|\\alpha|\\beta|\\gamma|\\delta|\\theta|\\pi|\\lambda|\\mu|\\omega|\\Delta|\\Omega|\\infty|\\partial|\\le|\\ge|\\ne|\\approx|\\pm|\\mp|\\times|\\cdot|\\in|\\notin|\\subset|\\cup|\\cap|\\vec|\\rightarrow|\\leftarrow|\\Rightarrow|\\Leftarrow|\\Leftrightarrow|\^|\_\{)/.test(trimmed)) {
        text = "$".concat(trimmed, "$");
    }
    // 10. Tự động chuẩn hóa đường dẫn ảnh
    text = text.replace(/!\[([^\]]*)\]\(Images\/([^)]+)\)/g, "![$1](/Images/$2)");
    return text;
}

function detectBareLatex(str) {
  if (!str) return false;
  var stripped = str.replace(/\$\$[\s\S]*?\$\$/g, "");
  stripped = stripped.replace(/\$[^\$]+?\$/g, "");
  var bareLatexRegex = /\\(frac|dfrac|sqrt|ln|log|left|right|cdot|alpha|beta|gamma|theta|int|sum|lim|times|pm|approx|leq|geq|neq|rightarrow|Leftarrow|Leftrightarrow)\b/;
  return bareLatexRegex.test(stripped);
}
exports.detectBareLatex = detectBareLatex;
