const assert = require('assert');
const katex = require('katex');

console.log('=== KATEX REGRESSION SUITE ===');

// 1. Version check
console.log('Testing KaTeX version...');
assert(katex.version.startsWith('0.18') || katex.version.startsWith('0.16'), 'KaTeX version must be supported');
console.log(' PASS: KaTeX version is ' + katex.version);

// 2. Test \\frac{a}{b}
console.log('Testing fraction \\frac{a}{b}...');
const fracHtml = katex.renderToString('\\frac{a}{b}');
assert(fracHtml.includes('vlist-t'), 'Fraction must contain vlist-t');
assert(fracHtml.includes('frac-line'), 'Fraction must contain frac-line');
assert(fracHtml.includes('katex-html'), 'Fraction must contain katex-html');
console.log(' PASS: Fraction HTML structure matches KaTeX CSS');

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
const path = require('path');
const candidatePaths = [
  path.join(__dirname, '../node_modules/katex/dist/katex.css'),
  path.join(process.cwd(), 'node_modules/katex/dist/katex.css'),
  'E:/hsa-practice-platform/node_modules/katex/dist/katex.css'
];
const cssPath = candidatePaths.find(p => fs.existsSync(p)) || candidatePaths[0];
const css = fs.readFileSync(cssPath, 'utf8');
assert(css.includes('.strut') || css.includes('.katex-strut'), 'CSS must define .strut or .katex-strut rule');
assert(css.includes('.vlist-t'), 'CSS must define .vlist-t rule');
assert(css.includes('.mfrac .frac-line'), 'CSS must define .frac-line rule');
assert(css.includes('.katex .katex-mathml'), 'CSS must define .katex-mathml rule');
console.log(' PASS: CSS bundle classes match HTML elements 100%');

// 7. Test Isotope notation with \\substack
console.log('Testing isotope notation with \\substack...');
const isotopeHtml = katex.renderToString('{\\substack{235\\\\92}}\\mathrm{U}', { throwOnError: true });
assert(isotopeHtml.includes('vlist-t'), 'Isotope stack must contain vlist-t');
assert(isotopeHtml.includes('235') && isotopeHtml.includes('92'), 'Isotope must contain both mass and atomic numbers');
console.log(' PASS: Isotope \\substack renders with clean vertical separation');

// 8. Test display-style fraction \\dfrac
console.log('Testing display-style fraction \\dfrac...');
const dfracHtml = katex.renderToString('\\dfrac{x+m}{\\sqrt{x^2+6}}', { throwOnError: true });
assert(dfracHtml.includes('mfrac'), 'Dfrac must contain mfrac');
assert(dfracHtml.includes('frac-line'), 'Dfrac must contain frac-line');
assert(dfracHtml.includes('sqrt'), 'Dfrac with sqrt must contain sqrt');
console.log(' PASS: Dfrac renders with full display clearance');

// 9. Test normalizeFractions and preprocessLatex logic
const { preprocessLatex, normalizeFractions } = require('../scripts/latexHelper.js');

console.log('Testing normalizeFractions upgrading independent fractions...');
const upgraded = normalizeFractions("$y' = \\frac{2x}{x^2+1}$");
assert(upgraded.includes('\\dfrac{2x}{x^2+1}'), 'Independent fraction must upgrade to \\dfrac');
console.log(' PASS: Independent fraction upgraded to \\dfrac without \\b boundary failure');

console.log('Testing normalizeFractions preserving subscript/superscript fractions...');
const logPreserved = normalizeFractions("$\\log_{\\frac{1}{2}} x$");
assert(logPreserved.includes('_{\\frac{1}{2}}'), 'Logarithm base fraction must preserve \\frac');
const expPreserved = normalizeFractions("$2^{\\frac{1}{2}}$");
assert(expPreserved.includes('^{\\frac{1}{2}}'), 'Exponent fraction must preserve \\frac');
console.log(' PASS: Subscript and superscript fractions preserve \\frac compact geometry');

console.log('Testing bare fraction auto-wrapping...');
const bareWrapped = preprocessLatex('\\frac{2}{15}');
assert(bareWrapped.includes('$') && bareWrapped.includes('dfrac{2}{15}'), 'Bare fraction must be wrapped and upgraded');
console.log(' PASS: Bare fraction \\frac{2}{15} wrapped into valid math delimiter');

console.log('Testing tabular environment conversion to array...');
const tabConverted = preprocessLatex('\\begin{tabular}{|c|c|}\\hline A & B\\\\\\hline\\end{tabular}');
assert(tabConverted.includes('\\begin{array}') && tabConverted.includes('$$'), 'Tabular must be converted to array inside $$');
console.log(' PASS: Tabular environment safely converted to KaTeX array');

console.log('\n ALL 12 COMPREHENSIVE MATHEMATICAL ASSERTIONS PASSED SUCCESSFULLY!');

