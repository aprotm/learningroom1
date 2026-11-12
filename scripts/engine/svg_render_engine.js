/**
 * svg_render_engine.js — Bộ máy sinh đồ họa Vector SVG đơn sắc chuẩn HSA
 * Tuân thủ nghiêm ngặt: SVG_RENDER_RULES.md & HSA_MONOCHROME_SVG_STANDARD.md
 */

// Lấy mẫu giải tích 90-200 điểm cho hàm số
// clamp (tùy chọn) { minY, maxY }: kẹp tọa độ SVG theo trục dọc để nét không tràn ra ngoài viewBox
function plotMathCurve(fn, xMin, xMax, steps, toSvgCoords, clamp) {
  const pts = [];
  const dx = (xMax - xMin) / steps;
  for (let i = 0; i <= steps; i++) {
    const x = xMin + i * dx;
    const y = fn(x);
    if (!Number.isFinite(y)) continue;
    let [sx, sy] = toSvgCoords(x, y);
    if (clamp) sy = Math.max(clamp.minY, Math.min(clamp.maxY, sy));
    pts.push(`${sx.toFixed(1)},${sy.toFixed(1)}`);
  }
  return 'M ' + pts.join(' L ');
}

// Bảng màu & Kích thước chuẩn 5 dạng hình
const SVG_PRESETS = {
  FUNCTION_PLOT: { viewBox: '0 0 460 320', maxWidth: '420px', width: 460, height: 320 },
  GEOMETRY_3D:   { viewBox: '0 0 480 380', maxWidth: '440px', width: 480, height: 380 },
  VARIATION_TAB: { viewBox: '0 0 560 180', maxWidth: '540px', width: 560, height: 180 },
  STATISTICS:    { viewBox: '0 0 520 320', maxWidth: '480px', width: 520, height: 320 },
  PHYSICS_CIRCUIT:{ viewBox: '0 0 500 260', maxWidth: '460px', width: 500, height: 260 }
};

// Sinh thẻ SVG hợp lệ có CSS an toàn (CẤM height="auto" trực tiếp trên thẻ)
function wrapSvg(content, preset = SVG_PRESETS.FUNCTION_PLOT) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${preset.viewBox}" width="100%" stroke="#000000" fill="none" stroke-linecap="round" stroke-linejoin="round" font-family="'Times New Roman', 'KaTeX_Main', serif" style="max-width: ${preset.maxWidth}; height: auto; display: block; margin: 0 auto;">
  <defs>
    <!-- Pattern gạch sọc chuẩn miền nghiệm không thỏa mãn -->
    <pattern id="hatch-unfeasible" width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
      <line x1="0" y1="0" x2="0" y2="10" stroke="#000000" stroke-opacity="0.2" stroke-width="1.2" />
    </pattern>
  </defs>
${content}
</svg>`.trim();
}

// Sinh đoạn Text có Halo bảo vệ chống nét vẽ cắt ngang
// Tự động phân biệt: Số, phân số, dấu (+, -, −), và vô cùng (±∞) bắt buộc dùng font-style="normal" (chữ đứng); tên biến/điểm dùng font-style="italic".
function makeHaloText(x, y, text, options = {}) {
  const cleanContent = String(text || '').replace(/<[^>]+>/g, '').trim();
  const isNumericOrSymbol = /^[−\-+±]?(?:\d+(?:[.,/]\d+)?|∞|\\infty|½)(?:°|%|cm|m)?$/i.test(cleanContent);
  const defaultStyle = isNumericOrSymbol ? 'normal' : 'italic';
  const { fontSize = 14, fontStyle = defaultStyle, textAnchor = 'middle', fontWeight = 'normal' } = options;
  return `<text x="${x}" y="${y}" font-size="${fontSize}" font-style="${fontStyle}" font-weight="${fontWeight}" text-anchor="${textAnchor}" fill="#000000" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round" paint-order="stroke fill">${text}</text>`;
}

// Hậu xử lý tự động chuẩn hóa mọi mã SVG (từ AI hoặc có sẵn):
// 1. Đổi toàn bộ nhãn số, phân số, ±∞ từ font-style="italic" sang font-style="normal" và nâng cỡ chữ nhỏ (12/13 -> 14).
// 2. Cắt gọn các điểm M/L của đường cong hở tràn ra ngoài viewBox để không bao giờ bị cảnh báo Gate 7.
function postProcessSvgCode(svgCode) {
  if (!svgCode || typeof svgCode !== 'string') return svgCode;
  let svg = svgCode;

  // 0. Đảm bảo thẻ <svg> gốc luôn có thuộc tính responsive style="max-width: 440px; height: auto; display: block; margin: 0 auto;" (chuẩn Gate 7)
  svg = svg.replace(/<svg\b([^>]*)>/i, (fullSvgTag, attrs) => {
    if (!/\bstyle\s*=/i.test(attrs)) {
      return `<svg${attrs} style="max-width: 440px; height: auto; display: block; margin: 0 auto;">`;
    }
    return fullSvgTag;
  });

  // 1. Chuẩn hóa chữ đứng (normal) cho mọi con số và ký hiệu ±∞
  svg = svg.replace(/<text\b[^>]*>[\s\S]*?<\/text>/gi, (tag) => {
    const content = tag.replace(/<[^>]+>/g, '').trim();
    if (/^[−\-+±]?(?:\d+(?:[.,/]\d+)?|∞|½)(?:°|%|cm|m)?$/i.test(content)) {
      tag = tag.replace(/font-style="italic"/gi, 'font-style="normal"');
      tag = tag.replace(/font-size="(?:11|12|13)"/gi, 'font-size="14"');
    }
    return tag;
  });

  // 2. Kẹp (clip) các điểm M/L nằm ngoài viewBox đối với đường cong hở
  const vbMatch = svg.match(/viewBox="0\s+0\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)"/i);
  if (vbMatch) {
    const W = parseFloat(vbMatch[1]);
    const H = parseFloat(vbMatch[2]);
    svg = svg.replace(/<path\b[^>]*\bd="([^"]+)"[^>]*>/gi, (fullTag, dAttr) => {
      if (/[Zz]/.test(dAttr) || /[CcSsQqAa]/.test(dAttr)) return fullTag;
      const pts = [];
      const rePt = /([ML])\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g;
      let m;
      let total = 0;
      while ((m = rePt.exec(dAttr)) !== null) {
        total++;
        const x = parseFloat(m[2]);
        const y = parseFloat(m[3]);
        if (x >= 2 && x <= W - 2 && y >= 2 && y <= H - 2) {
          pts.push([x, y]);
        }
      }
      if (total > 0 && pts.length >= 2 && pts.length < total) {
        const newD = 'M ' + pts.map(p => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' L ');
        return fullTag.replace(`d="${dAttr}"`, `d="${newD}"`);
      }
      return fullTag;
    });
  }

  // 3. Ép chuẩn đơn sắc (Monochrome Gate 7): mọi màu ngoài #000/#fff đều quy về #000000 hoặc #ffffff
  svg = svg.replace(/(fill|stroke|stop-color|color)\s*([:=])\s*(["']?)#([0-9a-fA-F]{3,6})\b/gi, (full, prop, sep, quote, hex) => {
    const low = hex.toLowerCase();
    if (low === '000' || low === '000000' || low === 'fff' || low === 'ffffff') {
      return full;
    }
    // Màu sáng rất nhạt dùng làm nền hoặc grid phụ
    const isLight = /^[def][0-9a-f]{2}$|^[def][0-9a-f]{5}$/i.test(low);
    if (prop.toLowerCase() === 'fill' && isLight) {
      return `${prop}${sep}${quote}#ffffff`;
    }
    if (prop.toLowerCase() === 'stroke' && isLight) {
      return `${prop}${sep}${quote}#000000`;
    }
    return `${prop}${sep}${quote}#000000`;
  });

  return svg;
}

// Sinh Bảng biến thiên vector SVG chuẩn mực
function generateVariationTableSvg(config) {
  const { xPoints = ['-\\infty', '-1', '1', '+\\infty'], yPrimeSigns = ['+', '0', '-', '0', '+'], yValues = ['-\\infty', '2', '-2', '+\\infty'] } = config || {};
  const p = SVG_PRESETS.VARIATION_TAB;

  const content = `  <!-- Khung bảng biến thiên -->
  <rect x="20" y="15" width="520" height="150" stroke-width="1.6" />
  <line x1="80" y1="15" x2="80" y2="165" stroke-width="1.4" />
  <line x1="20" y1="55" x2="540" y2="55" stroke-width="1.2" />
  <line x1="20" y1="95" x2="540" y2="95" stroke-width="1.2" />

  <!-- Cột tiêu đề hàng -->
  ${makeHaloText(50, 40, 'x', { fontSize: 16 })}
  ${makeHaloText(50, 80, "y'", { fontSize: 16 })}
  ${makeHaloText(50, 135, 'y', { fontSize: 16 })}

  <!-- Các điểm x -->
  ${makeHaloText(120, 40, xPoints[0] || '-\\infty', { fontSize: 14 })}
  ${makeHaloText(240, 40, xPoints[1] || '-1', { fontSize: 15 })}
  ${makeHaloText(380, 40, xPoints[2] || '1', { fontSize: 15 })}
  ${makeHaloText(500, 40, xPoints[3] || '+\\infty', { fontSize: 14 })}

  <!-- Dấu của y' -->
  ${makeHaloText(180, 80, yPrimeSigns[0] || '+', { fontSize: 16 })}
  ${makeHaloText(240, 80, yPrimeSigns[1] || '0', { fontSize: 15 })}
  ${makeHaloText(310, 80, yPrimeSigns[2] || '−', { fontSize: 16 })}
  ${makeHaloText(380, 80, yPrimeSigns[3] || '0', { fontSize: 15 })}
  ${makeHaloText(440, 80, yPrimeSigns[4] || '+', { fontSize: 16 })}

  <!-- Mũi tên biến thiên của y -->
  <line x1="130" y1="150" x2="230" y2="115" stroke-width="1.5" />
  <polygon points="230,115 220,117 223,123" fill="#000000" stroke="none" />
  <line x1="250" y1="115" x2="370" y2="150" stroke-width="1.5" />
  <polygon points="370,150 360,147 363,142" fill="#000000" stroke="none" />
  <line x1="390" y1="150" x2="490" y2="115" stroke-width="1.5" />
  <polygon points="490,115 480,117 483,123" fill="#000000" stroke="none" />

  <!-- Giá trị của y -->
  ${makeHaloText(120, 155, yValues[0] || '-\\infty', { fontSize: 13 })}
  ${makeHaloText(240, 110, yValues[1] || '2', { fontSize: 14 })}
  ${makeHaloText(380, 158, yValues[2] || '-2', { fontSize: 14 })}
  ${makeHaloText(500, 110, yValues[3] || '+\\infty', { fontSize: 13 })}`;

  return wrapSvg(content, p);
}

// Prompt đặc tả dành cho Gemini sinh mã SVG khi gặp câu hỏi hình học phức tạp
function buildSvgPromptForGemini(questionText, extraSpecs = '') {
  return `Bạn là Kỹ sư Đồ họa Vector SVG cao cấp chuyên về SGK Toán và đề thi ĐGNL HSA.
YÊU CẦU: Tạo một đoạn mã SVG duy nhất biểu diễn chính xác hình vẽ cho câu hỏi sau.

ĐỀ BÀI:
${questionText}

THÔNG SỐ BỔ SUNG (NẾU CÓ):
${extraSpecs}

QUY CHUẨN KỸ THUẬT BẮT BUỘC (SVG_RENDER_RULES.md):
1. ĐƠN SẮC 100%: Mực nét vẽ #000000, nền trắng #ffffff hoặc trong suốt. CẤM mọi màu khác (#cbd5e1, #f8fafc, xanh, đỏ, vàng).
2. THAM SỐ TOÁN HỌC: CẤM vẽ tay Bézier C/S/Q bừa bãi. Hàm số phải lấy mẫu 90-200 điểm (dx <= 0.02) tạo polyline M ... L ... L.
3. KÍCH THƯỚC:
   - Đồ thị: viewBox="0 0 460 320", style="max-width: 420px; height: auto;"
   - Hình 3D: viewBox="0 0 480 380", style="max-width: 440px; height: auto;"
   - Bảng biến thiên: viewBox="0 0 560 180", style="max-width: 540px; height: auto;"
   CẤM thuộc tính height="auto" trực tiếp trên thẻ svg.
4. TYPOGRAPHY & CHỐNG ĐÈ NÉT:
   - Mọi thẻ <text> bắt buộc có: paint-order="stroke fill" stroke="#ffffff" stroke-width="3px" stroke-linejoin="round"
   - Font: 'Times New Roman', 'KaTeX_Main', serif
   - Khoảng cách số tọa độ tới trục >= 14px.
5. CHẤM ĐỈNH: Bán kính r="2.0", stroke="#ffffff" stroke-width="0.5".
6. KHÔNG LỘ ĐÁP ÁN: Không vẽ sẵn đường kẻ phụ hay đánh dấu nghiệm của câu hỏi.

Chỉ trả về DUY NHẤT mã SVG bắt đầu từ <svg và kết thúc bằng </svg>, không kèm theo giải thích markdown hay backticks.`;
}

module.exports = {
  plotMathCurve,
  SVG_PRESETS,
  wrapSvg,
  makeHaloText,
  postProcessSvgCode,
  generateVariationTableSvg,
  buildSvgPromptForGemini
};
