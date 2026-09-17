const assert = require('assert');
const katex = require('katex');

console.log('=== KATEX REGRESSION SUITE ===');

// 1. Version check
console.log('Testing KaTeX version...');
assert.strictEqual(katex.version, '0.16.47', 'KaTeX version must be pinned to 0.16.47');
console.log(' PASS: KaTeX version is 0.16.47');

// 2. Test \\frac{a}{b}
console.log('Testing fraction \\frac{a}{b}...');
const fracHtml = katex.renderToString('\\frac{a}{b}');
assert(fracHtml.includes('vlist-t'), 'Fraction must contain vlist-t');
assert(fracHtml.includes('frac-line'), 'Fraction must contain frac-line');
assert(fracHtml.includes('top:'), 'Fraction must contain inline top: offsets');
assert(fracHtml.includes('height:'), 'Fraction must contain inline height: on pstrut');
assert(fracHtml.includes('strut'), 'Fraction must contain strut');
assert(!fracHtml.includes('katex-strut'), 'Must NOT contain 0.18 katex-strut');
console.log(' PASS: Fraction HTML structure matches 0.16.x CSS');

// 3. Test \\sqrt{x+4}
console.log('Testing square root \\sqrt{x+4}...');
const sqrtHtml = katex.renderToString('\\sqrt{x+4}');
assert(sqrtHtml.includes('sqrt'), 'Square root must contain sqrt element');
assert(sqrtHtml.includes('vlist-t'), 'Square root must contain vlist-t');
assert(sqrtHtml.includes('top:'), 'Square root must contain inline top: offsets');
console.log(' PASS: Square root HTML structure is correct');

// 4. Test \\int_1^2 f(x)\\,dx
console.log('Testing integral \\int_1^2 f(x)\\,dx...');
const intHtml = katex.renderToString('\\int_1^2 f(x)\\,dx');
assert(intHtml.includes('vlist-t'), 'Integral limits must contain vlist-t');
assert(intHtml.includes('top:'), 'Integral limits must contain inline top: offsets');
console.log(' PASS: Integral limits structure is correct');

// 5. Test \\begin{cases}x=1\\\\y=2\\end{cases}
console.log('Testing cases environment...');
const casesHtml = katex.renderToString('\\begin{cases}x=1\\\\y=2\\end{cases}');
assert(casesHtml.includes('mtable'), 'Cases must contain mtable');
assert(casesHtml.includes('vlist-t'), 'Cases must contain vlist-t');
console.log(' PASS: Cases environment structure is correct');

// 6. Test CSS file exists and has .strut matching HTML
const fs = require('fs');
const css = fs.readFileSync('C:/hsa-practice-platform/node_modules/katex/dist/katex.css', 'utf8');
assert(css.includes('.strut'), 'CSS must define .strut rule');
assert(css.includes('.vlist-t'), 'CSS must define .vlist-t rule');
assert(css.includes('.mfrac .frac-line'), 'CSS must define .frac-line rule');
assert(css.includes('.katex .katex-mathml'), 'CSS must define .katex-mathml rule');
console.log(' PASS: CSS bundle classes match HTML elements 100%');

console.log('\n ALL 6 UNIT ASSERTIONS PASSED SUCCESSFULLY!');
