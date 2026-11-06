const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function runAudit() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const brainDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb';
  const port = 9890;
  const userDataDir = path.resolve(require('os').tmpdir(), `chrome-audit-${Date.now()}`);

  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1440,900',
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

    async function captureView(url, filename, width, height, scrollSelector = null, scrollCenter = false) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 2,
        mobile: width < 768,
      });

      await send('Page.navigate', { url });
      await sleep(3500);

      if (scrollSelector) {
        await send('Runtime.evaluate', {
          expression: `
            const el = document.querySelector('${scrollSelector}');
            if (el) {
              el.scrollIntoView({ behavior: 'instant', block: '${scrollCenter ? 'center' : 'start'}' });
            }
          `
        });
        await sleep(1500);
      }

      const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
      const buffer = Buffer.from(shot.data, 'base64');
      const outPath = path.join(brainDir, filename);
      fs.writeFileSync(outPath, buffer);
      console.log(`[PASS] Captured: ${filename} (${width}x${height}, ${buffer.length} bytes)`);
    }

    console.log('--- Starting Rigorous UI/UX Visual Inspection ---');

    // 1. Homepage Hero (Desktop 1440)
    await captureView('http://localhost:3000', 'audit-hero-desktop-1440.png', 1440, 900);

    // 2. Homepage Hero (Mobile 390)
    await captureView('http://localhost:3000', 'audit-hero-mobile-390.png', 390, 844);

    // 3. Target Score & 432 Majors Benchmark Table with University Logos (Desktop 1440)
    await captureView('http://localhost:3000', 'audit-benchmarks-desktop-1440.png', 1440, 950, '#benchmark-major-table', true);

    // 4. Target Score & 432 Majors Benchmark Table with University Logos (Mobile 390)
    await captureView('http://localhost:3000', 'audit-benchmarks-mobile-390.png', 390, 844, '#benchmark-major-table', true);

    // 5. Daily CBT Question Terminal (Desktop 1440)
    await captureView('http://localhost:3000', 'audit-daily-cbt-desktop-1440.png', 1440, 900, '#sample-question', false);

    // 6. Student Dashboard (Desktop 1440)
    await captureView('http://localhost:3000/dashboard', 'audit-dashboard-desktop-1440.png', 1440, 900);

    // 7. Student Dashboard (Mobile 390)
    await captureView('http://localhost:3000/dashboard', 'audit-dashboard-mobile-390.png', 390, 844);

    ws.close();
    console.log('--- Completed All Visual Captures ---');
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

runAudit().catch(console.error);
