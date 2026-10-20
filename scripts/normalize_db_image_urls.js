const fs = require('fs');
const path = require('path');

function normalizeUrl(url) {
  if (!url) return url;
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  return `/${trimmed}`;
}

// 1. question_bank.json
const qbPath = path.resolve(__dirname, '../src/data/db/question_bank.json');
if (fs.existsSync(qbPath)) {
  const qb = JSON.parse(fs.readFileSync(qbPath, 'utf-8'));
  let updatedCount = 0;
  for (const q of qb) {
    if (q.imageUrl && !q.imageUrl.startsWith("/")) {
      q.imageUrl = normalizeUrl(q.imageUrl);
      updatedCount++;
    }
    if (q.keyImageUrl && !q.keyImageUrl.startsWith("/")) {
      q.keyImageUrl = normalizeUrl(q.keyImageUrl);
      updatedCount++;
    }
    if (q.options && Array.isArray(q.options)) {
      for (const opt of q.options) {
        if (opt.imageUrl && !opt.imageUrl.startsWith("/")) {
          opt.imageUrl = normalizeUrl(opt.imageUrl);
          updatedCount++;
        }
      }
    }
  }
  fs.writeFileSync(qbPath, JSON.stringify(qb, null, 2), 'utf-8');
  console.log(`Updated ${updatedCount} image URLs in question_bank.json`);
}

// 2. src/data/exams/*.json
const examsDir = path.resolve(__dirname, '../src/data/exams');
if (fs.existsSync(examsDir)) {
  const files = fs.readdirSync(examsDir).filter(f => f.endsWith('.json'));
  let totalExamUpdated = 0;
  for (const file of files) {
    const fPath = path.join(examsDir, file);
    try {
      const exam = JSON.parse(fs.readFileSync(fPath, 'utf-8'));
      let fileUpdated = 0;
      if (exam.sections && Array.isArray(exam.sections)) {
        for (const sec of exam.sections) {
          if (sec.contexts && Array.isArray(sec.contexts)) {
            for (const ctx of sec.contexts) {
              if (ctx.imageUrl && !ctx.imageUrl.startsWith("/")) {
                ctx.imageUrl = normalizeUrl(ctx.imageUrl);
                fileUpdated++;
              }
            }
          }
          if (sec.questions && Array.isArray(sec.questions)) {
            for (const q of sec.questions) {
              if (q.imageUrl && !q.imageUrl.startsWith("/")) {
                q.imageUrl = normalizeUrl(q.imageUrl);
                fileUpdated++;
              }
              if (q.keyImageUrl && !q.keyImageUrl.startsWith("/")) {
                q.keyImageUrl = normalizeUrl(q.keyImageUrl);
                fileUpdated++;
              }
              if (q.options && Array.isArray(q.options)) {
                for (const opt of q.options) {
                  if (opt.imageUrl && !opt.imageUrl.startsWith("/")) {
                    opt.imageUrl = normalizeUrl(opt.imageUrl);
                    fileUpdated++;
                  }
                }
              }
            }
          }
        }
      }
      if (fileUpdated > 0) {
        fs.writeFileSync(fPath, JSON.stringify(exam, null, 2), 'utf-8');
        totalExamUpdated += fileUpdated;
      }
    } catch (e) {
      console.error(`Error in ${file}:`, e.message);
    }
  }
  console.log(`Updated ${totalExamUpdated} image URLs across exam files.`);
}
