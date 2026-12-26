// GM batch 4, tasks 212-213: mid-arc canon prose extraction + verbatim checker.
//
// Source of truth (read-only, never edited here):
//   docs/story/wcd_home_and_midarc_prose_ranges.md  Part 3 index (scenes 77-216)
//   docs/story/WCD_Story_Prose.txt                  verbatim prose (BOM tolerated)
//
// API:
//   parseMidarcRanges()          -> Map<scene, {scene, act, title, ranges, focus, note}>
//                                   ranges: [[startLine, endLine], ...] (1-based, inclusive;
//                                   two-section scenes like 139/204 keep both ranges, in
//                                   prose order; one-line scenes like 148/200/213 are [n, n]).
//   proseForScene(scene)         -> [{srcLine, text}] exact non-blank, non-"***" prose
//                                   lines for the scene's range(s), in file order.
//   rowsForScene(scene, opts?)   -> [{speaker, text, srcLine}] one row per prose paragraph,
//                                   homeChain/act2.gen pattern. Text is verbatim except an
//                                   explicit `Name: "..."` label, which moves to `speaker`
//                                   (the quoted remainder is still a verbatim substring).
//   normalizeQuotes(s)           -> curly/straight quote + whitespace normalization.
//   verbatimFailures(scene, lines) -> [{text, srcLine?}] lines NOT a substring of the
//                                   scene's prose range after quote normalization.
//   assertVerbatim(scene, lines) -> throws listing every failure (task 213 checker:
//                                   fails if any wired Acts III-VIII line is not verbatim).
//
// Speaker attribution (labels only; no prose is invented or altered):
//   1. explicit `Name: "..."` prefix          -> that name
//   2. paragraph with no quotation marks      -> "Alex" (first-person narrator)
//   3. dialogue tag `I said/asked/repeated..` -> "Alex"; `she/he said/muttered/..` -> other
//   4. vocative ", Alex" inside the quote     -> other; vocative naming `other` -> "Alex"
//   5. otherwise dialogue turns alternate Alex <-> other, first turn = other
//      (narration and explicit-label texts do not consume a turn)
//   `other` defaults to the Part 3 v2 focus name, else SCENE_OTHER below, else opts.other.
//   SPEAKER_OVERRIDES pins the few paragraphs context decides but the rules cannot
//   (Alexa's unnamed lines in 81/82; Jess 166 lines where the same speaker continues
//   across a narration beat). Ranges-doc guidance: attribute from context only where
//   the prose/title names them; do not add speaker names into the text.
//
// Known divergence from the wired home chains (content.ts homeChain): row TEXT and
// order reproduce amber_home/sarah_home/lily_home/jess_home exactly (tested in
// scripts/batch4-act3.test.mjs), but a few wired speaker labels contradict their own
// dialogue tags (e.g. Lily L5099 "Just trying to help where I can, I guess." is Alex's
// reply; Jess L6413/L6419/L6449/L6461 are tagged "I said"). rowsForScene follows the
// tags, so those labels differ from the wired chain on purpose; parent may align
// content.ts when integrating. No other home-gate label differs.
import { readFileSync } from "node:fs";

const RANGES_URL = new URL("../docs/story/wcd_home_and_midarc_prose_ranges.md", import.meta.url);
const PROSE_URL = new URL("../docs/story/WCD_Story_Prose.txt", import.meta.url);

// Scenes whose non-Alex speaker the v2 focus column does not name.
export const SCENE_OTHER = { 81: "Alexa", 82: "Mom" };

// srcLine -> speaker, context-pinned (see header). 81 L3515: "her response" (L3521)
// is Alexa, the voice of the surrounding nights; 82 L3530 "your fan club" is Alexa
// before the explicit texts and Mom; 166 L6425/L6450 continue Alex/Jess across beats.
export const SPEAKER_OVERRIDES = {
  81: { 3515: "Alexa" },
  82: { 3530: "Alexa" },
  87: { 3686: "Alex", 3692: "Riley" },
  91: { 3809: "Announcer" },
  92: { 3830: "Alex", 3839: "Jess" },
  95: { 3896: "Alex", 3899: "Olivia", 3905: "Alex", 3914: "Olivia", 3917: "Alex" },
  98: { 3962: "Amber" },
  99: { 3980: "Alex", 3998: "Riley" },
  100: { 4037: "Alexa" },
  166: { 6425: "Alex", 6450: "Jess" },
};

// Home-gate scenes (Part 3) and their wired content.ts chain node ids.
export const HOME_GATES = { 83: "amber_home", 93: "sarah_home", 134: "lily_home", 166: "jess_home" };

let rangesCache = null;
let proseCache = null;

export function parseMidarcRanges() {
  if (rangesCache) return rangesCache;
  const md = readFileSync(RANGES_URL, "utf8");
  const part3 = md.split(/^## Part 3 .*$/m)[1]?.split(/^## Part 4 .*$/m)[0];
  if (!part3) throw new Error("midarc-prose: Part 3 index not found in ranges doc");
  const out = new Map();
  for (const line of part3.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const scene = Number(cells[0]);
    if (!Number.isInteger(scene) || cells.length < 7) continue; // header/separator rows
    const ranges = [...cells[3].matchAll(/L(\d+)(?:\s*-\s*L(\d+))?/g)].map((m) => [
      Number(m[1]),
      Number(m[2] ?? m[1]),
    ]);
    if (!ranges.length) throw new Error(`midarc-prose: scene ${scene} has no prose range`);
    const focus = cells[5].match(/^([A-Z][a-z]+)(?:,| \/)/)?.[1] ?? null;
    out.set(scene, { scene, act: cells[1], title: cells[2], ranges, focus, note: cells[6] });
  }
  if (!out.size) throw new Error("midarc-prose: no Part 3 rows parsed");
  rangesCache = out;
  return out;
}

function proseLines() {
  // splitlines semantics: strip a UTF-8 BOM so line 1 matches the ranges doc.
  proseCache ??= readFileSync(PROSE_URL, "utf8").replace(/^﻿/, "").split(/\r?\n/);
  return proseCache;
}

export function sceneRange(scene) {
  const row = parseMidarcRanges().get(scene);
  if (!row) throw new Error(`midarc-prose: scene ${scene} not in Part 3 index (77-216)`);
  return row;
}

export function proseForScene(scene) {
  const { ranges } = sceneRange(scene);
  const all = proseLines();
  const out = [];
  for (const [a, b] of ranges) {
    for (let n = a; n <= b; n++) {
      const text = all[n - 1];
      if (text === undefined) throw new Error(`midarc-prose: scene ${scene} L${n} past end of prose file`);
      if (text.trim() && text.trim() !== "***") out.push({ srcLine: n, text });
    }
  }
  return out;
}

const QUOTE_RE = /["“”]/;
const EXPLICIT_RE = /^([A-Z][A-Za-z]+):\s*(["“].*)$/;
const ALEX_TAG_RE = /\bI (?:said|asked|repeated|replied|muttered|whispered|added|continued)\b/;
const OTHER_TAG_RE = /\b(?:she|he) (?:said|asked|muttered|whispered|replied|added|continued)\b/i;

export function rowsForScene(scene, opts = {}) {
  const row = sceneRange(scene);
  const other = opts.other ?? SCENE_OTHER[scene] ?? row.focus ?? "Alexa";
  const overrides = SPEAKER_OVERRIDES[scene] ?? {};
  let lastDialogue = null; // last non-explicit quoted speaker, for turn alternation
  return proseForScene(scene).map(({ srcLine, text }) => {
    const explicit = text.match(EXPLICIT_RE);
    if (explicit) return { speaker: explicit[1], text: explicit[2], srcLine };
    if (!QUOTE_RE.test(text)) return { speaker: "Alex", text, srcLine };
    let speaker = overrides[srcLine];
    if (!speaker) {
      const quoted = text.match(/["“]([^"”]*)["”]/)?.[1] ?? "";
      if (ALEX_TAG_RE.test(text) && !OTHER_TAG_RE.test(text)) speaker = "Alex";
      else if (OTHER_TAG_RE.test(text) && !ALEX_TAG_RE.test(text)) speaker = other;
      else if (/(?:^|,\s)Alex[.!?…]?\s*$/.test(quoted.trim()) || /,\sAlex\b/.test(quoted)) speaker = other;
      else if (other !== "Alex" && new RegExp(`(?:^|,\\s)${other}(?:[.!?…]|\\s*$)`).test(quoted.trim())) speaker = "Alex";
      else speaker = lastDialogue && lastDialogue !== "Alex" ? "Alex" : other;
    }
    lastDialogue = speaker;
    return { speaker, text, srcLine };
  });
}

export function normalizeQuotes(s) {
  return s
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** lines: strings or {text, srcLine?} rows. Returns the non-verbatim ones. */
export function verbatimFailures(scene, lines) {
  const haystack = normalizeQuotes(proseForScene(scene).map((l) => l.text).join("\n"));
  return lines
    .map((l) => (typeof l === "string" ? { text: l } : l))
    .filter((l) => !haystack.includes(normalizeQuotes(l.text)));
}

export function assertVerbatim(scene, lines) {
  const bad = verbatimFailures(scene, lines);
  if (bad.length) {
    throw new Error(
      `scene ${scene}: ${bad.length} non-verbatim line(s):\n` +
        bad.map((l) => `  ${l.srcLine ? `L${l.srcLine}: ` : ""}${l.text}`).join("\n"),
    );
  }
}
