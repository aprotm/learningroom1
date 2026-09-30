const { spawn } = require('child_process');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9236',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions', // DISABLE ALL EXTENSIONS!
    '--user-data-dir=C:\\temp\\chrome-clean-test',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9236/json');
  const tabs = await listRes.json();
  console.log('Available tabs:', tabs.map(t => ({ type: t.type, url: t.url })));

  const targetTab = tabs.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || tabs[0];
  console.log('Selected target tab:', targetTab.url);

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

  await new Promise(r => setTimeout(r, 3500));

  const pageState = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          href: location.href,
          title: document.title,
          buttons: Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim())
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Clean page state:', JSON.stringify(pageState.result.value, null, 2));

  // Now click start button!
  const clickRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (!startBtn) return 'NOT_FOUND';
        startBtn.click();
        return 'CLICKED_START';
      })()
    `,
    returnByValue: true
  });
  console.log('Click start button:', clickRes.result.value);

  await new Promise(r => setTimeout(r, 2000));

  const examRoomState = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          katexCount: document.querySelectorAll('.katex').length,
          qNumbers: Array.from(document.querySelectorAll('button')).filter(b => /^[0-9]+$/.test(b.innerText.trim())).map(b => b.innerText.trim()),
          bodySnippet: document.body.innerText.slice(0, 300)
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Exam room state after click:', JSON.stringify(examRoomState.result.value, null, 2));

  ws.close();
  chrome.kill();
}
test().catch(console.error);
