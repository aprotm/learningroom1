const { spawn } = require('child_process');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9234',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-test-waitload',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9234/json');
  const tabs = await listRes.json();
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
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

  let loadFired = false;
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.loadEventFired') {
      console.log('Page.loadEventFired!');
      loadFired = true;
    }
    if (d.method === 'Page.javascriptDialogOpening') {
      console.log('Dialog opened:', d.params.message);
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');

  console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

  // Poll until start button exists and is rendered
  console.log('Waiting for start button...');
  let found = false;
  for (let i = 0; i < 30; i++) {
    const check = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
          return {
            btnCount: btns.length,
            hasStart: Boolean(startBtn),
            startText: startBtn ? startBtn.innerText : null
          };
        })()
      `,
      returnByValue: true
    });
    if (check.result?.value?.hasStart) {
      console.log(`Found start button at attempt ${i}:`, check.result.value.startText);
      found = true;
      break;
    }
    await new Promise(r => setTimeout(r, 1000));
  }

  if (!found) {
    console.error('Start button never appeared!');
    ws.close();
    chrome.kill();
    return;
  }

  // Now, why did clicking not work before?
  // Let's inspect the button properties:
  const btnDetails = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        const rect = startBtn.getBoundingClientRect();
        return {
          rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
          disabled: startBtn.disabled,
          type: startBtn.type,
          outerHTML: startBtn.outerHTML
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Button details:', JSON.stringify(btnDetails.result.value, null, 2));

  // Try clicking via CDP Input.dispatchMouseEvent
  const { left, top, width, height } = btnDetails.result.value.rect;
  const cx = Math.round(left + width / 2);
  const cy = Math.round(top + height / 2);
  console.log(`Clicking via CDP at (${cx}, ${cy})...`);

  await send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: cx,
    y: cy,
    button: 'left',
    clickCount: 1
  });
  await send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: cx,
    y: cy,
    button: 'left',
    clickCount: 1
  });

  // Wait and check if taking state rendered
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 1000));
    const takingCheck = await send('Runtime.evaluate', {
      expression: `
        (function() {
          return {
            katexCount: document.querySelectorAll('.katex').length,
            paletteBtns: Array.from(document.querySelectorAll('button')).filter(b => /^[0-9]+$/.test(b.innerText.trim())).map(b => b.innerText.trim()),
            hasExamRoom: Boolean(document.querySelector('.question-palette') || document.querySelector('[class*="palette"]') || document.body.innerText.includes('Thời gian còn lại'))
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`Check ${i}:`, JSON.stringify(takingCheck.result.value));
    if (takingCheck.result?.value?.katexCount > 0 || takingCheck.result?.value?.paletteBtns.length > 0) {
      console.log('SUCCESS! EXAM ROOM RENDERED!');
      break;
    }
  }

  ws.close();
  chrome.kill();
}
test().catch(console.error);
