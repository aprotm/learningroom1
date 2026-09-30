const ts = require('typescript');
const fs = require('fs');
const code = fs.readFileSync('src/lib/latexHelper.ts', 'utf8');
const result = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const m = { exports: {} };
const fn = new Function('module', 'exports', result.outputText);
fn(m, m.exports);
const { preprocessLatex } = m.exports;

const c1 = 'Số nghiệm thực của phương trình $2^{x^2 - x} = 4$ là bao nhiêu?';
const c2 = 'Đạo hàm của hàm số $y = \\log_3(x^2+1)$ là:';
const c3 = 'Tập nghiệm của bất phương trình $3^{2x-1} < 27$ là:';
const c4 = 'Tìm số tiệm cận đứng của đồ thị hàm số $y = \\frac{\\sqrt{x+4}-2}{x^2-x}$.';
const c5 = `Cho hàm số $y = f(x)$ có bảng xét dấu đạo hàm như sau:
\\begin{tabular}{c|cccccc}
$x$ & -\\infty & & -1 & & 2 & & +\\infty \\\\\\hline
$f'(x)$ & & + & 0 & - & 0 & + & 
\\end{tabular}
Hàm số đã cho đạt cực đại tại điểm nào?`;

console.log('--- C1 ---');
console.log(preprocessLatex(c1));
console.log('--- C2 ---');
console.log(preprocessLatex(c2));
console.log('--- C3 ---');
console.log(preprocessLatex(c3));
console.log('--- C4 ---');
console.log(preprocessLatex(c4));
console.log('--- C5 ---');
console.log(preprocessLatex(c5));
