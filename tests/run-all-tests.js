const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const testsDir = __dirname;
const files = fs.readdirSync(testsDir)
  .filter(f => f.endsWith(".test.js"))
  .sort();

console.log(`Discovered ${files.length} test suites in ${testsDir}\n`);

let passed = 0;
let failed = 0;
const failures = [];

for (const file of files) {
  const filePath = path.join(testsDir, file);
  process.stdout.write(`Testing ${file.padEnd(45, " ")} `);
  try {
    const stdout = execSync(`node "${filePath}"`, {
      cwd: path.join(__dirname, ".."),
      stdio: "pipe",
      timeout: 180000
    });
    console.log("✓ PASS");
    passed++;
  } catch (err) {
    console.log("✗ FAIL");
    failed++;
    failures.push({
      file,
      stdout: err.stdout ? err.stdout.toString() : "",
      stderr: err.stderr ? err.stderr.toString() : "",
      error: err.message
    });
  }
}

console.log("\n========================================================");
console.log(`TEST RUN RESULTS: ${passed} PASSED, ${failed} FAILED (TOTAL: ${files.length})`);
console.log("========================================================\n");

if (failures.length > 0) {
  console.log("DETAILED FAILURE REPORT:");
  failures.forEach(f => {
    console.log(`\n--- [FAILED] ${f.file} ---`);
    if (f.stderr) console.error(f.stderr.trim());
    if (f.stdout) console.log(f.stdout.trim());
  });
  process.exit(1);
} else {
  console.log("ALL TESTS COMPLETED SUCCESSFULLY WITH ZERO ERRORS.");
  process.exit(0);
}
