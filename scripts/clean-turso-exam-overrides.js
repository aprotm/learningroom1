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
  const res = await client.execute('DELETE FROM exam_overrides');
  console.log('Cleared all exam_overrides in Turso. Rows affected:', res.rowsAffected);
}

main().catch(console.error);
