import {test} from "node:test"; import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const src=readFileSync(new URL("../src/game/story-packs.ts",import.meta.url),"utf8");
const scenes=readFileSync(new URL("../src/game/scenes.ts",import.meta.url),"utf8");
test("anya nodes/deadlines/gate",()=>{for(const n of ["anya_gig","anya_lake","anya_art","anya_sound","anya_mic"])assert.ok(src.includes(n)&&scenes.includes(n));assert.match(src,/ANYA_HOME_GATE = 20/);assert.match(src,/turnaway/)});
test("riley nodes/legacy",()=>{for(const n of ["riley_wings","riley_rooftop","riley_wrigley","riley_vip","riley_helipad","riley_heli","riley_landing","riley_car","riley_2_true","riley_return"])assert.ok(src.includes(n));assert.match(src,/RILEY_HOME_GATE = 20/)});
test("diner parks off 2780 held",()=>{assert.match(src,/export \{ PARKS_SAMPLE_ON, HOTDOG_2780_SLOT \} from ".\/storefront-assets"/);assert.match(readFileSync(new URL("../src/game/storefront-assets.ts",import.meta.url),"utf8"),/PARKS_SAMPLE_ON = false/);assert.match(src,/WCD-2780/);assert.match(src,/catalogue: \{ diner: 19, storefronts: 39, parks: 25 \}/)});
