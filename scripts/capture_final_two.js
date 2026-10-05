const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = "C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function run() {
  const chrome = spawn(CHROME_PATH, [
    '--headless',
    '--remote-debugging-port=9305',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-final-two',
    '--window-size=1440,960',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));
  const listRes = await fetch('http://127.0.0.1:9305/json');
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
    // -------------------------------------------------------------
    // SCENE 1: Question 4 (Fill-in-the-blank) in Exam Room
    // -------------------------------------------------------------
    console.log("1. Entering Exam Room (dinh-luong-01)...");
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
    await new Promise(r => setTimeout(r, 2000));

    // Click start button
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Bắt đầu làm bài'));
          if (btn) btn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1500));

    // Jump to Question 4
    console.log("Jumping to Question 4...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          // Find button 4 in palette
          const q4 = btns.find(b => b.innerText.trim() === '4' && b.closest('.grid'));
          if (q4) q4.click();
          else {
            const any4 = btns.find(b => b.innerText.trim() === '4');
            if (any4) any4.click();
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1000));

    // Type "96" in fill-in input
    console.log("Typing '96' in fill-in input field...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const inp = document.querySelector('input[type="text"], input[type="number"], input[placeholder*="đáp án"], input[placeholder*="nhập"], input');
          if (inp) {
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

    // -------------------------------------------------------------
    // SCENE 2: Admin Question Bank (/admin/questions) with Psychometrics
    // -------------------------------------------------------------
    console.log("2. Navigating to Admin Login...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/login' });
    await new Promise(r => setTimeout(r, 1500));

    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const fillBtn = Array.from(document.querySelectorAll('button, span, div')).find(b => b.innerText.includes('Tự điền'));
          if (fillBtn) fillBtn.click();
          const loginBtn = document.querySelector('button[type="submit"]') || Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Đăng nhập'));
          if (loginBtn) loginBtn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 2500));

    console.log("Navigating to Admin Question Bank (/admin/questions)...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 4500));

    // Scroll down to center the question items with psychometrics strip
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 160, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));

    await takeScreenshot(path.join(__dirname, '../public/demo_admin_question_psychometrics.png'));

    console.log("Both remaining scenes captured successfully!");
  } catch (err) {
    console.error("Error:", err);
  } finally {
    chrome.kill();
    process.exit(0);
  }
}

run();
