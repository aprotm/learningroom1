const { spawn } = require('child_process');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9237',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-clean-click',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9237/json');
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

  console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

  await new Promise(r => setTimeout(r, 4000));

  // Get start button coordinates
  const btnCoords = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (!startBtn) return null;
        startBtn.scrollIntoView();
        const r = startBtn.getBoundingClientRect();
        return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
      })()
    `,
    returnByValue: true
  });
  console.log('Button coordinates:', btnCoords.result.value);

  if (btnCoords.result.value) {
    const { x, y } = btnCoords.result.value;
    console.log(`Dispatching CDP mouse click at (${x}, ${y})...`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  }

  // Poll for 10 seconds to see if state changes
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 1000));
    const check = await send('Runtime.evaluate', {
      expression: `
        (function() {
          return {
            katexCount: document.querySelectorAll('.katex').length,
            buttons: Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim()).filter(Boolean),
            heading: document.querySelector('h1, h2, h3')?.innerText
          };
        })()
      `,
      returnByValue: true
    });
    console.log(`After click attempt ${i}:`, JSON.stringify(check.result.value));
    if (check.result.value.katexCount > 0) {
      console.log('EXAM ROOM ENTERED SUCCESSFULLY!');
      break;
    }
  }

  ws.close();
  chrome.kill();
}
test().catch(console.error);
