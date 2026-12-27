// Story Batch 6 slice 2 (tasks 521-540): dialogue, speaker, punctuation,
// quote and encoding fidelity, Acts I-X. Zero invented canon prose; the
// only fixes allowed here are restoring source punctuation, and the audit
// found none to restore (every gen line is an exact substring of its cited
// prose line; the 2 trailing-space lines reproduce trailing spaces that
// are in the prose source itself, so they stay verbatim).
// Holds: scenes 24/35/37 unwired; WCD-2780 held; PARKS_SAMPLE_ON=false;
// gifts $25-150 variety 1/woman/5days +5; TRUE>=+320 Good>=+290
// Bad<=-150; approvals 8-13 implemented; Alex R2 already swapped.
// Prose/pack-dependent checks skip when the untracked source docs are
// absent (clean box), same pattern as task 374.
import { test } from "node:test"; import assert from "node:assert/strict"; import { register } from "node:module";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
register("./ts-loader.mjs", import.meta.url);
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.Audio = class { constructor() { this.volume = 1; this.loop = false; this.paused = true; } play() { return Promise.resolve(); } pause() {} };
globalThis.window = { addEventListener() {} };
globalThis.document = { hidden: false, addEventListener() {}, documentElement: { style: {}, dataset: {} } };
const C = await import("../src/game/content.ts");
const LOC = await import("../src/game/story-loc.gen.ts");
const S = await import("../src/game/scenes.ts");
const P = await import("../src/game/story-packs.ts");
const E = await import("../src/game/endings.ts");
const N910 = await import("../src/game/act9-10-nodes.ts");
const { ACT2_SCENES } = await import("../src/game/act2.gen.ts");
const { ACT3_SCENES } = await import("../src/game/act3.gen.ts");
const { ACT45_SCENES } = await import("../src/game/act4-5.gen.ts");
const { ACT57_SCENES } = await import("../src/game/act5-7.gen.ts");
const { ACT8_SCENES } = await import("../src/game/act8.gen.ts");
const { ACT9_10_SCENES } = await import("../src/game/act9-10.gen.ts");
const { isNarration } = await import("../src/game/conversation-log.ts");
const { BUILD_TAG } = await import("../src/game/build.ts");
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const has = (p) => existsSync(new URL("../" + p, import.meta.url));
const PROSE = "docs/story/WCD_Story_Prose.txt";
const proseLines = () => read(PROSE).split(/\r?\n/);
const norm = (s) => s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, "...")
  .replace(/\s+/g, " ").trim().toLowerCase();
const act2Lines = ACT2_SCENES.flatMap((s) => s.lines.map((l) => ({ scene: s.scene, ...l,
  srcLine: Number(/PROSE L(\d+)/.exec(l.src)?.[1] ?? 0) })));
const midScenes = [...ACT3_SCENES, ...ACT45_SCENES, ...ACT57_SCENES, ...ACT8_SCENES];
const midLines = midScenes.flatMap((s) => s.lines.map((l) => ({ scene: s.scene, ...l })));
const a910Lines = ACT9_10_SCENES.flatMap((s) => s.prose.map((l) => ({ scene: s.scene, status: s.status, ...l })));

test("521 Act II verbatim guard: 411 lines, every line exact at its cited PROSE line; 43-45 pending, text only", (t) => {
  assert.equal(act2Lines.length, 411, "411 Act II lines");
  assert.ok(act2Lines.every((l) => /^PROSE L\d+$/.test(l.src) && l.prov === "verbatim"), "src form + prov");
  for (const sc of [43, 44, 45]) {
    const s = ACT2_SCENES.find((x) => x.scene === sc);
    assert.equal(s.identification, "pending-confirmation", `scene ${sc} stays pending`);
  }
  if (!has(PROSE)) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const prose = proseLines();
  const notAt = act2Lines.filter((l) => !(prose[l.srcLine - 1] ?? "").includes(l.text));
  assert.deepEqual(notAt.map((l) => [l.scene, l.srcLine]), [], "0 lines missing from cited source line");
});

test("522 Acts IX-X verbatim guard: 500 prose lines exact at srcLine; Hold On compared only to approved source", (t) => {
  assert.equal(a910Lines.length, 500, "500 Act IX-X prose lines");
  // Approved Hold On passage (Gabriel 2026-12-26) is not prose-file text;
  // it is pinned to its approved wording, never reworded.
  const hold = Object.values(N910.HOLD_ON_LINES);
  assert.deepEqual(hold.map((l) => l.speaker), ["Narration", "Alexa", "Narration", "Narration", "Narration"]);
  assert.equal(createHash("sha256").update(JSON.stringify(hold.map((l) => [l.speaker, l.text]))).digest("hex"),
    "24e9163f3e61ac37a94000b56d12a08e18d1046eef7464137ebcb9ad25c8af0c", "Hold On approved text unchanged");
  if (!has(PROSE)) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const prose = proseLines();
  const missing = a910Lines.filter((l) => !(prose[l.srcLine - 1] ?? "").includes(l.text));
  assert.deepEqual(missing.map((l) => [l.scene, l.srcLine]), [], "0 missing (baseline held)");
});

test("523 Act I pack fidelity: 115 wired nodes, scenes 24/35/37 unwired, sentences matching neither pack nor stub recorded", (t) => {
  const entries = new Map();
  for (const [node, scene] of Object.entries(S.GROK_SCENES)) if (scene <= 37) entries.set(node, scene);
  for (const x of [...P.ANYA_PRE52, ...P.RILEY_PRE65, ...P.STAGED_PRE_GATE]) if (x.scene <= 37) entries.set(x.node, x.scene);
  const visited = new Map(); const queue = [...entries.entries()];
  while (queue.length) {
    const [node, scene] = queue.shift();
    if (visited.has(node) || !C.LINES[node]) continue;
    visited.set(node, scene);
    for (const target of [C.LINES[node].next, ...(C.LINES[node].choices ?? []).map((c) => c.next)].filter(Boolean)) {
      const ts = S.GROK_SCENES[target];
      if ((ts && ts > 37) || /^act[2-9]|^act10/.test(target) || visited.has(target)) continue;
      queue.push([target, ts ?? scene]);
    }
  }
  assert.equal(visited.size, 115, "115 wired Act I chain nodes");
  const covered = [...new Set(visited.values())].sort((a, b) => a - b);
  assert.deepEqual(Array.from({ length: 37 }, (_, i) => i + 1).filter((n) => !covered.includes(n)),
    [24, 35, 37], "only held scenes 24/35/37 unwired");
  const pack = "docs/story-packs/act1_v4_2b/WCD_Act1_script.v4_2b.md";
  const stub = "docs/story/wcd_canon_prose_stubs_and_81_100.md";
  if (!has(pack) || !has(stub)) { t.skip("Act I pack / canon stub held untracked: absent on clean box"); return; }
  const packNorm = norm(read(pack)), stubNorm = norm(read(stub));
  const sentences = (text) => text.split(/(?<=[.!?…])\s+(?=[A-Z"“])/).map((s) => s.trim()).filter((s) => s.length > 3);
  let total = 0, inPack = 0, inStub = 0; const neitherByScene = {};
  for (const [node, scene] of visited) for (const sent of sentences(C.LINES[node].text)) {
    total++; const n = norm(sent).replace(/^["“]|["”]$/g, "");
    if (packNorm.includes(n)) inPack++;
    if (stubNorm.includes(n)) inStub++;
    if (!packNorm.includes(n) && !stubNorm.includes(n)) neitherByScene[scene] = (neitherByScene[scene] ?? 0) + 1;
  }
  // Report only: the Act I v4.2b migration stays held, nothing rewritten.
  assert.deepEqual({ total, inPack, inStub, neither: Object.values(neitherByScene).reduce((a, b) => a + b, 0) },
    { total: 1414, inPack: 1365, inStub: 1156, neither: 49 }, "Act I sentence fidelity counts");
  assert.deepEqual(neitherByScene, { 1: 8, 2: 7, 3: 9, 5: 1, 7: 7, 8: 1, 13: 1, 16: 1, 18: 2, 19: 2, 26: 1, 28: 1, 32: 1, 36: 7 },
    "neither-pack-nor-stub sentences by scene (early hand-written nodes + stub reactions)");
});

test("524/525 speaker attribution: prose labels/attributions agree; rulings 131/203/212 kept; 98 caller neutral; 217/283-287 recorded", (t) => {
  const bySrc = (n) => midLines.filter((l) => l.srcLine === n).map((l) => [l.scene, l.speaker]);
  assert.deepEqual(bySrc(4997), [[131, "Alexa"]], "Scene 131 L4997 = Alexa (ruling kept)");
  assert.deepEqual(bySrc(7600), [[203, "Riley"]], "Scene 203 L7600 = Riley (ruling kept)");
  assert.deepEqual(bySrc(7990), [[212, "Alexa"]], "Scene 212 L7990 = Alexa (ruling kept)");
  const s98 = midLines.filter((l) => l.scene === 98);
  assert.equal(s98[s98.length - 1].speaker, "Voice", "Scene 98 caller stays neutral/held");
  // Acts IX-X carry no per-line speaker split: every prose node is Narration.
  for (const sc of [217, 283, 284, 285, 286, 287]) {
    const s = ACT9_10_SCENES.find((x) => x.scene === sc);
    assert.ok(s, `scene ${sc} present`);
    if (sc >= 283 && sc <= 285) assert.equal(s.status, "adapted", `scene ${sc} split stays undecided/adapted`);
  }
  assert.equal(ACT9_10_SCENES.find((x) => x.scene === 217).prose[0].srcLine, 8545, "217 group invite L8545");
  if (!has(PROSE)) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const prose = proseLines();
  const NAMES = ["Alex", "Riley", "Amber", "Lily", "Anya", "Jess", "Sarah", "Olivia", "Alexa", "Mom", "Dad", "Stefan", "Coach", "Announcer", "Receptionist", "Guard"];
  let checked = 0; const mismatch = [];
  for (const l of midLines) {
    const src = prose[l.srcLine - 1] ?? "";
    let who = /^([A-Z][A-Za-z ]{1,20}):/.exec(src.trim())?.[1] ?? null;
    const attr = new RegExp(`["”]\\s*,?\\s*(${NAMES.join("|")})\\s+(said|asked|replied|whispered|shouted|called|muttered|added|continued|laughed|sighed|groaned|snapped|murmured|yelled|answered|told|began|finished|offered|admitted|agreed|protested|insisted|warned|promised|teased|joked|grinned|smiled|nodded|shrugged)`).exec(src);
    if (attr) who = attr[1];
    if (who) { checked++; if (who.toLowerCase() !== l.speaker.toLowerCase()) mismatch.push([l.scene, l.srcLine, l.speaker, who]); }
  }
  assert.equal(checked, 27, "27 prose-named attributions in Acts III-VIII");
  assert.deepEqual(mismatch, [], "0 speaker mismatches");
  const labels910 = a910Lines.flatMap((l) => {
    const m = /^([A-Z][A-Za-z ]{1,20}):/.exec((prose[l.srcLine - 1] ?? "").trim());
    return m ? [[l.scene, l.srcLine, m[1]]] : [];
  });
  assert.deepEqual(labels910, [[217, 8545, "Lily"], [266, 9466, "Winner"]],
    "only 2 prose speaker labels in Acts IX-X; text keeps them verbatim under Narration");
});

test("526 narration rule: Alex narrates Acts I-VIII, Narration label Acts IX-X, no character nameplate", () => {
  const narration = Object.entries(C.LINES).filter(([, l]) => /narr/i.test(l.speaker) || l.speaker === "");
  assert.equal(narration.length, 504, "504 Narration nodes");
  assert.ok(narration.every(([, l]) => l.speaker === "Narration"), "single narration label where used");
  assert.ok(narration.every(([id]) => /^act9_|^act10_/.test(id)), "Narration only in Acts IX-X");
  assert.ok(isNarration("Narration") && !isNarration("Alex"), "log renders Narration italic, not a character");
  // Act II gen narr -> Alex (first-person narrator), consistent with III-VIII.
  assert.match(read("src/game/content.ts"), /narr: "Alex"/, "Act II narr maps to Alex");
  assert.ok(midLines.every((l) => !/narr/i.test(l.speaker)), "Acts III-VIII narration speaker is Alex");
  const cast = new Set(C.CAST.map((c) => c.name));
  assert.ok(!cast.has("Narration"), "Narration is not a character nameplate");
});

test("527-529 quote/ellipsis/dash/apostrophe fidelity: exact source characters, 0 diffs; labels/epilogues recorded", (t) => {
  const labels = Object.values(C.LINES).flatMap((l) => (l.choices ?? []).map((c) => c.label));
  assert.equal(labels.filter((l) => /’/.test(l)).length, 12, "choice labels with curly apostrophe");
  assert.equal(labels.filter((l) => /'/.test(l)).length, 65, "choice labels with straight apostrophe");
  assert.equal(Object.values(E.EPILOGUES).filter((v) => /’/.test(v)).length, 0, "epilogues: no curly apostrophe");
  assert.equal(Object.values(E.EPILOGUES).filter((v) => /'/.test(v)).length, 5, "epilogues: 5 straight apostrophes");
  if (!has(PROSE)) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const prose = proseLines();
  // Exact-substring at the cited line proves quote style, ellipsis form,
  // em dash vs hyphen and apostrophe form all match the source character
  // for character; surrounding dialogue quotes stripped for the nameplate
  // in Act II are presentation, the inner text is untouched.
  for (const [label, lines, want] of [["Act II", act2Lines, 411], ["Acts III-VIII", midLines, 1296], ["Acts IX-X", a910Lines, 500]]) {
    assert.equal(lines.length, want, `${label} line count`);
    const diffs = lines.filter((l) => !(prose[l.srcLine - 1] ?? "").includes(l.text));
    assert.deepEqual(diffs.map((l) => [l.scene, l.srcLine]), [], `${label}: 0 punctuation/quote diffs, nothing to restore`);
  }
});

test("530 encoding guard: no mojibake, U+FFFD, BOM or control characters in gen/content files", () => {
  const files = readdirSync(new URL("../src/game/", import.meta.url))
    .filter((f) => f.endsWith(".gen.ts") || f === "content.ts");
  assert.ok(files.length >= 10, "gen + content files scanned");
  for (const f of files) {
    const buf = readFileSync(new URL("../src/game/" + f, import.meta.url));
    const txt = buf.toString("utf8");
    assert.ok(!(buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf), `${f} no BOM`);
    assert.ok(!/Ã|â€|ï»¿|�/.test(txt), `${f} no mojibake/U+FFFD`);
    assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(txt), `${f} no control characters`);
  }
});

test("531 whitespace guard: only 2 trailing-space lines, both faithful to source; labels/epilogues/LOC clean", (t) => {
  const ws = Object.entries(C.LINES).filter(([, l]) => /^\s|\s$|  |\n/.test(l.text)).map(([id]) => id);
  assert.deepEqual(ws, ["act5_s139_8", "act5_s156_27"], "2 trailing-space nodes, no double spaces/newlines");
  const labels = Object.values(C.LINES).flatMap((l) => (l.choices ?? []).map((c) => c.label));
  assert.deepEqual(labels.filter((l) => /^\s|\s$|  /.test(l)), [], "choice labels whitespace-clean");
  assert.deepEqual(Object.entries(E.EPILOGUES).filter(([, v]) => /^\s|\s$|  /.test(v)), [], "epilogues whitespace-clean");
  assert.deepEqual(Object.entries(LOC.LOC_STRINGS).filter(([, v]) => /^\s|\s$|  |\n/.test(v)), [], "LOC whitespace-clean");
  if (!has(PROSE)) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const prose = proseLines();
  // The trailing space is in the prose source itself (L5438/L5768), so the
  // wired lines stay verbatim; trimming would break exact fidelity.
  assert.ok(prose[5438 - 1].endsWith("exhaustion. "), "L5438 source trailing space");
  assert.ok(prose[5768 - 1].endsWith("It was Riley. "), "L5768 source trailing space");
});

test("532 choice label source check: 483 labels classified; generic invite stubs listed, unchanged", (t) => {
  const labels = Object.entries(C.LINES).flatMap(([id, l]) => (l.choices ?? []).map((c) => [id, c.label]));
  assert.equal(labels.length, 483, "483 dialogue choice labels (+25 rc51 split Continue)");
  assert.deepEqual(labels.filter(([, l]) => l === "I'm in." || l === "Not this time."), [],
    "no generic invite stubs in dialogue choices");
  const phone = C.THREADS.flatMap((th) => th.beats.flatMap((b) => (b.choices ?? []).map((c) => c.label)));
  assert.equal(phone.length, 83, "83 phone choice labels");
  assert.equal(phone.filter((l) => l === "I'm in.").length, 19, 'generic "I\'m in." invite stubs (held, unchanged)');
  assert.equal(phone.filter((l) => l === "Not this time.").length, 20, 'generic "Not this time." invite stubs (held, unchanged)');
  if (!has(PROSE)) { t.skip("canon prose held untracked: docs/story/WCD_Story_Prose.txt absent"); return; }
  const proseNorm = norm(read(PROSE));
  const SYSTEM = new Set(["Continue", "Stay with it", "Leave", "Skip scene", "Enter the dream", "Not yet",
    "Take the piece", "Sleep until morning", "Return", "Show up.", "Let her go", "Hold on"]);
  let system = 0, verbatim = 0, adapted = 0;
  for (const [, label] of labels) {
    if (SYSTEM.has(label)) system++;
    else if (proseNorm.includes(norm(label).replace(/[.!?]$/, ""))) verbatim++;
    else adapted++;
  }
  assert.deepEqual({ system, verbatim, adapted }, { system: 329, verbatim: 21, adapted: 133 },
    "labels: generic system / verbatim prose / approved-ADAPTED-or-stub");
});

test("533 wheel option fidelity Acts I-II: 22 LOC scenes x7, PRE81 in stub doc, scene 53 prov split; IX-X unscored", (t) => {
  const wheelScenes = [];
  for (let sc = 1; sc <= 77; sc++) {
    const p = LOC.sceneLocParts(sc);
    if (Object.keys(p.wheel).length) wheelScenes.push([sc, Object.keys(p.wheel).length]);
  }
  assert.deepEqual(wheelScenes.map(([sc]) => sc),
    [4, 5, 6, 9, 10, 11, 12, 14, 16, 17, 20, 23, 28, 29, 30, 31, 32, 33, 34, 50, 52, 57], "22 LOC wheel scenes");
  assert.ok(wheelScenes.every(([, n]) => n === 7), "seven options per scored LOC scene (154 total)");
  const s53 = ACT2_SCENES.find((s) => s.scene === 53).wheel.options;
  assert.equal(s53.length, 7, "scene 53 seven options");
  assert.deepEqual(s53.filter((o) => o.prov === "adapted").length, 6, "scene 53: 6 ADAPTED (flagged in prov)");
  assert.deepEqual(s53.filter((o) => o.prov === "verbatim").map((o) => [o.flavor, o.prose_l]),
    [["empathetic", 2305]], "scene 53 canon empathetic option verbatim L2305");
  assert.equal(Object.values(N910.ACT9_10_LINES).filter((l) => l.wheel).length, 0, "Acts IX-X not wheel-scored");
  const stub = "docs/story/wcd_canon_prose_stubs_and_81_100.md";
  if (!has(stub)) { t.skip("canon stub held untracked: absent on clean box"); return; }
  const stubNorm = norm(read(stub));
  const pre81 = Object.entries(C.PRE81_WHEEL_LINES).flatMap(([node, flavors]) =>
    Object.entries(flavors).map(([fl, text]) => [node, fl, text]));
  assert.equal(pre81.length, 105, "15 PRE81 scenes x7 wheel options");
  assert.deepEqual(pre81.filter(([, , text]) => !stubNorm.includes(norm(text).replace(/^["“]|["”]$/g, "")))
    .map(([node, fl]) => [node, fl]), [], "every PRE81 option verbatim or marked ADAPTED in stub doc");
});

test("534 post-wheel reaction fidelity: 158 LOC reactions; scene 52 dedupePost prevents double display", () => {
  const rxn = Object.keys(LOC.LOC_STRINGS).filter((k) => /_(RXN|RE)[A-Z]+_/.test(k));
  assert.equal(rxn.length, 158, "158 LOC reaction strings");
  const s53rx = ACT2_SCENES.find((s) => s.scene === 53).wheel.options.flatMap((o) => o.reaction);
  assert.deepEqual(s53rx.map((r) => r.prov), ["adapted", "adapted", "adapted", "adapted", "adapted", "adapted", "verbatim", "verbatim"],
    "scene 53 reactions: 6 ADAPTED flagged, empathetic pair verbatim");
  const p52 = LOC.sceneLocParts(52);
  assert.ok(p52.post.includes(p52.reaction.empathetic), "scene 52 source duplicates empathetic reaction in post");
  assert.notEqual(LOC.dedupePost(p52.reaction.empathetic, p52.post), p52.post, "dedupePost removes the duplicate");
  const shown = LOC.sceneLoc(52, "empathetic");
  assert.equal(shown.split(p52.reaction.empathetic).length - 1, 1, "reaction displays exactly once");
  for (const fl of Object.keys(p52.reaction)) if (fl !== "empathetic")
    assert.equal(LOC.dedupePost(p52.reaction[fl], p52.post), p52.post, `scene 52 ${fl} reaction untouched`);
});

test("535 epilogue text guard: 24 short epilogues unchanged (hash), no TODO/placeholder/raw id; TRUE canon finale 288-293", () => {
  assert.equal(Object.keys(E.EPILOGUES).length, 24, "24 short epilogues");
  assert.equal(createHash("sha256").update(JSON.stringify(Object.entries(E.EPILOGUES).sort())).digest("hex"),
    "a8b4b384615fd263be8a6bc4cd24ed8d59af41ab78863a5fc31e71511a528e26", "approved rc26 epilogue text unchanged");
  for (const [id, text] of Object.entries(E.EPILOGUES))
    assert.ok(text.trim() && !/TODO|placeholder|LOC_|\{\w+\}/i.test(text), `${id} clean epilogue`);
  const card = E.endingCard({ ending25: "TRUE", id: "TRUE" }, C.freshSave());
  assert.deepEqual(card.epilogue.map((x) => x.scene), [288, 289, 290, 291, 292, 293], "TRUE keeps canon finale scenes");
});

test("536 LOC string guard: 647 strings, tracked-pack values exact, no raw LOC key or {token} rendered", () => {
  assert.equal(Object.keys(LOC.LOC_STRINGS).length, 647, "647 LOC strings");
  assert.deepEqual(Object.entries(LOC.LOC_STRINGS).filter(([, v]) => /LOC_[A-Z]|\{\w+\}/.test(v) || !v.trim()), [],
    "no raw key/token/empty LOC value");
  const rendered = [];
  for (const [id, l] of Object.entries(C.LINES)) {
    if (/LOC_[A-Z]|\{\w+\}/.test(l.text)) rendered.push(id);
    for (const c of l.choices ?? []) if (/LOC_[A-Z]|\{\w+\}/.test(c.label)) rendered.push(`${id}:${c.label}`);
  }
  assert.deepEqual(rendered, [], "no banner/log/choice surface shows a raw LOC key or token");
  let packExact = 0;
  for (const f of ["docs/story-packs/anya_pre52_v3_3/loc/en.anya_pre52.v3.json",
                   "docs/story-packs/riley_pre65_v3/loc/en.riley_pre65.v3.json"]) {
    const pack = JSON.parse(read(f));
    for (const [k, v] of Object.entries(pack)) if (k.startsWith("LOC_")) {
      assert.equal(LOC.LOC_STRINGS[k], v, `${k} matches pack source exactly`);
      packExact++;
    }
  }
  assert.equal(packExact, 410, "410 LOC values verified exact vs tracked packs (237 from packs not in repo)");
});

test("537 unnumbered passages stay unwired: no srcLine inside L5282-5411, L7499-7576, L7627-7732", () => {
  const all = new Set([...act2Lines, ...midLines, ...a910Lines].map((l) => l.srcLine));
  for (const [a, b] of [[5282, 5411], [7499, 7576], [7627, 7732]])
    assert.deepEqual([...all].filter((n) => n >= a && n <= b), [], `L${a}-${b} unwired`);
});

test("538 source line order: non-decreasing per scene; cross-scene duplicates only documented 219-287 chain shares", () => {
  for (const scenes of [ACT2_SCENES, midScenes, ACT9_10_SCENES]) for (const s of scenes) {
    const ls = (s.lines ?? s.prose).map((l) => l.srcLine ?? Number(/PROSE L(\d+)/.exec(l.src)?.[1] ?? 0));
    for (let i = 1; i < ls.length; i++) assert.ok(ls[i] >= ls[i - 1], `scene ${s.scene} srcLine order`);
    // Documented within-scene shares: scenes 48/53/56/71/72
    // play as narration, then Alex repeats the quoted text as his own line.
    const SHARE = { 48: [2089], 53: [2341], 56: [2434], 71: [3089], 72: [3173] };
    if (SHARE[s.scene]) assert.deepEqual(ls.filter((n, i) => ls.indexOf(n) !== i), SHARE[s.scene], `scene ${s.scene} split share`);
    else assert.equal(new Set(ls).size, ls.length, `scene ${s.scene} no within-scene duplicate srcLine`);
  }
  const seen = new Map(); const dupAcross = [];
  for (const s of [...ACT2_SCENES, ...midScenes, ...ACT9_10_SCENES])
    for (const l of s.lines ?? s.prose) {
      const n = l.srcLine ?? Number(/PROSE L(\d+)/.exec(l.src)?.[1] ?? 0);
      if (seen.has(n) && seen.get(n) !== s.scene) dupAcross.push([n, seen.get(n), s.scene]);
      else seen.set(n, s.scene);
    }
  // Documented shares: summary-only 219-221 recap lines reused as the next
  // scene's opener, adjacent-scene boundary lines, and the L9989 paragraph
  // split across visits 283-287 (282 + 283-287). No other duplicates.
  assert.deepEqual(dupAcross, [
    [8581, 219, 220], [8584, 221, 222], [8701, 228, 229], [8806, 234, 235], [8815, 235, 236],
    [8818, 235, 236], [8926, 241, 242], [8935, 242, 243], [9325, 262, 263],
    [9989, 282, 283], [9989, 282, 284], [9989, 282, 285], [9989, 282, 286], [9989, 282, 287],
  ], "14 documented cross-scene srcLine shares, none undocumented");
});

test("539/540 record + holds: Lily 26 record stands, slice audit doc present, thresholds/parks/WCD-2780/tag", () => {
  const q = read("docs/story-review-queue.md");
  assert.match(q, /Lily 26 \(512\/539\)/, "539 Lily 26 record present");
  assert.match(q, /cute mess/, "restored line recorded");
  assert.match(q, /needs\s+Gabriel's approval/, "reword needs Gabriel approval");
  const audit = read("docs/story-batch6-slice2-audit.md");
  for (const n of [521, 522, 523, 524, 525, 526, 527, 530, 532, 533, 535, 536, 537, 538, 540])
    assert.ok(audit.includes(String(n)), `audit records task ${n}`);
  assert.equal(BUILD_TAG, "rc51-sigma-gap25");
  assert.ok(read("README.md").includes("rc51-sigma-gap25"), "README tag");
  assert.match(read("docs/RELEASE_NOTES.md"), /Current build tag: `rc51-sigma-gap25`/);
  assert.equal(P.PARKS_SAMPLE_ON, false, "PARKS_SAMPLE_ON=false");
  assert.match(read("src/game/endings.data.ts"), /minAffinityAll: 320/, "TRUE >= +320 unchanged");
  assert.match(read("src/game/endings.data.ts"), /BANDS = \{ good: 290, bad: -150 \}/, "Good/Bad unchanged");
  assert.match(read("src/game/storefront-assets.ts") + q, /WCD-2780/, "WCD-2780 still held");
  const gifts = read("src/game/gifts.ts");
  assert.match(gifts, /GIFT_COOLDOWN_DAYS = 5/, "gifts 1/woman/5days");
});
