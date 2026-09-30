const { spawn } = require('child_process');
const fs = require('fs');
const { SignJWT } = require('jose');
const sharp = require('sharp');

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
    '--remote-debugging-port=9235',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-tabular',
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9235/json');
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
    await send('Runtime.evaluate', { expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";` });
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 5000));

    // Search bq-ocr-quan-290662
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const input = document.querySelector('input[placeholder*="Tìm kiếm"]');
          if (input) {
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            nativeInputValueSetter.call(input, 'bq-ocr-quan-290662');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            const form = input.closest('form');
            if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
        })()
      `
    });

    for (let attempt = 0; attempt < 20; attempt++) {
      const check = await send('Runtime.evaluate', {
        expression: `Boolean(document.querySelector('.katex')) && !document.body.innerText.includes('Đang tải dữ liệu')`
      });
      if (check && check.result && check.result.value) {
        console.log('Loaded in ' + attempt + 's');
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }
    await new Promise(r => setTimeout(r, 2000));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const fullPath = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/admin_tabular_full.png';
    fs.writeFileSync(fullPath, Buffer.from(shot.data, 'base64'));

    await sharp(fullPath)
      .extract({ left: 340, top: 250, width: 750, height: 450 })
      .toFile('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/crop_tabular_fixed.png');

    console.log('Saved crop_tabular_fixed.png');
    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
