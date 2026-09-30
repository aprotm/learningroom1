const { spawn } = require('child_process');
const fs = require('fs');

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1400,1200',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json');
    const tabs = await listRes.json();
    const targetTab = tabs.find(t => t.type === 'page') || tabs[0];
    const wsUrl = targetTab.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const msgId = id++;
        const handler = (event) => {
          const res = JSON.parse(event.data);
          if (res.id === msgId) {
            ws.removeEventListener('message', handler);
            resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    await send('Network.enable');
    await send('Page.enable');
    await send('Runtime.enable');

    console.log('Navigating to http://localhost:3000/admin/login...');
    await send('Page.navigate', { url: 'http://localhost:3000/admin/login' });
    await new Promise(r => setTimeout(r, 3000));

    console.log('Clicking login button...');
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btn = document.querySelector('button[type="submit"]');
          if (btn) btn.click();
        })()
      `
    });

    console.log('Waiting for authentication and redirect to admin dashboard...');
    await new Promise(r => setTimeout(r, 4000));

    console.log('Navigating to http://localhost:3000/admin/questions...');
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 5000));

    console.log('Capturing screenshot...');
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    const buffer = Buffer.from(shot.data, 'base64');
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/admin_questions_live.png', buffer);
    console.log('Screenshot successfully saved to artifacts directory.');

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
