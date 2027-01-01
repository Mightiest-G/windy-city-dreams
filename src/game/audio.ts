/**
 * Real audio: Gabriel's 6 BGM tracks + 103 city SFX (generated Nov 2026, local
 * ~/workspace/windy-city-music + windy-city-sfx), hosted on R2 under
 * /audio/bgm/<slug>.mp3 and /audio/sfx/<slug>.mp3. Replaces the old procedural
 * oscillator tones + synthesized ambient placeholder as the music source
 * (ambient_fiend.mp3 stays only as a low dream layer).
 */
import { assetUrl } from "./asset-url";
import type { Mode, SceneId } from "./types";

export const BGM_TRACKS = {
  "main-theme": "/audio/bgm/windy-city-dreams-main-theme.mp3",
  "the-loop": "/audio/bgm/the-loop.mp3",
  "river-north-nights": "/audio/bgm/river-north-nights.mp3",
  "wrigley-neighborhood": "/audio/bgm/wrigley-neighborhood.mp3",
  "l-train-ride": "/audio/bgm/l-train-ride.mp3",
  "south-side-blues": "/audio/bgm/south-side-blues.mp3",
} as const;
export type BgmId = keyof typeof BGM_TRACKS;

/** All 103 SFX ids; file is /audio/sfx/<id>.mp3 on R2. */
export const SFX_IDS = [
  "ambulance-siren",
  "arcade-machine-beeps",
  "atm-beep",
  "baseball-bat-crack",
  "baseball-crowd-ooh",
  "basketball-bounce",
  "basketball-swish",
  "beach-waves-gentle",
  "bicycle-bell",
  "bicycle-chain",
  "blues-guitar-riff",
  "boat-horn-lake",
  "boss-roar",
  "bowling-ball-roll",
  "bowling-pins-crash",
  "boxing-bell-ring",
  "bus-brakes-hiss",
  "bus-door-open",
  "bus-engine-idle",
  "car-alarm",
  "car-crash-impact",
  "car-door-slam",
  "car-engine-start",
  "car-horn-traffic",
  "carnival-ambience",
  "cash-register",
  "church-bell-toll",
  "city-park-birds",
  "coffee-shop-ambience",
  "construction-crane",
  "crosswalk-signal-beep",
  "crowd-boo-stadium",
  "crowd-murmur-downtown",
  "defeat-stinger",
  "drill-whir",
  "elevator-ding",
  "ferry-horn",
  "fire-truck-siren",
  "fireworks-burst",
  "footsteps-concrete",
  "garage-door",
  "gym-weights-clank",
  "hail-storm",
  "hammer-pounding",
  "harbor-seagulls",
  "helicopter-overhead",
  "hot-dog-vendor-bell",
  "ice-cream-truck-jingle",
  "ice-skates-glide",
  "jackhammer",
  "jazz-club-ambience",
  "jazz-sax-stinger",
  "kayak-paddle-splash",
  "l-train-brakes-screech",
  "l-train-doors-closing",
  "l-train-horn",
  "l-train-rumble",
  "lake-waves-shore",
  "motorcycle-pass",
  "motorcycle-rev",
  "new-year-countdown-cheer",
  "parade-marching-band",
  "phone-ring",
  "pigeon-coo-park",
  "pizza-oven-ding",
  "playground-kids",
  "police-siren-distant",
  "rain-city-street",
  "rain-on-umbrella",
  "referee-whistle",
  "rollerblades-roll",
  "rooftop-wind",
  "saw-cutting-wood",
  "seagulls-lakefront",
  "shield-block",
  "siren-wail-night",
  "skateboard-roll",
  "skateboard-trick-land",
  "slot-machine-win",
  "snowfall-wind-winter",
  "speedboat-engine",
  "stadium-crowd-cheer",
  "street-drums",
  "street-market-chatter",
  "street-musician-guitar",
  "subway-announcement",
  "subway-busker-drums",
  "subway-rumble-underground",
  "swimming-pool-splash",
  "taxi-door-slam",
  "taxi-horn-double",
  "thunder-crack-close",
  "thunder-rumble-city",
  "tire-skid",
  "traffic-ambience",
  "train-door-chime",
  "train-station-ambience",
  "treadmill-hum",
  "truck-horn-deep",
  "umpire-strike-call",
  "welding-sparks",
  "wind-gust-lakefront",
  "windy-alley-whistle"
] as const;
export type SfxId = (typeof SFX_IDS)[number];
export const sfxPath = (id: SfxId) => `/audio/sfx/${id}.mp3`;

/**
 * Task 179: story state the BGM selector may key on, supplied by world.tsx
 * from the live store (current dialogue node / pop-up scene, ending card,
 * dream run). All optional; absent = plain district/scene mapping below.
 * Only the existing 6 R2 tracks are used — no new audio assets.
 */
export type StoryAudioState = {
  /** Numbered story scene being played (1-293), if known. */
  storyScene?: number | null;
  /** Current dialogue node id (act2_s039, act9_s217, act10_s293, ...). */
  node?: string | null;
  /** Ending summary card is showing. */
  ending?: boolean;
  /** Dream hall id while in a dream run (factory/palace/labyrinth/nightmare). */
  dungeon?: string | null;
  /** Dream floor 1-5 while in a dream run. */
  floor?: number | null;
  bossDown?: boolean;
};

/** Numbered story scene from a dialogue node id, or null. */
export function storySceneFromNode(node: string | null | undefined): number | null {
  if (!node) return null;
  const m = node.match(/^act\d+_s(\d+)(?:_\d+|_[a-z]+)?$/);
  if (m) return Number(m[1]);
  if (node === "alexa_intro") return 38;
  if (node === "mirror_gate") return 42;
  const home: Record<string, number> = { amber_home: 83, sarah_home: 93, lily_home: 134, jess_home: 166 };
  return home[node] ?? null;
}

/**
 * Task 179 story BGM, or null to fall through to district/scene mapping:
 * - Act II dream floors: Dream Factory = the-loop, Memory Palace =
 *   river-north-nights, Labyrinth = l-train-ride, Nightmare Realm and any
 *   floor-5 boss floor (boss still up) = south-side-blues (tension).
 * - Act II dream story scenes (39-45 factory, 68-77 palace/Puppetmaster):
 *   the-loop, rising to south-side-blues for the Puppetmaster chamber
 *   (73-76). Waking Act II scenes keep their district track.
 * - Act IX tension scenes (217-255, incl. the Alexa choice 253-255):
 *   south-side-blues.
 * - Act X (256-287): river-north-nights; finale (288-293) and the ending
 *   card: main-theme.
 */
export function trackForStory(story: StoryAudioState | undefined): BgmId | null {
  if (!story) return null;
  if (story.ending) return "main-theme";
  const n = story.storyScene ?? storySceneFromNode(story.node);
  if (n != null) {
    if (n >= 288 && n <= 293) return "main-theme";
    if (n >= 256 && n <= 287) return "river-north-nights";
    if (n >= 217 && n <= 255) return "south-side-blues";
    if (n >= 73 && n <= 76) return "south-side-blues";
    if ((n >= 39 && n <= 45) || (n >= 68 && n <= 77)) return "the-loop";
  }
  if (story.dungeon) {
    if (story.floor != null && story.floor >= 5 && !story.bossDown) return "south-side-blues";
    switch (story.dungeon) {
      case "factory": return "the-loop";
      case "palace": return "river-north-nights";
      case "labyrinth": return "l-train-ride";
      case "nightmare": return "south-side-blues";
    }
  }
  return null;
}

/** District/scene -> BGM. Title gets the main theme; the L gets its own track. */
export function trackForScene(scene: SceneId, ward: string, mode: Mode, story?: StoryAudioState): BgmId {
  if (mode === "title" && !story?.ending) return "main-theme";
  const storyTrack = trackForStory(story);
  if (storyTrack) return storyTrack;
  // Dream places with no story state (crossroads/factory/dungeon): Act II
  // dream-floor default instead of the south-ward fallthrough.
  if (scene === "factory" || scene === "crossroads") return "the-loop";
  if (scene === "dungeon") return "south-side-blues";
  if (scene === "train") return "l-train-ride";
  if (scene === "cafe" || scene === "wells") return "the-loop";
  if (scene === "theater" || scene === "argyle") return "wrigley-neighborhood";
  if (scene === "edgewater" || scene === "track" || scene === "laundry") return "river-north-nights";
  if (scene === "bronzeville" || scene === "basement" || scene === "parents" || scene === "store") return "south-side-blues";
  switch (ward) {
    case "central": return "the-loop";
    case "north": case "farnorth": return "wrigley-neighborhood";
    case "edgewater": case "west": case "northwest": case "nearwest": return "river-north-nights";
    default: return "south-side-blues"; // south, southwest, beverly, dream scenes
  }
}

/** Looping ambience bed per scene (null = none). */
export function ambienceForScene(scene: SceneId, ward: string): SfxId | null {
  switch (scene) {
    case "city": return ward === "central" ? "crowd-murmur-downtown" : ward === "edgewater" ? "lake-waves-shore" : "traffic-ambience";
    case "bronzeville": return "city-park-birds";
    case "train": return "l-train-rumble";
    case "cafe": return "coffee-shop-ambience";
    case "argyle": return "street-market-chatter";
    case "theater": return "jazz-club-ambience";
    case "edgewater": return "beach-waves-gentle";
    case "track": return "gym-weights-clank";
    case "store": return "arcade-machine-beeps";
    case "crossroads": case "factory": case "dungeon": return "rooftop-wind";
    default: return null; // basement, laundry, wells
  }
}

/**
 * Task 90: footstep clip for a scene, or null. The catalog's only footstep clip is
 * footsteps-concrete, so it plays only on outdoor concrete (bronzeville/city/argyle
 * street); indoors (basement/store/theater/laundry/cafe/wells/train) and on
 * track/edgewater/dream surfaces it stays silent instead of sounding like concrete.
 */
export function footstepsForScene(scene: SceneId): SfxId | null {
  return scene === "bronzeville" || scene === "city" || scene === "argyle" ? "footsteps-concrete" : null;
}

/** Distant one-shot city events, rotated while walking the city/bronzeville. */
export const CITY_EVENT_POOL: SfxId[] = [
  "car-horn-traffic", "taxi-horn-double", "truck-horn-deep", "bicycle-bell", "police-siren-distant",
  "ambulance-siren", "fire-truck-siren", "siren-wail-night", "car-alarm", "motorcycle-pass",
  "skateboard-roll", "crosswalk-signal-beep", "pigeon-coo-park", "helicopter-overhead",
  "l-train-horn", "bus-brakes-hiss", "car-engine-start", "car-door-slam", "taxi-door-slam",
  "motorcycle-rev", "ice-cream-truck-jingle", "hot-dog-vendor-bell", "street-musician-guitar",
  "street-drums", "blues-guitar-riff", "jazz-sax-stinger", "church-bell-toll", "thunder-rumble-city",
  "wind-gust-lakefront", "windy-alley-whistle", "seagulls-lakefront", "harbor-seagulls",
  "playground-kids", "construction-crane", "jackhammer", "drill-whir", "hammer-pounding",
  "welding-sparks", "saw-cutting-wood", "garage-door", "boat-horn-lake", "ferry-horn",
  "speedboat-engine", "kayak-paddle-splash", "rollerblades-roll", "bicycle-chain",
  "subway-busker-drums", "parade-marching-band", "carnival-ambience", "rain-city-street",
];
/** Ward-flavoured additions to the event pool. */
export const WARD_EVENT_POOL: Record<string, SfxId[]> = {
  north: ["baseball-bat-crack", "baseball-crowd-ooh", "stadium-crowd-cheer", "crowd-boo-stadium", "umpire-strike-call", "referee-whistle"],
  farnorth: ["street-market-chatter", "subway-announcement", "train-station-ambience"],
  central: ["atm-beep", "elevator-ding", "cash-register", "slot-machine-win", "arcade-machine-beeps"],
  edgewater: ["beach-waves-gentle", "swimming-pool-splash", "ice-skates-glide", "lake-waves-shore"],
  south: ["blues-guitar-riff", "jazz-club-ambience", "basketball-bounce", "basketball-swish", "boxing-bell-ring"],
  west: ["skateboard-trick-land", "street-drums", "pizza-oven-ding"],
  nearwest: ["ambulance-siren", "treadmill-hum", "gym-weights-clank"],
  beverly: ["city-park-birds", "church-bell-toll", "bowling-pins-crash", "bowling-ball-roll"],
};

let unlocked = false;
let musicEl: HTMLAudioElement | null = null;
let musicId: BgmId | "off" = "off";
let ambEl: HTMLAudioElement | null = null;
let ambId: SfxId | null = null;
let dreamEl: HTMLAudioElement | null = null;
let stepEl: HTMLAudioElement | null = null;
// Task 11: each fading element owns its timer; a shared timer let a rapid track switch
// cancel the new track's fade-in (volume stalled) and hard-cut the old track.
const fadeTimers = new WeakMap<HTMLAudioElement, ReturnType<typeof setInterval>>();
// Bug456: a pending fade completion (e.g. pause after fade-out) survives a
// later fadeTo on the same element (volume change mid-crossfade).
const fadeDone = new WeakMap<HTMLAudioElement, () => void>();
let eventTimer = 18;
let hidden = false; // task 89: tab hidden -> music/ambience/dream/steps paused
let contextLost = false; // playtest-26: one-shots held blind like hidden
const pausedByHide = new Set<HTMLAudioElement>();
let sceneNow: SceneId = "bronzeville";
let wardNow = "south";
const MUSIC_VOL = 0.32, AMB_VOL = 0.14;
/** Volume/mute (tasks 12/23): 0..1 scales; mute silences without zeroing the sliders. */
export type AudioVolumes = { master: number; music: number; sfx: number; muted: boolean };
let volumes: AudioVolumes = { master: 1, music: 1, sfx: 1, muted: false };
const clamp01 = (n: number) => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 1));
export function getAudioVolumes(): AudioVolumes { return { ...volumes }; }
const musicTarget = () => (volumes.muted ? 0 : MUSIC_VOL * volumes.master * volumes.music);
const ambTarget = () => (volumes.muted ? 0 : AMB_VOL * volumes.master * volumes.sfx);
export function setAudioVolumes(next: Partial<AudioVolumes>) {
  volumes = {
    master: clamp01(next.master ?? volumes.master),
    music: clamp01(next.music ?? volumes.music),
    sfx: clamp01(next.sfx ?? volumes.sfx),
    muted: next.muted ?? volumes.muted,
  };
  if (musicEl) fadeTo(musicEl, musicTarget());
  if (ambEl) ambEl.volume = ambTarget();
  if (stepEl) stepEl.volume = volumes.muted ? 0 : 0.22 * volumes.master * volumes.sfx;
  if (dreamEl) dreamEl.volume = volumes.muted ? 0 : 0.16 * volumes.master * volumes.music;
}

const hasAudio = () => typeof window !== "undefined" && typeof Audio !== "undefined";
/** Bug452: each failed audio URL recorded once; playback never stops for it. */
export const audioErrors: string[] = [];
export function recordAudioError(url: string) {
  if (url && !audioErrors.includes(url)) audioErrors.push(url);
}
function el(src: string, loop: boolean, vol: number) {
  const url = assetUrl(src);
  const a = new Audio(url); a.loop = loop; a.volume = vol; a.preload = "auto";
  a.addEventListener?.("error", () => recordAudioError(url));
  return a;
}
function playEl(a: HTMLAudioElement) {
  try {
    const r = a.play() as unknown as Promise<void> | undefined;
    r?.catch?.(() => recordAudioError(a.src));
  } catch { recordAudioError(a.src); }
}
function fadeTo(a: HTMLAudioElement, target: number, done?: () => void) {
  const prev = fadeTimers.get(a);
  if (prev) clearInterval(prev);
  if (done) {
    const prior = fadeDone.get(a);
    fadeDone.set(a, prior ? () => { prior(); done(); } : done);
  }
  const timer = setInterval(() => {
    const d = target - a.volume;
    if (Math.abs(d) < 0.02) {
      a.volume = target;
      clearInterval(timer);
      if (fadeTimers.get(a) === timer) fadeTimers.delete(a);
      const cb = fadeDone.get(a);
      fadeDone.delete(a);
      cb?.();
    } else a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * 0.02));
  }, 50);
  fadeTimers.set(a, timer);
}

/** First user gesture: browsers block audio before it. Starts pending music/ambience. */
export function unlockAudio() {
  if (typeof window === "undefined" || unlocked) { if (musicEl?.paused && musicId !== "off") playEl(musicEl); return; }
  unlocked = true;
  if (musicId !== "off") setMusic(musicId, true);
  if (ambId) setAmbience(ambId, true);
}

/** Crossfade to a BGM track (or off). Safe to call every frame with the same id. */
export function setMusic(next: BgmId | "off", force = false) {
  if (next === musicId && !force) return;
  musicId = next;
  if (!hasAudio() || !unlocked) return;
  const old = musicEl;
  if (next === "off") { if (old) fadeTo(old, 0, () => old.pause()); musicEl = null; return; }
  musicEl = el(BGM_TRACKS[next], true, 0);
  // Bug454: requested while hidden starts on show (counts as hide-paused).
  if (hidden) pausedByHide.add(musicEl); else playEl(musicEl);
  fadeTo(musicEl, musicTarget());
  // Fade the old track out on its own timer instead of hard-cutting at 900 ms (task 11).
  if (old) fadeTo(old, 0, () => old.pause());
}

export function setAmbience(next: SfxId | null, force = false) {
  if (next === ambId && !force) return;
  ambId = next;
  if (!hasAudio() || !unlocked) return;
  ambEl?.pause(); ambEl = null;
  if (next) { ambEl = el(sfxPath(next), true, ambTarget()); if (hidden) pausedByHide.add(ambEl); else playEl(ambEl); }
}

/** Bug453: at most ~8 concurrent one-shots; one element reused per SFX id. */
export const MAX_CONCURRENT_SFX = 8;
const sfxEls = new Map<SfxId, HTMLAudioElement>();
const sfxTimers = new Map<SfxId, ReturnType<typeof setTimeout>>();
export const activeSfxCount = () =>
  [...sfxEls.values()].filter((a) => !a.paused).length;

/** One-shot SFX. Clips are 5-10s; `dur` slices short UI/combat hits. */
export function playSfx(id: SfxId, vol = 0.5, dur?: number) {
  if (!hasAudio()) return;
  // Bug455: no one-shots while the tab is hidden.
  // Playtest-26: nor while graphics are lost (city-event tick kept
  // firing SFX blind behind the context banner).
  if (hidden || contextLost || (typeof document !== "undefined" && document.hidden)) return;
  unlocked = true; // called from user-gesture handlers; also unlocks pending music
  if (musicId !== "off" && (!musicEl || musicEl.paused)) setMusic(musicId, true);
  let a = sfxEls.get(id);
  if (!a) {
    if (activeSfxCount() >= MAX_CONCURRENT_SFX) return; // cap: drop, never pile up
    a = el(sfxPath(id), false, 0);
    a.addEventListener?.("ended", () => { a!.pause(); });
    sfxEls.set(id, a);
  } else if (a.paused && activeSfxCount() >= MAX_CONCURRENT_SFX) return;
  a.volume = volumes.muted ? 0 : clamp01(vol) * volumes.master * volumes.sfx;
  try { a.currentTime = 0; } catch { /* not seekable yet */ }
  playEl(a);
  const prevTimer = sfxTimers.get(id);
  if (prevTimer) clearTimeout(prevTimer);
  if (dur) sfxTimers.set(id, setTimeout(() => { a!.pause(); }, dur * 1000));
  else sfxTimers.delete(id);
}

/** Per-frame: footsteps while moving, distant city events, dream layer. */
export function tickAudio(dt: number, opts: { scene: SceneId; ward: string; mode: Mode; speed: number }) {
  sceneNow = opts.scene; wardNow = opts.ward;
  if (!hasAudio() || !unlocked || hidden) return;
  const dream = opts.scene === "crossroads" || opts.scene === "factory" || opts.scene === "dungeon";
  if (dream && !dreamEl) { dreamEl = el("/audio/ambient_fiend.mp3", true, volumes.muted ? 0 : 0.16 * volumes.master * volumes.music); playEl(dreamEl); }
  if (!dream && dreamEl) { dreamEl.pause(); dreamEl = null; }
  // Footsteps: loop the concrete clip while actually walking in play mode.
  const stepClip = footstepsForScene(opts.scene);
  const walking = opts.mode === "play" && opts.speed > 0.4 && !dream && stepClip !== null;
  if (walking && !stepEl && stepClip) { stepEl = el(sfxPath(stepClip), true, volumes.muted ? 0 : 0.22 * volumes.master * volumes.sfx); playEl(stepEl); }
  if (!walking && stepEl) { stepEl.pause(); stepEl = null; }
  if (stepEl) stepEl.playbackRate = Math.min(1.5, 0.8 + opts.speed * 0.12);
  // Distant city life while outdoors.
  if ((opts.scene === "city" || opts.scene === "bronzeville") && opts.mode === "play") {
    eventTimer -= dt;
    if (eventTimer <= 0) {
      eventTimer = 16 + Math.random() * 26;
      const pool = [...CITY_EVENT_POOL, ...(WARD_EVENT_POOL[wardNow] ?? [])];
      playSfx(pool[Math.floor(Math.random() * pool.length)], 0.16);
    }
  }
}
export const _audioState = () => ({ musicId, ambId, sceneNow, wardNow, unlocked, hidden, volumes: getAudioVolumes() });

/**
 * Task 89: pause music + ambience (+ dream layer + footsteps) when the tab hides;
 * resume exactly what was playing on return. Elements created/switched while hidden
 * are not started until visible. Exported for tests; wired to visibilitychange below.
 */
/** Playtest-26: one-shots kept playing into a hidden tab / lost
 * context (only music/ambience/dream/steps paused). Pause them and
 * drop their slice timers; they are never resumed — a stale hit
 * sound on return would land out of sequence. */
export function pauseOneShots() {
  for (const [id, elx] of sfxEls) {
    if (!elx.paused) elx.pause();
    const t = sfxTimers.get(id);
    if (t) { clearTimeout(t); sfxTimers.delete(id); }
  }
}
export function handleContextLostAudio(lost: boolean) {
  contextLost = lost;
  if (lost) pauseOneShots();
}
export function handleVisibilityChange(isHidden: boolean) {
  if (isHidden === hidden) return;
  hidden = isHidden;
  if (hidden) pauseOneShots();
  const els = [musicEl, ambEl, dreamEl, stepEl].filter((a): a is HTMLAudioElement => a !== null);
  if (hidden) {
    for (const a of els) if (!a.paused) { pausedByHide.add(a); a.pause(); }
  } else {
    // Bug454: resume only what hiding paused — never restart an element
    // that was already paused (muted/faded/finished) before the hide.
    for (const a of els) if (pausedByHide.has(a)) playEl(a);
    pausedByHide.clear();
    // Music/ambience requested while hidden (never started) start now.
    if (unlocked && musicId !== "off" && !musicEl) setMusic(musicId, true);
    if (unlocked && ambId && !ambEl) setAmbience(ambId, true);
  }
}

// First gesture anywhere unlocks title music (autoplay policy).
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  const unlock = () => unlockAudio();
  window.addEventListener("pointerdown", unlock);
  window.addEventListener("keydown", unlock);
  window.addEventListener("wcd-context-lost", () => handleContextLostAudio(true));
  window.addEventListener("wcd-context-restored", () => handleContextLostAudio(false));
  if (typeof document !== "undefined" && typeof document.addEventListener === "function")
    document.addEventListener("visibilitychange", () => handleVisibilityChange(document.hidden));
}
