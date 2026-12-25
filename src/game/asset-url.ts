/**
 * Publish-infra: models/art/audio live on Cloudflare R2, never in git or the published bundle
 * (vite.config.ts nitro ignore keeps public/models|art|audio out of .output). Game data keeps
 * site-relative paths ("/models/city/ind-a.glb"); every loader boundary resolves them through
 * assetUrl() so the same path is fetched from the R2 public bucket, which mirrors those paths.
 *
 * Override with VITE_WCD_ASSET_BASE (e.g. "" for a local public/ tree in dev, or another bucket).
 */
export const R2_ASSET_BASE = "https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev";

const envBase = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_WCD_ASSET_BASE;

/** Effective asset base, no trailing slash; "" means serve site-relative (local public/). */
export const ASSET_BASE = (envBase ?? R2_ASSET_BASE).replace(/\/+$/, "");

const R2_PREFIXES = ["/models/", "/art/", "/audio/"];

/**
 * Resolve a game asset path to its fetch URL. Absolute/data/blob URLs pass through untouched;
 * /models/, /art/ and /audio/ paths go to the R2 base; anything else stays site-relative.
 */
export function assetUrl(path: string): string {
  if (!path || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) return path;
  if (ASSET_BASE && R2_PREFIXES.some((prefix) => path.startsWith(prefix))) return ASSET_BASE + path;
  return path;
}
