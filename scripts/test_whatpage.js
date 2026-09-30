const { spawn } = require('child_process');

async function test() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9235',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-test-whatpage',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9235/json');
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

  await send('Page.enable');
  await send('Runtime.enable');

  console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

  await new Promise(r => setTimeout(r, 4000));

  const pageState = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return {
          href: location.href,
          title: document.title,
          readyState: document.readyState,
          bodyHTMLSnippet: document.body ? document.body.innerHTML.slice(0, 500) : 'NO BODY'
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Page state:', JSON.stringify(pageState.result.value, null, 2));

  ws.close();
  chrome.kill();
}
test().catch(console.error);
