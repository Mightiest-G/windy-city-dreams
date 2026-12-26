"""Shared helpers for rc7-later-gates partA.sh / partB.sh / h1.sh. Stdlib only. Code searches skip // and /* */ comments."""
from __future__ import annotations

import hashlib
import re
from pathlib import Path

ACCEPTED_TAGS = ("rc7-act2-v11a", "rc7-hall-cam")
FINAL_TAG = "rc7-later-gates"
NEW_FILES = ["src/game/later-gates.ts", "src/game/later-gates.data.ts", "scripts/wcd-rc7-later-gates.test.mjs"]
# Files this package must never touch (sha recorded in Part A, compared in Part B). build.ts changes only by H1.
FORBIDDEN = [
    "src/game/act1-v42b.ts",
    "src/game/act2-v11a.ts",
    "src/game/scenes.ts",
    "src/game/endings.ts",
    "src/game/types.ts",
    "src/game/overlay.tsx",
    "src/game/camera.ts",
    "src/game/world.tsx",
    "src/game/house-view.tsx",
    "src/game/input.ts",
    "src/game/city.ts",
    "src/game/city-kits.ts",
    "scripts/wcd-rc7-act1-v42b.test.mjs",
    "scripts/wcd-rc7-act2-v11a.test.mjs",
]
# Exact code lines safe.diff edits or anchors on (comments masked; each must occur exactly once).
ANCHORS = [
    ("src/game/affinity.ts", 'const hits = enforcedGatesAt(scene).filter((h) => h.who === who);'),
    ("src/game/affinity.ts", 'const hits = enforcedGatesAt(scene).filter((h) => (who ? h.who === who : true));'),
    ("src/game/endings.data.ts", "export const GATES_ENFORCED: Readonly<Partial<Record<GateId, readonly CharacterId[]>>> = {"),
    ("src/game/endings.data.ts", "  secondDate: WOMEN,\n};"),
    ("src/game/dialogue.ts", "export function applyAffinity(save: Save, who: CharacterId, kind: AffinityEvent, n: number, pick?: { scene: number; flavor: FlavorId }) {"),
    ("src/game/dialogue.ts", 'import type { FlavorId } from "./scenes";'),
    ("src/game/store.ts", 'import { enterGateScene } from "./affinity";'),
    ("src/game/store.ts", "const r = applyAffinity(save, popup.target, option, POPUP_DELTA[option]);"),
    ("src/game/store.ts", "          opened = entry.save;\n        }\n        const token = (get().emote?.token ?? 0) + 1;"),
    ("src/game/logic.ts", "return migrateAct2V11a(migrateAct1V42b(complete ? save : drafted));"),
    ("src/game/content.ts", "...ACT2_LINES,"),
    ("scripts/wcd-adv-affinity.test.mjs", "assert.equal(D.GATES_ENFORCED.home, undefined);"),
    ("scripts/wcd-adv-affinity.test.mjs", "assert.equal(D.GATES_ENFORCED.actVIIIRepair, undefined);"),
    ("scripts/wcd-affinity-raw.test.mjs", 'assert.equal(A.gateEnforced("actVIIIRepair", "riley"), false);'),
]


def mask_comments(src: str) -> str:
    """Replace // and /* */ comments with spaces, keeping length and newlines. Strings stay as-is."""
    out = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        c2 = src[i + 1] if i + 1 < n else ""
        if c == "/" and c2 == "/":
            out.append("  ")
            i += 2
            while i < n and src[i] != "\n":
                out.append(" ")
                i += 1
            continue
        if c == "/" and c2 == "*":
            out.append("  ")
            i += 2
            while i < n and not (src[i] == "*" and i + 1 < n and src[i + 1] == "/"):
                out.append("\n" if src[i] == "\n" else " ")
                i += 1
            if i < n:
                out.append("  ")
                i += 2
            continue
        if c in ("'", '"', "`"):
            q = c
            out.append(c)
            i += 1
            while i < n:
                out.append(src[i])
                if src[i] == "\\" and i + 1 < n:
                    out.append(src[i + 1])
                    i += 2
                    continue
                if src[i] == q or (src[i] == "\n" and q != "`"):
                    i += 1
                    break
                i += 1
            continue
        out.append(c)
        i += 1
    return "".join(out)


def read(path: str) -> str:
    return Path(path).read_text(encoding="utf-8")


def code_of(path: str) -> str:
    return mask_comments(read(path))


def count_code(path: str, needle: str) -> int:
    """Occurrences of needle in comment-masked code. Trailing comments on a line are blanked first."""
    return code_of(path).count(needle)


def count_code_lines(path: str, needle: str) -> int:
    """Like count_code, but compares with trailing whitespace stripped on every line (masking leaves spaces)."""
    code = "\n".join(ln.rstrip() for ln in code_of(path).split("\n"))
    return code.count("\n".join(ln.rstrip() for ln in needle.split("\n")))


def export_tag(build_ts: str) -> str:
    """The single `export const BUILD_TAG = "...";` code line, or "" when there is not exactly one."""
    tags = []
    for line in mask_comments(Path(build_ts).read_text(encoding="utf-8")).splitlines():
        m = re.match(r'export const BUILD_TAG = "([^"]+)";\s*$', line.strip())
        if m:
            tags.append(m.group(1))
    return tags[0] if len(tags) == 1 else ""


def count_h1_asserts(scripts_dir: str, tag: str) -> int:
    needle = 'assert.equal(BUILD_TAG, "%s")' % tag
    root = Path(scripts_dir)
    if not root.exists():
        return 0
    return sum(mask_comments(p.read_text(encoding="utf-8")).count(needle) for p in root.rglob("*.mjs"))


def markers(root: Path) -> dict:
    return {
        "act1": (root / "src/game/act1-v42b.ts").exists() and (root / "scripts/wcd-rc7-act1-v42b.test.mjs").exists(),
        "affinity": (root / "scripts/wcd-affinity-raw.test.mjs").exists() and "POPUP_FACTOR = 1" in read(str(root / "src/game/endings.data.ts")),
        "act2": (root / "src/game/act2-v11a.ts").exists() and (root / "scripts/wcd-rc7-act2-v11a.test.mjs").exists(),
        "hallcam": (root / "scripts/wcd-rc7-hall-cam.test.mjs").exists(),
    }


def sha(path: str) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


_H1_ASSERT = re.compile(r'assert\.equal\(BUILD_TAG, "[^"]*"\)')


def norm_sha(path: str) -> str:
    """sha256 of the file with every assert.equal(BUILD_TAG, "...") normalised, so the H1 retag is not a change."""
    t = Path(path).read_bytes()
    if path.endswith(".mjs"):
        t = _H1_ASSERT.sub('assert.equal(BUILD_TAG, "<H1>")', t.decode("utf-8")).encode("utf-8")
    return hashlib.sha256(t).hexdigest()


def snapshot_lines() -> list[str]:
    """sha256 of every forbidden file that exists ("absent" otherwise), one `path sha` line each (H1 asserts normalised)."""
    return ["%s %s" % (f, norm_sha(f) if Path(f).exists() else "absent") for f in FORBIDDEN]
