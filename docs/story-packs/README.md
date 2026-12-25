# Windy City Dreams story packs (export for Muse, Dec 24, 2026)

Copies of local packages, exported unchanged. Each pack keeps its own SHA256SUMS.

- `anya_pre52_v3_3/` from `/workspace/research/wcd-scenes/anya_pre52_v3_3/`. Start with `README_anya_pre52_v3.md` and `BUG_TRIAGE_HANDOFF_anya_pre52_v3.md`. Tests: `tests/anya_pre52_bt.test.mjs`.
- `riley_pre65_v3/` from `/workspace/research/wcd-scenes/riley_pre65_v3/`. Start with `README_riley_pre65_v3.md` and `BUG_TRIAGE_HANDOFF_riley_pre65_v3.md`. Tests: `tests/riley_pre65_bt.test.mjs`.
- `diner_mall_v3/` rc7-diner-mall v3. `diner_mall_package_v3.md` is the release-gate v3 writeup. `package/` holds the package docs, `safe.diff`, scripts, manifest and test from `/workspace/diner_mall_grok_v3/`.
  The 83 GLBs under `public/models/` (diner, parks, storefronts) are not in this repo; they are on the R2 bucket `windy-city-dreams-assets`. `package/SHA256SUMS` still lists them, so check those 83 against R2. `art_rename/backup/`, `_logs/` and `_stacks/` are omitted. WCD-2780 stays held.
