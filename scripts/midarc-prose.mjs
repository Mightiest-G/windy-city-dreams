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
export const SCENE_OTHER = { 81: "Alexa", 82: "Mom", 131: "Alexa",
  // GM 261-280 nightmare forms (focus column is blank for 180-190).
  180: "Riley", 181: "Anya", 182: "Amber", 184: "Lily", 185: "Jess", 187: "Sarah", 189: "Olivia" };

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
  98: { 3962: "Amber", 3968: "Voice" }, // A7: caller unnamed in prose (GAP, review queue)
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
  131: { 4991: "Alexa", 4997: "Alexa", 5000: "Alex", 5003: "Alexa", 5009: "Alex", 5012: "Alexa", 5015: "Alex", 5018: "Alexa" },
  132: { 5027: "Lily", 5033: "Alex", 5039: "Lily", 5042: "Alex", 5045: "Lily", 5051: "Alex", 5060: "Alex", 5066: "Lily" },
  // GM 261-280 context pins: narration+quote paragraphs whose dialogue tag
  // names the speaker (Lily/Olivia/man/Mom in 139-145, guards, Stefan, coach,
  // receptionist, message senders in 177, Alexa interjections in nightmares).
  138: { 5273: "Lily" },
  139: { 5420: "Lily", 5429: "Lily", 5435: "Lily", 5441: "Alex", 5450: "Alexa", 5456: "Alexa" },
  141: { 5489: "Lily", 5498: "Alex", 5513: "Man", 5516: "Olivia" },
  142: { 5519: "Alex", 5525: "Olivia", 5528: "Alex", 5531: "Olivia", 5543: "Man", 5552: "Lily", 5558: "Lily", 5564: "Lily", 5570: "Lily", 5576: "Lily", 5582: "Lily", 5591: "Lily", 5597: "Mom", 5600: "Lily", 5603: "Mom", 5609: "Lily" },
  143: { 5624: "Alex", 5636: "Lily" },
  145: { 5654: "Amber", 5657: "Amber", 5660: "Amber", 5687: "Amber" },
  146: { 5828: "Guard", 5834: "Alex", 5846: "Riley" },
  147: { 5861: "Guard" },
  149: { 5888: "Riley", 5894: "Riley" },
  150: { 5912: "Riley", 5921: "Alex", 5924: "Riley", 5930: "Alex", 5951: "Riley", 5963: "Riley" },
  152: { 5984: "Riley", 5987: "Alex", 5990: "Riley", 5996: "Riley", 6014: "Mom", 6020: "Mom" },
  153: { 6038: "Riley", 6050: "Riley", 6056: "Riley", 6059: "Alex", 6062: "Riley", 6068: "Riley", 6074: "Riley", 6080: "Alex", 6083: "Riley" },
  155: { 6113: "Riley", 6119: "Riley", 6122: "Riley" },
  156: { 5690: "Amber", 5696: "Amber", 5702: "Amber", 5705: "Alex", 5711: "Amber", 5714: "Alex", 5717: "Amber", 5723: "Amber", 5726: "Alex", 5729: "Amber", 5741: "Amber", 5747: "Amber", 5753: "Amber", 5759: "Amber", 5765: "Amber", 5771: "Riley", 5777: "Amber" },
  157: { 5792: "Riley", 5804: "Riley" },
  158: { 6140: "Anya", 6146: "Anya" },
  159: { 6158: "Anya", 6167: "Anya", 6170: "Alex", 6173: "Anya", 6182: "Stefan", 6188: "Stefan", 6191: "Anya", 6197: "Stefan" },
  160: { 6215: "Anya", 6221: "Anya", 6224: "Alex" },
  161: { 6227: "Anya" },
  162: { 6257: "Alex", 6260: "Anya" },
  163: { 6272: "Anya", 6278: "Anya", 6281: "Alex", 6284: "Anya", 6305: "Anya", 6308: "Alex" },
  165: { 6332: "Jess", 6338: "Jess", 6341: "Alex", 6344: "Jess", 6350: "Jess", 6356: "Jess", 6362: "Jess", 6368: "Jess", 6374: "Jess", 6380: "Jess", 6386: "Jess", 6392: "Jess" },
  167: { 6470: "Receptionist", 6476: "Receptionist" },
  168: { 6494: "Jess", 6500: "Jess", 6506: "Jess", 6512: "Jess", 6518: "Jess", 6524: "Jess" },
  169: { 6533: "Coach", 6536: "Jess", 6545: "Coach", 6551: "Coach", 6554: "Jess" },
  170: { 6566: "Jess" },
  173: { 6596: "Sarah", 6602: "Sarah", 6605: "Sarah", 6611: "Sarah", 6614: "Sarah", 6620: "Sarah", 6626: "Sarah", 6632: "Sarah" },
  175: { 6662: "Sarah", 6668: "Sarah" },
  176: { 6683: "Sarah", 6689: "Sarah", 6692: "Alex", 6695: "Sarah", 6701: "Sarah", 6713: "Sarah" },
  177: { 6740: "Riley", 6749: "Anya", 6758: "Sarah" },
  178: { 6785: "Alexa", 6791: "Alexa" },
  180: { 6806: "Alexa", 6824: "Riley", 6836: "Riley", 6842: "Alexa" },
  181: { 6857: "Anya", 6866: "Anya", 6872: "Alexa", 6881: "Alexa" },
  182: { 6893: "Amber", 6896: "Amber", 6902: "Amber", 6911: "Amber", 6917: "Alexa", 6923: "Amber", 6929: "Amber", 6938: "Amber" },
  184: { 6953: "Lily", 6959: "Lily", 6965: "Lily", 6971: "Lily", 6977: "Lily" },
  185: { 6992: "Jess", 6998: "Jess", 7004: "Jess", 7016: "Alexa", 7025: "Jess", 7034: "Jess", 7040: "Jess" },
  187: { 7052: "Sarah", 7061: "Sarah", 7067: "Sarah", 7070: "Alex", 7073: "Sarah", 7082: "Sarah", 7085: "Alex", 7088: "Sarah", 7094: "Sarah", 7097: "Alex", 7106: "Sarah" },
  // GM 281-300 Act VIII context pins: narration+quote paragraphs whose
  // dialogue tag / named subject decides the speaker (Riley/Sarah/Olivia/
  // Amber/Anya/Lily beats, Alexa in 201, the benefactor in 199, Olivia in
  // 207 where the focus column is blank).
  194: { 7211: "Riley", 7217: "Riley", 7226: "Riley", 7232: "Riley", 7244: "Riley" },
  195: { 7265: "Sarah", 7271: "Sarah", 7277: "Sarah", 7283: "Sarah", 7289: "Sarah", 7292: "Alex", 7295: "Sarah" },
  196: { 7304: "Sarah", 7310: "Sarah", 7316: "Sarah", 7322: "Sarah" },
  197: { 7343: "Olivia", 7355: "Olivia" },
  198: { 7361: "Olivia", 7367: "Olivia", 7376: "Olivia" },
  199: { 7385: "Alex", 7388: "Man", 7391: "Olivia", 7403: "Olivia" },
  201: { 7421: "Alexa", 7439: "Amber", 7451: "Amber", 7457: "Amber", 7463: "Amber" },
  202: { 7472: "Amber", 7478: "Amber", 7481: "Alex", 7487: "Amber" },
  203: { 7600: "Riley", 7606: "Riley" },
  204: { 7786: "Amber", 7798: "Riley", 7807: "Alex", 7810: "Amber", 7816: "Riley", 7819: "Amber", 7825: "Riley", 7828: "Amber" },
  205: { 7849: "Olivia", 7864: "Olivia", 7870: "Olivia" },
  206: { 7876: "Olivia" },
  207: { 7894: "Olivia", 7900: "Olivia", 7903: "Olivia" },
  208: { 7921: "Anya" },
  211: { 7942: "Amber", 7948: "Riley", 7954: "Amber", 7957: "Anya", 7960: "Riley", 7963: "Anya", 7966: "Amber" },
  212: { 7984: "Alexa", 7990: "Alexa" },
  214: { 8008: "Lily", 8014: "Lily", 8020: "Alex", 8029: "Lily", 8035: "Lily", 8047: "Lily", 8053: "Lily", 8059: "Lily" },
  216: { 8086: "Lily", 8092: "Lily" },
  189: { 7118: "Alexa", 7124: "Olivia", 7130: "Olivia", 7133: "Alex", 7136: "Olivia", 7145: "Olivia", 7148: "Alex", 7151: "Olivia", 7154: "Alex", 7157: "Olivia", 7160: "Alex", 7163: "Olivia", 7169: "Alex", 7175: "Olivia", 7181: "Alexa" },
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
    // Context pin wins even without quotation marks (e.g. scene 145 text
    // messages "Amber: Please, Alex..." L5654-L5660, bug283).
    if (overrides[srcLine] && !QUOTE_RE.test(text))
      return { speaker: overrides[srcLine], text, srcLine };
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

/**
 * rc51 GAP-25 split: partition a formerly collapsed chain's verbatim
 * lines among its scenes at the approved approximate splits (Gabriel
 * item 5, 2026-12-26). The chain sequence is built exactly as before
 * (same lines, speakers, order); this only chooses cut points:
 *  - scenes with disjoint prose ranges keep exactly their own lines;
 *  - `splitSrc` thresholds (101/102, 103/104) cut by source line;
 *  - shared-range groups cut at equal row-count boundaries
 *    (round(i * rows / scenes)).
 * Concatenating the parts reproduces the chain exactly: no line is
 * duplicated or lost. Throws if any part would be empty.
 */
export function splitChainLines(group, chainLines, splitSrc = null) {
  const k = group.length;
  if (k === 1) return [chainLines];
  const sets = group.map((n) => new Set(rowsForScene(n).map((r) => r.srcLine)));
  const disjoint = sets.every((s, i) => sets.every((t, j) => i === j || [...s].every((x) => !t.has(x))));
  let parts;
  if (disjoint) {
    parts = sets.map((s) => chainLines.filter((l) => s.has(l.srcLine)));
  } else if (splitSrc) {
    parts = group.map((_, i) =>
      chainLines.filter((l) => (i === 0 || l.srcLine > splitSrc[i - 1]) && (i === k - 1 || l.srcLine <= splitSrc[i])));
  } else {
    parts = group.map((_, i) =>
      chainLines.slice(Math.round((i * chainLines.length) / k), Math.round(((i + 1) * chainLines.length) / k)));
  }
  if (parts.some((p) => !p.length)) throw new Error(`splitChainLines: empty part for group ${group.join("/")}`);
  const joined = parts.flat();
  if (joined.length !== chainLines.length || joined.some((l, i) => l !== chainLines[i]))
    throw new Error(`splitChainLines: partition of ${group.join("/")} does not reproduce the chain`);
  return parts;
}
