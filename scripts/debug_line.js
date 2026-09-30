const { preprocessLatex } = require('./latexHelper');
const line = 'Với $m = 0 $ ta có: $ y = -3x^2 + 5x \\Rightarrow y\' = -6x + 5 < 0, \\forall x \\in (2; +\\infty)$.';
console.log('Original line:', line);
const rest = line.replace(/\$[^$]+\$/g, '');
console.log('Rest after replacing $...$:', JSON.stringify(rest));
const regex = /\\(frac|dfrac|sqrt|vec|int|sum|log|ln|sin|cos|tan|cot|lim|begin|alpha|beta|gamma|delta|pi|lambda|mu|theta|sigma|omega|le|ge|ne|approx|pm|times|cdot|in|notin|subset|cup|cap|rightarrow|leftarrow|Rightarrow|Leftarrow|Leftrightarrow)\b/;
console.log('Regex test on rest:', regex.test(rest));
