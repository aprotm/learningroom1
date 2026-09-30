const { spawn } = require('child_process');
const fs = require('fs');
const { SignJWT } = require('jose');

async function run() {
  const JWT_SECRET = new TextEncoder().encode("ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67");
  const adminToken = await new SignJWT({
    id: "usr_admin_001",
    username: "admin",
    email: "admin@hsa.edu.vn",
    fullName: "HSA Administrator",
    role: "admin",
    tier: "premium"
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);

  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9233',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-dump-detail',
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9233/json');
    const tabs = await listRes.json();
    const targetTab = tabs.find(t => t.type === 'page') || tabs[0];
    const ws = new WebSocket(targetTab.webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const msgId = id++;
        const handler = (event) => {
          const res = JSON.parse(event.data);
          if (res.id === msgId) {
            ws.removeEventListener('message', handler);
            resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 1000));
    await send('Runtime.evaluate', {
      expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
    });
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 6000));

    // Search bq-dinh-luong-01-dl-q14
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const input = document.querySelector('input[placeholder*="Tìm kiếm"]');
          if (input) {
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            nativeInputValueSetter.call(input, 'bq-dinh-luong-01-dl-q14');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            const form = input.closest('form');
            if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 4000));

    const dump = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const katexNodes = Array.from(document.querySelectorAll('.katex'));
          const target = katexNodes.find(k => k.textContent.includes('2x') || k.textContent.includes("y'"));
          if (!target) return { error: 'NOT_FOUND', count: katexNodes.length };

          const mfrac = target.querySelector('.mfrac');
          const vlist = target.querySelector('.vlist-t');

          return {
            katexText: target.textContent,
            katexOuterHTML: target.outerHTML,
            mfracOuterHTML: mfrac ? mfrac.outerHTML : null,
            vlistOuterHTML: vlist ? vlist.outerHTML : null
          };
        })()
      `,
      returnByValue: true
    });

    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/optb_raw_katex.json', JSON.stringify(dump.result.value, null, 2));
    console.log('Saved optb_raw_katex.json');

    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
