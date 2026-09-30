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

  const port = 9247;
  const userDataDir = 'C:\\temp\\chrome-btn-debug-' + Date.now();
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    `--remote-debugging-port=${port}`,
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch(`http://127.0.0.1:${port}/json`);
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(m, p = {}) {
      return new Promise((res, rej) => {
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
    await send('Runtime.enable');

    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 1000));
    await send('Runtime.evaluate', {
      expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
    });

    console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
    await new Promise(r => setTimeout(r, 3000));

    // Wait until loading overlay is gone and intro screen buttons appear
    for (let i = 0; i < 20; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            return {
              count: btns.length,
              texts: btns.map(b => b.textContent.trim().slice(0, 40)),
              hasStart: btns.some(b => b.textContent.includes('Bắt đầu') || b.textContent.includes('Vào phòng'))
            };
          })()
        `,
        returnByValue: true
      });
      console.log(`Attempt ${i}:`, check.result.value);
      if (check.result.value.hasStart) break;
      await new Promise(r => setTimeout(r, 1000));
    }

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_intro_screen.png', Buffer.from(shot.data, 'base64'));
    console.log('Saved exam_intro_screen.png');

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
