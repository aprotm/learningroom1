const https = require('https');
const { KeyPoolManager } = require('./engine/key_pool_manager');

const pool = new KeyPoolManager();
console.log(`Kiểm tra sức khỏe 8 API Keys với model 'gemini-3.5-flash-lite'...`);

function checkKey(key, idx) {
  return new Promise((resolve) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${key}`;
    const payload = JSON.stringify({
      contents: [{ parts: [{ text: "1+1=?" }] }],
      generationConfig: { maxOutputTokens: 10 }
    });

    const start = Date.now();
    const req = https.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: 10000
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        const dur = Date.now() - start;
        if (res.statusCode === 200) {
          resolve({ idx: idx + 1, keyMask: key.slice(0, 10) + '...' + key.slice(-6), status: 200, state: 'HEALTHY (Sẵn sàng)', dur });
        } else {
          resolve({ idx: idx + 1, keyMask: key.slice(0, 10) + '...' + key.slice(-6), status: res.statusCode, state: 'ERROR (' + res.statusCode + ')', dur, error: data.slice(0, 100) });
        }
      });
    });

    req.on('error', err => resolve({ idx: idx + 1, keyMask: key.slice(0, 10) + '...' + key.slice(-6), status: 0, state: 'CONN_ERR: ' + err.message, dur: Date.now() - start }));
    req.on('timeout', () => { req.destroy(); resolve({ idx: idx + 1, keyMask: key.slice(0, 10) + '...' + key.slice(-6), status: 408, state: 'TIMEOUT', dur: 10000 }); });
    req.write(payload);
    req.end();
  });
}

async function runHealthCheck() {
  const results = [];
  for (let i = 0; i < pool.keys.length; i++) {
    const res = await checkKey(pool.keys[i], i);
    results.push(res);
    await new Promise(r => setTimeout(r, 600));
  }
  console.table(results);
}

runHealthCheck();
