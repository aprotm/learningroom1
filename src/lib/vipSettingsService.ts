import fs from "fs";
import path from "path";
import { tursoDb, isTursoActive } from "./turso";
import {
  DEFAULT_VIP_BANK_SETTINGS,
  VIP_SETTINGS_KEY,
  VipBankSettings,
  parseVipBankSettings,
} from "./vipBankPolicy";

const SETTINGS_FILE = path.join(process.cwd(), "src", "data", "db", "app_settings.json");
const CACHE_TTL_MS = 10_000;

let cachedSettings: VipBankSettings | null = null;
let cachedAt = 0;

function readLocalSettings(): Record<string, unknown> {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return parsed as Record<string, unknown>;
      }
    }
  } catch (err) {
    console.warn("[VIP_SETTINGS] Failed to read local app_settings.json:", err);
  }
  return {};
}

function writeLocalSettings(settings: VipBankSettings): void {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return;
  }
  try {
    const dir = path.dirname(SETTINGS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const existing = readLocalSettings();
    existing[VIP_SETTINGS_KEY] = settings;
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(existing, null, 2), "utf-8");
  } catch (err) {
    console.warn("[VIP_SETTINGS] Cannot write local app_settings.json:", err);
  }
}

/**
 * Retrieve global Admin-managed VIP Bank settings.
 * Prioritizes Turso Cloud for Vercel serverless consistency, with local JSON fallback.
 */
export async function getVipBankSettings(forceRefresh = false): Promise<VipBankSettings> {
  const now = Date.now();
  if (!forceRefresh && cachedSettings && now - cachedAt < CACHE_TTL_MS) {
    return cachedSettings;
  }

  if (isTursoActive()) {
    const remote = await tursoDb.getAppSetting<VipBankSettings>(VIP_SETTINGS_KEY);
    if (remote) {
      const parsed = parseVipBankSettings(remote);
      cachedSettings = parsed;
      cachedAt = now;
      return parsed;
    }
  }

  const localAll = readLocalSettings();
  if (localAll[VIP_SETTINGS_KEY]) {
    const parsed = parseVipBankSettings(localAll[VIP_SETTINGS_KEY]);
    cachedSettings = parsed;
    cachedAt = now;
    return parsed;
  }

  cachedSettings = { ...DEFAULT_VIP_BANK_SETTINGS };
  cachedAt = now;
  return cachedSettings;
}

/**
 * Persist updated VIP Bank settings to Turso Cloud and local storage.
 */
export async function updateVipBankSettings(
  updates: { allowVipInNormalExams: boolean },
  updatedBy?: string
): Promise<VipBankSettings> {
  const next: VipBankSettings = {
    allowVipInNormalExams: Boolean(updates.allowVipInNormalExams),
    updatedAt: new Date().toISOString(),
    updatedBy: updatedBy || "admin",
  };

  if (isTursoActive()) {
    await tursoDb.setAppSetting(VIP_SETTINGS_KEY, next);
  }

  writeLocalSettings(next);

  cachedSettings = next;
  cachedAt = Date.now();
  return next;
}
