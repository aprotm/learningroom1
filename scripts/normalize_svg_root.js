const fs = require('fs');
const path = require('path');
const file = path.resolve(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const qs = JSON.parse(fs.readFileSync(file, 'utf8'));
let n = 0;
for (const q of qs) {
  for (const fig of q.figures || []) {
    let svg = fig.svg_code || '';
    if (!svg.includes('<svg')) continue;
    const before = svg;
    svg = svg.replace(/<svg([^>]*)>/i, (m, attrs) => {
      attrs = attrs.replace(/\sheight\s*=\s*["']auto["']/gi, '');
      const vb = attrs.match(/viewBox\s*=\s*["']\s*0[\s,]+0[\s,]+([\d.]+)/i);
      const w = vb ? Math.round(Number(vb[1])) : 480;
      const st = attrs.match(/style\s*=\s*["']([^"']*)["']/i);
      if (!st) return `<svg${attrs} style="max-width: ${w}px; height: auto; display: block; margin: 0 auto;">`;
      let v = st[1];
      if (!/max-width/i.test(v)) v = `max-width: ${w}px; ${v}`;
      if (!/height:\s*auto/i.test(v)) v += '; height: auto;';
      return `<svg${attrs.replace(st[0], `style="${v}"`)}>`;
    });
    svg = svg.replace(/<text\b([^>]*)>/gi, (m, a) => /paint-order/i.test(a) ? m : `<text${a} paint-order="stroke fill">`);
    if (svg !== before) { fig.svg_code = svg; if (fig.svg) fig.svg = svg; n++; }
  }
}
fs.writeFileSync(file, JSON.stringify(qs, null, 2), 'utf8');
console.log('Chuẩn hóa root/style cho', n, 'hình');
