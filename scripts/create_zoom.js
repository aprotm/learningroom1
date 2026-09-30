const fs = require('fs');
const katex = require('katex');

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="E:/hsa-practice-platform/node_modules/katex/dist/katex.min.css">
  <style>
    body { font-size: 28px; padding: 50px; font-family: sans-serif; background: #fff; color: #111; }
    .item { margin: 40px 0; border-bottom: 1px dashed #ccc; padding-bottom: 20px; }
  </style>
</head>
<body>
  <div class="item">1. Default isotope: ${katex.renderToString('^{235}_{92}U')}</div>
  <div class="item">2. Empty base: ${katex.renderToString('{}^{235}_{92}\\mathrm{U}')}</div>
  <div class="item">3. Substack: ${katex.renderToString('{\\substack{235\\\\92}}\\mathrm{U}')}</div>
  <div class="item">4. Inline frac with sqrt: ${katex.renderToString('y = \\frac{x+m}{\\sqrt{x^2+6}}')}</div>
  <div class="item">5. Dfrac with sqrt: ${katex.renderToString('y = \\dfrac{x+m}{\\sqrt{x^2+6}}')}</div>
  <div class="item">6. Dfrac with displaystyle: ${katex.renderToString('\\displaystyle y = \\frac{x+m}{\\sqrt{x^2+6}}')}</div>
</body>
</html>`;

fs.writeFileSync('E:/testcapture/test_zoom.html', html);
console.log('Saved test_zoom.html');
