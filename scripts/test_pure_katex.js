const katex = require('katex');
const html1 = katex.renderToString('\\frac{\\sqrt{x+4}-2}{x^2-x}', { displayMode: false });
const html2 = katex.renderToString('\\dfrac{\\sqrt{x+4}-2}{x^2-x}', { displayMode: false });

console.log('=== HTML1 (frac) ===\n', html1);
console.log('=== HTML2 (dfrac) ===\n', html2);
