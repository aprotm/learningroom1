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
    '--remote-debugging-port=9234',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-matched',
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9234/json');
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(m, p = {}) {
      return new Promise(res => {
        const mid = id++;
        const h = (e) => {
          const r = JSON.parse(e.data);
          if (r.id === mid) {
            ws.removeEventListener('message', h);
            res(r.result);
          }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: mid, method: m, params: p }));
      });
    }

    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 1000));
    await send('Runtime.evaluate', { expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";` });
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 6000));

    // Search bq-dinh-luong-01-dl-q14
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const i = document.querySelector('input[placeholder*="Tìm kiếm"]');
          if (i) {
            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            setter.call(i, "bq-dinh-luong-01-dl-q14");
            i.dispatchEvent(new Event("input", { bubbles: true }));
            i.closest("form").dispatchEvent(new Event("submit", { bubbles: true }));
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 4000));

    const analysis = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const allKatex = Array.from(document.querySelectorAll('.katex'));
          const target = allKatex.find(k => k.querySelector('.mfrac'));
          if (!target) return { error: 'NOT_FOUND' };

          const mfrac = target.querySelector('.mfrac');
          const fracLine = target.querySelector('.frac-line');
          const vlist = target.querySelector('.vlist');
          const pstruts = Array.from(target.querySelectorAll('.pstrut'));
          const numerator = mfrac.querySelectorAll('.vlist > span')[2];
          const denominator = mfrac.querySelectorAll('.vlist > span')[0];
          const fracLineSpan = mfrac.querySelectorAll('.vlist > span')[1];

          function getBox(el) {
            if (!el) return null;
            const r = el.getBoundingClientRect();
            const cs = window.getComputedStyle(el);
            return {
              rect: { top: r.top, bottom: r.bottom, height: r.height, left: r.left, right: r.right, width: r.width },
              computed: {
                display: cs.display,
                position: cs.position,
                top: cs.top,
                bottom: cs.bottom,
                height: cs.height,
                lineHeight: cs.lineHeight,
                fontSize: cs.fontSize,
                verticalAlign: cs.verticalAlign,
                overflow: cs.overflow,
                fontFamily: cs.fontFamily,
                boxSizing: cs.boxSizing
              }
            };
          }

          return {
            targetBox: getBox(target),
            mfracBox: getBox(mfrac),
            fracLineBox: getBox(fracLine),
            fracLineSpanBox: getBox(fracLineSpan),
            numeratorBox: getBox(numerator),
            numeratorChildBox: getBox(numerator ? numerator.children[1] : null),
            denominatorBox: getBox(denominator),
            denominatorChildBox: getBox(denominator ? denominator.children[1] : null),
            pstrutBoxes: pstruts.map(p => ({
              heightStyle: p.style.height,
              box: getBox(p)
            })),
            fontFacesLoaded: Array.from(document.fonts).map(f => ({ family: f.family, status: f.status }))
          };
        })()
      `,
      returnByValue: true
    });

    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/detailed_box_analysis.json', JSON.stringify(analysis.result.value, null, 2));
    console.log('Saved detailed_box_analysis.json');
    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    chrome.kill();
  }
}

run();
