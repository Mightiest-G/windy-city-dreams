#!/usr/bin/env bash
# rc7-later-gates H1 (hand step, after safe.diff applies): BUILD_TAG -> rc7-later-gates and retag every
# assert.equal(BUILD_TAG, "<PRE_TAG>") in scripts/*.mjs. Run from the project root: bash h1.sh
# Prints PASS / STOP lines and H1_DONE or H1_STOP. Never exits your shell (no exit / exec / tee).
set -uo pipefail
H1_SCRIPT_DIR=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
PYTHONPATH="$H1_SCRIPT_DIR${PYTHONPATH:+:$PYTHONPATH}" python3 - <<'PY'
import sys, traceback
try:
    from pathlib import Path
    from readback_lib import ACCEPTED_TAGS, FINAL_TAG, export_tag, markers, mask_comments
    pre = export_tag("src/game/build.ts")
    print("H1 PRE_TAG=%s" % pre)
    bad = 0
    if pre not in ACCEPTED_TAGS:
        print("STOP: H1 PRE_TAG %r is not one of %s; nothing changed" % (pre, ", ".join(ACCEPTED_TAGS)))
        print("H1_STOP"); sys.exit(1)
    m = markers(Path("."))
    if not (m["act1"] and m["affinity"] and m["act2"]) or (pre == "rc7-hall-cam" and not m["hallcam"]):
        print("STOP: H1 earlier-package markers missing %s; nothing changed" % m)
        print("H1_STOP"); sys.exit(1)
    b = Path("src/game/build.ts"); t = b.read_text(encoding="utf-8")
    old = 'export const BUILD_TAG = "%s";' % pre
    new = 'export const BUILD_TAG = "%s";' % FINAL_TAG
    b.write_text(t.replace(old, new, 1), encoding="utf-8")
    n = 0
    needle = 'assert.equal(BUILD_TAG, "%s")' % pre
    for p in sorted(Path("scripts").rglob("*.mjs")):
        if p.name == "wcd-rc7-later-gates.test.mjs":
            continue
        s = p.read_text(encoding="utf-8")
        c = s.count(needle)
        if c:
            p.write_text(s.replace(needle, 'assert.equal(BUILD_TAG, "%s")' % FINAL_TAG), encoding="utf-8")
            n += c
            print("  %s: %d" % (p, c))
    print("H1 asserts_changed=%d (compare with Part A H1_EXPECT)" % n)
    tag = export_tag("src/game/build.ts")
    print("%s H1 BUILD_TAG now %s" % ("PASS:" if tag == FINAL_TAG else "STOP:", tag))
    print("H1_DONE" if tag == FINAL_TAG else "H1_STOP")
except Exception:
    traceback.print_exc(); print("STOP: H1 crashed"); print("H1_STOP"); sys.exit(1)
PY
