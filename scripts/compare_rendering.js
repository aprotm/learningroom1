const fs = require('fs');
const katex = require('katex');

function k(str) {
  return katex.renderToString(str, { throwOnError: false });
}

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="E:/hsa-practice-platform/node_modules/katex/dist/katex.min.css">
  <style>
    body { font-size: 17px; line-height: 1.8; padding: 40px; font-family: sans-serif; background: #fff; color: #0f172a; }
    .box { border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 25px; }
    h3 { margin-top: 0; color: #2563eb; }
  </style>
</head>
<body>
  <div class="box">
    <h3>A. Hien tai (Inline frac va ^{235}_{92}U)</h3>
    <p>Goi $S$ la tap hop cac gia tri nguyen duong cua tham so $m$ de ham so ` + k('y = \\frac{x+m}{\\sqrt{x^2+6}}') + ` dong bien tren $(1; 2)$.</p>
    <p>Cho cac hat nhan: ` + k('^{235}_{92}\\text{U}') + `, ` + k('^{238}_{92}\\text{U}') + `, ` + k('^{4}_{2}\\text{He}') + ` va ` + k('^{239}_{94}\\text{Pu}') + `.</p>
    <p>Dap an: A. ` + k('\\frac{729}{2048}') + ` &nbsp; B. ` + k('\\frac{5}{6}') + ` &nbsp; C. ` + k('\\frac{91}{1024}') + ` &nbsp; D. ` + k('\\frac{3367}{4096}') + `</p>
  </div>

  <div class="box">
    <h3>B. Cai tien 1: dfrac va substack</h3>
    <p>Goi $S$ la tap hop cac gia tri nguyen duong cua tham so $m$ de ham so ` + k('y = \\dfrac{x+m}{\\sqrt{x^2+6}}') + ` dong bien tren $(1; 2)$.</p>
    <p>Cho cac hat nhan: ` + k('{\\substack{235\\\\92}}\\text{U}') + `, ` + k('{\\substack{238\\\\92}}\\text{U}') + `, ` + k('{\\substack{4\\\\2}}\\text{He}') + ` va ` + k('{\\substack{239\\\\94}}\\text{Pu}') + `.</p>
    <p>Dap an: A. ` + k('\\dfrac{729}{2048}') + ` &nbsp; B. ` + k('\\dfrac{5}{6}') + ` &nbsp; C. ` + k('\\dfrac{91}{1024}') + ` &nbsp; D. ` + k('\\dfrac{3367}{4096}') + `</p>
  </div>

  <div class="box">
    <h3>C. Cai tien 2: dfrac va genfrac</h3>
    <p>Goi $S$ la tap hop cac gia tri nguyen duong cua tham so $m$ de ham so ` + k('y = \\dfrac{x+m}{\\sqrt{x^2+6}}') + ` dong bien tren $(1; 2)$.</p>
    <p>Cho cac hat nhan: ` + k('\\genfrac{}{}{0pt}{}{235}{92}\\text{U}') + `, ` + k('\\genfrac{}{}{0pt}{}{238}{92}\\text{U}') + `, ` + k('\\genfrac{}{}{0pt}{}{4}{2}\\text{He}') + ` va ` + k('\\genfrac{}{}{0pt}{}{239}{94}\\text{Pu}') + `.</p>
    <p>Dap an: A. ` + k('\\dfrac{729}{2048}') + ` &nbsp; B. ` + k('\\dfrac{5}{6}') + ` &nbsp; C. ` + k('\\dfrac{91}{1024}') + ` &nbsp; D. ` + k('\\dfrac{3367}{4096}') + `</p>
  </div>
</body>
</html>`;

fs.writeFileSync('E:/testcapture/test_comparison.html', html);
console.log('Saved test_comparison.html');
