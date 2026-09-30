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

    await send('Runtime.evaluate', {
      expression: `document.cookie = "hsa_auth_session=${adminToken}; path=/; max-age=86400";`
    });
    console.log('Set document.cookie successfully.');

    console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });

    // Wait for the start button to appear and click it
    console.log('Waiting for start button on intro screen...');
    for (let attempt = 0; attempt < 25; attempt++) {
      const check = await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            const startBtn = btns.find(b => b.textContent.includes('Bắt đầu làm bài thi') || b.textContent.includes('Vào phòng'));
            if (startBtn) {
              startBtn.click();
              return 'CLICKED';
            }
            return 'WAITING (buttons=' + btns.length + ')';
          })()
        `,
        returnByValue: true
      });
      console.log(`Attempt ${attempt}: ${check.result.value}`);
      if (check.result.value === 'CLICKED') {
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }
    await new Promise(r => setTimeout(r, 3000));

    // Wait for taking mode (.katex or question palette)
    console.log('Waiting for exam room QuestionRenderer to hydrate...');
    for (let attempt = 0; attempt < 20; attempt++) {
      const check = await send('Runtime.evaluate', {
        expression: `Boolean(document.querySelector('.katex'))`,
        returnByValue: true
      });
      if (check.result.value) {
        console.log('KaTeX rendered in exam room after ' + attempt + 's');
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }

    // Function to capture current question in exam room
    async function captureExamRoomQuestion(targetQNum, outBaseName) {
      console.log(`Clicking palette button for Question ${targetQNum}...`);
      await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            const qBtn = btns.find(b => b.textContent.trim() === '${targetQNum}');
            if (qBtn) qBtn.click();
          })()
        `
      });
      await new Promise(r => setTimeout(r, 2000));

      const fullFile = `C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/${outBaseName}_full.png`;
      const cropFile = `C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/${outBaseName}_crop.png`;

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(fullFile, Buffer.from(shot.data, 'base64'));
      console.log(`Saved ${fullFile}`);

      await sharp(fullFile)
        .extract({ left: 320, top: 100, width: 680, height: 600 })
        .toFile(cropFile);
      console.log(`Saved ${cropFile}`);
    }

    // 1. Capture Question 14 (dl-q14: y' = 2x / (x^2+1)...)
    await captureExamRoomQuestion(14, 'exam_room_dl_q14');

    // 2. Capture Question 12 (dl-q12: y = \frac{\sqrt{x+4}-2}{x^2-x})
    await captureExamRoomQuestion(12, 'exam_room_dl_q12');

    // 3. Now navigate to /exam/hsa-full-en-3231 to capture Question "6 nam 4 nu"
    console.log('Navigating to http://localhost:3000/exam/hsa-full-en-3231...');
    await send('Page.navigate', { url: 'http://localhost:3000/exam/hsa-full-en-3231' });

    console.log('Waiting for start button on hsa-full-en-3231...');
    for (let attempt = 0; attempt < 25; attempt++) {
      const check = await send('Runtime.evaluate', {
        expression: `
          (function() {
            const btns = Array.from(document.querySelectorAll('button'));
            const startBtn = btns.find(b => b.textContent.includes('Bắt đầu làm bài thi') || b.textContent.includes('Vào phòng'));
            if (startBtn) {
              startBtn.click();
              return 'CLICKED';
            }
            return 'WAITING (buttons=' + btns.length + ')';
          })()
        `,
        returnByValue: true
      });
      console.log(`Attempt ${attempt}: ${check.result.value}`);
      if (check.result.value === 'CLICKED') {
        break;
      }
      await new Promise(r => setTimeout(r, 1000));
    }
    await new Promise(r => setTimeout(r, 3000));

    // Find which question number in hsa-full-en-3231 is the "6 nam 4 nu" question
    const exam3231 = JSON.parse(fs.readFileSync('src/data/exams/hsa-full-en-3231.json', 'utf8'));
    let q3231Num = 1;
    let foundNum = -1;
    for (const sec of exam3231.sections) {
      for (const q of (sec.questions || [])) {
        if (q.text && q.text.includes('6 nam')) {
          foundNum = q3231Num;
          break;
        }
        q3231Num++;
      }
      if (foundNum !== -1) break;
    }
    console.log('Question "6 nam 4 nu" is question number:', foundNum);

    if (foundNum !== -1) {
      await captureExamRoomQuestion(foundNum, 'exam_room_6nam4nu');
    }

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
