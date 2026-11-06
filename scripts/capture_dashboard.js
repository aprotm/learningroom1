const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { SignJWT } = require('jose');

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67"
);

async function signToken(payload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);
}

async function captureViewport(token, width, height, isMobile, filename) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const brainDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb';
  const port = 9820 + Math.floor(Math.random() * 80);
  const userDataDir = path.resolve(require('os').tmpdir(), `chrome-dash-${Date.now()}-${port}`);
  try {
    fs.mkdirSync(userDataDir, { recursive: true });
  } catch {}

  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${userDataDir}`,
    `--window-size=${width},${height}`,
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
  ], { stdio: 'ignore' });

  try {
    for (let i = 0; i < 30; i++) {
      await sleep(300);
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/version`);
        if (res.ok) break;
      } catch {}
    }

    const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find(t => t.type === 'page') || targets[0];
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    let msgId = 1;
    const pending = new Map();
    function send(method, params = {}) {
      const id = msgId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    ws.onmessage = event => {
      const data = JSON.parse(event.data);
      if (data.method === 'Runtime.exceptionThrown') {
        console.error('Browser Exception:', JSON.stringify(data.params.exceptionDetails));
      }
      if (data.method === 'Runtime.consoleAPICalled') {
        console.log('Browser Console:', data.params.type, data.params.args.map(a => a.value || a.description).join(' '));
      }
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message || JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };

    await new Promise(r => (ws.onopen = r));

    await send('Page.enable');
    await send('Network.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: isMobile,
    });

    // Set auth cookie via exact url
    await send('Network.setCookie', {
      name: 'hsa_auth_session',
      value: token,
      url: 'http://localhost:3000',
      path: '/',
      httpOnly: true,
      secure: false,
    });

    await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });

    // Wait until loading screen completes and [data-testid="student-dashboard"] is rendered
    console.log('Waiting for [data-testid="student-dashboard"] to mount...');
    let mounted = false;
    for (let attempt = 0; attempt < 40; attempt++) {
      await sleep(500);
      try {
        const evalRes = await send('Runtime.evaluate', {
          expression: 'Boolean(document.querySelector(\'[data-testid="student-dashboard"]\'))',
          returnByValue: true,
        });
        if (evalRes && evalRes.result && evalRes.result.value === true) {
          mounted = true;
          console.log(`Mounted successfully after ${(attempt + 1) * 0.5}s`);
          break;
        }
      } catch (err) {
        // keep polling
      }
    }
    if (!mounted) {
      console.warn('Timed out waiting for data-testid, proceeding with capture anyway.');
    }

    // Let recharts & entrance animations finish
    await sleep(2500);

    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
      captureBeyondViewport: true,
    });
    const buffer = Buffer.from(shot.data, 'base64');
    const outPath = path.join(brainDir, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved screenshot: ${outPath} (${buffer.length} bytes)`);

    ws.close();
  } finally {
    try {
      if (chrome.pid) {
        require('child_process').execSync(`taskkill /pid ${chrome.pid} /f /t`, { stdio: 'ignore' });
      }
    } catch {}
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

async function run() {
  const token = await signToken({
    userId: "usr-admin-seed",
    username: "admin",
    fullName: "Quản Trị Viên Hệ Thống",
    role: "admin",
    avatarUrl: "/avatars/male-1.jpg"
  });

  console.log('Capturing Student Dashboard Desktop 1440...');
  await captureViewport(token, 1440, 960, false, 'student-dashboard-desktop-1440.png');
  await sleep(1500);
  console.log('Capturing Student Dashboard Mobile 390...');
  await captureViewport(token, 390, 844, true, 'student-dashboard-mobile-390.png');
  console.log('All Dashboard captures complete.');
}

run().catch(console.error);
