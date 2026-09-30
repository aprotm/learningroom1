const { spawn } = require('child_process');
const fs = require('fs');
const { SignJWT } = require('jose');
const sharp = require('sharp');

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

  const port = 9244;
  const userDataDir = 'C:\\temp\\chrome-exam-verify-' + Date.now();
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    `--remote-debugging-port=${port}`,
    '--no-sandbox',
    '--disable-gpu',
    `--user-data-dir=${userDataDir}`,
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch(`http://127.0.0.1:${port}/json`);
    const tabs = await listRes.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(m, p = {}) {
      return new Promise((res, rej) => {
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
    await send('Runtime.enable');

    console.log('1. Setting auth cookie on root...');
    await send('Page.navigate', { url: 'http://localhost:3000' });
    await new Promise(r => setTimeout(r, 1000));
    await send('Runtime.evaluate', {
      expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
    });

    console.log('2. Navigating to exam room /exam/dinh-luong-01...');
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

    // Wait for start button to appear
    console.log('Waiting for exam intro screen...');
    for (let i = 0; i < 20; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            return btns.some(b => b.textContent.includes('Bắt đầu làm bài thi') || b.textContent.includes('Vào phòng'));
          })()
        `,
        returnByValue: true
      });
      if (check.result && check.result.value) {
        console.log('Intro screen ready after ' + i + 's');
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }

    // Click Start button
    const clickStart = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const startBtn = btns.find(b => b.textContent.includes('Bắt đầu làm bài thi') || b.textContent.includes('Vào phòng'));
          if (startBtn) {
            startBtn.click();
            return 'CLICKED_START';
          }
          return 'START_NOT_FOUND';
        })()
      `,
      returnByValue: true
    });
    console.log('Start click:', clickStart.result.value);
    await new Promise(r => setTimeout(r, 3000));

    // Helper to capture a specific question by number
    async function captureExamQuestion(qNum, outName) {
      console.log(`Navigating to Question ${qNum}...`);
      await send('Runtime.evaluate', {
        expression: `
          (function() {
            // Find palette button for question qNum
            const btns = Array.from(document.querySelectorAll('button'));
            const paletteBtn = btns.find(b => b.textContent.trim() === '${qNum}');
            if (paletteBtn) paletteBtn.click();
          })()
        `
      });
      await new Promise(r => setTimeout(r, 2000));

      // Wait for .katex to be present in question container
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const fullPath = 'C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/' + outName;
      fs.writeFileSync(fullPath, Buffer.from(shot.data, 'base64'));
      console.log('Captured full screenshot:', outName);
      return fullPath;
    }

    // Capture Question 14 (dl-q14)
    const shotQ14Path = await captureExamQuestion(14, 'exam_room_q14_full.png');
    // Crop Question 14 in QuestionRenderer
    await sharp(shotQ14Path)
      .extract({ left: 300, top: 120, width: 720, height: 500 })
      .toFile('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_q14_crop.png');
    console.log('Cropped exam_room_q14_crop.png');

    // Capture Question 12 (dl-q12)
    const shotQ12Path = await captureExamQuestion(12, 'exam_room_q12_full.png');
    // Crop Question 12 in QuestionRenderer
    await sharp(shotQ12Path)
      .extract({ left: 300, top: 120, width: 720, height: 450 })
      .toFile('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_q12_crop.png');
    console.log('Cropped exam_room_q12_crop.png');

    // 3. Now verify Question "6 nam 4 nu" in exam /exam/hsa-full-en-3231
    console.log('3. Navigating to exam with 6 nam 4 nu (/exam/hsa-full-en-3231)...');
    await send('Page.navigate', { url: 'http://localhost:3000/exam/hsa-full-en-3231' });
    for (let i = 0; i < 20; i++) {
      const check = await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            return btns.some(b => b.textContent.includes('Bắt đầu làm bài thi') || b.textContent.includes('Vào phòng'));
          })()
        `,
        returnByValue: true
      });
      if (check.result && check.result.value) {
        console.log('Intro screen ready for hsa-full-en-3231 after ' + i + 's');
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }

    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const startBtn = btns.find(b => b.textContent.includes('Bắt đầu làm bài thi') || b.textContent.includes('Vào phòng'));
          if (startBtn) startBtn.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 3000));

    // Find which question number is "6 nam và 4 nữ"
    const qNumInfo = await send('Runtime.evaluate', {
      expression: `
        (function() {
          // Check all question buttons or scan text
          // Click all buttons to find which one has "6 nam"
          const btns = Array.from(document.querySelectorAll('button')).filter(b => /^[0-9]+$/.test(b.textContent.trim()));
          return btns.map(b => b.textContent.trim());
        })()
      `,
      returnByValue: true
    });
    console.log('Found palette buttons:', qNumInfo.result.value.length);

    // Let's find question index in hsa-full-en-3231.json
    const exam3231 = JSON.parse(fs.readFileSync('src/data/exams/hsa-full-en-3231.json', 'utf8'));
    let q3231Idx = -1;
    let currentIdx = 1;
    for (const sec of exam3231.sections) {
      for (const q of (sec.questions || [])) {
        if (q.text && q.text.includes('6 nam')) {
          q3231Idx = currentIdx;
          break;
        }
        currentIdx++;
      }
      if (q3231Idx !== -1) break;
    }
    console.log('Question 6 nam 4 nu is question number:', q3231Idx);

    if (q3231Idx !== -1) {
      const shot6namPath = await captureExamQuestion(q3231Idx, 'exam_room_6nam_full.png');
      await sharp(shot6namPath)
        .extract({ left: 300, top: 120, width: 720, height: 500 })
        .toFile('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_6nam_crop.png');
      console.log('Cropped exam_room_6nam_crop.png');
    }

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
