const { createClient } = require('@libsql/client');
const fs = require('fs');
const path = require('path');

const env = fs.readFileSync('E:/hsa-practice-platform/.env.local', 'utf8');
const urlMatch = env.match(/TURSO_DATABASE_URL=([^\r\n]+)/);
const tokenMatch = env.match(/TURSO_AUTH_TOKEN=([^\r\n]+)/);

if (!urlMatch || !tokenMatch) {
  console.error('Missing Turso config in .env.local');
  process.exit(1);
}

const client = createClient({
  url: urlMatch[1].trim(),
  authToken: tokenMatch[1].trim()
});

function numIdKey(qid) {
  const m = String(qid || '').match(/(\d+)$/);
  return m ? parseInt(m[1], 10) : 999999;
}

async function initSchema() {
  console.log('--- Initializing studio_questions table in Turso ---');
  await client.batch([
    `CREATE TABLE IF NOT EXISTS studio_questions (
      id TEXT PRIMARY KEY,
      num_id INTEGER NOT NULL DEFAULT 999999,
      book TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL,
      category TEXT,
      category_name TEXT,
      subcategory TEXT,
      subcategory_title TEXT,
      passage TEXT,
      question TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'trắc nghiệm',
      options TEXT,
      answer TEXT,
      solution TEXT,
      images TEXT,
      solution_images TEXT,
      existing_answer_hint TEXT,
      is_flagged INTEGER DEFAULT 0,
      raw_data TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE INDEX IF NOT EXISTS idx_studio_book_subj_stat ON studio_questions(book, subject, status)`,
    `CREATE INDEX IF NOT EXISTS idx_studio_status ON studio_questions(status)`,
    `CREATE INDEX IF NOT EXISTS idx_studio_num_id ON studio_questions(num_id)`
  ], 'write');
  console.log('Schema initialized successfully.');
}

async function seedData() {
  const base = 'E:/testcapture/QII_PDF_EXTRACTOR/Output';
  const books = ['EMP', 'PME'];
  const questionsToInsert = [];

  for (const b of books) {
    for (const st of ['Ready_For_Web', 'Needs_Solution_Processing', 'Flagged_Review']) {
      const stDir = path.join(base, b, st);
      if (!fs.existsSync(stDir)) continue;

      for (const subj of fs.readdirSync(stDir)) {
        const subjDir = path.join(stDir, subj);
        if (!fs.statSync(subjDir).isDirectory()) continue;

        for (const qf of fs.readdirSync(subjDir)) {
          if (qf.endsWith('.json') && qf.startsWith('B')) {
            try {
              const fullPath = path.join(subjDir, qf);
              const d = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
              if (!d.id) continue;

              const isFlagged = (st === 'Flagged_Review' || Boolean(d._flagged)) ? 1 : 0;
              const images = (d._images || []).map(im => path.basename(im));
              const solImages = (d._solution_images || []).map(im => path.basename(im));

              questionsToInsert.push({
                id: d.id,
                num_id: numIdKey(d.id),
                book: b,
                subject: subj,
                status: isFlagged ? 'Flagged_Review' : st,
                category: d.category || 'Khac',
                category_name: d.category_name || d.category || 'Khác',
                subcategory: d.subcategory || '',
                subcategory_title: d.subcategory_title || d.subcategory || '',
                passage: d.passage || null,
                question: d.question || '',
                type: d.type || (d.options && d.options.length ? 'trắc nghiệm' : 'điền khuyết'),
                options: d.options ? JSON.stringify(d.options) : '[]',
                answer: d.answer || '',
                solution: d.solution || '',
                images: JSON.stringify(images),
                solution_images: JSON.stringify(solImages),
                existing_answer_hint: d.existing_answer_hint || null,
                is_flagged: isFlagged,
                raw_data: JSON.stringify(d),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              });
            } catch (err) {
              console.error(`Error reading ${qf}:`, err);
            }
          }
        }
      }
    }
  }

  console.log(`Found ${questionsToInsert.length} questions to seed into Turso.`);

  // Batch insert into Turso (chunks of 40)
  const CHUNK_SIZE = 40;
  let inserted = 0;

  for (let i = 0; i < questionsToInsert.length; i += CHUNK_SIZE) {
    const chunk = questionsToInsert.slice(i, i + CHUNK_SIZE);
    const statements = chunk.map(q => ({
      sql: `INSERT INTO studio_questions (
        id, num_id, book, subject, status, category, category_name, subcategory, subcategory_title,
        passage, question, type, options, answer, solution, images, solution_images,
        existing_answer_hint, is_flagged, raw_data, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        num_id = excluded.num_id,
        book = excluded.book,
        subject = excluded.subject,
        status = excluded.status,
        category = excluded.category,
        category_name = excluded.category_name,
        subcategory = excluded.subcategory,
        subcategory_title = excluded.subcategory_title,
        passage = excluded.passage,
        question = excluded.question,
        type = excluded.type,
        options = excluded.options,
        answer = excluded.answer,
        solution = excluded.solution,
        images = excluded.images,
        solution_images = excluded.solution_images,
        existing_answer_hint = excluded.existing_answer_hint,
        is_flagged = excluded.is_flagged,
        raw_data = excluded.raw_data,
        updated_at = excluded.updated_at`,
      args: [
        q.id, q.num_id, q.book, q.subject, q.status, q.category, q.category_name, q.subcategory, q.subcategory_title,
        q.passage, q.question, q.type, q.options, q.answer, q.solution, q.images, q.solution_images,
        q.existing_answer_hint, q.is_flagged, q.raw_data, q.created_at, q.updated_at
      ]
    }));

    await client.batch(statements, 'write');
    inserted += chunk.length;
    process.stdout.write(`\rSeeded ${inserted}/${questionsToInsert.length} questions into Turso...`);
  }

  console.log('\n\n--- Seeding Complete! Verifying counts in Turso: ---');
  const countRes = await client.execute('SELECT status, COUNT(*) as cnt FROM studio_questions GROUP BY status');
  console.table(countRes.rows);

  const totalRes = await client.execute('SELECT COUNT(*) as total FROM studio_questions');
  console.log('Total rows in studio_questions:', totalRes.rows[0].total);
}

async function main() {
  await initSchema();
  await seedData();
}

main().catch(console.error);
