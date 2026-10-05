const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { SignJWT } = require('jose');

const ARTIFACT_DIR = "C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb";
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

async function getAdminToken() {
  const secret = new TextEncoder().encode("hsa_super_secret_enterprise_anti_hack_key_2026_x99");
  return await new SignJWT({
    userId: "admin-1",
    id: "admin-1",
    username: "admin",
    email: "admin@hsa.edu.vn",
    fullName: "Quản Trị Viên",
    role: "admin"
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secret);
}

async function run() {
  console.log("Launching Chrome...");
  const chrome = spawn(CHROME_PATH, [
    '--headless',
    '--remote-debugging-port=9295',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-exact-demo',
    '--window-size=1440,960',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));
  const listRes = await fetch('http://127.0.0.1:9295/json');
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
  await send('Network.enable');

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
    // -------------------------------------------------------------
    // PART 1: EXAM ROOM (STUDENT VIEW)
    // -------------------------------------------------------------
    console.log("1. Entering Exam Room (dinh-luong-01)...");
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
    await new Promise(r => setTimeout(r, 2000));

    console.log("Clicking start button...");
    await clickElementCenter('Bắt đầu làm bài thi');
    await new Promise(r => setTimeout(r, 1500));

    // SCENE 1: Question 1 (MCQ) with Option A selected ($x = -1$)
    console.log("Selecting Option A on Question 1...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const optionRows = Array.from(document.querySelectorAll('div[role="button"]'));
          if (optionRows.length > 0) {
            optionRows[0].click();
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1000));

    await takeScreenshot(path.join(__dirname, '../public/demo_question_selected.png'));

    // SCENE 2: Question 1 with In-Exam Report Modal Open & Student Input
    console.log("Opening Report Modal...");
    await clickElementCenter('Báo lỗi');
    await new Promise(r => setTimeout(r, 1000));

    console.log("Filling report feedback...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const radios = document.querySelectorAll('input[type="radio"]');
          if (radios[1]) {
            radios[1].checked = true;
            radios[1].dispatchEvent(new Event('change', { bubbles: true }));
          }
          const ta = document.querySelector('textarea');
          if (ta) {
            ta.value = "Em thấy công thức câu này cần xem lại dấu ở bảng xét dấu đạo hàm f'(x). Nhờ ban khảo thí và ban chuyên môn kiểm tra lại giúp em với ạ!";
            ta.dispatchEvent(new Event('input', { bubbles: true }));
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 800));

    await takeScreenshot(path.join(__dirname, '../public/demo_question_report_modal.png'));

    // Close modal
    console.log("Closing modal...");
    await clickElementCenter('Hủy');
    await new Promise(r => setTimeout(r, 800));

    // SCENE 3: Question 4 (Fill-in-the-blank) with typed answer
    console.log("Navigating to Question 4 (Fill-in)...");
    await clickElementCenter('4');
    await new Promise(r => setTimeout(r, 1200));

    console.log("Typing fill-in value '96'...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const inp = document.querySelector('input[type="text"], input[type="number"], input[placeholder*="đáp án"], input[placeholder*="nhập"]');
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
    // PART 2: ADMIN QUESTION BANK & REPORTS DESK
    // -------------------------------------------------------------
    console.log("2. Navigating to Admin Login...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/login' });
    await new Promise(r => setTimeout(r, 1500));

    console.log("Logging in as Admin...");
    await clickElementCenter('Tự điền');
    await new Promise(r => setTimeout(r, 500));
    await clickElementCenter('Đăng nhập Quản trị');
    await new Promise(r => setTimeout(r, 2500));

    console.log("Navigating to Admin Question Bank (/admin/questions)...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 3000));

    // Wait for question items
    for (let i = 0; i < 10; i++) {
      const qCount = await send('Runtime.evaluate', {
        expression: `document.querySelectorAll('.rounded-2xl.border').length`,
        returnByValue: true
      });
      if (qCount.result.value > 1) break;
      await new Promise(r => setTimeout(r, 500));
    }

    // Scroll to center questions
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 220, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));

    await takeScreenshot(path.join(__dirname, '../public/demo_admin_question_psychometrics.png'));

    // SCENE 5: Admin Support Desk (/admin/reports)
    console.log("Navigating to Admin Reports Desk (/admin/reports)...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/reports' });
    await new Promise(r => setTimeout(r, 3000));

    // Wait for table
    for (let i = 0; i < 10; i++) {
      const repRows = await send('Runtime.evaluate', {
        expression: `document.querySelectorAll('tbody tr').length`,
        returnByValue: true
      });
      if (repRows.result.value > 0) break;
      await new Promise(r => setTimeout(r, 500));
    }

    await takeScreenshot(path.join(__dirname, '../public/demo_admin_reports_desk.png'));

    console.log("All 5 demo screenshots captured successfully!");
  } catch (err) {
    console.error("Error during execution:", err);
  } finally {
    chrome.kill();
    process.exit(0);
  }
}

run();
