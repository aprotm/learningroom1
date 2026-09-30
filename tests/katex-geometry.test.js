const { spawn } = require('child_process');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const katex = require('katex');
const { preprocessLatex } = require('../scripts/latexHelper.js');

async function runGeometryTests() {
  console.log('=== REAL DOM / CDP GEOMETRY & LAYOUT TEST SUITE ===');

  // Prepare a test HTML page containing KaTeX expressions
  const testCases = [
    {
      id: 'frac_standard',
      name: 'Standard Fraction: y\' = \\frac{2x}{x^2+1}',
      latex: preprocessLatex('$y\' = \\frac{2x}{x^2+1}$'),
    },
    {
      id: 'frac_sqrt',
      name: 'Fraction with Radicand: y = \\frac{\\sqrt{x+4}-2}{x^2-x}',
      latex: preprocessLatex('$y = \\frac{\\sqrt{x+4}-2}{x^2-x}$'),
    },
    {
      id: 'frac_subscript',
      name: 'Subscript Fraction: \\log_{\\frac{1}{2}} x',
      latex: preprocessLatex('$\\log_{\\frac{1}{2}} x$'),
    },
    {
      id: 'bare_fraction',
      name: 'Bare Fraction: \\frac{2}{15}',
      latex: preprocessLatex('\\frac{2}{15}'),
    },
    {
      id: 'tabular_env',
      name: 'Tabular Environment Table',
      latex: preprocessLatex('\\begin{tabular}{|l|l|l|l|l|l|}\\hline\\textbf{Diem} & $[50; 60)$ & $[60; 70)$ & $[70; 80)$ & $[80; 90)$ & $[90; 100)$ \\\\ \\hline\\textbf{Nguoi} & 4 & 7 & 9 & 18 & 12 \\\\ \\hline\\end{tabular}'),
    }
  ];

  // Render HTML strings with KaTeX
  const renderedItems = testCases.map(tc => {
    let html = '';
    if (tc.latex.includes('$$')) {
      const parts = tc.latex.split('$$');
      html = parts.map((part, idx) => {
        if (idx % 2 === 1) {
          return katex.renderToString(part, { displayMode: true, throwOnError: false });
        }
        return part;
      }).join('');
    } else if (tc.latex.includes('$')) {
      const parts = tc.latex.split('$');
      html = parts.map((part, idx) => {
        if (idx % 2 === 1) {
          return katex.renderToString(part, { displayMode: false, throwOnError: false });
        }
        return part;
      }).join('');
    } else {
      html = katex.renderToString(tc.latex, { displayMode: false, throwOnError: false });
    }
    return `<div id="${tc.id}" class="test-item" style="margin: 30px 0; font-size: 16px;">
      <h3>${tc.name}</h3>
      <div class="render-output">${html}</div>
    </div>`;
  }).join('\n');

  // Load KaTeX CSS
  const katexCssPath = path.resolve(__dirname, '../node_modules/katex/dist/katex.min.css');
  const katexCss = fs.readFileSync(katexCssPath, 'utf8');

  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    ${katexCss}
    *, *::before, *::after { box-sizing: border-box; }
    .katex, .katex * { box-sizing: content-box; }
    body { font-family: system-ui, sans-serif; padding: 40px; }
  </style>
</head>
<body>
  <h1>KaTeX DOM Geometry Test Runner</h1>
  ${renderedItems}
</body>
</html>`;

  const htmlPath = path.resolve(__dirname, 'geometry_fixture.html');
  fs.writeFileSync(htmlPath, fullHtml);

  // Launch headless Chrome on port 9245
  const port = 9245;
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    `--remote-debugging-port=${port}`,
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-test-geom2',
    '--window-size=1280,1000',
    'about:blank'
  ]);

  // Retry fetching /json until Chrome CDP is ready
  let listRes;
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      listRes = await fetch(`http://127.0.0.1:${port}/json`);
      if (listRes.ok) break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 300));
    }
  }

  if (!listRes || !listRes.ok) {
    throw new Error('Chrome CDP failed to start on port ' + port);
  }

  const tabs = await listRes.json();
  const targetTab = tabs.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || tabs[0];
  const ws = new WebSocket(targetTab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise(res => {
      const msgId = id++;
      const handler = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === msgId) {
          ws.removeEventListener('message', handler);
          res(d.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');

  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  await send('Page.navigate', { url: fileUrl });
  await new Promise(r => setTimeout(r, 2000));

  // Run DOM Geometry Assertions
  const results = await send('Runtime.evaluate', {
    expression: `
      (function() {
        // Universal geometry inspector for KaTeX fractions
        function measureFraction(elId) {
          const container = document.getElementById(elId);
          if (!container) return { error: 'Element ' + elId + ' not found' };
          const mfrac = container.querySelector('.mfrac');
          if (!mfrac) return { error: 'No .mfrac found in ' + elId };
          const line = mfrac.querySelector('.frac-line');
          if (!line) return { error: 'No .frac-line found in ' + elId };

          const lineR = line.getBoundingClientRect();

          // Collect all leaf elements inside mfrac that have visible content (excluding struts & zero-width spaces)
          const allLeafNodes = Array.from(mfrac.querySelectorAll('*')).filter(el => {
            const raw = (el.innerText || el.textContent || '');
            const txt = raw.replace(/[\u200B-\u200D\uFEFF]/g, '').trim();
            return el !== line && 
              !el.classList.contains('frac-line') && 
              !el.classList.contains('pstrut') && 
              !el.classList.contains('vlist-s') && 
              el.children.length === 0 && 
              txt.length > 0;
          });

          // Separate nodes that reside above the fraction line vs below based on vertical center
          const lineCenter = (lineR.top + lineR.bottom) / 2;
          const aboveNodes = allLeafNodes.filter(el => {
            const r = el.getBoundingClientRect();
            return (r.top + r.bottom) / 2 < lineCenter;
          });
          const belowNodes = allLeafNodes.filter(el => {
            const r = el.getBoundingClientRect();
            return (r.top + r.bottom) / 2 > lineCenter;
          });

          let maxNumBottom = -Infinity;
          let minNumTop = Infinity;
          aboveNodes.forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.bottom > maxNumBottom) maxNumBottom = r.bottom;
            if (r.top < minNumTop) minNumTop = r.top;
          });

          let minDenTop = Infinity;
          let maxDenBottom = -Infinity;
          belowNodes.forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < minDenTop) minDenTop = r.top;
            if (r.bottom > maxDenBottom) maxDenBottom = r.bottom;
          });

          const numClearance = lineR.top - maxNumBottom;
          const denClearance = minDenTop - lineR.bottom;

          return {
            hasLine: true,
            lineHeight: lineR.height,
            numAboveCount: aboveNodes.length,
            numBelowCount: belowNodes.length,
            numRect: { top: minNumTop, bottom: maxNumBottom },
            lineRect: { top: lineR.top, bottom: lineR.bottom },
            denRect: { top: minDenTop, bottom: maxDenBottom },
            numeratorClearancePx: numClearance,
            denominatorClearancePx: denClearance,
            hasOverlap: numClearance < 0 || denClearance < 0
          };
        }

        // Measure Tabular Table
        function measureTabular(elId) {
          const container = document.getElementById(elId);
          if (!container) return { error: 'Element ' + elId + ' not found' };
          const mtable = container.querySelector('.mtable');
          if (!mtable) return { error: 'No .mtable found in ' + elId };

          const rect = mtable.getBoundingClientRect();

          return {
            hasTable: true,
            tableWidth: rect.width,
            tableHeight: rect.height,
            isRenderedAsTable: rect.width > 200 && rect.height > 40
          };
        }

        return {
          fracStandard: measureFraction('frac_standard'),
          fracSqrt: measureFraction('frac_sqrt'),
          fracSubscript: measureFraction('frac_subscript'),
          bareFraction: measureFraction('bare_fraction'),
          tabularEnv: measureTabular('tabular_env')
        };
      })()
    `,
    returnByValue: true
  });

  if (results.exceptionDetails) {
    console.error('Browser Exception:', results.exceptionDetails);
  }

  console.log('Geometry Test Results:');
  console.log(JSON.stringify(results.result ? results.result.value : results, null, 2));

  // Run Hard Assertions
  const data = results.result.value;

  console.log('\n--- ASSERTING FRACTION GEOMETRY ---');
  // 1. Standard fraction clearance
  assert(data.fracStandard.hasLine, 'Fraction line must exist');
  assert(data.fracStandard.numeratorClearancePx >= 0, 'Numerator must not collide with fraction line');
  assert(data.fracStandard.denominatorClearancePx >= 0, 'Denominator must not collide with fraction line');
  console.log(` PASS: Standard fraction: NumGap=${data.fracStandard.numeratorClearancePx.toFixed(2)}px, DenGap=${data.fracStandard.denominatorClearancePx.toFixed(2)}px (NO OVERLAP)`);

  // 2. Radicand fraction clearance
  assert(data.fracSqrt.hasLine, 'Sqrt fraction line must exist');
  assert(data.fracSqrt.numeratorClearancePx >= 0, 'Numerator with sqrt must not collide with fraction line');
  assert(data.fracSqrt.denominatorClearancePx >= 0, 'Denominator must not collide with fraction line');
  console.log(` PASS: Radicand fraction: NumGap=${data.fracSqrt.numeratorClearancePx.toFixed(2)}px, DenGap=${data.fracSqrt.denominatorClearancePx.toFixed(2)}px (NO OVERLAP)`);

  // 3. Subscript fraction geometry
  assert(data.fracSubscript.hasLine, 'Subscript fraction line must exist');
  assert(data.fracSubscript.hasLine && data.fracSubscript.lineHeight > 0, 'Subscript fraction must render line');
  console.log(` PASS: Subscript fraction: FracLineHeight=${data.fracSubscript.lineHeight.toFixed(2)}px, Rendered as compact fraction in subscript`);

  // 4. Bare fraction clearance
  assert(data.bareFraction.hasLine, 'Bare fraction line must exist');
  assert(data.bareFraction.numeratorClearancePx >= 0, 'Bare fraction numerator must not collide with line');
  assert(data.bareFraction.denominatorClearancePx >= 0, 'Bare fraction denominator must not collide with line');
  console.log(` PASS: Bare fraction: NumGap=${data.bareFraction.numeratorClearancePx.toFixed(2)}px, DenGap=${data.bareFraction.denominatorClearancePx.toFixed(2)}px (NO OVERLAP)`);

  // 5. Tabular table geometry
  assert(data.tabularEnv.hasTable, 'Tabular must render as .mtable');
  assert(data.tabularEnv.isRenderedAsTable, 'Tabular must have full table dimensions (width > 200px, height > 40px)');
  console.log(` PASS: Tabular environment: Rendered width=${data.tabularEnv.tableWidth.toFixed(2)}px, height=${data.tabularEnv.tableHeight.toFixed(2)}px as proper 2D table grid`);

  console.log('\n ALL REAL DOM GEOMETRY & LAYOUT ASSERTIONS PASSED WITH EMPIRICAL PIXEL MEASUREMENTS!');

  ws.close();
  chrome.kill();
}

runGeometryTests().catch(err => {
  console.error('Test Failed:', err);
  process.exit(1);
});
