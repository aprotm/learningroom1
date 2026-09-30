const { spawn } = require('child_process');

async function inspectMatched() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9255',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-inspect-matched',
    '--window-size=1280,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 1500));
  const listRes = await fetch('http://127.0.0.1:9255/json');
  const tabs = await listRes.json();
  const targetTab = tabs.find(t => t.type === 'page') || tabs[0];

  const ws = new WebSocket(targetTab.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);

  let id = 1;
  function send(method, params = {}) {
    return new Promise(res => {
      const msgId = id++;
      const handler = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === msgId) {
          ws.removeEventListener('message', handler);
          res(d.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  await send('CSS.enable');

  await send('Page.navigate', { url: 'http://localhost:3000/exam/hsa-full-01' });
  await new Promise(r => setTimeout(r, 3000));

  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button'));
        const btn = btns.find(b => b.innerText.includes('Bắt đầu làm bài thi') || b.innerText.includes('Vào phòng'));
        if (btn) btn.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 2000));

  await send('Runtime.evaluate', {
    expression: `
      (function() {
        const btns = Array.from(document.querySelectorAll('button, a, label'));
        const b = btns.find(x => x.innerText.trim() === '3');
        if (b) b.click();
      })()
    `
  });
  await new Promise(r => setTimeout(r, 1500));

  // Find node ID of .size3
  const doc = await send('DOM.getDocument');
  const sizeNode = await send('DOM.querySelector', {
    nodeId: doc.root.nodeId,
    selector: '.katex .sizing.reset-size6.size3'
  });

  console.log('sizeNode:', sizeNode);

  if (sizeNode && sizeNode.nodeId) {
    const matched = await send('CSS.getMatchedStylesForNode', { nodeId: sizeNode.nodeId });
    console.log('MATCHED RULES FOR .sizing.reset-size6.size3:');
    matched.matchedCSSRules.forEach(rule => {
      console.log('Selector:', rule.rule.selectorList.text);
      console.log('Origin:', rule.rule.origin);
      console.log('CSS:', rule.rule.style.cssText);
    });
  }

  // Also check .size1 (nested superscript 2)
  const size1Node = await send('DOM.querySelector', {
    nodeId: doc.root.nodeId,
    selector: '.katex .sizing.reset-size3.size1'
  });
  console.log('size1Node:', size1Node);
  if (size1Node && size1Node.nodeId) {
    const matched1 = await send('CSS.getMatchedStylesForNode', { nodeId: size1Node.nodeId });
    console.log('MATCHED RULES FOR .sizing.reset-size3.size1:');
    matched1.matchedCSSRules.forEach(rule => {
      console.log('Selector:', rule.rule.selectorList.text);
      console.log('CSS:', rule.rule.style.cssText);
    });
  }

  ws.close();
  chrome.kill();
}

inspectMatched().catch(console.error);
