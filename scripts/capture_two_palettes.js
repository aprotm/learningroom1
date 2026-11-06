const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function captureThemes() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const brainDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb';
  const port = 9893;
  const userDataDir = path.resolve(require('os').tmpdir(), `chrome-palettes-${Date.now()}`);

  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1440,920',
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
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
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

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message || JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };

    await new Promise((r) => (ws.onopen = r));

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 920,
      deviceScaleFactor: 2,
      mobile: false,
    });

    console.log('Loading /demo-palette in browser...');
    await send('Page.navigate', { url: 'http://localhost:3000/demo-palette' });
    await sleep(4000);

    // 1. Capture Light Academic (Default)
    console.log('Capturing Theme 1: Light Academic (Swiss EdTech)...');
    const shotLight = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const bufLight = Buffer.from(shotLight.data, 'base64');
    const pathLight = path.join(brainDir, 'theme-1-light-academic-1440.png');
    fs.writeFileSync(pathLight, bufLight);
    console.log(`[PASS] Saved Theme 1: ${pathLight} (${bufLight.length} bytes)`);

    // 2. Click Dark Oxford Switcher Button
    console.log('Switching to Theme 2: Dark Oxford Midnight...');
    await send('Runtime.evaluate', {
      expression: `
        const buttons = Array.from(document.querySelectorAll('button'));
        const darkBtn = buttons.find(b => b.textContent.includes('Dark Oxford'));
        if (darkBtn) darkBtn.click();
      `
    });
    await sleep(1500);

    // Capture Dark Oxford
    const shotDark = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const bufDark = Buffer.from(shotDark.data, 'base64');
    const pathDark = path.join(brainDir, 'theme-2-dark-oxford-1440.png');
    fs.writeFileSync(pathDark, bufDark);
    console.log(`[PASS] Saved Theme 2: ${pathDark} (${bufDark.length} bytes)`);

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

captureThemes().catch(console.error);
