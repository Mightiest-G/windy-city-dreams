# WCD style tokens (extension of the current `src/styles.css`)

Base palette and fonts are kept exactly as the build has them (`src/styles.css` L3–15). Everything below **adds** tokens; nothing is renamed, so the current overlay keeps working while screens migrate.
Contrast = WCAG 2.x relative-luminance ratio, computed for this doc (same formula as `workflows/color/scripts/check_contrast.py`). Bars: body text 4.5:1, large text (≥24px, or ≥18.66px bold) 3:1, UI parts / focus rings 3:1.

## 1. Color

### 1.1 Base (unchanged)
| Token | Hex | Role |
|---|---|---|
| `--color-ink` | #141820 | page / overlay background |
| `--color-ink-2` | #1c2430 | raised panel (Phone sheet) |
| `--color-panel` | #263140 | cards, buttons |
| `--color-line` | #3c4a5c | hairlines (decorative only, see 1.3) |
| `--color-paper` | #f3eadc | primary text |
| `--color-mute` | #9c9386 | secondary text **on ink / ink-2 only** |
| `--color-amber` | #e2a04a | accent, primary action, focus |
| `--color-brick` | #c4503c | danger fills only (never text on dark) |

### 1.2 New tokens
| Token | Hex | Role |
|---|---|---|
| `--color-mute-strong` | #b8afa1 | secondary text on `panel` and on `line` (replaces `mute` there) |
| `--color-line-strong` | #5d6f86 | borders that must be seen: inputs, wheel slot rims, bar tracks (3.46:1 on ink) |
| `--color-brick-hi` | #e8765f | danger/negative **text**, HP fill, negative deltas |
| `--color-hp` | #e8765f (= brick-hi) | HP fill |
| `--color-hp-track` | #3a1f1c | HP track |
| `--color-de` | #72b8f0 | Dream Energy fill (combat only) |
| `--color-de-track` | #18293b | DE track |
| `--color-good` | #9bd67f | positive delta (+4/+7/+10), buff rim |
| `--color-scrim` | rgb(20 24 32 / .78) | behind modal panels over the 3D canvas |
| `--color-dream` | #b4a6f5 | dream-realm chrome tint (shared hue with Sigma; realm chrome only, never on the waking wheel) |

### 1.3 Contrast table (fg on bg)
| Pair | ink #141820 | ink-2 #1c2430 | panel #263140 | Verdict |
|---|---|---|---|---|
| paper | 14.91 | 13.10 | 11.04 | pass everywhere |
| **mute #9c9386** | 5.87 | 5.16 | **4.34** | **fails body on panel** (build uses it there: overlay.tsx L236, L327, L372, L385, L393, L416) → use `mute-strong` |
| mute-strong #b8afa1 | 8.20 | 7.20 | 6.07 | pass |
| amber | 7.92 | 6.96 | 5.87 | pass (text, focus ring) |
| **brick #c4503c** | **3.86** | 3.39 | **2.86** | fails as text; bar fill on ink-track only passes UI 3:1 marginally → use brick-hi |
| brick-hi #e8765f | 6.08 | 5.35 | 4.50 | pass (4.50 on panel = exactly at bar; prefer ink behind small text) |
| de #72b8f0 | 8.32 | 7.31 | 6.16 | pass |
| **line #3c4a5c as border** | 1.97 | 1.73 | **1.46** | fails UI 3:1 → card edge on panel invisible; use line-strong for meaningful edges |
| line-strong #5d6f86 | 3.46 | 3.04 | 2.56 | pass on ink/ink-2; on panel use paper/amber rims for state |
| ink on amber (solid button) | 7.92 | | | pass |
| **paper on brick (danger button)** | 3.86 | | | **fails 14px body** (overlay.tsx L45, L52) → ink on brick-hi (6.08) |

## 2. Seven flavor tokens (waking wheel only)
All seven are always selectable (v2 policy item 5); there is no dimmed/locked/stat-gated slot state. Color never carries meaning alone: each slot always shows **icon + text label + number key** in a **fixed position** (dialogue-wheel.md §2). Icons are `lucide-react` (^0.510.0, package.json L64).

| Slot | Flavor | Token | Hex (v2, CVD-tuned) | was | on ink | on panel | lucide-react | Why the icon |
|---|---|---|---|---|---|---|---|---|
| 1 (top) | Direct | `--color-flavor-direct` | #abdfff | #72b8f0 | 12.47 | 9.23 | `Target` | says the thing |
| 2 | Witty | `--color-flavor-witty` | #f2cf5b | same | 11.73 | 8.68 | `Laugh` | humor |
| 3 | Flirt | `--color-flavor-flirt` | #f98aaa | #f28bab | 7.83 | 5.79 | `Heart` | romance |
| 4 | Aggressive | `--color-flavor-aggressive` | #ff7046 | #f5845f | 6.48 | 4.80 | `Flame` | confrontational pressure (can score +10 against injustice, v2 guidance) |
| 5 | Sigma | `--color-flavor-sigma` | #b6a4f3 | #b4a6f5 | 8.12 | 6.01 | `Anchor` | self-possessed, unmoved |
| 6 | Deflect | `--color-flavor-deflect` | #5fd0c0 | same | 9.54 | 7.06 | `CornerUpRight` | gentle redirection |
| 7 | Empathetic | `--color-flavor-empathetic` | #bde39f | #9bd67f | 12.40 | 9.18 | `HandHeart` | validation |

Labels are paper on ink (14.91:1); the flavor color is used for the rim and icon (UI bar 3:1), so every flavor color passes with room to spare. Warm flavors sit on the right of the wheel (Witty, Flirt, Aggressive), cool ones on the left (Sigma, Deflect, Empathetic), and Direct is at the top. `--color-de` stays #72b8f0, so Dream Energy no longer shares a hex with Direct.

### 2.1 Color-vision-deficiency simulation
Method: `tools/cvd_flavors.py`. Machado, Oliveira & Fernandes 2009 matrices at severity 1.0 (protanopia, deuteranopia, tritanopia), applied in linear sRGB, then CIELAB (D65) and **CIEDE2000** for every one of the 21 flavor pairs. Contrast is the lowest flavor-vs-background ratio after simulating both colors. Rule of thumb: ΔE00 < 3 reads as "same color" side by side, and ≥ 10 is clearly different.

**Original v1 palette**
| Vision | Min pairwise ΔE00 (pair) | 2nd lowest | min contrast vs ink | vs panel |
|---|---|---|---|---|
| normal | 19.2 (Direct/Sigma) | 20.3 (Deflect/Empathetic) | 7.07 | 5.23 |
| protan | 3.2 (Direct/Sigma) | 6.1 (Witty/Empathetic) | 5.83 | 4.25 |
| deutan | 0.9 (Direct/Sigma) | 7.1 (Aggressive/Empathetic) | 7.88 | 5.89 |
| tritan | 5.8 (Flirt/Aggressive) | 6.1 (Direct/Deflect) | 6.62 | 4.88 |

The v1 palette failed. Direct and Sigma collapsed under deuteranopia (ΔE 0.9) and protanopia (3.2).

**Adopted palette (above)**. The search kept hue families and maximised the worst-case ΔE across all four vision types, with contrast ≥ 4.5 on panel for normal vision.
| Vision | Min pairwise ΔE00 (pair) | 2nd lowest | min contrast vs ink | vs panel |
|---|---|---|---|---|
| normal | 20.1 (Direct/Sigma) | 20.2 (Deflect/Empathetic) | 6.48 | 4.80 |
| protan | 10.1 (Witty/Empathetic) | 13.9 (Flirt/Deflect) | 5.00 | 3.64 |
| deutan | 10.9 (Witty/Empathetic) | 10.9 (Flirt/Deflect) | 7.46 | 5.58 |
| tritan | 10.1 (Direct/Deflect) | 10.3 (Flirt/Aggressive) | 5.59 | 4.12 |

Result: the minimum pairwise ΔE00 is **≥ 10.1 in every vision type**, up from 0.9. The tightest pairs are Witty/Empathetic (protan), Direct/Deflect (tritan) and Flirt/Aggressive (tritan). Witty/Empathetic (slots 2/7) and Direct/Deflect (1/6) are not adjacent on the wheel. Flirt/Aggressive (3/4) are adjacent, so for tritans they are told apart by icon (Heart vs Flame), label and key. The worst simulated rim contrast is Aggressive on panel for protans at 3.64:1, which still passes the 3:1 UI bar. Identity never depends on color: the **fixed slot, number key, icon and text label** are always present, so the wheel works in grayscale. The optional high-distinction palette (Bible L71 color-blind setting) is now less necessary; keep it as a setting that adds pattern rims (solid / dashed / double) per slot.

## 3. Type scale (Outfit body, Fraunces display)
Minimum in-game text is 14px (current build uses 12px `text-xs` for content: overlay.tsx L133, L159, L236, L327, L385, L416, L554, L563). User-scalable via `--text-scale` (Settings: 100/115/130%).

| Token | px / line-height | Font | Use |
|---|---|---|---|
| `--text-micro` | 13 / 16, +0.08em, uppercase, 600 | Outfit | eyebrow labels only (never content) |
| `--text-sm` | 14 / 20 | Outfit | secondary text, log lines on mobile |
| `--text-base` | 16 / 24 | Outfit | body, dialogue lines, choices |
| `--text-lg` | 18 / 26 | Outfit 500 | dialogue line on desktop, wheel labels |
| `--text-num` | 16 / 20, `font-variant-numeric: tabular-nums` 600 | Outfit | all numerals (HP 1,234 / 1,800) |
| `--text-h3` | 22 / 28 | Fraunces 600 | panel titles, speaker name |
| `--text-h2` | 30 / 36 | Fraunces 600 | screen titles |
| `--text-h1` | 44 / 48 | Fraunces 600 | title, victory |

Numerals: bars reserve width for **5 characters + separator** ("1,234 / 1,800") with tabular figures so 3–4 digit values never reflow. Act II bosses go to 900 HP (Real Alex, Story Bosses L19); 4 digits only show if a later act is pulled in, but the layout already fits it.

## 4. Spacing, radius, size
4-based: `--space-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 24, `-6` 32, `-7` 48. Radius: keep `--radius-card` 1rem; add `--radius-pill` 999px, `--radius-chip` .5rem. Touch target min 44×44 (wheel slots 56 mobile / 64 desktop). Safe-area padding `env(safe-area-inset-*)` on all edge-anchored HUD.

## 5. Focus style
```css
:where(button, [role="button"], [role="menuitemradio"], a, [tabindex]):focus-visible {
  outline: 3px solid var(--color-amber);   /* 7.92:1 on ink, 5.87 on panel */
  outline-offset: 2px;
  box-shadow: 0 0 0 5px var(--color-ink);   /* keeps ring visible over the 3D canvas */
}
```
Wheel slots: focus = amber ring **plus** slot scales 1.08 and its full line text shows in the center readout, so focus is visible without color.

## 6. Motion
| Token | Value | Use |
|---|---|---|
| `--dur-fast` | 120ms | hover, press |
| `--dur-base` | 200ms | panel enter, wheel open |
| `--dur-slow` | 360ms | bar drain, affinity toast |
| `--ease-out` | cubic-bezier(.2,.8,.2,1) | enter |
| `--ease-in-out` | cubic-bezier(.6,0,.4,1) | bar drain |

Bars: "ghost" segment drains after 360ms so damage reads. Status badges may pulse (Specials txt "can pulse, shimmer, or glitch") at most 1 cycle per 2s.
`prefers-reduced-motion: reduce` **and** the in-game Reduce Motion toggle (Bible L71): no scale/glitch/pulse, bars jump instantly with a 1-frame numeric update, toasts fade only (opacity 120ms), no camera shake. The build's global kill switch (styles.css L34–39) stays as a backstop.

## 7. Tailwind v4 `@theme` block (drop-in)
```css
@theme {
  --color-mute-strong:#b8afa1; --color-line-strong:#5d6f86; --color-brick-hi:#e8765f;
  --color-hp:#e8765f; --color-hp-track:#3a1f1c; --color-de:#72b8f0; --color-de-track:#18293b;
  --color-good:#9bd67f; --color-dream:#b4a6f5;
  --color-flavor-direct:#abdfff; --color-flavor-witty:#f2cf5b; --color-flavor-flirt:#f98aaa;
  --color-flavor-aggressive:#ff7046; --color-flavor-sigma:#b6a4f3; --color-flavor-deflect:#5fd0c0;
  --color-flavor-empathetic:#bde39f;
  --text-micro:13px; --text-sm:14px; --text-base:16px; --text-lg:18px;
  --radius-pill:999px; --radius-chip:.5rem;
  --ease-out:cubic-bezier(.2,.8,.2,1);
}
```
