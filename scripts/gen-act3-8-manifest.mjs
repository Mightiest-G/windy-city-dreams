import { register } from "node:module"; register("./ts-loader.mjs", new URL("./", import.meta.url));
const { SCENES } = await import("../src/game/scenes.gen.ts");
const { GROK_SCENES } = await import("../src/game/scenes.ts");
const wired = new Set(Object.values(GROK_SCENES));
const ranges=[[3,78,109],[4,110,134],[5,135,166],[6,167,191],[8,192,216]];
let out=`# Act III–VIII manifest (tasks 152–156)\n\nCoverage vs GROK_SCENES + scenes.gen.ts (293 table). Batch3 ranges used;\nGDD act ranges differ (III 78–100, IV 101–119, V 120–164, VI 165–172, VII 173–190, VIII 191–216) — discrepancy flagged, not resolved.\n`;
for(const [act,a,b] of ranges){ out+=`\n## Act ${act} (scenes ${a}–${b})\n\n| Scene | Title | Mandatory | Wired |\n|---|---|---|---|\n`;
 for(const r of SCENES.filter(x=>x.n>=a&&x.n<=b)) out+=`| ${r.n} | ${r.title} | ${r.mandatory?"yes":"no"} | ${wired.has(r.n)?"yes":"no"} |\n`; }
import {writeFileSync} from "node:fs"; writeFileSync("docs/act3-8-manifest.md",out); console.log(out.split("\n").length);
