const { spawn } = require('child_process');
const fs = require('fs');
const sharp = require('sharp');

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9238',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-exam-working',
    '--window-size=1280,1050',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9238/json');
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

  // Handle dialogs (dismiss any restore prompt)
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
    await new Promise(r => setTimeout(r, 3500));

    // Wait for start button
    for (let i = 0; i < 15; i++) {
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

  async function captureQuestion(qNum, outBaseName) {
    console.log(`Selecting Question ${qNum}...`);
    await clickElementCenter(String(qNum));
    await new Promise(r => setTimeout(r, 1500));

    // Get the bounding box of the active question container
    const box = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const container = document.querySelector('.prose') || document.querySelector('[class*="QuestionRenderer"]') || document.querySelector('main');
          // Look for question box
          const qBox = document.querySelector('.bg-white.rounded-3xl') || document.querySelector('section') || container;
          const rect = qBox ? qBox.getBoundingClientRect() : { left: 50, top: 80, width: 850, height: 700 };
          return {
            left: Math.max(0, Math.floor(rect.left)),
            top: Math.max(0, Math.floor(rect.top)),
            width: Math.min(1280, Math.ceil(rect.width)),
            height: Math.min(1000, Math.ceil(rect.height))
          };
        })()
      `,
      returnByValue: true
    });

    const fullFile = `C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/${outBaseName}_full.png`;
    const cropFile = `C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/${outBaseName}_crop.png`;

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(fullFile, Buffer.from(shot.data, 'base64'));
    console.log(`Saved full: ${fullFile}`);

    // Crop question area
    const b = box.result.value || { left: 50, top: 80, width: 850, height: 700 };
    // Ensure valid crop dimensions
    const cWidth = Math.min(b.width || 800, 1280 - (b.left || 0));
    const cHeight = Math.min(b.height || 600, 1050 - (b.top || 0));
    await sharp(fullFile)
      .extract({ left: b.left || 50, top: b.top || 80, width: cWidth, height: cHeight })
      .toFile(cropFile);
    console.log(`Saved crop: ${cropFile}`);
  }

  // 1. Exam: dinh-luong-01
  await enterExamRoom('http://localhost:3000/exam/dinh-luong-01');
  // Capture Question 14 (dl-q14)
  await captureQuestion(14, 'exam_room_dl_q14');
  // Capture Question 12 (dl-q12)
  await captureQuestion(12, 'exam_room_dl_q12');

  // 2. Exam: hsa-full-en-3231 (Question 26 is "6 nam 4 nu")
  await enterExamRoom('http://localhost:3000/exam/hsa-full-en-3231');
  await captureQuestion(26, 'exam_room_6nam4nu');

  // 3. Exam: hsa-full-en-9179 (Question 44 is tabular bq-ocr-quan-290662)
  await enterExamRoom('http://localhost:3000/exam/hsa-full-en-9179');
  await captureQuestion(44, 'exam_room_tabular_q44');

  console.log('ALL SCREENSHOTS CAPTURED SUCCESSFULLY!');
  ws.close();
  chrome.kill();
}

run().catch(console.error);
