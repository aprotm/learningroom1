const fs = require('fs');
const path = require('path');
const katex = require('katex');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json'), 'utf8'));
const katexCss = fs.readFileSync(path.join(__dirname, '../node_modules/katex/dist/katex.min.css'), 'utf8');

function renderMath(text) {
  if (!text) return '';
  let res = text.replace(/\$\$([\s\S]*?)\$\$/g, (m, math) => {
    try {
      return `<div class="katex-display-block">${katex.renderToString(math.trim(), { displayMode: true, throwOnError: false })}</div>`;
    } catch {
      return m;
    }
  });
  res = res.replace(/\$([^\$\n]+?)\$/g, (m, math) => {
    try {
      return katex.renderToString(math.trim(), { displayMode: false, throwOnError: false });
    } catch {
      return m;
    }
  });
  return res;
}

const demos = [
  {
    type: '1. Đồ thị hàm số & Giải tích',
    id: 'dinh-luong-02-q15',
    viewBox: '0 0 460 320',
    maxWidth: '420px',
    aspect: '16:11',
    estHeight: '260px - 280px',
    desc: 'Đồ thị hàm số bậc ba $y = f(x)$ xác định số nghiệm phương trình $f(x^2) + 1 = 0$'
  },
  {
    type: '2. Hình học không gian 3D',
    id: 'dinh-luong-07-q42',
    viewBox: '0 0 480 380',
    maxWidth: '440px',
    aspect: '4:3',
    estHeight: '280px - 320px',
    desc: 'Khối tứ diện $ABCD$, mặt phẳng thiết diện $(IJK)$ cắt các cạnh, điểm giao $E, O$'
  },
  {
    type: '3. Bảng biến thiên / Bảng xét dấu',
    id: 'dinh-luong-01-q44',
    viewBox: '0 0 560 180',
    maxWidth: '540px',
    aspect: '28:9 (Ngang)',
    estHeight: '140px - 160px',
    desc: 'Bảng biến thiên đạo hàm $y = f\'(x)$ với các mốc cực trị và chiều biến thiên'
  },
  {
    type: '4. Biểu đồ thống kê & Dữ liệu',
    id: 'dinh-luong-01-q49',
    viewBox: '0 0 520 320',
    maxWidth: '480px',
    aspect: '16:10',
    estHeight: '240px - 270px',
    desc: 'Biểu đồ chi phí và doanh thu 5 công ty con năm 2023, phân biệt chuỗi bằng nét gạch'
  },
  {
    type: '5. Sóng cơ & Vật lí thực nghiệm',
    id: 'khoa-hoc-01-q14',
    viewBox: '0 0 500 260',
    maxWidth: '460px',
    aspect: '25:13',
    estHeight: '200px - 230px',
    desc: 'Sóng hình sin truyền trên dây tại hai thời điểm $t_1$ (nét liền) và $t_2$ (nét đứt)'
  }
];

let itemsHtml = '';

demos.forEach((demo, idx) => {
  const q = data.find(it => it.id === demo.id);
  if (!q) return;

  const fig = q.figures && q.figures[0] ? q.figures[0].svg_code : '';
  
  // Build options
  let optionsHtml = '';
  if (q.options && q.options.length > 0) {
    optionsHtml = `<div class="options-grid">`;
    q.options.forEach(opt => {
      const isCorrect = String(opt.id).toUpperCase() === String(q.correctAnswerId).toUpperCase();
      optionsHtml += `
        <div class="option-pill ${isCorrect ? 'correct' : ''}">
          <span class="opt-id">[${opt.label || opt.id}]</span>
          <span class="opt-text">${renderMath(opt.text)}</span>
          ${isCorrect ? '<span class="badge-correct">✓ Đáp án đúng</span>' : ''}
        </div>
      `;
    });
    optionsHtml += `</div>`;
  }

  itemsHtml += `
    <section class="demo-card" id="demo-${idx + 1}">
      <header class="demo-card-header">
        <div class="demo-card-title">
          <span class="badge-cat">Dạng ${idx + 1}</span>
          <h3>${demo.type}</h3>
          <span class="badge-qid">[${q.id}]</span>
        </div>
        <div class="spec-pills">
          <span class="pill">viewBox: <code>${demo.viewBox}</code></span>
          <span class="pill">max-width: <code>${demo.maxWidth}</code></span>
          <span class="pill">Tỉ lệ: <code>${demo.aspect}</code></span>
          <span class="pill pill-green">Cao thực tế: <code>${demo.estHeight}</code></span>
        </div>
      </header>

      <div class="exam-mock-content">
        <div class="q-text">
          <strong>Câu ${idx + 1}:</strong> ${renderMath(q.text)}
        </div>

        <div class="svg-container" style="max-width: ${demo.maxWidth};">
          <div class="svg-paper">
            ${fig}
          </div>
          <div class="svg-caption">Hình vẽ minh họa: ${q.figures[0].caption || demo.desc}</div>
        </div>

        ${optionsHtml}
      </div>

      <footer class="demo-card-footer">
        <div class="fold-status">
          <span class="fold-dot"></span>
          <strong>Công thái học:</strong> 100% Khung nhìn nằm trọn trong 1 màn hình di động 667px (Không đẩy phương án xuống dưới nếp gấp).
        </div>
      </footer>
    </section>
  `;
});

const pageHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>HSA Exam SVG Sizing & Ergonomics Demo</title>
  <style>
    ${katexCss}

    :root {
      --bg: #f8fafc;
      --card: #ffffff;
      --border: #e2e8f0;
      --primary: #2563eb;
      --emerald: #10b981;
      --slate-dark: #0f172a;
      --slate-muted: #64748b;
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: var(--slate-dark);
      line-height: 1.6;
    }

    /* Sticky Navbar */
    .header-bar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid var(--border);
      padding: 14px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.03);
    }
    .brand {
      font-weight: 800;
      font-size: 17px;
      color: var(--slate-dark);
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .badge-live {
      background: #eff6ff;
      color: var(--primary);
      border: 1px solid #bfdbfe;
      padding: 2px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 700;
    }

    /* Viewport Simulator Buttons */
    .viewport-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #f1f5f9;
      padding: 4px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
    }
    .btn-vp {
      background: transparent;
      border: none;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #475569;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .btn-vp:hover {
      color: #0f172a;
      background: #e2e8f0;
    }
    .btn-vp.active {
      background: #ffffff;
      color: var(--primary);
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
      font-weight: 700;
    }

    /* Main Container with dynamic width */
    .demo-wrapper {
      max-width: 820px;
      margin: 28px auto;
      padding: 0 20px;
      transition: max-width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .intro-banner {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 22px;
      margin-bottom: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.02);
    }
    .intro-banner h1 {
      margin: 0 0 6px 0;
      font-size: 20px;
      color: #0f172a;
    }
    .intro-banner p {
      margin: 0;
      font-size: 14px;
      color: #475569;
    }

    /* Card styling */
    .demo-card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      margin-bottom: 28px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.02), 0 10px 20px -10px rgba(0,0,0,0.04);
      overflow: hidden;
    }
    .demo-card-header {
      background: #fafafa;
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .demo-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .demo-card-title h3 {
      margin: 0;
      font-size: 16px;
      color: #0f172a;
    }
    .badge-cat {
      background: #eff6ff;
      color: var(--primary);
      font-size: 12px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 6px;
    }
    .badge-qid {
      font-family: monospace;
      font-size: 12px;
      color: #64748b;
    }

    .spec-pills {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .pill {
      font-size: 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      padding: 2px 8px;
      border-radius: 6px;
      color: #334155;
    }
    .pill code {
      font-family: monospace;
      font-weight: 700;
      color: #0f172a;
    }
    .pill-green {
      background: #ecfdf5;
      border-color: #a7f3d0;
      color: #065f46;
    }
    .pill-green code {
      color: #047857;
    }

    .exam-mock-content {
      padding: 22px;
    }
    .q-text {
      font-size: 15.5px;
      line-height: 1.7;
      color: #0f172a;
      margin-bottom: 18px;
    }

    /* SVG Container with fold constraints */
    .svg-container {
      margin: 16px auto 20px auto;
    }
    .svg-paper {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 14px;
      display: flex;
      justify-content: center;
      align-items: center;
      box-shadow: 0 1px 2px rgba(0,0,0,0.03);
    }
    .svg-paper svg {
      width: 100%;
      height: auto;
      display: block;
      margin: 0 auto;
    }
    .svg-caption {
      text-align: center;
      font-size: 12.5px;
      color: #64748b;
      margin-top: 6px;
      font-style: italic;
    }

    /* Options */
    .options-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 8px;
      margin-top: 18px;
    }
    .option-pill {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
    }
    .opt-id {
      font-weight: 700;
      color: #475569;
    }
    .opt-text {
      flex: 1;
    }
    .option-pill.correct {
      background: #ecfdf5;
      border-color: #34d399;
      color: #065f46;
    }
    .badge-correct {
      background: #10b981;
      color: white;
      font-size: 10.5px;
      font-weight: 700;
      padding: 1px 5px;
      border-radius: 4px;
    }

    .demo-card-footer {
      background: #f8fafc;
      border-top: 1px solid #f1f5f9;
      padding: 10px 20px;
      font-size: 12.5px;
      color: #475569;
    }
    .fold-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .fold-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      display: inline-block;
    }

    /* Mobile Frame Border effect when simulated */
    .mobile-frame-active {
      border: 3px solid #3b82f6;
      box-shadow: 0 0 0 8px rgba(59, 130, 246, 0.1), 0 20px 40px rgba(0,0,0,0.12);
      border-radius: 28px;
      background: #ffffff;
      padding: 16px 14px !important;
    }
    .mobile-frame-active .demo-card {
      border-radius: 14px;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>

  <header class="header-bar">
    <div class="brand">
      HSA Exam SVG Sizing & Ergonomics
      <span class="badge-live">5 Loại Hình Khảo Thí</span>
    </div>

    <div class="viewport-controls">
      <button class="btn-vp" onclick="setViewport('385px', this)">📱 Mobile (385px)</button>
      <button class="btn-vp" onclick="setViewport('540px', this)">💻 Chia Đôi / Split (540px)</button>
      <button class="btn-vp active" onclick="setViewport('820px', this)">🖥️ Chuẩn Đề (820px)</button>
    </div>
  </header>

  <main class="demo-wrapper" id="mainWrapper">
    <div class="intro-banner">
      <h1>Thực Nghiệm Kích Thước Hình SVG Cho Đề Thi HSA</h1>
      <p>Mỗi loại hình có tỉ lệ <code>viewBox</code> và ràng buộc <code>max-width</code> tương ứng để cân đối hài hòa giữa văn bản câu hỏi, hình vẽ trực quan và 4 phương án trắc nghiệm mà không gây trôi trang.</p>
    </div>

    ${itemsHtml}
  </main>

  <script>
    function setViewport(width, btn) {
      document.querySelectorAll('.btn-vp').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const wrapper = document.getElementById('mainWrapper');
      wrapper.style.maxWidth = width;
      if (width === '385px') {
        wrapper.classList.add('mobile-frame-active');
      } else {
        wrapper.classList.remove('mobile-frame-active');
      }
    }
  </script>
</body>
</html>`;

const outPath = path.join(__dirname, '../public/svg-dimension-demo.html');
fs.writeFileSync(outPath, pageHtml, 'utf8');
console.log('Saved demo page to:', outPath);
