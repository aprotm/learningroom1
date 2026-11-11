const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json'), 'utf8'));

// Batch 1: 3D Geometry & Real-world
const batch1Ids = ['dinh-luong-07-q42', 'dinh-luong-01-q47', 'khoa-hoc-01-q14', 'BEMPK0074'];

// Batch 2: Calculus graphs & Physics waves
const batch2Ids = ['dinh-luong-02-q15', 'khoa-hoc-01-q03', 'khoa-hoc-01-q18', 'khoa-hoc-01-q42'];

function makeMiniGallery(ids, filename, title) {
  let itemsHtml = '';
  ids.forEach(id => {
    const q = data.find(it => it.id === id);
    if (!q) return;
    const fig = q.figures && q.figures[0] ? q.figures[0].svg_code : '';
    itemsHtml += `
      <div style="background:#fff; border:1px solid #cbd5e1; border-radius:12px; padding:18px; margin-bottom:20px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
        <div style="font-weight:700; font-size:15px; color:#0f172a; margin-bottom:6px;">[${q.id}] - ${q.subject || ''}: ${q.topic || ''}</div>
        <div style="font-size:13.5px; color:#475569; margin-bottom:12px;">${q.text.substring(0, 140)}...</div>
        <div style="display:flex; justify-content:center; align-items:center; background:#fff; border:1px solid #f1f5f9; padding:12px; border-radius:8px;">
          ${fig}
        </div>
      </div>
    `;
  });

  const fullHtml = `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <title>${title}</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; padding: 24px; margin: 0; }
      h2 { color: #0f172a; margin-top: 0; margin-bottom: 16px; font-size: 18px; border-bottom: 2px solid #2563eb; padding-bottom: 8px; }
    </style>
  </head>
  <body>
    <h2>${title}</h2>
    ${itemsHtml}
  </body>
  </html>`;

  const htmlPath = path.join(__dirname, '../public', filename);
  fs.writeFileSync(htmlPath, fullHtml, 'utf8');
  console.log('Wrote', htmlPath);
}

makeMiniGallery(batch1Ids, 'preview_batch_geo.html', 'HSA Preview Batch 1: Hình Học Không Gian 3D & Thực Tế');
makeMiniGallery(batch2Ids, 'preview_batch_science.html', 'HSA Preview Batch 2: Đồ Thị Giải Tích & Khoa Học Tự Nhiên');
