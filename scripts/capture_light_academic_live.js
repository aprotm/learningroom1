const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const brainDir = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb';
  const port = 9897;
  const userDataDir = path.resolve(require('os').tmpdir(), `chrome-light-academic-${Date.now()}`);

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

    // 1. Desktop 1440px Capture of Homepage
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 920,
      deviceScaleFactor: 2,
      mobile: false,
    });

    console.log('Navigating to http://localhost:3000/ ...');
    await send('Page.navigate', { url: 'http://localhost:3000/' });
    await sleep(4000); // Wait for fonts and math rendering

    const snap1 = await send('Page.captureScreenshot', { format: 'png' });
    const file1 = path.join(brainDir, 'homepage-light-academic-1440.png');
    fs.writeFileSync(file1, Buffer.from(snap1.data, 'base64'));
    console.log('Saved:', file1);

    // 2. Mobile 390px Capture
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 3,
      mobile: true,
    });
    await sleep(1500);

    const snap2 = await send('Page.captureScreenshot', { format: 'png' });
    const file2 = path.join(brainDir, 'homepage-light-academic-mobile-390.png');
    fs.writeFileSync(file2, Buffer.from(snap2.data, 'base64'));
    console.log('Saved:', file2);

    // 3. Zoom-in on the Geometry Question Card
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 920,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await sleep(500);

    // Find bounding rect of the card
    const evalRes = await send('Runtime.evaluate', {
      expression: `
        (() => {
          const card = document.querySelector('svg[aria-label*="Sơ đồ khối chóp"]')?.closest('.relative.bg-white') || document.querySelector('svg[aria-label*="Sơ đồ khối chóp"]');
          if (!card) return null;
          const rect = card.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        })()
      `,
      returnByValue: true,
    });

    if (evalRes.result && evalRes.result.value) {
      const rect = evalRes.result.value;
      const snapCard = await send('Page.captureScreenshot', {
        format: 'png',
        clip: {
          x: Math.max(0, rect.x - 20),
          y: Math.max(0, rect.y - 20),
          width: rect.width + 40,
          height: rect.height + 40,
          scale: 2,
        },
      });
      const fileCard = path.join(brainDir, 'geometry-card-crop-fixed.png');
      fs.writeFileSync(fileCard, Buffer.from(snapCard.data, 'base64'));
      console.log('Saved Card Crop:', fileCard);
    }

    ws.close();
  } finally {
    chrome.kill();
  }
}

capture().catch((e) => {
  console.error('Error during capture:', e);
  process.exit(1);
});
