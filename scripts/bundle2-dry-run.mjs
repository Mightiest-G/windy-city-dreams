// Assets Batch 1 tasks 98-99: Bundle 2 dry-run only. No live R2 mutations,
// no renames. Validates the +1 descending facade rename (0365->0366 down to
// 0318->0319) is collision-free and emits a deterministic mapping + blockers.
// Keeper TSV (docs/assets/bundle2/) is absent from this repo; keeper-row
// validation waits on it landing. Run: node scripts/bundle2-dry-run.mjs
export function bundle2RenameMapping() {
  const mapping = [];
  for (let id = 365; id >= 318; id -= 1) {
    mapping.push({ from: `WCD-${String(id).padStart(4, "0")}`, to: `WCD-${String(id + 1).padStart(4, "0")}` });
  }
  return mapping;
}
export function bundle2Blockers() {
  return [
    "WCD-1043 height 3.67 m vs 1.6 m spec",
    "missing true WCD-0318 (threeflat_greystone, FarSoutheast)",
    "open Gabriel call: WCD-0316",
    "open Gabriel call: WCD-2736",
    "keeper TSV docs/assets/bundle2/bundle2_keepers.tsv absent from repo",
    "Bundle 2 dry-run only until Gabriel approves +1 renames",
  ];
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const mapping = bundle2RenameMapping();
  const targets = new Set(mapping.map((m) => m.to));
  console.log(JSON.stringify({ dryRun: true, renames: mapping.length, collisionFree: targets.size === mapping.length, mapping, blockers: bundle2Blockers() }, null, 2));
}
