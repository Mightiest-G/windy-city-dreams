#!/usr/bin/env bash
# rc7-save-settings H1 (hand step after safe.diff applies): BUILD_TAG -> rc7-save-settings and retag every
# assert.equal(BUILD_TAG, "<PRE_TAG>") in scripts/*.mjs. Run from the project root: bash h1.sh
# Prints PASS / STOP lines and H1_DONE or H1_STOP. Never ends your shell.
set -uo pipefail
H1_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
SAVE_SETTINGS_STACK=$(sed -n 's/^EXPECTED_STACK="\(.*\)"$/\1/p' "$H1_DIR/partA.sh" | head -1) PYTHONPATH="$H1_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 - <<'PY'
import traceback
try:
    from pathlib import Path
    from readback_lib import FINAL_TAG, export_tag, predecessor_tag, missing_markers
    pre = export_tag("src/game/build.ts"); want = predecessor_tag()
    print("H1 PRE_TAG=%s (accepted: %s)" % (pre, want))
    miss = missing_markers(".")
    if not Path("src/game/save-slots.ts").is_file():
        print("STOP: H1 refused: safe.diff is not applied (src/game/save-slots.ts missing); nothing changed"); print("H1_STOP")
    elif pre != want or miss:
        print("STOP: H1 refused: PRE_TAG %r / missing markers %s; nothing changed" % (pre, miss or "none")); print("H1_STOP")
    else:
        b = Path("src/game/build.ts"); t = b.read_text(encoding="utf-8")
        b.write_text(t.replace('export const BUILD_TAG = "%s";' % pre, 'export const BUILD_TAG = "%s";' % FINAL_TAG, 1), encoding="utf-8")
        n = 0; needle = 'assert.equal(BUILD_TAG, "%s")' % pre
        for p in sorted(Path("scripts").rglob("*.mjs")):
            s = p.read_text(encoding="utf-8"); c = s.count(needle)
            if c:
                p.write_text(s.replace(needle, 'assert.equal(BUILD_TAG, "%s")' % FINAL_TAG), encoding="utf-8"); n += c
                print("  %s: %d" % (p, c))
        print("H1 asserts_changed=%d (must equal Part A H1_EXPECT)" % n)
        tag = export_tag("src/game/build.ts")
        print("%s H1 BUILD_TAG now %s" % ("PASS:" if tag == FINAL_TAG else "STOP:", tag))
        print("H1_DONE" if tag == FINAL_TAG else "H1_STOP")
except Exception:
    traceback.print_exc(); print("STOP: H1 crashed"); print("H1_STOP")
PY
