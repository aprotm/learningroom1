const katex = require('katex');
const fs = require('fs');
const { spawn } = require('child_process');

function preprocessLatexStandard(content) {
  if (!content) return "";
  let text = content;

  // 1. Convert tabular to array
  text = text.replace(
    /\\begin\{tabular\}\{([^}]+)\}([\s\S]*?)\\end\{tabular\}/g,
    (_m, colSpec, body) => {
      const cleanCols = colSpec.replace(/[lr]/g, "c");
      let cleanBody = body.replace(/\$/g, "").trim();
      cleanBody = cleanBody.replace(/\\textbf\{/g, "\\text{");
      return `\n$$\n\\begin{array}{${cleanCols}}\n${cleanBody}\n\\end{array}\n$$\n`;
    }
  );

  text = text.replace(/\r\n/g, "\n");

  // 2. Normalize Combinations and Permutations
  text = text.replace(
    /\b([cC])_(\d+|\{[^}]+\})\^(\d+|\{[^}]+\})\b/g,
    (_m, _c, n, k) => {
      const cleanN = n.startsWith("{") && n.endsWith("}") ? n.slice(1, -1) : n;
      const cleanK = k.startsWith("{") && k.endsWith("}") ? k.slice(1, -1) : k;
      return `\\mathrm{C}_{${cleanN}}^{${cleanK}}`;
    }
  );

  // 3. Chemistry isotopes (strict element list)
  const chemElemPattern = "(?:U|He|Pu|Th|Ra|Po|Pb|Na|H|C|N|O|Fe|Cu|Al|Co|Kr|Xe|Rn|I|Cs|Sr|Y|Tc|Au|Ag|Li|Be|B|F|Ne|Mg|Si|P|S|Cl|Ar|K|Ca|Sc|Ti|V|Cr|Mn|Ni|Zn|Ga|Ge|As|Se|Br|Rb|Zr|Nb|Mo|Ru|Rh|Pd|Cd|In|Sn|Sb|Te|Ba|La|Ce|Pr|Nd|Pm|Sm|Eu|Gd|Tb|Dy|Ho|Er|Tm|Yb|Lu|Hf|Ta|W|Re|Os|Ir|Pt|Hg|Tl|Bi|At|Fr|Ac|Pa|Np|Am|Cm|Bk|Cf|Es|Fm|Md|No|Lr|Rf|Db|Sg|Bh|Hs|Mt|Ds|Rg|Cn|Nh|Fl|Mc|Lv|Ts|Og|\\\\text\\{[A-Z][a-z]?\\}|\\\\mathrm\\{[A-Z][a-z]?\\})";
  const isoRegex1 = new RegExp(`(?:\\{\\})?\\^\\{?(\\d+)\\}?_\\{?(\\d+)\\}?(${chemElemPattern})\\b`, "g");
  const isoRegex2 = new RegExp(`(?:\\{\\})?_\\{?(\\d+)\}?\\^\\{?(\\d+)\}?(${chemElemPattern})\\b`, "g");
  text = text.replace(isoRegex1, (_m, a, z, elem) => {
    const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });
  text = text.replace(isoRegex2, (_m, z, a, elem) => {
    const cleanElem = elem.startsWith("\\text{") || elem.startsWith("\\mathrm{") ? elem : `\\mathrm{${elem}}`;
    return `{\\substack{${a}\\\\${z}}}${cleanElem}`;
  });

  // 4. Clean OCR spacing
  text = text.replace(/\\(log|ln|sin|cos|tan|cot|lim|max|min)\s+_/g, "\\$1_");
  text = text.replace(/\\sqrt\s+\[/g, "\\sqrt[");
  text = text.replace(/\\frac\s+\{/g, "\\frac{");

  // 5. Fraction standardization:
  // ONLY upgrade standalone / inline fractions to \dfrac when NOT inside subscripts or superscripts!
  // If \dfrac is inside a subscript _{...} or superscript ^{...}, restore to standard \frac!
  // Step A: Restore any accidental \dfrac inside subscripts/superscripts
  text = text.replace(/_\{([^{}]*)\\dfrac([^{}]*)\}/g, "_{$1\\frac$2}");
  text = text.replace(/\^\{([^{}]*)\\dfrac([^{}]*)\}/g, "^{$1\\frac$2}");

  // Step B: For fractions that are NOT in subscripts/superscripts, use \dfrac for clear vertical spacing
  // A fraction preceded by _ or ^ must NEVER be turned into \dfrac
  text = text.replace(/(?<![_^]\s*)\b\\frac(?=[{\s])/g, "\\dfrac");

  // Step C: Double check again to guarantee zero \dfrac in subscripts
  text = text.replace(/_\{([^{}]*)\\dfrac([^{}]*)\}/g, "_{$1\\frac$2}");
  text = text.replace(/\^\{([^{}]*)\\dfrac([^{}]*)\}/g, "^{$1\\frac$2}");

  // 6. Unicode sqrt and neq
  text = text.replace(/√\s*(\d+|\{[^}]+\})/g, "\\sqrt{$1}");
  text = text.replace(/√/g, "\\sqrt");
  text = text.replace(/(\s+|\(|\$)\/=(\s+|\)|\$)/g, "$1\\neq $2");
  text = text.replace(/(\s+|\(|\$)!=(\s+|\)|\$)/g, "$1\\neq $2");

  // 7. Auto-wrap bare math
  const trimmed = text.trim();
  if (
    !trimmed.includes("$") &&
    !/[à-ỹÀ-Ỹ]/.test(trimmed) &&
    /(\\dfrac|\\frac|\\sqrt|\\int|\\sum|\\prod|\\log|\\ln|\\sin|\\cos|\\tan|\\cot|\\lim|\^|\_\{)/.test(trimmed)
  ) {
    text = `$${trimmed}$`;
  }

  return text;
}

const testCases = [
  { title: '1. Tích phân (media 1):', math: 'I = \\int_0^1 (2x + 1)e^x dx' },
  { title: '2. Số mũ bất phương trình (media 2):', math: '3^{2x-1} < 27' },
  { title: '3. Tích phân phân số (media 3):', math: 'I = \\int_1^e \\frac{\\ln x}{x} dx' },
  { title: '4. Cơ số Logarit phân số (media 4):', math: '\\log_{\\frac{1}{2}} (x - 1) \\ge -2' },
  { title: '5. Tổ hợp & lũy thừa xác suất:', math: 'P = \\mathrm{C}_{15}^{14}\\left(\\frac{1}{4}\\right)^{14}\\left(\\frac{3}{4}\\right)' },
  { title: '6. Phân số đáp án trắc nghiệm:', math: '\\frac{2}{15}, \\quad \\frac{7}{15}, \\quad \\frac{8}{15}, \\quad \\frac{1}{3}' }
];

const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <link rel="stylesheet" href="/katex.min.css">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      padding: 40px;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.8;
    }
    .container {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      padding: 32px;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.06);
      border: 1px solid #e2e8f0;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      color: #1e293b;
      margin-bottom: 24px;
      border-bottom: 2px solid #f1f5f9;
      padding-bottom: 12px;
    }
    .test-row {
      margin-bottom: 20px;
      padding: 14px 18px;
      background: #f8fafc;
      border-radius: 12px;
      border: 1px solid #edf2f7;
    }
    .test-title {
      font-size: 13px;
      font-weight: 700;
      color: #64748b;
      margin-bottom: 6px;
    }
    .test-body {
      font-size: 16px;
      font-weight: 500;
      color: #0f172a;
    }
    /* UNIFIED MATHEMATICAL TYPESETTING STANDARD */
    .katex {
      font-size: 1.15em;
      color: #0f172a;
      text-rendering: optimizeLegibility;
    }
    /* Clean KaTeX MathML isolation */
    .katex .katex-mathml {
      display: none !important;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>TIÊU CHUẨN ĐỒNG BỘ TOÁN HỌC (UNIFIED MATH STANDARD)</h1>
    ${testCases.map(tc => {
      const processed = preprocessLatexStandard(tc.math);
      const cleanMath = processed.replace(/^\$|\$$/g, '');
      const rendered = katex.renderToString(cleanMath, { throwOnError: false, output: 'html' });
      return `
        <div class="test-row">
          <div class="test-title">${tc.title}</div>
          <div class="test-body">Nghiệm của bài toán là ${rendered}</div>
        </div>
      `;
    }).join('')}
  </div>
</body>
</html>`;

// Ensure katex.min.css is copied to public
fs.copyFileSync('node_modules/katex/dist/katex.min.css', 'public/katex.min.css');
fs.writeFileSync('public/unified_math_preview.html', htmlContent);
console.log('Generated public/unified_math_preview.html');

// Now capture screenshot with Chrome
async function capture() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=950,900',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json');
    const tabs = await listRes.json();
    const targetTab = tabs.find(t => t.type === 'page') || tabs[0];
    const wsUrl = targetTab.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const msgId = id++;
        const handler = (event) => {
          const res = JSON.parse(event.data);
          if (res.id === msgId) {
            ws.removeEventListener('message', handler);
            resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:3000/unified_math_preview.html' });
    await new Promise(r => setTimeout(r, 2000));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/unified_math_preview.png', Buffer.from(shot.data, 'base64'));
    console.log('Saved unified_math_preview.png successfully!');
    ws.close();
  } finally {
    chrome.kill();
  }
}

capture();
