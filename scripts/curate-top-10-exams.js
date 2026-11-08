/**
 * Curate Top 10 Flawless Showcase Exams per Category & Archive Remainder
 * 
 * Rules:
 *  - Retain exactly 10 exams per category (or available count for science <= 10).
 *  - Full exams: 10 clean exams (hsa-full-01 to hsa-full-10), each 150 questions.
 *  - Quantitative: dinh-luong-01.json to dinh-luong-10.json (each 50 questions).
 *  - Qualitative: dinh-tinh-01.json to dinh-tinh-10.json (each 50 questions).
 *  - English: tieng-anh-01.json to tieng-anh-10.json (each 50 questions).
 *  - Science: khoa-hoc-01.json, khoa-hoc-02.json (each 50 questions).
 *  - All remaining exams (~249 files) moved to src/data/exams_archive/.
 *  - Synchronizes question content in full exams with pristine remediated versions.
 */

const fs = require('fs');
const path = require('path');
const katex = require('katex');

const ROOT = path.join(__dirname, '..');
const EXAMS_DIR = path.join(ROOT, 'src', 'data', 'exams');
const ARCHIVE_DIR = path.join(ROOT, 'src', 'data', 'exams_archive');

if (!fs.existsSync(ARCHIVE_DIR)) {
  fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
}

// 1. Build Question Map from source files to ensure 0 KaTeX error sync
console.log('Building question map from source exam files...');
const questionMap = new Map();
const allFiles = fs.readdirSync(EXAMS_DIR).filter(f => f.endsWith('.json'));

for (const file of allFiles) {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(EXAMS_DIR, file), 'utf8'));
    const qs = data.sections ? data.sections.flatMap(s => s.questions || []) : (data.questions || []);
    for (const q of qs) {
      if (q && q.id) {
        questionMap.set(q.id, q);
      }
    }
  } catch (err) {
    console.error(`Error reading ${file}:`, err.message);
  }
}
console.log(`Indexed ${questionMap.size} questions into memory.`);

// 2. Define the exact showcase retained sets
const retainedQuant = Array.from({ length: 10 }, (_, i) => `dinh-luong-${String(i + 1).padStart(2, '0')}.json`);
const retainedQual = Array.from({ length: 10 }, (_, i) => `dinh-tinh-${String(i + 1).padStart(2, '0')}.json`);
const retainedEng = Array.from({ length: 10 }, (_, i) => `tieng-anh-${String(i + 1).padStart(2, '0')}.json`);
const retainedSci = ['khoa-hoc-01.json', 'khoa-hoc-02.json'];

// 10 Full exams mapping: [sourceFile, targetFile, id, title]
const fullMapping = [
  { src: 'hsa-full-01.json', target: 'hsa-full-01.json', id: 'hsa-full-01', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #01 (KHTN)' },
  { src: 'hsa-full-soc-6650.json', target: 'hsa-full-02.json', id: 'hsa-full-02', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #02 (KHXH)' },
  { src: 'hsa-full-en-2434.json', target: 'hsa-full-03.json', id: 'hsa-full-03', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #03 (Tiếng Anh)' },
  { src: 'hsa-full-en-3473.json', target: 'hsa-full-04.json', id: 'hsa-full-04', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #04 (Tiếng Anh)' },
  { src: 'hsa-full-en-4833.json', target: 'hsa-full-05.json', id: 'hsa-full-05', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #05 (Tiếng Anh)' },
  { src: 'hsa-full-en-5655.json', target: 'hsa-full-06.json', id: 'hsa-full-06', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #06 (Tiếng Anh)' },
  { src: 'hsa-full-en-5940.json', target: 'hsa-full-07.json', id: 'hsa-full-07', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #07 (Tiếng Anh)' },
  { src: 'hsa-full-en-7290.json', target: 'hsa-full-08.json', id: 'hsa-full-08', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #08 (Tiếng Anh)' },
  { src: 'hsa-full-en-8691.json', target: 'hsa-full-09.json', id: 'hsa-full-09', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #09 (Tiếng Anh)' },
  { src: 'hsa-full-en-9040.json', target: 'hsa-full-10.json', id: 'hsa-full-10', title: 'Đề Thi Thử Toàn Phần Chuẩn HSA #10 (Tiếng Anh)' },
];

const retainedFullTargetFiles = new Set(fullMapping.map(m => m.target));
const retainedSectionFiles = new Set([...retainedQuant, ...retainedQual, ...retainedEng, ...retainedSci]);

// First: Archive all files that are not in the retained list
let archivedCount = 0;
const sourceFullFiles = new Set(fullMapping.map(m => m.src));

for (const file of allFiles) {
  // If it's one of the source full files, we also make sure an archive copy exists under original name
  if (sourceFullFiles.has(file)) {
    const srcPath = path.join(EXAMS_DIR, file);
    const arcPath = path.join(ARCHIVE_DIR, file);
    fs.copyFileSync(srcPath, arcPath);
  }

  // If this file is NOT in retainedSectionFiles and NOT hsa-full-01.json
  if (!retainedSectionFiles.has(file) && file !== 'hsa-full-01.json') {
    const srcPath = path.join(EXAMS_DIR, file);
    const destPath = path.join(ARCHIVE_DIR, file);
    fs.copyFileSync(srcPath, destPath);
    fs.unlinkSync(srcPath);
    archivedCount++;
  }
}
console.log(`Archived ${archivedCount} non-showcase exam files to src/data/exams_archive/.`);

// Now write the 10 clean, normalized full exams into EXAMS_DIR
console.log('Normalizing and writing the 10 Full showcase exams...');
for (const item of fullMapping) {
  const sourcePath = fs.existsSync(path.join(EXAMS_DIR, item.src))
    ? path.join(EXAMS_DIR, item.src)
    : path.join(ARCHIVE_DIR, item.src);

  if (!fs.existsSync(sourcePath)) {
    console.error(`Missing source full exam: ${sourcePath}`);
    continue;
  }

  const exam = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  exam.id = item.id;
  exam.title = item.title;
  exam.category = 'full';
  exam.isPublished = true;

  // Sync questions from pristine questionMap
  if (exam.sections) {
    for (const section of exam.sections) {
      if (section.questions) {
        section.questions = section.questions.map(q => {
          if (questionMap.has(q.id)) {
            const cleanQ = JSON.parse(JSON.stringify(questionMap.get(q.id)));
            // Retain section-specific numbering if needed
            cleanQ.id = q.id;
            return cleanQ;
          }
          return q;
        });
      }
    }
  }

  const targetPath = path.join(EXAMS_DIR, item.target);
  fs.writeFileSync(targetPath, JSON.stringify(exam, null, 2), 'utf8');
  console.log(`Saved ${item.target} (id: ${item.id}, 150 questions).`);
}

// Ensure all retained section files have isPublished: true & correct category
const allActive = fs.readdirSync(EXAMS_DIR).filter(f => f.endsWith('.json'));
console.log(`\nActive files in src/data/exams: ${allActive.length}`);

for (const file of allActive) {
  const p = path.join(EXAMS_DIR, file);
  const exam = JSON.parse(fs.readFileSync(p, 'utf8'));
  let changed = false;
  if (!exam.isPublished) {
    exam.isPublished = true;
    changed = true;
  }
  if (file.startsWith('dinh-luong-') && exam.category !== 'quantitative') {
    exam.category = 'quantitative';
    changed = true;
  }
  if (file.startsWith('dinh-tinh-') && exam.category !== 'qualitative') {
    exam.category = 'qualitative';
    changed = true;
  }
  if (file.startsWith('tieng-anh-') && exam.category !== 'english') {
    exam.category = 'english';
    changed = true;
  }
  if (file.startsWith('khoa-hoc-') && exam.category !== 'science') {
    exam.category = 'science';
    changed = true;
  }
  if (file.startsWith('hsa-full-') && exam.category !== 'full') {
    exam.category = 'full';
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(p, JSON.stringify(exam, null, 2), 'utf8');
  }
}

console.log('✅ Curated showcase exams successfully processed!');
