const katex = require('katex');

function preprocessLatex(content) {
  if (!content) return "";
  let text = content;

  text = text.replace(/\r\n/g, "\n");

  // 1. Convert \begin{tabular} to \begin{array} and wrap in $$...$$
  text = text.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      // Convert 'l', 'r', 'p{...}' to 'c' for balanced KaTeX array columns
      const cleanCols = colSpec.replace(/[lr]/g, 'c');
      const cleanBody = body.trim();
      return `\n$$\n\\begin{array}{${cleanCols}}\n${cleanBody}\n\\end{array}\n$$\n`;
    }
  );

  // 2. Combination / Permutation normalization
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

  // 3. Isotope normalization (ONLY match true chemical element symbols / names, NEVER match math variables or \left/\right)
  const chemElemPattern = "(?:U|He|Pu|Th|Ra|Po|Pb|Na|H|C|N|O|Fe|Cu|Al|Co|Kr|Xe|Rn|I|Cs|Sr|Y|Tc|Au|Ag|Li|Be|B|F|Ne|Mg|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Ni|Zn|Ga|Ge|As|Se|Br|Rb|Zr|Nb|Mo|Ru|Rh|Pd|Cd|In|Sn|Sb|Te|Ba|La|Ce|Pr|Nd|Pm|Sm|Eu|Gd|Tb|Dy|Ho|Er|Tm|Yb|Lu|Hf|Ta|W|Re|Os|Ir|Pt|Hg|Tl|Bi|At|Fr|Ac|Pa|Np|Am|Cm|Bk|Cf|Es|Fm|Md|No|Lr|Rf|Db|Sg|Bh|Hs|Mt|Ds|Rg|Cn|Nh|Fl|Mc|Lv|Ts|Og|\\\\text\\{[A-Z][a-z]?\\}|\\\\mathrm\\{[A-Z][a-z]?\\})";
  const isoRegex1 = new RegExp(`(?:\\{\\})?\\^\\{?(\\d+)\\}?_\\{?(\\d+)\\}?(${chemElemPattern})\\b`, "g");
  const isoRegex2 = new RegExp(`(?:\\{\\})?_\\{?(\\d+)\}?\\^\\{?(\\d+)\}?(${chemElemPattern})\\b`, "g");

  text = text.replace(isoRegex1, (_m, a, z, elem) => {
    const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });
  text = text.replace(isoRegex2, (_m, z, a, elem) => {
    const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });

  // 4. Case / Bmatrix environment
  text = text.replace(
    /(\\begin\{(cases|bmatrix|aligned|matrix)\}[\s\S]*?\\end\{(cases|bmatrix|aligned|matrix)\})/g,
    (match, envContent, _type1, _type2, offset) => {
      const prefix = text.slice(0, offset);
      const dollarCount = (prefix.match(/\$/g) || []).length;
      const isInsideMath = dollarCount % 2 === 1;
      if (isInsideMath) return match;
      return `\n$$\n${envContent}\n$$\n`;
    }
  );

  // 5. OCR fixes
  text = text.replace(/\\(log|ln|sin|cos|tan|cot|lim|max|min)\s+_/g, "\\$1_");
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  text = text.replace(/\\frac\s+\{/g, "\\frac{");
  text = text.replace(/\\frac(?=[{\s])/g, "\\dfrac");
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");
  text = text.replace(/(\s+|\(|\$)\/=(\s+|\)|\$)/g, "$1\\neq $2");
  text = text.replace(/(\s+|\(|\$)!=(\s+|\)|\$)/g, "$1\\neq $2");

  // 6. Spacing
  text = text.replace(/([a-zA-Z0-9à-ỹÀ-Ỹ])(\$[^$\n]+\$)/g, "$1 $2");
  text = text.replace(/(\$[^$\n]+\$)([a-zA-Z0-9à-ỹÀ-Ỹ])/g, "$1 $2");

  // 7. Auto-wrap bare LaTeX commands (e.g. \frac{2}{15}, \dfrac{7}{15}) that lack $...$
  const trimmed = text.trim();
  if (
    !trimmed.includes("$") &&
    /(\\dfrac|\\frac|\\sqrt|\\int|\\sum|\\prod|\\log|\\ln|\\sin|\\cos|\\tan|\\cot|\\lim|\\alpha|\\beta|\\gamma|\\delta|\\theta|\\pi|\\lambda|\\mu|\\omega|\\Delta|\\Omega|\\infty|\\partial|\\le|\\ge|\\ne|\\approx|\\pm|\\mp|\\times|\\cdot|\\in|\\notin|\\subset|\\cup|\\cap|\\vec|\\rightarrow|\\leftarrow|\\Rightarrow|\\Leftarrow|\\Leftrightarrow|\^|\_\{)/.test(trimmed)
  ) {
    text = `$${trimmed}$`;
  }

  return text;
}

// TEST CASES
console.log('=== TEST 1: bq-ocr-quan-213492 option text ("\\frac{2}{15}") ===');
const res1 = preprocessLatex("\\frac{2}{15}");
console.log('Result:', res1);

console.log('\n=== TEST 2: bq-ocr-quan-1789742758670-5d1br option A ($C_{15}^{14}...) ===');
const optA = "$C_{15}^{14}\\left(\\frac{1}{4}\\right)^{14}\\left(\\frac{3}{4}\\right)$.";
const res2 = preprocessLatex(optA);
console.log('Result:', res2);
try {
  const math = res2.match(/\$([^$]+)\$/)[1];
  console.log('KaTeX test:', katex.renderToString(math, { throwOnError: true }));
  console.log('-> PASS: KaTeX rendered Combination formula without error!');
} catch (e) {
  console.error('-> FAIL:', e.message);
}

console.log('\n=== TEST 3: bq-ocr-quan-290662 (Tabular question) ===');
const qTab = "Kết quả khảo sát 50 khán giả đã xem một phim điện ảnh và cho điểm phim theo thang điểm 100 được thống kê dưới bảng sau đây:\n\\begin{tabular}{|l|l|l|l|l|l|}\n\\hline\n\\textbf{Số điểm} & $[50; 60)$ & $[60; 70)$ & $[70; 80)$ & $[80; 90)$ & $[90; 100)$ \\\\ \\hline\n\\textbf{Số người} & 4 & 7 & 9 & 18 & 12 \\\\ \\hline\n\\end{tabular}\nKhoảng tứ phân vị của mẫu số liệu ghép nhóm trên bằng bao nhiêu? Kết quả làm tròn đến hàng đơn vị.";
const res3 = preprocessLatex(qTab);
console.log('Result:', res3);
try {
  const mathMatch = res3.match(/\$\$([\s\S]*?)\$\$/)[1];
  console.log('KaTeX test array:', katex.renderToString(mathMatch, { throwOnError: true }));
  console.log('-> PASS: KaTeX rendered tabular as array without error!');
} catch (e) {
  console.error('-> FAIL:', e.message);
}
