/**
 * Utility helper to preprocess and sanitize LaTeX strings before rendering in KaTeX / ReactMarkdown
 */

export function autoWrapBareLatex(str: string): string {
  if (!str || typeof str !== "string") return str;
  const parts = str.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);

  for (let i = 0; i < parts.length; i += 2) {
    let segment = parts[i];
    if (!segment) continue;

    segment = segment.replace(
      /(\\([a-zA-Z]+)(?:\{[^}]*\}|\[[^\]]*\])*(?:_\{?[^}\s\\]+\}?)?(?:\^\{?[^}\s\\]+\}?)?)/g,
      (match, expr, cmd) => {
        if (
          ["begin", "end", "newline", "indent", "vspace", "hspace", "Images", "href"].includes(
            cmd
          )
        ) {
          return match;
        }
        return `$${expr}$`;
      }
    );
    parts[i] = segment;
  }

  return parts.join("");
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

export function preprocessLatex(content: string): string {
  if (!content) return "";
  let text = content;

  // 1. Convert \begin{tabular} to \begin{array} and wrap in $$...$$
  // Strip inner $ delimiters and replace \textbf with \text for clean KaTeX rendering
  text = text.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      const cleanCols = colSpec.replace(/[lr]/g, "c");
      let cleanBody = body.replace(/\$/g, "").trim();
      cleanBody = cleanBody.replace(/\\textbf\{/g, "\\text{");
      // Add proper spacing around \hline so rows don't collide with the divider line
      cleanBody = cleanBody.replace(/\\\\(?:\s*\\hline|\\hline)/g, "\\\\[4pt] \\hline \\rule{0pt}{14pt}");
      return `\n$$\n\\begin{array}{${cleanCols}}\n${cleanBody}\n\\end{array}\n$$\n`;
    }
  );

  // 1b. Thêm khoảng cách đệm cho đường kẻ ngang \hline trong bảng array để tránh chạm ký tự dòng dưới
  text = text.replace(/\\\\(?:\s*\\hline|\\hline)\s*/g, "\\\\[4pt] \\hline \\rule{0pt}{14pt} ");

  // 2. Chuẩn hóa ký tự xuống dòng
  text = text.replace(/\r\n/g, "\n");

  // 3. Auto-wrap bare LaTeX commands
  text = autoWrapBareLatex(text);

  // 4. Clean isolated dollar artifacts
  text = text.replace(/\$\$\s*\$\$/g, "$$");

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

  // 6. Xử lý môi trường \begin{cases} / \begin{bmatrix}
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

  // 8. Tách khoảng trắng tự nhiên
  text = text.replace(/([a-zA-Z0-9à-ỹÀ-Ỹ])(\$[^$\n]+\$)/g, "$1 $2");
  text = text.replace(/(\$[^$\n]+\$)([a-zA-Z0-9à-ỹÀ-Ỹ])/g, "$1 $2");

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
