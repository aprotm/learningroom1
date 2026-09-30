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
    '--remote-debugging-port=9229',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-rules',
    '--window-size=1280,1000',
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
    await send('DOM.enable');
    await send('CSS.enable');

    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 2000));
    await send('Runtime.evaluate', {
      expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
    });

    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 5000));

    // Search bq-dinh-luong-01-dl-q14
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const input = document.querySelector('input[placeholder*="Tìm kiếm"]');
          if (input) {
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
            nativeInputValueSetter.call(input, 'bq-dinh-luong-01-dl-q14');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            const form = input.closest('form');
            if (form) form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 3000));

    // Get the nodeId of an mfrac element
    const doc = await send('DOM.getDocument');
    const mfracNode = await send('DOM.querySelector', {
      nodeId: doc.root.nodeId,
      selector: '.katex .mfrac'
    });

    console.log('mfracNodeId:', mfracNode.nodeId);

    // Get matched CSS rules for this element!
    const matchedRules = await send('CSS.getMatchedStylesForNode', {
      nodeId: mfracNode.nodeId
    });

    console.log('MATCHED RULES FOR .mfrac:');
    if (matchedRules.matchedCSSRules) {
      for (const rule of matchedRules.matchedCSSRules) {
        console.log('--- Selector:', rule.rule.selectorList.text, 'from:', rule.rule.origin);
        for (const prop of rule.rule.style.cssProperties) {
          if (['display', 'line-height', 'vertical-align', 'position', 'height'].includes(prop.name)) {
            console.log('   ', prop.name, ':', prop.value, prop.important ? '!important' : '');
          }
        }
      }
    }

    // Now get the nodeId of a .vlist element
    const vlistNode = await send('DOM.querySelector', {
      nodeId: doc.root.nodeId,
      selector: '.katex .vlist'
    });
    console.log('vlistNodeId:', vlistNode.nodeId);
    const vlistMatchedRules = await send('CSS.getMatchedStylesForNode', {
      nodeId: vlistNode.nodeId
    });
    console.log('MATCHED RULES FOR .vlist:');
    if (vlistMatchedRules.matchedCSSRules) {
      for (const rule of vlistMatchedRules.matchedCSSRules) {
        console.log('--- Selector:', rule.rule.selectorList.text, 'from:', rule.rule.origin);
        for (const prop of rule.rule.style.cssProperties) {
          if (['display', 'line-height', 'vertical-align', 'position', 'height'].includes(prop.name)) {
            console.log('   ', prop.name, ':', prop.value, prop.important ? '!important' : '');
          }
        }
      }
    }

    // Now get .pstrut
    const pstrutNode = await send('DOM.querySelector', {
      nodeId: doc.root.nodeId,
      selector: '.katex .pstrut'
    });
    console.log('pstrutNodeId:', pstrutNode.nodeId);
    const pstrutMatchedRules = await send('CSS.getMatchedStylesForNode', {
      nodeId: pstrutNode.nodeId
    });
    console.log('MATCHED RULES FOR .pstrut:');
    if (pstrutMatchedRules.matchedCSSRules) {
      for (const rule of pstrutMatchedRules.matchedCSSRules) {
        console.log('--- Selector:', rule.rule.selectorList.text, 'from:', rule.rule.origin);
        for (const prop of rule.rule.style.cssProperties) {
          if (['display', 'line-height', 'vertical-align', 'position', 'height', 'width', 'overflow'].includes(prop.name)) {
            console.log('   ', prop.name, ':', prop.value, prop.important ? '!important' : '');
          }
        }
      }
    }

    // Check all stylesheets loaded in document
    const styleSheets = await send('Runtime.evaluate', {
      expression: `
        Array.from(document.styleSheets).map(s => {
          try {
            return { href: s.href, rulesCount: s.cssRules.length };
          } catch(e) {
            return { href: s.href, error: e.message };
          }
        })
      `,
      returnByValue: true
    });
    console.log('STYLESHEETS LOADED:', JSON.stringify(styleSheets.result.value, null, 2));

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
