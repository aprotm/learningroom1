const { spawn } = require('child_process');

async function inspectFracDetails() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9253',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-frac',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9253/json');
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

  const result = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const frac = document.querySelector('.mfrac');
        if (!frac) return 'no mfrac';
        
        const vlist = frac.querySelector('.vlist');
        const rows = Array.from(vlist.children);
        
        return {
          vlistRect: vlist.getBoundingClientRect(),
          vlistComputed: {
            display: getComputedStyle(vlist).display,
            position: getComputedStyle(vlist).position,
            height: getComputedStyle(vlist).height,
            lineHeight: getComputedStyle(vlist).lineHeight,
            fontSize: getComputedStyle(vlist).fontSize,
            boxSizing: getComputedStyle(vlist).boxSizing
          },
          rows: rows.map(r => {
            const cs = getComputedStyle(r);
            const rect = r.getBoundingClientRect();
            const pstrut = r.querySelector('.pstrut');
            const pstrutCS = pstrut ? getComputedStyle(pstrut) : null;
            const pstrutRect = pstrut ? pstrut.getBoundingClientRect() : null;
            return {
              tag: r.tagName,
              className: r.className,
              styleAttr: r.getAttribute('style'),
              rect: { top: rect.top, bottom: rect.bottom, height: rect.height, left: rect.left, width: rect.width },
              computed: {
                display: cs.display,
                position: cs.position,
                top: cs.top,
                bottom: cs.bottom,
                height: cs.height,
                lineHeight: cs.lineHeight,
                fontSize: cs.fontSize,
                verticalAlign: cs.verticalAlign,
                overflow: cs.overflow,
                boxSizing: cs.boxSizing
              },
              pstrut: pstrut ? {
                styleAttr: pstrut.getAttribute('style'),
                rect: { top: pstrutRect.top, bottom: pstrutRect.bottom, height: pstrutRect.height },
                display: pstrutCS.display,
                height: pstrutCS.height,
                overflow: pstrutCS.overflow
              } : null
            };
          })
        };
      })()
    `,
    returnByValue: true
  });

  console.log('FRAC INSPECTION:');
  console.log(JSON.stringify(result.result.value, null, 2));

  ws.close();
  chrome.kill();
}

inspectFracDetails().catch(console.error);
