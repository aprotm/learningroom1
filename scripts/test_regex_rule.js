const katex = require('katex');

const raw = `$$\\begin{array}{c|ccccccc} x & -\\infty & & -1 & & 2 & & +\\infty \\\\ \\hline f'(x) & & + & 0 & - & 0 & + & \\end{array}$$`;

// In LaTeX, \\hline after \\:
// If we insert \\[4pt] \\hline \\rule{0pt}{14pt}
const processed = raw.replace(/\\\\(?:\s*\\hline|\\hline)\s*/g, '\\\\[4pt] \\hline \\rule{0pt}{14pt} ');
console.log('Processed:\n', processed);

const math = processed.slice(2, -2).trim();
const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
console.log('Success:', !html.includes('katex-error'));
