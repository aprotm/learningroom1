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
    '--remote-debugging-port=9260',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--user-data-dir=C:\\temp\\chrome-demo-clean-3',
    '--window-size=1440,960',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));
  const listRes = await fetch('http://127.0.0.1:9260/json');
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
    // 1. Set Admin Cookie first so full app is accessible
    // -------------------------------------------------------------
    console.log("Setting Admin Session Cookie...");
    const adminToken = await getAdminToken();
    await send('Network.setCookie', {
      name: 'hsa_auth_session',
      value: adminToken,
      url: 'http://localhost:3000'
    });

    // -------------------------------------------------------------
    // SCENE 1: Exam Question 1 with Option A Selected (MCQ Input)
    // -------------------------------------------------------------
    console.log("1. Navigating to Exam Room (dinh-luong-01)...");
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
    await new Promise(r => setTimeout(r, 2000));

    // Click "Bắt đầu làm bài thi (Tính giờ)"
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const startBtn = btns.find(b => b.innerText.includes('Bắt đầu làm bài'));
          if (startBtn) startBtn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1000));

    // Click Option A (x = -1)
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const optEls = Array.from(document.querySelectorAll('button, div, label')).filter(el => {
            const txt = (el.innerText || '').trim();
            return txt.startsWith('A.') || txt.startsWith('A') || el.dataset.option === 'A';
          });
          const optA = optEls.find(el => el.tagName === 'BUTTON' || el.className.includes('border') || el.className.includes('cursor-pointer'));
          if (optA) optA.click();
          else if (optEls[0]) optEls[0].click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 800));

    await takeScreenshot(path.join(__dirname, '../public/demo_exam_mcq_selected.png'));

    // -------------------------------------------------------------
    // SCENE 2: Question with In-Exam Report Modal Open & Student Input
    // -------------------------------------------------------------
    console.log("2. Opening Question Report Modal and filling input...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const reportBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Báo lỗi'));
          if (reportBtn) reportBtn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 800));

    // Fill in report modal input
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const radio = document.querySelector('input[type="radio"][value="WRONG_ANSWER"]') || document.querySelectorAll('input[type="radio"]')[1];
          if (radio) {
            radio.checked = true;
            radio.dispatchEvent(new Event('change', { bubbles: true }));
          }

          const textarea = document.querySelector('textarea');
          if (textarea) {
            textarea.value = "Em thấy công thức câu này bị nhầm dấu ở mẫu số của đạo hàm, nhờ thầy cô ban chuyên môn kiểm tra lại giúp em với ạ!";
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
          }
        })()
      `
    });
    await new Promise(r => setTimeout(r, 800));

    await takeScreenshot(path.join(__dirname, '../public/demo_exam_report_modal_input.png'));

    // Close modal
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const cancelBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Hủy') || b.innerText.includes('Đóng'));
          if (cancelBtn) cancelBtn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 800));

    // -------------------------------------------------------------
    // SCENE 3: Fill-in-the-blank Question 4 with Input Data
    // -------------------------------------------------------------
    console.log("3. Navigating to Fill-in-the-blank Question 4...");
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const q4Btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === '4');
          if (q4Btn) q4Btn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1000));

    // Type "96" into fill-in field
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

    await takeScreenshot(path.join(__dirname, '../public/demo_exam_fillin_input.png'));

    // -------------------------------------------------------------
    // SCENE 4: Admin Question Bank with Psychometrics & Question Details
    // -------------------------------------------------------------
    console.log("4. Navigating to Admin Question Bank...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/questions' });
    await new Promise(r => setTimeout(r, 2500));

    // Scroll slightly to bring question cards with psychometrics strip into center
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 180, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));

    await takeScreenshot(path.join(__dirname, '../public/demo_admin_question_psychometrics.png'));

    // -------------------------------------------------------------
    // SCENE 5: Admin Support Desk (Reports Desk)
    // -------------------------------------------------------------
    console.log("5. Navigating to Admin Reports Desk...");
    await send('Page.navigate', { url: 'http://localhost:3000/admin/reports' });
    await new Promise(r => setTimeout(r, 2000));

    await takeScreenshot(path.join(__dirname, '../public/demo_admin_reports_desk.png'));

    console.log("All screenshots captured successfully!");
  } catch (err) {
    console.error("Error during capture:", err);
  } finally {
    chrome.kill();
    process.exit(0);
  }
}

run();
