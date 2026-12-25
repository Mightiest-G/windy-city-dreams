#!/usr/bin/env python3
"""Build the Anya pre-52 package v3 (GM review fixes applied) (scene 52 affinity gate: ledger, scenes, loc, route, checks).

Read-only on every source. Writes only into this folder. Run:  python3 build_anya_pre52_v3.py
Backtick characters are written as the pilcrow in this source and swapped on output.
"""
import copy, hashlib, json, os, re, subprocess, sys, tempfile, shutil
from collections import OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import anya_affinity_analysis as AN

SC = '/workspace/research/wcd-scenes/'
DOCS = '/workspace/repos/WindyCityDreams/docs/'
V1 = SC + 'v4.2b/wcd_act1_script.v4_2b.json'
V1MD = SC + 'v4.2b/WCD_Act1_script.v4_2b.md'
V1LOC = SC + 'v4.2b/loc/en.act1.v4_2b.json'
V2 = SC + 'act2_v1_1b/wcd_act2_script.v1_1b.json'
V2MD = SC + 'act2_v1_1b/WCD_Act2_script.v1_1a.md'
V2LOC = SC + 'act2_v1_1b/loc/en.act2.v1_1a.json'
GT = SC + 'v4.3.3_handoff/later_gates.v4_3_3.json'
GTLOC = SC + 'v4.3.3_handoff/loc/en.later_gates.v4_3_3.json'
REACH = SC + 'v4.3.3_handoff/reachability_raw_v4_3_3.json'
PROSE = DOCS + 'WCD_Story_Prose.txt'
V2SCORED = DOCS + 'WCD_291_Scene_Dialogue_Assignment_v2_scored.txt'
BT = chr(96)

def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()

def dump(path, obj):
    with open(os.path.join(HERE, path), 'w', encoding='utf-8') as f:
        json.dump(obj, f, indent=1, ensure_ascii=False); f.write('\n')

def out(path, text):
    p = os.path.join(HERE, path)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(text.replace('¶', BT))

A1 = json.load(open(V1)); A2 = json.load(open(V2)); G = json.load(open(GT))
S1 = {s['scene']: s for s in A1['scenes']}; S2 = {s['scene']: s for s in A2['scenes']}
L1 = json.load(open(V1LOC)); L2 = json.load(open(V2LOC)); LG = json.load(open(GTLOC))
PROSE_L = open(PROSE, encoding='utf-8').read().split('\n')
GATE52 = [g for g in G['gates'] if g['id'] == 'anya_home_052'][0]
PRE = [4, 9, 14, 20, 29]
errors = []; warnings = []; checks = []
def check(name, ok, detail=None):
    checks.append([name, bool(ok), detail])
    if not ok: errors.append(name + (': ' + str(detail) if detail is not None else ''))

# ---------------------------------------------------------------- ledger
LED = AN.run()
dump('anya_affinity_ledger.v3.json', LED)

# ---------------------------------------------------------------- NEW lines (need the user's okay)
NEW_LINES = [
    OrderedDict(key='LOC_S009_ANYA_INVITE_01', speaker='Anya', scene=9, kind='phone invite (incoming)',
                text='Band hangout at the lakefront. You in, man?', mark='ADAPTED',
                anchors='L364 (narration: she messaged him about a chill lakefront hangout), L367 (her voice: "man")',
                why='Scene 9 has no spoken invite in the prose, only the narration that she messaged him. A phone beat needs one incoming line.'),
    OrderedDict(key='LOC_S009_ALEX_ACCEPT_01', speaker='Alex', scene=9, kind='phone reply (accept)',
                text="I'm in.", mark='ADAPTED', anchors='L364',
                why='The one accept reply for the scene-9 invite; same pattern as live anya_2 "I\'ll come up."'),
    OrderedDict(key='LOC_S014_ANYA_INVITE_01', speaker='Anya', scene=14, kind='phone invite (incoming)',
                text='Come help us paint the universe, man.', mark='ADAPTED',
                anchors='L544 (narration: she asked him to help her and her bandmates "paint the universe")',
                why='Scene 14 opens on narration of a call. The phone beat needs her ask; Alex\'s reply (L547) and her answer (L550) are verbatim.'),
]
NEW_KEYS = {n['key']: n['text'] for n in NEW_LINES}
APPROVAL = OrderedDict(status='USER_APPROVED', card="Are Anya's three invite lines okay?", answer='Approve all three lines as written',
                       cited='the user\'s answer to that card, relayed in the brief for this v2 (Dec 12, 2026); the wording below is exactly the v1 wording, unchanged')
FALLBACK = {
    'LOC_S009_ANYA_INVITE_01': 'If this line is ever withdrawn: no incoming phone text. Scene 9 opens in person from the same MEET-style greet as scene 4 and plays its own pre lines from the narration at prose L364, then her verbatim L367. No new text.',
    'LOC_S009_ALEX_ACCEPT_01': 'If only this reply is withdrawn: reuse the shipped live reply label "I\'ll listen." (content.ts MEET.anya). If the invite is also withdrawn, there is no reply at all (in-person opening).',
    'LOC_S014_ANYA_INVITE_01': 'If withdrawn: no incoming phone text. Scene 14 opens in person from the greet and plays its own pre lines from the call narration (prose L544), then Alex L547 and Anya L550, all verbatim and already in the scene.',
}
for n_ in NEW_LINES:
    n_['approval'] = copy.deepcopy(APPROVAL); n_['fallback'] = FALLBACK[n_['key']]

# ---------------------------------------------------------------- phone setups (verbatim where the prose has them)
SETUPS = [
    OrderedDict(id='anya_gig_meet', scene=4, node='anya_gig', channel='MEET hook (content.ts MEET.anya, anya_meet)',
                incoming=None, reply=None, note='Scene 4 opens with her invite in the scene itself (L211 narration, L214 Anya). No phone text needed. Repoint MEET.anya from anya_meet to scene 4 as Act II v1.1a already ruled (LIVE_REPLACEMENT_PACKAGE_v1_1a, "MEET.anya").',
                sets_flag='anya_gig_done'),
    OrderedDict(id='anya_lake_invite', scene=9, node='anya_lake', channel='phone beat after anya_gig_done',
                incoming=dict(key='LOC_S009_ANYA_INVITE_01', src='ADAPTED'), reply=dict(key='LOC_S009_ALEX_ACCEPT_01', src='ADAPTED'),
                gate='secondDate >= 0 read when Alex enters the scene (the existing engine path: store.openTalk -> enterGateScene, scene 9 mapped to anya_lake). Fail: banner "Second date skipped.", applyGateSkip, anya_lake closed as done, no no-show (also none at a later burnout). The v4.2b gate note above says GATES_ENFORCED is empty; that predates rc7-affinity-raw, where secondDate is now enforced for all seven women.',
                sets_flag='anya_lake'),
    OrderedDict(id='anya_art_invite', scene=14, node='anya_art', channel='phone beat after anya_lake_done (or skipped, or gate-skipped)',
                incoming=dict(key='LOC_S014_ANYA_INVITE_01', src='ADAPTED'),
                reply=dict(key='LOC_S014_ALEX_PRE_02', src='PROSE L547'), answer=dict(key='LOC_S014_ANYA_PRE_03', src='PROSE L550'),
                node_starts_at='LOC_S014_ALEX_PRE_04 (PROSE L553)', sets_flag='anya_art'),
    OrderedDict(id='anya_sound_invite', scene=20, node='anya_sound', channel='phone beat after anya_art_done (or skipped)',
                incoming=dict(key='LOC_S020_ANYA_PRE_02', src='PROSE L712'), reply=dict(key='LOC_S020_ALEX_PRE_03', src='PROSE L715'),
                answer=dict(key='LOC_S020_ANYA_PRE_04', src='PROSE L718'), lead_in='LOC_S020_ALEX_PRE_01 (PROSE L709) is the narration shown above the thread',
                node_starts_at='LOC_S020_ALEX_PRE_05 (PROSE L721)', sets_flag='anya_sound'),
    OrderedDict(id='anya_mic_invite', scene=29, node='anya_mic', channel='phone beat after anya_sound_done (or skipped)',
                incoming=dict(key='LOC_S029_ANYA_PRE_02', src='PROSE L1084'), reply=dict(key='LOC_S029_ALEX_PRE_03', src='PROSE L1087'),
                answer=dict(key='LOC_S029_ANYA_PRE_04', src='PROSE L1090'), lead_in='LOC_S029_ALEX_PRE_01 (PROSE L1081) is the narration shown above the thread',
                node_starts_at='LOC_S029_ALEX_PRE_05 (PROSE L1093)', sets_flag='anya_mic'),
]

# ---------------------------------------------------------------- live node plan
LIVE_NODES = OrderedDict()
def node(n, nid, flag_done, label, **kw):
    LIVE_NODES[str(n)] = OrderedDict(scene=n, live_node=nid, status='NEW LIVE NODE (no node for this scene in the live build)',
        wheel={'scene': n, 'outcome': {'default': label}}, internal_choice_label=label,
        effects_on_finish=['flag ' + flag_done, 'flag ' + nid + ' off', 'clearDate anya' if S1[n].get('attend_flag') == 'date' else None, 'slot'],
        **kw)
    LIVE_NODES[str(n)]['effects_on_finish'] = [x for x in LIVE_NODES[str(n)]['effects_on_finish'] if x]
node(4, 'anya_gig', 'anya_gig_done', 'Sit through the gig', attend='mandatory (first meeting); opens from MEET.anya; sets anya_met if not already set',
     affinity='wheel only (no pop-up)', no_show=None)
node(9, 'anya_lake', 'anya_lake_done', 'Lie on the blanket', attend='date',
     affinity='wheel, then end pop-up (Stay +5 / Leave -15 / dismiss 0)', no_show='-15 once if the invite is accepted and the date is then missed (burnout or day-deadline expiry) after the gate passed; below 0 the expiry is a gate skip instead (no -15, R2); none when the gate failed; none if the invite is never accepted (live-engine precedent, question UQ-1)')
node(14, 'anya_art', 'anya_art_done', 'Pick up the spray can', attend='optional (no flag)',
     affinity='wheel only', no_show=None)
node(20, 'anya_sound', 'anya_sound_done', 'Lie down in the circle', attend='optional (promised flag in the skip table; no scored penalty)',
     affinity='wheel only', no_show=None)
node(29, 'anya_mic', 'anya_mic_done', 'Watch from the back', attend='date',
     affinity='wheel, then end pop-up (Stay +5 / Leave -15 / dismiss 0)', no_show='-15 once if the invite is accepted and the date is then missed (burnout or day-deadline expiry); none if the invite is never accepted (live-engine precedent, question UQ-1)')

# ---------------------------------------------------------------- scenes (verbatim copies)
scenes = OrderedDict()
for n in PRE:
    s = copy.deepcopy(S1[n])
    check('scene %d is a verbatim copy of v4.2b' % n, s == S1[n])
    scenes[str(n)] = OrderedDict(package_role='Anya scene before 52 (VERBATIM v4.2b copy; text, keys and values untouched)',
                                 source=V1.replace(SC, ''), live=LIVE_NODES[str(n)], scene_data=s)
    if n in (9, 14, 20, 29):
        scenes[str(n)]['phone_setup'] = [x for x in SETUPS if x['scene'] == n][0]
    else:
        scenes[str(n)]['phone_setup'] = [x for x in SETUPS if x['scene'] == n][0]

# ---------------------------------------------------------------- scene 52 package
s52 = copy.deepcopy(S2[52])
wh52 = OrderedDict((o['flavor'], o['raw']) for o in s52['wheel']['options'])
POPV = OrderedDict(stay=5, dismiss=0, leave=-15)
EMP = dict(cha=1, xp=16, energy=-10)
OUT_FLAG = {'deflect': 'anya_played', 'witty': 'anya_played', 'empathetic': 'anya_played', 'direct': 'anya_setlist'}
JOURNAL = {'empathetic': 'anya_wrong', 'direct': 'anya_single'}
ALWAYS_FLAGS = ['anya_room_done', 'anya_room: off', 'clearDate anya', 'slot consumed']
rows = []
for f, raw in wh52.items():
    for p, pv in POPV.items():
        rows.append(OrderedDict(
            flavor=f, popup=p, affinity_raw=raw, popup_raw=pv, affinity_total=raw + pv,
            always=ALWAYS_FLAGS,
            route_flag=('anya_route_skip53' if p == 'leave' else None),
            outcome_flag=(OUT_FLAG.get(f) if p != 'leave' else None),
            journal=(JOURNAL.get(f) if p != 'leave' else None),
            stats=(EMP if f == 'empathetic' else None),
            sets_anya_setlist=(f == 'direct' and p != 'leave'),
            sets_anya_played=(f in ('deflect', 'witty', 'empathetic') and p != 'leave'),
            arc_voice=('Changed' if (f in ('deflect', 'witty', 'empathetic') and p != 'leave') else 'Stalled' if (f == 'direct' and p != 'leave') else 'Testing')))
n5 = OrderedDict(
    rule='N5 (GM Act II review, folded into v4.3.3): Leave sets NO outcome flag on any path. anya_played, anya_setlist and the anya_wrong / anya_single journals are written only on Stay or dismiss. Leave ends the scene before the song.',
    supersedes='R6 (anya_setlist on Direct + Leave). The approved Act II build (act2-v11a.ts, ACT2_LINES anya_room Direct choice) still sets anya_setlist on the wheel pick, so on Leave. Fix it in the 52 build: set anya_setlist in applyAnyaRoomPopupResolution for Direct on stay/dismiss, and delete the op from the Direct wheel effects.',
    keep_on_every_path=['anya_room_done', 'anya_room off', 'clearDate', 'slot'],
    empathetic_on_leave='Empathetic + Leave keeps cha +1, xp 16, energy -10 (earned by the answer; Leave\'s -15 is the penalty).',
    journals=OrderedDict(anya_wrong=dict(when='Empathetic, Stay or dismiss only', title='Unfinished', body='She played the song that doesn\'t pay. Nobody else was in the room. She hasn\'t named anyone.', src='live text (unchanged); body assumes the song played'),
                         anya_single=dict(when='Direct, Stay or dismiss only', title='A product', key='LOC_S052_ALEX_JOURNAL_ANYA_SINGLE_01', body=LG['LOC_S052_ALEX_JOURNAL_ANYA_SINGLE_01'], src='ADAPTED (user-approved wording via the Act II v1.1b / v4.3.3 packages)')),
    no_replacement_journal_on_leave=True,
    arc_voice_after_leave='"Testing" (anya_met is set, no outcome flag)',
    outcome_table=rows)
ta = copy.deepcopy(GATE52['fail'])
gate52 = OrderedDict(
    id='anya_home_052', woman='anya', gate='home', scene=52, threshold=20,
    check='anya_affinity >= 20 when scene 52 starts (the moment anya_room is entered from the anya_2 invite). User-locked value.',
    affinity_inputs='Only scenes 4, 9, 14, 20, 29 feed Anya before 52 (Act II 38-51 has no Anya wheel, pop-up or extra). The anya_2 +8/-6 effects stay removed (Act II v1.1a).',
    arrival_numbers=OrderedDict(max=LED['max'], canon=LED['canon'], typical_positive_floor=LED['typical_positive']['floor_with_stay'], min=LED['min']),
    live_switch='act2-v11a.ts ACT2_ANYA_HOME_MODE: "hold" -> "gated" in the same release that ships the five Anya nodes. Never "gated" without them: in the staged rc7-act2-v11a tree Anya arrives at 0 and every player would be turned away (the older rc7-city-fix2 tree is different: anya_1 +8/+6 and anya_2 +8 give up to 16 there, with no gate).',
    anya_2_unlock='anya_2 (the 52 invite) must not unlock until anya_mic is resolved (done, missed, or past its day deadline), in gated mode: anyaInviteOpen and isAnya2ReplyOpen both read anyaPre52Resolved (BUG_TRIAGE_HANDOFF C1), so the value read at 52 is final.',
    turn_away=OrderedDict(lines=ta['lines'], flags=['anya_home_done', 'anya_home_turnaway', 'anya_room_done', 'anya_room: off', 'clearDate anya'], slot='consumed',
                          affinity_change=0, no_show=False, counts_as_leave=False, wheel=False, popup=False,
                          skips=[53], still_plays=[54, 55],
                          later_talk_variant=copy.deepcopy(GATE52['later_talk_variant']),
                          scene_54_variant=copy.deepcopy(GATE52['fail']['still_play_variants'][0]),
                          no_reopen='No retry, no make-up, no later re-offer, route not shut (user, Nov 22, 2026, 1:58 PM CT).'),
    route_flag=OrderedDict(name='anya_route_skip53', set_on='Leave at the scene-52 pop-up only', kind='ROUTE flag (not an outcome flag): read only by the future scene-53 offer check, never by affinity, endings, journals, arcVoice or anya_later', gm_conditions=['uses a route flag, not an outcome flag', 'scene 53 is exempt from the date no-show -15 and is not a counted no-show', 'the skip counts for nothing toward LONER (no countNoShow, no countLeave, no dream phase, today.skipped untouched by the skip)'], turn_away_marker='anya_home_done already marks 53 skipped on a turn-away (act2-v11a.ts)'),
    pass_=OrderedDict(flags=['anya_room_done'], never_sets=['anya_home_done', 'anya_home_played', 'anya_home_turnaway'], plays='scene 52 in full (seven-flavor wheel, then the Stay/Leave pop-up before the song), then 53'),
    n5=n5)
LEAVE53 = OrderedDict(
    id='OPT_LEAVE_SKIPS_53', status='APPROVED by Game Master (Dec 12, 2026) as option 1, on three conditions',
    problem='N5 says Leave ends scene 52 before the song, but the Act II route graph still offers scene 53 ("After the performance, Alex and Anya discuss...") after 52. After a Leave he is not in the apartment.',
    option_1_recommended='APPROVED. Leave at 52 skips 53 as a same-visit follow-on: no play, no score for anyone, no second no-show (same rule as a turn-away). 54 and 55 still play (he goes home). The skip is carried by the ROUTE flag anya_route_skip53, set on Leave only.',
    option_2='Not chosen: 53 still plays after a Leave.',
    scoring_effect='Removes the 53 wheel and pop-up (up to +15) from a player who just took -15. Good and Bad stay reachable (Leave is never on the best or canon path). The Leave itself is still an attended scene (52 counted) and counts as one Leave; skipping 53 adds nothing to or takes nothing from LOSER or LONER.',
    conditions=['(a) the skip uses a route flag (anya_route_skip53), not an outcome flag; N5 still holds: Leave sets no outcome flag', '(b) when 53 ships it is exempt from the date no-show -15 and is not a counted no-show', '(c) the skip does not count toward LONER (no countNoShow, no countLeave, no dream day)'],
    dormant_now='53 has no live node, so only the flag name is reserved and set (on Leave) in this release.',
    default_in_this_package='Option 1')
scenes['52'] = OrderedDict(package_role='Scene 52 (Act II v1.1b text, keys and wheel values untouched) plus the home gate, turn-away and N5 outcome table',
                           source=V2.replace(SC, ''), gate=gate52, option_leave_skips_53=LEAVE53, scene_data=s52)
check('scene 52 scene_data equals the Act II v1.1b scene', s52 == S2[52])

# ---------------------------------------------------------------- loc
LOC = OrderedDict()
def addloc(src, keys, name):
    for k in keys:
        if k in LOC and LOC[k] != src[k]:
            errors.append('loc conflict ' + k)
        LOC[k] = src[k]
def prefixed(src, scn):
    return [k for k in src if re.match(r'^LOC_S%03d_' % scn, k)]
for n in PRE:
    addloc(L1, prefixed(L1, n), 'act1')
    if n in (9, 14):
        for k in [x for x in NEW_KEYS if x.startswith('LOC_S%03d_' % n)]:
            LOC[k] = NEW_KEYS[k]
    if n == 9:
        LOC['LOC_S009_ALEX_ACCEPT_01'] = NEW_KEYS['LOC_S009_ALEX_ACCEPT_01']
addloc(L2, prefixed(L2, 52), 'act2')
for k in ['LOC_S052_ANYA_TURNAWAY_01', 'LOC_S052_ANYA_TURNAWAY_02', 'LOC_S052_ALEX_TURNAWAY_03', 'LOC_S054_ALEXA_AFTER_TURNAWAY_01',
          'LOC_S052_ALEX_JOURNAL_ANYA_SINGLE_01', 'LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01']:
    if k in LOC and LOC[k] != LG[k]: errors.append('loc conflict ' + k)
    LOC[k] = LG[k]
check('every new key is unique and not in a source loc file', all(k not in L1 and k not in L2 and k not in LG for k in NEW_KEYS))
META = OrderedDict([
    ('_note', 'Loaders must skip every top-level key that starts with an underscore. This block holds status only; it contains no LOC_ tokens on purpose (loc_keys.py counts every token in the file).'),
    ('user_approved_adapted_lines', OrderedDict((n_['key'][4:], OrderedDict(
        text_key_without_prefix=n_['key'][4:], speaker=n_['speaker'], scene=n_['scene'], kind=n_['kind'], mark='ADAPTED',
        status='USER_APPROVED', card=APPROVAL['card'], answer=APPROVAL['answer'], cited=APPROVAL['cited'], fallback=n_['fallback'])) for n_ in NEW_LINES)),
])
LOC_OUT = OrderedDict([('_meta', META)]); LOC_OUT.update(LOC)
out('loc/en.anya_pre52.v3.json', json.dumps(LOC_OUT, indent=1, ensure_ascii=False) + '\n')
LOC_FILE = json.load(open(os.path.join(HERE, 'loc/en.anya_pre52.v3.json')))
check('loc file: only _meta is non-string; every other value is a string', all(isinstance(v, str) for k, v in LOC_FILE.items() if not k.startswith('_')))
check('loc file: _meta marks exactly the three ADAPTED lines USER_APPROVED, each with the card, the answer and a fallback',
      sorted('LOC_' + k for k in META['user_approved_adapted_lines']) == sorted(NEW_KEYS) and all(v['status'] == 'USER_APPROVED' and v['card'] == "Are Anya's three invite lines okay?" and v['answer'] == 'Approve all three lines as written' and v['fallback'] for v in META['user_approved_adapted_lines'].values()))
check('loc file: the three approved lines keep their v1 wording (nothing re-worded)', [LOC[k] for k in NEW_KEYS] == ['Band hangout at the lakefront. You in, man?', "I'm in.", 'Come help us paint the universe, man.'])
tmp = tempfile.mkdtemp()
shutil.copy(os.path.join(HERE, 'loc/en.anya_pre52.v3.json'), tmp)
lk = subprocess.run([sys.executable, '/home/box/agent-data/workflows/game-dialogue-and-quest/scripts/loc_keys.py', 'check', tmp], capture_output=True, text=True)
check('loc_keys.py check (loc file only)', ' 0 issues' in (lk.stdout + lk.stderr), (lk.stdout + lk.stderr).strip()[:200])
# every key used by the scene data exists in loc with the same text
def scene_keys(node_):
    ks = []
    def walk(o):
        if isinstance(o, dict):
            if 'loc' in o and isinstance(o['loc'], str) and 'text' in o: ks.append((o['loc'], o['text']))
            for v in o.values(): walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(node_); return ks
miss = []
for n in PRE + [52]:
    for k, t in scene_keys(S1.get(n) or S2.get(n)):
        if LOC.get(k) != t: miss.append(k)
check('every scene line key is in the loc file with identical text', not miss, miss[:5])

# ---------------------------------------------------------------- prose checks: verbatim and speaker attribution
def norm(t):
    return re.sub(r'\s+', ' ', t.replace('\u2019', "'").replace('\u2018', "'").replace('\u201c', '"').replace('\u201d', '"').replace('\u2026', '...')).strip().strip('"').strip()
EXPECT = {  # prose line -> speaker ('narr' = Alex narration), read from the prose; tag/vocative cross-check below
    4: {211: 'narr', 214: 'anya', 217: 'alex', 220: 'anya', 223: 'narr', 226: 'alex', 229: 'anya', 232: 'narr'},
    9: {364: 'narr', 367: 'anya', 370: 'alex', 373: 'anya', 376: 'narr'},
    14: {544: 'narr', 547: 'alex', 550: 'anya', 553: 'narr', 556: 'anya', 559: 'alex', 562: 'anya', 565: 'narr'},
    20: {709: 'narr', 712: 'anya', 715: 'alex', 718: 'anya', 721: 'narr', 724: 'anya', 727: 'narr'},
    29: {1081: 'narr', 1084: 'anya', 1087: 'alex', 1090: 'anya', 1093: 'narr', 1096: 'narr', 1099: 'anya', 1102: 'alex', 1105: 'anya', 1108: 'alex', 1111: 'anya', 1114: 'narr'},
    52: {2185: 'narr', 2188: 'anya', 2191: 'alex', 2194: 'narr', 2197: 'anya', 2200: 'narr', 2203: 'alex', 2206: 'anya', 2209: 'narr', 2212: 'alexa',
         2215: 'narr', 2218: 'anya', 2221: 'alex', 2224: 'narr', 2227: 'narr', 2230: 'alex', 2233: 'narr', 2236: 'anya', 2239: 'alex', 2242: 'narr', 2245: 'alexa',
         2248: 'narr', 2251: 'alex', 2254: 'narr', 2257: 'anya', 2260: 'alex', 2263: 'narr', 2266: 'anya', 2269: 'alex', 2272: 'narr', 2275: 'alexa', 2278: 'narr'},
}
def spk_of(l):
    sp = (l.get('speaker') or '').lower().replace(' ', '')
    st = l.get('style')
    if st == 'narration' or sp in ('narr', 'narration'): return 'narr'
    if sp in ('alex(narration)',): return 'narr'
    return sp
def lines_of(n):
    s = S1.get(n) or S2.get(n); res = []
    if n in S1:
        for k in ('pre', 'post'):
            for l in s.get(k) or []: res.append(l)
        for o in s['wheel']['options']:
            res.append(dict(speaker='alex', style='dialogue', text=o['text'], src=o['src'], loc=o['loc'], opt=True))
            for l in o.get('reaction') or []: res.append(l)
    else:
        for l in s['lines']: res.append(l)
        for o in s['wheel']['options']:
            res.append(dict(speaker='alex', style='dialogue', text=o['text'], src=o['src'], prose_l=o.get('prose_l'), loc=o['loc'], opt=True))
            for l in o.get('reaction') or []: res.append(l)
    return res
attr_bad = []; verb_bad = []; n_checked = 0; voc_bad = []
for n in PRE + [52]:
    for l in lines_of(n):
        src = l.get('src') or ''
        m = re.match(r'PROSE L(\d+)', src) or (re.match(r'.*', '') if False else None)
        ln = l.get('prose_l') or (int(m.group(1)) if m else None)
        if not ln: continue
        n_checked += 1
        pl = PROSE_L[ln - 1]
        body = norm(l['text'])
        if body not in norm(pl) and norm(l.get('original') or '') not in norm(pl):
            # wheel option lines quote the prose line; allow the option text to be the quoted part
            if not any(body in norm(x) for x in re.findall(r'"([^"]+)"', pl.replace('\u201c', '"').replace('\u201d', '"'))):
                verb_bad.append((n, ln, body[:50]))
        exp = EXPECT[n].get(ln)
        if exp is None: attr_bad.append((n, ln, 'no expected speaker')); continue
        got = spk_of(l)
        if got != exp: attr_bad.append((n, ln, got, exp))
        quoted = pl.strip().startswith(('"', '\u201c'))
        if (exp == 'narr') == quoted: attr_bad.append((n, ln, 'quote/narration mismatch with prose'))
        # vocative and tag cross-checks
        if exp == 'alex' and re.search(r'\bAlex[,.!?]|, Alex\b', l['text']): voc_bad.append((n, ln, l['text'][:40]))
        if exp == 'anya' and re.search(r'\bAnya[,.!?]|, Anya\b', l['text']): voc_bad.append((n, ln, l['text'][:40]))
tags = {214: 'anya', 226: 'alex'}   # "she said" after L214 (Anya), "I asked" after L226 (Alex)
check('speaker attribution: %d prose-anchored lines match the speaker table' % n_checked, not attr_bad, attr_bad[:6])
check('verbatim: every PROSE-anchored line is in the prose at its cited line', not verb_bad, verb_bad[:6])
check('vocative cross-check: nobody addresses themselves by name', not voc_bad, voc_bad[:6])
tagcheck = ('she said' in PROSE_L[214 - 1 + 0] or 'she said' in norm(PROSE_L[214 - 1])) and ('I asked' in PROSE_L[226 - 1])
check('tag cross-check: L214 carries "she said" (Anya), L226 carries "I asked" (Alex)', tagcheck)
# alternation spot check: Alex's wheel option lines for the canon pick are the ones the prose gives Alex
canon_ok = []
for n in PRE + [52]:
    s = S1.get(n) or S2.get(n)
    for o in s['wheel']['options']:
        if o.get('canon') and (o.get('src') or '').startswith('PROSE'):
            canon_ok.append(spk_of(dict(speaker='alex', style='dialogue')) == EXPECT[n].get(o.get('prose_l') or int(re.match(r'PROSE L(\d+)', o['src']).group(1))))
check('every canon wheel option with a prose anchor is Alex speaking in the prose', all(canon_ok), canon_ok)

# ---------------------------------------------------------------- v2 scored file cross-check (same parse as the v4.3.3 reachability script)
v2 = open(V2SCORED, encoding='utf-8').read().split('\n')
maps = {}; pops = {}; sc = None; cur = None
for l in v2:
    m = re.match(r'^SCENE (\d{3}) ', l)
    if m: sc = int(m.group(1)); continue
    if sc is None: continue
    m = re.match(r'^\s+(\w+) — recommended choice', l)
    if m: cur = m.group(1).lower()
    m = re.search(r'Flavor outcome map \(all selectable\): (.*)', l)
    if m: maps[(sc, cur)] = {k.lower(): int(v.replace('\u2212', '-')) for k, v in re.findall(r'(\w+)=([+\-\u2212]?\d+)', m.group(1))}
    m = re.match(r'^\s+(Stay|Help|Leave):', l)
    if m: pops.setdefault(sc, []).append(m.group(1).lower())
v2_ok = True; v2_detail = []
for n in PRE + [52, 53]:
    s = S1.get(n) or S2.get(n)
    mine = {o['flavor']: o['raw'] for o in s['wheel']['options']}
    theirs = maps.get((n, 'anya'))
    if mine != theirs: v2_ok = False; v2_detail.append((n, mine, theirs))
    has_pop = bool(s.get('popup'))
    if has_pop != bool(pops.get(n)): v2_ok = False; v2_detail.append((n, 'popup', has_pop, pops.get(n)))
check('Anya wheel values and pop-up presence in scenes 4, 9, 14, 20, 29, 52, 53 equal the v2 scored file', v2_ok, v2_detail[:3])
# the stage tree's generated dialogue file (live scoring data) equals the script
DG = '/workspace/act2_v11a_aff_sim/src/game/dialogue.gen.ts'
if os.path.isfile(DG):
    tt = open(DG, encoding='utf-8').read()
    i0 = tt.index('[', tt.index('= ['))
    dd = 0
    for j0 in range(i0, len(tt)):
        if tt[j0] == '[': dd += 1
        elif tt[j0] == ']':
            dd -= 1
            if dd == 0: break
    spec = {x['scene']: x for x in json.loads(tt[i0:j0 + 1])}
    dg_bad = []
    for n in PRE + [52, 53]:
        s = S1.get(n) or S2.get(n)
        mine = {o['flavor']: o['raw'] for o in s['wheel']['options']}
        fx = [x for x in spec[n]['focus'] if x['who'] == 'anya'][0]['scores']
        pp = (spec[n].get('popup') or {}).get('options')
        if fx != mine or bool(pp) != bool(s.get('popup')) or bool(spec[n].get('noShow')) != bool((s.get('no_show') or {}).get('applies')):
            dg_bad.append(n)
    check('stage-tree dialogue.gen.ts (live scores, pop-ups, no-show) equals the script for scenes 4, 9, 14, 20, 29, 52, 53', not dg_bad, dg_bad)
else:
    warnings.append('dialogue.gen.ts stage tree not found; live-score cross-check skipped')
# wheel is a permutation of the score set; reward order
SET = sorted([10, 7, 4, 0, -4, -7, -10])
for n in PRE + [52, 53]:
    s = S1.get(n) or S2.get(n)
    vals = sorted(o['raw'] for o in s['wheel']['options'])
    check('scene %d wheel is +10/+7/+4/0/-4/-7/-10 exactly once' % n, vals == SET and len(s['wheel']['options']) == 7)
    canon_raw = [o['raw'] for o in s['wheel']['options'] if o.get('canon')][0]
    check('scene %d: canon raw >= every negative pick (reward order, affinity)' % n, all(canon_raw >= o['raw'] for o in s['wheel']['options'] if o['raw'] < 0))
# reward order on the 52 outcome table (affinity, stats, flags, journals): a negative pick never beats the canon or a positive pick
def score(r):
    return (r['affinity_total'], (r['stats'] or {}).get('xp', 0), (r['stats'] or {}).get('cha', 0))
ro_ok = True
for p in POPV:
    tbl = {r['flavor']: r for r in rows if r['popup'] == p}
    canon = tbl['empathetic']
    for f, r in tbl.items():
        if wh52[f] < 0:
            if not (score(r) <= score(canon)): ro_ok = False
            for g, r2 in tbl.items():
                if wh52[g] > 0 and not (score(r)[0] <= score(r2)[0] and score(r)[1] <= score(r2)[1] and score(r)[2] <= score(r2)[2]): ro_ok = False
check('scene 52 reward order: no negative pick out-earns the canon or a positive pick (affinity, xp, cha), under every pop-up answer', ro_ok)
check('Leave never sets a flag or journal that Stay does not (N5)', all(not (r['outcome_flag'] or r['journal']) for r in rows if r['popup'] == 'leave'))
check('Leave keeps Empathetic cha +1, xp 16, energy -10', all(r['stats'] == EMP for r in rows if r['popup'] == 'leave' and r['flavor'] == 'empathetic'))
check('anya_setlist only on Direct + Stay/dismiss; anya_played only on Deflect/Witty/Empathetic + Stay/dismiss',
      all(r['sets_anya_setlist'] == (r['flavor'] == 'direct' and r['popup'] != 'leave') and r['sets_anya_played'] == (r['flavor'] in ('deflect', 'witty', 'empathetic') and r['popup'] != 'leave') for r in rows))
check('anya_single body is the user-approved text', n5['journals']['anya_single']['body'] == "I told her to make it pay. She heard a hobby. She finished the song like a sales pitch. There is no one else to blame.")
check('turn-away reuses the v4.3.3 keys and texts', [l['key'] for l in ta['lines']] == ['LOC_S052_ANYA_TURNAWAY_01', 'LOC_S052_ANYA_TURNAWAY_02', 'LOC_S052_ALEX_TURNAWAY_03']
      and gate52['turn_away']['later_talk_variant']['key'] == 'LOC_S052_ANYA_LATER_AFTER_TURNAWAY_01'
      and gate52['turn_away']['later_talk_variant']['text'] == "The song is still unfinished. I didn't let you in last time. The chair can wait.")

# ---------------------------------------------------------------- Act II 38-51: no Anya source
anya_before = []
for n in range(38, 52):
    s = S2[n]
    w = (s.get('wheel') or {})
    if w.get('woman') == 'anya' or ((s.get('popup') or {}).get('target') == 'anya'): anya_before.append(n)
check('Act II scenes 38-51 hold no Anya wheel or pop-up', not anya_before, anya_before)
for n in range(1, 38):
    s = S1[n]
    if n in PRE: continue
    w = (s.get('wheel') or {})
    if w.get('woman') == 'anya' or ((s.get('popup') or {}).get('target') == 'anya'): errors.append('unexpected Anya source in Act I scene %d' % n)

# ---------------------------------------------------------------- ledger cross-checks
check('canon arrival at 52 equals the Act I v4.2b canon end for Anya (48.0)', LED['canon'] == 48 == A1['canon_path_end_of_act1']['anya'])
rj = json.load(open(REACH))
pol = rj['policies']
check('ledger max/canon equal the v4.3.3 reachability sim at the 52 gate (60 / 48)', pol['best_ind']['gates']['anya']['home'] == LED['max'] == 60 and pol['canon_ind']['gates']['anya']['home'] == LED['canon'])
check('ledger second-date value for the best/canon path equals the sim (10)', pol['best_ind']['gates']['anya']['second'] == 10 == pol['canon_ind']['gates']['anya']['second'])
SIM_WORST = pol['worst_ind']['gates']['anya']['home']
check('exhaustive minimum (-70) is below the sim greedy worst path (-55); both far below the gate', LED['min'] == -70 and SIM_WORST == -55 and LED['min'] <= SIM_WORST < 20, (LED['min'], SIM_WORST))
check('+20 is reachable at 52 (ledger)', LED['reaches_20'])
check('a player who never picks a negative option and always Stays arrives at >= 20 (all arrivals)', LED['typical_positive']['floor_with_stay'] >= 20)
check('a player who picks only positive options passes even with every pop-up dismissed', LED['typical_positive']['floor_with_dismiss'] >= 20)

# ---------------------------------------------------------------- route graph and edge-feasibility walk
def combos(n, with_popup=True):
    c = AN.CFG.get(n)
    if c:
        w = list(c['wheel'].values()); pp = list(AN.POP.values()) if c['popup'] else [0]
    else:
        s = S2[n]; w = [o['raw'] for o in s['wheel']['options']]; pp = list(AN.POP.values())
    return sorted({a + b for a in w for b in pp})
nodes = [dict(id=i, kind=k) for i, k in [('start', 'scene')]]
edges = []
def N(i, kind='scene', **kw): nodes.append(dict(id=i, kind=kind, **kw))
def E(a, b, choice=None, need=None, delta=None, note=None, **setd):
    e = dict(**{'from': a, 'to': b})
    if choice: e['choice'] = choice
    if need: e['need'] = need
    if delta is not None: e['delta'] = delta
    if setd: e['set'] = setd
    if note: e['note'] = note
    edges.append(e)
N('j004'); N('act1_s004', cast=['anya']); E('start', 'j004'); E('j004', 'act1_s004', 'ATTEND_4', delta=combos(4)); 
prev = 'act1_s004'
N('j009'); E('act1_s004', 'j009')
N('act1_s009', cast=['anya']); N('j014')
E('j009', 'act1_s009', 'ATTEND_9', need={'anya_affinity': '>= 0'}, delta=combos(9), note='invite accepted')
E('j009', 'j014', 'SKIP_9', need={'anya_affinity': '>= 0'}, delta=[-15], note='invite accepted, then missed (burnout or day-deadline expiry): no-show -15 (date scene)')
E('j009', 'j014', 'IGNORE_9', need={'anya_affinity': '>= 0'}, delta=[0], note='invite never accepted: no penalty (Game Master confirmed UQ-1: current live behaviour)')
E('j009', 'j014', 'GATEFAIL_9', need={'anya_affinity': '< 0'}, delta=[0], auto=True, note='user decision Nov 15, 2026: failed second-date gate skips the date; no no-show. In code: banner on entry (store.openTalk -> enterGateScene), anya_lake closed as done. Also taken when an accepted scene-9 invite expires (burnout or day deadline) while Anya < 0: gate skip, no -15 (Game Master R2, user Nov 15 rule)')
E('act1_s009', 'j014')
N('act1_s014', cast=['anya']); N('j020')
E('j014', 'act1_s014', 'ATTEND_14', delta=combos(14)); E('j014', 'j020', 'SKIP_14', delta=[0]); E('act1_s014', 'j020')
N('act1_s020', cast=['anya']); N('j029')
E('j020', 'act1_s020', 'ATTEND_20', delta=combos(20)); E('j020', 'j029', 'SKIP_20', delta=[0]); E('act1_s020', 'j029')
N('act1_s029', cast=['anya']); N('act2_s038_s051'); 
E('j029', 'act1_s029', 'ATTEND_29', delta=combos(29)); E('j029', 'act2_s038_s051', 'SKIP_29', delta=[-15], note='invite accepted, then missed (burnout or day-deadline expiry): no-show -15 (date scene)'); E('j029', 'act2_s038_s051', 'IGNORE_29', delta=[0], note='invite never accepted: no penalty in the live engine (Game Master confirmed UQ-1: current live behaviour)'); E('act1_s029', 'act2_s038_s051')
N('j052'); E('act2_s038_s051', 'j052', delta=[0], note='Act II 38-51: no Anya wheel, pop-up or extra; the anya_2 +8/-6 effects stay removed')
N('act2_s052', cast=['anya']); N('act2_s052_song'); N('act2_s052_left'); N('act2_s052_turnaway'); N('j053'); N('act2_s053', cast=['anya']); N('j054'); N('anya_pre52_end', 'end')
raws52 = sorted(wh52.values())
E('j052', 'act2_s052', 'ATTEND_52', need={'anya_affinity': '>= 20'}, delta=raws52, set_={'anya_home_done': True} if False else None)
E('j052', 'j054', 'SKIP_52', need={'anya_affinity': '>= 20'}, delta=[-15], note='invite accepted, then missed at or above the gate (burnout or day-deadline expiry): no-show -15 once; 53 auto-skipped, no second no-show')
E('j052', 'j054', 'IGNORE_52', delta=[0], note='invite never accepted: nothing happens, no expiry and no cost (Game Master ruling UQ-3)')
E('j052', 'act2_s052_turnaway', 'TURNAWAY_52', need={'anya_affinity': '< 20'}, delta=[0], auto=True, note='home gate fail: turn-away lines, 0 affinity, no no-show, no retry (anya_home_turnaway). Also taken when an accepted invite is missed below the gate (burnout or day expiry): turn-away, never -15 (GM ruling, user Nov 22 rule; BUG_TRIAGE_HANDOFF C4)')
E('act2_s052_turnaway', 'j054', note='53 skipped with the gated phase; 54 and 55 still play')
E('act2_s052', 'act2_s052_song', 'STAY', delta=[5]); E('act2_s052', 'act2_s052_song', 'DISMISS', delta=[0]); E('act2_s052', 'act2_s052_left', 'LEAVE', delta=[-15], note='ends before the song; N5: no outcome flag, no journal; sets only the ROUTE flag anya_route_skip53')
E('act2_s052_song', 'j053'); E('act2_s052_left', 'j054', note='OPT_LEAVE_SKIPS_53 (GM-approved option 1): 53 skipped via anya_route_skip53, no second no-show, no LONER input')
E('j053', 'act2_s053', 'ATTEND_53', delta=combos(53)); E('j053', 'j054', 'SKIP_53', delta=[0], note='53 is a same-visit follow-on, never an invite: leaving it unplayed costs nothing (Game Master: exempt from the date no-show, no LONER input)'); E('act2_s053', 'j054')
E('j054', 'anya_pre52_end')
route = OrderedDict(id='wcd_anya_pre52_route.v3', start='start', ends=['anya_pre52_end'], nodes=nodes, edges=edges,
                    note='Anya-only slice from the first meeting to the end of the scene-52/53 phase. Wheel flavors are inside scene nodes. Edge "delta" lists every affinity change that edge can add (wheel + pop-up), used by route_coverage_v3.py to prove every edge is reachable in value terms.')
for e in route['edges']:
    if 'set_' in e: del e['set_']
dump('wcd_anya_pre52_route.v3.json', route)
rg = subprocess.run([sys.executable, '/home/box/agent-data/workflows/vn-script-and-route-graph/scripts/route_graph.py', 'check', os.path.join(HERE, 'wcd_anya_pre52_route.v3.json')], capture_output=True, text=True)
check('route_graph.py check', rg.stdout.strip() == 'ok', (rg.stdout + rg.stderr).strip()[:200])
# value walk
order = [n['id'] for n in nodes]
vals = {'start': {0}}
feas = {}
# topological order by repeated relaxation (DAG, small)
outs = {}
for i, e in enumerate(edges): outs.setdefault(e['from'], []).append((i, e))
import collections
indeg = collections.Counter(e['to'] for e in edges)
queue = ['start']; seen_in = collections.Counter(); topo = []
while queue:
    u = queue.pop(0); topo.append(u)
    for i, e in outs.get(u, []):
        seen_in[e['to']] += 1
        if seen_in[e['to']] == indeg[e['to']]: queue.append(e['to'])
def need_ok(v, need):
    if not need: return True
    s = need['anya_affinity']; op, t = s.split(); t = int(t)
    return v >= t if op == '>=' else v < t
for u in topo:
    for i, e in outs.get(u, []):
        got = set()
        for v in vals.get(u, set()):
            if need_ok(v, e.get('need')):
                for d in (e.get('delta') or [0]): got.add(v + d)
        if got: feas[i] = True
        vals.setdefault(e['to'], set()).update(got)
dead = [edges[i] for i in range(len(edges)) if i not in feas]
check('every route edge is reachable in value terms (incl. GATEFAIL_9, ATTEND_9, ATTEND_52 and TURNAWAY_52)', not dead, [(d['from'], d['to'], d.get('choice')) for d in dead])
v52 = vals['j052']
check('route value walk: j052 arrival range equals the ledger (min -70, max 60) and both sides of +20 occur',
      min(v52) == LED['min'] and max(v52) == LED['max'] and any(v >= 20 for v in v52) and any(v < 20 for v in v52), (min(v52), max(v52)))
route_stats = dict(nodes=len(nodes), edges=len(edges), arrival_52_min=min(v52), arrival_52_max=max(v52), arrival_52_distinct_values=len(v52))

# ---------------------------------------------------------------- Good / Bad reachability (v4.3.3 simulation re-run, unchanged scoring)
td = tempfile.mkdtemp()
for f in ('reachability_raw_v4_3_3.py', 'later_gates_v4_3_3.py'):
    shutil.copy(SC + 'v4.3.3_handoff/' + f, td)
rr = subprocess.run([sys.executable, 'reachability_raw_v4_3_3.py'], cwd=td, capture_output=True, text=True)
rerun = json.load(open(os.path.join(td, 'reachability_raw_v4_3_3.json'))) if os.path.exists(os.path.join(td, 'reachability_raw_v4_3_3.json')) else None
check('v4.3.3 reachability sim re-runs and reproduces the shipped JSON byte for byte', rerun is not None and rerun == rj, rr.stderr[-200:])
hd = rj['skip_headroom']['anya_home_052']
rs = rj['reachability_summary']
anya_good = {k: pol[k]['bands']['anya'] for k in ('best_ind', 'second_ind', 'canon_ind')}
check('Good (+290) reachable for Anya on best, second-best and canon individual paths (sim)', all(v == 'good' for v in anya_good.values()), anya_good)
check('Bad (<= -150) reachable for Anya on the worst individual path (sim)', pol['worst_ind']['bands']['anya'] == 'bad')
check('from the lowest arrival (-70) the remaining scenes can still reach Good (+290)', LED['min'] + hd['max_gain_after_excluding_skip'] >= 290, (LED['min'], hd['max_gain_after_excluding_skip']))
check('from the highest arrival (+60) the remaining scenes can still reach Bad (<= -150)', LED['max'] + hd['min_gain_after_excluding_skip'] <= -150, (LED['max'], hd['min_gain_after_excluding_skip']))
check('after a 52 turn-away (narrow miss at 14, deep miss at -55 in the sim) Good is still reachable', hd['narrow_miss']['end_band'] == 'good' and hd['deep_miss']['end_band'] == 'good' and hd['narrow_miss']['turned_away'] and hd['deep_miss']['turned_away'], (hd['narrow_miss'], hd['deep_miss']))

# ---------------------------------------------------------------- bad words
bad = []
def textsweep(o):
    if isinstance(o, str):
        if re.search(r'make-?up|retry|reopen', o, re.I) and not re.search(r'no (retry|make-?up|reopen|later re-offer)|never|not shut|No retry|stays? shut|route', o, re.I): bad.append(o[:80])
    elif isinstance(o, dict):
        for v in o.values(): textsweep(v)
    elif isinstance(o, list):
        for v in o: textsweep(v)
textsweep(gate52['turn_away']['lines'])
check('turn-away lines promise no retry or make-up', not bad, bad)

# ---------------------------------------------------------------- v2 checks
TP = LED['typical_positive']
check('P8: +4 everywhere, attends all five: dismiss 20 (passes at the edge), Stay 30', TP['floor_with_dismiss'] == 20 and TP['floor_with_stay'] == 30)
check('P8/T12: +4 everywhere but skips 14 and 20: dismiss 12 (turned away), Stay 22', TP['skip_14_20']['floor_with_dismiss'] == 12 and TP['skip_14_20']['floor_with_stay'] == 22)
check('P5: the pass path sets neither anya_home_done nor anya_home_played; Leave rows carry the route flag; no outcome-flag row carries it',
      'anya_home_done' not in gate52['pass_']['flags'] and 'anya_home_played' not in ALWAYS_FLAGS and 'anya_home_done' not in ALWAYS_FLAGS
      and all((r['route_flag'] == 'anya_route_skip53') == (r['popup'] == 'leave') for r in rows) and 'anya_route_skip53' not in OUT_FLAG.values())
STAGE = '/workspace/act2_v11a_aff_sim/src/game/'
def stage(f): return open(STAGE + f, encoding='utf-8').read() if os.path.isfile(STAGE + f) else ''
a2t = stage('act2-v11a.ts'); cnt = stage('content.ts'); lgc = stage('logic.ts')
check('code anchor: staged turn-away sets exactly anya_home_done, anya_home_turnaway, anya_room_done (the turn-away flags in this package)',
      bool(re.search(r'anya_home_done: true, anya_home_turnaway: true, anya_room_done: true', a2t)) and gate52['turn_away']['flags'][:3] == ['anya_home_done', 'anya_home_turnaway', 'anya_room_done'])
check('code anchor (C1): anyaInviteOpen opens on anya_met alone and has no anya_mic term in the staged tree', 'if (!f.anya_met) return false;' in a2t and 'anya_mic' not in a2t)
check('code anchor (C2): canStart("anya") still requires !anya_met in the staged tree', 'return !f.anya_room_done && !f.anya_setlist && !f.anya_met;' in cnt)
check('code anchor (C3/C4): OPEN_PROMISES has anya_room and no anya_lake/anya_art/anya_sound/anya_mic; burnout applies the spec -15 to any promise whose scene has noShow', '{ who: "anya", open: "anya_room", done: "anya_room_done" }' in lgc and not re.search(r'open: "anya_(lake|art|sound|mic)"', lgc) and 'Boolean(specScene(scene ?? 0)?.noShow)' in lgc)
check('code anchor (C5/C6): the staged applyAnyaRoomPopupResolution returns the save untouched on Leave and the Direct wheel choice still sets anya_setlist', 'if (resolution === "leave") return save;' in a2t and 'anya_setlist' in a2t)
check('code anchor (P9): the older rc7-city-fix2 tree (/workspace/wcd-rc7-check) still has the anya_1 +8/+6 and anya_2 +8/-6 effects',
      os.path.isfile('/workspace/wcd-rc7-check/src/game/content.ts') and all(x in open('/workspace/wcd-rc7-check/src/game/content.ts', encoding='utf-8').read() for x in ['{ op: "affinity", id: "anya", n: 8 }', '{ op: "affinity", id: "anya", n: 6 }', '{ op: "affinity", id: "anya", n: -6 }']))
check('code anchor: store.openTalk runs enterGateScene for any node mapped by grokScene (the scene-9 gate path used by C10)', 'enterGateScene(opened, scene, who ?? undefined)' in stage('store.ts'))
# ---------------------------------------------------------------- write the package JSON
sources = OrderedDict((p.replace(SC, '').replace(DOCS, 'docs/'), sha(p)) for p in [V1, V1LOC, V2, V2LOC, GT, GTLOC, REACH, PROSE, V2SCORED])
pkg = OrderedDict(
    batch='WCD Anya pre-52 package v3 (affinity ledger, five Anya scenes before 52, scene 52 gate, turn-away, N5; Game Master v1 review fixes applied)',
    status='FOR GAME MASTER RE-REVIEW. Not sent to Bug Triage. The three ADAPTED lines are USER-APPROVED (new_lines[].approval). One user decision is still pending: old-save policy (BUG_TRIAGE_HANDOFF section 4).',
    sources_sha256=sources, scoring='raw v2 values; pop-ups at face value; no per-woman multiplier; Anya canon bonus 0',
    ledger_ref='anya_affinity_ledger.v3.json',
    arrival=OrderedDict(max=LED['max'], canon=LED['canon'], typical_positive=LED['typical_positive'], min=LED['min']),
    verdict=OrderedDict(reaches_20=True, ships_as_is='The +20 gate is reachable on the scripted path (canon 48). It is NOT reachable in the STAGED rc7-act2-v11a tree, which has no Anya scene before 52 (arrival 0 there; the older rc7-city-fix2 tree gives up to 16 and has no gate). What is missing is the five live Anya nodes, not new story.',
                        recommended_option=LED['options'][0]['label']),
    new_lines=NEW_LINES, positive_player_claim='A +4-everywhere player passes (exactly 20 with both pop-ups dismissed, 30 with Stay at both) ONLY if he attends all five scenes and keeps both date invites. Skipping 14 and 20 leaves that player at 12 (dismiss) or 22 (Stay); at 12 he is turned away.', setups=SETUPS, live_nodes=LIVE_NODES, scenes=scenes, option_leave_skips_53=LEAVE53,
    stale_text_corrections=[
        OrderedDict(where='Act II v1.1a scene 52 gate note (script md, Part 2)', stale='Scene 52 ships with or after the later-gates package (GATES_ENFORCED.home must include anya).', correction='Do NOT add anya to GATES_ENFORCED.home. 13 gates are enforced (later_gates_review.md section 2: 14 data rows = 7 home + 7 repair, Anya home held out). Anya\'s home gate is an in-story turn-away (anyaNeedsHomeTurnaway / applyAnyaHomeTurnaway).'),
        OrderedDict(where='Act I v4.2b scene 9 gate note (script md, Part 1)', stale='GATES_ENFORCED is empty in build', correction='second-date >= 0 is enforced for all seven women since rc7-affinity-raw (endings.data.ts GATES_ENFORCED = { secondDate: WOMEN }).')],
    checks=checks)
dump('wcd_anya_pre52_script.v3.json', pkg)
bo = OrderedDict(errors=errors, warnings=warnings, checks=checks, route=route_stats, new_line_count=len(NEW_LINES),
                 loc_keys=len(LOC), prose_lines_checked=n_checked, sim_worst_anya_at_52=SIM_WORST,
                 sim_headroom_anya_52=hd)
dump('build_output.v3.json', bo)
print(json.dumps(dict(errors=errors, warnings=warnings, checks=len(checks), failed=[c for c in checks if not c[1]]), indent=1)[:4000])
sys.exit(1 if errors else 0)
