import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const KNOWN_IMAGE_SUBDIRS_REGEX = /^\/?images\/(vip|emp_dl|svg|lessons|editorial)(?=\/|$)(.*)$/i;
const IMAGE_EXTENSION_REGEX = /\.(?:png|jpe?g|webp|gif|svg|avif|bmp)$/i;

/**
 * Normalizes image paths so relative paths like "Images/fig.png",
 * backslashes, or lowercase "/images/vip/..." always resolve cleanly
 * from the site root with Linux/Vercel-safe "/Images/" casing.
 */
export function normalizeImageSrc(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (/^data:/i.test(trimmed) || /^blob:/i.test(trimmed)) {
    return trimmed;
  }

  const slashNormalized = trimmed.replace(/\\/g, "/");
  if (slashNormalized.startsWith("//")) {
    return "";
  }

  if (/^https?:\/\//i.test(slashNormalized)) {
    return slashNormalized;
  }

  const knownSubdirMatch = slashNormalized.match(KNOWN_IMAGE_SUBDIRS_REGEX);
  if (knownSubdirMatch) {
    const subdir = knownSubdirMatch[1].toLowerCase();
    const rest = knownSubdirMatch[2] || "";
    return `/Images/${subdir}${rest}`;
  }

  if (slashNormalized.startsWith("/")) {
    return slashNormalized;
  }

  return `/${slashNormalized}`;
}

/**
 * Validates that an image src is an actual renderable URL/path and not an
 * unresolved placeholder token (such as "figure_1" or "placeholder") or
 * unsafe protocol-relative / non-image URI scheme.
 */
export function isRenderableImageSrc(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  const slashNormalized = trimmed.replace(/\\/g, "/");
  if (slashNormalized.startsWith("//")) return false;

  const schemeMatch = slashNormalized.match(/^([a-z][a-z0-9+.-]*):/i);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    if (scheme === "http" || scheme === "https") {
      try {
        const parsed = new URL(slashNormalized);
        return Boolean(parsed.hostname);
      } catch {
        return false;
      }
    }
    if (scheme === "data") {
      return /^data:image\/[a-z0-9.+-]+(?:;[^,]*)?,/i.test(trimmed);
    }
    if (scheme === "blob") {
      return /^blob:\S+/i.test(trimmed);
    }
    return false;
  }

  const normalized = normalizeImageSrc(slashNormalized);
  if (!normalized || normalized.startsWith("//")) return false;

  const withoutQueryOrHash = normalized.split("?")[0].split("#")[0].trim();
  if (!withoutQueryOrHash || withoutQueryOrHash === "/" || withoutQueryOrHash.endsWith("/")) {
    return false;
  }

  const relativePath = withoutQueryOrHash.replace(/^\/+/, "");
  if (!relativePath) return false;

  const hasSubdirSlash = relativePath.includes("/");
  const hasImageExtension = IMAGE_EXTENSION_REGEX.test(relativePath);

  return hasSubdirSlash || hasImageExtension;
}
