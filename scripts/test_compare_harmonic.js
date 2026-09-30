const { spawn } = require('child_process');
const fs = require('fs');

async function testDfrac() {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="http://localhost:3000/katex.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; background: #f8fafc; }
    .card { background: #fff; padding: 24px; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 800px; margin-bottom: 24px; }
    .title { font-weight: 600; color: #64748b; font-size: 14px; margin-bottom: 8px; }
    .content { font-size: 17px; line-height: 1.8; color: #0f172a; }
    .katex { font-size: 1.12em; color: #0f172a; }
    .katex, .katex * { box-sizing: content-box; }
    .katex .hline, .katex .katex-hline { border-bottom: 1.5px solid #0f172a !important; display: block !important; width: 100% !important; }
    .katex .vertical-separator { border-right: 1.5px solid #0f172a !important; }
  </style>
</head>
<body>
  <div class="card">
    <div class="title">CASE 4 (Display Fraction \\dfrac):</div>
    <div class="content" id="c4-dfrac">
      Tìm số tiệm cận đứng của đồ thị hàm số <span class="katex-render" data-math="y = \\dfrac{\\sqrt{x+4}-2}{x^2-x}"></span>.
    </div>
  </div>

  <div class="card">
    <div class="title">CASE 1 (Nested Exponent):</div>
    <div class="content" id="c1">
      Số nghiệm thực của phương trình <span class="katex-render" data-math="2^{x^2 - x} = 4"></span> là bao nhiêu?
    </div>
  </div>

  <div class="card">
    <div class="title">CASE 2 (Logarithm Subscript):</div>
    <div class="content" id="c2">
      Đạo hàm của hàm số <span class="katex-render" data-math="y = \\log_3(x^2+1)"></span> là:
    </div>
  </div>

  <div class="card">
    <div class="title">CASE 3 (Exponent Inequality):</div>
    <div class="content" id="c3">
      Tập nghiệm của bất phương trình <span class="katex-render" data-math="3^{2x-1} < 27"></span> là:
    </div>
  </div>

  <div class="card">
    <div class="title">CASE 5 (Sign Table with proper padding):</div>
    <div class="content" id="c5">
      Cho hàm số $y = f(x)$ có bảng xét dấu đạo hàm như sau:
      <div class="katex-render" data-display="true" data-math="\\begin{array}{c|cccccc} x & -\\infty & & -1 & & 2 & & +\\infty \\\\[4pt] \\hline \\rule{0pt}{14pt} f'(x) & & + & 0 & - & 0 & + & \\end{array}"></div>
      Hàm số đã cho đạt cực đại tại điểm nào?
    </div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.47/dist/katex.min.js"></script>
  <script>
    document.querySelectorAll('.katex-render').forEach(el => {
      const math = el.getAttribute('data-math');
      const isDisplay = el.getAttribute('data-display') === 'true';
      katex.render(math, el, { displayMode: isDisplay, throwOnError: false });
    });
  </script>
</body>
</html>`;

  fs.writeFileSync('public/test_compare_harmonic.html', html);
  console.log('Saved test file to public/test_compare_harmonic.html');
}

testDfrac().catch(console.error);
