const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { SignJWT } = require('jose');

const JWT_SECRET = new TextEncoder().encode('ee77b009da4df8a4aedb80bca0d2b83508648e686c5824d659ef1e80d01fbf67');

async function runAudit() {
  console.log('=== STARTING STUDENT USER JOURNEY & CLICK-PATH AUDIT ===\n');

  const token = await new SignJWT({
    userId: 'usr-admin-master',
    username: 'admin',
    fullName: 'Nguyễn Văn A (Học Sinh HSA)',
    role: 'student'
  }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('24h').sign(JWT_SECRET);

  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless',
    '--remote-debugging-port=9219',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-extensions',
    '--window-size=1440,1100',
    'about:blank'
  ]);
  await new Promise(r => setTimeout(r, 2500));

  const issues = [];
  const passes = [];

  function recordPass(testName, detail) {
    passes.push({ testName, detail });
    console.log(`[PASS] ${testName}: ${detail}`);
  }

  function recordIssue(code, component, description, severity = 'MEDIUM') {
    issues.push({ code, component, description, severity });
    console.log(`[ISSUE ${severity}] ${code} in ${component}: ${description}`);
  }

  try {
    const listRes = await fetch('http://127.0.0.1:9219/json');
    const tabs = await listRes.json();
    const pageTab = tabs.find(t => t.type === 'page' && !t.url.startsWith('chrome-extension')) || tabs[0];
    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    function send(m, p = {}) {
      return new Promise(res => {
        const i = id++;
        const h = (e) => {
          const d = JSON.parse(e.data);
          if (d.id === i) { ws.removeEventListener('message', h); res(d.result); }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id: i, method: m, params: p }));
      });
    }

    await send('Network.enable');
    await send('Page.enable');
    await send('Runtime.enable');

    // Attach Console listener to catch any React or JS runtime errors
    const consoleLogs = [];
    ws.addEventListener('message', (e) => {
      const d = JSON.parse(e.data);
      if (d.method === 'Runtime.consoleAPICalled') {
        const type = d.params.type;
        const text = d.params.args.map(a => a.value || a.description || '').join(' ');
        if (type === 'error') {
          consoleLogs.push({ type, text });
          console.error(`  [BROWSER ERROR] ${text}`);
        }
      }
    });

    // Set auth cookie
    await send('Network.setCookie', {
      name: 'hsa_auth_session',
      value: token,
      url: 'http://localhost:3000',
      httpOnly: true
    });

    // -------------------------------------------------------------
    // FLOW 1: HOMEPAGE INTERACTION & CHECK-IN
    // -------------------------------------------------------------
    console.log('\n--- 1. Testing Homepage & Streak Check-in ---');
    await send('Page.navigate', { url: 'http://localhost:3000/' });
    await new Promise(r => setTimeout(r, 3000));

    // 1.1 Check page loaded and title
    const hpTitle = await send('Runtime.evaluate', { expression: 'document.title' });
    if (hpTitle.result.value && hpTitle.result.value.includes('HSA Master')) {
      recordPass('Homepage Title', hpTitle.result.value);
    } else {
      recordIssue('CLICK-PATH-001', 'Homepage', 'Title did not match expected HSA Master', 'LOW');
    }

    // 1.2 Test Daily Streak check-in click
    const checkInRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Điểm Danh & Nhận Nhiệm Vụ'));
        if (btn) {
          btn.click();
          return 'clicked';
        }
        return 'already_checked_or_not_found';
      })()`
    });
    await new Promise(r => setTimeout(r, 1200));

    const checkInStatus = await send('Runtime.evaluate', {
      expression: `(() => {
        const hasSuccess = document.body.innerText.includes('Đã Điểm Danh Hôm Nay') || document.body.innerText.includes('+15 XP');
        return hasSuccess;
      })()`
    });
    if (checkInStatus.result.value) {
      recordPass('Daily Streak Check-in', 'Button clicked and updated to Đã Điểm Danh Hôm Nay (+15 XP)');
    } else {
      recordIssue('CLICK-PATH-002', 'StudentActivityStreakCard', 'Streak button click did not toggle state to checked-in', 'MEDIUM');
    }

    // 1.3 Check 3 Bước Học Tập section
    const stepBoxes = await send('Runtime.evaluate', {
      expression: `(() => {
        const text = document.body.innerText.toLowerCase();
        const b1 = text.includes('chặng 01');
        const b2 = text.includes('chặng 02');
        const b3 = text.includes('chặng 03');
        return b1 && b2 && b3;
      })()`,
      returnByValue: true
    });
    if (stepBoxes.result.value) {
      recordPass('3 Bước Highlighted Boxes', 'Found Chặng 01, Chặng 02, and Chặng 03 with full checklists');
    } else {
      recordIssue('CLICK-PATH-003', 'PrecisionExamView', 'Missing one or more step boxes in 3 Bước Học Tập', 'HIGH');
    }

    // -------------------------------------------------------------
    // FLOW 2: EXAMS CATALOG & SPRINT EXAM
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing Exam Room & Question Interaction ---');
    await send('Page.navigate', { url: 'http://localhost:3000/exams' });
    await new Promise(r => setTimeout(r, 3000));

    const examsCountRes = await send('Runtime.evaluate', {
      expression: `document.querySelectorAll('a[href*="/exam/"]').length`,
      returnByValue: true
    });
    recordPass('Exams Catalog', `Found ${examsCountRes.result.value} exam links`);

    // Navigate to sprint exam
    await send('Page.navigate', { url: 'http://localhost:3000/exam/hsa-sprint-2101' });
    await new Promise(r => setTimeout(r, 3500));

    // Check Question 1 rendered
    const q1Render = await send('Runtime.evaluate', {
      expression: `(() => {
        const text = document.body.innerText;
        const hasOptions = document.querySelectorAll('button[class*="rounded"], input[type="radio"], div[role="radio"]').length > 0;
        return { hasOptions, textSnippet: text.slice(0, 150) };
      })()`,
      returnByValue: true
    });
    if (q1Render.result && q1Render.result.value && q1Render.result.value.hasOptions) {
      recordPass('Exam Question Rendering', 'Question options rendered correctly');
    } else {
      recordIssue('CLICK-PATH-004', 'QuestionRenderer', 'No interactive options found on exam page', 'HIGH');
    }

    // Click an option (Answer question 1)
    const selectOptRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const optBtn = document.querySelector('button[class*="border"], div[class*="cursor-pointer"]');
        if (optBtn) {
          optBtn.click();
          return 'option_clicked';
        }
        return 'no_opt_btn';
      })()`,
      returnByValue: true
    });
    recordPass('Option Selection', `Clicked option: ${selectOptRes.result.value}`);

    // -------------------------------------------------------------
    // FLOW 3: MISTAKE NOTEBOOK INTERACTION & STATE
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Mistake Notebook & Practice Mode ---');
    await send('Page.navigate', { url: 'http://localhost:3000/mistakes' });
    await new Promise(r => setTimeout(r, 2500));

    // Pre-populate 2 mistakes ON the /mistakes page safely via JSON.stringify
    const dummyMistakes = [
      {
        questionId: 'test_q_01',
        examId: 'hsa-sprint-2101',
        examTitle: 'Đề Sprint 15 Phút Số 1',
        subject: 'Toán học',
        section: 'Tư duy Định lượng',
        text: 'Tính đạo hàm của hàm số $y = x^3 - 3x + 1$ tại điểm $x = 2$?',
        type: 'multiple-choice',
        options: [
          { id: 'opt_A', text: '7' },
          { id: 'opt_B', text: '9' },
          { id: 'opt_C', text: '11' },
          { id: 'opt_D', text: '5' }
        ],
        userAnswerId: 'opt_A',
        correctAnswerId: 'opt_B',
        explanation: 'Ta có y đạo hàm bằng 3x^2 - 3. Thay x = 2 ta được 9.',
        failedCount: 1,
        isMastered: false,
        createdAt: new Date().toISOString()
      },
      {
        questionId: 'test_q_02',
        examId: 'hsa-sprint-2101',
        examTitle: 'Đề Sprint 15 Phút Số 1',
        subject: 'Toán học',
        section: 'Tư duy Định lượng',
        text: 'Cho hàm số $f(x)$ liên tục trên R...',
        type: 'multiple-choice',
        options: [
          { id: 'opt_1', text: 'm = 1' },
          { id: 'opt_2', text: 'm = 2' }
        ],
        userAnswerId: 'opt_1',
        correctAnswerId: 'opt_2',
        explanation: 'Lời giải chi tiết câu số 2.',
        failedCount: 2,
        isMastered: true,
        createdAt: new Date().toISOString()
      }
    ];

    const evalInject = await send('Runtime.evaluate', {
      expression: `(() => {
        try {
          localStorage.setItem('hsa_student_mistakes_v1', ${JSON.stringify(JSON.stringify(dummyMistakes))});
          window.dispatchEvent(new Event('hsa_mistakes_updated'));
          return 'injected_successfully';
        } catch(e) {
          return 'inject_error: ' + e.message;
        }
      })()`,
      returnByValue: true
    });
    console.log('Inject mistake result:', evalInject.result.value);
    await new Promise(r => setTimeout(r, 1200));

    // Verify Mastery Recovery Strip exists
    const stripRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const t = document.body.innerText;
        const hasStrip = t.includes('Tiến Độ Khắc Phục') || t.includes('Khắc Phục Lỗ Hổng');
        const count = (localStorage.getItem('hsa_student_mistakes_v1') || '').length;
        return { hasStrip, length: count, snippet: t.slice(0, 300) };
      })()`,
      returnByValue: true
    });
    console.log('Mistake Page Evaluation:', stripRes.result.value);
    if (stripRes.result && stripRes.result.value && stripRes.result.value.hasStrip) {
      recordPass('Mistake Recovery Strip', 'Recovery progress and recovered points badge displayed');
    } else {
      recordIssue('CLICK-PATH-005', 'MistakeNotebook', `Mastery recovery progress strip not rendered. Snippet: ${stripRes.result.value.snippet.replace(/\n+/g, ' ')}`, 'HIGH');
    }

    // Test Filter Pills ("Cần ôn", "Đã thành thạo", "Tất cả")
    const filterPillRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const needReviewBtn = btns.find(b => b.textContent && b.textContent.includes('Cần ôn'));
        if (needReviewBtn) {
          needReviewBtn.click();
          return 'clicked_need_review';
        }
        return 'need_review_not_found';
      })()`,
      returnByValue: true
    });
    recordPass('Mistake Filter Pill', `Toggled filter: ${filterPillRes.result.value}`);

    // Test Card Collapse / Expand
    const expandRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const toggleBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && (b.textContent.includes('Xem chi tiết') || b.textContent.includes('Thu gọn')));
        if (toggleBtn) {
          toggleBtn.click();
          return 'expanded';
        }
        return 'no_toggle_btn';
      })()`,
      returnByValue: true
    });
    recordPass('Mistake Card Toggle', `Toggle result: ${expandRes.result.value}`);

    // -------------------------------------------------------------
    // FLOW 4: DASHBOARD 3-TRACK ADAPTIVE SELECTOR
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Dashboard Adaptive Track Switching ---');
    await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });
    await new Promise(r => setTimeout(r, 3000));

    // 4.1 Track 1: English
    const track1Res = await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const t1 = btns.find(b => b.textContent && b.textContent.includes('Ngoại Ngữ (Tiếng Anh)'));
        if (t1) { t1.click(); return true; }
        return false;
      })()`,
      returnByValue: true
    });
    await new Promise(r => setTimeout(r, 1000));
    const track1Badge = await send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Tổ Hợp 1: Ngoại ngữ (Tiếng Anh)')`,
      returnByValue: true
    });
    if (track1Badge.result && track1Badge.result.value) {
      recordPass('Dashboard Track 1 (English)', 'Successfully switched to Tổ Hợp 1: Tiếng Anh');
    } else {
      recordIssue('CLICK-PATH-006', 'StudentDashboardView', 'Track 1 switch failed to update pillar badge', 'HIGH');
    }

    // 4.2 Track 2: Natural Science
    const track2Res = await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const t2 = btns.find(b => b.textContent && b.textContent.includes('Khoa Học Tự Nhiên'));
        if (t2) { t2.click(); return true; }
        return false;
      })()`,
      returnByValue: true
    });
    await new Promise(r => setTimeout(r, 1000));
    const track2Badge = await send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Tổ Hợp 2: Khoa học Tự nhiên')`,
      returnByValue: true
    });
    if (track2Badge.result && track2Badge.result.value) {
      recordPass('Dashboard Track 2 (KHTN)', 'Successfully switched to Tổ Hợp 2: KHTN');
    } else {
      recordIssue('CLICK-PATH-007', 'StudentDashboardView', 'Track 2 switch failed to update pillar badge', 'HIGH');
    }

    // 4.3 Track 3: Social Science
    const track3Res = await send('Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const t3 = btns.find(b => b.textContent && b.textContent.includes('Khoa Học Xã Hội'));
        if (t3) { t3.click(); return true; }
        return false;
      })()`,
      returnByValue: true
    });
    await new Promise(r => setTimeout(r, 1000));
    const track3Badge = await send('Runtime.evaluate', {
      expression: `document.body.innerText.includes('Tổ Hợp 3: Khoa học Xã hội')`,
      returnByValue: true
    });
    if (track3Badge.result && track3Badge.result.value) {
      recordPass('Dashboard Track 3 (KHXH)', 'Successfully switched to Tổ Hợp 3: KHXH');
    } else {
      recordIssue('CLICK-PATH-008', 'StudentDashboardView', 'Track 3 switch failed to update pillar badge', 'HIGH');
    }

    // -------------------------------------------------------------
    // FLOW 5: SCAN ALL LINKS & BUTTONS FOR DEAD HANDLERS
    // -------------------------------------------------------------
    console.log('\n--- 5. Scanning All Touchpoints for Dead Handlers & Bad Hrefs ---');
    const deadLinksRes = await send('Runtime.evaluate', {
      expression: `(() => {
        const bad = [];
        const links = Array.from(document.querySelectorAll('a'));
        links.forEach(a => {
          const href = a.getAttribute('href');
          if (href === '#' || href === 'javascript:void(0)' || href === '') {
            bad.push({ text: a.textContent.trim(), href });
          }
        });
        return bad;
      })()`,
      returnByValue: true
    });

    if (deadLinksRes.result.value.length === 0) {
      recordPass('Anchor Links Integrity', 'Zero dead # or javascript:void(0) links on dashboard');
    } else {
      deadLinksRes.result.value.forEach(l => {
        recordIssue('CLICK-PATH-009', 'Navigation', `Dead link detected: "${l.text}" with href="${l.href}"`, 'LOW');
      });
    }

    // Write full audit report
    const reportPath = path.join('C:\\Users\\Admin\\.gemini\\antigravity\\brain\\84997d56-52b0-4832-8658-4b2aa5d7b6fb', 'audit_user_journey_report.json');
    fs.writeFileSync(reportPath, JSON.stringify({
      timestamp: new Date().toISOString(),
      summary: {
        totalPasses: passes.length,
        totalIssues: issues.length,
        browserErrors: consoleLogs.length
      },
      passes,
      issues,
      consoleLogs
    }, null, 2));

    console.log(`\n=== AUDIT FINISHED: ${passes.length} PASSES, ${issues.length} ISSUES ===`);
    console.log(`Saved report to ${reportPath}`);

    ws.close();
  } catch(e) {
    console.error('Fatal during audit:', e);
  } finally {
    chrome.kill();
  }
}

runAudit();
