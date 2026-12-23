// TEST-ONLY quick-start loader for PF (not part of the game diffs; shipped as wcd_qs_loader.diff).
// ?qs=floor1|floor2|floor4|floor5|chocolate|alley|soulgate|combatexit|stairs1foe|longfloor writes the matching /workspace/pf_rc5_<name>.js save into localStorage
// (floor2 = the floor1 save moved to the entry of Dream Factory floor 2), strips the param and reloads. Optional
// ?de=N sets the carried dream energy (dreamPool) for the chocolate check.
// After the reload the game opens on its TITLE screen (that is the game, not a failure): this loader then presses
// Continue once for you (one-shot, via sessionStorage). Add ?stay=1 to stop on the title screen instead.
// Runs only on 127.0.0.1 / localhost. Imported FIRST in routes/index.tsx so it runs before the game store hydrates.
type Op = ["remove", string] | ["set", string, string];
export const QS_SAVES: Record<string, Op[]> = {
 "floor1": [
  [
   "remove",
   "wcd-refuse-ledger-v1"
  ],
  [
   "set",
   "wcd-save-v1",
   "{\"state\":{\"save\":{\"version\":2,\"started\":true,\"day\":1,\"slot\":\"early\",\"money\":42,\"energy\":100,\"xp\":0,\"spent\":{},\"bonus\":{},\"affinity\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"ranks\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"promises\":{},\"flags\":{\"clock6\":true,\"dreamed_today\":true},\"stones\":1,\"dreamCoins\":0,\"dreamStones\":1,\"dreamPool\":null,\"gear\":{\"weapon\":null,\"head\":null,\"chest\":null,\"arms\":null,\"legs\":null,\"feet\":null},\"bag\":[{\"id\":\"food\",\"qty\":2}],\"dreamRun\":{\"dungeon\":\"factory\",\"floor\":1,\"seed\":38,\"x\":4,\"z\":4,\"facing\":0,\"boon\":\"strike\",\"exitCharges\":0,\"bossDown\":false,\"cleared\":[],\"looted\":[],\"sprung\":[],\"positions\":{},\"kills\":0,\"hp\":200,\"de\":21,\"dh\":4,\"moves\":3,\"turn\":\"player\",\"acted\":false,\"fear\":0,\"blur\":0,\"guard\":false,\"soulUsed\":false,\"scripts\":{},\"charges\":{},\"guards\":{},\"wounds\":{},\"log\":[\"Grid. Turning is free. A step spends movement. An action ends the turn.\"],\"status\":{},\"foeFx\":{},\"stolen\":{},\"hpBasis\":200},\"soulGate\":false,\"ward\":\"south\",\"drive\":null,\"mark\":null,\"journal\":[{\"id\":\"open\",\"title\":\"Basement, before the block wakes\",\"body\":\"Early. Mom hasn't called down yet. The computer is awake. So is whatever is in the drawer.\"}],\"phoneChoices\":{},\"scene\":\"dungeon\",\"combat\":null,\"avoidCount\":0,\"tally\":{\"earned\":0,\"dreamDays\":0,\"leaves\":0,\"noShows\":0,\"skippableAttended\":[],\"firstMet\":[],\"today\":{\"day\":0,\"dreamPhases\":0,\"skipped\":false}}}},\"version\":2}"
  ]
 ],
 "floor4": [
  [
   "remove",
   "wcd-refuse-ledger-v1"
  ],
  [
   "set",
   "wcd-save-v1",
   "{\"state\":{\"save\":{\"version\":2,\"started\":true,\"day\":1,\"slot\":\"early\",\"money\":42,\"energy\":100,\"xp\":0,\"spent\":{},\"bonus\":{},\"affinity\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"ranks\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"promises\":{},\"flags\":{\"clock6\":true,\"dreamed_today\":true},\"stones\":1,\"dreamCoins\":0,\"dreamStones\":1,\"dreamPool\":null,\"gear\":{\"weapon\":null,\"head\":null,\"chest\":null,\"arms\":null,\"legs\":null,\"feet\":null},\"bag\":[{\"id\":\"food\",\"qty\":2}],\"dreamRun\":{\"dungeon\":\"factory\",\"floor\":4,\"seed\":38,\"x\":5,\"z\":5,\"facing\":0,\"boon\":\"strike\",\"exitCharges\":0,\"bossDown\":false,\"cleared\":[],\"looted\":[],\"sprung\":[],\"positions\":{},\"kills\":0,\"hp\":200,\"de\":21,\"dh\":4,\"moves\":3,\"turn\":\"player\",\"acted\":false,\"fear\":0,\"blur\":0,\"guard\":false,\"soulUsed\":false,\"scripts\":{},\"charges\":{},\"guards\":{},\"wounds\":{},\"log\":[\"Grid. Turning is free. A step spends movement. An action ends the turn.\"],\"status\":{},\"foeFx\":{},\"stolen\":{},\"hpBasis\":200},\"soulGate\":false,\"ward\":\"south\",\"drive\":null,\"mark\":null,\"journal\":[{\"id\":\"open\",\"title\":\"Basement, before the block wakes\",\"body\":\"Early. Mom hasn't called down yet. The computer is awake. So is whatever is in the drawer.\"}],\"phoneChoices\":{},\"scene\":\"dungeon\",\"combat\":null,\"avoidCount\":0,\"tally\":{\"earned\":0,\"dreamDays\":0,\"leaves\":0,\"noShows\":0,\"skippableAttended\":[],\"firstMet\":[],\"today\":{\"day\":0,\"dreamPhases\":0,\"skipped\":false}}}},\"version\":2}"
  ]
 ],
 "floor5": [
  [
   "remove",
   "wcd-refuse-ledger-v1"
  ],
  [
   "set",
   "wcd-save-v1",
   "{\"state\":{\"save\":{\"version\":2,\"started\":true,\"day\":1,\"slot\":\"early\",\"money\":42,\"energy\":100,\"xp\":0,\"spent\":{},\"bonus\":{},\"affinity\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"ranks\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"promises\":{},\"flags\":{\"clock6\":true,\"dreamed_today\":true},\"stones\":1,\"dreamCoins\":0,\"dreamStones\":1,\"dreamPool\":null,\"gear\":{\"weapon\":null,\"head\":null,\"chest\":null,\"arms\":null,\"legs\":null,\"feet\":null},\"bag\":[{\"id\":\"food\",\"qty\":2}],\"dreamRun\":{\"dungeon\":\"factory\",\"floor\":5,\"seed\":38,\"x\":5,\"z\":4,\"facing\":0,\"boon\":\"strike\",\"exitCharges\":0,\"bossDown\":false,\"cleared\":[],\"looted\":[],\"sprung\":[],\"positions\":{},\"kills\":0,\"hp\":200,\"de\":21,\"dh\":4,\"moves\":3,\"turn\":\"player\",\"acted\":false,\"fear\":0,\"blur\":0,\"guard\":false,\"soulUsed\":false,\"scripts\":{},\"charges\":{},\"guards\":{},\"wounds\":{},\"log\":[\"Grid. Turning is free. A step spends movement. An action ends the turn.\"],\"status\":{},\"foeFx\":{},\"stolen\":{},\"hpBasis\":200},\"soulGate\":false,\"ward\":\"south\",\"drive\":null,\"mark\":null,\"journal\":[{\"id\":\"open\",\"title\":\"Basement, before the block wakes\",\"body\":\"Early. Mom hasn't called down yet. The computer is awake. So is whatever is in the drawer.\"}],\"phoneChoices\":{},\"scene\":\"dungeon\",\"combat\":null,\"avoidCount\":0,\"tally\":{\"earned\":0,\"dreamDays\":0,\"leaves\":0,\"noShows\":0,\"skippableAttended\":[],\"firstMet\":[],\"today\":{\"day\":0,\"dreamPhases\":0,\"skipped\":false}}}},\"version\":2}"
  ]
 ],
 "chocolate": [
  [
   "remove",
   "wcd-refuse-ledger-v1"
  ],
  [
   "set",
   "wcd-save-v1",
   "{\"state\":{\"save\":{\"version\":2,\"started\":true,\"day\":1,\"slot\":\"morning\",\"money\":42,\"energy\":88,\"xp\":14,\"spent\":{},\"bonus\":{\"willpower\":1},\"affinity\":{\"riley\":0,\"amber\":0,\"lily\":15.32,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"ranks\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"promises\":{},\"flags\":{\"clock6\":true,\"lily_date_done\":true,\"lily_folded\":true},\"stones\":0,\"dreamCoins\":0,\"dreamStones\":0,\"dreamPool\":null,\"gear\":{\"weapon\":null,\"head\":null,\"chest\":null,\"arms\":null,\"legs\":null,\"feet\":null},\"bag\":[],\"dreamRun\":null,\"soulGate\":false,\"ward\":\"south\",\"drive\":null,\"mark\":null,\"journal\":[{\"id\":\"lily_fold\",\"title\":\"Third shirt\",\"body\":\"She said sorry to the detergent, the cart, and the third shirt. I folded anyway.\"},{\"id\":\"open\",\"title\":\"Basement, before the block wakes\",\"body\":\"Early. Mom hasn't called down yet. The computer is awake. So is whatever is in the drawer.\"}],\"phoneChoices\":{},\"scene\":\"laundry\",\"combat\":null,\"avoidCount\":0,\"tally\":{\"earned\":0,\"dreamDays\":0,\"leaves\":0,\"noShows\":0,\"skippableAttended\":[],\"firstMet\":[\"lily\"],\"today\":{\"day\":0,\"dreamPhases\":0,\"skipped\":false}}}},\"version\":2}"
  ]
 ],
 "alley": [
  [
   "remove",
   "wcd-refuse-ledger-v1"
  ],
  [
   "set",
   "wcd-save-v1",
   "{\"state\":{\"save\":{\"version\":2,\"started\":true,\"day\":1,\"slot\":\"early\",\"money\":42,\"energy\":100,\"xp\":0,\"spent\":{},\"bonus\":{},\"affinity\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"ranks\":{\"riley\":0,\"amber\":0,\"lily\":0,\"anya\":0,\"jess\":0,\"sarah\":0,\"olivia\":0},\"promises\":{},\"flags\":{\"clock6\":true},\"stones\":0,\"dreamCoins\":0,\"dreamStones\":0,\"dreamPool\":null,\"gear\":{\"weapon\":null,\"head\":null,\"chest\":null,\"arms\":null,\"legs\":null,\"feet\":null},\"bag\":[],\"dreamRun\":null,\"soulGate\":false,\"ward\":\"south\",\"drive\":null,\"mark\":null,\"journal\":[{\"id\":\"open\",\"title\":\"Basement, before the block wakes\",\"body\":\"Early. Mom hasn't called down yet. The computer is awake. So is whatever is in the drawer.\"}],\"phoneChoices\":{},\"scene\":\"basement\",\"combat\":null,\"avoidCount\":0,\"tally\":{\"earned\":0,\"dreamDays\":0,\"leaves\":0,\"noShows\":0,\"skippableAttended\":[],\"firstMet\":[],\"today\":{\"day\":0,\"dreamPhases\":0,\"skipped\":false}}}},\"version\":2}"
  ]
 ]
};

/**
 * Floor setups derived from the floor1 save (Dream Factory, seed 38; HP 200, DE 21, 1 Dreamstone, 1 waking stone, 2 food):
 * the dreamRun is reset to a clean floor and then patched. `explored` sets are what Alex would have seen walking there
 * (precomputed with the minimap's own line-of-sight, so this file imports nothing from the game).
 */
const RESET = {
  bossDown: false, cleared: [], looted: [], sprung: [], positions: {}, kills: 0, wounds: {}, scripts: {}, charges: {},
  guards: {}, foeFx: {}, stolen: {}, moves: 3, turn: "player", acted: false, turnNo: 1, movedThisTurn: false, soulUsed: false,
  fear: 0, blur: 0, guard: false,
};
function deriveRun(ops: Op[], patch: Record<string, unknown>): Op[] {
  return ops.map((op): Op => {
    if (op[0] !== "set" || op[1] !== "wcd-save-v1") return op;
    const j = JSON.parse(op[2]);
    const r = j.state.save.dreamRun;
    Object.assign(r, structuredClone(RESET), structuredClone(patch));
    r.turnFrom = { x: r.x, z: r.z };
    if (!("explored" in patch)) delete r.explored;
    delete r.pressLog;
    delete r.threat;
    return ["set", op[1], JSON.stringify(j)];
  });
}
const F2 = { floor: 2, x: 5, z: 6, facing: 0 };
const F2_DOWN = ["e-2-1", "e-2-2", "e-2-3"]; // F2's foes are e-2-0 (11,7), e-2-1 (18,7), e-2-2 (22,7), e-2-3 (29,6); stairs (12,12)
const SOULGATE_SEEN = {"d":"factory","f":2,"s":38,"t":[139,140,141,142,143,144,145,146,147,148,172,173,174,175,176,177,178,179,180,181,182,183,206,207,208,209,210,211,212,213,214,215,216,217,240,241,242,243,244,245,246,247,248,249,250,251,275,276,277,278,279,280,281,282,283,284,285,311,314,315,316,317,318]};
const STAIRS1FOE_SEEN = {"d":"factory","f":2,"s":38,"t":[139,140,141,142,143,172,173,174,175,176,177,206,207,208,209,210,211,212,240,241,242,243,244,245,275,276,277,278,279,309,310,311,312,313,314,315,316,317,318,342,343,344,345,346,347,348,349,350,351,352,353,376,377,378,379,380,381,382,383,384,385,386,387,411,412,413,414,415,416,417,418,419,420,421,446,447,448,449,450,451,452,453,454,485,486,487]};
// floor2: the floor1 save at the entry of Dream Factory floor 2 (seed 38: entry 5,6), nothing cleared yet.
QS_SAVES.floor2 = deriveRun(QS_SAVES.floor1, F2);
// soulgate: F2 with 3 of 4 foes down (kills 3/3), HP 70/200 (<= 40%), dream heat 9/12 (>= 65%), Alex at (10,7) facing the
// last foe, the Bolt Gremlin e-2-0 at (11,7), one tile ahead. That is every Soul Gate condition; the Soul Gate also needs a hit roll.
QS_SAVES.soulgate = deriveRun(QS_SAVES.floor1, { ...F2, x: 10, z: 7, facing: 3, cleared: F2_DOWN, kills: 3, hp: 70, dh: 9, explored: SOULGATE_SEEN });
// combatexit: the way a fight ends a floor is Alex going down (HP 0 -> "You fall through", back to the crossroads with half the
// consumables). Alex has 1 HP, a foe (e-2-0) in front at (11,7), the other three alive: any action that does not kill it
// (Strike miss, End, Guard) lets it swing; one hit ends the run. (The Dreamstone exit is refused while it is in reach.)
QS_SAVES.combatexit = deriveRun(QS_SAVES.floor1, { ...F2, x: 10, z: 7, facing: 3, hp: 1, explored: SOULGATE_SEEN });
// stairs1foe: F2, stairs (12,12) already explored and drawn (locked), exactly 1 foe left: e-2-0, moved to (11,11) beside
// them. Alex is at (8,11) facing it, 3 tiles away, full HP. Kill it (Strike / Focus) and the stairs flip to open.
QS_SAVES.stairs1foe = deriveRun(QS_SAVES.floor1, { ...F2, x: 8, z: 11, facing: 3, cleared: F2_DOWN, kills: 3, positions: { "e-2-0": { x: 11, z: 11 } }, explored: STAIRS1FOE_SEEN });
// longfloor: factory F1 seed 1381, the widest generated floor (31x11 tiles), at its entry (4,6): the left end.
QS_SAVES.longfloor = deriveRun(QS_SAVES.floor1, { floor: 1, seed: 1381, x: 4, z: 6, facing: 0 });

export const QS_HOSTS = ["127.0.0.1", "localhost"];
export const QS_CONTINUE_KEY = "wcd-qs-continue";

export function applyQs(
  loc: { hostname: string; search: string; pathname: string; hash: string },
  storage: { setItem(k: string, v: string): void; removeItem(k: string): void; getItem(k: string): string | null },
  strip: (url: string) => void,
  reload: () => void,
  session?: { setItem(k: string, v: string): void },
): boolean {
  if (!QS_HOSTS.includes(loc.hostname)) return false;
  const params = new URLSearchParams(loc.search);
  const qs = params.get("qs");
  if (!qs || !Object.prototype.hasOwnProperty.call(QS_SAVES, qs)) return false;
  const de = params.get("de");
  for (const op of QS_SAVES[qs]) {
    if (op[0] === "remove") storage.removeItem(op[1]);
    else {
      let value = op[2];
      if (op[1] === "wcd-save-v1" && de != null && /^\d+$/.test(de)) {
        const j = JSON.parse(value);
        j.state.save.dreamPool = Number(de);
        value = JSON.stringify(j);
      }
      storage.setItem(op[1], value);
    }
  }
  if (params.get("stay") == null) session?.setItem(QS_CONTINUE_KEY, "1");
  params.delete("qs");
  params.delete("de");
  params.delete("stay");
  const rest = params.toString();
  strip(loc.pathname + (rest ? "?" + rest : "") + loc.hash);
  reload();
  return true;
}

// Exported (and referenced by routes/index.tsx) because package.json has "sideEffects": false: a bare import would be
// tree-shaken and the loader would never run.
export const QS_RAN: boolean =
  typeof window !== "undefined"
    ? applyQs(window.location, window.localStorage, (u) => window.history.replaceState(null, "", u), () => window.location.reload(), window.sessionStorage)
    : false;

/**
 * After the qs reload: press the title screen's Continue once (localhost only, one-shot). Waits a beat after the button
 * appears so the save has hydrated (Continue reads it). Stops after 20 s. Pass fakes for tests.
 */
export function autoContinue(
  env: {
    hostname: string;
    session: { getItem(k: string): string | null; removeItem(k: string): void };
    find: () => { click(): void } | null;
    set: (fn: () => void, ms: number) => unknown;
    clear: (id: unknown) => void;
  },
  limitMs = 20000,
  settleMs = 700,
  stepMs = 100,
): boolean {
  if (!QS_HOSTS.includes(env.hostname) || env.session.getItem(QS_CONTINUE_KEY) !== "1") return false;
  let waited = 0;
  let seenAt: number | null = null;
  const id = env.set(function tick() {
    waited += stepMs;
    if (waited > limitMs) {
      env.clear(id);
      env.session.removeItem(QS_CONTINUE_KEY);
      return;
    }
    const btn = env.find();
    if (!btn) return;
    seenAt ??= waited;
    if (waited - seenAt < settleMs) return;
    env.clear(id);
    env.session.removeItem(QS_CONTINUE_KEY);
    btn.click();
  }, stepMs);
  return true;
}
if (typeof window !== "undefined" && !QS_RAN) {
  autoContinue({
    hostname: window.location.hostname,
    session: window.sessionStorage,
    find: () => [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "Continue") ?? null,
    set: (fn, ms) => window.setInterval(fn, ms),
    clear: (id) => window.clearInterval(id as number),
  });
}
