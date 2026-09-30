const { preprocessLatex } = require('./latexHelper.js');

const testCases = [
  "$y' = \\frac{2x}{(x^2 + 1) \\ln 3}$",
  "$y' = \\frac{2x}{x^2 + 1}$",
  "$y = \\frac{\\sqrt{x+4}-2}{x^2-x}$"
];

for (const t of testCases) {
  console.log('INPUT: ', t);
  console.log('OUTPUT:', preprocessLatex(t));
  console.log('---');
}
