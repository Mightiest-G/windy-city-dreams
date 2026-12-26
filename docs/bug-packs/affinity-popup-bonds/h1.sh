#!/usr/bin/env bash
# rc7-affinity-popup-bonds H1 (hand step, after safe.diff applies): BUILD_TAG -> rc7-affinity-popup-bonds and retag every
# assert.equal(BUILD_TAG, "rc7-save-settings") in scripts/*.mjs (not the new test). Run from the project root: bash h1.sh
# Accepts ONLY the fully stacked predecessor with ALL stack markers present. Prints H1_DONE or H1_STOP. Never ends your shell.
set -uo pipefail
H1_SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
PYTHONPATH="$H1_SCRIPT_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 - <<'PY'
import sys, traceback
try:
    from pathlib import Path
    from readback_lib import FINAL_TAG, TEST_FILE, predecessor_tag, export_tag, markers, missing_stack_markers
    pre = export_tag("src/game/build.ts")
    print("H1 PRE_TAG=%s" % pre)
    if pre != predecessor_tag():
        print("STOP: H1 PRE_TAG %r is not the fully stacked predecessor %s; nothing changed" % (pre, predecessor_tag()))
        print("H1_STOP"); sys.exit(1)
    miss = missing_stack_markers(markers(Path(".")))
    if miss:
        print("STOP: H1 stack markers missing: %s; nothing changed" % "; ".join(miss))
        print("H1_STOP"); sys.exit(1)
    if not Path("src/game/affinity-popup-bonds-view.tsx").is_file():
        print("STOP: safe.diff is not applied (src/game/affinity-popup-bonds-view.tsx missing); nothing changed")
        print("H1_STOP"); sys.exit(1)
    b = Path("src/game/build.ts"); t = b.read_text(encoding="utf-8")
    b.write_text(t.replace('export const BUILD_TAG = "%s";' % pre, 'export const BUILD_TAG = "%s";' % FINAL_TAG, 1), encoding="utf-8")
    n = 0
    needle = 'assert.equal(BUILD_TAG, "%s")' % pre
    for p in sorted(Path("scripts").rglob("*.mjs")):
        if p.name == Path(TEST_FILE).name:
            continue
        s = p.read_text(encoding="utf-8")
        c = s.count(needle)
        if c:
            p.write_text(s.replace(needle, 'assert.equal(BUILD_TAG, "%s")' % FINAL_TAG), encoding="utf-8")
            n += c
            print("  %s: %d" % (p, c))
    print("H1 asserts_changed=%d (must equal Part A H1_EXPECT)" % n)
    tag = export_tag("src/game/build.ts")
    print("%s H1 BUILD_TAG now %s" % ("PASS:" if tag == FINAL_TAG else "STOP:", tag))
    print("H1_DONE" if tag == FINAL_TAG else "H1_STOP")
    if tag != FINAL_TAG:
        sys.exit(1)
except SystemExit:
    raise
except Exception:
    traceback.print_exc(); print("STOP: H1 crashed"); print("H1_STOP"); sys.exit(1)
PY
