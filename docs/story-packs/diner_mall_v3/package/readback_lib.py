"""Shared helpers for rc7-diner-mall v2 partA.sh / partB.sh. Stdlib only. Code searches skip // and /* */ comments."""
from __future__ import annotations

import hashlib
import re
import sys
import traceback
from pathlib import Path

# Publish order before diner-mall. THIS IS THE ONE-LINE CHANGE if a package drops out
# (delete that tuple). Default assumption, stated in the release note: diner-mall ships
# last, after Act I, affinity, Act II, hall-cam and later-gates. Hall-cam is not yet
# approved and may be removed from this list if it does not ship first.
EXPECTED_STACK = (
    ("act1", "rc7-act1-v42b"),
    ("affinity", "rc7-affinity-raw"),
    ("act2", "rc7-act2-v11a"),
    ("hall-cam", "rc7-hall-cam"),
    ("later-gates", "rc7-later-gates"),
)

def predecessor_tag() -> str:
    """The only start tag Part A accepts: the last package in EXPECTED_STACK."""
    return EXPECTED_STACK[-1][1]

# kept for leftover-H1 checks in Part B (every tag this stack might have used)
ACCEPTED_TAGS = tuple(tag for _, tag in EXPECTED_STACK)
FINAL_TAG = "rc7-diner-mall"

FORBIDDEN = [
    "src/game/city.ts",
    "src/game/shops.ts",
    "src/game/dress.ts",
    "src/game/neighborhoods.ts",
    "src/game/city-ground.ts",
    "src/game/camera.ts",
    "src/game/world.tsx",
]

# Each accepted start tag is allowed only when every earlier package's markers are present.
REQUIRED_MARKERS = {
    "rc7-act1-v42b": ("act1",),
    "rc7-affinity-raw": ("act1", "affinity"),
    "rc7-act2-v11a": ("act1", "affinity", "act2"),
    "rc7-hall-cam": ("act1", "affinity", "act2", "hall-cam"),
    "rc7-later-gates": ("act1", "affinity", "act2", "hall-cam", "later-gates"),
}


def mask_comments(src: str) -> str:
    out = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        c2 = src[i + 1] if i + 1 < n else ""
        if c == "/" and c2 == "/":
            out.append("  "); i += 2
            while i < n and src[i] != "\n":
                out.append(" "); i += 1
            continue
        if c == "/" and c2 == "*":
            out.append("  "); i += 2
            while i < n and not (src[i] == "*" and i + 1 < n and src[i + 1] == "/"):
                out.append("\n" if src[i] == "\n" else " "); i += 1
            if i < n:
                out.append("  "); i += 2
            continue
        if c in ("'", '"', "`"):
            q = c; out.append(c); i += 1
            while i < n:
                out.append(src[i])
                if src[i] == "\\" and i + 1 < n:
                    out.append(src[i + 1]); i += 2; continue
                if src[i] == q:
                    i += 1; break
                i += 1
            continue
        out.append(c); i += 1
    return "".join(out)


def read(path: str) -> str:
    return Path(path).read_text(encoding="utf-8")


def code_of(path: str) -> str:
    return mask_comments(read(path))


def count_code(path: str, needle: str) -> int:
    return code_of(path).count(needle)


def export_tag(build_ts: str) -> str:
    tags = []
    for line in Path(build_ts).read_text(encoding="utf-8").splitlines():
        m = re.match(r'export const BUILD_TAG = "([^"]+)";\s*$', line.strip())
        if m:
            tags.append(m.group(1))
    return tags[0] if len(tags) == 1 else ""


def count_h1_asserts(scripts_dir: str, tag: str) -> int:
    needle = 'assert.equal(BUILD_TAG, "%s")' % tag
    n = 0
    root = Path(scripts_dir)
    if not root.exists():
        return 0
    for p in root.rglob("*.mjs"):
        n += mask_comments(p.read_text(encoding="utf-8")).count(needle)
    return n


def _exists(root: Path, *parts: str) -> bool:
    return (root.joinpath(*parts)).exists()


def markers(root: Path) -> dict:
    """AND markers. affinity.ts is present in plain Act I, so it is never a marker.
    Act II requires both the source file and the test. Affinity requires the test.
    """
    root = Path(root)
    scripts = root / "scripts"
    later_test = False
    if scripts.exists():
        later_test = (
            (scripts / "wcd-rc7-later-gates.test.mjs").exists()
            or any(scripts.glob("*later-gates*.test.mjs"))
            or any(scripts.glob("*turn-away*.test.mjs"))
        )
    later_src = (
        _exists(root, "src", "game", "later-gates.ts")
        or _exists(root, "src", "game", "turn-away.ts")
        or (any((root / "src" / "game").glob("*later-gates*")) if (root / "src" / "game").exists() else False)
    )
    return {
        "act1": _exists(root, "src", "game", "act1-v42b.ts") and _exists(root, "scripts", "wcd-rc7-act1-v42b.test.mjs"),
        "affinity": _exists(root, "scripts", "wcd-affinity-raw.test.mjs"),
        "act2": _exists(root, "src", "game", "act2-v11a.ts") and _exists(root, "scripts", "wcd-rc7-act2-v11a.test.mjs"),
        "hall-cam": _exists(root, "scripts", "wcd-rc7-hall-cam.test.mjs"),
        "later-gates": later_test or later_src,
    }


def missing_stack_markers(marks: dict) -> list[str]:
    """Every package in EXPECTED_STACK must have its markers. AND, not OR."""
    return [key for key, _tag in EXPECTED_STACK if not marks.get(key)]


def missing_markers(tag: str, marks: dict) -> list[str]:
    # back-compat name: for the accepted predecessor, the whole stack must be present
    if tag != predecessor_tag():
        return ["tag is not the fully-stacked predecessor (%s)" % predecessor_tag()]
    return missing_stack_markers(marks)


def sha(path: str) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def snapshot_lines() -> list[str]:
    return ["%s %s" % (f, sha(f)) for f in FORBIDDEN]


def sums_entries(sums_path: str) -> dict:
    out = {}
    for ln in Path(sums_path).read_text(encoding="utf-8").splitlines():
        parts = ln.split()
        if len(parts) == 2 and parts[1].startswith("public/models/"):
            out[parts[1]] = parts[0]
    return out


def run_guarded(fn, name: str) -> int:
    try:
        return int(fn())
    except Exception:
        traceback.print_exc()
        print("STOP: Python exception in %s" % name)
        return 1


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "mask":
        sys.stdout.write(mask_comments(Path(sys.argv[2]).read_text(encoding="utf-8")))
