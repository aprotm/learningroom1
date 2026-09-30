const fs = require('fs');
const katex = require('katex');
const { spawn } = require('child_process');
const path = require('path');
const sharp = require('sharp');

const cases = [
  {
    id: 'case1',
    title: '1. Exponent scaling / nested superscript: 2^{x^2 - x}',
    latex: '2^{x^2 - x} = 4'
  },
  {
    id: 'case2',
    title: '2. Log subscript & fraction options: y = \\log_3(x^2+1)',
    latex: 'y = \\log_3(x^2 + 1)',
    options: [
      "y' = \\dfrac{2x}{(x^2 + 1) \\ln 3}",
      "y' = \\dfrac{2x}{x^2 + 1}",
      "y' = \\dfrac{1}{(x^2 + 1) \\ln 3}",
      "y' = \\dfrac{2x \\ln 3}{x^2 + 1}"
    ]
  },
  {
    id: 'case3',
    title: '3. Exponent jump / sizing: 3^{2x-1} < 27',
    latex: '3^{2x-1} < 27'
  },
  {
    id: 'case4',
    title: '4. Fraction & square root vertical metrics: y = \\frac{\\sqrt{x+4}-2}{x^2-x}',
    latex: 'y = \\dfrac{\\sqrt{x+4}-2}{x^2-x}'
  },
  {
    id: 'case5',
    title: '5. Sign table array: \\begin{array}{c|ccccccc}',
    latex: "\\begin{array}{c|ccccccc} x & -\\infty & \\qquad & -1 & \\qquad & 2 & \\qquad & +\\infty \\\\ \\hline f'(x) & \\qquad & + & 0 & - & 0 & + & \\end{array}"
  }
];

// Read katex.min.css
const katexCss = fs.readFileSync('node_modules/katex/dist/katex.min.css', 'utf8');

// Render HTML
let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    /* Injected KaTeX CSS */
    ${katexCss}
    
    /* Injected App styles */
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 30px;
      background: #f8fafc;
      color: #0f172a;
    }
    .card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      max-width: 800px;
    }
    .case-title {
      font-weight: 700;
      font-size: 14px;
      color: #475569;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .question-text {
      font-size: 17px;
      line-height: 1.8;
      font-weight: 500;
      color: #0f172a;
    }
    .options-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 14px;
    }
    .option-item {
      padding: 14px 16px;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      background: #f8fafc;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 16px;
    }
    .opt-circle {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #e2e8f0;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 12px;
    }
    
    /* APP GLOBALS CSS OVERRIDES */
    .katex {
      font-size: 1.15em;
      color: #0f172a;
      text-indent: 0;
      text-rendering: optimizeLegibility;
      border-color: currentColor;
    }
    .katex, .katex * {
      box-sizing: content-box;
    }
    .katex .katex-mathml {
      display: none !important;
    }
    .katex-display {
      display: block;
      margin: 0.75rem 0 !important;
      overflow-x: auto;
      overflow-y: hidden;
      padding: 0.25rem 0;
      text-align: center;
    }
    .katex-display > .katex {
      display: inline-block;
      max-width: 100%;
      text-align: center;
      white-space: normal;
    }
    .prose {
      line-height: 1.8;
    }
  </style>
</head>
<body>
  <h1 style="font-size: 22px; font-weight: 800; margin-bottom: 24px;">PHÂN TÍCH THỊ GIÁC: 5 TÌNH HUỐNG LỖI RENDER KATEX</h1>
`;

cases.forEach(c => {
  html += `
  <div class="card" id="${c.id}">
    <div class="case-title">${c.title}</div>
    <div class="question-text">
  `;
  if (c.id === 'case1') {
    html += `Số nghiệm thực của phương trình ${katex.renderToString(c.latex, { displayMode: false })} là bao nhiêu?`;
  } else if (c.id === 'case2') {
    html += `Đạo hàm của hàm số ${katex.renderToString(c.latex, { displayMode: false })} là:`;
    html += `<div class="options-grid">`;
    c.options.forEach((opt, idx) => {
      const label = String.fromCharCode(65 + idx);
      const isA = idx === 0;
      const border = isA ? 'border-color: #10b981; background: #ecfdf5;' : '';
      const circle = isA ? 'background: #10b981; color: white;' : '';
      html += `
        <div class="option-item" style="${border}">
          <div class="opt-circle" style="${circle}">${label}</div>
          <div>${katex.renderToString(opt, { displayMode: false })}</div>
        </div>
      `;
    });
    html += `</div>`;
  } else if (c.id === 'case3') {
    html += `Tập nghiệm của bất phương trình ${katex.renderToString(c.latex, { displayMode: false })} là:`;
  } else if (c.id === 'case4') {
    html += `Tìm số tiệm cận đứng của đồ thị hàm số ${katex.renderToString(c.latex, { displayMode: false })}.`;
  } else if (c.id === 'case5') {
    html += `Cho hàm số $y = f(x)$ có bảng xét dấu đạo hàm như sau:<br>`;
    html += `${katex.renderToString(c.latex, { displayMode: true })}`;
    html += `Hàm số đã cho đạt cực đại tại điểm nào?`;
  }
  html += `
    </div>
  </div>
  `;
});

html += `</body></html>`;

const outHtmlPath = path.resolve('public/test_visual_5cases.html');
fs.writeFileSync(outHtmlPath, html, 'utf8');
console.log('Written HTML to:', outHtmlPath);

async function screenshot() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9260',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-visual-5cases-2',
    '--window-size=1200,2000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9260/json');
  const tabs = await listRes.json();
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise(res => {
      const mid = id++;
      const h = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === mid) {
          ws.removeEventListener('message', h);
          res(d.result);
        }
      };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');

  const fileUrl = 'file:///' + outHtmlPath.replace(/\\/g, '/');
  await send('Page.navigate', { url: fileUrl });
  await new Promise(r => setTimeout(r, 2000));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const outShotPath = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/visual_5cases_full.png';
  fs.writeFileSync(outShotPath, Buffer.from(shot.data, 'base64'));
  console.log('Saved full screenshot to:', outShotPath);

  // Measure and crop each of the 5 cards
  const cardBoxes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return ['case1', 'case2', 'case3', 'case4', 'case5'].map(id => {
          const el = document.getElementById(id);
          const r = el.getBoundingClientRect();
          return {
            id,
            rect: {
              left: Math.floor(r.left),
              top: Math.floor(r.top),
              width: Math.ceil(r.width),
              height: Math.ceil(r.height)
            }
          };
        });
      })()
    `,
    returnByValue: true
  });

  const boxes = cardBoxes.result.value;
  for (const b of boxes) {
    const pad = 10;
    const cropLeft = Math.max(0, b.rect.left - pad);
    const cropTop = Math.max(0, b.rect.top - pad);
    const cropWidth = Math.min(1200 - cropLeft, b.rect.width + pad * 2);
    const cropHeight = Math.min(2000 - cropTop, b.rect.height + pad * 2);

    const cardCropPath = `C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/visual_${b.id}.png`;
    await sharp(outShotPath)
      .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
      .toFile(cardCropPath);
    console.log(`Saved crop for ${b.id}: ${cardCropPath}`);
  }

  ws.close();
  chrome.kill();
  console.log('ALL CARDS SCREENSHOTTED CLEANLY.');
}

screenshot().catch(console.error);
