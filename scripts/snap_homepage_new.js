const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function run() {
  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const chrome = spawn(chromePath, [
    '--headless',
    '--remote-debugging-port=9223',
    '--no-sandbox',
    '--disable-gpu',
    '--window-size=1440,1080',
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const listRes = await fetch('http://127.0.0.1:9223/json');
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
    await send('Page.navigate', { url: 'http://localhost:3001' });
    await new Promise(r => setTimeout(r, 4000));

    const outDir = 'C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb';

    // 1. Top half: Hero + Featured Course Spotlight
    const shot1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_homepage_hero_courses.png'), Buffer.from(shot1.data, 'base64'));
    console.log('Saved live_homepage_hero_courses.png');

    // 2. Scroll to 3 Steps + Exam section
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 750)' });
    await new Promise(r => setTimeout(r, 1000));

    const shot2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_homepage_courses_and_steps.png'), Buffer.from(shot2.data, 'base64'));
    console.log('Saved live_homepage_courses_and_steps.png');

    // 3. Scroll to Exam section + Quick practice
    await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 1500)' });
    await new Promise(r => setTimeout(r, 1000));

    const shot3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'live_homepage_exam_section.png'), Buffer.from(shot3.data, 'base64'));
    console.log('Saved live_homepage_exam_section.png');

    ws.close();
  } catch (err) {
    console.error('Error snapping:', err);
  } finally {
    chrome.kill();
  }
}

run();
