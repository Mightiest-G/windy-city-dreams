import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const req = createRequire(process.cwd() + "/package.json");
const { createJiti } = req("jiti");
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const jiti = createJiti(process.cwd() + "/scripts/x.mjs");
const A = await jiti.import("../src/game/storefront-assets.ts");
const map = Object.fromEntries(JSON.parse(readFileSync("/workspace/diner_mall_grok/_glb_map.json","utf8")).map(o=>[o.id,o]));
const ZIP = { "wcd-storefronts-diner-bundle1.zip": "0865ef2df7d719356bdc26c5759a1db2cc974d98a5631f9c15cb6eedab09e07c", "wcd-parks-bundle1.zip": "dd7ebb6a15bdafd10dd730b379f8d90ff0fc4b02ab25a4a29db64409955e4ec9" };
const placed = {
  "WCD-2776": "PLACED city block (3,3) front (130.68,118.80) yaw PI; origin (130.68,124.30)",
  "WCD-2777": "PLACED north outer ring slot (-118.5,-297) yaw 0",
  "WCD-2774": "PLACED block (-1,-1) north street face front (-43.56,-55.44) yaw PI; origin (-43.56,-53.37) via originFor once (facade dz=2.07); paired interior WCD-1985; hood north-7 Park West (hudHoodAt, neighborhoods.ts:244-247); scene n=221 s292=220",
};
for (const p of A.PARKS_SAMPLE) placed[p.id] = `wired behind PARKS_SAMPLE_ON (default false) on open block (2,-2) offset (${p.dx},${p.dz}) yaw 0 (proposal)`;
const lodNote = { 0: "none in bundle", 1: "reduced LOD1 in bundle, NOT uploaded", 2: "LOD1 identical to LOD0 in bundle, NOT uploaded" };
const rows = [["id","piece","group","lod_uploaded","lod1_in_bundle","lod1_uploaded","placement","pairing","pivot_kind","pivot_dz_m","pivot_dy_m","size_x_m","size_y_m","size_z_m","tris_lod0","tris_lod1","bytes","sha256_lod0","source_zip","source_zip_sha256","file","scene_id"]];
for (const a of A.WCD_ASSETS) {
  const buf = readFileSync("/workspace/diner_mall_v2_sim/public" + a.url);
  const sha = createHash("sha256").update(buf).digest("hex");
  if (map[a.id] && sha !== map[a.id].sha0) throw new Error("sha mismatch "+a.id);
  const o = A.pivotOffset(a);
  const zip = a.group === "park" ? "wcd-parks-bundle1.zip" : "wcd-storefronts-diner-bundle1.zip";
  const scene = (a.id === "WCD-2774" || a.group === "diner") ? "221 (s292=220) Diner — Anya's bizarre milkshake" : "";
  const pair = a.id==="WCD-1985" ? "interior of WCD-2774" : a.id==="WCD-2774" ? "exterior of WCD-1985 interior set" : "";
  rows.push([a.id,a.name,a.group,"LOD0",lodNote[a.lod1],"no",placed[a.id]??"catalogue only (shipped, not placed; no spec placement)",pair,a.pivot,o.dz,o.dy,a.size.x,a.size.y,a.size.z,a.tris,a.lod1Tris,buf.length,sha,zip,ZIP[zip],a.url.replace("/models/","public/models/"),scene]);
}
rows.push(["WCD-2780","Shop_hot_dog_stand","storefront","NOT uploaded (pre-touch-up held; HOTDOG_2780_SLOT)","none in bundle (file exists in user zip)","no","held: texture-only fix from Assets Dev not yet in; slot ready","","base",0,0,6.0,3.9,6.15,276,0,330496,"","wcd-storefronts-diner-bundle1.zip",ZIP["wcd-storefronts-diner-bundle1.zip"],"(not uploaded)",""]);
const esc=v=>{const s=String(v); return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
writeFileSync("/workspace/diner_mall_grok_v2/manifest.csv", rows.map(r=>r.map(esc).join(",")).join("\n")+"\n");
console.log("manifest rows", rows.length-1, "uploaded", A.WCD_ASSETS.length);
