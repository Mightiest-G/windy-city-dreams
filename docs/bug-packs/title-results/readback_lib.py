"""Shared helpers for rc7-title-results partA.sh / partB.sh / h1.sh (Windy City Dreams). Stdlib only.
Code searches skip // and /* */ comments (strings are kept). Every check prints PASS: or STOP:; the shell wrapper counts
STOP lines and treats any non-zero exit or traceback as a STOP.

The expected predecessor stack is NOT defined here: it is the EXPECTED_STACK line at the top of partA.sh, passed in the
TITLE_RESULTS_STACK environment variable. A missing variable is a STOP (crash), never a default.
"""
from __future__ import annotations

import hashlib
import os
import re
from pathlib import Path

FINAL_TAG = "rc7-title-results"

# Every marker of a package must be present (AND). Files are paths; ("code", path, needle) is a comment-masked search.
# affinity.ts alone is never a marker (it already exists in plain Act I).
MARKERS = {
    "act1": [("file", "src/game/act1-v42b.ts"), ("file", "scripts/wcd-rc7-act1-v42b.test.mjs")],
    "affinity": [("file", "scripts/wcd-affinity-raw.test.mjs"), ("code", "src/game/affinity.ts", "export function enforcedGatesAt(")],
    "act2": [("file", "src/game/act2-v11a.ts"), ("file", "scripts/wcd-rc7-act2-v11a.test.mjs")],
    "hall-cam": [("file", "scripts/wcd-rc7-hall-cam.test.mjs"), ("code", "src/game/camera.ts", "export function housePreferSpot(")],
    "later-gates": [("file", "src/game/later-gates.ts"), ("file", "src/game/later-gates.data.ts"), ("file", "scripts/wcd-rc7-later-gates.test.mjs")],
    "diner-mall": [("file", "src/game/storefront-assets.ts"), ("file", "src/game/optional-kit.ts"), ("file", "scripts/wcd-rc7-diner-mall.test.mjs"),
                   ("code", "src/game/storefront-assets.ts", "export const DINER_2774")],
    "city-map": [("file", "src/game/city-map.ts"), ("file", "src/game/city-minimap-view.tsx"), ("file", "scripts/wcd-rc7-city-map.test.mjs"),
                 ("code", "src/game/city-map.ts", "export function mapKeyOpens(")],
    # save-settings v0.2: the 3 manual + 1 autosave rows, the slot picker / overwrite confirm and settings this package builds on.
    "save-settings": [("file", "src/game/save-slots.ts"), ("file", "src/game/settings.ts"), ("file", "src/game/save-menu.ts"),
                      ("file", "src/game/save-settings-view.tsx"), ("file", "scripts/wcd-rc7-save-settings.test.mjs"),
                      ("code", "src/game/save-menu.ts", "export function installSaveMenu("), ("code", "src/game/save-menu.ts", "export function startNewGame("),
                      ("code", "src/game/save-menu.ts", "export function openSaveLoad("), ("code", "src/game/save-slots.ts", "export function newestSlot("),
                      ("code", "src/game/save-settings-view.tsx", "export function SaveSettingsLayer(")],
}

# Files this package must not change (Part A records, Part B compares). Directories are hashed as a whole.
FORBIDDEN = [
    "src/game/dungeon.ts", "src/game/dream.ts", "src/game/logic.ts", "src/game/content.ts",
    "src/game/interact.ts", "src/game/input.ts", "src/game/world.tsx", "src/game/camera.ts", "src/game/audio.ts",
    "src/game/affinity.ts", "src/game/endings.ts", "src/game/endings.data.ts", "src/game/save-slots.ts", "src/game/settings.ts",
    "src/game/storefront-assets.ts", "src/game/later-gates.ts", "src/game/city-minimap-view.tsx", "src/styles.css",
    "src/lib", "server", ".vercel", "src/routes",
]

NEW_FILES = ["src/game/title-menu.ts", "src/game/title-view.tsx", "src/game/menu-pad.ts", "src/game/results.ts", "src/game/results-view.tsx", "scripts/wcd-rc7-title-results.test.mjs"]
TEST_COUNT = 35


def expected_stack() -> list[tuple[str, str]]:
    raw = os.environ["TITLE_RESULTS_STACK"]  # KeyError (traceback) = STOP: partA.sh must pass its list
    out = []
    for item in raw.split():
        key, tag = item.split(":", 1)
        if key not in MARKERS:
            raise ValueError("EXPECTED_STACK names %r, which has no marker set in readback_lib.MARKERS" % key)
        out.append((key, tag))
    if not out:
        raise ValueError("EXPECTED_STACK is empty")
    return out


def predecessor_tag() -> str:
    return expected_stack()[-1][1]


def mask_comments(src: str) -> str:
    out = []
    i, n = 0, len(src)
    while i < n:
        c = src[i]
        c2 = src[i + 1] if i + 1 < n else ""
        if c == "/" and c2 == "/":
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
                if q != "`" and src[i] == "\n":
                    i += 1; break
                i += 1
            continue
        out.append(c); i += 1
    return "".join(out)


def read(path: str) -> str:
    return Path(path).read_text(encoding="utf-8")  # invalid UTF-8 raises = STOP


def code_of(path: str) -> str:
    return mask_comments(read(path))


def count_code(path: str, needle: str) -> int:
    return code_of(path).count(needle)


def code_lines(path: str, needle: str) -> list[int]:
    return [i for i, ln in enumerate(code_of(path).splitlines(), 1) if needle in ln]


def export_tag(build_ts: str) -> str:
    tags = []
    for line in code_of(build_ts).splitlines():
        m = re.match(r'export const BUILD_TAG = "([^"]+)";\s*$', line.strip())
        if m:
            tags.append(m.group(1))
    return tags[0] if len(tags) == 1 else ""


def count_h1_asserts(scripts_dir: str, tag: str) -> int:
    needle = 'assert.equal(BUILD_TAG, "%s")' % tag
    root = Path(scripts_dir)
    return sum(mask_comments(p.read_text(encoding="utf-8")).count(needle) for p in root.rglob("*.mjs")) if root.exists() else 0


def marker_report(root: str = ".") -> dict:
    """{package: [(description, present)]} for every package in MARKERS."""
    r = Path(root)
    out = {}
    for key, items in MARKERS.items():
        rows = []
        for it in items:
            if it[0] == "file":
                rows.append((it[1], (r / it[1]).is_file()))
            else:
                p = r / it[1]
                rows.append(("%s :: %s" % (it[1], it[2]), p.is_file() and it[2] in mask_comments(p.read_text(encoding="utf-8"))))
        out[key] = rows
    return out


def missing_markers(root: str = ".") -> list[str]:
    rep = marker_report(root)
    return ["%s (%s)" % (key, desc) for key, _tag in expected_stack() for desc, ok in rep[key] if not ok]


def _digest(path: Path) -> str:
    h = hashlib.sha256()
    if path.is_dir():
        for p in sorted(x for x in path.rglob("*") if x.is_file()):
            h.update(str(p.relative_to(path)).encode()); h.update(b"\0"); h.update(p.read_bytes())
        return "dir:" + h.hexdigest()
    if path.is_file():
        return hashlib.sha256(path.read_bytes()).hexdigest()
    return "absent"


def snapshot_lines() -> list[str]:
    return ["%s %s" % (f, _digest(Path(f))) for f in FORBIDDEN]


def fn_body(src: str, start: str, open_after: str = "") -> str:
    """Text from `start` to the brace that closes its body. `open_after`: the body's `{` comes after this text
    (for signatures with type literals, e.g. "): boolean")."""
    i = src.find(start)
    if i < 0:
        return ""
    k = src.find(open_after, i) + len(open_after) if open_after else i
    j = src.find("{", k)
    depth = 0
    while j < len(src):
        if src[j] == "{":
            depth += 1
        elif src[j] == "}":
            depth -= 1
            if depth == 0:
                return src[i:j + 1]
        j += 1
    return src[i:]
