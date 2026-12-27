import { register } from "node:module"; register("./ts-loader.mjs", new URL("./", import.meta.url));
const { SCENES } = await import("../src/game/scenes.gen.ts");
const { GROK_SCENES } = await import("../src/game/scenes.ts");
const wired = new Set(Object.values(GROK_SCENES));
const ranges=[[3,78,109],[4,110,134],[5,135,166],[6,167,191],[8,192,216]];
// rc51 GAP-25 split: formerly collapsed chains are one node per scene.
const SPLIT={101:[101,102],103:[103,104],105:[105,106,107,108,109],110:[110,111,112],116:[116,117,118,119],126:[126,127],150:[150,151],153:[153,154],160:[160,161],162:[162,163,164],170:[170,171,172],178:[178,179],182:[182,183],185:[185,186],187:[187,188],189:[189,190],208:[208,209]};
const SPLIT_SCENES=new Set(Object.values(SPLIT).flat());
const NOTES={89:"wired batch7 509-511, verbatim L3737-L3751 (approved split ~L3752)",90:"wired batch7 509-511, verbatim L3752-L3767"};
const TURNAWAY={192:"Jess repair gate +40, turn-away skips none",193:"Riley repair gate +40, turn-away skips 194",195:"Sarah repair gate +40, turn-away skips 196",197:"Olivia repair gate +40, turn-away skips 198-199",201:"Amber repair gate +40, turn-away skips 202-204",205:"Olivia home gate +20, turn-away skips 206",208:"Anya repair gate +40, turn-away skips 209-211",214:"Lily repair gate +40, turn-away skips 215-216, unlocks Act IX"};
function note(n){ if(NOTES[n]) return NOTES[n]; if(TURNAWAY[n]) return TURNAWAY[n]; if(SPLIT_SCENES.has(n)) return "rc51 GAP-25 split, own node (approved approximate split)"; return ""; }
let out=`# Act III–VIII manifest (tasks 152–156, pre-321 sync; Wired column sync-tested GM389, rc27)\n\nCoverage vs GROK_SCENES + scenes.gen.ts (293 table). Batch3 ranges used;\nGDD act ranges differ (III 78–100, IV 101–119, V 120–164, VI 165–172, VII 173–190, VIII 191–216) — discrepancy flagged, not resolved.\nrc51 GAP-25 split: formerly collapsed chains are one node per scene at the approved approximate splits (Gabriel item 5); no GAP scenes remain. Act VIII turn-away flags/skip sets live. GM389: Wired=yes iff the scene is in GROK_SCENES (139 rows, scenes 78-216), asserted by scripts/batch5-tasks381-400.test.mjs; ADAPTED Olivia LOC_S205 turn-away lines approved and displayed 2026-12-26 (rc26).\n`;
for(const [act,a,b] of ranges){ out+=`\n## Act ${act} (scenes ${a}–${b})\n\n| Scene | Title | Mandatory | Wired | Notes |\n|---|---|---|---|---|\n`;
 for(const r of SCENES.filter(x=>x.n>=a&&x.n<=b)) out+=`| ${r.n} | ${r.title} | ${r.mandatory?"yes":"no"} | ${wired.has(r.n)?"yes":"no"} | ${note(r.n)} |\n`; }
import {writeFileSync} from "node:fs"; writeFileSync("docs/act3-8-manifest.md",out); console.log(out.split("\n").length);
