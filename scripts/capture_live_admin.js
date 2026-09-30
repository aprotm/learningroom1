const { spawn } = require('child_process');
const fs = require('fs');

async function run() {
  const token = fs.readFileSync('E:/testcapture/admin_token.txt', 'utf8').trim();
  console.log('Using token:', token.slice(0, 20) + '...');

  // Start Chrome with remote debugging
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9222',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1400,1200',
    'about:blank'
  ]);

  // Wait 2s for Chrome to start
  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9222/json');
    const tabs = await listRes.json();
    const targetTab = tabs.find(t => t.type === 'page') || tabs[0];
    const wsUrl = targetTab.webSocketDebuggerUrl;
    console.log('Target tab:', targetTab.title, targetTab.url);
    console.log('Connecting to WS:', wsUrl);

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

    // Set cookie
    await send('Network.setCookie', {
      name: 'hsa_auth_session',
      value: token,
      domain: 'localhost',
      path: '/',
      httpOnly: false,
      secure: false
    });
    console.log('Cookie set.');

    // Navigate to /admin/questions
    console.log('Navigating to http://localhost:3000/admin/questions...');
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });

    // Wait 5 seconds for page load and React render
    await new Promise(r => setTimeout(r, 5000));

    // Capture screenshot
    console.log('Capturing screenshot...');
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('E:/testcapture/admin_questions_live.png', Buffer.from(shot.data, 'base64'));
    console.log('Screenshot saved to E:/testcapture/admin_questions_live.png');

    ws.close();
  } catch (e) {
    console.error('Error during capture:', e);
  } finally {
    chrome.kill();
  }
}

run();
