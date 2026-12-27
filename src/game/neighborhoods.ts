import type { CharacterId, Choice, Line, Save, SceneId, Slot } from "./types";
import { DOORS, GRID_SCALE, WARDS } from "./city";
import { DISTRICT_COPY, HOOD_COPY, type HoodKind } from "./hood-design";
import { clampAffinity, freeGain } from "./affinity";

export type DistrictId =
  | "south"
  | "far-north"
  | "northwest"
  | "central"
  | "north"
  | "west"
  | "near-west"
  | "southwest"
  | "far-southeast";

export type Hood = {
  id: string;
  name: string;
  district: DistrictId;
  blurb: string;
  x: number;
  z: number;
  who?: CharacterId;
  /** Parents' block. Walking it returns to the Bronzeville street. */
  home?: boolean;
  event?: boolean;
  job?: boolean;
  quest?: boolean;
  /** unique: its own place. notable: a landmark. block: this side's hours. */
  kind: HoodKind;
};

export type DistrictInfo = {
  id: DistrictId;
  name: string;
  area: string;
  img: string;
  blurb: string;
  hours: string;
  ground: string;
};

export const NINE: DistrictInfo[] = [
  { id: "south", name: "South", area: "Bronzeville", img: "/art/districts/south.jpg", ...DISTRICT_COPY.south },
  { id: "far-north", name: "Far North", area: "Uptown", img: "/art/districts/far-north.jpg", ...DISTRICT_COPY["far-north"] },
  { id: "northwest", name: "Northwest", area: "Avondale", img: "/art/districts/northwest.jpg", ...DISTRICT_COPY.northwest },
  { id: "central", name: "Central", area: "The Loop", img: "/art/districts/central.jpg", ...DISTRICT_COPY.central },
  { id: "north", name: "North", area: "Wrigleyville", img: "/art/districts/north.jpg", ...DISTRICT_COPY.north },
  { id: "west", name: "West", area: "Wicker Park", img: "/art/districts/west.jpg", ...DISTRICT_COPY.west },
  { id: "near-west", name: "Near West", area: "Medical District", img: "/art/districts/near-west.jpg", ...DISTRICT_COPY["near-west"] },
  { id: "southwest", name: "Southwest", area: "Industrial", img: "/art/districts/southwest.jpg", ...DISTRICT_COPY.southwest },
  { id: "far-southeast", name: "Far Southeast", area: "Beverly", img: "/art/districts/far-southeast.jpg", ...DISTRICT_COPY["far-southeast"] },
];

const NAMES: Record<DistrictId, string[]> = {
  south: ["Bronzeville", "Grand Boulevard", "Douglas", "Oakland", "Kenwood", "Hyde Park", "East Hyde Park", "Woodlawn", "Washington Park", "Fuller Park", "Armour Square", "Bridgeport", "Prairie Shores", "Lake Meadows", "Ida B. Wells", "South Commons", "Park Boulevard", "Drexel Boulevard", "Ellis Park", "The Gap"],
  "far-north": ["Uptown", "Argyle", "Edgewater", "Andersonville", "Rogers Park", "West Ridge", "Buena Park", "Sheridan Park", "Magnolia Glen", "Little Vietnam", "Margate Park", "Glenwood", "Loyola", "Jarvis Square", "Howard", "Morse", "Pratt", "Devon", "Arcadia Terrace", "Broadway"],
  northwest: ["Avondale", "Logan Square", "Palmer Square", "Irving Park", "Old Irving", "Independence Park", "Portage Park", "Jefferson Park", "Albany Park", "Mayfair", "Belmont Cragin", "Hermosa", "Kelvyn Park", "Six Corners", "Gladstone Park", "Edgebrook", "Sauganash", "Hollywood Park", "Villa District", "Kosciuszko Park"],
  central: ["The Loop", "Wells", "River North", "South Loop", "Printer's Row", "Fulton Market", "West Loop Gate", "Greek Town", "Lakeshore East", "Grant Park", "Theater District", "Jewelers Row", "LaSalle Street", "Dearborn Park", "Museum Campus", "Central Station", "Prairie District", "Motor Row", "Wolf Point", "New Eastside"],
  north: ["Wrigleyville", "Boystown", "Lakeview", "Lakeview East", "Lincoln Park", "Old Town", "Ranch Triangle", "Park West", "Wrightwood Neighbors", "Southport Corridor", "Roscoe Village", "Hamlin Park", "North Center", "St. Ben's", "Horner Park", "West Lakeview", "Belmont Harbor", "Diversey Harbor", "Oz Park", "Sheffield"],
  west: ["Wicker Park", "Bucktown", "Humboldt Park", "Ukrainian Village", "East Village", "West Town", "Noble Square", "East Garfield Park", "West Garfield Park", "Austin", "Galewood", "Fifth City", "North Lawndale", "K-Town", "Columbus Park", "South Austin", "Laramie", "Bloomingdale", "The Island", "Menard"],
  "near-west": ["Taylor Street", "Illinois Medical District", "Tri-Taylor", "Little Italy", "University Village", "Pilsen", "Heart of Chicago", "Douglas Park", "Roosevelt Square", "Jackson Boulevard", "UIC", "Throop", "Loomis", "Ashland", "Ogden", "Polk", "Damen", "Western", "California", "Homan"],
  southwest: ["Back of the Yards", "Brighton Park", "Gage Park", "Chicago Lawn", "Marquette Park", "West Elsdon", "West Lawn", "Archer Heights", "Garfield Ridge", "Clearing", "Vittum Park", "Ashburn", "Scottsdale", "Ford City", "Midway", "Leclaire", "Sleepy Hollow", "Sherman Park", "Wrightwood", "Heart of Italy"],
  "far-southeast": ["Beverly", "North Beverly", "East Beverly", "Morgan Park", "Longwood Manor", "Roseland", "Pullman", "West Pullman", "Riverdale", "East Side", "Hegewisch", "South Deering", "Pill Hill", "Marynook", "Fernwood", "Brainerd", "Altgeld Gardens", "Golden Gate", "Jeffrey Manor", "Stony Island"],
};

export const DISTRICT_WARD: Record<DistrictId, string> = {
  south: "south",
  "far-north": "farnorth",
  northwest: "northwest",
  central: "central",
  north: "north",
  west: "west",
  "near-west": "nearwest",
  southwest: "southwest",
  "far-southeast": "beverly",
};

const LINE: Record<DistrictId, { axis: "x" | "z"; at: number }> = {
  south: { axis: "z", at: 33 * GRID_SCALE },
  southwest: { axis: "z", at: 55 * GRID_SCALE },
  "far-southeast": { axis: "z", at: 77 * GRID_SCALE },
  north: { axis: "z", at: -33 * GRID_SCALE },
  "far-north": { axis: "z", at: -55 * GRID_SCALE },
  central: { axis: "z", at: 0 * GRID_SCALE },
  west: { axis: "x", at: -33 * GRID_SCALE },
  "near-west": { axis: "x", at: -55 * GRID_SCALE },
  northwest: { axis: "x", at: -77 * GRID_SCALE },
};

function nudge(n: number): number {
  if (Math.abs(Math.abs(n) - 5) < 3) return n + (n >= 0 ? 4 : -4);
  return n;
}

function clearReserved(hoods: Hood[]) {
  const reserved: { x: number; z: number }[] = [
    ...WARDS.map((w) => ({ x: w.x / GRID_SCALE, z: w.z / GRID_SCALE })),
    ...DOORS.flatMap((d) => [
      { x: d.x / GRID_SCALE, z: d.z / GRID_SCALE },
      { x: d.x / GRID_SCALE, z: d.z / GRID_SCALE + 1.5 },
      { x: d.x / GRID_SCALE + 2.2, z: d.z / GRID_SCALE },
    ]),
    { x: 0, z: 100 },
    { x: 8, z: 8 },
    { x: -8, z: 8 },
    { x: 0, z: 12 },
    { x: -8, z: -14 },
    { x: 8, z: -14 },
    { x: 12, z: 44 },
    { x: 44, z: 44 },
  ];
  for (const h of hoods) {
    for (let n = 0; n < 6; n += 1) {
      const hit = reserved.find((r) => Math.hypot(r.x - h.x, r.z - h.z) < 2.4);
      if (!hit) break;
      const line = LINE[h.district];
      if (line.axis === "z") h.x += h.x >= hit.x ? 3 : -3;
      else h.z += h.z >= hit.z ? 3 : -3;
    }
  }
}

function buildHoods(): Hood[] {
  const out: Hood[] = [];
  for (const d of NINE) {
    const line = LINE[d.id];
    NAMES[d.id].forEach((name, i) => {
      const along = nudge(-90 + i * 10);
      const x = line.axis === "x" ? line.at : along;
      const z = line.axis === "z" ? line.at : along;
      const id = `${d.id}-${i}`;
      const copy = HOOD_COPY[id];
      if (!copy) throw new Error(`Missing neighborhood design for ${id}`);
      out.push({
        id,
        name,
        district: d.id,
        blurb: copy.blurb,
        kind: copy.kind,
        x,
        z,
        event: i === 4 || i === 9 || i === 14,
        job: i === 1,
        quest: i === 6,
      });
    });
  }
  const pin = (id: string, x: number, z: number, extra: Partial<Hood>) => {
    const hood = out.find((h) => h.id === id);
    if (!hood) return;
    Object.assign(hood, extra, { x, z });
  };
  pin("south-0", 0, 97, { home: true });
  pin("far-north-0", 14, -68.7, { who: "riley" });
  pin("far-north-1", 14, -46.7, { who: "anya" });
  pin("far-north-2", 63.3, 14, { who: "olivia" });
  pin("northwest-0", -14, -68.7, { who: "lily" });
  pin("central-0", 14, 19.3, { who: "amber" });
  pin("central-1", 33.3, 14, { who: "sarah" });
  pin("west-0", -68.7, -14, { who: "amber" });
  pin("near-west-0", -68.7, 14, { who: "jess" });
  pin("far-southeast-0", 63.3, -14, { who: "olivia" });
  // rc7-diner-mall: Park Boulevard pin sat inside the WCD-2776 mall footprint (120.68..140.68 x 118.8..129.8);
  // move it east of the mall on the same south boulevard row (final 146.52, 129.37).
  pin("south-16", 74, 33 * GRID_SCALE, {});
  clearReserved(out);
  // rc6 grid rework: hoods are laid out in the old 1x grid, then moved with the scaled grid.
  for (const h of out) {
    h.x *= GRID_SCALE;
    h.z *= GRID_SCALE;
  }
  return out;
}

export const HOODS: Hood[] = buildHoods();

const DESIGN_COUNTS = HOODS.reduce(
  (acc, hood) => {
    acc[hood.kind] += 1;
    return acc;
  },
  { unique: 0, notable: 0, block: 0 },
);
if (HOODS.length !== 180 || DESIGN_COUNTS.unique !== 45 || DESIGN_COUNTS.notable !== 35 || DESIGN_COUNTS.block !== 100) {
  throw new Error(`Neighborhood design is ${HOODS.length} hoods, ${JSON.stringify(DESIGN_COUNTS)}`);
}
for (const district of NINE) {
  const unique = HOODS.filter((h) => h.district === district.id && h.kind === "unique").length;
  if (unique !== 5) throw new Error(`${district.id} has ${unique} unique neighborhoods`);
}

export const DISTRICT_COLOR: Record<DistrictId, string> = {
  south: "#7a5346",
  "far-north": "#4a5960",
  northwest: "#4e584c",
  central: "#6a645c",
  north: "#6a4542",
  west: "#4a4e56",
  "near-west": "#5c5954",
  southwest: "#6a5648",
  "far-southeast": "#4a5848",
};

/** Worn side streets. The Loop is already the avenue, so Central is not painted over it. */
export const DISTRICT_STREETS: { id: DistrictId; axis: "x" | "z"; at: number; color: string }[] = [
  { id: "south", axis: "z", at: 33 * GRID_SCALE, color: DISTRICT_COLOR.south },
  { id: "southwest", axis: "z", at: 55 * GRID_SCALE, color: DISTRICT_COLOR.southwest },
  { id: "far-southeast", axis: "z", at: 77 * GRID_SCALE, color: DISTRICT_COLOR["far-southeast"] },
  { id: "north", axis: "z", at: -33 * GRID_SCALE, color: DISTRICT_COLOR.north },
  { id: "far-north", axis: "z", at: -55 * GRID_SCALE, color: DISTRICT_COLOR["far-north"] },
  { id: "west", axis: "x", at: -33 * GRID_SCALE, color: DISTRICT_COLOR.west },
  { id: "near-west", axis: "x", at: -55 * GRID_SCALE, color: DISTRICT_COLOR["near-west"] },
  { id: "northwest", axis: "x", at: -77 * GRID_SCALE, color: DISTRICT_COLOR.northwest },
];

export function uniqueMarks(): { id: string; x: number; z: number; color: string }[] {
  return HOODS.filter((h) => h.kind === "unique").map((h) => ({
    id: h.id,
    x: h.x,
    z: h.z,
    color: DISTRICT_COLOR[h.district],
  }));
}

const BY_ID = new Map(HOODS.map((h) => [h.id, h]));

export function hoodById(id: string): Hood | undefined {
  return BY_ID.get(id);
}

export function hoodsIn(district: DistrictId): Hood[] {
  return HOODS.filter((h) => h.district === district);
}

/**
 * Transport tiers (Gabriel, 2026-12-27): bus cheapest, L train mid-tier,
 * Uber/taxi most. Every paid fare scales with trip distance, and the
 * ordering bus < train < Uber/taxi holds at every distance:
 * bus $3 + $1/20 units, train $6 + $1/10 units,
 * Uber/taxi $30 + $5/5 units.
 */
export type TransportHow = "bus" | "ride" | "taxi";
export function travelDistance(x: number, z: number, hood: Hood): number {
  return Math.hypot(hood.x - x, hood.z - z);
}
export function busFare(x: number, z: number, hood: Hood): number {
  return 3 + Math.floor(travelDistance(x, z, hood) / 20);
}
export function trainFare(x: number, z: number, hood: Hood): number {
  return 6 + Math.floor(travelDistance(x, z, hood) / 10);
}
/** Thirty dollars, then five more for every short stretch of the compressed city. */
export function taxiFare(x: number, z: number, hood: Hood): number {
  return 30 + Math.floor(travelDistance(x, z, hood) / 5) * 5;
}
export function transportFare(how: TransportHow, x: number, z: number, hood: Hood): number {
  return how === "bus" ? busFare(x, z, hood) : how === "ride" ? trainFare(x, z, hood) : taxiFare(x, z, hood);
}

export function busOk(hood: Hood): boolean {
  return Boolean(hood.who || hood.event);
}

export type DistrictJob = {
  district: DistrictId;
  title: string;
  slots: Slot[];
  pay: number;
  energy: number;
  needFlag?: string;
  body: string;
};

export const DISTRICT_JOBS: DistrictJob[] = [
  { district: "south", title: "Paper route", slots: ["early", "morning"], pay: 22, energy: 12, body: "Headlines and stairs. The South Side paid cash and kept the wind." },
  { district: "central", title: "Dish pit", slots: ["afternoon", "evening"], pay: 28, energy: 14, body: "Hot water and someone else's lipstick on a cup. Loop rent money." },
  { district: "near-west", title: "Night desk", slots: ["night", "late"], pay: 36, energy: 16, needFlag: "sarah_met", body: "A chair, a log, no speeches. Sarah would call that a noun." },
  { district: "northwest", title: "Fold shift", slots: ["morning", "afternoon"], pay: 24, energy: 12, body: "Warm cotton, a timer, no advice. The machines do not want a speech." },
  { district: "north", title: "Bar back", slots: ["evening", "night"], pay: 32, energy: 14, body: "Ice, glass, and a crowd that thinks the neighborhood is a logo." },
  { district: "west", title: "Loft stock", slots: ["afternoon", "evening"], pay: 30, energy: 14, body: "Boxes, not a fitting. Don't wrinkle anything and don't linger." },
  { district: "far-north", title: "Record bins", slots: ["afternoon", "evening"], pay: 26, energy: 12, body: "Alphabetical, not inspirational. The owner does not want the vibe narrated." },
  { district: "southwest", title: "Warehouse count", slots: ["early", "morning"], pay: 34, energy: 16, body: "A clipboard and a dock that starts before the block does." },
  { district: "far-southeast", title: "Gate list", slots: ["evening", "night"], pay: 40, energy: 14, needFlag: "olivia_met", body: "Names, not conversation. You check them off and you do not get comfortable." },
];

export type DistrictQuest = {
  id: string;
  district: DistrictId;
  title: string;
  offer: string;
  done: string;
  yes: string;
};

export const DISTRICT_QUESTS: DistrictQuest[] = [
  { id: "q_south", district: "south", title: "Porch light", offer: "The porch light on Drexel has been out three nights. Check it. Don't make it a metaphor.", done: "It's on. The block looks like itself again. That's the whole errand.", yes: "I'll check it." },
  { id: "q_farnorth", district: "far-north", title: "Marquee bulb", offer: "One bulb on a Broadway marquee. Replace it. Don't film yourself doing it.", done: "The letter works. You left the camera out of it. Good.", yes: "The bulb, not the shot." },
  { id: "q_nw", district: "northwest", title: "Lost card", offer: "Someone's Ventra card is in the ice by the Belmont machines. Return it. No speech.", done: "You gave it back. They said thanks like it cost them. That's enough.", yes: "I'll look." },
  { id: "q_central", district: "central", title: "Late invoice", offer: "An invoice walked away from a Fulton loading dock. It is not romantic. Bring it back unopened.", done: "Unopened. You would be surprised how many people peek.", yes: "Unopened." },
  { id: "q_north", district: "north", title: "Lost scarf", offer: "A scarf on the Southport bleeder gate. It's not a meet-cute. Just bring it to the bar.", done: "The bar has it. You didn't turn it into a story. Rare.", yes: "I'll walk it over." },
  { id: "q_west", district: "west", title: "Mural tape", offer: "The Humboldt mural is peeling at the corner. Tape it down before the wind finishes the job. Don't sign it.", done: "It's holding. Your name isn't on it. That's the correct signature.", yes: "Tape, not a signature." },
  { id: "q_nearwest", district: "near-west", title: "Extra cone", offer: "A cone walked off the Taylor curb. Put it back. Don't time anyone while you're there.", done: "The cone is where the curb asked it to be. You didn't make it a race.", yes: "I'll set it back." },
  { id: "q_sw", district: "southwest", title: "Dock count", offer: "The Archer dock is short one pallet in the book. Count it. The number is the point.", done: "The book matches the dock. Nobody needed a speech about labor.", yes: "I'll count." },
  { id: "q_se", district: "far-southeast", title: "Sealed flyer", offer: "A flyer under a Beverly wiper. Don't read it out loud on the sidewalk. Drop it at the church board.", done: "It's on the board. The sidewalk did not get a performance.", yes: "I'll drop it off." },
];

const JOB_BY_DISTRICT = new Map(DISTRICT_JOBS.map((j) => [j.district, j]));
const QUEST_BY_DISTRICT = new Map(DISTRICT_QUESTS.map((q) => [q.district, q]));

/**
 * Job/gig economy scaling (SIGMA reachable, rc51): district shift pay
 * scales with lifetime shifts worked. Every 30 shifts raises the work
 * level by 1; pay is base x level, capped at level 7 (180 shifts).
 * Mechanics only — no affinity, no new prose; the clerk's fixed $48
 * shift and district quest pay are unchanged. A dedicated grind
 * (~6 shifts/day, energy/slot windows as authored) clears the SIGMA
 * $300k bar inside the 365-day year; casual work does not (simulated
 * in scripts/sigma-gap25.test.mjs). Shift count is read from the
 * existing job_<district>_<day> flags, so old saves count retroactively
 * and no save-schema change is needed.
 */
export const WORK_SHIFTS_PER_LEVEL = 30;
export const WORK_MAX_LEVEL = 7;

export function workShifts(save: Pick<Save, "flags">): number {
  let n = 0;
  for (const flag of Object.keys(save.flags)) {
    if (!save.flags[flag]) continue;
    for (const job of DISTRICT_JOBS) {
      if (flag.startsWith(`job_${job.district}_`) && /^\d+$/.test(flag.slice(job.district.length + 5))) { n += 1; break; }
    }
  }
  return n;
}

/** Work level 1..7; also the district-shift pay multiplier. */
export function workLevel(save: Pick<Save, "flags">): number {
  return Math.min(WORK_MAX_LEVEL, 1 + Math.floor(workShifts(save) / WORK_SHIFTS_PER_LEVEL));
}

export function jobPay(job: DistrictJob, save?: Pick<Save, "flags">): number {
  return job.pay * (save ? workLevel(save) : 1);
}

export function jobEffects(job: DistrictJob, day: number, save?: Pick<Save, "flags">): Choice["effects"] {
  return [
    { op: "money", n: jobPay(job, save) },
    { op: "energy", n: -job.energy },
    { op: "xp", n: 6 },
    { op: "flag", id: `job_${job.district}_${day}` },
    { op: "journal", id: `job_${job.district}_${day}`, title: job.title, body: job.body },
  ];
}

export function questOfferEffects(quest: DistrictQuest): Choice["effects"] {
  return [
    { op: "flag", id: quest.id },
    { op: "journal", id: `${quest.id}_note`, title: quest.title, body: quest.offer },
  ];
}

export function questTurnEffects(quest: DistrictQuest): Choice["effects"] {
  return [
    { op: "flag", id: `${quest.id}_done` },
    { op: "flag", id: quest.id, on: false },
    { op: "money", n: 20 },
    { op: "xp", n: 8 },
    { op: "journal", id: `${quest.id}_done_note`, title: quest.title, body: quest.done },
  ];
}

export function hoodLine(id: string, save: Save): Line {
  const hood = hoodById(id);
  if (!hood) return { speaker: "Alex", text: "Just a block." };
  const job = hood.job ? JOB_BY_DISTRICT.get(hood.district) : undefined;
  const quest = hood.quest ? QUEST_BY_DISTRICT.get(hood.district) : undefined;
  const choices: Choice[] = [];
  let text = hood.blurb;
  // Task 7: once Riley's date is set (riley_date), Uptown stops saying the door is shut.
  if (id === "far-north-0" && (save.flags.riley_date || save.flags.riley_date_done)) {
    text = "Uptown theater. Riley wants you in the shot. The door is open.";
  }
  if (hood.event) text = `${text} Something is already happening. The bus stops here.`;
  if (job && job.slots.includes(save.slot) && !save.flags[`job_${job.district}_${save.day}`] && (!job.needFlag || save.flags[job.needFlag])) {
    text = `${job.title}. ${job.body}`;
    choices.push({ label: `Take the ${job.title.toLowerCase()} · $${jobPay(job, save)}`, effects: jobEffects(job, save.day, save) });
  }
  if (quest && save.flags[quest.id] && !save.flags[`${quest.id}_done`]) {
    text = quest.done;
    choices.push({ label: "Done", effects: questTurnEffects(quest) });
  } else if (quest && !save.flags[quest.id] && !save.flags[`${quest.id}_done`]) {
    text = quest.offer;
    choices.push({ label: quest.yes, effects: questOfferEffects(quest) });
  }
  choices.push({ label: "Keep walking" });
  return { speaker: "The block", text, choices };
}

export function openJobs(save: Save): DistrictJob[] {
  return DISTRICT_JOBS.filter((job) => {
    if (!job.slots.includes(save.slot)) return false;
    if (save.flags[`job_${job.district}_${save.day}`]) return false;
    if (job.needFlag && !save.flags[job.needFlag]) return false;
    return true;
  });
}

export function openDistrictQuests(save: Save): DistrictQuest[] {
  return DISTRICT_QUESTS.filter((quest) => !save.flags[quest.id] && !save.flags[`${quest.id}_done`]);
}

/**
 * Uber/taxi event arrival (Gabriel, 2026-12-27): arriving by Uber/taxi at
 * her block/event only moves the women who value luxury/status — Olivia,
 * Amber, Sarah — and only the woman whose event it is. No global receipt
 * bump, no bump for plain/event hoods or the other women. Once per woman
 * per day, through the repeatable-free-source cap (affinity.ts freeGain).
 */
export const LUXURY_ARRIVAL_WOMEN: readonly CharacterId[] = ["olivia", "amber", "sarah"];
export const UBER_ARRIVAL_AFFINITY = 1; // through freeGain, whose per-day cap is also 1
export function taxiBump(
  save: Save,
  hood?: Hood,
): { affinity: Save["affinity"]; flags: Save["flags"]; freeAffinity: Save["freeAffinity"]; note: string | null } {
  const flags = { ...save.flags };
  const affinity = { ...save.affinity };
  let free = save.freeAffinity;
  let note: string | null = null;
  const who = hood?.who;
  if (who && LUXURY_ARRIVAL_WOMEN.includes(who) && !flags[`taxi_${who}_${save.day}`]) {
    flags[`taxi_${who}_${save.day}`] = true;
    const g = freeGain({ day: save.day, freeAffinity: free }, who, UBER_ARRIVAL_AFFINITY);
    free = g.freeAffinity;
    affinity[who] = clampAffinity(affinity[who] + g.n);
    note =
      who === "amber"
        ? "Amber clocks the Uber before she clocks you. The fare did some of the talking."
        : who === "olivia"
          ? "Olivia notices you did not arrive cheap. She files it. She does not thank you."
          : "Sarah clocks the Uber at the curb. Arriving like it matters counts with her.";
  }
  return { affinity, flags, freeAffinity: free, note };
}

export function isDreamScene(scene: SceneId): boolean {
  return scene === "crossroads" || scene === "factory" || scene === "dungeon";
}
