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
    '--remote-debugging-port=9258',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-array-q1',
    '--window-size=1280,1000',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9258/json');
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
  await send('Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 1000));
  await send('Runtime.evaluate', {
    expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
  });

  await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
  await new Promise(r => setTimeout(r, 3000));

  // Search for q1
  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const input = document.querySelector('input[placeholder*="Tìm kiếm"]');
        if (input) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, 'bq-dinh-luong-01-dl-q1');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          const form = input.closest('form');
          if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
      })()
    `
  });

  // Wait for .katex to appear
  for (let attempt = 0; attempt < 25; attempt++) {
    const check = await send('Runtime.evaluate', {
      expression: `Boolean(document.querySelector('.katex')) && !document.body.innerText.includes('Đang tải dữ liệu')`
    });
    if (check && check.result && check.result.value) {
      console.log('Page loaded after ' + attempt + 's');
      break;
    }
    await new Promise(r => setTimeout(r, 1000));
  }
  await new Promise(r => setTimeout(r, 2000));

  const debug = await send('Runtime.evaluate', {
    expression: `
      (function() {
        const vline = document.querySelector('.vertical-separator');
        const hline = document.querySelector('.katex-hline');
        const mtable = document.querySelector('.mtable');

        if (!mtable) return { error: 'No mtable found' };

        const csV = vline ? window.getComputedStyle(vline) : null;
        const csH = hline ? window.getComputedStyle(hline) : null;
        const csM = window.getComputedStyle(mtable);

        return {
          mtable: {
            rect: mtable.getBoundingClientRect(),
            display: csM.display,
            height: csM.height
          },
          vline: vline ? {
            rect: vline.getBoundingClientRect(),
            styleHeight: vline.style.height,
            computedHeight: csV.height,
            display: csV.display,
            borderRight: \`\${csV.borderRightWidth} \${csV.borderRightStyle} \${csV.borderRightColor}\`,
            margin: csV.margin,
            verticalAlign: csV.verticalAlign,
            parentRect: vline.parentElement.getBoundingClientRect(),
            outerHTML: vline.outerHTML
          } : null,
          hline: hline ? {
            rect: hline.getBoundingClientRect(),
            computedWidth: csH.width,
            computedHeight: csH.height,
            borderBottom: \`\${csH.borderBottomWidth} \${csH.borderBottomStyle} \${csH.borderBottomColor}\`,
            display: csH.display,
            top: csH.top,
            position: csH.position,
            outerHTML: hline.outerHTML,
            parentHtml: hline.parentElement.outerHTML
          } : null
        };
      })()
    `,
    returnByValue: true
  });

  console.log('Q1 TABLE DEBUG:\n', JSON.stringify(debug.result.value, null, 2));

  ws.close();
  chrome.kill();
}

run().catch(console.error);
