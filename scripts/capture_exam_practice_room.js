const { spawn } = require('child_process');
const fs = require('fs');

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9225',
    '--no-sandbox',
    '--disable-gpu',
    '--user-data-dir=C:\\temp\\chrome-test-profile',
    '--window-size=1280,1000',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9225/json');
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
    await send('Runtime.enable');

    console.log('Navigating to http://localhost:3000/exam/dinh-luong-01...');
    await send('Page.navigate', { url: 'http://localhost:3000/exam/dinh-luong-01' });
    // Wait for full hydration
    await new Promise(r => setTimeout(r, 6000));

    // Click "Bắt đầu làm bài thi" button to enter test taking mode
    const clickRes = await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const startBtn = btns.find(b => b.textContent.includes('Bắt đầu làm bài thi'));
          if (startBtn) {
            startBtn.click();
            return 'CLICKED_START';
          }
          return 'START_NOT_FOUND';
        })()
      `,
      returnByValue: true
    });
    console.log('Start button click result:', clickRes);
    await new Promise(r => setTimeout(r, 3000));

    // Capture Question 1
    const shotQ1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_dl_q1.png', Buffer.from(shotQ1.data, 'base64'));
    console.log('Captured exam_room_dl_q1.png');

    // Click to go to Question 2 (dl-q2: integral 2x+1)
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const btnQ2 = btns.find(b => b.textContent.trim() === '2');
          if (btnQ2) btnQ2.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1500));
    const shotQ2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_dl_q2_integral.png', Buffer.from(shotQ2.data, 'base64'));
    console.log('Captured exam_room_dl_q2_integral.png');

    // Click to go to Question 5 (dl-q5: log 1/2)
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const btnQ5 = btns.find(b => b.textContent.trim() === '5');
          if (btnQ5) btnQ5.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1500));
    const shotQ5 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_dl_q5_log.png', Buffer.from(shotQ5.data, 'base64'));
    console.log('Captured exam_room_dl_q5_log.png');

    // Click to go to Question 10 (dl-q10: 3^{2x-1} < 27)
    await send('Runtime.evaluate', {
      expression: `
        (function() {
          const btns = Array.from(document.querySelectorAll('button'));
          const btnQ10 = btns.find(b => b.textContent.trim() === '10');
          if (btnQ10) btnQ10.click();
        })()
      `
    });
    await new Promise(r => setTimeout(r, 1500));
    const shotQ10 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:/Users/Admin/.gemini/antigravity/brain/84997d56-52b0-4832-8658-4b2aa5d7b6fb/exam_room_dl_q10_exponent.png', Buffer.from(shotQ10.data, 'base64'));
    console.log('Captured exam_room_dl_q10_exponent.png');

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

run();
