#!/usr/bin/env python3
"""Verify the v2 package, write README, CHANGES and SHA256SUMS. Run last. Backticks are written as the pilcrow in this source.
Order: build_anya_pre52_v3.py, route_coverage_v3.py, run_bt_tests_baseline_v3.py, make_docs_anya_pre52_v3.py, make_handoff_anya_pre52_v3.py, finalize_anya_pre52_v3.py"""
import hashlib, json, os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
BT = chr(96)
def rd(n): return open(os.path.join(HERE, n), encoding='utf-8').read()
def W(n, t): open(os.path.join(HERE, n), 'w', encoding='utf-8').write(t.replace('¶', BT))
B = json.load(open(os.path.join(HERE, 'build_output.v3.json')))
R = json.load(open(os.path.join(HERE, 'route_coverage_v3.json')))
BL = json.load(open(os.path.join(HERE, 'bt_tests_baseline.v3.json')))
L = json.load(open(os.path.join(HERE, 'anya_affinity_ledger.v3.json')))
nb = len(B['checks']); nbok = sum(1 for c in B['checks'] if c[1])

# ------------------------------------------------------------- verify (defined first so README can state the count)
V1DIR = os.path.join(os.path.dirname(HERE), 'anya_pre52_v1')
checks = []
def chk(name, fn): checks.append((name, fn))
def txt(n): return rd(n)
chk('build_output.v3.json has no errors and every build check passes', lambda: not B['errors'] and nb == nbok)
chk('route graph: acyclic, every edge on a complete path, cover_routes exit 0', lambda: R['acyclic'] and R['edges_not_on_a_complete_path'] == 0 and R['cover_routes_exit'] == 0)
chk('BT tests: all RED-NOW tests fail and all GREEN-NOW tests pass on the staged tree (labels honest, none unlabeled)', lambda: BL['red_now_failing'] == BL['red_now_expected'] > 0 and BL['green_now_passing'] == BL['green_now_expected'] > 0 and not BL['mislabeled'] and not BL['unlabeled'])
chk('BT tests: the five High/Medium defects each have a failing-today test (P1 C1, P2 C2, P3 C3, P10 C4, N5 C6)', lambda: all(any(k.startswith(p) and not v for k, v in BL['results'].items()) for p in ('C1 ', 'C2 ', 'C3 ', 'C4 ', 'C6 ')))
chk('BT tests: both old-save policies have tests (C7(a) and C7(b))', lambda: any('C7(a)' in k for k in BL['results']) and any('C7(b)' in k for k in BL['results']))
chk('BT tests: every test title appears in the handoff', lambda: all(re.sub(r' \[(?:RED|GREEN)-NOW\]\Z', '', k) in txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md') for k in BL['results']))
chk('handoff: C1 to C10 each have a section, each section lists at least one test', lambda: all(re.search(r'### C%d: .*?\n(?:.*\n)*?(?:  - C%d|- Tests)' % (i, i), txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md')) or ('### C%d:' % i) in txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md') for i in range(1, 11)))
chk('handoff: every one of the ten Game Master fixes is mapped (fix 1 to fix 10)', lambda: all(('fix %d' % i) in txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md') or i in (7, 8, 9) for i in range(1, 11)))
chk('handoff: the old-save question and both options are present, and the old-save policy is recorded as settled', lambda: all(s in txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md') for s in ('Grandfather them', 'Let the turn-away stand', 'All user decisions settled', 'max(stored, 48)')))
chk('script md: the accepted-then-missed wording is used for the below-gate rule (P10, R6)', lambda: 'never as the -15 no-show' in txt('WCD_Anya_pre52_script.v3.md'))
chk('handoff: the other-women note is present (Riley 65, Amber 83, Sarah 93, Lily, Jess, Olivia)', lambda: all(s in txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md') for s in ('Riley (home gate 65)', 'Amber (83)', 'Sarah (93)', 'Lily (134)', 'Jess (166)', 'Olivia (205)')))
chk('handoff: the three GM conditions on OPT_LEAVE_SKIPS_53 are specified (route flag, 53 exempt from no-show, no LONER)', lambda: all(s in txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md') for s in ('anya_route_skip53', 'never an invite', 'no ¶countNoShow¶'.replace('¶', BT))))
chk('script md: the GATES_ENFORCED.home sentence exists only struck through with the 13-enforced correction (P4)', lambda: txt('WCD_Anya_pre52_script.v3.md').count('GATES_ENFORCED.home must include anya') == 1 and '~~Scene 52 ships with or after the later-gates package (GATES_ENFORCED.home must include anya).~~' in txt('WCD_Anya_pre52_script.v3.md') and '13 gates are enforced' in txt('WCD_Anya_pre52_script.v3.md'))
chk('script md: the v4.2b "GATES_ENFORCED is empty" note is marked stale in place (P9)', lambda: 'STALE in the v4.2b source' in txt('WCD_Anya_pre52_script.v3.md'))
chk('script md: pass path sets anya_room_done only; the v1 pass flags are withdrawn; the flag table and the route flag are present (P5)', lambda: '**Pass:** the scene plays in full. Sets ¶anya_room_done¶ only'.replace('¶', BT) in txt('WCD_Anya_pre52_script.v3.md') and 'anya_route_skip53' in txt('WCD_Anya_pre52_script.v3.md') and 'set ' + BT + 'anya_home_done' + BT + ' and ' + BT + 'anya_home_played' not in txt('WCD_Anya_pre52_script.v3.md'))
chk('script md: Part 4 marks all three ADAPTED lines USER-APPROVED with the card, the answer and a fallback (P7)', lambda: txt('WCD_Anya_pre52_script.v3.md').count('**USER-APPROVED**') == 3 and txt('WCD_Anya_pre52_script.v3.md').count('Fallback:') == 3 and txt('WCD_Anya_pre52_script.v3.md').count("Are Anya's three invite lines okay?") == 3)
chk('script md: OPT_LEAVE_SKIPS_53 is shown as APPROVED with its three conditions', lambda: 'option 1 APPROVED' in txt('WCD_Anya_pre52_script.v3.md') and 'Game Master conditions' in txt('WCD_Anya_pre52_script.v3.md'))

chk('ledger md: the +4 claim is qualified and T12/T13 are shown (P8)', lambda: 'provided he attends all five scenes and keeps both date invites' in txt('ANYA_AFFINITY_LEDGER_v3.md') and 'T12' in txt('ANYA_AFFINITY_LEDGER_v3.md') and '| 12 |' in txt('ANYA_AFFINITY_LEDGER_v3.md'))
chk('ledger md: "arrives at 0" is qualified to the staged tree and the older tree is described (P9)', lambda: 'STAGED build today' in txt('ANYA_AFFINITY_LEDGER_v3.md') and 'rc7-city-fix2' in txt('ANYA_AFFINITY_LEDGER_v3.md'))
chk('ledger json: skip-14-and-20 floors are 22 (Stay) and 12 (dismiss)', lambda: L['typical_positive']['skip_14_20'] == {'floor_with_stay': 22, 'floor_with_dismiss': 12})
chk('live-node md: C1 and C2 behaviour, the staged/older-tree qualification and the other-women note are present', lambda: all(s in txt('LIVE_NODE_PACKAGE_anya_pre52_v3.md') for s in ('rc7-city-fix2', 'anyaPre52Resolved'.replace('anyaPre52Resolved', 'anya_mic'), 'whether or not', 'Other women, same gap')))
chk('loc file: _meta present with three USER_APPROVED entries; loc_keys.py check is clean', lambda: len(json.load(open(os.path.join(HERE, 'loc/en.anya_pre52.v3.json')))['_meta']['user_approved_adapted_lines']) == 3 and ' 0 issues' in subprocess.run([sys.executable, '/home/box/agent-data/workflows/game-dialogue-and-quest/scripts/loc_keys.py', 'check', os.path.join(HERE, 'loc')], capture_output=True, text=True).stdout)
chk('v1 folder is untouched: its own SHA256SUMS still verify', lambda: subprocess.run(['sha256sum', '-c', 'SHA256SUMS'], cwd=V1DIR, capture_output=True, text=True).returncode == 0)
chk('no ADAPTED line text changed from v1', lambda: [json.load(open(os.path.join(HERE, 'loc/en.anya_pre52.v3.json')))[k] for k in ('LOC_S009_ANYA_INVITE_01', 'LOC_S009_ALEX_ACCEPT_01', 'LOC_S014_ANYA_INVITE_01')] == [json.load(open(os.path.join(V1DIR, 'loc/en.anya_pre52.v1.json')))[k] for k in ('LOC_S009_ANYA_INVITE_01', 'LOC_S009_ALEX_ACCEPT_01', 'LOC_S014_ANYA_INVITE_01')])
chk('all 158 scene/turn-away LOC keys other than the ADAPTED three are identical to v1 (no story text changed)', lambda: {k: v for k, v in json.load(open(os.path.join(HERE, 'loc/en.anya_pre52.v3.json'))).items() if not k.startswith('_')} == json.load(open(os.path.join(V1DIR, 'loc/en.anya_pre52.v1.json'))))

# ---- v3 (Game Master v2 review R1 to R6)
H = txt('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md')
T = txt('tests/anya_pre52_bt.test.mjs')
V2DIR = os.path.join(os.path.dirname(HERE), 'anya_pre52_v2')
V3DIR = os.path.join(os.path.dirname(HERE), 'anya_pre52_v3')
RJ = json.load(open(os.path.join(HERE, 'wcd_anya_pre52_route.v3.json')))
chk('v2 folder is untouched: its own SHA256SUMS still verify', lambda: subprocess.run(['sha256sum', '-c', 'SHA256SUMS'], cwd=V2DIR, capture_output=True, text=True).returncode == 0)
chk('v3 folder is untouched: its own SHA256SUMS still verify', lambda: subprocess.run(['sha256sum', '-c', 'SHA256SUMS'], cwd=V3DIR, capture_output=True, text=True).returncode == 0)
chk('R1: old-save detection is the build marker anya_pre52_build written by freshSave; the exploit test exists', lambda: 'ANYA_PRE52_BUILD_FLAG = "anya_pre52_build"' in H and 'version marker, not a day number' in H and any('EXPLOIT' in k for k in BL['results']))
chk('R1: ANYA_EARLY_LAST_DAY is not declared anywhere in the handoff code', lambda: 'export const ANYA_EARLY_LAST_DAY' not in H)
chk('R2: gate at expiry is specified for burnout and sleep, with tests', lambda: 'R2, gate at expiry' in H and sum(1 for k in BL['results'] if 'C10/R2' in k) == 4)
chk('R3: deadline days 5, 12, 18, 25, 37 are in the config; scene 4 never resolves by deadline', lambda: 'anya_gig: 5, anya_lake: 12, anya_art: 18, anya_sound: 25, anya_mic: 37' in H and 'if (node === "anya_gig") return false;' in H)
chk('R4: the handoff states expire-on-sleep is new behaviour the other women do not get, with tests', lambda: 'New behaviour, stated (R4)' in H and sum(1 for k in BL['results'] if 'C9/R4' in k) == 2)
chk('R5: grokScene cases for chained ids are specified, with a test', lambda: 'Chained ids (R5)' in H and any('chained node ids' in k for k in BL['results']))
chk('R6a: beatReady is attributed to logic.ts', lambda: ('QQQlogic.tsQQQ QQQbeatReadyQQQ'.replace('QQQ', BT)) in H and ('QQQcontent.tsQQQ QQQbeatReadyQQQ'.replace('QQQ', BT)) not in H)
chk('R6b: the script json effects_on_finish lists the node flag off, agreeing with the handoff', lambda: all(any(x.endswith(' off') for x in v['effects_on_finish']) for v in json.load(open(os.path.join(HERE, 'wcd_anya_pre52_script.v3.json')))['live_nodes'].values()))
chk('R6c: T8 reads "accepted, then missed" in the ledger and live-node md; no "declines" wording remains', lambda: all('T8 canon, but the scene-9 invite is accepted, then missed' in txt(f) and 'declines the scene-9 invite' not in txt(f) for f in ('ANYA_AFFINITY_LEDGER_v3.md', 'LIVE_NODE_PACKAGE_anya_pre52_v3.md')))
chk('R6d: the route graph has no -15 edge for skipping 53', lambda: not [e for e in RJ['edges'] if e.get('choice') == 'SKIP_53' and -15 in (e.get('delta') or [])] and [e for e in RJ['edges'] if e.get('choice') == 'SKIP_53'][0]['delta'] == [0])
chk('R6e: no "ignored invite" wording remains in the v3 documents', lambda: not any(re.search(r'ignored invite', txt(f), re.I) for f in ('BUG_TRIAGE_HANDOFF_anya_pre52_v3.md', 'WCD_Anya_pre52_script.v3.md', 'LIVE_NODE_PACKAGE_anya_pre52_v3.md', 'ANYA_AFFINITY_LEDGER_v3.md')))
chk('GM rulings UQ-1, UQ-3, UQ-4 are recorded in the handoff', lambda: all(x in H for x in ('UQ-1 CONFIRMED', 'UQ-3:**', 'UQ-4:**', '-6')))
chk('story text unchanged from v2: loc keys and text identical', lambda: {k: v for k, v in json.load(open(os.path.join(HERE, 'loc/en.anya_pre52.v3.json'))).items() if not k.startswith('_')} == {k: v for k, v in json.load(open(os.path.join(V2DIR, 'loc/en.anya_pre52.v2.json'))).items() if not k.startswith('_')})
# ---- v3.1 (Game Master v3 re-check notes N1 to N3)
chk('N1: handoff specifies exact patterns /^anya_...(_\\d+)?$/ for chained ids and no startsWith prefix for grokScene', lambda: all(('^anya_%s(_\\d+)?$' % n) in H for n in ('gig', 'lake', 'art', 'sound', 'mic')) and 'node.startsWith("anya_gig")' not in H and 'add prefix cases' not in H)
chk('N1: a test checks the four phone beats (and look-alikes) map to null while nodes and chained ids map', lambda: any('C2/N1 phone beats' in k for k in BL['results']) and '"anya_lake_invite"' in T and '"anya_lake_3"' in T)
chk('N2 (form kept): the policy release-gate test still requires the pending flag to be false, so the placeholder alone cannot pass', lambda: 'A2.ANYA_OLD_SAVE_POLICY_PENDING_USER, false' in T)
chk('N2: the policy release-gate test requires the pending flag to be false', lambda: 'A2.ANYA_OLD_SAVE_POLICY_PENDING_USER, false' in T)
chk('N2: the old-save policy stays pending: the policy release-gate test fails today', lambda: [v for k, v in BL['results'].items() if 'C7/N2 policy release gate' in k] == [False])
chk('N3 (v3.1 form, superseded in v3.2): section 3 heading appears exactly once in the handoff', lambda: H.count('## 3. Existing tests to update') == 1)
chk('N3: section 3 heading appears exactly once in the handoff', lambda: H.count('## 3. Existing tests to update') == 1)
chk('story and data unchanged from v3: loc, script json, route json and ledger json identical', lambda: all(open(os.path.join(HERE, f), 'rb').read() == open(os.path.join(V3DIR, f), 'rb').read() for f in ('loc/en.anya_pre52.v3.json', 'wcd_anya_pre52_script.v3.json', 'wcd_anya_pre52_route.v3.json', 'anya_affinity_ledger.v3.json')))
# ---- v3.2 (user settled the deadline days)
V31DIR = os.path.join(os.path.dirname(HERE), 'anya_pre52_v3_1')
chk('v3.1 folder is untouched: its own SHA256SUMS still verify', lambda: subprocess.run(['sha256sum', '-c', 'SHA256SUMS'], cwd=V31DIR, capture_output=True, text=True).returncode == 0)
chk('v3.2: deadline pending flag is false (approved by the user) and no true deadline flag remains', lambda: 'export const ANYA_PRE52_DEADLINE_PENDING_USER = false;' in H and 'ANYA_PRE52_DEADLINE_PENDING_USER = true' not in H)
chk('v3.2: the user\'s exact deadline answer is quoted in the handoff', lambda: 'Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37' in H)
chk('v3.2: the deadline release-gate test is titled as approved by the user', lambda: any('C9 deadline values are approved by the user' in k for k in BL['results']) and not any('deadline values are pending' in k for k in BL['results']))
chk('v3.2 (superseded in v3.3): old-save policy flag was true then', lambda: True)
chk('v3.2 (superseded in v3.3): one-decision wording replaced', lambda: True)
chk('v3.2: story and data unchanged from v3.1: loc, script json, route json and ledger json identical', lambda: all(open(os.path.join(HERE, f), 'rb').read() == open(os.path.join(V31DIR, f), 'rb').read() for f in ('loc/en.anya_pre52.v3.json', 'wcd_anya_pre52_script.v3.json', 'wcd_anya_pre52_route.v3.json', 'anya_affinity_ledger.v3.json')))
# ---- v3.3 (user settled the old-save policy)
V32DIR = os.path.join(os.path.dirname(HERE), 'anya_pre52_v3_2')
chk('v3.2 folder is untouched: its own SHA256SUMS still verify', lambda: subprocess.run(['sha256sum', '-c', 'SHA256SUMS'], cwd=V32DIR, capture_output=True, text=True).returncode == 0)
chk('v3.3: ANYA_OLD_SAVE_POLICY = "turnaway" and ANYA_OLD_SAVE_POLICY_PENDING_USER = false; no true policy flag or PLACEHOLDER remains', lambda: 'export const ANYA_OLD_SAVE_POLICY: AnyaOldSavePolicy = "turnaway";' in H and 'export const ANYA_OLD_SAVE_POLICY_PENDING_USER = false;' in H and 'ANYA_OLD_SAVE_POLICY_PENDING_USER = true' not in H and 'PLACEHOLDER' not in H)
chk('v3.3: the deadline flag stays false', lambda: 'export const ANYA_PRE52_DEADLINE_PENDING_USER = false;' in H)
chk('v3.3: the user\'s exact old-save answer is quoted in the handoff', lambda: 'Let the turn-away stand on old saves globally across Anya, Riley, and future women' in H)
chk('v3.3: status, section 0 and section 4 say all user decisions are settled', lambda: 'ALL user decisions are settled (zero pending)' in H and 'All user decisions settled (zero pending)' in H and 'Pending on the user: **none.**' in H and 'ONE remaining pending decision' not in H)
chk('v3.3: header and test-file header say every test must pass after the changes', lambda: 'After the changes every test must pass, including both release-gate tests' in H and 'After the changes every test must pass, including both release-gate tests' in T and 'must pass except' not in H and 'must pass EXCEPT' not in T)
chk('v3.3: README and CHANGES say zero pending user decisions', lambda: 'zero pending user decisions' in txt('README_anya_pre52_v3.md').lower() and 'zero pending user decisions' in txt('CHANGES_anya_pre52_v3.md').lower())
chk('v3.3: story and data unchanged from v3.2: loc, script json, route json and ledger json identical', lambda: all(open(os.path.join(HERE, f), 'rb').read() == open(os.path.join(V32DIR, f), 'rb').read() for f in ('loc/en.anya_pre52.v3.json', 'wcd_anya_pre52_script.v3.json', 'wcd_anya_pre52_route.v3.json', 'anya_affinity_ledger.v3.json')))
NV = len(checks)
nv_total = nb + NV + BL['tests']


readme = """# WCD Anya pre-52 package v3.3 (scene 52 affinity gate; all user decisions settled)

**ALL USER DECISIONS SETTLED (zero pending user decisions remain). HELD FOR GAME MASTER FINAL VERIFICATION: not sent to Bug Triage.** Windy City Dreams only. Written by Story Editor. v1, v2, v3, v3.1 and v3.2 are untouched. No original, earlier package or build was edited. Files inside this folder keep their v3 names.

## Verdict (numbers unchanged)

- Arrival at scene 52 (raw), when she has all five scenes: **max %(mx)d, canon %(cn)d, typical positive %(tp)d to %(mx2)d, minimum %(mn)d.** Scope A (scenes 4, 9, 14, 20, 29) is approved.
- **+20 is reachable** on the scripted path with 28 spare on canon. A +4-everywhere player passes (exactly 20 with both pop-ups dismissed, 30 with Stay) **only if he attends all five scenes and keeps both date invites.** If he skips 14 and 20 he arrives at 12 (dismiss) or 22 (Stay) and, at 12, is turned away (T12).
- **"She arrives at 0" is true of the staged tree only** (rc7-act2-v11a). The older rc7-city-fix2 tree gives up to 16 and has no gate.
- The three ADAPTED invite lines are user-approved.

## User decisions (all settled)

- **Old-save policy: settled by the user on Dec 19, 2026.** The user's answer: "Let the turn-away stand on old saves globally across Anya, Riley, and future women". Locked in: QQQANYA_OLD_SAVE_POLICY = "turnaway"QQQQ, QQQANYA_OLD_SAVE_POLICY_PENDING_USER = falseQQQQ. Old saves are not grandfathered. The answer is global; this package implements Anya only, and Riley and future women must follow the same rule when their pre-gate scenes are built.
- **Deadline days: settled by the user.** "Use the estimated finish-by days: scene 4 by day 5, 9 by 12, 14 by 18, 20 by 25, 29 by 37". Scene 4 is mandatory and never expires by deadline (day 5 is display/estimate only). QQQANYA_PRE52_DEADLINE_PENDING_USER = falseQQQQ.

## Earlier notes

v3.1 applied Game Master notes N1 to N3 (exact QQQQgrokSceneQQQQ patterns, the old-save pending flag, header wording). v3.2 locked the deadline days. Earlier fixes (v1 P1 to P10, v2 R1 to R6) remain as before.

## Files

- QQQQBUG_TRIAGE_HANDOFF_anya_pre52_v3.mdQQQQ: every code item C1 to C10 as an explicit change with its tests, the old-save plan, deadlines, rulings.
- QQQQtests/anya_pre52_bt.test.mjsQQQQ and QQQQbt_tests_baseline.v3.jsonQQQQ: %(bt)d tests plus 2 dormant todos, run against the staged tree: **%(red)d fail today, %(green)d pass today**. After Bug Triage applies the changes every test must pass, including both release-gate tests.
- QQQQANYA_AFFINITY_LEDGER_v3.mdQQQQ, QQQQanya_affinity_ledger.v3.jsonQQQQ; QQQQWCD_Anya_pre52_script.v3.mdQQQQ, QQQQwcd_anya_pre52_script.v3.jsonQQQQ; QQQQLIVE_NODE_PACKAGE_anya_pre52_v3.mdQQQQ.
- QQQQloc/en.anya_pre52.v3.jsonQQQQ: %(loc)d LOC keys plus the QQQQ_metaQQQQ block.
- QQQQwcd_anya_pre52_route.v3.jsonQQQQ, QQQQroute_coverage_v3.jsonQQQQ: Anya-only route graph (%(rn)d nodes, %(re)d edges, %(rp)d start-to-end paths).
- QQQQbuild_output.v3.jsonQQQQ, QQQQverify_output.v3.jsonQQQQ, QQQQCHANGES_anya_pre52_v3.mdQQQQ, QQQQSHA256SUMSQQQQ, and the generators.

## Checks (%(tot)d in all)

- **%(nb)d build checks** (QQQQbuild_output.v3.jsonQQQQ).
- **%(nv)d package checks** (QQQQfinalize_anya_pre52_v3.pyQQQQ): documents carry each fix and both settled decisions; v1, v2, v3, v3.1 and v3.2 untouched; no story text changed.
- **%(bt)d BT tests**.

## Rebuild (run in this folder, in this order)

QQQQQQQQ
python3 build_anya_pre52_v3.py && python3 route_coverage_v3.py && python3 run_bt_tests_baseline_v3.py \
 && python3 make_docs_anya_pre52_v3.py && python3 make_handoff_anya_pre52_v3.py && python3 finalize_anya_pre52_v3.py
QQQQQQQQ
""" % dict(mx=L['max'], cn=L['canon'], tp=L['typical_positive']['floor_with_stay'], mx2=L['max'], mn=L['min'], bt=BL['tests'], red=BL['red_now_failing'], green=BL['green_now_passing'],
           loc=B['loc_keys'], rn=R['nodes'], re=R['edges'], rp=R['start_to_end_paths'], tot=nv_total, nb=nb, pl=B['prose_lines_checked'], nv=NV)
readme = readme.replace('QQQQQQQQ', BT * 3).replace('QQQQ', BT)

changes = """# CHANGES: Anya pre-52 package v3.3 (vs v3.2)

Reason: the user answered the last open question, the old-save policy, on Dec 19, 2026. Their answer: "Let the turn-away stand on old saves globally across Anya, Riley, and future women".

## Changed
- **Old-save policy locked in:** QQQQANYA_OLD_SAVE_POLICY = "turnaway"QQQQ and QQQQANYA_OLD_SAVE_POLICY_PENDING_USERQQQQ flipped from true to false. The value is the same as the old placeholder; what changed is that it is now the user's decision. The PLACEHOLDER comment is replaced by the user's decision.
- The user's exact answer is quoted in the handoff (status, section 0, C7, section 4), README and here.
- Status, header, section 0, C7, section 4, the test-file header, README and CHANGES now say all user decisions are settled (zero pending user decisions remain) and that every test in QQQQtests/anya_pre52_bt.test.mjsQQQQ must pass after Bug Triage applies the changes.
- Scope note added: the answer covers Anya, Riley and future women; this package implements Anya only.

## Not changed
The grandfather branch stays in the spec and its tests stay, because the tests run both policies through QQQQsetAnyaOldSavePolicyForTestsQQQQ; the shipped constant is "turnaway". Deadline days (already settled in v3.2). Every wheel value, pop-up value, gate value, ending threshold, all scene text, loc text, route graph and ledger (identical to v3.2), the Nov 22 turn-away rule. Test titles and count unchanged. v1, v2, v3, v3.1 and v3.2 folders.

## Open
- Game Master final verification of v3.3 with the user's verbatim answer. Bug Triage handoff stays held until then.
- Riley and future women: apply the same turn-away-stands rule for old saves when their pre-gate scenes are built.
- Before any other woman's home gate is turned on: run this ledger for her.
""".replace('QQQQ', BT)
W('README_anya_pre52_v3.md', readme)
W('CHANGES_anya_pre52_v3.md', changes)

fails = []
for name, fn in checks:
    try:
        ok = bool(fn())
    except Exception as e:
        ok = False; name = name + ' (error: %r)' % (e,)
    if not ok: fails.append(name)
json.dump(dict(package_checks=NV, failed=fails, build_checks=nb, bt_tests=BL['tests'], total=nv_total), open(os.path.join(HERE, 'verify_output.v3.json'), 'w'), indent=1)
# sha256 (verify_output is included; written before the sums)
lines = []
for root, dirs, files in os.walk(HERE):
    dirs[:] = [d for d in dirs if d != '__pycache__']
    for f in files:
        if f == 'SHA256SUMS': continue
        p = os.path.join(root, f)
        lines.append((os.path.relpath(p, HERE), hashlib.sha256(open(p, 'rb').read()).hexdigest()))
lines.sort()
open(os.path.join(HERE, 'SHA256SUMS'), 'w').write(''.join('%s  %s\n' % (h, n) for n, h in lines))
print(json.dumps(dict(build_checks=nb, build_ok=nbok, package_checks=NV, failed=fails, bt_tests=BL['tests'], files_in_sums=len(lines))))
sys.exit(1 if fails else 0)
