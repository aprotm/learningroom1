const fs = require('fs');
const katex = require('katex');

function k(str) {
  return katex.renderToString(str, { throwOnError: false });
}

const f_frac_sqrt = 'y = \\frac{x+m}{\\sqrt{x^2+6}}';
const f_isotopes = '^{235}_{92}\\text{U}, \\; ^{238}_{92}\\text{U}, \\; ^{4}_{2}\\text{He}, \\; ^{239}_{94}\\text{Pu}';
const f_vector = '\\vec{F}_1, \\; \\vec{v}, \\; \\vec{a}';
const f_frac_linear = 'y = \\frac{mx+4}{x+m}';

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="E:/hsa-practice-platform/node_modules/katex/dist/katex.min.css">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 40px; background: #f1f5f9; color: #0f172a; }
    .title { font-size: 24px; font-weight: 800; margin-bottom: 30px; text-align: center; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; }
    .panel { background: #fff; border-radius: 16px; padding: 25px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); border: 2px solid transparent; }
    .panel-before { border-color: #ef4444; }
    .panel-after { border-color: #10b981; }
    .badge { display: inline-block; padding: 6px 14px; border-radius: 9999px; font-weight: 800; font-size: 13px; margin-bottom: 20px; }
    .badge-before { background: #fee2e2; color: #b91c1c; }
    .badge-after { background: #d1fae5; color: #047857; }
    .item { margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid #f1f5f9; }
    .item-label { font-size: 13px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px; }
    .math-content { font-size: 20px; }

    /* BEFORE: Container has line-height: 1.8 from prose/leading-[1.8], NO .katex isolation */
    .before-container {
      line-height: 1.8;
    }

    /* AFTER: Container has line-height: 1.8 from prose, BUT .katex and its children are isolated */
    .after-container {
      line-height: 1.8;
    }
    .after-container .katex,
    .after-container .katex * {
      line-height: 1.2 !important;
    }
  </style>
</head>
<body>
  <div class="title">Thực Nghiệm Bisect: Ảnh Hưởng Của line-height Lên Layout Hình Học KaTeX</div>

  <div class="grid">
    <!-- CỘT BEFORE -->
    <div class="panel panel-before">
      <div class="badge badge-before">❌ BEFORE: line-height: 1.8 (Chưa cô lập .katex)</div>
      <div class="before-container">
        <div class="item">
          <div class="item-label">1. Phân số chứa căn thức (bq-ocr-quan-1789742758619-vb0lu)</div>
          <div class="math-content">${k(f_frac_sqrt)}</div>
        </div>
        <div class="item">
          <div class="item-label">2. Ký hiệu hạt nhân đồng vị (bq-ocr-scie-323298)</div>
          <div class="math-content">${k(f_isotopes)}</div>
        </div>
        <div class="item">
          <div class="item-label">3. Vector mũi tên gia tốc / lực</div>
          <div class="math-content">${k(f_vector)}</div>
        </div>
        <div class="item">
          <div class="item-label">4. Phân thức bậc nhất (bq-ocr-quan-240165)</div>
          <div class="math-content">${k(f_frac_linear)}</div>
        </div>
      </div>
    </div>

    <!-- CỘT AFTER -->
    <div class="panel panel-after">
      <div class="badge badge-after">✓ AFTER: Cô Lập .katex, .katex * { line-height: 1.2 !important }</div>
      <div class="after-container">
        <div class="item">
          <div class="item-label">1. Phân số chứa căn thức (bq-ocr-quan-1789742758619-vb0lu)</div>
          <div class="math-content">${k(f_frac_sqrt)}</div>
        </div>
        <div class="item">
          <div class="item-label">2. Ký hiệu hạt nhân đồng vị (bq-ocr-scie-323298)</div>
          <div class="math-content">${k(f_isotopes)}</div>
        </div>
        <div class="item">
          <div class="item-label">3. Vector mũi tên gia tốc / lực</div>
          <div class="math-content">${k(f_vector)}</div>
        </div>
        <div class="item">
          <div class="item-label">4. Phân thức bậc nhất (bq-ocr-quan-240165)</div>
          <div class="math-content">${k(f_frac_linear)}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync('E:/testcapture/before_after_bisect.html', html);
console.log('Saved before_after_bisect.html');
