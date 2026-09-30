const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function debugKaTeX() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9240',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-test-katex-debug',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9240/json');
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

  const htmlPath = path.resolve(__dirname, '../tests/geometry_fixture.html');
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  await send('Page.navigate', { url: fileUrl });
  await new Promise(r => setTimeout(r, 1500));

  const debugInfo = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const mfrac = document.querySelector('#frac_standard .mfrac');
        const primaryVlist = mfrac.querySelector('.vlist-t .vlist-r:first-child .vlist');
        const line = mfrac.querySelector('.frac-line');
        const lineR = line.getBoundingClientRect();

        const childrenInfo = Array.from(primaryVlist.children).map((c, i) => {
          const r = c.getBoundingClientRect();
          const textNodes = Array.from(c.querySelectorAll('*')).filter(el => el.children.length === 0 && el.innerText.trim());
          return {
            childIndex: i,
            html: c.outerHTML.slice(0, 100),
            rect: { top: r.top, bottom: r.bottom },
            texts: textNodes.map(t => {
              const tr = t.getBoundingClientRect();
              return {
                text: t.innerText,
                tag: t.tagName,
                cls: t.className,
                top: tr.top,
                bottom: tr.bottom
              };
            })
          };
        });

        return {
          lineRect: { top: lineR.top, bottom: lineR.bottom },
          childrenInfo
        };
      })()
    `,
    returnByValue: true
  });

  console.log(JSON.stringify(debugInfo.result.value, null, 2));
  ws.close();
  chrome.kill();
}

debugKaTeX().catch(console.error);
