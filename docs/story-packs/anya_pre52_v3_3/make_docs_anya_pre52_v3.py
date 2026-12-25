#!/usr/bin/env python3
"""Write the human-readable files of the Anya pre-52 package v3 from the JSON the builder wrote.
Run after build_anya_pre52_v3.py. Backticks are written as the pilcrow in this source."""
import hashlib, json, os, re, sys
from collections import OrderedDict
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anya_affinity_analysis as AN
BT = chr(96)
SC = '/workspace/research/wcd-scenes/'
def W(name, text):
    with open(os.path.join(HERE, name), 'w', encoding='utf-8') as f: f.write(text.replace('¶', BT))
def sgn(n): return ('+%d' % n) if n > 0 else str(n)
L = json.load(open(os.path.join(HERE, 'anya_affinity_ledger.v3.json')))
P = json.load(open(os.path.join(HERE, 'wcd_anya_pre52_script.v3.json')))
B = json.load(open(os.path.join(HERE, 'build_output.v3.json')))
R = json.load(open(os.path.join(HERE, 'route_coverage_v3.json')))
loc = json.load(open(os.path.join(HERE, 'loc/en.anya_pre52.v3.json')))
NEW = P['new_lines']

def evalp(pick, popups=None, attend=None, ignored=()):
    """Worked test vectors. pick: {scene: flavor}; popups {9:'stay',29:'stay'}; attend: set of scenes attended (default all)."""
    popups = popups or {}; attend = set(AN.PRE if attend is None else attend); v = 0; steps = []
    for n in AN.PRE:
        c = AN.CFG[n]
        if c['gate'] == 'secondDate' and v < 0: steps.append('%d skipped (gate)' % n); continue
        if n in attend or c['mandatory']:
            r = c['wheel'][pick[n]]; v += r; s = '%d %s %s' % (n, pick[n], sgn(r))
            if c['popup']:
                pv = AN.POP[popups.get(n, 'stay')]; v += pv; s += ' / %s %s' % (popups.get(n, 'stay'), sgn(pv))
            steps.append(s)
        else:
            pen = -15 if (c['date'] and n not in ignored) else 0; v += pen; steps.append('%d %s %s' % (n, 'ignored (never accepted)' if n in ignored else 'skipped', sgn(pen)))
    return v, steps
canon = {n: AN.CFG[n]['canon'] for n in AN.PRE}
low = {n: 'empathetic' for n in AN.PRE}          # +4 in scenes 4, 29; check below
def lowest_pos(n): return [f for f, r in AN.CFG[n]['wheel'].items() if r == 4][0]
VEC = OrderedDict()
VEC['T1 canon, all five, Stay at 9 and 29'] = evalp(canon)
VEC['T2 best pick every wheel, Stay'] = evalp({n: [f for f, r in AN.CFG[n]['wheel'].items() if r == 10][0] for n in AN.PRE})
VEC['T3 lowest positive pick (+4) every wheel, Stay'] = evalp({n: lowest_pos(n) for n in AN.PRE})
VEC['T4 lowest positive pick (+4) every wheel, dismiss both pop-ups (the exact floor)'] = evalp({n: lowest_pos(n) for n in AN.PRE}, {9: 'dismiss', 29: 'dismiss'})
VEC['T5 Flirt (0) every wheel, Stay'] = evalp({n: 'flirt' for n in AN.PRE})
VEC['T6 scene 4 Sigma (-4), then best pick everywhere, Stay (second date skipped)'] = evalp({4: 'sigma', **{n: [f for f, r in AN.CFG[n]['wheel'].items() if r == 10][0] for n in (9, 14, 20, 29)}})
VEC['T7 scene 4 Aggressive (-10), then best pick everywhere (second date skipped)'] = evalp({4: 'aggressive', **{n: [f for f, r in AN.CFG[n]['wheel'].items() if r == 10][0] for n in (9, 14, 20, 29)}})
VEC['T8 canon, but the scene-9 invite is accepted, then missed (no-show -15)'] = evalp(canon, attend={4, 14, 20, 29})
VEC['T9 canon, skips optional 14 and 20 only'] = evalp(canon, attend={4, 9, 29})
VEC['T10 canon, but Leave at the scene-29 pop-up'] = evalp(canon, {9: 'stay', 29: 'leave'})
VEC['T11 Flirt at 4, then worst pick and Leave at 9 and 29, worst at 14 and 20 (the minimum)'] = evalp({4: 'flirt', 9: 'aggressive', 14: 'aggressive', 20: 'aggressive', 29: 'aggressive'}, {9: 'leave', 29: 'leave'})
VEC['T12 lowest positive pick (+4) every wheel, dismiss both pop-ups, but SKIPS 14 and 20 (turned away)'] = evalp({n: lowest_pos(n) for n in AN.PRE}, {9: 'dismiss', 29: 'dismiss'}, attend={4, 9, 29})
VEC['T13 lowest positive pick (+4) every wheel, Stay at both pop-ups, skips 14 and 20'] = evalp({n: lowest_pos(n) for n in AN.PRE}, {9: 'stay', 29: 'stay'}, attend={4, 9, 29})
VEC['T14 canon, but the scene-9 invite is never accepted (no penalty; Game Master confirmed UQ-1)'] = evalp(canon, attend={4, 14, 20, 29}, ignored={9})
assert VEC['T12 lowest positive pick (+4) every wheel, dismiss both pop-ups, but SKIPS 14 and 20 (turned away)'][0] == 12 == L['typical_positive']['skip_14_20']['floor_with_dismiss']
assert VEC['T13 lowest positive pick (+4) every wheel, Stay at both pop-ups, skips 14 and 20'][0] == 22 == L['typical_positive']['skip_14_20']['floor_with_stay']
assert VEC['T14 canon, but the scene-9 invite is never accepted (no penalty; Game Master confirmed UQ-1)'][0] == 36
assert VEC['T1 canon, all five, Stay at 9 and 29'][0] == L['canon'] == 48
assert VEC['T2 best pick every wheel, Stay'][0] == L['max'] == 60
assert VEC['T11 Flirt at 4, then worst pick and Leave at 9 and 29, worst at 14 and 20 (the minimum)'][0] == L['min'] == -70
assert VEC['T4 lowest positive pick (+4) every wheel, dismiss both pop-ups (the exact floor)'][0] == 20
vec_tbl = '| Test | Steps | Arrival at 52 | Gate |\n|---|---|---:|---|\n' + '\n'.join(
    '| %s | %s | %d | %s |' % (k, '; '.join(s), v, 'pass' if v >= 20 else 'turned away') for k, (v, s) in VEC.items())

# ---------------------------------------------------------------- ledger md
rows = []
for sc in L['scenes']:
    n = sc['scene']
    for f, r in sc['wheel'].items():
        rows.append('| %d | %s | %s%s | %s |' % (n, sc['heading'].split(' — ')[0] if n != 4 else sc['heading'], f + (' ★' if f == sc['canon_flavor'] else ''), '', sgn(r)))
    if sc['popup']:
        rows.append('| %d | pop-up (end) | Stay | +5 |' % n); rows.append('| %d | pop-up (end) | Leave | -15 |' % n); rows.append('| %d | pop-up (end) | dismiss | 0 |' % n)
    if sc['no_show']:
        rows.append('| %d | no-show (date scene accepted, then missed: burnout or deadline expiry, gate passed) | skip | -15 |' % n)
rows.append('| 38-51 | Act II before 52 | (no Anya wheel, pop-up, extra or phone effect) | 0 |')
ledger_rows = '\n'.join(rows)
sc_tbl = '\n'.join('| %d | %s | %s | %s | %s | %s |' % (
    s['scene'], s['heading'], 'mandatory' if s['mandatory'] else (s['attend_flag'] or 'optional'),
    ', '.join('%s %s' % (f, sgn(r)) for f, r in s['wheel'].items()), 'Stay +5 / Leave -15 / dismiss 0' if s['popup'] else 'none',
    ('second-date gate >= 0 before the scene; ' if s['gate'] else '') + ('no-show -15' if s['no_show'] else 'no no-show')) for s in L['scenes'])
mods = '\n'.join('| %s | %.1f%% |' % (k, 100 * v) for k, v in L['models'].items())
opts = '\n'.join('| %s | %s | %d | %d | %d | %d | %s |' % (o['label'], ', '.join(map(str, o['scenes'])) or 'none', o['max'], o['canon'], o['canon_margin'], o['positive_floor_stay'], ('%d (%s)' % (o['positive_floor_dismiss'], 'passes' if o['positive_floor_passes_with_dismiss'] else 'fails'))) for o in L['options'])
af = L['second_date']['after_fail']
led = '''# Anya affinity before scene 52: ledger and gate analysis (v2)

Story Editor. Windy City Dreams only. Raw values, no per-woman multiplier, pop-ups at face value, no-show -15 on date-flagged scenes only, Anya canon bonus 0. Every number below comes from the game-ready scene data (Act I v4.2b scenes 4, 9, 14, 20, 29 and Act II v1.1b scene 52) and is rebuilt by ¶anya_affinity_analysis.py¶.

## 1. The answer

| | Arrival at scene 52 | How |
|---|---:|---|
| **Maximum** | **%d** | best pick every wheel + Stay at 9 and 29 (10 + 15 + 10 + 10 + 15) |
| **Canon** | **%d** | Witty 10, Deflect 7 + Stay 5, Deflect 7, Witty 10, Empathetic 4 + Stay 5 (matches the Act I v4.2b canon end for Anya, 48.0) |
| **Typical positive** | **%d to %d** (mean about %d) | a player who picks a positive option every time (+4 / +7 / +10) and Stays at both pop-ups: floor %d, ceiling %d. With every pop-up dismissed the floor is exactly %d |
| **Minimum** | **%d** | Flirt (0) at 4 so the second date still opens, then the worst pick everywhere and Leave at 9 and 29 |

The gate is Anya >= +20 when scene 52 starts (user-locked). **+20 is reachable on the scripted path with 28 points to spare on canon**, and a player who picks a positive option each time clears it even if he dismisses every pop-up, **provided he attends all five scenes and keeps both date invites** (+4 everywhere: 20 with both pop-ups dismissed, 30 with Stay). If he skips the two optional scenes 14 and 20 he arrives at 12 (dismiss) or 22 (Stay) and, at 12, is turned away (T12, T13).

**But it is not reachable in the STAGED build today (rc7-act2-v11a, /workspace/act2_v11a_aff_sim).** That tree has no node for Anya's scenes 4, 9, 14, 20 or 29 (GROK_SCENES maps only ¶anya_room¶ = 52 for her; ¶scenes.ts¶ says "first meeting is scene 4 (not in this package)"), the Act II v1.1a package removed the ¶anya_2¶ +8/-6 effects that used to pad her number, and ¶anya_1¶ gives no affinity. Anya therefore arrives at 52 with **0 in that tree**, and a +20 gate would turn away every player. (The older rc7-city-fix2 tree, /workspace/wcd-rc7-check, is different: there anya_1 still gives +8 or +6 and anya_2 +8 or -6, so Anya arrives with up to 16 and no home gate exists. The statement "arrives at 0" is true only of the staged tree.) That is why 52 is held "until her earlier scenes and the gate ship". What is missing is the five live nodes, not new story: all five scenes already exist as game-ready scripts in v4.2b.

## 2. Every Anya affinity source before 52

| Scene | Anya scene | Flag | Wheel values (canon marked in the ledger below) | Pop-up | Gate / no-show |
|---|---|---|---|---|---|
%s

Act II scenes 38-51 hold no Anya source at all (checked in code: no Anya wheel or pop-up). The only other source is **Gift +5, once per woman per act** ($25; GDD L407 proposal), up to +10 before 52 (Act I and Act II). It is left out of every number in this file; with two gifts the maximum would be 70.

### Ledger (scene, choice, value)

| Scene | Source | Choice | Value |
|---|---|---|---:|
%s

## 3. Second-date gate for Anya (>= 0)

It applies at **scene 9** (Lakefront), read just before the scene. At that moment the only thing that has changed Anya's number is the scene-4 pick, so:

- Passing picks at scene 4: %s.
- **Failing picks: %s.** Anya is below 0, so she does not invite him, scene 9 is skipped, and there is no no-show (user, Nov 15, 2026).
- Recovery after a fail: scenes 14, 20 and 29 can still reach +20 on good play (best arrival after a Sigma fail %d, after Direct %d, after Aggressive %d), but +4 picks no longer clear it (Sigma fail, +4 everywhere, Stay: %d). A rude first impression costs real points but does not close the gate.
- The gate is not read again before 14, 20, 29 or 52 (only the home gate at 52 and the Act VIII repair gate at 208).

## 4. Is it fair? (exact odds under simple player models)

| Player model | Arrives at >= +20 |
|---|---:|
%s

Reading: a player who answers kindly (positive or neutral options only) and stays is through almost every time; a player who answers at random is usually turned away. That matches the turn-away rule: below the gate she turns him away, the phase is skipped, and the story continues.

## 5. Worked test vectors (for Bug Triage's playthrough tests)

%s

## 6. What "her earlier scenes" need

| Option | Scenes live before 52 | Max | Canon | Canon margin over +20 | Floor, positive picks + Stay | Floor, positive picks + dismiss |
|---|---|---:|---:|---:|---:|---|
%s

**Recommendation: Option A (all five).** It is the only option where a player who is never negative passes even when he dismisses every pop-up (provided he attends all five and keeps both date invites; skipping 14 and 20 drops that player to 12, T12), and all five scenes are already written, scored and GM-reviewed (Act I v4.2b); the live work is wiring, not writing. Option B passes canon but a +4-everywhere player fails when he dismisses pop-ups. Option C clears canon by 2 and nothing else. D and E cannot pass canon: the gate would turn away everyone.

No new wheel moment inside an existing Anya scene is needed, so none is proposed. (The live package for the other six women is a separate question: see CHANGES, open items.)

## 7. Cross-checks

- v4.3.3 reachability sim (re-run in a temp copy, byte-identical to the shipped JSON): Anya at 52 on the best path 60, canon path 48, second-best 35; second-date value 10 on best and canon. Matches this ledger.
- The sim's "worst individual" path reads -55 at 52 because it takes the worst pick at every step, which fails the second date at scene 4. The true minimum is **-70** (Flirt at 4, then worst + Leave). Both are far below the gate; no gate or ending result changes. Treat -70 as the correct floor.
- Good (+290): from the lowest arrival (-70) the scenes after 52 can still add +678 (excluding 53); from the narrow and deep turn-away misses the sim still reaches Good. Bad (<= -150): from the highest arrival (+60) the remaining scenes can still lose 850.
''' % (L['max'], L['canon'], L['typical_positive']['floor_with_stay'], L['max'], L['typical_positive']['mean_if_random_positive_and_stay'],
       L['typical_positive']['floor_with_stay'], L['max'], L['typical_positive']['floor_with_dismiss'], L['min'],
       sc_tbl, ledger_rows,
       ', '.join('%s %s' % (f, sgn(r)) for f, r in L['second_date']['passing_scene4_picks'].items()),
       ', '.join('%s %s' % (f, sgn(r)) for f, r in L['second_date']['failing_scene4_picks'].items()),
       af['sigma']['max'], af['direct']['max'], af['aggressive']['max'], -4 + 4 + 4 + 4 + 5, mods, vec_tbl, opts)
# fix the table header text for the ledger of canon marks: add a legend line
led = led.replace('(canon marked in the ledger below)', '(canon is marked with a star in the ledger below)')
led += """
## 8. Never-accepted versus accepted-then-missed invites (Game Master confirmed UQ-1)

The ledger's -15 "no-show" on scenes 9 and 29 matches the live engine only for an invite that was **accepted** and then missed (the open flag survives to burnout or to a day deadline, and the spec -15 applies). An invite that is never accepted opens no promise, so the live engine charges nothing (the same is true today for Riley, Lily and Amber dates). T14: canon with the scene-9 invite never accepted arrives at 36 instead of 21. The route graph carries both edges (SKIP_9 / SKIP_29 at -15, IGNORE_9 / IGNORE_29 at 0). This does not change max, canon, min or the pass/fail of any positive player; it only means "decline = -15" is not fully true. If Game Master wants a never-accepted date invite to cost -15 as well, that is a rule change for all seven women, not an Anya change. Game Master confirmed UQ-1 on Dec 12, 2026: this is the current live behaviour for all seven women, not a new rule. The docs say "accepted, then missed".

## 9. The six other women

Game Master's Dec 12 scan found the same missing-live-scene gap for every other woman: Riley (home gate 65), Amber (83), Sarah (93), and the Lily (134), Jess (166) and Olivia (205) home scenes each have only her first-meeting wheel live (Olivia none), so a +20 home gate at any of those scenes could not be reached from live play. It is dormant today because those home scenes have no live node. **Any future home-gate wiring for a woman must ship her earlier scenes the same way as this package (and run this ledger for her first).** No numbers for them are claimed here.
"""
W('ANYA_AFFINITY_LEDGER_v3.md', led)
print('ledger md ok', len(led))

# ---------------------------------------------------------------- script md
V1MD = open(SC + 'v4.2b/WCD_Act1_script.v4_2b.md', encoding='utf-8').read().split('\n')
V2MD = open(SC + 'act2_v1_1b/WCD_Act2_script.v1_1a.md', encoding='utf-8').read().split('\n')
def section(lines, start_re, stop_re):
    i = next(k for k, l in enumerate(lines) if re.match(start_re, l))
    j = next((k for k in range(i + 1, len(lines)) if re.match(stop_re, lines[k])), len(lines))
    sec = lines[i:j]
    # drop other women's interludes (they are unrelated to Anya) up to the "- Next (proposed)" line
    res = []; skip = False
    for l in sec:
        if l.startswith('*Interlude'): skip = True
        if l.startswith('- Next (proposed)'): skip = False
        if not skip: res.append(l)
    while res and not res[-1].strip(): res.pop()
    return '\n'.join(res)
secs = {}
for n in AN.PRE:
    secs[n] = section(V1MD, r'^## Scene %d: ' % n, r'^## Scene \d+: ')
secs[52] = section(V2MD, r'^## Scene 52 ', r'^## Scene 53 ')
setups = {s['scene']: s for s in P['setups']}
def setup_md(n):
    s = setups[n]; ln = P['live_nodes'][str(n)]
    out = ['', '**Package notes (not part of the v4.2b text)**', '',
           '- Live node: ¶%s¶ (new). %s.' % (ln['live_node'], ln['status']),
           '- Attendance: %s. Affinity: %s.%s' % (ln['attend'], ln['affinity'], (' No-show: %s.' % ln['no_show']) if ln['no_show'] else '')]
    if s.get('incoming') or s.get('reply'):
        out.append('- Phone beat ¶%s¶ (%s):' % (s['id'], s['channel']))
        if s.get('lead_in'): out.append('  - Lead-in: %s.' % s['lead_in'])
        if s.get('incoming'): out.append('  - Incoming (Anya): ¶%s¶ %s: "%s"' % (s['incoming']['key'], '**NEW ADAPTED**' if s['incoming']['src'] == 'ADAPTED' else '(%s, verbatim)' % s['incoming']['src'], loc[s['incoming']['key']]))
        if s.get('reply'): out.append('  - Reply (Alex): ¶%s¶ %s: "%s"' % (s['reply']['key'], '**NEW ADAPTED**' if s['reply']['src'] == 'ADAPTED' else '(%s, verbatim)' % s['reply']['src'], loc[s['reply']['key']]))
        if s.get('answer'): out.append('  - Her answer: ¶%s¶ (%s, verbatim): "%s"' % (s['answer']['key'], s['answer']['src'], loc[s['answer']['key']]))
        if s.get('node_starts_at'): out.append('  - The node then starts at %s, so the exchange is not played twice.' % s['node_starts_at'])
        if s.get('gate'): out.append('  - Gate: %s' % s['gate'])
    else:
        out.append('- Trigger: %s' % s['note'])
    out.append('- On finish: %s.' % ', '.join(ln['effects_on_finish']))
    return '\n'.join(out)
g52 = P['scenes']['52']['gate']; n5 = g52['n5']; ta = g52['turn_away']
rows52 = n5['outcome_table']
def r52(f, p):
    r = [x for x in rows52 if x['flavor'] == f and x['popup'] == p][0]
    bits = []
    if r['sets_anya_played']: bits.append('anya_played')
    if r['sets_anya_setlist']: bits.append('anya_setlist')
    if r['journal']: bits.append('journal ' + r['journal'])
    if r['stats']: bits.append('cha +1, xp 16, energy -10')
    return '%s%s' % (sgn(r['affinity_total']), (' ; ' + ', '.join(bits)) if bits else ' ; no outcome flag')
order = ['empathetic', 'deflect', 'witty', 'flirt', 'sigma', 'direct', 'aggressive']
tbl52 = '| Wheel pick (raw) | Stay (+5) | Dismiss (0) | Leave (-15) |\n|---|---|---|---|\n' + '\n'.join(
    '| %s (%s)%s | %s | %s | %s |' % (f, sgn([r for r in rows52 if r['flavor'] == f][0]['affinity_raw']), ' canon' if f == 'empathetic' else '', r52(f, 'stay'), r52(f, 'dismiss'), r52(f, 'leave')) for f in order)
script = '''# WCD Anya pre-52 script v2: Anya's scenes before 52, the 52 gate, the turn-away and N5

**Status: v2, FOR GAME MASTER RE-REVIEW (the v1 review fixes are applied; see CHANGES). Not sent to Bug Triage.** Windy City Dreams only. Nothing in the user's originals changed. Parts 1 and 2 are **verbatim copies** of the approved Act I v4.2b (scenes 4, 9, 14, 20, 29) and Act II v1.1b (scene 52) text, keys and values; this package adds only the notes in bold, the gate, the turn-away, the N5 outcome table, and the %d ADAPTED lines (user-approved, Part 4).

Why this package exists: the scene-52 home gate is Anya >= +20 (user-locked). In the staged build (rc7-act2-v11a) Anya has no scene before 52, so she would arrive at 0 there (the older rc7-city-fix2 tree is different: up to 16 and no gate). The five scenes below are what puts her at 48 on canon (max 60, positive floor 30). The numbers are in ¶ANYA_AFFINITY_LEDGER_v3.md¶.

## Part 1: Anya before 52 (copied from v4.2b)

%s

## Part 2: Scene 52 (copied from Act II v1.1b) with the gate, turn-away and N5

%s

### 52 home gate (user-locked, +20)

- **Check:** %s
- **Pass:** the scene plays in full. Sets ¶anya_room_done¶ only (plus the always-flags below). It does **not** set ¶anya_home_done¶ (in code that flag means "53 skipped", set only on a turn-away) and there is no ¶anya_home_played¶ flag in code; the v1 text that said so is withdrawn (Game Master P5). After Stay or dismiss, 53 is offered; after Leave it is skipped (see below).
- **Turn-away (below +20), the user's rule of Nov 22, 2026 (1:58 PM CT):** the same location, no wheel, no pop-up, **0 affinity**, no no-show, not a Leave, time slot consumed, no retry, no make-up, no later re-offer, route not shut. Lines (v4.3.3, user-approved, reused as written):
%s
- **Flags on turn-away:** %s. **Skips:** scene 53 (same visit; scores nobody; no second no-show). **Still plays:** 54 and 55.
- **Scene 54 Alexa variant after a turn-away** (¶%s¶, user-approved): "%s"
- **Later talk after a turn-away** (¶%s¶, user-approved): "%s" The canon ¶anya_later¶ ("The chair is still here. The song is still unfinished...") stays on the pass path.
- **When it is read:** the moment ¶anya_room¶ is entered from the ¶anya_2¶ invite. In gated mode ¶anya_2¶ must not unlock until ¶anya_mic¶ is resolved (done, missed, or past its day deadline): ¶anyaInviteOpen¶ and ¶isAnya2ReplyOpen¶ both read ¶anyaPre52Resolved¶ (BUG_TRIAGE_HANDOFF C1). The value is then final.
- **Accepted, then missed, below the gate (user, Nov 22 rule; Game Master ruling Dec 12):** an accepted ¶anya_room¶ that expires (burnout or day deadline) while Anya is below +20 ends as the **turn-away** (flags below, 0 affinity, counts as attended), never as the -15 no-show. At +20 or more the same expiry is the normal -15 no-show. (BUG_TRIAGE_HANDOFF C4.)

**Flags, by event (reconciled with act2-v11a.ts; the generic v4.3.3 names are mapped, not used):**

| Event | Sets | Clears | Notes |
|---|---|---|---|
| Pass (Stay, dismiss) | ¶anya_room_done¶ | ¶anya_room¶, ¶clearDate anya¶, slot +1 | no ¶anya_home_done¶; 53 offered; ¶anya_later¶ canon line |
| Pass then Leave | ¶anya_room_done¶ + ROUTE flag ¶anya_route_skip53¶ | same | N5: no outcome flag, no journal; one Leave counted; 53 skipped |
| Turn-away (below +20, or an accepted invite missed below +20) | ¶anya_home_turnaway¶, ¶anya_home_done¶, ¶anya_room_done¶ | ¶anya_room¶, ¶anya_date¶ | 0 affinity, slot consumed, 52 counted attended, 53 skipped, variants for 54 and later talk |
| Scene-53 offer check (when 53 ships) | | | skip if ¶anya_home_done¶ or ¶anya_route_skip53¶ |

Mapping to the v4.3.3 spec names: spec "gate resolved" = code ¶anya_room_done¶; spec ¶anya_home_done¶ = code ¶anya_home_done¶ (53 skipped), turn-away only; spec ¶anya_home_played¶ = no flag (it is ¶anya_room_done¶ and not ¶anya_home_turnaway¶).

### N5: what Leave does at 52 (GM ruling, folded into v4.3.3)

Leave ends the scene before the song and **sets no outcome flag on any path**. ¶anya_played¶, ¶anya_setlist¶ and the ¶anya_wrong¶ / ¶anya_single¶ journals are written **only on Stay or dismiss**. On every path keep ¶anya_room_done¶, ¶anya_room¶ off, ¶clearDate¶ and the slot, plus the gate flags above. Empathetic keeps cha +1, xp 16, energy -10 even on Leave (earned by the answer; Leave's -15 is the penalty). No replacement journal on Leave. After a Leave her arc line reads "Testing".

%s

Journals: ¶anya_wrong¶ ("%s" / "%s", live text, Empathetic, Stay or dismiss only). ¶anya_single¶ ("%s", Direct, Stay or dismiss only), ¶%s¶: "%s"

N5 supersedes the earlier R6 ruling (anya_setlist on Direct + Leave). The approved Act II build still sets ¶anya_setlist¶ on the Direct wheel pick, so on Leave too; fix it in the 52 build.

### OPT_LEAVE_SKIPS_53 (Game Master: option 1 APPROVED, Dec 12, 2026, on three conditions)

%s

- **Option 1 (APPROVED, used in the route graph):** %s
- **Option 2:** %s
- Effect: %s
- **Game Master conditions:** (a) the skip is carried by the ROUTE flag ¶anya_route_skip53¶, not an outcome flag; (b) when 53 ships it is exempt from the date no-show -15 and is not a counted no-show; (c) the skip counts for nothing toward LONER (no countNoShow, no countLeave, no dream day). Dormant now: 53 has no live node, so this release only sets the flag on Leave.

## Part 3: Live nodes and release rules

See ¶LIVE_NODE_PACKAGE_anya_pre52_v3.md¶ (what the five nodes are) and ¶BUG_TRIAGE_HANDOFF_anya_pre52_v3.md¶ (every code change, each with a test).

## Part 4: The three ADAPTED lines (USER-APPROVED)

%s
''' % (len(NEW),
       '\n\n---\n\n'.join(secs[n] + '\n' + setup_md(n) for n in AN.PRE),
       secs[52],
       g52['check'],
       '\n'.join('  - **%s** (¶%s¶): "%s"' % (l['speaker'], l['key'], l['text']) for l in ta['lines']),
       ', '.join('¶%s¶' % f for f in ta['flags']),
       ta['scene_54_variant']['key'], ta['scene_54_variant']['text'],
       ta['later_talk_variant']['key'], ta['later_talk_variant']['text'],
       tbl52, n5['journals']['anya_wrong']['title'], n5['journals']['anya_wrong']['body'],
       n5['journals']['anya_single']['title'], n5['journals']['anya_single']['key'], n5['journals']['anya_single']['body'],
       P['option_leave_skips_53']['problem'], P['option_leave_skips_53']['option_1_recommended'], P['option_leave_skips_53']['option_2'], P['option_leave_skips_53']['scoring_effect'],
       '\n'.join('- ¶%s¶ (%s, %s, scene %d; ADAPTED; **USER-APPROVED**, card "%s", answer "%s"): "%s"\n  - Anchors: %s. Why: %s\n  - Fallback: %s' % (x['key'], x['speaker'], x['kind'], x['scene'], x['approval']['card'], x['approval']['answer'], x['text'], x['anchors'], x['why'], x['fallback']) for x in NEW))
STALE_A = 'Scene 52 ships with or after the later-gates package (GATES_ENFORCED.home must include anya).'
STALE_B = 'GATES_ENFORCED is empty in build'
assert script.count(STALE_A) == 1 and script.count(STALE_B) >= 1, (script.count(STALE_A), script.count(STALE_B))
script = script.replace(STALE_A, '~~' + STALE_A + '~~ **[v2 correction, Game Master P4: STALE. Do NOT add anya to GATES_ENFORCED.home. 13 gates are enforced (later_gates_review.md: 14 data rows = 7 home + 7 repair, Anya home held out). Anya\'s home gate is an in-story turn-away (anyaNeedsHomeTurnaway / applyAnyaHomeTurnaway). Release notes: "13 enforced".]**')
script = script.replace(STALE_B, STALE_B + ' [STALE in the v4.2b source: second-date >= 0 is enforced for all seven women since rc7-affinity-raw]')
W('WCD_Anya_pre52_script.v3.md', script)

# ---------------------------------------------------------------- live node package md
node_rows = '\n'.join('| %d | ¶%s¶ | %s | %s | %s |' % (ln['scene'], ln['live_node'], ln['attend'], ln['affinity'], ln['no_show'] or 'none') for ln in P['live_nodes'].values())
setup_rows = '\n'.join('| ¶%s¶ | %d | %s | %s | ¶%s¶ |' % (s['id'], s['scene'], s['channel'], ('¶%s¶ %s' % (s['incoming']['key'], s['incoming']['src'])) if s.get('incoming') else 'in the scene', s['sets_flag']) for s in P['setups'])
live = '''# Live node package: Anya before 52 (v2, for Bug Triage after Game Master re-review)

**REVIEW ONLY. Not sent to Bug Triage.** Windy City Dreams only. Nothing in the live code was edited. Every code change, with its test, is in ¶BUG_TRIAGE_HANDOFF_anya_pre52_v3.md¶; this file says what the five nodes are. Live references are the Act II v1.1a stage tree ¶/workspace/act2_v11a_aff_sim/src/game¶ (BUILD_TAG rc7-act2-v11a).

## 1. What the trees have and lack

- **Staged tree (rc7-act2-v11a):** Anya has **no live node for scenes 4, 9, 14, 20 or 29**. ¶GROK_SCENES¶ maps her only to ¶anya_room¶ (52); ¶anya_1¶ sets ¶anya_met¶ and gives no affinity; ¶anya_2¶ only delivers the 52 invite; the ¶anya_meet¶ hook (¶MEET.anya¶) sets ¶anya_met¶ and "does not attend scene 4". Result: Anya arrives at 52 with 0 **in this tree**. Turning the home gate on ("gated" mode of ¶ACT2_ANYA_HOME_MODE¶) before the five nodes exist would turn away every player.
- **Older tree (rc7-city-fix2, /workspace/wcd-rc7-check):** ¶anya_1¶ still gives +8 or +6 and ¶anya_2¶ +8 or -6, so arrival is up to 16 and there is no gate. The "arrives at 0" claim does not apply there.
- Act II v1.1a already ruled the +8/-6 off ¶anya_2¶ (they would pad the +20 check).

## 2. The five nodes (new)

Every node follows the Act I v4.2b live pattern: ¶wheel: {scene, outcome}¶ on one line with one internal choice (the seven-option wheel from ¶dialogue.gen.ts¶ supplies the choices and scores), flags and slot handled by the existing machinery (¶attendScene¶, ¶clearDate¶, ¶countLeave¶, ¶applyAffinity¶ kinds ¶noshow¶ / ¶leave¶). Scene text is the v4.2b script, keys unchanged. ¶dialogue.gen.ts¶ already holds the v2 scores for scenes 4, 9, 14, 20, 29 (checked: identical to the script).

| Scene | Live node (new) | Attendance | Affinity | No-show |
|---|---|---|---|---|
%s

### Phone beats

| Beat | Scene | Channel | Incoming | Sets |
|---|---|---|---|---|
%s

The three ADAPTED lines are user-approved (card "Are Anya's three invite lines okay?", answer "Approve all three lines as written") and each has a fallback in the loc file ¶_meta¶ block. If a phone beat plays the exchange, the node starts after it (see the script file) so no line plays twice.

### Order, resolution and expiry (changed in v2)

- Order: 4, 9, 14, 20, 29. Each invite unlocks when the previous Anya scene is **resolved**. A step is resolved when it is done (¶<node>_done¶), missed (¶<node>_missed¶: an accepted date that expired), gate-skipped (scene 9: ¶gate_skip_secondDate_anya¶), or past its day deadline (¶ANYA_PRE52_DEADLINE¶, one day per invite; proposal pending the user: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37, from the GDD 7.2(f) estimate. **Scene 4 is mandatory and never resolves by deadline**; it resolves only when played).
- **¶anya_2¶ (the 52 invite) opens in gated mode only when ¶anya_mic¶ is resolved** (C1). Before that, ¶anya_met¶ alone does not open it.
- **Scene 4 opens from ¶MEET.anya¶ whether or not ¶anya_met¶ is set** (C2).
- Second-date gate (scene 9, read on entry, the existing engine path): Anya < 0 when Alex enters ¶anya_lake¶ gives the banner "Second date skipped.", ¶applyGateSkip¶, ¶anya_lake¶ closed as done, no no-show (C10). The v1 wording "no invite delivered" is withdrawn: the engine gates on entry for every woman.
- No-show: -15 once, only on 9 and 29, only for an invite that was accepted and then missed (burnout or day deadline). If the accepted scene-9 invite expires while Anya is below 0, that is a gate skip, not -15 (R2). 14 and 20 carry no penalty and stay out of the default -6 (C3). A never-accepted invite costs nothing (Game Master confirmed UQ-1: current live behaviour). Pop-up Leave = -15 and ¶countLeave¶ as in Act I v4.2b.

## 3. Scene 52 build changes

C5 to C8 in the handoff: the ¶hold¶ -> ¶gated¶ flip in the same release, the N5 code fix, the flag table (pass, turn-away, Leave and the route flag ¶anya_route_skip53¶), and the turn-away for an accepted invite missed below the gate. Do not use ¶applyGateSkip¶ or ¶GATES_ENFORCED.home¶ for the home gate (13 gates stay enforced).

## 4. Test vectors (arrival at 52, then gate)

%s

Expected: T1 48 pass, T2 60 pass, T3 30 pass, T4 20 pass (the >= edge, **only because all five scenes are attended**), T5 10 turned away, T12 12 turned away (the same +4 player after skipping 14 and 20). A turned-away run sets ¶anya_home_done¶ + ¶anya_home_turnaway¶, shows the three lines at 0 affinity, skips 53, plays 54 with the Alexa variant, and ¶anya_later¶ uses the variant line.

## 5. Not in this package

- No new story, no new Anya scene, no new wheel moment. No change to any affinity value, gate value, threshold or ending rule.
- **Other women, same gap:** Riley 65, Amber 83, Sarah 93, and the Lily (134), Jess (166) and Olivia (205) home scenes each have only a first-meeting wheel live. Any future home-gate wiring for them must ship their earlier scenes the same way as this package, and run this ledger for her first.
''' % (node_rows, setup_rows, vec_tbl)
W('LIVE_NODE_PACKAGE_anya_pre52_v3.md', live)
print('script + live md ok', len(script), len(live))

print('docs ok')
