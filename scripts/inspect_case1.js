const { spawn } = require('child_process');

async function inspectCase1() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9254',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-c1',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9254/json');
  const tabs = await listRes.json();
  const targetTab = tabs.find(t => t.type === 'page') || tabs[0];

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

  await send('Page.navigate', { url: 'http://localhost:3000/exam/hsa-full-01' });
  await new Promise(r => setTimeout(r, 3000));

  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (btn) btn.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 2000));

  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button, a, label'));
        const b = btns.find(x => x.innerText.trim() === '3');
        if (b) b.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 1500));

  const result = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('.katex');
        if (!k) return 'no katex';
        
        // Find every character in 2^{x^2 - x} = 4
        const chars = Array.from(k.querySelectorAll('.mord, .mbin, .mrel, .msupsub, .vlist, .sizing'));
        return chars.map(el => {
          const cs = window.getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const text = el.childNodes.length === 1 && el.childNodes[0].nodeType === 3 ? el.textContent : '';
          return {
            tag: el.tagName,
            className: el.className,
            text,
            rect: { top: r.top, left: r.left, width: r.width, height: r.height },
            fontSize: cs.fontSize,
            fontFamily: cs.fontFamily,
            fontWeight: cs.fontWeight,
            lineHeight: cs.lineHeight,
            styleTop: el.style.top,
            styleMarginRight: el.style.marginRight,
            styleMarginLeft: el.style.marginLeft,
            verticalAlign: cs.verticalAlign
          };
        });
      })()
    `,
    returnByValue: true
  });

  console.log('CASE 1 DETAILED CHARS:');
  console.log(JSON.stringify(result.result.value, null, 2));

  ws.close();
  chrome.kill();
}

inspectCase1().catch(console.error);
