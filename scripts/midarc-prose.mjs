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
export const SCENE_OTHER = { 81: "Alexa", 82: "Mom", 131: "Alexa" };

// srcLine -> speaker, context-pinned (see header). 81 L3515: "her response" (L3521)
// is Alexa, the voice of the surrounding nights; 82 L3530 "your fan club" is Alexa
// before the explicit texts and Mom; 166 L6425/L6450 continue Alex/Jess across beats.
export const SPEAKER_OVERRIDES = {
  81: { 3515: "Alexa" },
  82: { 3530: "Alexa" },
  87: { 3671: "Alexa", 3677: "Alexa", 3686: "Alex", 3692: "Riley", 3698: "Riley", 3701: "Alex" },
  91: { 3809: "Announcer" },
  92: { 3830: "Alex", 3839: "Jess" },
  95: { 3896: "Alex", 3899: "Olivia", 3905: "Alex", 3914: "Olivia", 3917: "Alex" },
  98: { 3962: "Amber", 3968: "Riley" },
  99: { 3980: "Alex", 3998: "Riley" },
  100: { 4037: "Alexa" },
  166: { 6425: "Alex", 6450: "Jess" },
  // GM 241-260 Act IV/V context pins (Future/Other Alex, false Mom, men,
  // three-party Olivia scene, Amber ultimatum opening, Alexa in 131).
  104: { 4094: "Alex", 4097: "Alexa" },
  107: { 4145: "Future Alex", 4151: "Alex", 4154: "Future Alex", 4160: "Alex", 4163: "Future Alex", 4169: "Alexa" },
  108: { 4178: "Future Alex", 4184: "Alex", 4190: "Alexa" },
  111: { 4259: "Other Alex", 4262: "Other Alex", 4268: "Alex" },
  113: { 4289: "Alex", 4298: "Alex" },
  114: { 4307: "Alex" },
  115: { 4313: "Amber", 4319: "Alexa", 4322: "Alex", 4325: "Alexa", 4334: "Alex", 4340: "Alex", 4346: "Mom", 4352: "Alexa" },
  116: { 4367: "Alex", 4373: "Alexa", 4376: "Alex", 4379: "Alexa", 4385: "Alex", 4397: "Alex", 4400: "Alexa", 4409: "Alex", 4415: "Alex" },
  117: { 4427: "Other Alex", 4430: "Alex", 4433: "Other Alex", 4439: "Alex", 4442: "Other Alex", 4448: "Alex", 4451: "Other Alex", 4454: "Alex", 4460: "Other Alex", 4466: "Alexa", 4469: "Alex", 4472: "Other Alex", 4478: "Other Alex", 4481: "Other Alex", 4484: "Other Alex", 4490: "Alex", 4499: "Alex", 4502: "Other Alex" },
  118: { 4508: "Alex", 4514: "Other Alex" },
  121: { 4568: "Anya", 4574: "Alex", 4580: "Anya", 4589: "Anya" },
  123: { 4616: "Olivia", 4619: "Man", 4625: "Man" },
  124: { 4631: "Alex", 4637: "Man", 4643: "Alex", 4649: "Man", 4652: "Alex", 4658: "Olivia", 4661: "Alex", 4667: "Olivia", 4673: "Man", 4679: "Olivia", 4682: "Alex", 4688: "Olivia" },
  125: { 4694: "Alex", 4703: "Olivia" },
  127: { 4757: "Alex", 4763: "Olivia", 4769: "Alex", 4775: "Olivia", 4784: "Olivia", 4787: "Alex", 4793: "Alex", 4799: "Olivia" },
  128: { 4853: "Amber", 4859: "Alex", 4862: "Alexa" },
  130: { 4889: "Alex", 4898: "Amber", 4901: "Alex", 4907: "Amber", 4910: "Alex", 4916: "Amber", 4922: "Alex", 4925: "Amber", 4931: "Alex", 4937: "Amber", 4940: "Alex", 4946: "Amber", 4952: "Alex", 4958: "Amber", 4961: "Alex", 4967: "Amber", 4973: "Alex" },
  131: { 4991: "Alexa", 5000: "Alex", 5003: "Alexa", 5009: "Alex", 5012: "Alexa", 5015: "Alex", 5018: "Alexa" },
  132: { 5027: "Lily", 5033: "Alex", 5039: "Lily", 5042: "Alex", 5045: "Lily", 5051: "Alex", 5060: "Alex", 5066: "Lily" },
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
const EXPLICIT_RE = /^([A-Z][A-Za-z]+(?: [A-Z][A-Za-z]+| \d+| \([^)]+\))?):\s*(["“].*)$/;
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
    // Narration paragraph that merely quotes a label/word (nameplate "CEO",
    // the word "Love") is Alex narrating, not a dialogue turn (241-260).
    if (!overrides[srcLine] && !/^[\u201c"]/.test(text.trimStart()) &&
        !ALEX_TAG_RE.test(text) && !OTHER_TAG_RE.test(text))
      return { speaker: "Alex", text, srcLine };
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
