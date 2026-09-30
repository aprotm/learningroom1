const { preprocessLatex } = require('./latexHelper');
const fs = require('fs');
const path = require('path');

function getFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFiles(fullPath));
    } else if (file.endsWith('.json')) {
      results.push(fullPath);
    }
  });
  return results;
}

const jsonFiles = getFiles('src/data');

const latexCmdRegex = /\\(frac|dfrac|sqrt|vec|int|sum|log|ln|sin|cos|tan|cot|lim|begin|alpha|beta|gamma|delta|pi|lambda|mu|theta|sigma|omega|le|ge|ne|approx|pm|times|cdot|in|notin|subset|cup|cap|rightarrow|leftarrow|Rightarrow|Leftarrow|Leftrightarrow|mathrm|text)\b/;

function autoWrapBareLatex(str) {
  if (!str || typeof str !== 'string') return str;

  // Split string by existing math blocks ($...$ or $$...$$) to preserve them intact
  // Regex matches $$...$$ or $...$
  const parts = str.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g);

  for (let i = 0; i < parts.length; i++) {
    // Even indices are OUTSIDE math blocks
    if (i % 2 === 0) {
      let segment = parts[i];
      if (!segment) continue;

      // If segment contains LaTeX commands like \frac{a}{b}, \mathrm{C}_{10}^{2}, \sqrt{x}, \vec{v}, etc.
      // Match formulas starting with \ and wrap them in $...$
      // Match pattern: bare \command{...} or \command_{...}^{...} or \command
      // E.g. \mathrm{C}_{10}^{2} -> $\mathrm{C}_{10}^{2}$
      // E.g. \frac{2}{15} -> $\frac{2}{15}$
      // E.g. \sqrt{x + 1} -> $\sqrt{x + 1}$
      // E.g. \vec{a} -> $\vec{a}$
      segment = segment.replace(
        /(\\([a-zA-Z]+)(?:\{[^}]*\}|\[[^\]]*\])*(?:_\{?[^}\s]+\}?)?(?:\^\{?[^}\s]+\}?)?)/g,
        (match, expr, cmd) => {
          // Ignore non-math commands or environments handled separately (like \n, \t, etc. or already wrapped)
          if (['begin', 'end', 'newline', 'indent', 'vspace', 'hspace', 'no-op'].includes(cmd)) {
            return match;
          }
          return `$${expr}$`;
        }
      );
      parts[i] = segment;
    }
  }

  return parts.join('');
}

const latexCommandRegex = /\\(frac|dfrac|sqrt|vec|int|sum|log|ln|sin|cos|tan|cot|lim|begin|alpha|beta|gamma|delta|pi|lambda|mu|theta|sigma|omega|le|ge|ne|approx|pm|times|cdot|in|notin|subset|cup|cap|rightarrow|leftarrow|Rightarrow|Leftarrow|Leftrightarrow)\b/;

function hasUnescapedLatex(str) {
  if (!str || typeof str !== 'string') return false;
  let rest = str.replace(/\$\$[\s\S]*?\$\$/g, '').replace(/\$([\s\S]*?)\$/g, '');
  return latexCommandRegex.test(rest);
}

const rawLatexViolations = [];
const processedLatexViolations = [];
let totalRecords = 0;

for (const file of jsonFiles) {
  try {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const records = Array.isArray(data) ? data : (data.questions || []);
    for (const q of records) {
      if (!q || !q.id) continue;
      totalRecords++;
      const fieldsToCheck = [
        { name: 'text', val: q.text },
        { name: 'explanation', val: q.explanation },
        ...(q.options || []).map((o, idx) => ({ name: `option[${o.id || idx}]`, val: o.text }))
      ];

      for (const f of fieldsToCheck) {
        if (hasUnescapedLatex(f.val)) {
          rawLatexViolations.push({ id: q.id, file: path.basename(file), field: f.name, val: f.val });
        }
        const processed = preprocessLatex(autoWrapBareLatex(f.val));
        if (hasUnescapedLatex(processed)) {
          processedLatexViolations.push({ id: q.id, file: path.basename(file), field: f.name, val: processed });
        }
      }
    }
  } catch (e) {}
}

console.log(`\n=== AUDIT RESULTS (Total Scanned: ${totalRecords}) ===`);
console.log(`Raw JSON LaTeX violations: ${rawLatexViolations.length}`);
console.log(`Post-preprocess + autoWrapBareLatex violations: ${processedLatexViolations.length}`);
if (processedLatexViolations.length > 0) {
  console.log('Sample remaining violations:');
  processedLatexViolations.slice(0, 10).forEach(v => console.log(`  - ID: ${v.id} (${v.file} -> ${v.field}): "${(v.val || '').slice(0, 100)}"`));
}
