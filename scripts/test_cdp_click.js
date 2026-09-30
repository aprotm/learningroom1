const { spawn } = require('child_process');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9233',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-test-cdpclick',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9233/json');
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

  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.javascriptDialogOpening') {
      console.log('Dialog opened:', d.params.message);
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');

  console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

  await new Promise(r => setTimeout(r, 3500));

  // Clear localStorage just in case
  await send('Runtime.evaluate', { expression: `localStorage.clear();` });

  // Get start button coordinates
  const rectRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (!startBtn) return null;
        startBtn.scrollIntoView();
        const r = startBtn.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      })()
    `,
    returnByValue: true
  });
  console.log('Button center:', rectRes.result.value);

  if (rectRes.result.value) {
    const { x, y } = rectRes.result.value;
    console.log(`Dispatching CDP mouse click at (${x}, ${y})...`);
    await send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      clickCount: 1
    });
    await send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      clickCount: 1
    });
  }

  await new Promise(r => setTimeout(r, 2000));

  const afterClick = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          katexCount: document.querySelectorAll('.katex').length,
          hasTimer: Boolean(document.querySelector('.timer') || document.body.innerText.includes('Thời gian còn lại')),
          bodySnippet: document.body.innerText.slice(0, 200),
          paletteCount: Array.from(document.querySelectorAll('button')).filter(b => /^[0-9]+$/.test(b.innerText.trim())).length
        };
      })()
    `,
    returnByValue: true
  });
  console.log('After CDP click:', JSON.stringify(afterClick.result.value, null, 2));

  ws.close();
  chrome.kill();
}

test().catch(console.error);
