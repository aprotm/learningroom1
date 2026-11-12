const https = require('https');
const { KeyPoolManager } = require('./engine/key_pool_manager');
const { validatePedagogicalSolution } = require('./engine/pedagogical_solver_engine');

const pool = new KeyPoolManager();
const testKey = pool.keys[0]; // Use first key

const CANDIDATE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-flash-lite-latest'
];

const TEST_QUESTION = {
  id: "test-benchmark-q1",
  text: "Hình phẳng $(H)$ được giới hạn bởi đồ thị $(C)$ của hàm đa thức bậc ba và parabol $(P)$ có trục đối xứng vuông góc với trục hoành. Biết rằng hai đồ thị cắt nhau tại 3 điểm có hoành độ lần lượt là $-1, 1, 2$. Đồ thị $(C)$ cắt trục tung tại điểm $(0; 2)$ và parabol $(P)$ đi qua gốc tọa độ $(0; 0)$. Phần tô đậm của hình vẽ có diện tích bằng $\\dfrac{m}{n}$ với $m, n$ là các số nguyên dương và nguyên tố cùng nhau. Giá trị của $m^2 + n^2$ bằng bao nhiêu?",
  type: "short_answer",
  expectedAnswer: "1513"
};

const SYSTEM_INSTRUCTION = `Bạn là chuyên gia giải đề thi HSA ĐHQGHN.
Hãy giải bài toán theo đúng Quy chuẩn 4 khối:
**1. Phương pháp & Mấu chốt tư duy:**
**2. Lời giải chi tiết:** (Tối đa 2-3 khối $$ công thức, không tính tay nguyên hàm, bấm máy Casio 1 dòng)
**3. Thực chiến Casio & Cảnh báo bẫy thi:**
**4. Kết luận:**
- Đáp án: [Con số thuần túy hoặc Chọn A/B/C/D]`;

function testModel(modelName) {
  return new Promise((resolve) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${testKey}`;
    
    const payload = {
      contents: [{
        parts: [{ text: `${SYSTEM_INSTRUCTION}\n\nĐỀ BÀI:\n${TEST_QUESTION.text}` }]
      }],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 2048
      }
    };

    // Only add thinkingConfig if 2.5
    if (modelName.includes('2.5')) {
      payload.generationConfig.thinkingConfig = { thinkingBudget: 1024 };
    }

    const bodyStr = JSON.stringify(payload);
    const start = Date.now();

    const req = https.request(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(bodyStr)
      },
      timeout: 30000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const duration = Date.now() - start;
        if (res.statusCode !== 200) {
          resolve({
            model: modelName,
            status: res.statusCode,
            success: false,
            durationMs: duration,
            error: data.slice(0, 200)
          });
          return;
        }

        try {
          const json = JSON.parse(data);
          const candidate = json.candidates?.[0];
          const text = candidate?.content?.parts?.[0]?.text || '';
          const finishReason = candidate?.finishReason;
          const usage = json.usageMetadata || {};

          // Validate answer
          const has1513 = text.includes('1513');
          const val = validatePedagogicalSolution(text, 'short_answer');

          resolve({
            model: modelName,
            status: 200,
            success: true,
            durationMs: duration,
            finishReason,
            promptTokens: usage.promptTokenCount,
            outputTokens: usage.candidatesTokenCount,
            correctAnswer: has1513,
            pedagogyValid: val.valid,
            pedagogyWarnings: val.warnings,
            textPreview: text.slice(0, 250) + '...'
          });
        } catch (err) {
          resolve({
            model: modelName,
            status: 200,
            success: false,
            durationMs: duration,
            error: 'JSON parse error: ' + err.message
          });
        }
      });
    });

    req.on('error', (err) => {
      resolve({
        model: modelName,
        status: 0,
        success: false,
        durationMs: Date.now() - start,
        error: err.message
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        model: modelName,
        status: 408,
        success: false,
        durationMs: 30000,
        error: 'Timeout 30s'
      });
    });

    req.write(bodyStr);
    req.end();
  });
}

async function runBenchmark() {
  console.log(`BẮT ĐẦU BENCHMARK ${CANDIDATE_MODELS.length} CANDIDATE MODELS...`);
  console.log('Test key:', testKey.slice(0, 10) + '...' + testKey.slice(-6));
  console.log('------------------------------------------------------------');

  const results = [];
  for (const model of CANDIDATE_MODELS) {
    process.stdout.write(`Đang test ${model}... `);
    const res = await testModel(model);
    results.push(res);
    console.log(res.success ? `PASS (${res.durationMs}ms, tokens: ${res.outputTokens}, đáp án đúng: ${res.correctAnswer})` : `FAIL (HTTP ${res.status}: ${res.error})`);
    // Chờ 1.5s giữa các request để tránh rate limit
    await new Promise(r => setTimeout(r, 1500));
  }

  console.log('\n================ BẢNG TỔNG KẾT BENCHMARK ================');
  console.table(results.map(r => ({
    Model: r.model,
    Status: r.status,
    Time_ms: r.durationMs,
    Tokens: r.outputTokens || 0,
    Correct: r.correctAnswer ? 'YES' : 'NO',
    Pedagogy: r.pedagogyValid ? 'PASS' : 'WARN',
    Note: r.error ? r.error.slice(0, 50) : (r.pedagogyWarnings?.length ? r.pedagogyWarnings[0] : 'OK')
  })));
}

runBenchmark();
