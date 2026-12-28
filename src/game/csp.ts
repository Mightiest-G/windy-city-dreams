/**
 * Content-Security-Policy (playtest-4), shared by the SSR middleware
 * (src/start.ts) and public/_headers for Cloudflare Pages static responses.
 * Keep the two copies identical — scripts/playtest4-fixes.test.mjs asserts it.
 * No frame-ancestors: the game is legitimately embedded by preview hosts.
 * 'unsafe-inline' script/style: TanStack hydration + inline styles.
 * 'wasm-unsafe-eval': the meshopt GLB decoder. R2 origin: models/art/audio.
 */
export const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; " +
  "style-src 'self' 'unsafe-inline'; font-src 'self' https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; " +
  "img-src 'self' data: blob: https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; " +
  "media-src 'self' blob: https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; " +
  "connect-src 'self' https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; " +
  "worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; " +
  "base-uri 'self'; form-action 'self'";
