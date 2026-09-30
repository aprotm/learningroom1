const katex = require('katex');

const math = `\\begin{array}{c|ccccccc} x & -\\infty & & -1 & & 2 & & +\\infty \\\\ \\hline f'(x) & & + & 0 & - & 0 & + & \\end{array}`;

const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
console.log(html);
