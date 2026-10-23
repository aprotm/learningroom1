const fs = require("fs");
const path = require("path");
const { createClient } = require("@libsql/client");

const TURSO_URL = process.env.TURSO_DATABASE_URL || "libsql://hsaroom-aprotm.aws-ap-northeast-1.turso.io";
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN || "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTExMjE5NjksImlkIjoiMDFhMTA3MjYtMzAwMS03MmY0LTgwOWEtOGJmODMwMmM0N2YyIiwia2lkIjoidzBDNUJiSlQ3Y25LNlpGMUdnX1MybFc4TjJJXzhocTN0Tl94N3NJdW1jSSIsInJpZCI6ImEwZjc4N2E1LTJmMTItNDMwMy05M2NkLWI4ZmU1YTQ4OTYyYiJ9.zZ6By1-d2z7SntHC8hyT-tXmpRnK4vJRnrK3FH0TPcU54afQfQ-xfG_13p1YP9bsHceS45QzZpIZlsqtiK-vCw";

const LOCAL_EMP_DIR = "E:\\testcapture\\QII_PDF_EXTRACTOR\\Output\\EMP";
const FALLBACK_DB_PATH = path.join(__dirname, "..", "src", "data", "db", "studio_questions.json");

async function syncCloudToLocal() {
  console.log("==================================================================");
  console.log("  HSAROOM STUDIO: ĐỒNG BỘ TIẾN ĐỘ TỪ TURSO CLOUD VỀ MÁY LOCAL");
  console.log("==================================================================");
  console.log(`📡 Đang kết nối tới Turso Cloud: ${TURSO_URL}...`);

  const client = createClient({
    url: TURSO_URL,
    authToken: TURSO_TOKEN,
  });

  // 1. Fetch all questions from Turso
  const result = await client.execute({
    sql: "SELECT id, status, answer, solution, is_flagged, updated_at FROM studio_questions",
    args: [],
  });

  const cloudQuestions = result.rows;
  console.log(`✓ Lấy thành công ${cloudQuestions.length} câu hỏi từ Turso Cloud.`);

  // Map cloud by id
  const cloudMap = new Map();
  let cloudReadyCount = 0;
  let cloudFlaggedCount = 0;
  let cloudNeedsCount = 0;

  for (const q of cloudQuestions) {
    const id = String(q.id);
    cloudMap.set(id, q);
    if (q.status === "Ready_For_Web") cloudReadyCount++;
    else if (q.status === "Flagged_Review") cloudFlaggedCount++;
    else cloudNeedsCount++;
  }

  console.log(`  - Ready_For_Web trên Cloud: ${cloudReadyCount}`);
  console.log(`  - Needs_Solution trên Cloud: ${cloudNeedsCount}`);
  console.log(`  - Flagged_Review trên Cloud: ${cloudFlaggedCount}`);

  if (!fs.existsSync(LOCAL_EMP_DIR)) {
    console.warn(`⚠️ Thư mục local EMP không tồn tại tại: ${LOCAL_EMP_DIR}`);
    return;
  }

  // 2. Scan all JSON files in local EMP directory
  console.log(`\n🔍 Đang quét cấu trúc file local tại ${LOCAL_EMP_DIR}...`);
  const folders = ["Needs_Solution_Processing", "Ready_For_Web", "Flagged_Review"];

  function getAllJsonFiles(dir) {
    let files = [];
    if (!fs.existsSync(dir)) return files;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        files = files.concat(getAllJsonFiles(full));
      } else if (ent.name.endsWith(".json")) {
        files.push(full);
      }
    }
    return files;
  }

  let totalLocalFiles = 0;
  let updatedFilesCount = 0;
  let movedToReadyCount = 0;
  let movedToFlaggedCount = 0;

  // Track map of id -> file path
  const localFileMap = new Map();
  for (const folder of folders) {
    const folderPath = path.join(LOCAL_EMP_DIR, folder);
    const files = getAllJsonFiles(folderPath);
    totalLocalFiles += files.length;
    for (const file of files) {
      const id = path.basename(file, ".json");
      localFileMap.set(id, { path: file, folder });
    }
  }

  console.log(`✓ Tìm thấy ${totalLocalFiles} file JSON trong các thư mục local.`);

  // 3. Sync differences
  for (const [id, localInfo] of localFileMap.entries()) {
    const cloudItem = cloudMap.get(id);
    if (!cloudItem) continue;

    let localData;
    try {
      localData = JSON.parse(fs.readFileSync(localInfo.path, "utf8"));
    } catch (e) {
      continue;
    }

    const cloudAns = String(cloudItem.answer || "").trim();
    const cloudSol = String(cloudItem.solution || "").trim();
    const cloudStatus = String(cloudItem.status);
    const localAns = String(localData.answer || "").trim();
    const localSol = String(localData.solution || "").trim();

    let isModified = false;

    // Check if cloud has newer/longer solution or different answer
    if (cloudSol && cloudSol !== localSol) {
      localData.solution = cloudSol;
      isModified = true;
    }
    if (cloudAns && cloudAns !== localAns) {
      localData.answer = cloudAns;
      isModified = true;
    }

    // Determine target folder
    let targetFolder = localInfo.folder;
    if (cloudStatus === "Ready_For_Web" && localInfo.folder !== "Ready_For_Web") {
      targetFolder = "Ready_For_Web";
    } else if (cloudStatus === "Flagged_Review" && localInfo.folder !== "Flagged_Review") {
      targetFolder = "Flagged_Review";
    }

    // If folder changed, move file
    if (targetFolder !== localInfo.folder) {
      const oldPath = localInfo.path;
      // construct new path retaining subfolder (e.g. Tu_Duy_Dinh_Luong)
      const relativeSubpath = path.relative(path.join(LOCAL_EMP_DIR, localInfo.folder), oldPath);
      const newPath = path.join(LOCAL_EMP_DIR, targetFolder, relativeSubpath);

      fs.mkdirSync(path.dirname(newPath), { recursive: true });
      fs.writeFileSync(newPath, JSON.stringify(localData, null, 2), "utf8");
      fs.unlinkSync(oldPath);

      if (targetFolder === "Ready_For_Web") movedToReadyCount++;
      if (targetFolder === "Flagged_Review") movedToFlaggedCount++;
      updatedFilesCount++;
    } else if (isModified) {
      fs.writeFileSync(localInfo.path, JSON.stringify(localData, null, 2), "utf8");
      updatedFilesCount++;
    }
  }

  // 4. Update fallback json backup in chunks
  try {
    const CHUNK_SIZE = 300;
    let allRows = [];
    let offset = 0;
    while (true) {
      const chunkRes = await client.execute({
        sql: `SELECT * FROM studio_questions ORDER BY num_id ASC LIMIT ${CHUNK_SIZE} OFFSET ${offset}`,
        args: [],
      });
      if (chunkRes.rows.length === 0) break;
      allRows = allRows.concat(chunkRes.rows);
      offset += CHUNK_SIZE;
      if (chunkRes.rows.length < CHUNK_SIZE) break;
    }

    if (allRows.length > 0) {
      const formatted = allRows.map((r) => ({
        ...r,
        options: typeof r.options === "string" ? JSON.parse(r.options || "[]") : r.options,
        images: typeof r.images === "string" ? JSON.parse(r.images || "[]") : r.images,
        solution_images:
          typeof r.solution_images === "string" ? JSON.parse(r.solution_images || "[]") : r.solution_images,
        is_flagged: Boolean(r.is_flagged),
      }));
      fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(formatted, null, 2), "utf8");
      console.log(`✓ Đã cập nhật file dự phòng offline studio_questions.json (${formatted.length} câu).`);
    }
  } catch (err) {
    console.warn("Không thể cập nhật fallback studio_questions.json:", err.message);
  }

  console.log("\n==================================================================");
  console.log("  KẾT QUẢ ĐỒNG BỘ TỪ CLOUD VỀ MÁY NHÀ THÀNH CÔNG:");
  console.log(`  - Tổng số file cập nhật nội dung: ${updatedFilesCount}`);
  console.log(`  - Số file tự động chuyển sang Ready_For_Web: ${movedToReadyCount}`);
  console.log(`  - Số file tự động chuyển sang Flagged_Review: ${movedToFlaggedCount}`);
  console.log("==================================================================\n");
}

syncCloudToLocal().catch((err) => {
  console.error("❌ Lỗi đồng bộ:", err);
  process.exit(1);
});
