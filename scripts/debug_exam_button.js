const { spawn } = require('child_process');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9232',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-test-console2',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9232/json');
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
    if (d.method === 'Console.messageAdded') {
      console.log('[BROWSER CONSOLE]', d.params.message.level, d.params.message.text);
    }
    if (d.method === 'Runtime.exceptionThrown') {
      console.log('[BROWSER EXCEPTION]', JSON.stringify(d.params.exceptionDetails));
    }
    if (d.method === 'Page.javascriptDialogOpening') {
      console.log('[BROWSER DIALOG]', d.params.message);
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Console.enable');

  console.log('Navigating to /exam/dinh-luong-01...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
  await new Promise(r => setTimeout(r, 5000));

  // Check React fiber on the button
  const fiberCheck = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Bắt đầu làm bài thi'));
        if (!btn) return 'NO BTN';
        const keys = Object.keys(btn);
        const reactPropsKey = keys.find(k => k.startsWith('__reactProps'));
        const reactFiberKey = keys.find(k => k.startsWith('__reactFiber'));
        return {
          reactPropsKey,
          reactFiberKey,
          hasProps: Boolean(btn[reactPropsKey]),
          hasOnClick: Boolean(btn[reactPropsKey]?.onClick),
          onClickStr: btn[reactPropsKey]?.onClick ? btn[reactPropsKey].onClick.toString() : null
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Fiber check:', JSON.stringify(fiberCheck.result.value, null, 2));

  // Now invoke the onClick directly via JS
  console.log('Invoking onClick directly via reactProps...');
  const invokeRes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Bắt đầu làm bài thi'));
        const keys = Object.keys(btn);
        const reactPropsKey = keys.find(k => k.startsWith('__reactProps'));
        if (btn[reactPropsKey]?.onClick) {
          btn[reactPropsKey].onClick({ preventDefault: () => {}, stopPropagation: () => {} });
          return 'INVOKED_ON_CLICK';
        }
        return 'NO_ON_CLICK';
      })()
    `,
    returnByValue: true
  });
  console.log('Invoke result:', invokeRes.result.value);

  await new Promise(r => setTimeout(r, 2000));

  const afterState = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          katexCount: document.querySelectorAll('.katex').length,
          headings: Array.from(document.querySelectorAll('h1, h2, h3, h4')).map(h => h.innerText),
          bodyStart: document.body.innerText.slice(0, 300)
        };
      })()
    `,
    returnByValue: true
  });
  console.log('After state:', JSON.stringify(afterState.result.value, null, 2));

  ws.close();
  chrome.kill();
}
test().catch(console.error);
