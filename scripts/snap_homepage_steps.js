const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function run() {
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1440,1200',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json');
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension')) || tabs[0];
    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(m, p = {}) {
      return new Promise(res => {
        const i = id++;
        const h = (e) => {
          const d = JSON.parse(e.data);
          if (d.id === i) { ws.removeEventListener('message', h); res(d.result); }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: i, method: m, params: p }));
      });
    }

    await send('Page.enable');
    await send('Runtime.enable');

    console.log('Navigating to homepage #how-it-works...');
    await send('Page.navigate', { url: 'http://localhost:3000/#how-it-works' });
    await new Promise(r => setTimeout(r, 3000));

    // Scroll to #how-it-works into view
    await send('Runtime.evaluate', {
      expression: `(() => {
        const el = document.getElementById('how-it-works');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
      })()`
    });
    await new Promise(r => setTimeout(r, 1000));

    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const outDir = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb';
    fs.writeFileSync(path.join(outDir, 'live_highlighted_steps_box.png'), Buffer.from(shot.data, 'base64'));
    console.log('Saved live_highlighted_steps_box.png');

    ws.close();
  } catch(e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
