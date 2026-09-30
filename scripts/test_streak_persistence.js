const http = require('http');
const fs = require('fs');

async function testStreakLive() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const CDP = (await import('child_process')).spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9249',
    '--user-data-dir=C:\\temp\\chrome-test-streak-script',
    '--window-size=1200,900'
  ]);
  
  await new Promise(r => setTimeout(r, 1500));
  
  const req = http.request({
    hostname: '127.0.0.1',
    port: 9249,
    path: '/json/new?http://localhost:3000',
    method: 'PUT'
  }, res => {
    let data = '';
    res.on('data', c => data += c);
    res.on('end', async () => {
      const page = JSON.parse(data);
      const ws = new WebSocket(page.webSocketDebuggerUrl);
      let id = 1;
      const send = (m, p={}) => new Promise(resolve => {
        const msgId = id++;
        const h = (event) => {
          const resp = JSON.parse(event.data);
          if (resp.id === msgId) {
            ws.removeEventListener('message', h);
            resolve(resp.result);
          }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: msgId, method: m, params: p }));
      });
      
      ws.addEventListener('open', async () => {
        await send('Page.enable');
        await send('Page.navigate', { url: 'http://localhost:3000' });
        await new Promise(r => setTimeout(r, 3000));
        
        // 1. Initial State
        const initRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Điểm Danh & Nhận Nhiệm Vụ'));
            return {
              hasCheckInButton: Boolean(btn),
              btnText: btn ? btn.textContent.trim() : null
            };
          })()`,
          returnByValue: true
        });
        console.log('INIT_RESULT:', JSON.stringify(initRes.result.value));

        // 2. Click Check-in
        await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Điểm Danh & Nhận Nhiệm Vụ'));
            if (btn) btn.click();
          })()`
        });
        await new Promise(r => setTimeout(r, 1500));

        // 3. Post-Click State (Disabled, No Undo)
        const postClickRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Đã Điểm Danh'));
            return {
              hasCheckedInButton: Boolean(btn),
              btnText: btn ? btn.textContent.trim() : null,
              isDisabled: btn ? btn.disabled : false,
              storedStreak: localStorage.getItem('hsa_student_streak_activity_v1')
            };
          })()`,
          returnByValue: true
        });
        console.log('POST_CLICK_RESULT:', JSON.stringify(postClickRes.result.value));

        // 4. Test No Undo: click again
        await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Đã Điểm Danh'));
            if (btn) btn.click();
          })()`
        });
        await new Promise(r => setTimeout(r, 600));

        const noUndoRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Đã Điểm Danh'));
            return {
              cannotBeUndone: Boolean(btn),
              stillDisabled: btn ? btn.disabled : false
            };
          })()`,
          returnByValue: true
        });
        console.log('NO_UNDO_RESULT:', JSON.stringify(noUndoRes.result.value));

        // 5. Test Persistence on Reload
        await send('Page.reload');
        await new Promise(r => setTimeout(r, 3000));

        const reloadRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Đã Điểm Danh'));
            return {
              persistedAfterReload: Boolean(btn),
              btnText: btn ? btn.textContent.trim() : null,
              stillDisabled: btn ? btn.disabled : false
            };
          })()`,
          returnByValue: true
        });
        console.log('RELOAD_PERSISTENCE_RESULT:', JSON.stringify(reloadRes.result.value));

        // 6. Capture card screenshot
        const boxRes = await send('Runtime.evaluate', {
          expression: `(() => {
            const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Đã Điểm Danh'));
            const card = btn ? btn.closest('.max-w-md') : document.querySelector('.max-w-md');
            if (!card) return null;
            const r = card.getBoundingClientRect();
            return { x: r.x, y: r.y, width: r.width, height: r.height };
          })()`,
          returnByValue: true
        });

        if (boxRes.result.value) {
          const b = boxRes.result.value;
          const shot = await send('Page.captureScreenshot', {
            format: 'png',
            clip: {
              x: Math.max(0, b.x - 15),
              y: Math.max(0, b.y - 15),
              width: b.width + 30,
              height: b.height + 30,
              scale: 2
            }
          });
          fs.writeFileSync('C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb\\live_streak_persisted_card.png', Buffer.from(shot.data, 'base64'));
          console.log('SCREENSHOT_CARD_SAVED_SUCCESS');
        }

        CDP.kill();
        process.exit(0);
      });
    });
  });
  req.end();
}

testStreakLive();
