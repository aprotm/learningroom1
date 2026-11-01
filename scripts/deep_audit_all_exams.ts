import fs from 'fs';
import path from 'path';
import katex from 'katex';
import { preprocessLatex } from '../src/lib/latexHelper';

const EXAMS_DIR = 'E:/hsa-practice-platform/src/data/exams';
const PUBLIC_DIR = 'E:/hsa-practice-platform/public';

interface AuditStats {
  totalExamFiles: number;
  totalQuestions: number;
  byCategory: Record<string, number>;
  questionsByType: Record<string, number>;
  katexErrors: Array<{
    examFile: string;
    questionId: string;
    location: string;
    expr: string;
    error: string;
  }>;
  missingImageFiles: Array<{
    examFile: string;
    questionId: string;
    imageUrl: string;
  }>;
  unlinkedFigureText: Array<{
    examFile: string;
    questionId: string;
    stem: string;
  }>;
  invalidOptions: Array<{
    examFile: string;
    questionId: string;
    issue: string;
  }>;
  passageClusters: {
    totalPassages: number;
    passageExams: string[];
  };
}

const stats: AuditStats = {
  totalExamFiles: 0,
  totalQuestions: 0,
  byCategory: {},
  questionsByType: {},
  katexErrors: [],
  missingImageFiles: [],
  unlinkedFigureText: [],
  invalidOptions: [],
  passageClusters: {
    totalPassages: 0,
    passageExams: [],
  },
};

function testKatex(text: string, examFile: string, questionId: string, location: string) {
  if (!text) return;
  const processed = preprocessLatex(text);
  const mathRegex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+\$)/g;
  let match;
  while ((match = mathRegex.exec(processed)) !== null) {
    const mathBlock = match[1];
    const isDisplay = mathBlock.startsWith('$$');
    const expr = isDisplay ? mathBlock.slice(2, -2).trim() : mathBlock.slice(1, -1).trim();
    try {
      katex.renderToString(expr, { displayMode: isDisplay, throwOnError: true });
    } catch (e: any) {
      stats.katexErrors.push({
        examFile,
        questionId,
        location,
        expr: expr.slice(0, 100),
        error: e.message,
      });
    }
  }
}

function verifyImagePath(imgPath: string): boolean {
  if (!imgPath) return true;
  let clean = imgPath.trim();
  if (clean.startsWith('/')) clean = clean.slice(1);
  const fullPath = path.join(PUBLIC_DIR, clean);
  return fs.existsSync(fullPath);
}

const files = fs.readdirSync(EXAMS_DIR).filter(f => f.endsWith('.json'));
stats.totalExamFiles = files.length;

console.log(`Starting comprehensive audit of ${files.length} exam files...`);

files.forEach(file => {
  const filePath = path.join(EXAMS_DIR, file);
  let exam: any;
  try {
    exam = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err: any) {
    console.error(`Failed to parse JSON file ${file}:`, err.message);
    return;
  }

  const cat = exam.category || 'unknown';
  stats.byCategory[cat] = (stats.byCategory[cat] || 0) + 1;

  const sections = exam.sections || (exam.questions ? [{ questions: exam.questions }] : []);

  let hasPassage = false;
  sections.forEach((sec: any) => {
    if (sec.contexts && sec.contexts.length > 0) {
      stats.passageClusters.totalPassages += sec.contexts.length;
      hasPassage = true;
    }

    const questions = sec.questions || [];
    questions.forEach((q: any) => {
      stats.totalQuestions++;
      const qType = q.type || 'multiple-choice';
      stats.questionsByType[qType] = (stats.questionsByType[qType] || 0) + 1;

      // 1. KaTeX in Stem
      testKatex(q.text, file, q.id, 'stem');

      // 2. Options validation & KaTeX
      if (qType === 'multiple-choice') {
        if (!q.options || q.options.length === 0) {
          stats.invalidOptions.push({
            examFile: file,
            questionId: q.id,
            issue: 'Type is multiple-choice but options array is empty or missing',
          });
        } else {
          q.options.forEach((opt: any, oIdx: number) => {
            testKatex(opt.text, file, q.id, `option[${oIdx}]`);
            if (opt.imageUrl && !verifyImagePath(opt.imageUrl)) {
              stats.missingImageFiles.push({
                examFile: file,
                questionId: q.id,
                imageUrl: opt.imageUrl,
              });
            }
          });
        }
      }

      // 3. KaTeX in Explanation
      if (q.explanation) {
        testKatex(q.explanation, file, q.id, 'explanation');
      }

      // 4. Image existence verification
      if (q.imageUrl) {
        if (!verifyImagePath(q.imageUrl)) {
          stats.missingImageFiles.push({
            examFile: file,
            questionId: q.id,
            imageUrl: q.imageUrl,
          });
        }
      }

      // 5. Unlinked figure text detection (mentions figure but has no image)
      const mentionsFigure = /hình (?:vẽ|bên|dưới|sau)|đồ thị bên/i.test(q.text || '');
      const hasImage = !!q.imageUrl || /!\[/.test(q.text || '') || !!q.diagram;
      if (mentionsFigure && !hasImage) {
        // Exclude generic phrases like "xác định hình dạng" or "hình thành"
        const isFalsePositive = /hình thành|hình dáng chung|tập hợp các điểm/i.test(q.text || '');
        if (!isFalsePositive) {
          stats.unlinkedFigureText.push({
            examFile: file,
            questionId: q.id,
            stem: (q.text || '').slice(0, 100),
          });
        }
      }
    });
  });

  if (hasPassage) {
    stats.passageClusters.passageExams.push(file);
  }
});

console.log('\n===== AUDIT COMPLETED =====');
console.log(`Total Exam Files: ${stats.totalExamFiles}`);
console.log(`Total Questions across all exams: ${stats.totalQuestions}`);
console.log('Exams by Category:', stats.byCategory);
console.log('Questions by Type:', stats.questionsByType);
console.log(`Total KaTeX fatal errors: ${stats.katexErrors.length}`);
console.log(`Total missing image files (404 on disk): ${stats.missingImageFiles.length}`);
console.log(`Questions mentioning figure without imageUrl: ${stats.unlinkedFigureText.length}`);
console.log(`Invalid options: ${stats.invalidOptions.length}`);
console.log(`Total reading passage clusters: ${stats.passageClusters.totalPassages}`);

fs.writeFileSync(
  'E:/testcapture/all_exams_deep_audit_result.json',
  JSON.stringify(stats, null, 2),
  'utf8'
);
console.log('Results written to E:/testcapture/all_exams_deep_audit_result.json');
