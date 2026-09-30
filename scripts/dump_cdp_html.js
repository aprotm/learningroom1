const { spawn } = require('child_process');

async function inspectHTML() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9252',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-html',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9252/json');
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

  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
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

  // 1. Q1 sign table outerHTML
  console.log('Inspecting Q1 sign table...');
  const q1HTML = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('.katex-display');
        return k ? k.outerHTML : document.body.innerHTML.substring(0, 500);
      })()
    `,
    returnByValue: true
  });
  console.log('=== Q1 DISPLAY HTML ===\n', q1HTML.result.value);

  // 2. Q12 fraction outerHTML
  console.log('Clicking Q12...');
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button, a, label'));
        const b = btns.find(x => x.innerText.trim() === '12');
        if (b) b.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 1500));

  const q12HTML = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('#question-item-dl-q12 .katex') || document.querySelector('.katex');
        return k ? k.outerHTML : 'none';
      })()
    `,
    returnByValue: true
  });
  console.log('=== Q12 KATEX HTML ===\n', q12HTML.result.value);

  // 3. Inspect computed styles of all spans inside Q12 .katex
  const q12Styles = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('#question-item-dl-q12 .katex') || document.querySelector('.katex');
        if (!k) return null;
        const spans = Array.from(k.querySelectorAll('*'));
        return spans.map(s => {
          const cs = window.getComputedStyle(s);
          const r = s.getBoundingClientRect();
          return {
            tag: s.tagName,
            className: s.className,
            text: s.childNodes.length === 1 && s.childNodes[0].nodeType === 3 ? s.textContent : '',
            rect: { y: Math.round(r.y), h: Math.round(r.height), x: Math.round(r.x), w: Math.round(r.width) },
            style_top: s.style.top,
            cs_top: cs.top,
            display: cs.display,
            verticalAlign: cs.verticalAlign,
            lineHeight: cs.lineHeight,
            fontSize: cs.fontSize
          };
        }).filter(item => item.className.includes('vlist') || item.className.includes('frac') || item.className.includes('sqrt') || item.className.includes('base') || item.className.includes('mord'));
      })()
    `,
    returnByValue: true
  });
  console.log('=== Q12 SPANS ===\n', JSON.stringify(q12Styles.result.value, null, 2));

  ws.close();
  chrome.kill();
}

inspectHTML().catch(console.error);
