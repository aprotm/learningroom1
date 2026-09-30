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
    '--remote-debugging-port=9231',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-dump-optb',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9231/json');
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
    await new Promise(r => setTimeout(r, 4000));

    // Search bq-dinh-luong-01-dl-q14
    await send('Runtime.evaluate', {
      expression: `
        const i = document.querySelector('input[placeholder*="Tìm kiếm"]');
        if (i) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(i, "bq-dinh-luong-01-dl-q14");
          i.dispatchEvent(new Event("input", { bubbles: true }));
          i.closest("form").dispatchEvent(new Event("submit", { bubbles: true }));
        }
      `
    });
    await new Promise(r => setTimeout(r, 4000));

    // Get all options in the card
    const data = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const options = Array.from(document.querySelectorAll('.prose-sm'));
          return options.map((opt, idx) => ({
            index: idx,
            text: opt.innerText,
            innerHTML: opt.innerHTML
          }));
        })()
      `,
      returnByValue: true
    });

    console.log('OPTIONS FOUND:', data.result.value.length);
    for (const opt of data.result.value) {
      console.log('=== OPTION ' + opt.index + ' ===');
      console.log('TEXT:', opt.text);
      console.log('HTML:\n', opt.innerHTML.slice(0, 500));
    }

    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
