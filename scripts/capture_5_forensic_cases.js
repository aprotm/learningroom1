const { spawn } = require('child_process');
const fs = require('fs');
const sharp = require('sharp');

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9250',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-5cases-forensic',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9250/json');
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

  // Handle dialogs
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.javascriptDialogOpening') {
      console.log('Dialog dismissed:', d.params.message);
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');

  async function clickElementCenter(selectorOrText) {
    const coords = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button, a, label'));
          const el = btns.find(b => b.innerText.trim() === '${selectorOrText}' || b.innerText.includes('${selectorOrText}'));
          if (!el) return null;
          el.scrollIntoView({ block: 'center' });
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        })()
      `,
      returnByValue: true
    });
    if (!coords.result.value) {
      throw new Error('Element not found for: ' + selectorOrText);
    }
    const { x, y } = coords.result.value;
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await new Promise(r => setTimeout(r, 1200));
  }

  async function enterExamRoom(examUrl) {
    console.log('Navigating to ' + examUrl + '...');
    await send('Page.navigate', { url: examUrl });
    await new Promise(r => setTimeout(r, 3000));

    // Wait for start button
    for (let i = 0; i < 30; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            return Boolean(btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng')));
          })()
        `,
        returnByValue: true
      });
      if (check.result.value) break;
      await new Promise(r => setTimeout(r, 1000));
    }

    console.log('Clicking start button...');
    await clickElementCenter('Bắt đầu làm bài thi');
    await new Promise(r => setTimeout(r, 2000));
  }

  const outDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/';

  async function captureQuestion(qNum, outBaseName) {
    console.log(`Selecting Question ${qNum}...`);
    await clickElementCenter(String(qNum));
    await new Promise(r => setTimeout(r, 1500));

    // Get the bounding box of the active question container
    const box = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const qBox = document.querySelector('[id^="question-item-"]') || document.querySelector('.bg-white.rounded-3xl');
          if (!qBox) return { left: 50, top: 80, width: 850, height: 700 };
          const rect = qBox.getBoundingClientRect();
          return {
            left: Math.max(0, Math.floor(rect.left)),
            top: Math.max(0, Math.floor(rect.top)),
            width: Math.min(1280, Math.ceil(rect.width)),
            height: Math.min(1100, Math.ceil(rect.height))
          };
        })()
      `,
      returnByValue: true
    });

    const fullFile = `${outDir}${outBaseName}_full.png`;
    const cropFile = `${outDir}${outBaseName}_card.png`;

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(fullFile, Buffer.from(shot.data, 'base64'));
    console.log(`Saved full: ${fullFile}`);

    const b = box.result.value || { left: 50, top: 80, width: 850, height: 700 };
    const pad = 10;
    const cLeft = Math.max(0, b.left - pad);
    const cTop = Math.max(0, b.top - pad);
    const cWidth = Math.min(b.width + pad * 2, 1280 - cLeft);
    const cHeight = Math.min(b.height + pad * 2, 1100 - cTop);

    await sharp(fullFile)
      .extract({ left: cLeft, top: cTop, width: cWidth, height: cHeight })
      .toFile(cropFile);
    console.log(`Saved card: ${cropFile}`);
  }

  // 1. Exam: dinh-luong-01
  await enterExamRoom('http://localhost:3000/exam/dinh-luong-01');
  // Case 5: dl-q1 (Sign Table)
  await captureQuestion(1, 'forensic_case5_sign_table');
  // Case 3: dl-q10 (3^{2x-1} < 27)
  await captureQuestion(10, 'forensic_case3_exponent_jump');
  // Case 4: dl-q12 (Fraction sqrt)
  await captureQuestion(12, 'forensic_case4_fraction_sqrt');
  // Case 2: dl-q14 (log_3(x^2+1))
  await captureQuestion(14, 'forensic_case2_log_subscript');

  // 2. Exam: hsa-full-01
  await enterExamRoom('http://localhost:3000/exam/hsa-full-01');
  // Case 1: full-q3 (2^{x^2 - x})
  await captureQuestion(3, 'forensic_case1_nested_exponent');

  console.log('ALL 5 FORENSIC CASES CAPTURED SUCCESSFULLY!');
  ws.close();
  chrome.kill();
}

run().catch(console.error);
