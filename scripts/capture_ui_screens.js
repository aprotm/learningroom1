const { spawn } = require('child_process');
const fs = require('fs');
const { SignJWT } = require('jose');

async function capturePlatformScreens() {
  const JWT_SECRET = new TextEncoder().encode("ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67");
  const studentToken = await new SignJWT({
    id: "usr_student_001",
    username: "vietanh",
    email: "vietanh@student.edu.vn",
    fullName: "Việt Anh",
    role: "student",
    tier: "free"
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);

  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9248',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-ui-audit',
    '--window-size=1280,1100',
    'about:blank'
  ]);

  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9248/json');
      if (res.ok) break;
    } catch {}
    await new Promise(r => setTimeout(r, 300));
  }

  const listRes = await fetch('http://127.0.0.1:9248/json');
  const tabs = await listRes.json();
  const targetTab = tabs.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || tabs[0];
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

  // Set auth cookie
  await send('Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 2000));
  await send('Runtime.evaluate', {
    expression: `document.cookie = "hsa_auth_session=${studentToken}; path=/; max-age=86400";`
  });

  const outDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/';

  async function snap(url, name) {
    console.log('Navigating to ' + url + '...');
    await send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 3000));
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const filePath = outDir + name + '.png';
    fs.writeFileSync(filePath, Buffer.from(shot.data, 'base64'));
    console.log('Saved ' + filePath);
  }

  // 1. Home / Practice Hub
  await snap('http://localhost:3000', 'audit_home_page');

  // 2. Student Dashboard
  await snap('http://localhost:3000/dashboard', 'audit_dashboard_page');

  // 3. Mistakes Notebook
  await snap('http://localhost:3000/mistakes', 'audit_mistakes_page');

  // 4. Exams page
  await snap('http://localhost:3000/exams', 'audit_exams_page');

  ws.close();
  chrome.kill();
  console.log('ALL SCREENS CAPTURED.');
}

capturePlatformScreens().catch(console.error);
