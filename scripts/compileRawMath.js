#!/usr/bin/env node
"use strict";

/**
 * CLI Tool: Batch Mathematical Code Compiler
 * Scans question files (JSON), compiles raw math syntax into standard LaTeX,
 * and outputs dry-run diffs or persists changes with automatic backups.
 * 
 * Usage:
 *   node scripts/compileRawMath.js --file src/data/exams/dinh-luong-01.json --dry-run
 *   node scripts/compileRawMath.js --file src/data/exams/dinh-luong-01.json --write
 *   node scripts/compileRawMath.js --dir src/data/exams --dry-run
 *   node scripts/compileRawMath.js --all --dry-run
 */

const fs = require("fs");
const path = require("path");
const { compileMathInText, compileRawMathToLatex } = require("./mathCompiler.js");

// Parse command line arguments
const args = process.argv.slice(2);
const isDryRun = args.includes("--dry-run") || !args.includes("--write");
const isWrite = args.includes("--write");
const isAll = args.includes("--all");

let targetFile = null;
let targetDir = null;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--file" && args[i + 1]) {
    targetFile = args[i + 1];
    i++;
  } else if (args[i] === "--dir" && args[i + 1]) {
    targetDir = args[i + 1];
    i++;
  }
}

console.log("=================================================================");
console.log("  HSA MASTER — MATHEMATICAL CODE COMPILER ENGINE (CLI BATCH)    ");
console.log("=================================================================");
console.log(`Mode: ${isWrite ? "WRITE (Ghi đè file có backup)" : "DRY-RUN (Chỉ kiểm tra & hiển thị diff)"}`);

// Gather target files
const filesToProcess = [];

if (targetFile) {
  const resolved = path.resolve(process.cwd(), targetFile);
  if (fs.existsSync(resolved)) {
    filesToProcess.push(resolved);
  } else {
    console.error(`Error: File not found: ${targetFile}`);
    process.exit(1);
  }
} else if (targetDir) {
  const resolvedDir = path.resolve(process.cwd(), targetDir);
  if (fs.existsSync(resolvedDir)) {
    const list = fs.readdirSync(resolvedDir);
    for (const f of list) {
      if (f.endsWith(".json") && !f.includes(".backup.")) {
        filesToProcess.push(path.join(resolvedDir, f));
      }
    }
  } else {
    console.error(`Error: Directory not found: ${targetDir}`);
    process.exit(1);
  }
} else if (isAll) {
  // Process all exams + question_bank
  const examsDir = path.resolve(process.cwd(), "src/data/exams");
  if (fs.existsSync(examsDir)) {
    const list = fs.readdirSync(examsDir);
    for (const f of list) {
      if (f.endsWith(".json") && !f.includes(".backup.")) {
        filesToProcess.push(path.join(examsDir, f));
      }
    }
  }
  const qbPath = path.resolve(process.cwd(), "src/data/db/question_bank.json");
  if (fs.existsSync(qbPath)) {
    filesToProcess.push(qbPath);
  }
} else {
  // Default to sample exam for testing
  const defaultExam = path.resolve(process.cwd(), "src/data/exams/dinh-luong-01.json");
  if (fs.existsSync(defaultExam)) {
    filesToProcess.push(defaultExam);
  }
}

if (filesToProcess.length === 0) {
  console.log("No JSON files found to process.");
  process.exit(0);
}

console.log(`Found ${filesToProcess.length} file(s) to inspect.\n`);

let totalQuestionsScanned = 0;
let totalFieldsModified = 0;
const diffReport = [];

function processQuestion(q, fileRel) {
  let modified = false;
  totalQuestionsScanned++;

  // 1. Question Prompt Text
  if (q.text && typeof q.text === "string") {
    const compiled = compileMathInText(q.text);
    if (compiled !== q.text) {
      diffReport.push({
        file: fileRel,
        qId: q.id || `Q#${q.questionNumber || "?"}`,
        field: "text",
        before: q.text,
        after: compiled,
      });
      q.text = compiled;
      modified = true;
      totalFieldsModified++;
    }
  }

  // 2. Explanation Text
  if (q.explanation && typeof q.explanation === "string") {
    const compiled = compileMathInText(q.explanation);
    if (compiled !== q.explanation) {
      diffReport.push({
        file: fileRel,
        qId: q.id || `Q#${q.questionNumber || "?"}`,
        field: "explanation",
        before: q.explanation,
        after: compiled,
      });
      q.explanation = compiled;
      modified = true;
      totalFieldsModified++;
    }
  }

  // 3. Options Text
  if (Array.isArray(q.options)) {
    for (let i = 0; i < q.options.length; i++) {
      const opt = q.options[i];
      if (opt && opt.text && typeof opt.text === "string") {
        const compiled = compileMathInText(opt.text);
        if (compiled !== opt.text) {
          diffReport.push({
            file: fileRel,
            qId: q.id || `Q#${q.questionNumber || "?"}`,
            field: `options[${i}] (${opt.id || String.fromCharCode(65 + i)})`,
            before: opt.text,
            after: compiled,
          });
          opt.text = compiled;
          modified = true;
          totalFieldsModified++;
        }
      }
    }
  }

  return modified;
}

for (const filePath of filesToProcess) {
  const fileRel = path.relative(process.cwd(), filePath);
  try {
    const rawData = fs.readFileSync(filePath, "utf8");
    const json = JSON.parse(rawData);
    let fileModified = false;

    // Check if it's an Exam schema (has sections or questions)
    if (json.sections && Array.isArray(json.sections)) {
      for (const sec of json.sections) {
        if (sec.questions && Array.isArray(sec.questions)) {
          for (const q of sec.questions) {
            if (processQuestion(q, fileRel)) fileModified = true;
          }
        }
      }
    } else if (json.questions && Array.isArray(json.questions)) {
      for (const q of json.questions) {
        if (processQuestion(q, fileRel)) fileModified = true;
      }
    } else if (Array.isArray(json)) {
      // Question bank array
      for (const q of json) {
        if (processQuestion(q, fileRel)) fileModified = true;
      }
    } else if (typeof json === "object") {
      // Keyed question bank
      for (const key of Object.keys(json)) {
        const q = json[key];
        if (q && typeof q === "object") {
          if (processQuestion(q, fileRel)) fileModified = true;
        }
      }
    }

    if (fileModified && isWrite) {
      // Create backup file if not exists
      const backupPath = filePath.replace(/\.json$/, ".backup.json");
      if (!fs.existsSync(backupPath)) {
        fs.writeFileSync(backupPath, rawData, "utf8");
        console.log(` [BACKUP] Created: ${path.relative(process.cwd(), backupPath)}`);
      }
      fs.writeFileSync(filePath, JSON.stringify(json, null, 2), "utf8");
      console.log(` [UPDATED] Saved: ${fileRel}`);
    }
  } catch (err) {
    console.error(`Error processing ${fileRel}:`, err.message);
  }
}

console.log("\n-----------------------------------------------------------------");
console.log(`Total questions scanned: ${totalQuestionsScanned}`);
console.log(`Total mathematical fields modified / compiled: ${totalFieldsModified}`);
console.log("-----------------------------------------------------------------");

if (diffReport.length > 0) {
  console.log(`\nSample compilation diffs (Showing first ${Math.min(diffReport.length, 5)}):`);
  diffReport.slice(0, 5).forEach((d, idx) => {
    console.log(`\n[#${idx + 1}] File: ${d.file} | ${d.qId} (${d.field})`);
    console.log(`   BEFORE: ${d.before.slice(0, 100)}${d.before.length > 100 ? "..." : ""}`);
    console.log(`   AFTER : ${d.after.slice(0, 100)}${d.after.length > 100 ? "..." : ""}`);
  });
}

if (!isWrite && totalFieldsModified > 0) {
  console.log("\nTIP: Run with '--write' to persist these compilations to disk.");
} else if (isWrite) {
  console.log("\nSUCCESS: All changes written to disk safely with backups.");
}

console.log("=================================================================\n");
