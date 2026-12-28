// TEST-ONLY staging data for Assets Dev's Bronzeville environment batch (kit-v2 streets, facades, the two candidate stations).
// Used only by the localhost-only viewer route /bronzeville (src/routes/bronzeville.tsx -> bronzeville-stage-view.tsx).
// Nothing in the game imports this: no SceneId, no city placement, no save reads or writes. Where these pieces go in the
// city and which station Alex uses are open decisions for the user and Game Master.
//
// Each set loads ONE pooled library GLB (Assets Dev's preferred runtime path: load once, clone roots by userData.asset_id;
// the library roots all overlap at the origin, so the stage lays the chosen roots out side by side).
export type SetId = "kit" | "facades" | "stations" | "street";
export const SET_IDS: readonly SetId[] = ["kit", "facades", "stations", "street"];

/**
 * Playtest-4 staging guard: the four library GLBs are NOT on R2 yet (HEAD 404,
 * checked 2026-12-28) and public/models is publish-trimmed, so the viewer used
 * to fire a guaranteed-404 fetch on localhost. Until Assets Dev uploads them,
 * this stays false and the viewer shows a staging note without any request.
 * Flip to true in the same change that uploads the GLBs. Production never
 * reaches the viewer at all (server 404 + client gate below).
 */
export const BRONZEVILLE_GLBS_STAGED = false;

export const SET_URL: Record<SetId, string> = {
  kit: "/models/bronzeville/street_library.glb",
  facades: "/models/bronzeville/facade_library.glb",
  stations: "/models/bronzeville/station_library.glb",
  street: "/models/bronzeville/sample_street.glb",
};

/** Bytes on disk (checked by scripts/wcd-bronzeville-stage.test.mjs against public/). */
export const SET_BYTES: Record<SetId, number> = {
  kit: 2320832,
  facades: 4035260,
  stations: 5709384,
  street: 6706324,
};

/** Library roots per set, in display order (the `street` set is Assets Dev's pre-assembled sample and is shown whole). */
export const KIT_IDS = [
  "WCD-0001",
  "WCD-0003",
  "WCD-0005",
  "WCD-0007",
  "WCD-0008",
  "WCD-0010",
  "WCD-0011",
  "WCD-0016",
  "WCD-0017",
  "WCD-0017_LOD1",
  "WCD-0018",
  "WCD-0023",
  "WCD-1167",
  "WCD-1169",
  "WCD-1170",
  "WCD-1171",
] as const;
export const FACADE_IDS = [
  "WCD-0142",
  "WCD-0226",
  "WCD-0241",
  "WCD-0256",
  "WCD-0286",
  "WCD-0316",
  "WCD-0370",
  "WCD-0385",
  "WCD-0400",
  "WCD-0430",
  "WCD-0460",
  "WCD-0514",
  "WCD-0721",
  "WCD-0722",
  "WCD-0821",
  "WCD-0902",
] as const;
/** Each station's roots share one authored transform (REPORT: activate all of a station's roots together). */
export const STATION_GROUPS: Record<"green" | "red", readonly string[]> = {
  green: [
    "green_35th_bronzeville_iit_exterior",
    "green_35th_bronzeville_iit_platform",
    "green_35th_bronzeville_iit_entrance",
    "green_track_adapter",
  ],
  red: ["red_sox_35th_exterior", "red_sox_35th_platform", "red_sox_35th_entrance"],
};

export const ROOTS: Record<Exclude<SetId, "street">, readonly string[]> = {
  kit: KIT_IDS,
  facades: FACADE_IDS,
  stations: [...STATION_GROUPS.green, ...STATION_GROUPS.red],
};

/** Alex's canon height in the game (world.tsx Actor height), shown as a grey scale post beside the assets. */
export const ALEX_HEIGHT = 1.78;

/** Same gate as src/qs-loader.ts and the parents' house stage. */
export function bronzevilleAllowed(hostname: string): boolean {
  return hostname === "127.0.0.1" || hostname === "localhost";
}

/**
 * Bug463: server-side gate for the staging route. True when the request
 * must be answered 404 before SSR: path is /bronzeville (trailing slash
 * tolerated) and the request host is not loopback. Pure so the server
 * path (src/start.ts request middleware) is unit-testable without a
 * live server; the client beforeLoad in src/routes/bronzeville.tsx
 * stays as the in-app guard.
 */
export function bronzevilleServer404(pathname: string, hostname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return path.toLowerCase() === "/bronzeville" && !bronzevilleAllowed(hostname); // task 506: case-insensitive
}

export type StageQuery = {
  set: SetId;
  /** Frame one root (asset_id) close up instead of the overview. */
  focus: string | null;
  /** With focus: hide every other slot (screenshots only; the set is still fully loaded). */
  solo: boolean;
  /** Camera yaw (deg) and pitch (deg) around the framed target; distance multiplier. */
  yaw: number;
  pitch: number;
  dist: number;
  /** Explicit camera: eye x,y,z then target x,y,z in stage metres (overrides yaw/pitch/dist). */
  cam: [number, number, number, number, number, number] | null;
  hud: boolean;
};

function num(v: string | null, fallback: number, lo: number, hi: number): number {
  const n = v === null ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : fallback;
}

function parseCam(v: string | null): StageQuery["cam"] {
  const n = (v ?? "").split(",").map(Number);
  return n.length === 6 && n.every((x) => Number.isFinite(x) && Math.abs(x) < 5000)
    ? (n as [number, number, number, number, number, number])
    : null;
}

export function parseStage(search: string): StageQuery {
  const q = new URLSearchParams(search);
  const raw = q.get("set");
  const set: SetId = (SET_IDS as readonly string[]).includes(raw ?? "") ? (raw as SetId) : "kit";
  const focus = q.get("focus");
  return {
    set,
    focus: focus && /^[A-Za-z0-9_-]{1,64}$/.test(focus) ? focus : null,
    solo: q.get("solo") === "1",
    yaw: num(q.get("yaw"), 35, -360, 360),
    pitch: num(q.get("pitch"), 28, -10, 89),
    dist: num(q.get("dist"), 1, 0.1, 10),
    cam: parseCam(q.get("cam")),
    hud: q.get("hud") !== "0",
  };
}

/** Side-by-side layout: rows of footprints (x width, z depth) with a gap, centred on the origin. Pure, for tests. */
export function layoutRow(
  sizes: { x: number; z: number }[],
  perRow: number,
  gap: number,
): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  const rows: number[][] = [];
  sizes.forEach((_, i) => {
    const r = Math.floor(i / perRow);
    (rows[r] ??= []).push(i);
  });
  const depth = rows.map((r) => Math.max(...r.map((i) => sizes[i].z)));
  const total = depth.reduce((a, b) => a + b, 0) + gap * (rows.length - 1);
  let z = -total / 2;
  rows.forEach((r, ri) => {
    const width = r.reduce((a, i) => a + sizes[i].x, 0) + gap * (r.length - 1);
    let x = -width / 2;
    for (const i of r) {
      out[i] = { x: x + sizes[i].x / 2, z: z + depth[ri] / 2 };
      x += sizes[i].x + gap;
    }
    z += depth[ri] + gap;
  });
  return out;
}
