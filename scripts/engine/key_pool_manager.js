/**
 * key_pool_manager.js — Quản lý và xoay vòng đa API Key (Round-robin Pool)
 * Phục vụ gọi Gemini API không gián đoạn, tự phục hồi khi gặp mã lỗi 429.
 */
const fs = require('fs');
const path = require('path');

class KeyPoolManager {
  constructor() {
    this.keys = this.loadKeys();
    this.currentIndex = 0;
    this.exhaustedKeys = new Set();
  }

  loadKeys() {
    const rawKeys = [];

    // 1. Kiểm tra biến môi trường
    const envKey = process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEYS;
    if (envKey) {
      envKey.split(',').forEach(k => rawKeys.push(k.trim()));
    }

    // 2. Tìm kiếm các file .env tiềm năng
    const searchDirs = [
      process.cwd(),
      path.join(process.cwd(), '..'),
      'E:/hsa-practice-platform',
      'E:/testcapture',
      'E:/testcapture/HSA_EXAM_TOOL_OPTIMIZED'
    ];

    const fileNames = ['.env.local', '.env', 'config.env', 'api_keys.txt'];

    for (const dir of searchDirs) {
      if (!fs.existsSync(dir)) continue;
      for (const fn of fileNames) {
        const fullPath = path.join(dir, fn);
        if (fs.existsSync(fullPath)) {
          try {
            const content = fs.readFileSync(fullPath, 'utf8');
            const lines = content.split('\n');
            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed.startsWith('#')) continue;
              if (trimmed.includes('GEMINI_API_KEY') || trimmed.includes('API_KEY')) {
                const parts = trimmed.split('=');
                if (parts.length >= 2) {
                  const val = parts.slice(1).join('=').trim().replace(/^['"]|['"]$/g, '');
                  val.split(',').forEach(k => rawKeys.push(k.trim()));
                }
              }
            }
          } catch {
            // bỏ qua lỗi đọc file
          }
        }
      }
    }

    // Lọc các key hợp lệ và loại bỏ trùng lặp
    const uniqueKeys = Array.from(new Set(rawKeys)).filter(k => k.length >= 20);
    return uniqueKeys;
  }

  hasKeys() {
    return this.keys.length > 0;
  }

  getCurrentKey() {
    if (this.keys.length === 0) return null;
    return this.keys[this.currentIndex];
  }

  rotateKey() {
    if (this.keys.length <= 1) return;
    this.currentIndex = (this.currentIndex + 1) % this.keys.length;
  }

  markExhausted(key) {
    this.exhaustedKeys.add(key);
    this.rotateKey();
  }

  async callGeminiWithRetry(options, maxAttempts = 8) {
    const { 
      prompt, 
      systemInstruction, 
      candidateModels = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.8-flash', 'gemini-2.5-flash'] 
    } = options;
    
    if (!this.hasKeys()) {
      throw new Error('Không tìm thấy GEMINI_API_KEY nào trong hệ thống hoặc file .env!');
    }

    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const apiKey = this.getCurrentKey();
      
      for (const model of candidateModels) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
        
        const generationConfig = {
          temperature: 0.1,
          maxOutputTokens: 8192,
        };

        if (model.includes('2.5')) {
          generationConfig.thinkingConfig = {
            thinkingBudget: 1024
          };
        }

        const payload = {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig
        };

        if (systemInstruction) {
          payload.systemInstruction = {
            parts: [{ text: systemInstruction }]
          };
        }

        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(25000),
          });

          if (res.ok) {
            const data = await res.json();
            const candidate = data.candidates?.[0];
            const finishReason = candidate?.finishReason;
            const parts = candidate?.content?.parts || [];
            const text = parts
              .filter(p => !p.thought && typeof p.text === 'string')
              .map(p => p.text)
              .join('')
              .trim();
            if (text && (!finishReason || finishReason === 'STOP')) {
              return text;
            }
            lastError = new Error(`Model [${model}] returned incomplete response (finishReason=${finishReason}, len=${text.length})`);
            continue;
          }

          if (res.status === 429) {
            this.markExhausted(apiKey);
            lastError = new Error(`HTTP 429 Quota Exceeded trên key [${apiKey.slice(0, 8)}...]`);
            break;
          }

          const errBody = await res.text();
          lastError = new Error(`HTTP ${res.status} [${model}]: ${errBody.slice(0, 150)}`);
        } catch (netErr) {
          lastError = netErr;
        }
      }

      this.rotateKey();
      const delay = Math.min(2000 * Math.pow(1.5, attempt - 1), 10000);
      await new Promise(r => setTimeout(r, delay));
    }

    throw lastError || new Error('Đã thử hết lượt gọi API nhưng không thành công.');
  }
}

module.exports = { KeyPoolManager };
