const { SignJWT } = require('jose');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'hsa_super_secret_enterprise_anti_hack_key_2026_x99');

(async () => {
  const token = await new SignJWT({
    userId: 'user_admin',
    username: 'admin',
    fullName: 'Quản Trị Viên HSA',
    role: 'admin'
  }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('24h').sign(JWT_SECRET);

  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless',
    '--remote-debugging-port=9224',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1440,1080',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));
  const listRes = await fetch('http://127.0.0.1:9224/json');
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

  await send('Network.enable');
  await send('Page.enable');
  await send('Runtime.enable');

  const setRes = await send('Network.setCookie', {
    name: 'hsa_auth_session',
    value: token,
    url: 'http://localhost:3000',
    httpOnly: true
  });
  console.log('setCookie success:', setRes.success);

  console.log('Navigating to dashboard...');
  await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });
  await new Promise(r => setTimeout(r, 3500));

  const evalRes = await send('Runtime.evaluate', { expression: 'window.location.href' });
  console.log('Current URL after navigation:', evalRes.result.value);

  const outDir = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb';
  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, 'live_dashboard_adaptive_track.png'), Buffer.from(shot1.data, 'base64'));
  console.log('Saved live_dashboard_adaptive_track.png');

  // Now click KHTN track button
  console.log('Clicking KHTN track button...');
  await send('Runtime.evaluate', {
    expression: `(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      const khtn = btns.find(b => b.textContent && b.textContent.includes('KHTN'));
      if (khtn) { khtn.click(); return 'clicked KHTN'; }
      return 'KHTN not found';
    })()`
  });
  await new Promise(r => setTimeout(r, 1500));

  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, 'live_dashboard_khtn_track.png'), Buffer.from(shot2.data, 'base64'));
  console.log('Saved live_dashboard_khtn_track.png');

  ws.close();
  chrome.kill();
})();
