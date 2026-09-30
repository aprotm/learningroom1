const { spawn } = require('child_process');
const fs = require('fs');
const sharp = require('sharp');

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9277',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-snap-5cases',
    '--window-size=1200,2200',
    'about:blank'
  ]);

  let connected = false;
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9277/json');
      if (res.ok) { connected = true; break; }
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }

  if (!connected) throw new Error('Could not connect to Chrome CDP on 9277');

  const listRes = await fetch('http://127.0.0.1:9277/json');
  const tabs = await listRes.json();
  const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise(res => {
      const mid = id++;
      const h = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === mid) {
          ws.removeEventListener('message', h);
          res(d.result);
        }
      };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');

  console.log('Navigating to http://localhost:3000/test_visual_5cases.html...');
  await send('Page.navigate', { url: 'http://localhost:3000/test_visual_5cases.html' });
  await new Promise(r => setTimeout(r, 2500));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  const fullPath = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/visual_5cases_full.png';
  fs.writeFileSync(fullPath, Buffer.from(shot.data, 'base64'));
  console.log('Saved full screenshot to:', fullPath);

  // Get bounding rects of the 5 cards
  const boxes = await send('Runtime.evaluate', {
    expression: `
      (function() {
        return ['case1', 'case2', 'case3', 'case4', 'case5'].map(id => {
          const el = document.getElementById(id);
          const r = el.getBoundingClientRect();
          return {
            id,
            left: Math.floor(r.left),
            top: Math.floor(r.top),
            width: Math.ceil(r.width),
            height: Math.ceil(r.height)
          };
        });
      })()
    `,
    returnByValue: true
  });

  const cards = boxes.result.value;
  for (const c of cards) {
    const pad = 12;
    const cropLeft = Math.max(0, c.left - pad);
    const cropTop = Math.max(0, c.top - pad);
    const cropWidth = Math.min(1200 - cropLeft, c.width + pad * 2);
    const cropHeight = Math.min(2200 - cropTop, c.height + pad * 2);

    const cardPath = `C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/visual_${c.id}.png`;
    await sharp(fullPath)
      .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
      .toFile(cardPath);
    console.log(`Saved ${c.id}: ${cardPath}`);
  }

  ws.close();
  chrome.kill();
  console.log('ALL SCREENSHOTS FINISHED.');
}

run().catch(console.error);
