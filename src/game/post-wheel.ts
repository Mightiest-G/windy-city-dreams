/**
 * Pre-321 A13: post-wheel pagination. The canon text is split for display
 * only — pages rejoin (single-space) to the whitespace-normalized original,
 * so no wording is edited, dropped, or duplicated. Speaker attribution is
 * carried by the dialogue card header on every page (overlay.tsx).
 */
export const POST_WHEEL_PAGE_CHARS = 420;

function splitLong(sentence: string, max: number): string[] {
  const out: string[] = [];
  let rest = sentence.trim();
  while (rest.length > max) {
    let cut = rest.lastIndexOf(", ", max);
    if (cut < max * 0.4) cut = rest.lastIndexOf(" ", max);
    if (cut <= 0) cut = max;
    out.push(rest.slice(0, cut + (rest[cut] === "," ? 1 : 0)).trim());
    rest = rest.slice(cut + 1).trim();
  }
  if (rest) out.push(rest);
  return out;
}

/** Split post-wheel text into display pages of whole sentences. */
export function paginatePostWheel(text: string, maxChars = POST_WHEEL_PAGE_CHARS): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const sentences = clean.match(/[^.!?…]+[.!?…]+["”']?|[^.!?…]+$/g) ?? [clean];
  const units = sentences.flatMap((s) => splitLong(s.trim(), maxChars)).filter(Boolean);
  const pages: string[] = [];
  let page = "";
  for (const unit of units) {
    if (page && page.length + 1 + unit.length > maxChars) {
      pages.push(page);
      page = unit;
    } else {
      page = page ? `${page} ${unit}` : unit;
    }
  }
  if (page) pages.push(page);
  return pages.length ? pages : [clean];
}

export type PostWheelPager = { page: number; pages: number; isFirst: boolean; isLast: boolean };
export function pagerState(page: number, pages: number): PostWheelPager {
  const clamped = Math.max(0, Math.min(page, Math.max(0, pages - 1)));
  return { page: clamped, pages, isFirst: clamped === 0, isLast: clamped >= pages - 1 };
}
export const pagerNext = (page: number, pages: number) => pagerState(page + 1, pages).page;
export const pagerPrev = (page: number, pages: number) => pagerState(page - 1, pages).page;
