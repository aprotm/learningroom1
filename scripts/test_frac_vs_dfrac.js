const katex = require('katex');

const sFrac = "y' = \\frac{2x}{(x^2 + 1) \\ln 3}";
const sDfrac = "y' = \\dfrac{2x}{(x^2 + 1) \\ln 3}";

const htmlFrac = katex.renderToString(sFrac);
const htmlDfrac = katex.renderToString(sDfrac);

console.log('FRAC tops:  ', htmlFrac.match(/top:\s*-[0-9.]+em/g));
console.log('DFRAC tops: ', htmlDfrac.match(/top:\s*-[0-9.]+em/g));
