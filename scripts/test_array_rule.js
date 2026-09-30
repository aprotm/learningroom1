const katex = require('katex');

const math = `\\begin{array}{c|cccccc}
x & -\\infty & & -1 & & 2 & & +\\infty \\\\[4pt] \\hline \\rule{0pt}{14pt}
f'(x) & & + & 0 & - & 0 & + & 
\\end{array}`;

const res = katex.renderToString(math, { displayMode: true, throwOnError: false });
console.log('Result length:', res.length);
console.log('Has error:', res.includes('katex-error'));
