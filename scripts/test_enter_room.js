const { spawn } = require('child_process');
const fs = require('fs');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9230',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-test-enter2',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9230/json');
  const tabs = await listRes.json();
  const targetTab = tabs.find(t => t.type === 'page') || tabs[0];
  const ws = new WebSocket(targetTab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise((res) => {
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

  // Handle any javascript dialogs
  ws.addEventListener('message', async (e) => {
    const msg = JSON.parse(e.data);
    if (msg.method === 'Page.javascriptDialogOpening') {
      console.log('Dialog opened:', msg.params.message);
      await send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');

  console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

  // Wait 4 seconds for page load
  await new Promise(r => setTimeout(r, 4000));

  // Check state
  const info = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          title: document.title,
          bodyText: document.body.innerText.slice(0, 150),
          buttons: Array.from(document.querySelectorAll('button')).map(b => ({
            text: b.innerText.trim(),
            visible: b.offsetParent !== null
          }))
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Page info:', JSON.stringify(info.result.value, null, 2));

  // Dispatch real mouse click on the button
  const clickRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (!startBtn) return 'BUTTON NOT FOUND';
        
        // Scroll into view
        startBtn.scrollIntoView();
        
        // Dispatch pointerdown, mousedown, mouseup, click
        ['pointerdown', 'mousedown', 'mouseup', 'click'].forEach(evtType => {
          startBtn.dispatchEvent(new MouseEvent(evtType, { bubbles: true, cancelable: true, view: window }));
        });
        return 'EVENTS DISPATCHED ON ' + startBtn.innerText;
      })()
    `,
    returnByValue: true
  });
  console.log('Click result:', clickRes.result.value);

  // Wait 2 seconds
  await new Promise(r => setTimeout(r, 2000));

  // Check if state changed to taking
  const afterClick = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          hasKatex: Boolean(document.querySelector('.katex')),
          katexCount: document.querySelectorAll('.katex').length,
          bodyText: document.body.innerText.slice(0, 300),
          paletteBtns: Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim()).filter(t => /^[0-9]+$/.test(t))
        };
      })()
    `,
    returnByValue: true
  });
  console.log('After click info:', JSON.stringify(afterClick.result.value, null, 2));

  ws.close();
  chrome.kill();
}
test().catch(console.error);
