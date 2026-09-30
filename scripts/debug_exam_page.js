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

  const port = 9245;
  const userDataDir = 'C:\\temp\\chrome-exam-debug-' + Date.now();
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
    await new Promise(r => setTimeout(r, 4000));

    // Capture screenshot of whatever is showing
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/debug_exam_initial.png', Buffer.from(shot.data, 'base64'));

    const pageInfo = await send('Runtime.evaluate', {
      expression: `
        (function() {
          return {
            url: window.location.href,
            title: document.title,
            bodyText: document.body.innerText.slice(0, 1000),
            buttons: Array.from(document.querySelectorAll('button')).map(b => ({
              text: b.textContent.trim(),
              className: b.className,
              visible: b.offsetParent !== null
            }))
          };
        })()
      `,
      returnByValue: true
    });

    console.log('Page info:\n', JSON.stringify(pageInfo.result.value, null, 2));

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
