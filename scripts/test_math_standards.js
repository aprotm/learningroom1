const katex = require('katex');
const fs = require('fs');
const { spawn } = require('child_process');

const formulas = [
  { label: 'Integral 1 (media_1):', latex: 'I = \\int_0^1 (2x + 1)e^x dx' },
  { label: 'Exponent (media_2):', latex: '3^{2x-1} < 27' },
  { label: 'Integral 2 (media_3):', latex: 'I = \\int_1^e \\frac{\\ln x}{x} dx' },
  { label: 'Log Base frac (media_4 - \\frac):', latex: '\\log_{\\frac{1}{2}} (x - 1) \\ge -2' },
  { label: 'Log Base dfrac (media_4 - \\dfrac):', latex: '\\log_{\\dfrac{1}{2}} (x - 1) \\ge -2' },
];

function generateHtml(withCustomCss = true) {
  const rendered = formulas.map(f => `
    <div style="margin: 16px 0; font-size: 16px;">
      <div style="color: #64748b; font-size: 12px; margin-bottom: 4px;">${f.label}</div>
      <div style="font-family: sans-serif; font-size: 16px;">
        Nghiệm của bất phương trình ${katex.renderToString(f.latex, { throwOnError: false })} là:
      </div>
    </div>
  `).join('');

  const customCss = withCustomCss ? `
    /* HACKED CSS IN CURRENT GLOBALS.CSS */
    .katex {
      font-size: 1.05em !important;
      color: #0f172a;
      text-indent: 0;
      text-rendering: optimizeLegibility;
      border-color: currentColor;
    }
    .katex .mathnormal,
    .katex .mord,
    .katex .mbin,
    .katex .mrel,
    .katex .mopen,
    .katex .mclose,
    .katex .mpunct,
    .katex .sqrt,
    .katex .mop {
      -webkit-text-stroke: 0.25px currentColor;
      text-shadow: 0 0 0.15px currentColor;
    }
    .katex .msupsub .vlist .mtight {
      font-size: 0.72em !important;
      font-weight: 600;
    }
  ` : `
    /* CLEAN OFFICIAL KATEX STANDARD */
    .katex {
      font-size: 1.12em;
      color: #0f172a;
      text-rendering: optimizeLegibility;
    }
    /* Let KaTeX handle all font metrics, msupsub, vlist natively */
  `;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="node_modules/katex/dist/katex.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; background: #fff; }
    ${customCss}
  </style>
</head>
<body>
  <h2>${withCustomCss ? 'HIỆN TẠI (CSS Hack Bị Lỗi)' : 'TIÊU CHUẨN TOÁN HỌC CHUẨN (Clean KaTeX Engine)'}</h2>
  ${rendered}
</body>
</html>`;
}

fs.writeFileSync('test_current_hacks.html', generateHtml(true));
fs.writeFileSync('test_clean_standards.html', generateHtml(false));

console.log('Generated test_current_hacks.html and test_clean_standards.html');
