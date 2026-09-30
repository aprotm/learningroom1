const { spawn } = require('child_process');
const fs = require('fs');

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9254',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-array',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9254/json');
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

  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');

  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
  await new Promise(r => setTimeout(r, 4000));

  // Click start button if on welcome screen
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (startBtn) startBtn.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 2000));

  const arrayDebug = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const vline = document.querySelector('.vertical-separator');
        const hline = document.querySelector('.katex-hline');
        const mtable = document.querySelector('.mtable');

        if (!mtable) return { error: 'mtable not found on page' };

        const csV = vline ? window.getComputedStyle(vline) : null;
        const csH = hline ? window.getComputedStyle(hline) : null;
        const csM = window.getComputedStyle(mtable);

        const rV = vline ? vline.getBoundingClientRect() : null;
        const rH = hline ? hline.getBoundingClientRect() : null;
        const rM = mtable.getBoundingClientRect();

        return {
          mtable: {
            rect: rM,
            display: csM.display,
            boxSizing: csM.boxSizing
          },
          vline: vline ? {
            rect: rV,
            display: csV.display,
            height: csV.height,
            borderRightWidth: csV.borderRightWidth,
            borderRightStyle: csV.borderRightStyle,
            borderRightColor: csV.borderRightColor,
            verticalAlign: csV.verticalAlign,
            boxSizing: csV.boxSizing,
            outerHTML: vline.outerHTML
          } : null,
          hline: hline ? {
            rect: rH,
            display: csH.display,
            borderBottomWidth: csH.borderBottomWidth,
            borderBottomStyle: csH.borderBottomStyle,
            borderBottomColor: csH.borderBottomColor,
            width: csH.width,
            height: csH.height,
            top: csH.top,
            boxSizing: csH.boxSizing,
            outerHTML: hline.outerHTML
          } : null
        };
      })()
    `,
    returnByValue: true
  });

  console.log('ARRAY DEBUG:\n', JSON.stringify(arrayDebug.result.value, null, 2));

  ws.close();
  chrome.kill();
}

run().catch(console.error);
