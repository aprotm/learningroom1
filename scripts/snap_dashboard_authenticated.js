const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { SignJWT } = require('jose');

const JWT_SECRET = new TextEncoder().encode('ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67');

async function run() {
  const token = await new SignJWT({
    userId: 'usr-admin-master',
    username: 'admin',
    fullName: 'Quản Trị Viên Hệ Thống',
    role: 'admin'
  }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('24h').sign(JWT_SECRET);

  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless',
    '--remote-debugging-port=9223',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1440,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9223/json');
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

    await send('Network.setCookie', {
      name: 'hsa_auth_session',
      value: token,
      url: 'http://localhost:3000',
      httpOnly: true
    });

    const outDir = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb';

    // 1. Dashboard Default (English track)
    console.log('Navigating to dashboard...');
    await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });
    await new Promise(r => setTimeout(r, 3500));

    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_dashboard_adaptive_track.png'), Buffer.from(shot1.data, 'base64'));
    console.log('Saved live_dashboard_adaptive_track.png (English Track)');

    // 2. Switch to KHTN Track via localStorage and click
    console.log('Selecting KHTN track...');
    const clickRes2 = await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const khtnBtn = btns.find(b => b.textContent && b.textContent.includes('Khoa Học Tự Nhiên'));
        if (khtnBtn) { 
          khtnBtn.click(); 
          return 'khtn clicked'; 
        }
        return 'khtn not found, btns count: ' + btns.length;
      })()`
    });
    console.log('Click KHTN result:', clickRes2.result.value);
    await new Promise(r => setTimeout(r, 2000));

    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_dashboard_khtn_track.png'), Buffer.from(shot2.data, 'base64'));
    console.log('Saved live_dashboard_khtn_track.png (KHTN Track)');

    // 3. Switch to KHXH Track
    console.log('Selecting KHXH track...');
    const clickRes3 = await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const khxhBtn = btns.find(b => b.textContent && b.textContent.includes('Khoa Học Xã Hội'));
        if (khxhBtn) { 
          khxhBtn.click(); 
          return 'khxh clicked'; 
        }
        return 'khxh not found';
      })()`
    });
    console.log('Click KHXH result:', clickRes3.result.value);
    await new Promise(r => setTimeout(r, 2000));

    const shot3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_dashboard_khxh_track.png'), Buffer.from(shot3.data, 'base64'));
    console.log('Saved live_dashboard_khxh_track.png (KHXH Track)');

    ws.close();
  } catch(e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
