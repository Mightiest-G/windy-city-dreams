/**
 * Content-Security-Policy (playtest-5), shared by the SSR middleware
 * (src/start.ts) and public/_headers for Cloudflare Pages static responses.
 * Keep the two copies identical — scripts/playtest5-fixes.test.mjs asserts it.
 * frame-ancestors: self + the Grok preview hosts + localhost dev only
 * (playtest-4 allowed any site to embed/frame the game).
 * script 'unsafe-inline': TanStack's inline hydration stream script (its
 * content varies per route, so no stable hash; no nonce hook in the
 * framework) — the one inline allowance left, documented, not hidden.
 * style: elements are same-origin only; 'unsafe-inline' is reduced to
 * style-src-attr for React style props. font-src 'self': fonts are
 * same-origin /fonts/* since playtest-5. 'wasm-unsafe-eval': meshopt decoder.
 */
export const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self'; style-src-attr 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; media-src 'self' blob: https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; connect-src 'self' blob: https://pub-a669fd60237044f5adcf7d75c30f8eb2.r2.dev; worker-src 'self' blob:; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self' https://grok.com https://*.grok.com http://localhost:* http://127.0.0.1:*";
