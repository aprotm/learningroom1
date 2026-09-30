const fs = require('fs');
const katex = require('katex');

// Same preprocessLatex function from src/lib/latexHelper.ts
function preprocessLatex(content) {
  if (!content) return "";
  let text = content;
  text = text.replace(/\r\n/g, "\n");

  // Isotope
  text = text.replace(
    /(?:\{\})?\^\{?(\d+)\}?_\{?(\d+)\}?([A-Za-z]+|\\[a-zA-Z]+(?:\{[A-Za-z]+\})?)/g,
    (_m, a, z, elem) => {
      const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
      return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
    }
  );
  text = text.replace(
    /(?:\{\})?_\{?(\d+)\}?\^\{?(\d+)\}?([A-Za-z]+|\\[a-zA-Z]+(?:\{[A-Za-z]+\})?)/g,
    (_m, z, a, elem) => {
      const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
      return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
    }
  );

  // Common OCR fixes
  text = text.replace(/\\(log|ln|sin|cos|tan|cot|lim|max|min)\s+_/g, "\\$1_");
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  text = text.replace(/\\frac\s+\{/g, "\\frac{");
  text = text.replace(/\\frac(?=[{\s])/g, "\\dfrac");
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");
  text = text.replace(/(\s+|\(|\$)\/=(\s+|\)|\$)/g, "$1\\neq $2");
  text = text.replace(/(\s+|\(|\$)!=(\s+|\)|\$)/g, "$1\\neq $2");

  // Spacing
  text = text.replace(/([a-zA-Z0-9à-ỹÀ-Ỹ])(\$[^$\n]+\$)/g, "$1 $2");
  text = text.replace(/(\$[^$\n]+\$)([a-zA-Z0-9à-ỹÀ-Ỹ])/g, "$1 $2");

  return text;
}

function renderMath(text) {
  const processed = preprocessLatex(text);
  return processed.replace(/\$([^$]+)\$/g, (_m, math) => {
    try {
      return katex.renderToString(math, { throwOnError: false });
    } catch (e) {
      return math;
    }
  });
}

const q1_text = "Cho các hạt nhân: ${}^{235}_{92}\\text{U}$, ${}^{238}_{92}\\text{U}$, ${}^{4}_{2}\\text{He}$ và ${}^{239}_{94}\\text{Pu}$. Hạt nhân không thể phân hạch là";
const q2_text = "Gọi $S$ là tập hợp các giá trị nguyên dương của tham số $m$ để hàm số $y = \\frac{x+m}{\\sqrt{x^2+6}}$ đồng biến trên $(1; 2)$. Tổng các phần tử của $S$ bằng";
const q3_text = "Có bao nhiêu giá trị nguyên của $m$ để hàm số $y = \\frac{mx+4}{x+m}$ nghịch biến trên khoảng $(-1; 1)$ ?";
const q4_options = [
  "\\frac{729}{2048}",
  "\\frac{5}{6}",
  "\\frac{91}{1024}",
  "\\frac{3367}{4096}"
];

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="E:/hsa-practice-platform/node_modules/katex/dist/katex.min.css">
  <style>
    body { font-size: 17px; line-height: 1.8; padding: 40px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; margin-bottom: 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 8px; font-size: 12px; font-weight: 800; background: #e0e7ff; color: #3730a3; margin-bottom: 12px; }
    .options { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
    .option { border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 16px; display: flex; align-items: center; gap: 10px; background: #fff; }
    .opt-circle { width: 28px; height: 28px; border-radius: 50%; border: 1px solid #cbd5e1; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">KHOA HỌC - VẬT LÍ (bq-ocr-scie-323298)</div>
    <div>${renderMath(q1_text)}</div>
  </div>

  <div class="card">
    <div class="badge">TOÁN HỌC - HÀM SỐ (bq-ocr-quan-1789742758619-vb0lu)</div>
    <div>${renderMath(q2_text)}</div>
  </div>

  <div class="card">
    <div class="badge">TOÁN HỌC - ĐỒ THỊ (bq-ocr-quan-240165)</div>
    <div>${renderMath(q3_text)}</div>
  </div>

  <div class="card">
    <div class="badge">PHÒNG THI / PRACTICE ROOM - CÁC ĐÁP ÁN PHÂN SỐ</div>
    <div class="options">
      ${q4_options.map((opt, i) => `
        <div class="option">
          <div class="opt-circle">${String.fromCharCode(65 + i)}</div>
          <div>${renderMath('$' + opt + '$')}</div>
        </div>
      `).join('')}
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('E:/testcapture/test_verification_screen.html', html);
console.log('Saved test_verification_screen.html');
