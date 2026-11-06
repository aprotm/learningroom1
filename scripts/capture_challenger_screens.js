/**
 * Empirical Challenger Visual Integrity Capture Suite
 * Captures high-res 1440px Desktop & 390px Mobile screenshots of:
 * - Homepage /
 * - Dashboard /dashboard (both with genuine data & cold-start 0 attempts)
 * - Demo route /demo-v2
 * - TargetScoreCalculator zoomed view
 * Saves into: C:\Users\Admin\.gemini\antigravity\brain\84997d56-52b0-4832-8658-4b2aa5d7b6fb
 */

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const josePath = path.resolve('E:/hsa-practice-platform/node_modules/jose');
const { SignJWT } = require(josePath);

const JWT_SECRET = new TextEncoder().encode('ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67');
const OUTPUT_DIR = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:3000';
const CDP_PORT = 9227;

async function createAuthToken(userPayload) {
  return await new SignJWT(userPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

async function main() {
  console.log('[Challenger Capture] Starting Chrome CDP on port ' + CDP_PORT + '...');
  
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const tokenWithAttempts = await createAuthToken({
    userId: 'usr-student-001',
    username: 'vietanh_hsa',
    fullName: 'Nguyễn Việt Anh',
    role: 'student'
  });

  const tokenEmptyState = await createAuthToken({
    userId: 'usr-student-fresh-empty',
    username: 'fresh_student',
    fullName: 'Thí Sinh Mới',
    role: 'student'
  });

  const chrome = spawn(CHROME_PATH, [
    '--headless',
    `--remote-debugging-port=${CDP_PORT}`,
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1440,900',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json`);
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.type === 'page') || tabs[0];
    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let msgId = 1;
    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        const handler = (event) => {
          const res = JSON.parse(event.data);
          if (res.id === id) {
            ws.removeEventListener('message', handler);
            if (res.error) reject(new Error(JSON.stringify(res.error)));
            else resolve(res.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send('Network.enable');
    await send('Page.enable');
    await send('Runtime.enable');

    async function captureScreen(url, filename, viewport, cookieValue, scrollSelector = null) {
      console.log(`[Capture] ${url} -> ${filename} [${viewport.name} ${viewport.width}x${viewport.height}]`);
      
      await send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: viewport.deviceScaleFactor || 1,
        mobile: !!viewport.mobile
      });

      if (cookieValue) {
        await send('Network.setCookie', {
          name: 'hsa_auth_session',
          value: cookieValue,
          url: BASE_URL,
          httpOnly: true
        });
      } else {
        await send('Network.deleteCookies', { name: 'hsa_auth_session', url: BASE_URL });
      }

      await send('Page.navigate', { url });
      await new Promise(r => setTimeout(r, viewport.delay || 3000));

      if (scrollSelector) {
        await send('Runtime.evaluate', {
          expression: `const el = document.querySelector('${scrollSelector}'); if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });`
        });
        await new Promise(r => setTimeout(r, 1000));
      }

      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const targetPath = path.join(OUTPUT_DIR, filename);
      fs.writeFileSync(targetPath, Buffer.from(screenshot.data, 'base64'));
      console.log(`[Saved] ${targetPath} (${fs.statSync(targetPath).size} bytes)`);
    }

    const DESKTOP = { name: 'Desktop', width: 1440, height: 900, deviceScaleFactor: 1, mobile: false, delay: 3000 };
    const MOBILE = { name: 'Mobile', width: 390, height: 844, deviceScaleFactor: 2, mobile: true, delay: 2500 };

    // 1. Homepage Desktop & Mobile (Above the fold: Hero with Banner)
    await captureScreen(`${BASE_URL}/`, 'homepage-desktop-1440.png', DESKTOP);
    await captureScreen(`${BASE_URL}/`, 'homepage-mobile-390.png', MOBILE);

    // 2. Homepage TargetScoreCalculator scrolled view (Desktop & Mobile)
    await captureScreen(`${BASE_URL}/`, 'homepage-desktop-target-calculator.png', DESKTOP, null, '#tinh-diem-muc-tieu');
    await captureScreen(`${BASE_URL}/`, 'homepage-mobile-target-calculator.png', MOBILE, null, '#tinh-diem-muc-tieu');

    // 3. Homepage Daily Quiz scrolled view (Desktop & Mobile)
    await captureScreen(`${BASE_URL}/`, 'homepage-desktop-daily-quiz.png', DESKTOP, null, '#khao-thi-hang-ngay');
    await captureScreen(`${BASE_URL}/`, 'homepage-mobile-daily-quiz.png', MOBILE, null, '#khao-thi-hang-ngay');

    // 4. Dashboard Desktop & Mobile (Populated with Attempts)
    await captureScreen(`${BASE_URL}/dashboard`, 'dashboard-desktop-1440.png', DESKTOP, tokenWithAttempts);
    await captureScreen(`${BASE_URL}/dashboard`, 'dashboard-mobile-390.png', MOBILE, tokenWithAttempts);

    // 5. Dashboard Desktop & Mobile (Honest Empty State - 0 attempts)
    await captureScreen(`${BASE_URL}/dashboard`, 'dashboard-empty-desktop-1440.png', DESKTOP, tokenEmptyState);
    await captureScreen(`${BASE_URL}/dashboard`, 'dashboard-empty-mobile-390.png', MOBILE, tokenEmptyState);

    // 6. Demo-v2 Desktop & Mobile
    await captureScreen(`${BASE_URL}/demo-v2`, 'demo-v2-desktop-1440.png', DESKTOP);
    await captureScreen(`${BASE_URL}/demo-v2`, 'demo-v2-mobile-390.png', MOBILE);

    ws.close();
    console.log('[Challenger Capture] SUCCESS: All 12 test screenshots captured and saved.');
  } catch (err) {
    console.error('[Challenger Capture] FAILED:', err);
    process.exit(1);
  } finally {
    chrome.kill();
  }
}

main();
