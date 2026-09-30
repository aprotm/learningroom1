const { spawn } = require('child_process');
const fs = require('fs');
const sharp = require('sharp');

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9246',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-5cases',
    '--window-size=1280,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9246/json');
  const tabs = await listRes.json();
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise(res => {
      const mid = id++;
      const h = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === mid) {
          ws.removeEventListener('message', h);
          res(d.result);
        }
      };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  }

  // Handle any dialogs
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');

  async function clickCenter(textOrNum) {
    const coords = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const els = Array.from(document.querySelectorAll('button, a, label, span'));
          const el = els.find(b => b.innerText.trim() === '${textOrNum}' || b.innerText.includes('${textOrNum}'));
          if (!el) return null;
          el.scrollIntoView({ block: 'center' });
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        })()
      `,
      returnByValue: true
    });
    if (coords && coords.result && coords.result.value) {
      const { x, y } = coords.result.value;
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
      await new Promise(r => setTimeout(r, 1000));
    }
  }

  async function enterExam(url) {
    await send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 3000));
    for (let i = 0; i < 10; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `Boolean(document.querySelector('button') && document.body.innerText.includes('Bắt đầu làm bài thi'))`
      });
      if (check.result.value) break;
      await new Promise(r => setTimeout(r, 800));
    }
    await clickCenter('Bắt đầu làm bài thi');
    await new Promise(r => setTimeout(r, 2000));
  }

  const outDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/';

  async function captureAndInspect(caseName, qNum) {
    console.log(`--- Inspecting ${caseName} (Q${qNum}) ---`);
    await clickCenter(String(qNum));
    await new Promise(r => setTimeout(r, 1200));

    // Get question container bounds and detailed geometry
    const info = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const card = document.querySelector('[id^="question-item-"]');
          if (!card) return { error: 'No card found' };

          const cardRect = card.getBoundingClientRect();
          const prose = card.querySelector('.prose');
          const proseRect = prose ? prose.getBoundingClientRect() : null;
          const katexElements = Array.from(card.querySelectorAll('.katex'));

          const katexData = katexElements.map(k => {
            const r = k.getBoundingClientRect();
            const cs = window.getComputedStyle(k);
            const parent = k.parentElement;
            const parentCs = window.getComputedStyle(parent);

            // Check superscripts
            const sups = Array.from(k.querySelectorAll('.msupsub'));
            const supData = sups.map(s => {
              const sr = s.getBoundingClientRect();
              const vlist = s.querySelector('.vlist');
              const vlistCs = vlist ? window.getComputedStyle(vlist) : null;
              return {
                html: s.outerHTML.slice(0, 150),
                rect: { top: sr.top, bottom: sr.bottom, height: sr.height },
                vlistHeight: vlistCs ? vlistCs.height : null
              };
            });

            // Check fractions
            const fracs = Array.from(k.querySelectorAll('.mfrac'));
            const fracData = fracs.map(f => {
              const fr = f.getBoundingClientRect();
              const line = f.querySelector('.frac-line');
              const lr = line ? line.getBoundingClientRect() : null;
              return {
                rect: { top: fr.top, bottom: fr.bottom, height: fr.height },
                lineRect: lr ? { top: lr.top, bottom: lr.bottom } : null
              };
            });

            // Check arrays/tables
            const arrays = Array.from(k.querySelectorAll('table, .mtable'));
            const arrayData = arrays.map(a => {
              const ar = a.getBoundingClientRect();
              const vlines = Array.from(a.querySelectorAll('.vertical-separator, [style*="border-left"], [style*="border-right"]'));
              return {
                rect: { top: ar.top, bottom: ar.bottom, height: ar.height },
                vlineCount: vlines.length,
                vlines: vlines.map(vl => {
                  const vlr = vl.getBoundingClientRect();
                  return { top: vlr.top, bottom: vlr.bottom, height: vlr.height };
                })
              };
            });

            return {
              text: k.innerText,
              fontSize: cs.fontSize,
              lineHeight: cs.lineHeight,
              fontFamily: cs.fontFamily,
              parentTag: parent.tagName,
              parentLineHeight: parentCs.lineHeight,
              rect: { top: r.top, bottom: r.bottom, height: r.height },
              supCount: sups.length,
              supData,
              fracCount: fracs.length,
              fracData,
              arrayData
            };
          });

          return {
            cardRect: { left: Math.floor(cardRect.left), top: Math.floor(cardRect.top), width: Math.ceil(cardRect.width), height: Math.ceil(cardRect.height) },
            proseRect: proseRect ? { left: Math.floor(proseRect.left), top: Math.floor(proseRect.top), width: Math.ceil(proseRect.width), height: Math.ceil(proseRect.height) } : null,
            katexCount: katexElements.length,
            katexData
          };
        })()
      `,
      returnByValue: true
    });

    console.log(JSON.stringify(info.result.value, null, 2));

    // Capture clean screenshot of the card with 20px padding
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const fullBuffer = Buffer.from(shot.data, 'base64');
    const fullPath = `${outDir}${caseName}_full.png`;
    fs.writeFileSync(fullPath, fullBuffer);

    const cr = info.result.value.cardRect;
    if (cr && cr.width > 0 && cr.height > 0) {
      const padding = 15;
      const cropLeft = Math.max(0, cr.left - padding);
      const cropTop = Math.max(0, cr.top - padding);
      const cropWidth = Math.min(1280 - cropLeft, cr.width + padding * 2);
      const cropHeight = Math.min(1200 - cropTop, cr.height + padding * 2);

      const cropPath = `${outDir}${caseName}_card.png`;
      await sharp(fullBuffer)
        .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
        .toFile(cropPath);
      console.log(`Saved crop: ${cropPath}`);
    }
  }

  // 1. DINH LUONG 01
  await enterExam('http://localhost:3000/exam/dinh-luong-01');

  // Case 5: Sign table array (dl-q1)
  await captureAndInspect('case5_sign_table_q1', 1);

  // Case 3: 3^{2x-1} < 27 (dl-q10)
  await captureAndInspect('case3_exponent_jump_q10', 10);

  // Case 4: Fraction sqrt y = \frac{\sqrt{x+4}-2}{x^2-x} (dl-q12)
  await captureAndInspect('case4_fraction_sqrt_q12', 12);

  // Case 2: y = \log_3(x^2+1) (dl-q14)
  await captureAndInspect('case2_log_subscript_q14', 14);

  // 2. HSA FULL 01
  await enterExam('http://localhost:3000/exam/hsa-full-01');

  // Case 1: 2^{x^2 - x} = 4 (full-q3)
  await captureAndInspect('case1_nested_exponent_q3', 3);

  ws.close();
  chrome.kill();
  console.log('ALL 5 CASES FULLY INSPECTED AND SCREENSHOTTED.');
}

run().catch(console.error);
