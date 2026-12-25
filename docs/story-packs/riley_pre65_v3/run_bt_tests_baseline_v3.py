#!/usr/bin/env python3
"""Run tests/riley_pre65_bt.test.mjs against the STAGED tree (read-only via temp symlinks)
and record bt_tests_baseline.v3.json."""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
STAGE = "/workspace/act2_v11a_aff_sim"


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def main():
    td = tempfile.mkdtemp(prefix="riley_probe_")
    os.makedirs(td + "/tests")
    os.symlink(STAGE + "/src", td + "/src")
    nm = STAGE + "/node_modules"
    if not os.path.isdir(nm):
        nm = os.path.join(os.path.dirname(HERE), "_tools_jiti", "node_modules")
    os.symlink(nm, td + "/node_modules")
    open(td + "/package.json", "w").write(open(STAGE + "/package.json").read())
    src = open(os.path.join(HERE, "tests", "riley_pre65_bt.test.mjs"), encoding="utf-8").read()
    open(td + "/tests/riley_pre65_bt.test.mjs", "w", encoding="utf-8").write(src)

    r = subprocess.run(
        ["node", "--test", "--test-reporter=tap", "riley_pre65_bt.test.mjs"],
        cwd=td + "/tests",
        capture_output=True,
        text=True,
        timeout=240,
    )
    res = {}
    for m in re.finditer(r"^(not ok|ok) \d+ - (.*)$", r.stdout, re.M):
        title = m.group(2)
        res[title] = m.group(1) == "ok"

    red = [k for k in res if k.endswith("[RED-NOW]")]
    green = [k for k in res if k.endswith("[GREEN-NOW]")]
    mislabeled = [k for k in red if res[k]] + [k for k in green if not res[k]]
    unlabeled = [k for k in res if not (k.endswith("[RED-NOW]") or k.endswith("[GREEN-NOW]"))]
    build_tag = re.search(r'BUILD_TAG\s*=\s*"([^"]+)"', open(STAGE + "/src/game/build.ts").read()).group(1)

    out = dict(
        stage_tree=STAGE,
        build_tag=build_tag,
        stage_files_sha256={
            f: sha(STAGE + "/src/game/" + f)
            for f in ("content.ts", "act2-v11a.ts", "logic.ts", "scenes.ts", "store.ts", "endings.data.ts", "affinity.ts")
        },
        tests=len(res),
        red_now_expected=len(red),
        red_now_failing=sum(1 for k in red if not res[k]),
        green_now_expected=len(green),
        green_now_passing=sum(1 for k in green if res[k]),
        mislabeled=mislabeled,
        unlabeled=unlabeled,
        results=res,
    )
    json.dump(out, open(os.path.join(HERE, "bt_tests_baseline.v3.json"), "w"), indent=2)
    print(
        json.dumps(
            {
                k: out[k]
                for k in (
                    "build_tag",
                    "tests",
                    "red_now_expected",
                    "red_now_failing",
                    "green_now_expected",
                    "green_now_passing",
                    "mislabeled",
                    "unlabeled",
                )
            }
        )
    )
    if r.stderr:
        print("STDERR:", r.stderr, file=sys.stderr)
    sys.exit(1 if (mislabeled or unlabeled or not res) else 0)


if __name__ == "__main__":
    main()
