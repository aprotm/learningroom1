const { spawn } = require('child_process');

async function inspect() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9251',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-cdp',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9251/json');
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

  // Dismiss dialogs
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  await send('CSS.enable');

  console.log('Navigating to http://localhost:3000/exam/dinh-luong-01 ...');
  await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
  await new Promise(r => setTimeout(r, 3000));

  // Click start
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

  // Go to Q12 (Fraction sqrt)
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

  // Inspect Q12 fraction DOM & computed styles
  const q12Info = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('.katex');
        if (!k) return 'No katex found';
        
        // Find fraction elements
        const frac = k.querySelector('.mord.frac, .mfrac, .vlist-t');
        const vlists = Array.from(k.querySelectorAll('.vlist, .vlist-t, .vlist-r, .frac-line, .reset-size6, .sizing'));
        
        const details = vlists.map(el => {
          const cs = window.getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return {
            tag: el.tagName,
            className: el.className,
            rect: { top: r.top, bottom: r.bottom, height: r.height, width: r.width },
            display: cs.display,
            position: cs.position,
            verticalAlign: cs.verticalAlign,
            lineHeight: cs.lineHeight,
            fontSize: cs.fontSize,
            boxSizing: cs.boxSizing,
            margin: cs.margin,
            padding: cs.padding,
            top: cs.top,
            bottom: cs.bottom
          };
        });
        
        // Check fonts loaded
        const fonts = Array.from(document.fonts).map(f => ({
          family: f.family,
          status: f.status,
          weight: f.weight,
          style: f.style
        }));
        
        // Check matched styles for .frac-line
        const fracLine = k.querySelector('.frac-line');
        const fracLineCS = fracLine ? window.getComputedStyle(fracLine) : null;
        
        return {
          vlistDetails: details,
          fracLine: fracLine ? {
            rect: fracLine.getBoundingClientRect(),
            borderBottomWidth: fracLineCS.borderBottomWidth,
            borderBottomColor: fracLineCS.borderBottomColor,
            borderBottomStyle: fracLineCS.borderBottomStyle,
            display: fracLineCS.display,
            height: fracLineCS.height,
            minHeight: fracLineCS.minHeight
          } : null,
          fonts: fonts
        };
      })()
    `,
    returnByValue: true
  });

  console.log('Q12 Fraction & Font Inspection:');
  console.log(JSON.stringify(q12Info.result.value, null, 2));

  // Now go to Q1 (Sign table)
  console.log('Clicking Q1...');
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button, a, label'));
        const b = btns.find(x => x.innerText.trim() === '1');
        if (b) b.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 1500));

  const q1Info = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('.katex');
        if (!k) return 'No katex in Q1';
        
        // Check table elements
        const hlines = Array.from(document.querySelectorAll('.katex-hline, .hline, hr'));
        const vlines = Array.from(document.querySelectorAll('.vertical-separator'));
        const table = document.querySelector('table, .array, [class*="array"], [class*="table"]');
        
        const hlineDetails = hlines.map(h => {
          const cs = window.getComputedStyle(h);
          const r = h.getBoundingClientRect();
          return {
            className: h.className,
            rect: { top: r.top, left: r.left, width: r.width, height: r.height },
            display: cs.display,
            borderBottom: cs.borderBottom,
            borderColor: cs.borderColor,
            borderWidth: cs.borderWidth,
            height: cs.height,
            visibility: cs.visibility,
            opacity: cs.opacity
          };
        });

        const vlineDetails = vlines.map(v => {
          const cs = window.getComputedStyle(v);
          const r = v.getBoundingClientRect();
          return {
            className: v.className,
            rect: { top: r.top, left: r.left, width: r.width, height: r.height },
            borderRight: cs.borderRight,
            borderRightColor: cs.borderRightColor
          };
        });

        // Also get raw HTML of .katex in Q1
        return {
          hlines: hlineDetails,
          vlines: vlineDetails,
          allClassesInKatex: Array.from(new Set(Array.from(k.querySelectorAll('*')).map(el => el.className))).filter(Boolean)
        };
      })()
    `,
    returnByValue: true
  });

  console.log('Q1 Table Inspection:');
  console.log(JSON.stringify(q1Info.result.value, null, 2));

  // Now go to Q14 (log subscript and x^2)
  console.log('Clicking Q14...');
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button, a, label'));
        const b = btns.find(x => x.innerText.trim() === '14');
        if (b) b.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 1500));

  const q14Info = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const k = document.querySelector('.katex');
        if (!k) return 'No katex in Q14';
        
        const msupsub = k.querySelectorAll('.msupsub');
        return Array.from(msupsub).map(ms => {
          const cs = window.getComputedStyle(ms);
          const r = ms.getBoundingClientRect();
          const children = Array.from(ms.children).map(c => {
            const cr = c.getBoundingClientRect();
            const ccs = window.getComputedStyle(c);
            return {
              className: c.className,
              rect: { top: cr.top, left: cr.left, width: cr.width, height: cr.height },
              display: ccs.display,
              position: ccs.position,
              verticalAlign: ccs.verticalAlign,
              fontSize: ccs.fontSize,
              lineHeight: ccs.lineHeight
            };
          });
          return {
            rect: { top: r.top, left: r.left, width: r.width, height: r.height },
            display: cs.display,
            position: cs.position,
            verticalAlign: cs.verticalAlign,
            children
          };
        });
      })()
    `,
    returnByValue: true
  });

  console.log('Q14 Superscript & Subscript Inspection:');
  console.log(JSON.stringify(q14Info.result.value, null, 2));

  ws.close();
  chrome.kill();
}

inspect().catch(console.error);
