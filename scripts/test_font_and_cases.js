const { spawn } = require('child_process');
const fs = require('fs');

async function test() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9244',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-forensic',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9244/json');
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

  await send('Page.enable');
  await send('Network.enable');

  const failedRequests = [];
  ws.addEventListener('message', e => {
    const d = JSON.parse(e.data);
    if (d.method === 'Network.responseReceived') {
      if (d.params.response.status >= 400) {
        failedRequests.push({ url: d.params.response.url, status: d.params.response.status });
      }
    }
  });

  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
  await new Promise(r => setTimeout(r, 4500));

  const fontCheck = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const fonts = [
          '16px KaTeX_Main',
          '16px KaTeX_Math',
          '16px KaTeX_Size1',
          '16px KaTeX_Size2',
          '16px KaTeX_AMS'
        ];
        return {
          fontChecks: fonts.map(f => ({ font: f, loaded: document.fonts.check(f) })),
          allFontsLoaded: document.fonts.status,
          totalFontsInDoc: document.fonts.size
        };
      })()
    `,
    returnByValue: true
  });

  console.log('FAILED REQUESTS:', JSON.stringify(failedRequests, null, 2));
  console.log('FONT CHECK RESULT:', JSON.stringify(fontCheck.result.value, null, 2));

  ws.close();
  chrome.kill();
}

test().catch(console.error);
