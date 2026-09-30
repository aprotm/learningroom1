const { spawn } = require('child_process');
const fs = require('fs');
const { SignJWT } = require('jose');

async function run() {
  const JWT_SECRET = new TextEncoder().encode("ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67");
  const adminToken = await new SignJWT({
    id: "usr_admin_001",
    username: "admin",
    email: "admin@hsa.edu.vn",
    fullName: "HSA Administrator",
    role: "admin",
    tier: "premium"
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(JWT_SECRET);

  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9228',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-auth',
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9228/json');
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

    console.log('Navigating to http://localhost:3000...');
    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 2000));

    // Set cookie directly via document.cookie
    await send('Runtime.evaluate', {
      expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
    });
    console.log('Set document.cookie successfully.');

    console.log('Navigating to http://localhost:3000/admin/questions...');
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 6000));

    // Function to search and screenshot a question
    async function inspectQuestion(qId, outName) {
      console.log('Searching for ' + qId + '...');
      await send('Runtime.evaluate', {
        expression: `
          (function() {
            const input = document.querySelector('input[placeholder*="Tìm kiếm"]');
            if (input) {
              const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
              nativeInputValueSetter.call(input, '${qId}');
              input.dispatchEvent(new Event('input', { bubbles: true }));
              const form = input.closest('form');
              if (form) {
                form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
              }
            }
          })()
        `
      });
      // Wait for questions to load and .katex to appear
      for (let attempt = 0; attempt < 20; attempt++) {
        const check = await send('Runtime.evaluate', {
          expression: `Boolean(document.querySelector('.katex')) && !document.body.innerText.includes('Đang tải dữ liệu')`
        });
        if (check && check.result && check.result.value) {
          console.log('Question loaded after ' + attempt + 's');
          break;
        }
        await new Promise(r => setTimeout(r, 1000));
      }
      await new Promise(r => setTimeout(r, 2000));

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/' + outName, Buffer.from(shot.data, 'base64'));
      console.log('Captured ' + outName);
    }

    await inspectQuestion('bq-dinh-luong-01-dl-q14', 'admin_q14_log.png');
    await inspectQuestion('bq-dinh-luong-01-dl-q12', 'admin_q12_fraction.png');
    await inspectQuestion('bq-dinh-luong-01-dl-q1', 'admin_q1_sign_table.png');

    // Inspect computed styles of .katex and .mfrac
    const styles = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const katexElem = document.querySelector('.katex');
          const mfrac = document.querySelector('.katex .mfrac');
          const fracLine = document.querySelector('.katex .frac-line');
          const vlist = document.querySelector('.katex .vlist');
          const vlistSpans = vlist ? Array.from(vlist.querySelectorAll(':scope > span')) : [];
          
          return {
            url: window.location.href,
            title: document.title,
            hasKatex: Boolean(katexElem),
            katexLineHeight: katexElem ? window.getComputedStyle(katexElem).lineHeight : null,
            katexFontSize: katexElem ? window.getComputedStyle(katexElem).fontSize : null,
            mfracLineHeight: mfrac ? window.getComputedStyle(mfrac).lineHeight : null,
            mfracDisplay: mfrac ? window.getComputedStyle(mfrac).display : null,
            fracLineHeight: fracLine ? window.getComputedStyle(fracLine).height : null,
            fracLineBorderBottomWidth: fracLine ? window.getComputedStyle(fracLine).borderBottomWidth : null,
            vlistLineHeight: vlist ? window.getComputedStyle(vlist).lineHeight : null,
            vlistDisplay: vlist ? window.getComputedStyle(vlist).display : null,
            vlistSpans: vlistSpans.map(s => ({
              className: s.className,
              top: window.getComputedStyle(s).top,
              height: window.getComputedStyle(s).height,
              display: window.getComputedStyle(s).display,
              lineHeight: window.getComputedStyle(s).lineHeight
            }))
          };
        })()
      `,
      returnByValue: true
    });
    console.log('Computed styles:\n', JSON.stringify(styles, null, 2));

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
