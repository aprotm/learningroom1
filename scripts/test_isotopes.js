const fs = require('fs');
const katex = require('katex');

function k(str) {
  return katex.renderToString(str, { throwOnError: false });
}

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="E:/hsa-practice-platform/node_modules/katex/dist/katex.min.css">
  <style>
    body { font-size: 18px; line-height: 2; padding: 40px; font-family: sans-serif; background: #fff; color: #0f172a; }
    .row { margin: 25px 0; padding: 15px; border: 1px solid #e2e8f0; border-radius: 8px; }
    .label { font-weight: bold; color: #2563eb; margin-bottom: 8px; }
  </style>
</head>
<body>
  <div class="row">
    <div class="label">1. Current raw OCR: ^{235}_{92}U, ^4_2He, ^{238}_{92}U, ^{239}_{94}Pu</div>
    ${k('^{235}_{92}\\text{U}, \\; ^{4}_{2}\\text{He}, \\; ^{238}_{92}\\text{U}, \\; ^{239}_{94}\\text{Pu}')}
  </div>

  <div class="row">
    <div class="label">2. Empty base: {}^{235}_{92}U</div>
    ${k('{}^{235}_{92}\\text{U}, \\; {}^{4}_{2}\\text{He}, \\; {}^{238}_{92}\\text{U}, \\; {}^{239}_{94}\\text{Pu}')}
  </div>

  <div class="row">
    <div class="label">3. Substack: {\\substack{235\\\\92}}U</div>
    ${k('{\\substack{235\\\\92}}\\text{U}, \\; {\\substack{4\\\\2}}\\text{He}, \\; {\\substack{238\\\\92}}\\text{U}, \\; {\\substack{239\\\\94}}\\text{Pu}')}
  </div>

  <div class="row">
    <div class="label">4. Subarray (right-aligned): {\\begin{subarray}{r}235\\\\92\\end{subarray}}U</div>
    ${k('{\\begin{subarray}{r}235\\\\92\\end{subarray}}\\text{U}, \\; {\\begin{subarray}{r}4\\\\2\\end{subarray}}\\text{He}, \\; {\\begin{subarray}{r}238\\\\92\\end{subarray}}\\text{U}, \\; {\\begin{subarray}{r}239\\\\94\\end{subarray}}\\text{Pu}')}
  </div>

  <div class="row">
    <div class="label">5. Strut / Phantom: {}^{235}_{\\strut 92}U</div>
    ${k('{}^{235}_{\\strut 92}\\text{U}, \\; {}^{4}_{\\strut 2}\\text{He}, \\; {}^{238}_{\\strut 92}\\text{U}, \\; {}^{239}_{\\strut 94}\\text{Pu}')}
  </div>

  <div class="row">
    <div class="label">6. Vphantom: {\\vphantom{X}}^{235}_{92}U</div>
    ${k('{\\vphantom{X}}^{235}_{92}\\text{U}, \\; {\\vphantom{X}}^{4}_{2}\\text{He}, \\; {\\vphantom{X}}^{238}_{92}\\text{U}, \\; {\\vphantom{X}}^{239}_{94}\\text{Pu}')}
  </div>
</body>
</html>`;

fs.writeFileSync('E:/testcapture/test_isotopes.html', html);
console.log('Saved test_isotopes.html');
