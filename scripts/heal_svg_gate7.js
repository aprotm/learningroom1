const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json');
const questions = JSON.parse(fs.readFileSync(targetFile, 'utf8'));

let healedCount = 0;

questions.forEach((q, qIdx) => {
  if (!Array.isArray(q.figures)) return;

  q.figures.forEach((fig, fIdx) => {
    let svg = fig.svg_code || fig.svg || '';
    if (!svg || !svg.includes('<svg')) return;

    // 1. Root tag extraction
    const rootMatch = svg.match(/<svg([^>]*)>/i);
    if (!rootMatch) return;

    let rootAttrs = rootMatch[1];

    // Find viewBox
    const vbMatch = rootAttrs.match(/viewBox\s*=\s*["']([^"']*)["']/i);
    let vbWidth = '480';
    if (vbMatch) {
      const parts = vbMatch[1].trim().split(/[\s,]+/);
      if (parts.length === 4 && Number(parts[2]) > 0) {
        vbWidth = parts[2];
      }
    }

    // Ensure style="max-width: ...px; height: auto; ..."
    const styleMatch = rootAttrs.match(/style\s*=\s*["']([^"']*)["']/i);
    if (!styleMatch) {
      rootAttrs += ` style="max-width: ${vbWidth}px; height: auto; display: block; margin: 0 auto;"`;
    } else {
      let styleVal = styleMatch[1];
      if (!/max-width/i.test(styleVal)) {
        styleVal = `max-width: ${vbWidth}px; ` + styleVal;
      }
      if (!/height:\s*auto/i.test(styleVal)) {
        styleVal = styleVal + `; height: auto;`;
      }
      rootAttrs = rootAttrs.replace(styleMatch[0], `style="${styleVal}"`);
    }

    // Strip forbidden height="auto" attribute if any
    rootAttrs = rootAttrs.replace(/\bheight\s*=\s*["']auto["']/gi, '');

    // Reassemble root tag
    svg = svg.replace(rootMatch[0], `<svg ${rootAttrs.trim()}>`);

    // Ensure all <text> elements have paint-order="stroke fill"
    svg = svg.replace(/<text\b([^>]*)>/gi, (match, attrs) => {
      if (!/paint-order/i.test(attrs)) {
        return `<text${attrs} paint-order="stroke fill">`;
      }
      return match;
    });

    // 2. Size optimization for SVGs > 12 KB (e.g., dinh-luong-02-q37, dinh-luong-07-q32)
    let sizeKb = Buffer.byteLength(svg, 'utf8') / 1024;
    if (sizeKb > 12) {
      console.log(`[Optimizing SVG] Question [${q.id}] Fig ${fIdx + 1} size: ${sizeKb.toFixed(2)} KB`);

      // Optimize floating numbers: e.g. 115.000 -> 115, 115.400 -> 115.4
      svg = svg.replace(/(\d+)\.000?(?=[,\s"'\)])/g, '$1');
      svg = svg.replace(/(\d+\.\d)00?(?=[,\s"'\)])/g, '$1');

      // If still > 12 KB, reduce path sampling by taking every 2nd point in long polyline paths
      sizeKb = Buffer.byteLength(svg, 'utf8') / 1024;
      if (sizeKb > 12) {
        svg = svg.replace(/d="([^"]+)"/g, (dMatch, dStr) => {
          // If path is very long
          if (dStr.length > 2000) {
            const tokens = dStr.trim().split(/\s+/);
            const newTokens = [];
            let skip = false;
            for (let i = 0; i < tokens.length; i++) {
              const t = tokens[i];
              if (t.startsWith('L') || (tokens[i - 1] === 'L')) {
                if (skip) {
                  skip = false;
                  continue; // skip this coordinate to downsample
                }
                skip = true;
              }
              newTokens.push(t);
            }
            return `d="${newTokens.join(' ')}"`;
          }
          return dMatch;
        });
      }

      sizeKb = Buffer.byteLength(svg, 'utf8') / 1024;
      console.log(`  -> Downsampled size: ${sizeKb.toFixed(2)} KB`);
    }

    fig.svg_code = svg;
    if (fig.svg) fig.svg = svg;
    healedCount++;
  });
});

fs.writeFileSync(targetFile, JSON.stringify(questions, null, 2), 'utf8');
console.log(`[+] Đã chuẩn hóa ${healedCount} SVG figures trong ${targetFile}`);
