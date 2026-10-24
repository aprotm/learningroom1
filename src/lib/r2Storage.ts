import { 
  S3Client, 
  PutObjectCommand, 
  DeleteObjectCommand, 
  ListObjectsV2Command,
  HeadObjectCommand 
} from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";

let r2Client: S3Client | null = null;

/**
 * Check if Cloudflare R2 credentials are fully configured
 */
export function isR2Configured(): boolean {
  return Boolean(
    process.env.CLOUDFLARE_R2_ACCOUNT_ID &&
    process.env.CLOUDFLARE_R2_ACCESS_KEY_ID &&
    process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY &&
    process.env.CLOUDFLARE_R2_BUCKET_NAME
  );
}

/**
 * Get or initialize the S3-compatible client for Cloudflare R2
 */
export function getR2Client(): S3Client | null {
  if (r2Client) return r2Client;
  if (!isR2Configured()) return null;

  try {
    const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID!;
    r2Client = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
      },
    });
    console.log("☁️ [CLOUDFLARE R2] Connected to R2 Object Storage (10GB Free Tier, Zero Egress Fee).");
    return r2Client;
  } catch (err) {
    console.error("❌ [CLOUDFLARE R2] Failed to initialize R2 client:", err);
    return null;
  }
}

export interface UploadResult {
  success: boolean;
  key: string;
  url: string;
  size: number;
  provider: "cloudflare_r2" | "local_fallback";
}

/**
 * Upload a buffer or file to Cloudflare R2 (or local fallback in dev mode)
 */
export async function uploadToStorage({
  buffer,
  key,
  contentType,
}: {
  buffer: Buffer | Uint8Array;
  key: string;
  contentType: string;
}): Promise<UploadResult> {
  const client = getR2Client();
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;
  const publicDomain = (process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || "").replace(/\/+$/, "");

  // Clean key (remove leading slash)
  const cleanKey = key.replace(/^\/+/, "");

  // 1. Cloudflare R2 Storage (10GB Free, 0đ Egress)
  if (client && bucketName) {
    try {
      await client.send(
        new PutObjectCommand({
          Bucket: bucketName,
          Key: cleanKey,
          Body: buffer,
          ContentType: contentType,
        })
      );

      const publicUrl = publicDomain 
        ? `${publicDomain}/${cleanKey}` 
        : `https://${bucketName}.${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${cleanKey}`;

      return {
        success: true,
        key: cleanKey,
        url: publicUrl,
        size: buffer.length,
        provider: "cloudflare_r2",
      };
    } catch (err) {
      console.error("❌ [CLOUDFLARE R2] Upload error:", err);
      throw err;
    }
  }

  // 2. Local Fallback (Development & Offline Testing)
  const uploadsDir = path.resolve(process.cwd(), "public", "uploads");
  const targetPath = path.resolve(uploadsDir, cleanKey);
  if (!targetPath.startsWith(uploadsDir + path.sep) && targetPath !== uploadsDir) {
    throw new Error("Invalid storage key: path traversal detected");
  }

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const targetDir = path.dirname(targetPath);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.writeFileSync(targetPath, buffer);
  return {
    success: true,
    key: cleanKey,
    url: `/uploads/${cleanKey}`,
    size: buffer.length,
    provider: "local_fallback",
  };
}

/**
 * Delete a file from Cloudflare R2 (or local fallback)
 */
export async function deleteFromStorage(key: string): Promise<boolean> {
  const cleanKey = key.replace(/^\/+/, "");
  const client = getR2Client();
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;

  if (client && bucketName) {
    try {
      await client.send(
        new DeleteObjectCommand({
          Bucket: bucketName,
          Key: cleanKey,
        })
      );
      return true;
    } catch (err) {
      console.error("❌ [CLOUDFLARE R2] Delete error:", err);
      return false;
    }
  }

  // Local fallback delete
  const uploadsDir = path.resolve(process.cwd(), "public", "uploads");
  const targetPath = path.resolve(uploadsDir, cleanKey);
  if (!targetPath.startsWith(uploadsDir + path.sep) && targetPath !== uploadsDir) {
    return false;
  }

  if (fs.existsSync(targetPath)) {
    try {
      fs.unlinkSync(targetPath);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * List files in Cloudflare R2 storage
 */
export async function listStorageObjects(prefix?: string): Promise<string[]> {
  const client = getR2Client();
  const bucketName = process.env.CLOUDFLARE_R2_BUCKET_NAME;

  if (client && bucketName) {
    try {
      const res = await client.send(
        new ListObjectsV2Command({
          Bucket: bucketName,
          Prefix: prefix,
          MaxKeys: 1000,
        })
      );
      return (res.Contents || []).map((c) => c.Key || "").filter(Boolean);
    } catch (err) {
      console.error("❌ [CLOUDFLARE R2] List error:", err);
      return [];
    }
  }

  // Local fallback listing
  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadsDir)) return [];

  function scanDir(dir: string, base = ""): string[] {
    let results: string[] = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const rel = base ? `${base}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        results = results.concat(scanDir(path.join(dir, entry.name), rel));
      } else {
        if (!prefix || rel.startsWith(prefix)) {
          results.push(rel);
        }
      }
    }
    return results;
  }

  return scanDir(uploadsDir);
}
