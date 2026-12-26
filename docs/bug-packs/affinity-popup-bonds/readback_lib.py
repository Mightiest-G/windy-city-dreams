"""Shared helpers for rc7-affinity-popup-bonds partA.sh / partB.sh / h1.sh. Stdlib only. Code searches skip // and /* */ comments."""
from __future__ import annotations

import hashlib
import re
import sys
import traceback
from pathlib import Path

# ============================================================================================
# EXPECTED_STACK: the publish order before this package, in one explicit list:
#   Act I, affinity, Act II, hall-cam, later-gates, diner-mall (v3), city-map, save-settings.
# This package ships after save-settings (the end of the confirmed stack). Part A accepts ONLY the
# last tag in this list (the fully stacked tree) and only when EVERY package's markers below are
# present together (AND, never OR). If a package is dropped from the order, delete its tuple here.
# ============================================================================================
EXPECTED_STACK = (
    ("act1", "rc7-act1-v42b"),
    ("affinity", "rc7-affinity-raw"),
    ("act2", "rc7-act2-v11a"),
    ("hall-cam", "rc7-hall-cam"),
    ("later-gates", "rc7-later-gates"),
    ("diner-mall", "rc7-diner-mall"),
    ("city-map", "rc7-city-map"),
    ("save-settings", "rc7-save-settings"),
)
FINAL_TAG = "rc7-affinity-popup-bonds"
TEST_FILE = "scripts/wcd-rc7-affinity-popup-bonds.test.mjs"
NEW_TESTS = 9

STACK_MARKERS = {
    "act1": ("src/game/act1-v42b.ts", "scripts/wcd-rc7-act1-v42b.test.mjs"),
    "affinity": ("scripts/wcd-affinity-raw.test.mjs",),
    "act2": ("src/game/act2-v11a.ts", "scripts/wcd-rc7-act2-v11a.test.mjs"),
    "hall-cam": ("scripts/wcd-rc7-hall-cam.test.mjs",),
    "later-gates": ("src/game/later-gates.ts", "src/game/later-gates.data.ts", "scripts/wcd-rc7-later-gates.test.mjs"),
    "diner-mall": ("src/game/storefront-assets.ts", "src/game/optional-kit.ts", "scripts/wcd-rc7-diner-mall.test.mjs"),
    "city-map": ("src/game/city-map.ts", "scripts/wcd-rc7-city-map.test.mjs"),
    "save-settings": ("src/game/save-slots.ts", "src/game/settings.ts", "src/game/save-settings-view.tsx", "scripts/wcd-rc7-save-settings.test.mjs"),
}

NEW_FILES = (
    "src/game/affinity-popup-bonds.ts",
    "src/game/affinity-popup-bonds-view.tsx",
    TEST_FILE,
)

# This package must change none of these (Part A records, Part B compares).
FORBIDDEN = [
    "src/game/store.ts",
    "src/game/logic.ts",
    "src/game/types.ts",
    "src/game/affinity.ts",
    "src/game/endings.ts",
    "src/game/endings.data.ts",
    "src/game/dialogue.ts",
    "src/game/dialogue.gen.ts",
    "src/game/input.ts",
    "src/game/touch.ts",
    "src/game/content.ts",
    "src/game/city-map.ts",
    "src/game/save-slots.ts",
    "src/game/settings.ts",
    "src/game/save-menu.ts",
    "src/game/save-settings-view.tsx",
    "src/game/world.tsx",
    "src/game/camera.ts",
    "src/styles.css",
    "package.json",
    "scripts/wcd-rc7-save-settings.test.mjs",
    "scripts/wcd-rc7-city-map.test.mjs",
]
# Whole trees that must not change (hashed file by file).
FORBIDDEN_TREES = ["src/lib", "server", ".vercel", "src/routes", "public"]


def predecessor_tag() -> str:
    return EXPECTED_STACK[-1][1]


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
                if q != "`" and src[i] == "\n":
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
        if p.name == Path(TEST_FILE).name:
            continue
        n += mask_comments(p.read_text(encoding="utf-8")).count(needle)
    return n


def markers(root: Path) -> dict:
    root = Path(root)
    return {key: all((root / f).is_file() for f in files) for key, files in STACK_MARKERS.items()}


def missing_stack_markers(marks: dict) -> list[str]:
    """Every package in EXPECTED_STACK must have ALL its marker files. AND, not OR."""
    out = []
    for key, _tag in EXPECTED_STACK:
        if not marks.get(key):
            out.append("%s (%s)" % (key, ", ".join(STACK_MARKERS[key])))
    return out


def sha(path: str) -> str:
    p = Path(path)
    if p.suffix == ".mjs" and p.parent.name == "scripts":
        # H1 legitimately retags BUILD_TAG assertions in scripts/*.mjs; compare them tag-normalised.
        t = re.sub(r'assert\.equal\(BUILD_TAG, "[^"]+"\)', 'assert.equal(BUILD_TAG, "<TAG>")', p.read_text(encoding="utf-8"))
        return hashlib.sha256(t.encode("utf-8")).hexdigest()
    return hashlib.sha256(p.read_bytes()).hexdigest()


def tree_sha(path: str) -> str:
    p = Path(path)
    if not p.exists():
        return "absent"
    h = hashlib.sha256()
    for f in sorted(x for x in p.rglob("*") if x.is_file()):
        h.update(str(f.relative_to(p)).encode()); h.update(b"\0"); h.update(f.read_bytes()); h.update(b"\0")
    return h.hexdigest()


def snapshot_lines() -> list[str]:
    lines = ["%s %s" % (f, sha(f) if Path(f).exists() else "absent") for f in FORBIDDEN]
    lines += ["%s/ %s" % (t, tree_sha(t)) for t in FORBIDDEN_TREES]
    return lines


def run_guarded(fn, name: str) -> int:
    try:
        return int(fn())
    except Exception:
        traceback.print_exc()
        print("STOP: Python exception in %s" % name)
        return 1

# ---- content checks shared by Part B -------------------------------------------------------

KEYK_HANDLER = re.compile(
    r"""(?:code|key)\s*(?:===|==|!==)\s*["']KeyK["']|["']KeyK["']\s*(?:===|==)\s*\w+\.(?:code|key)|case\s+["']KeyK["']|\bKeyK\s*:"""
)
VIEW_BUTTON = re.compile(r"""buttons\s*\??\.?\s*\[\s*8\s*\]|buttons\s*\.\s*at\s*\(\s*8\s*\)""")
LOG_SCREEN = re.compile(r"""ConversationLog|LogScreen|DialogueLog|conversation-log|data-log-screen""")
CLAMP_ZERO = re.compile(r"""Math\.max\(\s*0\s*,\s*(?:value|v|n|save\.affinity|affinity)\b""")
OWN = ("src/game/affinity-popup-bonds.ts", "src/game/affinity-popup-bonds-view.tsx", "src/game/overlay.tsx")


def game_sources() -> list:
    root = Path("src/game")
    return sorted(str(p) for p in root.rglob("*") if p.suffix in (".ts", ".tsx"))


def log_bind_findings() -> list:
    """KeyK handlers anywhere in src/game; View/Back pad button reads and Log screens in this package's files.
    city-map.ts keeps an unused reserved constant WHEEL_LOG_KEY_PROPOSED = "KeyK"; a reservation is not a handler."""
    out = []
    for f in game_sources():
        c = code_of(f)
        if KEYK_HANDLER.search(c):
            out.append("%s: KeyK handler" % f)
        if f in OWN and VIEW_BUTTON.search(c):
            out.append("%s: View/Back pad button (8) read" % f)
        if f in OWN and LOG_SCREEN.search(c):
            out.append("%s: Log screen" % f)
    for f in sorted(str(p) for p in Path("src/game").rglob("*")):
        if re.search(r"(ConversationLog|LogScreen|dialogue-log|conversation-log)", Path(f).name):
            out.append("%s: Log screen file" % f)
    return out


def clamp_zero_findings() -> list:
    out = []
    for f in OWN[:2]:
        if Path(f).is_file() and CLAMP_ZERO.search(code_of(f)):
            out.append("%s: clamps affinity at 0" % f)
    a = code_of("src/game/affinity.ts")
    if "Math.max(AFFINITY_RANGE.min, Math.min(AFFINITY_RANGE.max, n))" not in a:
        out.append("src/game/affinity.ts: clampAffinity is not the -500..+500 clamp")
    e = code_of("src/game/endings.data.ts")
    if not re.search(r"AFFINITY_RANGE = \{ min: -500, max: 500 \}", e):
        out.append("src/game/endings.data.ts: AFFINITY_RANGE is not -500..+500")
    return out


def numeric_const(path: str, name: str):
    m = re.search(r"export const %s = (-?\d+(?:\.\d+)?);" % re.escape(name), code_of(path))
    return float(m.group(1)) if m else None
