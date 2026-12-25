import { createRequire } from "node:module";
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
const req = createRequire(process.cwd() + "/package.json");
const { createJiti } = req("jiti");
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const jiti = createJiti(process.cwd() + "/scripts/x.mjs");
const A = await jiti.import("../src/game/storefront-assets.ts");
const map = Object.fromEntries(JSON.parse(readFileSync("/workspace/diner_mall_grok/_glb_map.json", "utf8")).map((o) => [o.id, o]));
const placed = {
  "WCD-2776": "PLACED city block (3,3) front (130.68,118.80) yaw PI; origin (130.68,124.30)",
  "WCD-2777": "PLACED north outer ring slot (-118.5,-297) yaw 0",
  "WCD-2774": "HOLD: Southport block pending user (not placed); paired interior WCD-1985",
};
for (const p of A.PARKS_SAMPLE) placed[p.id] = `PLACED parks sample on open block (2,-2) offset (${p.dx},${p.dz}) yaw 0 (proposal)`;
const lodNote = { 0: "none in bundle", 1: "reduced LOD1 in bundle, NOT uploaded", 2: "LOD1 identical to LOD0 in bundle, NOT uploaded" };
const ZIP = { "wcd-storefronts-diner-bundle1.zip": "0865ef2df7d719356bdc26c5759a1db2cc974d98a5631f9c15cb6eedab09e07c", "wcd-parks-bundle1.zip": "dd7ebb6a15bdafd10dd730b379f8d90ff0fc4b02ab25a4a29db64409955e4ec9" };
const rows = [["id", "piece", "group", "lod_uploaded", "lod1_in_bundle", "lod1_uploaded", "placement", "pairing", "pivot_kind", "pivot_dz_m", "pivot_dy_m", "size_x_m", "size_y_m", "size_z_m", "tris_lod0", "tris_lod1", "bytes", "sha256_lod0", "source_zip", "source_zip_sha256", "file"]];
let bytes = 0;
for (const a of A.WCD_ASSETS) {
  const f = "/workspace/diner_mall_sim/public" + a.url;
  const buf = readFileSync(f); bytes += buf.length;
  const sha = createHash("sha256").update(buf).digest("hex");
  if (sha !== map[a.id].sha0) throw new Error("sha mismatch vs the bundle for " + a.id);
  const o = A.pivotOffset(a);
  rows.push([a.id, a.name, a.group, "LOD0", lodNote[a.lod1], "no", placed[a.id] ?? "catalogue only (shipped, not placed; no spec placement)", a.id === "WCD-1985" ? "interior of WCD-2774" : a.id === "WCD-2774" ? "exterior of WCD-1985 interior set" : "", a.pivot, o.dz, o.dy, a.size.x, a.size.y, a.size.z, a.tris, a.lod1Tris, buf.length, sha, (a.group === "park" ? "wcd-parks-bundle1.zip" : "wcd-storefronts-diner-bundle1.zip"), ZIP[a.group === "park" ? "wcd-parks-bundle1.zip" : "wcd-storefronts-diner-bundle1.zip"], a.url.replace("/models/", "public/models/")]);
}
const esc = (v) => { const s = String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
writeFileSync("/workspace/diner_mall_grok/manifest.csv", rows.map((r) => r.map(esc).join(",")).join("\n") + "\n");
console.log("rows", rows.length - 1, "bytes", bytes);
const cnt = (k) => A.WCD_ASSETS.filter((a) => a.pivot === k).length;
console.log("pivots", ["facade", "wallmount", "hang", "floor", "base"].map((k) => k + "=" + cnt(k)).join(" "));
for (const k of ["facade", "wallmount", "hang", "floor"]) console.log(k, A.WCD_ASSETS.filter((a) => a.pivot === k).map((a) => a.id.slice(4) + ":" + (k === "hang" || k === "floor" ? A.pivotOffset(a).dy : A.pivotOffset(a).dz)).join(" "));
