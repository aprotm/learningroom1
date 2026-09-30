const { spawn } = require('child_process');
const fs = require('fs');
const { SignJWT } = require('jose');

async function run() {
  const secret = new TextEncoder().encode("ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67");
  const token = await new SignJWT({ id: 'usr-admin-master', role: 'admin', username: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .sign(secret);

  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless',
    '--remote-debugging-port=9230',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-html-dump',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9230/json');
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(m, p = {}) {
      return new Promise(res => {
        const mid = id++;
        const h = (e) => {
          const r = JSON.parse(e.data);
          if (r.id === mid) {
            ws.removeEventListener('message', h);
            res(r.result);
          }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: mid, method: m, params: p }));
      });
    }

    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 1000));
    await send('Runtime.evaluate', { expression: `document.cookie = "hsa_auth_session=${token}; path=/";` });
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 5000));

    await send('Runtime.evaluate', {
      expression: `
        const i = document.querySelector('input[placeholder*="Tìm kiếm"]');
        if (i) {
          Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(i, "bq-dinh-luong-01-dl-q14");
          i.dispatchEvent(new Event("input", { bubbles: true }));
          i.closest("form").dispatchEvent(new Event("submit", { bubbles: true }));
        }
      `
    });
    await new Promise(r => setTimeout(r, 3000));

    const html = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const mf = document.querySelector('.katex .mfrac');
          if (!mf) return 'NO_MFRAC_FOUND';
          let cur = mf;
          while (cur && !cur.classList.contains('katex')) {
            cur = cur.parentElement;
          }
          return cur ? cur.outerHTML : mf.outerHTML;
        })()
      `,
      returnByValue: true
    });

    console.log('KATEX FORMULA HTML:\n', html.result.value);
    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
