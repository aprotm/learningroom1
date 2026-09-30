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
console.log(`Found ${jsonFiles.length} JSON data files.`);

const latexCommandRegex = /\\(frac|dfrac|sqrt|vec|int|sum|log|ln|sin|cos|tan|cot|lim|begin|alpha|beta|gamma|delta|pi|lambda|mu|theta|sigma|omega|le|ge|ne|approx|pm|times|cdot|in|notin|subset|cup|cap|rightarrow|leftarrow|Rightarrow|Leftarrow|Leftrightarrow)\b/;

function hasUnescapedLatex(str) {
  if (!str || typeof str !== 'string') return false;
  if (!latexCommandRegex.test(str)) return false;

  const lines = str.split('\n');
  for (let line of lines) {
    let rest = line.replace(/\$\$[\s\S]*?\$\$/g, '');
    rest = rest.replace(/\$[^$]+\$/g, '');
    if (latexCommandRegex.test(rest)) {
      return true;
    }
  }
  return false;
}

function hasTabular(str) {
  if (!str || typeof str !== 'string') return false;
  return str.includes('\\begin{tabular}');
}

const { preprocessLatex } = require('./latexHelper');

const rawLatexViolations = [];
const processedLatexViolations = [];
const tabularViolations = [];
const processedTabularViolations = [];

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
          rawLatexViolations.push({ id: q.id, file: path.basename(file), field: f.name, sample: (f.val || '').slice(0, 80) });
        }
        if (hasTabular(f.val)) {
          tabularViolations.push({ id: q.id, file: path.basename(file), field: f.name });
        }

        const processed = preprocessLatex(f.val);
        if (hasUnescapedLatex(processed)) {
          processedLatexViolations.push({ id: q.id, file: path.basename(file), field: f.name, sample: (processed || '').slice(0, 80) });
        }
        if (hasTabular(processed)) {
          processedTabularViolations.push({ id: q.id, file: path.basename(file), field: f.name });
        }
      }
    }
  } catch (e) {
    console.error(`Error reading ${file}:`, e.message);
  }
}

console.log(`\n=== AUDIT RESULTS (Total Records Scanned: ${totalRecords}) ===`);
console.log(`1. Raw JSON LaTeX without $...$ delimiters: ${rawLatexViolations.length} violations`);
console.log(`   --> Post-preprocessLatex violations: ${processedLatexViolations.length}`);
if (processedLatexViolations.length > 0) {
  console.log('Sample Remaining Processed Violations:');
  processedLatexViolations.slice(0, 10).forEach(v => console.log(`  - ID: ${v.id} (${v.file} -> ${v.field}): "${v.sample}"`));
}

console.log(`\n2. Raw JSON \\begin{tabular} environments: ${tabularViolations.length} violations`);
console.log(`   --> Post-preprocessLatex violations: ${processedTabularViolations.length}`);
if (processedTabularViolations.length > 0) {
  console.log('Sample Remaining Tabular Violations:');
  processedTabularViolations.forEach(v => console.log(`  - ID: ${v.id} (${v.file} -> ${v.field})`));
}
