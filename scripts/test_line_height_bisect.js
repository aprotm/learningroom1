const fs = require('fs');
const katex = require('katex');

function render(tex) {
  return katex.renderToString(tex, { throwOnError: false });
}

const f1 = 'y = \\frac{x+m}{\\sqrt{x^2+6}}';
const f2 = '^{235}_{92}\\text{U}';
const f3 = '\\vec{F}_1';
const f4 = 'y = \\frac{mx+4}{x+m}';

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="E:/hsa-practice-platform/node_modules/katex/dist/katex.min.css">
  <style>
    body { font-family: sans-serif; padding: 30px; background: #f8fafc; font-size: 17px; }
    .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 30px; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
    h2 { margin-top: 0; font-size: 18px; }
    .formula-row { margin: 15px 0; font-size: 18px; }
    
    /* Case 1: Container with line-height: 1.8 (CURRENT BUGGY SITUATION IN PROSE) */
    .case1 {
      line-height: 1.8;
    }
    
    /* Case 2: Container with line-height: 1.8, but .katex isolated with line-height: 1.2 !important */
    .case2 {
      line-height: 1.8;
    }
    .case2 .katex, .case2 .katex * {
      line-height: 1.2 !important;
    }
    
    /* Case 3: Pure KaTeX default (line-height: normal / 1.2) */
    .case3 {
      line-height: 1.2;
    }
  </style>
</head>
<body>
  <div class="box case1">
    <h2 style="color: #dc2626;">Case 1: Container line-height: 1.8 (NO isolation on .katex)</h2>
    <div class="formula-row">1. Fraction with sqrt: ${render(f1)}</div>
    <div class="formula-row">2. Isotope: ${render(f2)}</div>
    <div class="formula-row">3. Vector: ${render(f3)}</div>
    <div class="formula-row">4. Fraction linear: ${render(f4)}</div>
  </div>

  <div class="box case2">
    <h2 style="color: #16a34a;">Case 2: Container line-height: 1.8 + (.katex, .katex * { line-height: 1.2 !important })</h2>
    <div class="formula-row">1. Fraction with sqrt: ${render(f1)}</div>
    <div class="formula-row">2. Isotope: ${render(f2)}</div>
    <div class="formula-row">3. Vector: ${render(f3)}</div>
    <div class="formula-row">4. Fraction linear: ${render(f4)}</div>
  </div>

  <div class="box case3">
    <h2 style="color: #2563eb;">Case 3: Pure KaTeX default (line-height: 1.2)</h2>
    <div class="formula-row">1. Fraction with sqrt: ${render(f1)}</div>
    <div class="formula-row">2. Isotope: ${render(f2)}</div>
    <div class="formula-row">3. Vector: ${render(f3)}</div>
    <div class="formula-row">4. Fraction linear: ${render(f4)}</div>
  </div>
</body>
</html>`;

fs.writeFileSync('E:/testcapture/test_bisect.html', html);
console.log('Saved test_bisect.html');
