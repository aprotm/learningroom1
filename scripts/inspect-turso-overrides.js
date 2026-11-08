const { createClient } = require('@libsql/client');
const fs = require('fs');
const path = require('path');

const envContent = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8');
const env = {};
for (const line of envContent.split('\n')) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1].trim()] = m[2].trim().replace(/^["']|["']$/g, '');
}

const client = createClient({
  url: env.TURSO_DATABASE_URL,
  authToken: env.TURSO_AUTH_TOKEN
});

async function main() {
  const res = await client.execute('SELECT id, isDeleted FROM exam_overrides WHERE isDeleted = 1');
  console.log('Deleted exams in Turso:', res.rows.map(r => r.id));
}

main().catch(console.error);
