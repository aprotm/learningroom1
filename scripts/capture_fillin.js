const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = "C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function run() {
  const chrome = spawn(CHROME_PATH, [
    '--headless',
    '--remote-debugging-port=9315',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-fillin-capture',
    '--window-size=1440,960',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));
  const listRes = await fetch('http://127.0.0.1:9315/json');
  const tabs = await listRes.json();
  const targetTab = tabs.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension://')) || tabs[0];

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

  // Handle dialogs
  ws.addEventListener('message', (e) => {
    const d = JSON.parse(e.data);
    if (d.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: false });
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');

  async function clickElementCenter(selectorOrText) {
    const coords = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button, a, label, div[role="button"]'));
          const el = btns.find(b => {
            const txt = (b.innerText || '').trim();
            return txt === '${selectorOrText}' || txt.includes('${selectorOrText}');
          });
          if (!el) return null;
          el.scrollIntoView({ block: 'center' });
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) };
        })()
      `,
      returnByValue: true
    });
    if (!coords.result.value) {
      throw new Error('Element not found for: ' + selectorOrText);
    }
    const { x, y } = coords.result.value;
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await new Promise(r => setTimeout(r, 1200));
  }

  async function takeScreenshot(filePath) {
    const res = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const buffer = Buffer.from(res.data, 'base64');
    fs.writeFileSync(filePath, buffer);
    console.log(`Saved screenshot to: ${filePath}`);
    
    // Also save copy to artifact dir
    const artifactPath = path.join(ARTIFACT_DIR, path.basename(filePath));
    fs.writeFileSync(artifactPath, buffer);
    console.log(`Saved artifact copy to: ${artifactPath}`);
  }

  try {
    console.log("Navigating to Exam Room (dinh-luong-01)...");
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
    await new Promise(r => setTimeout(r, 2500));

    console.log("Clicking 'Bắt đầu làm bài thi'...");
    await clickElementCenter('Bắt đầu làm bài thi');
    await new Promise(r => setTimeout(r, 1500));

    console.log("Jumping to Question 4...");
    await clickElementCenter('4');
    await new Promise(r => setTimeout(r, 1500));

    console.log("Typing '96' in fill-in input...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const inps = document.querySelectorAll('input');
          for (const inp of inps) {
            inp.focus();
            inp.value = "96";
            inp.dispatchEvent(new Event('input', { bubbles: true }));
            inp.dispatchEvent(new Event('change', { bubbles: true }));
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 800));

    await takeScreenshot(path.join(__dirname, '../public/demo_question_fillin_input.png'));
    console.log("Fill-in demo captured successfully!");
  } catch (err) {
    console.error("Error:", err);
  } finally {
    chrome.kill();
    process.exit(0);
  }
}

run();
