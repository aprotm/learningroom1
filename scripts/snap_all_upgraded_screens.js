const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9229',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1080',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9229/json');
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

    await send('Page.enable');
    await send('Network.enable');
    const outDir = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb';

    // Sign JWT token for user session
    const { SignJWT } = require('jose');
    const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'hsa_super_secret_enterprise_anti_hack_key_2026_x99');
    const token = await new SignJWT({
      userId: 'user_admin',
      username: 'admin',
      fullName: 'Nguyễn Văn A (Học Sinh HSA)',
      role: 'student'
    }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('24h').sign(JWT_SECRET);

    await send('Network.setCookie', {
      name: 'hsa_auth_session',
      value: token,
      domain: 'localhost',
      path: '/',
      httpOnly: true
    });

    // 1. Capture Dashboard with Adaptive Track Selector (Default: English)
    await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });
    await new Promise(r => setTimeout(r, 3000));
    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_dashboard_adaptive_track.png'), Buffer.from(shot1.data, 'base64'));
    console.log('Saved live_dashboard_adaptive_track.png');

    // 1b. Switch to KHTN Track via evaluating click in browser
    await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const khtnBtn = btns.find(b => b.textContent.includes('KHTN'));
        if (khtnBtn) khtnBtn.click();
      })()`
    });
    await new Promise(r => setTimeout(r, 1500));
    const shot1b = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_dashboard_khtn_track.png'), Buffer.from(shot1b.data, 'base64'));
    console.log('Saved live_dashboard_khtn_track.png');

    // 2. Capture Mistake Notebook with Mastery Strip
    await send('Page.navigate', { url: 'http://localhost:3000/mistakes' });
    await new Promise(r => setTimeout(r, 2500));
    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_mistakes_recovery_strip.png'), Buffer.from(shot2.data, 'base64'));
    console.log('Saved live_mistakes_recovery_strip.png');

    // 3. Capture Homepage with live pulse
    await send('Page.navigate', { url: 'http://localhost:3000/' });
    await new Promise(r => setTimeout(r, 2500));
    const shot3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_homepage_pulse.png'), Buffer.from(shot3.data, 'base64'));
    console.log('Saved live_homepage_pulse.png');

    ws.close();
  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    chrome.kill();
  }
}

run();
