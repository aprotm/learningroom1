const fs = require('fs');
const path = require('path');

const examsDir = path.join(__dirname, '../src/data/exams');
const qbPath = path.join(__dirname, '../src/data/db/question_bank.json');

function cleanOptionText(text) {
  if (!text || typeof text !== 'string') return text;
  let t = text.trim();
  // 6, 2. -> 6,2
  t = t.replace(/^(\d+),\s+(\d+)\.?$/, '$1,$2');
  // 6. -> 6
  t = t.replace(/^(\d+(?:[.,]\d+)?)\.$/, '$1');
  return t;
}

function cleanQuestionItem(q) {
  if (q.options && Array.isArray(q.options)) {
    q.options.forEach(opt => {
      opt.text = cleanOptionText(opt.text);
    });
  }
}

// 1. Sanitize question_bank.json
console.log('Sanitizing question_bank.json...');
if (fs.existsSync(qbPath)) {
  const qb = JSON.parse(fs.readFileSync(qbPath, 'utf8'));
  const groups = {};
  qb.forEach(q => {
    if (q.groupId) {
      if (!groups[q.groupId]) groups[q.groupId] = [];
      groups[q.groupId].push(q);
    }
    cleanQuestionItem(q);
  });

  let disbandedCount = 0;
  let singletonCount = 0;

  Object.entries(groups).forEach(([gId, list]) => {
    if (list.length > 5) {
      // Bloated group (e.g. 20-44 questions)
      disbandedCount += list.length;
      list.forEach(q => {
        delete q.groupId;
        delete q.groupRange;
        delete q.isGroup;
        delete q.sharedPassage;
        delete q.groupInstruction;
        delete q.contextId;
      });
    } else if (list.length === 1) {
      // Singleton group (1 question marked as cluster)
      singletonCount++;
      const q = list[0];
      if (q.sharedPassage && !q.text.includes(q.sharedPassage.trim())) {
        q.text = `${q.sharedPassage.trim()}\n\n${q.text.trim()}`;
      }
      delete q.groupId;
      delete q.groupRange;
      delete q.isGroup;
      delete q.sharedPassage;
      delete q.groupInstruction;
      delete q.contextId;
    }
  });

  fs.writeFileSync(qbPath, JSON.stringify(qb, null, 2), 'utf8');
  console.log(`Question bank sanitized: disbanded ${disbandedCount} bloated questions, merged ${singletonCount} singletons.`);
}

// 2. Sanitize all exam files
console.log('Sanitizing exams directory...');
const examFiles = fs.readdirSync(examsDir).filter(f => f.endsWith('.json'));

examFiles.forEach(file => {
  const filePath = path.join(examsDir, file);
  const exam = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let modified = false;

  if (exam.sections && Array.isArray(exam.sections)) {
    exam.sections.forEach(sec => {
      // Clean options in questions
      if (sec.questions && Array.isArray(sec.questions)) {
        sec.questions.forEach(q => {
          cleanQuestionItem(q);
        });

        // Group inspection inside section
        const groups = {};
        sec.questions.forEach(q => {
          const gId = q.groupId || q.contextId;
          if (gId) {
            if (!groups[gId]) groups[gId] = [];
            groups[gId].push(q);
          }
        });

        const invalidGroupIds = new Set();
        Object.entries(groups).forEach(([gId, list]) => {
          if (list.length > 5 || list.length === 1) {
            invalidGroupIds.add(gId);
            list.forEach(q => {
              if (list.length === 1 && q.sharedPassage && !q.text.includes(q.sharedPassage.trim())) {
                q.text = `${q.sharedPassage.trim()}\n\n${q.text.trim()}`;
              }
              delete q.groupId;
              delete q.groupRange;
              delete q.isGroup;
              delete q.sharedPassage;
              delete q.groupInstruction;
              delete q.contextId;
              modified = true;
            });
          }
        });

        // Clean contexts array in section
        if (sec.contexts && Array.isArray(sec.contexts)) {
          const origLen = sec.contexts.length;
          sec.contexts = sec.contexts.filter(ctx => {
            if (invalidGroupIds.has(ctx.id) || invalidGroupIds.has(ctx.id.replace(/^ctx_/, ''))) {
              return false;
            }
            return true;
          });

          // Deduplicate passage text in remaining contexts
          sec.contexts.forEach(ctx => {
            if (ctx.text && ctx.text.includes('\n\n')) {
              const parts = ctx.text.split('\n\n');
              if (parts.length === 2) {
                const part0Clean = parts[0].replace(/^\*\*|\*\*$/g, '').trim();
                const part1Clean = parts[1].trim();
                if (part0Clean === part1Clean) {
                  ctx.text = part1Clean;
                  modified = true;
                }
              }
            }
          });

          if (sec.contexts.length !== origLen) modified = true;
        }
      }
    });
  }

  // Also clean exam.contexts if any
  if (exam.contexts && Array.isArray(exam.contexts)) {
    exam.contexts.forEach(ctx => {
      if (ctx.text && ctx.text.includes('\n\n')) {
        const parts = ctx.text.split('\n\n');
        if (parts.length === 2) {
          const part0Clean = parts[0].replace(/^\*\*|\*\*$/g, '').trim();
          const part1Clean = parts[1].trim();
          if (part0Clean === part1Clean) {
            ctx.text = part1Clean;
            modified = true;
          }
        }
      }
    });
  }

  fs.writeFileSync(filePath, JSON.stringify(exam, null, 2), 'utf8');
  console.log(`Sanitized ${file}`);
});

console.log('ALL EXAM & QUESTION BANK DATA SANITIZED SUCCESSFULLY!');
