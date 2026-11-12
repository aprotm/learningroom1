'use strict';
/**
 * Tiện ích nén path SVG giải tích mà không làm mất tọa độ.
 * Parse theo cặp lệnh + tọa độ (M/L x,y), không tách theo khoảng trắng.
 */

const POINT_RE = /([ML])\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)/g;

function fmt(n) {
  return String(Math.round(Number(n) * 10) / 10);
}

/** Nén một chuỗi thuộc tính d: giữ điểm đầu/cuối, lấy mẫu mỗi `step` điểm, làm tròn 1 chữ số. */
function compactPathData(d, step = 2) {
  const pts = [];
  let m;
  POINT_RE.lastIndex = 0;
  while ((m = POINT_RE.exec(d)) !== null) pts.push({ cmd: m[1], x: m[2], y: m[3] });
  if (pts.length < 8) return d; // path ngắn hoặc có lệnh khác (A, C, Q...): giữ nguyên
  const tail = d.replace(POINT_RE, '').replace(/\s+/g, ' ').trim(); // phần còn lại (vd: Z)
  const kept = pts.filter((_, i) => i === 0 || i === pts.length - 1 || i % step === 0);
  const body = kept.map(p => `${p.cmd}${fmt(p.x)},${fmt(p.y)}`).join(' ');
  return tail ? `${body} ${tail}` : body;
}

/** Nén mọi path dài (>1500 ký tự) trong mã SVG. */
function compactLongPaths(svg, step = 2) {
  return svg.replace(/\sd="([^"]+)"/g, (full, d) =>
    d.length > 1500 ? ` d="${compactPathData(d, step)}"` : full);
}

/** Phát hiện path hỏng: chữ L/M liền nhau không có tọa độ, hoặc lệnh cuối thiếu tọa độ. */
function findBrokenPaths(svg) {
  const bad = [];
  const re = /\sd="([^"]*)"/g;
  let m;
  while ((m = re.exec(svg)) !== null) {
    const d = m[1];
    if (/[LMHVCSQTA]\s+[LMHVCSQTA]/i.test(d) || /[LM]\s*$/i.test(d.trim())) {
      bad.push(d.slice(0, 60));
    }
  }
  return bad;
}

module.exports = { compactPathData, compactLongPaths, findBrokenPaths };
