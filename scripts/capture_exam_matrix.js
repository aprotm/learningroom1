const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function captureViewport(width, height, isMobile, filename) {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const brainDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb';
  const port = 9585 + Math.floor(Math.random() * 10);
  const userDataDir = path.resolve('E:/testcapture', `.chrome-profile-${width}-${port}`);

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
      if (data.id && pending.has(data.id)) {
        const { resolve, reject } = pending.get(data.id);
        pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message || JSON.stringify(data.error)));
        else resolve(data.result);
      }
    };

    await new Promise(r => (ws.onopen = r));

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 2,
      mobile: isMobile,
    });

    await send('Page.navigate', { url: 'http://localhost:3000' });
    await sleep(4000);

    // Scroll directly to exam matrix
    await send('Runtime.evaluate', {
      expression: `
        const heading = document.getElementById('exam-matrix-heading');
        if (heading) {
          heading.scrollIntoView({ behavior: 'instant', block: 'start' });
          window.scrollBy(0, -60);
        }
      `
    });
    await sleep(1500);

    const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const buffer = Buffer.from(shot.data, 'base64');
    const outPath = path.join(brainDir, filename);
    fs.writeFileSync(outPath, buffer);
    console.log(`Saved screenshot: ${outPath} (${buffer.length} bytes)`);

    ws.close();
  } finally {
    try {
      chrome.kill('SIGKILL');
    } catch {}
  }
}

async function run() {
  console.log('Capturing Desktop 1440...');
  await captureViewport(1440, 960, false, 'exam-matrix-desktop-1440.png');
  console.log('Capturing Mobile 390...');
  await captureViewport(390, 844, true, 'exam-matrix-mobile-390.png');
  console.log('All captures complete.');
}

run().catch(console.error);
