const fs = require('fs');
const path = require('path');
const katex = require('katex');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, '../docs/SOLVED_TARGET_QUESTIONS.json'), 'utf8'));

let katexErrors = [];
let ightErrors = [];
let svgStats = { totalFigures: 0, validSvg: 0, missingViewBox: 0, nonMonochrome: [] };
let pedagogyStats = { missingSections: [], hasEnglish: [], hasEmoji: [] };
let optionMismatches = [];

const englishBanned = [/\btelescoping\b/i, /\bnormalizing\b/i, /\binsight\b/i, /\btrick\b/i];
const emojiRegex = /[\u{1F300}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function testLatexInString(str, contextId, field) {
  if (!str || typeof str !== 'string') return;
  
  if (/(^|[^\\])ight([)\]}|.])/g.test(str)) {
    ightErrors.push({ id: contextId, field, issue: 'Contains bare ight)' });
  }
  if (/\\r\\right/g.test(str)) {
    ightErrors.push({ id: contextId, field, issue: 'Contains \\r\\right' });
  }

  // extract math blocks: $$...$$ and $...$
  const regex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g;
  let match;
  while ((match = regex.exec(str)) !== null) {
    const raw = match[0];
    const isDisplay = raw.startsWith('$$');
    let math = isDisplay ? raw.slice(2, -2).trim() : raw.slice(1, -1).trim();

    if (isDisplay && (math.includes('\\\\') || math.includes('\\newline')) && !math.includes('\\begin{')) {
      math = '\\begin{aligned}' + math + '\\end{aligned}';
    }

    try {
      katex.renderToString(math, { displayMode: isDisplay, throwOnError: true, strict: 'ignore' });
    } catch(err) {
      katexErrors.push({ id: contextId, field, math: math.slice(0, 100), error: err.message });
    }
  }
}

data.forEach((q, idx) => {
  const qId = q.id || ('index-' + idx);

  // 1. Latex checks
  testLatexInString(q.text, qId, 'text');
  testLatexInString(q.explanation, qId, 'explanation');
  if (Array.isArray(q.options)) {
    q.options.forEach((opt) => {
      testLatexInString(opt.text, qId, 'option-' + opt.id);
    });
  }

  // 2. SVG checks
  if (Array.isArray(q.figures) && q.figures.length > 0) {
    q.figures.forEach(fig => {
      svgStats.totalFigures++;
      if (fig.svg_code) {
        if (fig.svg_code.includes('<svg') && fig.svg_code.includes('</svg>')) {
          svgStats.validSvg++;
        }
        if (!fig.svg_code.includes('viewBox=')) {
          svgStats.missingViewBox++;
        }
        // check banned colors
        if (/#[0-9a-f]{6}/i.test(fig.svg_code)) {
          const colors = fig.svg_code.match(/#[0-9a-f]{6}/gi) || [];
          const validColors = ['#000000', '#ffffff', '#f1f5f9', '#cbd5e1', '#e2e8f0', '#94a3b8', '#64748b', '#475569', '#334155'];
          colors.forEach(c => {
            if (!validColors.includes(c.toLowerCase()) && !svgStats.nonMonochrome.includes(c)) {
              svgStats.nonMonochrome.push({ id: qId, color: c });
            }
          });
        }
      }
    });
  }

  // 3. Pedagogy checks
  if (q.explanation) {
    const hasP = q.explanation.includes('Phương pháp') || q.explanation.includes('phương pháp');
    const hasL = q.explanation.includes('Lời giải chi tiết') || q.explanation.includes('lời giải chi tiết');
    const hasK = q.explanation.includes('Kết luận') || q.explanation.includes('kết luận') || q.explanation.includes('Đáp án') || q.explanation.includes('đáp án');
    if (!hasP || !hasL || !hasK) {
      pedagogyStats.missingSections.push({ id: qId, hasP, hasL, hasK });
    }

    englishBanned.forEach(rgx => {
      if (rgx.test(q.explanation)) {
        pedagogyStats.hasEnglish.push({ id: qId, word: rgx.source });
      }
    });

    if (emojiRegex.test(q.explanation) || (q.text && emojiRegex.test(q.text))) {
      pedagogyStats.hasEmoji.push(qId);
    }
  }

  // 4. Options & Answer key check
  if (Array.isArray(q.options) && q.options.length > 0) {
    const optIds = q.options.map(o => o.id);
    if (q.correctAnswerId && !optIds.includes(q.correctAnswerId)) {
      optionMismatches.push({ id: qId, correctAnswerId: q.correctAnswerId, options: optIds });
    }
  }
});

console.log('====================================================');
console.log('   AUDIT REPORT: SOLVED_TARGET_QUESTIONS.json');
console.log('====================================================');
console.log('Total Questions Evaluated:', data.length);
console.log('KaTeX Errors:', katexErrors.length);
if (katexErrors.length > 0) {
  console.log('Detailed KaTeX Errors:');
  katexErrors.forEach((e, i) => {
    console.log(`  ${i + 1}. [${e.id}:${e.field}] math: "${e.math}"`);
    console.log(`     Error: ${e.error}`);
  });
}

console.log('\n--- Bare ight / \\r\\right Check ---');
console.log('Bare ight / \\r\\right Errors:', ightErrors.length);
if (ightErrors.length > 0) {
  console.log('Issues:', ightErrors);
}

console.log('\n--- SVG Vector Statistics ---');
console.log('Total Figures:', svgStats.totalFigures);
console.log('Valid SVG Tags (<svg>...</svg>):', svgStats.validSvg);
console.log('Missing viewBox:', svgStats.missingViewBox);
console.log('Non-monochrome Colors Detected:', svgStats.nonMonochrome.length);
if (svgStats.nonMonochrome.length > 0) {
  console.log('Colors:', svgStats.nonMonochrome);
}

console.log('\n--- Pedagogical Compliance (Chuẩn Sếp Huỳnh) ---');
console.log('Questions Missing Required 3 Sections:', pedagogyStats.missingSections.length);
console.log('Banned English Jargon Words:', pedagogyStats.hasEnglish.length);
console.log('Emojis / Icons Detected:', pedagogyStats.hasEmoji.length);

console.log('\n--- Option Key Integrity ---');
console.log('Option Key Mismatches:', optionMismatches.length);
