/**
 * rc7-diner-mall: the user's Blender storefront / signage, diner-interior and parks GLBs (Dec 5, 2026).
 *
 * What is wired: WCD-2776 (Ford City mall entry, block (3, 3)), WCD-2777 (Six Corners shell, outer ring), and
 * WCD-2774 (Southport diner exterior) on the north street face of block (-1, -1). A parks sample on the open block
 * (2, -2) is wired behind PARKS_SAMPLE_ON, which defaults to false until PF's low-memory walk. WCD-2780 (hot dog
 * stand) is not in this package: the pre-touch-up GLB is never shipped; see HOTDOG_2780_SLOT. Every other GLB is
 * shipped but NOT referenced at runtime unless a switch or placement turns it on. Each file carries three 1024 x 1024
 * JPEGs (GPU memory figures are estimates until PF measures them).
 *
 * Pivot: every file is centred on its footprint (x and z) with y = 0 at the floor. The spec wants facade pieces
 * with the street face at Z = 0, wall-mounted pieces with the attach point at Z = 0, hanging pieces from the top
 * and floor pieces with the top surface at Y = 0. pivotOffset() / originFor() apply those offsets at placement
 * time, so no file is re-exported. The street face is local +Z (the spec's door +Z).
 *
 * LOD: the engine has no LOD switch for kits. Only LOD0 files are shipped and loaded. The bundle's 34 LOD1 files
 * are not uploaded: 23 hold the same geometry as LOD0 (they save nothing) and the other 11 belong to storefronts
 * that are not placed. Each LOD1 re-embeds its own copy of the three textures, so loading both would double the
 * texture memory. lod1 below records what the user's bundle has.
 *
 * Diner rename: the 19 interior IDs WCD-1967..1985 and WCD-2774 are labelled "southport" (was "northcenter" /
 * "north_center"). The GLB file names are the plain IDs, so no file is renamed, and nothing in the game's saves,
 * scenes or lookups ever referenced the old names; LEGACY_ASSET_NAMES only lets older tooling resolve them.
 */
export type AssetGroup = "storefront" | "sign" | "diner" | "park";
/** facade: street face to Z = 0. wallmount: back (attach) face to Z = 0. hang: top to Y = 0. floor: top surface to Y = 0. */
export type PivotKind = "base" | "facade" | "wallmount" | "hang" | "floor";
/** 0 = the bundle has no LOD1; 1 = a reduced LOD1 (not uploaded); 2 = a LOD1 identical to LOD0 (not uploaded). */
export type Lod1State = 0 | 1 | 2;

export type AssetEntry = {
  id: string;
  name: string;
  group: AssetGroup;
  pivot: PivotKind;
  url: string;
  /** Measured GLB bounds: x (width), y (height), z (depth), metres. */
  size: { x: number; y: number; z: number };
  /** Measured local z of the back and front faces (front is +z). */
  zMin: number;
  zMax: number;
  tris: number;
  lod1Tris: number;
  lod1: Lod1State;
};

const DIR: Record<AssetGroup, string> = {
  storefront: "/models/storefronts",
  sign: "/models/storefronts",
  diner: "/models/diner",
  park: "/models/parks",
};

type Row = [string, string, AssetGroup, PivotKind, number, number, number, number, number, number, number, Lod1State];

const ROWS: Row[] = [
  ["WCD-1967", "Interior_diner_southport_diner_shell", "diner", "base", 12, 3.2, 8, -4, 4, 192, 192, 2],
  ["WCD-1968", "Interior_diner_southport_booth_vinyl", "diner", "base", 1.8, 1.0, 1.4, -0.7, 0.7, 104, 0, 0],
  ["WCD-1969", "Interior_diner_southport_counter_stools", "diner", "base", 3.5, 0.75, 0.5, -0.25, 0.25, 416, 0, 0],
  ["WCD-1970", "Interior_diner_southport_pie_case", "diner", "base", 0.8, 0.6, 0.6, -0.3, 0.3, 106, 0, 0],
  ["WCD-1971", "Interior_diner_southport_grill_line", "diner", "base", 3.0, 1.2, 0.8, -0.4, 0.4, 58, 0, 0],
  ["WCD-1972", "Interior_diner_southport_coffee_burners", "diner", "base", 0.8, 0.5, 0.4, -0.2, 0.2, 106, 0, 0],
  ["WCD-1973", "Interior_diner_southport_menu_holder", "diner", "base", 0.3, 0.2, 0.2, -0.1, 0.1, 36, 0, 0],
  ["WCD-1974", "Interior_diner_southport_milkshake_mixer", "diner", "base", 0.3, 0.5, 0.2, -0.1, 0.1, 84, 0, 0],
  ["WCD-1975", "Interior_diner_southport_ketchup_set", "diner", "wallmount", 0.2, 0.2, 0.1, -0.05, 0.05, 108, 0, 0],
  ["WCD-1976", "Interior_diner_southport_register_old", "diner", "base", 0.4, 0.4, 0.4, -0.2, 0.2, 84, 0, 0],
  ["WCD-1977", "Interior_diner_southport_pass_window", "diner", "wallmount", 1.5, 0.8, 0.3, -0.15, 0.15, 48, 0, 0],
  ["WCD-1978", "Interior_diner_southport_jukebox_table", "diner", "base", 0.3, 0.3, 0.21, -0.105, 0.105, 36, 0, 0],
  ["WCD-1979", "Interior_diner_southport_ceiling_fan", "diner", "hang", 1.34, 0.4, 1.34, -0.67, 0.67, 96, 0, 0],
  ["WCD-1980", "Interior_diner_southport_tile_floor", "diner", "base", 4, 0.01, 4, -2, 2, 12, 0, 0],
  ["WCD-1981", "Interior_diner_southport_coat_hooks_booth", "diner", "wallmount", 0.4, 0.15, 0.1, -0.05, 0.05, 48, 0, 0],
  ["WCD-1982", "Interior_diner_southport_specials_board", "diner", "wallmount", 1.0, 0.6, 0.08, -0.04, 0.04, 36, 0, 0],
  ["WCD-1983", "Interior_diner_southport_dish_bus_tub", "diner", "base", 0.5, 0.2, 0.4, -0.2, 0.2, 72, 0, 0],
  ["WCD-1984", "Interior_diner_southport_sugar_pourer", "diner", "base", 0.08, 0.15, 0.08, -0.04, 0.04, 56, 0, 0],
  ["WCD-1985", "Interior_diner_southport_door_bell_diner", "diner", "wallmount", 1.0, 2.28, 0.12, -0.06, 0.06, 92, 0, 0],
  ["WCD-2756", "Shop_argyle_pho_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 680, 680, 2],
  ["WCD-2757", "Shop_argyle_grocery_front", "storefront", "facade", 10.48, 6.0, 4.9, -2.45, 2.45, 734, 678, 1],
  ["WCD-2758", "Shop_devon_sari_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 718, 678, 1],
  ["WCD-2759", "Shop_devon_sweets_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 702, 678, 1],
  ["WCD-2760", "Shop_andersonville_bakery_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 692, 692, 2],
  ["WCD-2761", "Shop_pilsen_panaderia_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 694, 694, 2],
  ["WCD-2762", "Shop_pilsen_taqueria_front", "storefront", "facade", 10.48, 6.0, 4.14, -2.07, 2.07, 716, 678, 1],
  ["WCD-2763", "Shop_little_italy_deli_front", "storefront", "facade", 8.48, 6.0, 3.75, -1.875, 1.875, 682, 682, 2],
  ["WCD-2764", "Shop_greektown_restaurant_front", "storefront", "facade", 12.48, 6.0, 3.75, -1.875, 1.875, 912, 666, 1],
  ["WCD-2765", "Shop_chinatown_restaurant_front", "storefront", "facade", 10.6, 8.0, 5.4, -2.7, 2.7, 944, 678, 1],
  ["WCD-2766", "Shop_albany_middle_eastern_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 718, 678, 1],
  ["WCD-2767", "Shop_bronzeville_soul_food_front", "storefront", "facade", 10.48, 6.0, 3.14, -1.57, 1.57, 704, 678, 1],
  ["WCD-2768", "Shop_hyde_park_bookstore_front", "storefront", "facade", 6.48, 6.0, 4.0, -2.0, 2.0, 718, 678, 1],
  ["WCD-2769", "Shop_printers_row_bookshop_front", "storefront", "facade", 8.48, 8.0, 3.14, -1.57, 1.57, 788, 678, 1],
  ["WCD-2770", "Shop_jewelers_row_case_front", "storefront", "facade", 6.48, 5.0, 2.14, -1.07, 1.07, 570, 570, 2],
  ["WCD-2771", "Shop_wicker_boutique_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 682, 682, 2],
  ["WCD-2772", "Shop_ukrainian_village_deli", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 698, 526, 1],
  ["WCD-2773", "Shop_tavern_corner_bridgeport", "storefront", "facade", 8.48, 6.0, 8.14, -4.07, 4.07, 728, 0, 0],
  ["WCD-2774", "Shop_diner_southport", "storefront", "facade", 10.48, 5.15, 4.14, -2.07, 2.07, 582, 0, 0],
  ["WCD-2775", "Shop_beverly_pub_front", "storefront", "facade", 8.48, 6.0, 3.14, -1.57, 1.57, 646, 646, 2],
  ["WCD-2776", "Shop_ford_city_mall_entry", "storefront", "base", 20.0, 8.2, 11.0, -5.5, 5.5, 204, 0, 0],
  ["WCD-2777", "Shop_six_corners_dept_store_shell", "storefront", "base", 24.06, 18.15, 20.3, -10.16, 10.14, 348, 348, 2],
  ["WCD-2778", "Shop_currency_exchange_front", "storefront", "facade", 6.48, 4.65, 3.14, -1.57, 1.57, 514, 514, 2],
  ["WCD-2779", "Shop_barbershop_front", "storefront", "facade", 6.48, 4.65, 3.24, -1.62, 1.62, 590, 590, 2],
  ["WCD-2781", "Shop_italian_beef_counter_front", "storefront", "facade", 6.48, 4.65, 3.14, -1.57, 1.57, 512, 512, 2],
  ["WCD-2782", "Shop_laundry_cleaners_front", "storefront", "facade", 6.48, 4.65, 3.14, -1.57, 1.57, 550, 550, 2],
  ["WCD-2783", "Shop_liquor_store_front", "storefront", "facade", 8.48, 4.65, 3.16, -1.58, 1.58, 502, 502, 2],
  ["WCD-2784", "Shop_vacant_storefront_papered", "storefront", "facade", 8.48, 4.65, 3.14, -1.57, 1.57, 478, 478, 2],
  ["WCD-2785", "Shop_storefront_church", "storefront", "facade", 8.48, 4.65, 3.14, -1.57, 1.57, 538, 538, 2],
  ["WCD-2786", "Sign_neon_open", "sign", "wallmount", 0.7, 0.35, 0.12, -0.06, 0.06, 48, 0, 0],
  ["WCD-2787", "Sign_neon_cocktail", "sign", "wallmount", 0.5, 0.6, 0.12, -0.06, 0.06, 48, 0, 0],
  ["WCD-2788", "Sign_blade_vintage_hotel", "sign", "wallmount", 0.56, 6.0, 1.03, -0.515, 0.515, 120, 0, 0],
  ["WCD-2789", "Sign_ghost_painted_wall", "sign", "base", 8.0, 4.0, 0.05, -0.025, 0.025, 12, 12, 2],
  ["WCD-2790", "Sign_rooftop_billboard_frame", "sign", "base", 12, 8.037, 2, -1, 1, 164, 0, 0],
  ["WCD-2791", "Sign_projecting_bracket", "sign", "wallmount", 0.16, 0.8, 1.05, -0.525, 0.525, 96, 0, 0],
  ["WCD-2792", "Sign_storefront_letters_set", "sign", "base", 1.9, 0.5, 0.13, -0.065, 0.065, 72, 72, 2],
  ["WCD-2793", "Sign_wayfinding_pylon", "sign", "base", 0.9, 2.4, 0.4, -0.2, 0.2, 48, 0, 0],
  ["WCD-2794", "Sign_honorary_street_brown", "sign", "base", 0.9, 0.2, 0.11, -0.055, 0.055, 24, 24, 2],
  ["WCD-2795", "Sign_neighborhood_banner_pole", "sign", "wallmount", 0.6, 1.4, 0.4, -0.2, 0.2, 68, 0, 0],
  ["WCD-2916", "Park_fieldhouse_brick", "park", "base", 30.6, 9.0, 16.2, -8.1, 8.1, 694, 694, 2],
  ["WCD-2917", "Park_fieldhouse_small", "park", "base", 10.5, 5.0, 8.5, -4.25, 4.25, 288, 288, 2],
  ["WCD-2918", "Park_pool_outdoor", "park", "base", 25.0, 3.0, 15.0, -7.5, 7.5, 200, 0, 0],
  ["WCD-2919", "Park_playground_set", "park", "base", 12, 3.4, 10, -5, 5, 290, 0, 0],
  ["WCD-2920", "Park_baseball_backstop", "park", "base", 14.14, 5.0, 8.561, -4.28, 4.28, 296, 0, 0],
  ["WCD-2921", "Park_basketball_court", "park", "base", 28.12, 4.1, 15.104, -7.552, 7.552, 1060, 0, 0],
  ["WCD-2922", "Park_tennis_court", "park", "base", 36.12, 3.5, 18.104, -9.052, 9.052, 1192, 0, 0],
  ["WCD-2923", "Park_soccer_goal", "park", "base", 7.44, 2.47, 2.09, -1.045, 1.045, 340, 0, 0],
  ["WCD-2924", "Park_picnic_shelter", "park", "base", 12.8, 4.0, 8.4, -4.2, 4.2, 192, 0, 0],
  ["WCD-2925", "Park_picnic_table_bbq", "park", "base", 1.8, 0.78, 2.4, -1.2, 1.2, 108, 0, 0],
  ["WCD-2926", "Park_lagoon_edge_10m", "park", "base", 10, 1, 4, -2, 2, 316, 0, 0],
  ["WCD-2927", "Park_lagoon_water_tile", "park", "floor", 20, 0.34, 20, -10, 10, 180, 0, 0],
  ["WCD-2928", "Park_boathouse_humboldt", "park", "base", 30.6, 9.0, 12.95, -6.475, 6.475, 526, 526, 2],
  ["WCD-2929", "Park_refectory_columbus", "park", "base", 25.6, 9.0, 21.3, -10.65, 10.65, 636, 0, 0],
  ["WCD-2930", "Park_footbridge_stone", "park", "base", 10.0, 3.0, 3.0, -1.5, 1.5, 150, 0, 0],
  ["WCD-2931", "Park_skate_bowl", "park", "base", 12.2, 2.05, 10.2, -5.1, 5.1, 112, 0, 0],
  ["WCD-2932", "Park_path_curve_3m", "park", "floor", 9.6, 0.1, 10.4, -5.2, 5.2, 60, 0, 0],
  ["WCD-2933", "Park_dog_park_fence", "park", "base", 10.12, 1.5, 0.802, -0.401, 0.401, 252, 0, 0],
  ["WCD-2934", "Park_statue_generic_bronze", "park", "base", 2.02, 4.6, 2.0, -1.0, 1.0, 108, 0, 0],
  ["WCD-2935", "Park_fountain_tiered", "park", "base", 4.4, 3.0, 4.185, -2.092, 2.092, 272, 0, 0],
  ["WCD-2936", "Park_bandshell_small", "park", "base", 12, 7, 8, -4, 4, 80, 80, 2],
  ["WCD-2937", "Park_community_garden", "park", "base", 10, 2.3, 8, -4, 4, 552, 0, 0],
  ["WCD-2938", "Park_horseshoe_pits", "park", "base", 12.0, 0.5, 3.0, -1.5, 1.5, 156, 0, 0],
  ["WCD-2939", "Park_splash_pad", "park", "base", 10, 3.09, 10, -5, 5, 394, 0, 0],
  ["WCD-2940", "Park_606_trail_deck", "park", "floor", 20, 2.3, 10, -5, 5, 368, 0, 0],
];

export const WCD_ASSETS: readonly AssetEntry[] = ROWS.map(([id, name, group, pivot, x, y, z, zMin, zMax, tris, lod1Tris, lod1]) => ({
  id,
  name,
  group,
  pivot,
  url: `${DIR[group]}/${id}.glb`,
  size: { x, y, z },
  zMin,
  zMax,
  tris,
  lod1Tris,
  lod1,
}));

/** Old long-form diner labels -> the ID they belonged to. The new label is on the entry in WCD_ASSETS. */
export const LEGACY_ASSET_NAMES: Readonly<Record<string, string>> = Object.fromEntries([
  ["Interior_diner_northcenter_diner_shell", "WCD-1967"],
  ["Interior_diner_northcenter_booth_vinyl", "WCD-1968"],
  ["Interior_diner_northcenter_counter_stools", "WCD-1969"],
  ["Interior_diner_northcenter_pie_case", "WCD-1970"],
  ["Interior_diner_northcenter_grill_line", "WCD-1971"],
  ["Interior_diner_northcenter_coffee_burners", "WCD-1972"],
  ["Interior_diner_northcenter_menu_holder", "WCD-1973"],
  ["Interior_diner_northcenter_milkshake_mixer", "WCD-1974"],
  ["Interior_diner_northcenter_ketchup_set", "WCD-1975"],
  ["Interior_diner_northcenter_register_old", "WCD-1976"],
  ["Interior_diner_northcenter_pass_window", "WCD-1977"],
  ["Interior_diner_northcenter_jukebox_table", "WCD-1978"],
  ["Interior_diner_northcenter_ceiling_fan", "WCD-1979"],
  ["Interior_diner_northcenter_tile_floor", "WCD-1980"],
  ["Interior_diner_northcenter_coat_hooks_booth", "WCD-1981"],
  ["Interior_diner_northcenter_specials_board", "WCD-1982"],
  ["Interior_diner_northcenter_dish_bus_tub", "WCD-1983"],
  ["Interior_diner_northcenter_sugar_pourer", "WCD-1984"],
  ["Interior_diner_northcenter_door_bell_diner", "WCD-1985"],
  ["Shop_diner_north_center", "WCD-2774"],
]);

export function assetById(id: string): AssetEntry | null {
  return WCD_ASSETS.find((a) => a.id === id) ?? null;
}

/** Resolves a current name, a legacy ("northcenter") name or an ID to its entry. */
export function assetByName(name: string): AssetEntry | null {
  const id = LEGACY_ASSET_NAMES[name] ?? name;
  return WCD_ASSETS.find((a) => a.id === id || a.name === id) ?? null;
}

/** Offset from the file's own centre-based pivot to the spec pivot: local dz (metres along +Z) and dy. */
export function pivotOffset(a: AssetEntry): { dz: number; dy: number } {
  if (a.pivot === "facade") return { dz: a.zMax, dy: 0 };
  if (a.pivot === "wallmount") return { dz: a.zMin, dy: 0 };
  if (a.pivot === "hang") return { dz: 0, dy: a.size.y };
  if (a.pivot === "floor") return { dz: 0, dy: a.size.y };
  return { dz: 0, dy: 0 };
}

/**
 * GLB origin for an asset whose SPEC pivot sits at `anchor` (x, z, yaw; y defaults to 0). A facade's street face, a
 * wall-mount's attach face, a hanging piece's top or a floor piece's top surface lands on the anchor; a base piece's
 * footprint centre does. World mapping is the city's: local (lx, lz) -> x + lx cos + lz sin, z - lx sin + lz cos.
 */
export function originFor(a: AssetEntry, anchor: { x: number; z: number; yaw: number; y?: number }): { x: number; z: number; yaw: number; y: number } {
  const { dz, dy } = pivotOffset(a);
  return {
    x: anchor.x - Math.sin(anchor.yaw) * dz,
    z: anchor.z - Math.cos(anchor.yaw) * dz,
    yaw: anchor.yaw,
    y: (anchor.y ?? 0) - dy,
  };
}

/**
 * WCD-2776, the Ford City mall entry: a structure with a base-centre pivot at real size (20 x 8.2 x 11 m). Block
 * (gx 3, gz 3): its street face is at (130.68, 118.80), looking north (yaw PI), onto the Southwest district street.
 * The GLB ORIGIN is the footprint centre, half a depth (5.5 m) behind the face: (130.68, 124.30). It replaces the
 * generic industrial shell on that one lot. Ford City's own pin (hood southwest-13) stays where it is.
 */
export const MALL_ENTRY = {
  id: "WCD-2776",
  url: "/models/storefronts/WCD-2776.glb",
  block: { gx: 3, gz: 3 },
  front: { x: 130.68, z: 118.8 },
  yaw: Math.PI,
  width: 20,
  height: 8.2,
  depth: 11,
} as const;

/**
 * WCD-2777, the Six Corners old department store shell (user, Nov 29): outer ring at real size (no scale), body
 * 23.76 m wide (one city block) x 20 m deep x 18 m. The bounds are 24.06 x 20.30 x 18.15: the parapet cap and piers
 * overhang 0.15 m per side, accepted. Base-centre pivot. Slot: the north side of the outer ring (z = -297, the
 * ring band at 150 x 1.98), between two existing ring shells, north-west for Six Corners. Outside the walkable
 * clamp, so no collision.
 */
export const RING_2777 = {
  id: "WCD-2777",
  url: "/models/storefronts/WCD-2777.glb",
  x: -118.5,
  z: -297,
  yaw: 0,
  width: 24.06,
  height: 18.15,
  depth: 20.3,
} as const;

/**
 * WCD-2774, the Southport diner exterior (paired with interior WCD-1985 and the set 1967..1985). Game Master
 * approved the placement Dec 5, 2026, 4:03 PM CT: block (-1, -1), north street face, yaw PI. The GLB is
 * centre-based (10.48 x 5.15 x 4.14 m); originFor applies the facade pivot once (dz = zMax = 2.07 m) so the
 * origin is (-43.56, -53.37) when the street front is at (-43.56, -55.44). Do not add the setback again.
 * Fulton Market (central-5) stays on the Loop-facing face of the same block.
 */
export const DINER_2774 = {
  id: "WCD-2774",
  pairedInterior: "WCD-1985",
  status: "placed" as const,
  block: { gx: -1, gz: -1 },
  front: { x: -43.56, z: -55.44 },
  yaw: Math.PI,
};

/** Origin of WCD-2774: facade pivot applied once from the street front. */
export function diner2774Origin(): { x: number; z: number; yaw: number; y: number } {
  const a = assetById(DINER_2774.id);
  if (!a) throw new Error("missing WCD-2774");
  return originFor(a, { x: DINER_2774.front.x, z: DINER_2774.front.z, yaw: DINER_2774.yaw });
}

/**
 * Parks sample (PROPOSAL, not from a spec): four parks pieces on the open block (gx 2, gz -2), base-centre,
 * yaw 0, real size. Offsets are from the block centre. Defaults to OFF until PF's low-memory walk measures it
 * (Game Master, Dec 5, 2026, 3:58 PM CT). The pieces stay wired behind this switch.
 */
export const PARKS_SAMPLE_ON = false;
export const PARKS_SAMPLE_BLOCK = { gx: 2, gz: -2 } as const;
export const PARKS_SAMPLE: readonly { id: string; dx: number; dz: number; yaw: number }[] = [
  { id: "WCD-2917", dx: -6.2, dz: -7.3, yaw: 0 },
  { id: "WCD-2919", dx: 5.4, dz: -6.4, yaw: 0 },
  { id: "WCD-2924", dx: -5.0, dz: 6.3, yaw: 0 },
  { id: "WCD-2935", dx: 6.0, dz: 2.5, yaw: 0 },
];

/**
 * Slot for the touched-up WCD-2780 hot dog stand (texture-only fix from Assets Dev). The pre-touch-up GLB is
 * never shipped. To swap the new file in: drop it at `url`, set `sha256` to its digest, add that line to
 * SHA256SUMS, and (optionally) push `{ id, dx, dz, yaw }` onto PARKS_SAMPLE.
 */
export const HOTDOG_2780_SLOT: { id: "WCD-2780"; url: string | null; sha256: string | null; dx: number; dz: number; yaw: number } = {
  id: "WCD-2780",
  // Bug458: held/unplaced — no URL ships until the touched-up GLB is
  // released; dx/dz/yaw keep the planned slot for that swap.
  url: null,
  sha256: null,
  dx: 7.5,
  dz: 8.2,
  yaw: 0,
};

/** Every placed GLB url -> its bounds, for the plain-block stand-in if the file fails to load (city-view.tsx). */
export function optionalKitSize(url: string): { width: number; height: number; depth: number } | null {
  const a = WCD_ASSETS.find((e) => e.url === url);
  return a ? { width: a.size.x, height: a.size.y, depth: a.size.z } : null;
}

/**
 * The diner scene's assets: the exterior (WCD-2774) and the 19-ID interior set (WCD-1967..1985), all labelled
 * "southport". The build's actual scene id is n=221 in scenes.gen.ts (line 227; title "Diner — Anya's bizarre
 * milkshake"); the 292-list number is s292=220. Older docs also call the same row 219. Nothing in the game binds
 * a scene id to these assets, so this table is documentation only (no new runtime binding).
 */
export const DINER_SCENE = {
  /** Build id: scenes.gen.ts `n` (line 227 of that file). The 292-list number is s292. Do not renumber. */
  sceneId: 221,
  s292: 220,
  sceneTitle: "Diner — Anya's bizarre milkshake",
  exterior: "WCD-2774",
  interiorFirst: 1967,
  interiorLast: 1985,
} as const;

export function dinerAssets(): { exterior: AssetEntry | null; interior: AssetEntry[] } {
  const interior: AssetEntry[] = [];
  for (let n = DINER_SCENE.interiorFirst; n <= DINER_SCENE.interiorLast; n += 1) {
    const a = assetById(`WCD-${n}`);
    if (a) interior.push(a);
  }
  return { exterior: assetById(DINER_SCENE.exterior), interior };
}
