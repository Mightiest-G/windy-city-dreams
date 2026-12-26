# WCD Act II script data (scenes 38-77). Story Editor draft v1.1a, Nov 29 2026. For Game Master review.
# v1.1a applies the v1.1 QC (four remaining items plus rulings R1–R6). v1 and v1.1 are untouched.
# Line refs: int L = verbatim from WCD_Story_Prose.txt line L.
# plain str = ADAPTED (authored for this batch, not in prose).
# Wheel option values are RAW v2 scores (user, Nov 15, 2026: no per-woman multiplier unless necessary).

from collections import OrderedDict

# Inclusive prose line ranges (WCD_Story_Prose.txt). Wheel-anchor lines stay in the range
# and are omitted from auto scene lines when a wheel replaces them.
PROSE = {
    38: (1537, 1588), 39: (1591, 1621), 40: (1624, 1630), 41: (1636, 1645),
    42: (1648, 1753), 43: (1759, 1852), 44: (1858, 1930), 45: (1933, 1942),
    46: (1948, 2023), 47: (2026, 2047), 48: (2053, 2089), 49: (2092, 2116),
    50: (2119, 2143), 51: (2149, 2182), 52: (2185, 2278), 53: (2284, 2395),
    54: (2401, 2407), 55: (2410, 2422), 56: (2425, 2488), 57: (2494, 2563),
    58: (2566, 2575), 59: (2578, 2635), 60: (2638, 2680), 61: (2683, 2689),
    62: (2695, 2704), 63: (2707, 2734), 64: (2737, 2773), 65: (2776, 2812),
    66: (2818, 2911), 67: (2917, 2975), 68: (2981, 2990), 69: (2993, 3014),
    70: (3017, 3032), 71: (3035, 3122), 72: (3128, 3212), 73: (3218, 3293),
    74: (3296, 3320), 75: (3326, 3401), 76: (3404, 3419), 77: (3425, 3446),
}

# Default interlocutor for unattributed quoted lines (alternates with Alex).
DEFAULT_OTHER = {
    38: "alexa", 39: "alexa", 40: "alexa", 41: "alexa",
    42: "mirror_alex", 43: "real_alex", 44: "alexa", 45: "alexa",
    46: "alexa", 47: "mom", 48: "alexa", 49: "alexa",
    50: "amber", 51: "alexa", 52: "anya", 53: "anya",
    54: "alexa", 55: "mom", 56: "alexa", 57: "amber",
    58: "alexa", 59: "alexa", 60: "jess", 61: "alexa",
    62: "alexa", 63: "mom", 64: "sarah", 65: "riley",
    66: "lily", 67: "olivia", 68: "alexa", 69: "alexa",
    70: "alexa", 71: "alexa", 72: "alexa", 73: "puppetmaster",
    74: "puppetmaster", 75: "lily", 76: "lily", 77: "alexa",
}

# Hard speaker overrides for quoted lines the alternation/attribution would get wrong.
# Int L -> speaker id.
SPEAKER_OVERRIDE = {
    # 38 first line is attributed after the closing quote; also kept here as a pin.
    1543: "alexa",
    # 42 many versions + Real Alex (3+ speakers; alternation is unsafe)
    1657: "mirror_alex", 1663: "mirror_alex", 1669: "alex", 1672: "alexa",
    1678: "mirror_alex", 1681: "mirror_alex", 1684: "mirror_alex", 1690: "mirror_alex",
    1693: "alex", 1699: "mirror_alex", 1705: "alex",
    1711: "real_alex",  # new voice, calm but cold, immediately before "I'm the real Alex" (GM audit note)
    1717: "real_alex", 1720: "alex", 1723: "real_alex", 1729: "alexa",
    1732: "real_alex", 1738: "alex", 1744: "real_alex", 1750: "alexa",
    # 43 fight (v1 pins for 1816/1849 were wrong; TSV F1)
    1762: "alexa", 1786: "alexa", 1810: "alexa",
    1816: "alex", 1822: "real_alex", 1825: "alex", 1843: "alexa", 1849: "alex",
    # 44 Reality door (TSV)
    1915: "alexa", 1921: "alex", 1924: "alexa", 1930: "alex",
    # 46 awakening (Mom + Alexa + Alex)
    1954: "alex", 1960: "alex", 1969: "mom", 1975: "alex", 1984: "alexa",
    1990: "alex", 1993: "alexa", 1999: "alex", 2002: "alexa", 2008: "alex",
    2011: "alexa", 2014: "mom", 2020: "alex", 2023: "alexa",
    # 47 dinner
    2029: "mom", 2032: "alex", 2044: "alexa",
    # 48 Alexa
    2080: "alexa",
    # 50 Alexa after the meeting; Anya text
    2134: "anya", 2140: "alexa",
    # 51 Anya texts / intercom
    2152: "anya", 2182: "anya",
    # 52 Anya performance (live-replacement scene; TSV)
    2206: "anya", 2212: "alexa", 2218: "anya", 2230: "alex", 2236: "anya",
    2245: "alexa", 2275: "alexa",
    # 53 Anya talk + Amber text (TSV)
    2299: "alexa", 2317: "alexa", 2323: "anya", 2329: "alex", 2332: "anya",
    2338: "amber", 2359: "alexa", 2389: "alexa",
    # 55 Mom at the door
    2413: "mom", 2416: "alex", 2419: "mom", 2422: "alex",
    # 56 texts (TSV)
    2431: "riley", 2449: "sarah",
    # 57 morning / pitch (TSV)
    2497: "alex", 2503: "alexa", 2506: "alex", 2512: "alex", 2515: "alexa",
    2521: "amber", 2548: "investor", 2554: "amber", 2557: "alex", 2560: "amber",
    # 59 texts + Alexa
    2581: "sarah", 2587: "alexa", 2599: "alexa", 2602: "alex", 2605: "alexa",
    2611: "riley", 2617: "alex", 2626: "alexa", 2629: "alex", 2632: "alexa",
    # 60 Jess (TSV)
    2668: "jess",
    # 64 Sarah (TSV)
    2749: "sarah", 2752: "alex", 2758: "sarah",
    # 65 Alexa
    2809: "alexa",
    # 66 Lily / Alexa (TSV)
    2824: "alexa", 2875: "lily", 2881: "alex", 2884: "lily", 2908: "alexa",
    # 67 Olivia call was fully flipped (TSV)
    2920: "alex", 2923: "olivia", 2929: "alex", 2932: "olivia",
    2938: "alex", 2941: "olivia", 2951: "alex", 2954: "olivia",
    2966: "alexa", 2969: "alex", 2972: "alexa",
    # 69 Memory Palace approach (TSV); L3014 was missed in v1.1 (mid-line "Remember, Alex,")
    2996: "alex", 2999: "alexa", 3005: "alex", 3008: "alexa", 3014: "alexa",
    # 70 Hall of Memories (TSV)
    3029: "alexa", 3032: "alex",
    # 71 memory shards (Alexa vs memory figures)
    3038: "alex", 3044: "customer", 3050: "manager", 3056: "date_girl",
    3062: "memory_voice", 3065: "alex", 3068: "alexa", 3074: "alex", 3077: "alexa",
    3083: "mom", 3086: "alex", 3089: "mom", 3095: "alex", 3098: "alexa",
    3104: "alex", 3107: "alexa", 3113: "alex", 3119: "alexa",
    # 72 forgotten memories (TSV)
    3149: "alexa", 3155: "alex", 3158: "alexa", 3161: "alex",
    3170: "memory_voice", 3173: "alex", 3179: "alex", 3182: "alex", 3185: "alex",
    3191: "alexa", 3209: "alexa",
    # 73 Puppetmaster continues his monologue at 3275/3281
    3221: "alexa", 3257: "alexa", 3275: "puppetmaster", 3281: "puppetmaster",
    # 74
    3296: "alexa",
    # 75 Lily / Puppetmaster / Alex
    3329: "puppetmaster", 3341: "puppetmaster", 3368: "puppetmaster", 3389: "puppetmaster", 3401: "puppetmaster",
    3353: "lily", 3362: "lily", 3374: "lily", 3383: "lily", 3395: "lily",
    # 76 Alex's refusal, then Lily
    3407: "alex", 3416: "lily",
}

# Lines that contain quoted phrases but are narration (do not extract a spoken fragment).
NARRATION_ONLY_QUOTES = {2509}  # coffee spill; "sustainable fabrics" / "empowering women" are recalled phrases

# Lines that are narration plus a spoken/quoted beat: emit both (full narr + the quote).
# speaker of the quote is SPEAKER_OVERRIDE or infer.
MIXED_NARR_QUOTE = {
    2089: "alex",    # note to Sarah
    2341: "alex",    # text "Got it."
    2434: "alex",    # text "Can't wait. Hit me with the deets."
    3089: "mom",     # warped Mom in the shard
    3173: "alex",    # "Enough!"
}

# Phone/intercom texts (validator + skip-fallback).
TEXTS = {
    2134: dict(sender="anya", kind="text", setup="anya_invite"),
    2152: dict(sender="anya", kind="text"),
    2182: dict(sender="anya", kind="intercom"),
    2338: dict(sender="amber", kind="text", setup="amber_3pm"),
    2431: dict(sender="riley", kind="text"),
    2434: dict(sender="alex", kind="text"),
    2449: dict(sender="sarah", kind="text", setup="sarah_thanks"),
    2581: dict(sender="sarah", kind="text"),
    2611: dict(sender="riley", kind="text"),
    2617: dict(sender="alex", kind="text"),
}


# True-path §3 canon picks (woman, flavor). v2 recommended flavor may differ; both are recorded.
CANON = {
    50: ("amber", "direct"),
    52: ("anya", "empathetic"),
    53: ("anya", "empathetic"),  # true-path quote 'real talent… worth the risk' is actually prose L2239/L2260 in scene 52; scene 53 uses L2305
    57: ("amber", "deflect"),
    60: ("jess", "empathetic"),
    64: ("sarah", "direct"),
    65: ("riley", "empathetic"),
    66: ("lily", "flirt"),
    67: ("olivia", "deflect"),
}

# Wheel-anchor prose line (replaced by the option set). Canon option is that verbatim line.
WHEEL_AT = {50: 2125, 52: 2221, 53: 2305, 57: 2524, 60: 2674, 64: 2761, 65: 2791, 66: 2896, 67: 2960}

# Chocolate offer lives in scene 66, before the wheel (prose L2863-2872).
# Accept is the prose path. Refuse is ADAPTED. Ruling: user Oct 25, 2026 (Canon Rulings).
CHOCOLATE = dict(
    scene=66, at_line=2866,
    live_node="lily_chocolate",
    live_source="/workspace/wcd-rc7-house-fix2/src/game/content.ts L674-697 (also in live bundle); routed at content.ts L2012 after lily_date_done if not lily_chocolate_done",
    flags_done="lily_chocolate_done",
    flags_taken="lily_chocolate_taken",
    live_labels=("Take the piece", "I'm okay, thanks"),
    # Accept is the prose path (L2869, L2872). Refuse is ADAPTED; L2875 / L2878 / L2905 are cut or replaced.
    accept_lines=(2869, 2872),
    share_line=2905,
    refuse_cuts=(2875, 2878, 2905),  # do not play these on refuse
    accept=dict(affinity=("lily", 5), de_restore_max_pct=25, clears_shaken=False,
                notes="User, Oct 25, 2026: accept +5 Lily and restores 25% of max DE (single-use story item); does not clear Shaken."),
    refuse=dict(affinity=("lily", -5), de_restore_max_pct=0, clears_shaken=False,
                alex=("I appreciate it, but I'm okay.", "ADAPTED"),
                lily=("Okay. More for me. I'm still sitting here, though.", "ADAPTED"),
                lily_comfort=("And, hey, you're not just 'you.' You're Alex. You're smart and kind, and you're trying. That's more than a lot of people do.", "ADAPTED"),  # L2875 without "You're welcome!"
                narr_hand=("Her words warmed my weary soul. I wasn't sure how to respond.", "ADAPTED"),  # L2878 without the chocolate in his hand
                narr_share=("We sat there for a while, talking about nothing in particular. For the first time in what felt like forever, I wasn't thinking about all the ways I'd messed up.", "ADAPTED"),  # L2905 without sharing the chocolate
                notes="Refuse path is ADAPTED; prose only shows the accept (he takes the chocolate). L2875 'You're welcome!', L2878 'chocolate in my hand', and L2905 'sharing the chocolate' do not play."),
    already_used="If lily_chocolate_done is already set (live can offer it in Act I, after lily_date_done), scene 66 plays with no chocolate beat: no offer, no +5/−5, no DE. The rest of the scene (comfort talk and the wheel) still plays.",
    skip_note="If scene 66 is skipped, there is no later chocolate-by-text and no item, no +5/−5, and no DE (GM ruling, Nov 29, 2026; offered once only, Canon Rulings L142). The skip-table line 'offers chocolate later by text' is superseded. Optional flavor only, no mechanics: see SKIP_FLAVOR[66]. Live lily_chocolate still covers a next-talk offer if the live flag is not yet set and 66 was skipped.",
)


# Combat / dungeon hooks (no numbers invented).
COMBAT = {
    42: dict(hook="combat", id="mirror",
             note="Chamber lines play, then the F4 Mirror Self boss fight (three Mirror Selves; the versions merge at prose L1747). Keep live mirror_gate → combat id 'mirror' → mirror_dead at 42. Do not move mirror_dead to 43 (it gates the Memory Palace opening, Mom line, and objectives)."),
    43: dict(hook="combat", id="real-alex",
             note="New F5 Real Alex hook (dream.ts real-alex, story:true). Owned by the dungeon/combat package. User ruling Oct 25, 2026 12:14 PM CT: on floor 5 you fight Real Alex; bosses only. The F4 Mirror Self fight and mirror_dead stay on scene 42."),
    76: dict(hook="combat_or_scripted_defeat", id="puppetmaster",
             note="Puppetmaster dissolves after Alex refuses and Lily (light-form ally, not a waking romance wheel or a second player turn — v2 canon correction at scene 75) stands with him. Do not invent a second affinity wheel here. Real Alex (F5) is the scene 43 hook, not this fight."),
}

# Home gates already specified in later_gates v4.3 — reused, not rewritten.
GATES = {
    52: dict(id="anya_home_052", woman="anya", gate="home", threshold=20,
             check="anya_affinity >= 20 when scene 52 starts",
             source="/workspace/research/wcd-scenes/v4.3/later_gates.v4_3.json",
             on_fail_skips=[53],
             flags_pass=("anya_home_done", "anya_home_played"),
             flags_fail=("anya_home_done", "anya_home_turnaway"),
             flags_fail_also=("anya_room_done", "anya_room_off", "clearDate:anya"),
             fail_plays="v4.3 turn-away at the same location: 3 lines, 0 affinity, no no-show, no retry (user, Nov 22, 2026). Sets anya_home_done + anya_home_turnaway, and also anya_room_done, anya_room off and clearDate, so the invite closes and nothing reopens. Scene 53 is skipped; 54 plays its variant. The phase is skipped as if it happened, and the story continues. The route is not shut. Scene 52 ships with or after the later-gates package (GATES_ENFORCED.home must include anya)."),
    65: dict(id="riley_home_065", woman="riley", gate="home", threshold=20,
             check="riley_affinity >= 20 when scene 65 starts",
             source="/workspace/research/wcd-scenes/v4.3/later_gates.v4_3.json",
             on_fail_skips=[],
             flags_pass=("riley_home_done", "riley_home_played"),
             flags_fail=("riley_home_done", "riley_home_turnaway"),
             fail_plays="v4.3 turn-away at the same location: 0 affinity, no no-show, no retry (user, Nov 22, 2026). The gated phase is skipped as if it happened, and the story continues. The route is not shut. GATES_ENFORCED.home must include riley once 65 ships, in the same later-gates release."),
}

# Same-visit auto-skips (Story Editor implementation detail, labelled as such).
FOLLOWON = {
    53: dict(requires_attended=52, why="53 is the after-performance talk in the same visit; it cannot play as written if 52 was skipped or turned away"),
    61: dict(requires_attended=60, why="61 is the reflection after Jess leaves; it is skipped if she never arrived"),
    58: dict(requires_attended=57, why="58 is the bus home after the failed pitch; it is skipped if 57 was not attended"),
}

# Pop-ups (labels ADAPTED; values locked Oct 12, 2026: Stay +5, Help +10, Leave -15).
POPUP = {
    48: dict(options=["help", "leave"], at="end",
             help="Finish the speech rewrite and send it to Sarah",
             leave="Leave the draft unfinished"),
    50: dict(options=["help", "leave"], at="mid",
             help="Stay and help Amber present the lookbook",
             leave="Leave the meeting"),
    52: dict(options=["stay", "leave"], at="wheel",
             stay="Stay for the song",
             leave="Leave before (or during) the performance"),
    53: dict(options=["stay", "leave"], at="end",
             stay="Stay and keep talking",
             leave="Leave"),
    57: dict(options=["help", "leave"], at="mid",
             help="Go in with her and try to help with the pitch",
             leave="Leave her to handle the investors alone"),
    65: dict(options=["stay", "help", "leave"], at="end",
             stay="Stay a while",
             help="Watch the video with her now",
             leave="Leave",
             one_choice=True,
             canon="help",
             note="One pop-up choice only (live popupChoose applies one option and closes). True-path 'Help + Stay' is not implementable. GM ruling: canon takes Help (+10)."),
}

# Riley +1.5 per canon pick (user decision via GM, Oct 13; GDD §7.1(g) L271; size is a GM ruling, GDD L289). Applies at scene 65 Empathetic.
CANON_BONUS = {"riley": 1.5}


# Authored wheel options. Canon option uses the prose line at WHEEL_AT.
# Reactions: list of (speaker, ref) like act1 (int = verbatim L, str = ADAPTED).
W = {}

W[50] = dict(who="amber", opts={
    "direct": (2125, [( "narr", 2128)]),
    "sigma": ("I'm here. Let's get to work.", [("amber", "Good. Keep that energy.")]),
    "deflect": ("Traffic. You know how it is.", [("amber", "Just sit down and be useful.")]),
    "empathetic": ("I know this matters. I'm here now — walk me through where you are.", [("amber", "Then keep up. They're already waiting.")]),
    "witty": ("Fashionably late. That's a look, right?", [("amber", "This isn't a bit, Alex. Sit down.")]),
    "flirt": ("You look amazing when you're annoyed. Let's crush this.", [("amber", "Save it. The investors are here.")]),
    "aggressive": ("You could've started without me.", [("amber", "Wow. Thanks for the support.")]),
})

W[52] = dict(who="anya", opts={
    "empathetic": (2221, [("narr", 2224)]),
    "deflect": ("I'm not going anywhere.", [("anya", "Okay. Just... listen.")]),
    "witty": ("I only laugh at the funny songs. No pressure.", [("anya", "Alex.")]),
    "flirt": ("I already like it, and I haven't even heard it.", [("anya", "Just listen, okay?")]),
    "sigma": ("Play it. I'll tell you honestly if it works.", [("anya", "That's... not as comforting as you think.")]),
    "direct": ("If it's just a hobby thing, you don't have to be this nervous.", [("anya", "It's not a hobby to me.")]),
    "aggressive": ("Just play it already.", [("anya", "Wow. Okay.")]),
})

W[53] = dict(who="anya", opts={
    "empathetic": (2305, [("narr", 2308), ("anya", 2311)]),
    "witty": ("World domination, obviously. Or at least a slightly cooler basement.", [("anya", "I'm serious, Alex. You have to want something.")]),
    "flirt": ("Right now? Sitting here, listening to you.", [("anya", "That's sweet. I'm serious, though.")]),
    "deflect": ("Can we not do the life-purpose talk tonight?", [("anya", "That's such a cop-out answer! Come on, you've got to want something.")]),
    "direct": ("I don't have one. I'm not like you.", [("anya", "That's one way to stay stuck.")]),
    "sigma": ("I don't need a big dream to be fine.", [("anya", "That's such a cop-out answer.")]),
    "aggressive": ("Not everyone has to have some artistic calling.", [("anya", "I didn't say that. I asked what you want.")]),
})

W[57] = dict(who="amber", opts={
    "deflect": (2524, [("amber", 2527)]),
    "empathetic": ("I'm sorry. I overslept, and I wasn't ready. That's on me.", [("amber", "Then I hope 'sorry' can sell this, because they are already inside.")]),
    "direct": ("I know. I messed this up. I'm here now.", [("amber", "Being here late isn't the same as being ready.")]),
    "witty": ("The shirt's a new sustainable look. Let's go in.", [("amber", "This isn't funny, Alex.")]),
    "sigma": ("We'll handle it. Go in.", [("amber", "We? You skimmed the notes.")]),
    "flirt": ("You still look great. We'll recover.", [("amber", "Don't. Just tell me you reviewed the notes.")]),
    "aggressive": ("You could have started. I got here as fast as I could.", [("amber", "I was waiting for you to pull your weight.")]),
})

W[60] = dict(who="jess", opts={
    "empathetic": (2674, [("narr", 2677), ("jess", 2680)]),
    "direct": ("You're right. I overcommitted, and I disappeared. I should have said something.", [("jess", "Then say it next time, before you flake. Actions are better.")]),
    "sigma": ("I hear you. I'll cut back.", [("jess", "Good. Don't make me come back here to hear a speech.")]),
    "deflect": ("I didn't flake. I've just been swamped.", [("jess", "That's the same thing from where I'm standing.")]),
    "flirt": ("You came all the way over. That's... kind of nice.", [("jess", "I came over because you disappeared, Alex. Not as a visit.")]),
    "aggressive": ("I didn't ask you to check up on me.", [("jess", "Then don't promise things you won't do.")]),
    "witty": ("If I had a coach like you on retainer, I wouldn't be this behind.", [("jess", "Don't joke this off. I'm serious.")]),
})

W[64] = dict(who="sarah", opts={
    "direct": (2761, [("sarah", 2764)]),
    "empathetic": ("I know I let you down. You deserved better than an unfinished stack.", [("sarah", "I need people I can rely on, Alex. Not apologies.")]),
    "sigma": ("I'll get them done. No excuses.", [("sarah", "I don't have time for empty promises.")]),
    "deflect": ("Things came up. I'll have them soon.", [("sarah", "I trusted you with this because I thought you could handle it.")]),
    "flirt": ("You look good when you're this focused. I'll fix the flyers.", [("sarah", "Don't. This is the campaign, not a compliment.")]),
    "witty": ("The flyers and I are in a complicated relationship.", [("sarah", "Alex. This is important.")]),
    "aggressive": ("It's just flyers, Sarah. It isn't the end of the campaign.", [("sarah", "If you can't keep up, just say so. I need people I can rely on.")]),
})

W[65] = dict(who="riley", opts={
    "empathetic": (2791, [("riley", 2794)]),
    "direct": ("You're right. I should have watched it when you asked.", [("riley", "Then maybe stop trying to do it all. You're no good to anyone if you're burnt out.")]),
    "witty": ("I was holding out for the director's cut.", [("riley", "Alex, come on. This is important to me.")]),
    "flirt": ("I wanted to watch it with you.", [("riley", "Then you should have shown up when I asked.")]),
    "sigma": ("I'll watch it. Then you'll have notes.", [("riley", "You keep saying that, but you're always too busy.")]),
    "aggressive": ("Riley, I can't drop everything every time you post something.", [("riley", "Are you sure you even want to be involved in this?")]),
    "deflect": ("I've been busy. It's just a video.", [("riley", "Wow. Okay. Guess I'm not worth ten minutes.")]),
})

W[66] = dict(who="lily", opts={
    "flirt": (2896, [("narr", 2899), ("lily", 2902)]),
    "deflect": ("Yeah. Anyway. Thanks for sitting with me.", [("lily", "That's what I'm here for.")]),
    "witty": ("If trying were a sport, I'd at least get a participation trophy.", [("lily", "You'd get more than that. You showed up.")]),
    "empathetic": ("That... actually helps. Thank you for saying that.", [("lily", "I meant it.")]),
    "direct": ("I still have to fix the mess I made. Sitting here doesn't change that.", [("lily", "You don't have to save the world, you know. Sometimes just showing up is enough.")]),
    "sigma": ("I'll be fine. You don't have to cheerlead.", [("lily", "I'm not cheerleading. I'm telling you the truth.")]),
    "aggressive": ("Easy for you to say. You're not the one failing everyone.", [("lily", "Hey. I didn't come over here to get snapped at. I'm on your side.")]),
})

W[67] = dict(who="olivia", opts={
    "deflect": (2960, [("narr", 2963)]),
    "empathetic": ("I hear you. I know I don't have it together yet. I'm working on it.", [("olivia", "Working on it isn't a plan, Alex. People are going to see right through you.")]),
    "direct": ("I do have a direction. It's just slower than you want.", [("olivia", "Then say it. Because from here, it still looks like you're winging it.")]),
    "witty": ("I'll add 'grow up' to the list, right under 'move out.'", [("olivia", "Don't joke this off. I'm serious.")]),
    "flirt": ("I missed this. The honesty, I mean.", [("olivia", "This isn't a bit, Alex. Get a plan.")]),
    "sigma": ("I'm not going to justify my life to you tonight.", [("olivia", "Then don't be surprised when people stop waiting.")]),
    "aggressive": ("You don't get to talk to me like that.", [("olivia", "Someone has to. Goodnight, Alex.")]),
})

# Notes attached to scenes (open questions, source conflicts, staging).
NOTES = {
    38: ["Live node alexa_intro (GROK_SCENES) is Grok-authored and mixes the guide intro with combat tutorial language (moth, willpower, speed). This script uses the prose introduction only."],
    42: ["Chamber lines, then the F4 Mirror Self fight (three Mirror Selves). Keep live combat id 'mirror' and mirror_dead at 42 (GM ruling (a), Nov 29, 2026)."],
    43: ["Combat hook: new F5 Real Alex fight (real-alex). No waking dialogue wheel (v2). mirror_dead stays on 42."],
    48: ["Help is an off-screen task pop-up (Sarah is not present). Canon path takes Help: prose L2089, he finishes and sends the rewrite."],
    49: ["Beat 49 mentions a passenger spilling coffee on Alex. The spill is in the prose at L2509, on the bus to scene 57, and plays there as narration (v1.1 F2). No spill was invented in 49."],
    52: ["Live node anya_room is a two-choice scene ('I'll just listen' / 'Make it pay'), and scenes.ts notes that Grok treats it as her first meeting (WCD first meeting is scene 4). This script uses the seven-flavor v2 wheel. Home gate anya >= +20 is from later_gates v4.3 (user-locked home threshold)."],
    53: ["ERRATUM (true-path §3, same kind as Act I S31): the cited quote 'real talent… worth the risk' belongs to scene 52 (prose L2239, L2260), not 53. Scene 53's canon option is the Empathetic answer at L2305. The five true-path wheels (53, 57, 60, 66, 67) are kept (GM ruling (e)). v2 recommended Witty; true-path flavor is the canon pick."],
    54: ["No distinct bus-ride prose. The range starts at L2401, 'I stepped off the bus near my house,' which is the end of the ride. Short scene. If 52 was skipped or turned away, play the variant (Alexa does not mention heartfelt bonding). 54 and 55 still play after a 52 turn-away (v4.3)."],
    57: ["The coffee spill from beat 49 appears here as narration at L2509 (v1.1 F2). Canon flavor (Deflect, L2524) disagrees with v2 recommended Empathetic. Help stays +10 (GM ruling (b)); it does not prevent the pitch from failing. If 50 was skipped, Amber's pitch-fail variant (skip-table design text) is deferred: see VARIANTS."],
    60: ["Canon flavor (Empathetic, L2674) disagrees with v2 recommended Direct."],
    66: ["Canon flavor (Flirt, L2896) disagrees with v2 recommended Deflect. Chocolate maps onto live lily_chocolate (not new content): offered once, flags lily_chocolate_done / lily_chocolate_taken, labels 'Take the piece' / 'I'm okay, thanks'. If the flag is already set, 66 plays with no chocolate beat. If 66 is skipped, no later chocolate by text (no item, no +5/−5, no DE)."],
    67: ["Canon flavor (Deflect, L2960) disagrees with v2 recommended Empathetic. This is a phone call, not a date; no no-show rule."],
    75: ["v2 canon correction: Lily appears as a light-form ally/summon, not a second player turn and not a waking romance choice. No affinity wheel."],
}

# Live arcVoice "Turning" and the Argyle objective, rewritten so "Argyle / don't clap / don't ask it to pay"
# is no longer the only story. Anchored to prose L2134 (invite) and L2185 (third floor, incense, guitar).
# Mechanics and flag keys are kept (GM ruling R1). These are ADAPTED live-copy, not scene dialogue.
ANYA_LIVE_ADAPTED = dict(
    turning=dict(
        text="She asked him over tonight. Third floor, incense in the doorway, a guitar on her shoulder. She still hasn't named anyone else.",
        src="ADAPTED",
        anchors=("L2134", "L2185"),
        replaces="content.ts L2488 arcVoice anya Turning (was: 'Argyle. Don't clap. Don't ask it to pay. She still hasn't named anyone else.')",
    ),
    objective=dict(
        text="Anya's third-floor walk-up. Incense, and a guitar. She has something she wants to show him.",
        src="ADAPTED",
        anchors=("L2134", "L2185"),
        replaces="logic.ts L576-577 (was: 'Anya's walk-up on Argyle. Don't clap, and don't ask the song to pay.')",
    ),
)

# Scene 54 lines when 52 was not attended (skip or turn-away). 54 still plays (v4.3).
VARIANT_54 = dict(
    when="scene 52 was not attended (skip or home-gate turn-away)",
    keep_lines=(2401, 2404),
    replace={2407: ("Don't flatter yourself. The ride was quiet. That's all.", "ADAPTED")},
    note="Prose L2407 assumes 'heartfelt bonding' at Anya's. After a skipped or turned-away 52, Alexa does not say that.",
)

# Setup texts that must still arrive if the scene that contains them is skipped.
# User / GM v1.1: keep the 50 Anya invite, the 53 Amber 3 p.m. text, and the 56 Sarah thanks.
SETUPS = [
    dict(id="anya_invite_s50", source_scene=50, deliver_before=52,
         when="source_not_attended",
         lines=[("anya", 2134)],
         note="Anya's invite to 52 sits in scene 50 (L2134). If 50 is skipped, the text still arrives before 52."),
    dict(id="amber_3pm_s53", source_scene=53, deliver_before=57,
         when="source_not_attended",
         lines=[("amber", 2338)],
         note="Amber's 'BE THERE, 3 p.m.' for 57 sits in scene 53 (L2338). If 53 is skipped, auto-skipped, or turned away with 52, the text still arrives before 57."),
    dict(id="sarah_thanks_s56", source_scene=56, deliver_after=55,
         when="source_not_attended_and_s48_helped",
         lines=[("sarah", 2449)],
         note="Sarah's thanks (L2449) assumes 48 was attended with Help. If 56 is skipped but 48 Help was taken, the text still arrives after 55. If 48 was skipped, do not play the thanks."),
]

# Skip-table variants that are written or deferred.
VARIANTS = [
    dict(id="s057_if_50_skipped", scene=57, when="50 not attended",
         status="DEFERRED (skip-table design text, not prose canon; unnumbered 'extra −' is not implemented)",
         note="Skip table: if 50 is also skipped, Amber's pitch fails without him and she blames his absence, with an unnumbered extra penalty. The unnumbered penalty is correctly not scored. A spoken variant was not authored in this pass."),
    dict(id="s064_if_48_skipped", scene=64, when="48 not attended",
         status="DEFERRED (skip-table design text, not prose canon)",
         note="Skip table: if 48 was skipped, Sarah says he never delivers. A spoken variant was not authored in this pass; 64 still plays as the unfinished-flyers scene if attended."),
    dict(id="s066_opener_if_prior_skipped", scene=66, when="57, 64, or 65 not attended",
         status="WRITTEN",
         adapted=("I was sitting on a bench outside a coffee shop, staring at my phone like it held the answers to all my problems. The truth was, I didn't even know who to text or what to say.", "ADAPTED"),
         note="Prose L2818 names Amber still mad, Sarah's distrust, and Riley's disappointment. If those scenes were skipped, play this shorter opener instead of the specific blame list."),
]

# Optional flavor only (no mechanics) if 66 is skipped. Supersedes the skip-table 'chocolate later by text'.
SKIP_FLAVOR = {
    66: dict(text="Lily didn't find him at the coffee shop. There is no later chocolate offer by text.",
             src="ADAPTED", mechanics=False,
             note="GM ruling Nov 29, 2026: no item, no +5/−5, no DE by text. Offered once only. If live has not yet set lily_chocolate_done, live's next-talk lily_chocolate may still fire — that is the live one-offer path, not a second story offer."),
}

# No second no-show: skipping 52 costs −15 once; auto-skip of 53 does not add another −15 (one visit is one no-show).
NO_SECOND_NOSHOW = dict(
    rule="Skipping a date-flagged visit costs −15 once. An auto-skipped same-visit follow-on (53 after a skipped or turned-away 52) does not add a second no-show.",
    status="GM ruling, accepted in the v1 review (mandatory-only end, Anya 33).",
)

# Act I v4.2b canon-path RAW totals at the Act I/II handoff (build_output.v4.2b.json 'end').
ACT1_END_RAW = dict(riley=47.5, amber=7.0, lily=88.0, anya=48.0, jess=24.0, sarah=30.0, olivia=4.0)

# Live GROK_SCENES in Act II (scenes.ts).
LIVE = {38: "alexa_intro", 42: "mirror_gate", 52: "anya_room"}
