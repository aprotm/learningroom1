/**
 * Cloudflare R2 Media & Assets Synchronization Script
 * 
 * Migrates local exam figures, geometry diagrams, and media from `public/Images/`
 * to Cloudflare R2 Object Storage (10GB Free Tier, Zero Egress Bandwidth Fee).
 * 
 * Usage:
 *   node scripts/syncImagesToR2.js
 *   node scripts/syncImagesToR2.js --dry-run
 */

const fs = require("fs");
const path = require("path");
const { S3Client, PutObjectCommand, HeadObjectCommand } = require("@aws-sdk/client-s3");

// Read .env.local if present
const envPath = path.join(__dirname, "..", ".env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || "";
      if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
      if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
      if (!process.env[key]) process.env[key] = value.trim();
    }
  });
}

const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;
const publicDomain = (process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || "").replace(/\/+$/, "");

const isDryRun = process.argv.includes("--dry-run");

const MIME_MAP = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

async function syncImages() {
  console.log("☁️  ===============================================================");
  console.log("☁️  CLOUDFLARE R2 ASSET SYNC (10GB FREE TIER, ZERO EGRESS CHARGES)");
  console.log("☁️  ===============================================================");

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    console.log("\n⚠️  Cloudflare R2 credentials are not set in environment or .env.local.");
    console.log("👉 Required environment variables:");
    console.log("   - CLOUDFLARE_R2_ACCOUNT_ID");
    console.log("   - CLOUDFLARE_R2_ACCESS_KEY_ID");
    console.log("   - CLOUDFLARE_R2_SECRET_ACCESS_KEY");
    console.log("   - CLOUDFLARE_R2_BUCKET_NAME");
    console.log("   - CLOUDFLARE_R2_PUBLIC_DOMAIN (Optional, e.g. https://pub-xxx.r2.dev)\n");

    console.log("ℹ️  Running in DRY-RUN mode to show files that would be uploaded:\n");
  }

  const client = (!accountId || !accessKeyId || !secretAccessKey || !bucketName)
    ? null
    : new S3Client({
        region: "auto",
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey },
      });

  const imagesDir = path.join(__dirname, "..", "public", "Images");
  if (!fs.existsSync(imagesDir)) {
    console.error("❌ Directory not found: public/Images");
    return;
  }

  const files = fs.readdirSync(imagesDir).filter((file) => {
    const ext = path.extname(file).toLowerCase();
    return Boolean(MIME_MAP[ext]);
  });

  console.log(`📁 Found ${files.length} media files in public/Images/\n`);

  let uploadedCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  let totalBytes = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const filePath = path.join(imagesDir, file);
    const stat = fs.statSync(filePath);
    const ext = path.extname(file).toLowerCase();
    const contentType = MIME_MAP[ext] || "application/octet-stream";
    const r2Key = `Images/${file}`;

    totalBytes += stat.size;

    if (!client || isDryRun) {
      if (i < 5 || i === files.length - 1) {
        console.log(`[DRY-RUN ${i + 1}/${files.length}] Would sync: ${r2Key} (${(stat.size / 1024).toFixed(1)} KB, ${contentType})`);
      } else if (i === 5) {
        console.log(`... and ${files.length - 6} more files`);
      }
      uploadedCount++;
      continue;
    }

    try {
      // Check if file already exists in R2
      let alreadyExists = false;
      try {
        await client.send(new HeadObjectCommand({ Bucket: bucketName, Key: r2Key }));
        alreadyExists = true;
      } catch (headErr) {
        // Not found is expected for new uploads
        alreadyExists = false;
      }

      if (alreadyExists) {
        skippedCount++;
        process.stdout.write(`⏭️ [${i + 1}/${files.length}] Already in R2: ${file}\r`);
        continue;
      }

      const fileBuffer = fs.readFileSync(filePath);
      await client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: r2Key,
          Body: fileBuffer,
          ContentType: contentType,
        })
      );

      uploadedCount++;
      process.stdout.write(`✅ [${i + 1}/${files.length}] Uploaded: ${file} (${(stat.size / 1024).toFixed(1)} KB)\r`);
    } catch (err) {
      failedCount++;
      console.error(`\n❌ Failed to upload ${file}:`, err.message);
    }
  }

  console.log("\n\n📊 SYNC SUMMARY:");
  console.log(`   - Total Files Inspected : ${files.length}`);
  console.log(`   - Uploaded / Ready      : ${uploadedCount}`);
  console.log(`   - Skipped (Identical)   : ${skippedCount}`);
  console.log(`   - Failed                : ${failedCount}`);
  console.log(`   - Total Data Size       : ${(totalBytes / (1024 * 1024)).toFixed(2)} MB`);

  if (publicDomain) {
    console.log(`\n🔗 Public Asset Base URL: ${publicDomain}/Images/`);
  } else if (bucketName && accountId) {
    console.log(`\n🔗 R2 Direct URL: https://${bucketName}.${accountId}.r2.cloudflarestorage.com/Images/`);
  }

  console.log("===============================================================\n");
}

syncImages().catch(console.error);
