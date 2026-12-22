import { ArmyCorpsState } from '../types/game';
import { ResourceKind } from '../components/ResourceArt';

export type ScavengeResourceKey =
  | 'wood'
  | 'stone'
  | 'ore'
  | 'refinedOre'
  | 'gold'
  | 'starShards';

export interface ContinentMapBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ResourceRichnessZone {
  id: string;
  continentId: 'water' | 'earth' | 'air';
  name: string;
  resource: ScavengeResourceKey;
  secondaryResource?: ScavengeResourceKey;
  richness: 'rich' | 'abundant' | 'lean';
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  rotationDeg?: number;
  color: string;
  fillAlpha: number;
  badgeCls: string;
  description: string;
}

export const SCAVENGE_RESOURCE_META: Record<
  ScavengeResourceKey,
  { label: string; shortLabel: string; color: string; sprite: ResourceKind }
> = {
  wood: { label: 'Timber', shortLabel: 'Wood', color: '#F59E0B', sprite: 'wood' },
  stone: { label: 'Stone', shortLabel: 'Stone', color: '#CBD5E1', sprite: 'stone' },
  ore: { label: 'Ore', shortLabel: 'Ore', color: '#FB923C', sprite: 'ore' },
  refinedOre: {
    label: 'Refined Ore',
    shortLabel: 'Ref.Ore',
    color: '#22D3EE',
    sprite: 'refinedOre',
  },
  gold: { label: 'Gold', shortLabel: 'Gold', color: '#FACC15', sprite: 'gold' },
  starShards: {
    label: 'Star Shards',
    shortLabel: 'Shards',
    color: '#E879F9',
    sprite: 'starShards',
  },
};

export const DEPLOY_MAP_BOUNDS: Record<'water' | 'earth' | 'air', ContinentMapBounds> = {
  water: { minX: -150, maxX: 112, minZ: -80, maxZ: 102 },
  earth: { minX: 128, maxX: 530, minZ: -8, maxZ: 294 },
  air: { minX: 140, maxX: 645, minZ: -528, maxZ: -120 },
};

/**
 * Stylized continent outlines aligned to real settlement positions in worldMapData.ts.
 * Used exclusively inside the Troops Command deployment pop-up map.
 */
export const CONTINENT_LAND_POLYGONS: Record<'water' | 'earth' | 'air', Array<[number, number]>> = {
  water: [
    [-124, -56],
    [-86, -66],
    [-46, -64],
    [-12, -70],
    [22, -52],
    [56, -42],
    [82, -32],
    [98, -10],
    [96, 18],
    [86, 38],
    [60, 50],
    [32, 54],
    [8, 60],
    [-18, 72],
    [-44, 88],
    [-76, 84],
    [-106, 76],
    [-132, 62],
    [-140, 26],
    [-136, -6],
    [-130, -34],
  ],
  earth: [
    [154, 14],
    [198, 2],
    [248, 4],
    [296, 18],
    [348, 28],
    [400, 24],
    [452, 24],
    [496, 36],
    [522, 66],
    [516, 108],
    [504, 152],
    [492, 198],
    [462, 232],
    [418, 266],
    [364, 274],
    [318, 286],
    [272, 266],
    [232, 258],
    [186, 246],
    [148, 214],
    [138, 166],
    [142, 118],
    [144, 62],
  ],
  air: [
    [150, -455],
    [225, -508],
    [345, -518],
    [455, -518],
    [555, -498],
    [628, -420],
    [636, -320],
    [618, -210],
    [545, -142],
    [420, -128],
    [295, -128],
    [185, -150],
    [146, -240],
    [146, -355],
  ],
};

/**
 * Subtle inland relief / river hints drawn on the tactical pop-up map.
 */
export const CONTINENT_GEO_FEATURES: Record<
  'water' | 'earth' | 'air',
  {
    rivers: Array<Array<[number, number]>>;
    ridges: Array<Array<[number, number]>>;
  }
> = {
  water: {
    rivers: [
      [
        [-28, -50],
        [-24, -18],
        [-14, 18],
        [-22, 48],
        [-40, 74],
      ],
      [
        [16, -32],
        [24, 6],
        [36, 34],
      ],
    ],
    ridges: [
      [
        [-64, -42],
        [-40, -52],
        [-12, -48],
        [12, -34],
      ],
      [
        [-106, -12],
        [-90, 12],
        [-74, 26],
      ],
    ],
  },
  earth: {
    rivers: [
      [
        [208, 142],
        [254, 156],
        [296, 178],
        [316, 218],
      ],
      [
        [384, 78],
        [362, 128],
        [362, 194],
      ],
    ],
    ridges: [
      [
        [190, 48],
        [246, 36],
        [310, 44],
        [356, 62],
      ],
      [
        [422, 68],
        [466, 86],
        [488, 126],
      ],
      [
        [240, 212],
        [296, 232],
        [362, 238],
      ],
    ],
  },
  air: {
    rivers: [],
    ridges: [],
  },
};

/**
 * Continent Resource Richness Zones.
 * NOTE: Strictly shown inside the Troops Command Pop-Up Map — NOT on the 3D World Map.
 */
export const CONTINENT_RESOURCE_ZONES: ResourceRichnessZone[] = [
  // ===== PELAGOS (WATER · ACT I) =====
  {
    id: 'pel_wood_lumen',
    continentId: 'water',
    name: 'Lumenbrook Timberlands',
    resource: 'wood',
    secondaryResource: 'gold',
    richness: 'rich',
    cx: 28,
    cz: -2,
    rx: 42,
    rz: 32,
    rotationDeg: -10,
    color: '#F59E0B',
    fillAlpha: 0.24,
    badgeCls: 'bg-amber-950/90 border-amber-400/80 text-amber-200',
    description: 'Dense lantern-wood groves teeming with shipbuilding timber.',
  },
  {
    id: 'pel_wood_west',
    continentId: 'water',
    name: 'Mistwatch Driftwood Belt',
    resource: 'wood',
    richness: 'abundant',
    cx: -96,
    cz: 28,
    rx: 30,
    rz: 26,
    rotationDeg: 14,
    color: '#D97706',
    fillAlpha: 0.18,
    badgeCls: 'bg-amber-950/85 border-amber-500/70 text-amber-200',
    description: 'Cedar cliffs and salt-cured pine pockets ideal for lumbering.',
  },
  {
    id: 'pel_stone_north',
    continentId: 'water',
    name: 'Frostcrown Slate Ridge',
    resource: 'stone',
    secondaryResource: 'ore',
    richness: 'rich',
    cx: -14,
    cz: -40,
    rx: 38,
    rz: 22,
    rotationDeg: 6,
    color: '#94A3B8',
    fillAlpha: 0.26,
    badgeCls: 'bg-slate-900/95 border-slate-300/80 text-slate-100',
    description: 'Fractured alpine stone ledges veined with raw sea-iron ore.',
  },
  {
    id: 'pel_ore_northwest',
    continentId: 'water',
    name: 'Tidehollow Reef Seams',
    resource: 'ore',
    richness: 'rich',
    cx: -98,
    cz: -26,
    rx: 30,
    rz: 24,
    rotationDeg: -18,
    color: '#FB923C',
    fillAlpha: 0.22,
    badgeCls: 'bg-orange-950/90 border-orange-400/80 text-orange-200',
    description: 'Tidal caves concealing rusted iron veins and salvaged anchors.',
  },
  {
    id: 'pel_gold_south',
    continentId: 'water',
    name: 'Shellcove Wreck Shoals',
    resource: 'gold',
    secondaryResource: 'starShards',
    richness: 'abundant',
    cx: -66,
    cz: 66,
    rx: 38,
    rz: 20,
    rotationDeg: 8,
    color: '#FACC15',
    fillAlpha: 0.22,
    badgeCls: 'bg-yellow-950/90 border-yellow-400/80 text-yellow-200',
    description: 'Sunken merchant hulls spilling coin chests and pearl curios.',
  },
  {
    id: 'pel_shards_east',
    continentId: 'water',
    name: 'Solstice Star-Cliffs',
    resource: 'starShards',
    secondaryResource: 'gold',
    richness: 'abundant',
    cx: 66,
    cz: -14,
    rx: 28,
    rz: 24,
    rotationDeg: -14,
    color: '#E879F9',
    fillAlpha: 0.2,
    badgeCls: 'bg-fuchsia-950/90 border-fuchsia-400/80 text-fuchsia-200',
    description: 'Tide-worn beacons where washed-up Star Shards collect.',
  },
  {
    id: 'pel_lean_marsh',
    continentId: 'water',
    name: 'Reedford Sunken Mire',
    resource: 'stone',
    richness: 'lean',
    cx: -36,
    cz: 22,
    rx: 24,
    rz: 18,
    color: '#475569',
    fillAlpha: 0.14,
    badgeCls: 'bg-slate-950/90 border-slate-600/70 text-slate-400',
    description: 'Muddy lowlands picked clean by passing patrols — lean yields.',
  },

  // ===== TERRAVO (EARTH · ACT II) =====
  {
    id: 'ter_ore_sunforge',
    continentId: 'earth',
    name: 'Coppervein & Sunforge Belt',
    resource: 'ore',
    secondaryResource: 'refinedOre',
    richness: 'rich',
    cx: 416,
    cz: 92,
    rx: 56,
    rz: 40,
    rotationDeg: -12,
    color: '#FB923C',
    fillAlpha: 0.26,
    badgeCls: 'bg-orange-950/95 border-orange-400/85 text-orange-200',
    description: 'Richest iron and amber-copper quarry belt in Terravora.',
  },
  {
    id: 'ter_refined_mines',
    continentId: 'earth',
    name: 'Deep Mines Crystal Fault',
    resource: 'refinedOre',
    secondaryResource: 'ore',
    richness: 'rich',
    cx: 334,
    cz: 158,
    rx: 44,
    rz: 34,
    rotationDeg: 10,
    color: '#22D3EE',
    fillAlpha: 0.25,
    badgeCls: 'bg-cyan-950/95 border-cyan-400/85 text-cyan-200',
    description: 'Exposed jade-crystal seams brimming with Refined Ore.',
  },
  {
    id: 'ter_stone_north',
    continentId: 'earth',
    name: 'Redrock Quarry Highlands',
    resource: 'stone',
    secondaryResource: 'ore',
    richness: 'rich',
    cx: 266,
    cz: 48,
    rx: 54,
    rz: 30,
    rotationDeg: 6,
    color: '#CBD5E1',
    fillAlpha: 0.24,
    badgeCls: 'bg-slate-900/95 border-slate-300/80 text-slate-100',
    description: 'Massive stepped sandstone mesas ideal for heavy masonry stone.',
  },
  {
    id: 'ter_wood_south',
    continentId: 'earth',
    name: 'Mossforge Ironroot Grove',
    resource: 'wood',
    secondaryResource: 'stone',
    richness: 'rich',
    cx: 298,
    cz: 236,
    rx: 56,
    rz: 32,
    rotationDeg: -8,
    color: '#F59E0B',
    fillAlpha: 0.24,
    badgeCls: 'bg-amber-950/90 border-amber-400/80 text-amber-200',
    description: 'Ancient subterranean roots and petrified timber ridges.',
  },
  {
    id: 'ter_gold_west',
    continentId: 'earth',
    name: 'Amberfin Caravan Landing',
    resource: 'gold',
    secondaryResource: 'wood',
    richness: 'abundant',
    cx: 176,
    cz: 136,
    rx: 34,
    rz: 48,
    rotationDeg: 8,
    color: '#FACC15',
    fillAlpha: 0.2,
    badgeCls: 'bg-yellow-950/90 border-yellow-400/80 text-yellow-200',
    description: 'Abandoned supply carts and smuggling caches along the strait.',
  },
  {
    id: 'ter_shards_east',
    continentId: 'earth',
    name: 'Basalt Relic Plateau',
    resource: 'starShards',
    secondaryResource: 'refinedOre',
    richness: 'abundant',
    cx: 462,
    cz: 176,
    rx: 42,
    rz: 36,
    rotationDeg: -16,
    color: '#E879F9',
    fillAlpha: 0.22,
    badgeCls: 'bg-fuchsia-950/90 border-fuchsia-400/80 text-fuchsia-200',
    description: 'Shattered monoliths humming with stray Star Shard fragments.',
  },
  {
    id: 'ter_lean_barrens',
    continentId: 'earth',
    name: 'Scorched Silt Flats',
    resource: 'stone',
    richness: 'lean',
    cx: 228,
    cz: 146,
    rx: 34,
    rz: 26,
    color: '#475569',
    fillAlpha: 0.14,
    badgeCls: 'bg-slate-950/90 border-slate-600/70 text-slate-400',
    description: 'Wind-scoured clay flats with sparse scrap and low resource density.',
  },
  // ===== AETHERIS (AIR · ACT III) =====
  {
    id: 'air_shards_central',
    continentId: 'air',
    name: 'Fallen Crown Shatter Ring',
    resource: 'starShards',
    secondaryResource: 'refinedOre',
    richness: 'rich',
    cx: 385,
    cz: -310,
    rx: 76,
    rz: 62,
    rotationDeg: 0,
    color: '#E879F9',
    fillAlpha: 0.25,
    badgeCls: 'bg-fuchsia-950/95 border-fuchsia-400/85 text-fuchsia-200',
    description: 'Concentrated Star Shards drifting beneath Cloudspire Citadel and the Fallen Crown.',
  },
  {
    id: 'air_refined_east',
    continentId: 'air',
    name: 'Solaris Astrolabe Shelf',
    resource: 'refinedOre',
    secondaryResource: 'gold',
    richness: 'rich',
    cx: 535,
    cz: -335,
    rx: 74,
    rz: 68,
    rotationDeg: -10,
    color: '#22D3EE',
    fillAlpha: 0.24,
    badgeCls: 'bg-cyan-950/95 border-cyan-400/85 text-cyan-200',
    description: 'High-altitude sky-quarries veined with refined celestial ore.',
  },
  {
    id: 'air_ore_north',
    continentId: 'air',
    name: 'Aetherion Storm Peaks',
    resource: 'ore',
    secondaryResource: 'stone',
    richness: 'rich',
    cx: 410,
    cz: -450,
    rx: 88,
    rz: 48,
    rotationDeg: 5,
    color: '#FB923C',
    fillAlpha: 0.24,
    badgeCls: 'bg-orange-950/95 border-orange-400/85 text-orange-200',
    description: 'Storm-lashed northern spires rich with meteoric iron ore.',
  },
  {
    id: 'air_wood_west',
    continentId: 'air',
    name: 'Zephyr Timber Drifts',
    resource: 'wood',
    secondaryResource: 'stone',
    richness: 'rich',
    cx: 215,
    cz: -340,
    rx: 68,
    rz: 78,
    rotationDeg: 8,
    color: '#F59E0B',
    fillAlpha: 0.22,
    badgeCls: 'bg-amber-950/90 border-amber-400/80 text-amber-200',
    description: 'Skyship cedar groves spanning Nimbo Port and Cloudrest Isle.',
  },
  {
    id: 'air_gold_south',
    continentId: 'air',
    name: 'Azure & Cerulean Trade Shoals',
    resource: 'gold',
    secondaryResource: 'wood',
    richness: 'abundant',
    cx: 350,
    cz: -162,
    rx: 120,
    rz: 38,
    rotationDeg: 0,
    color: '#FACC15',
    fillAlpha: 0.21,
    badgeCls: 'bg-yellow-950/90 border-yellow-400/80 text-yellow-200',
    description: 'Bustling sea-level harbor lanes overflowing with salvageable trade coin.',
  },
  {
    id: 'air_stone_southeast',
    continentId: 'air',
    name: 'Pelagic Basalt Atolls',
    resource: 'stone',
    secondaryResource: 'ore',
    richness: 'abundant',
    cx: 560,
    cz: -215,
    rx: 62,
    rz: 48,
    rotationDeg: -12,
    color: '#CBD5E1',
    fillAlpha: 0.22,
    badgeCls: 'bg-slate-900/95 border-slate-300/80 text-slate-100',
    description: 'Volcanic sea-arches supplying massive blocks of storm-hardened stone.',
  },
  {
    id: 'air_lean_drift',
    continentId: 'air',
    name: 'Thin Squall Channels',
    resource: 'stone',
    richness: 'lean',
    cx: 285,
    cz: -245,
    rx: 52,
    rz: 34,
    color: '#475569',
    fillAlpha: 0.14,
    badgeCls: 'bg-slate-950/90 border-slate-600/70 text-slate-400',
    description: 'Open cloud drafts swept bare by frequent trade-wind storms.',
  },
];

export function getZonesForContinent(continentId: 'water' | 'earth' | 'air'): ResourceRichnessZone[] {
  return CONTINENT_RESOURCE_ZONES.filter((z) => z.continentId === continentId);
}

export function getResourceZoneById(zoneId?: string | null): ResourceRichnessZone | null {
  if (!zoneId) return null;
  return CONTINENT_RESOURCE_ZONES.find((z) => z.id === zoneId) ?? null;
}

/**
 * Ray-casting point-in-polygon check for free-click placement anywhere on a continent.
 */
export function isPointInContinentLand(
  continentId: 'water' | 'earth' | 'air',
  x: number,
  z: number
): boolean {
  const poly = CONTINENT_LAND_POLYGONS[continentId];
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    const intersect =
      zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Returns the strongest resource zone covering world coordinate (x, z), if any.
 */
export function getResourceZoneAt(
  continentId: 'water' | 'earth' | 'air',
  x: number,
  z: number
): ResourceRichnessZone | null {
  const rank = (r: ResourceRichnessZone['richness']) =>
    r === 'rich' ? 3 : r === 'abundant' ? 2 : 1;
  let best: ResourceRichnessZone | null = null;
  let bestScore = Infinity;

  for (const zone of CONTINENT_RESOURCE_ZONES) {
    if (zone.continentId !== continentId) continue;
    const rad = ((zone.rotationDeg ?? 0) * Math.PI) / 180;
    const dx = x - zone.cx;
    const dz = z - zone.cz;
    const cos = Math.cos(-rad);
    const sin = Math.sin(-rad);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    const normDistSq = (lx * lx) / (zone.rx * zone.rx) + (lz * lz) / (zone.rz * zone.rz);
    if (normDistSq <= 1.0) {
      // Prefer richer zones; break ties by closer center
      const score = normDistSq - rank(zone.richness) * 0.65;
      if (score < bestScore) {
        bestScore = score;
        best = zone;
      }
    }
  }
  return best;
}

export interface ScavengeYieldMultipliers {
  zone: ResourceRichnessZone | null;
  wood: number;
  stone: number;
  ore: number;
  refinedOre: number;
  gold: number;
  starShards: number;
  summaryChips: Array<{
    resource: ScavengeResourceKey;
    label: string;
    positive: boolean;
  }>;
}

/**
 * Computes scavenge yield multipliers for a zone (or lean standard ground if null).
 */
export function getZoneScavengeMultipliers(
  zone: ResourceRichnessZone | null
): ScavengeYieldMultipliers {
  if (!zone) {
    return {
      zone: null,
      wood: 0.9,
      stone: 0.9,
      ore: 0.85,
      refinedOre: 0.85,
      gold: 0.9,
      starShards: 0.85,
      summaryChips: [],
    };
  }

  const mults: Record<ScavengeResourceKey, number> = {
    wood: 0.85,
    stone: 0.85,
    ore: 0.85,
    refinedOre: 0.85,
    gold: 0.9,
    starShards: 0.85,
  };

  if (zone.richness === 'lean') {
    mults.wood = 0.72;
    mults.stone = 0.72;
    mults.ore = 0.7;
    mults.refinedOre = 0.65;
    mults.gold = 0.75;
    mults.starShards = 0.7;
    return {
      zone,
      ...mults,
      summaryChips: [
        {
          resource: zone.resource,
          label: 'Lean Zone (-28% yields)',
          positive: false,
        },
      ],
    };
  }

  const primaryMult = zone.richness === 'rich' ? 2.25 : 1.65;
  const secondaryMult = zone.richness === 'rich' ? 1.45 : 1.25;
  mults[zone.resource] = primaryMult;
  if (zone.secondaryResource) {
    mults[zone.secondaryResource] = secondaryMult;
  }

  const chips: ScavengeYieldMultipliers['summaryChips'] = [
    {
      resource: zone.resource,
      label: `${SCAVENGE_RESOURCE_META[zone.resource].shortLabel} ×${primaryMult.toFixed(2)}`,
      positive: true,
    },
  ];
  if (zone.secondaryResource) {
    chips.push({
      resource: zone.secondaryResource,
      label: `${SCAVENGE_RESOURCE_META[zone.secondaryResource].shortLabel} ×${secondaryMult.toFixed(2)}`,
      positive: true,
    });
  }

  return {
    zone,
    ...mults,
    summaryChips: chips,
  };
}

export function getCorpsScavengeMultipliers(
  corps: Pick<ArmyCorpsState, 'continentId' | 'targetMapX' | 'targetMapZ' | 'scavengeZoneId'>
): ScavengeYieldMultipliers {
  const byId = getResourceZoneById(corps.scavengeZoneId);
  if (byId) return getZoneScavengeMultipliers(byId);
  if (typeof corps.targetMapX === 'number' && typeof corps.targetMapZ === 'number') {
    return getZoneScavengeMultipliers(
      getResourceZoneAt(corps.continentId, corps.targetMapX, corps.targetMapZ)
    );
  }
  return getZoneScavengeMultipliers(null);
}

/**
 * Generates a readable fallback label for a free-placed pin on the continent.
 */
export function getPlacementLocationLabel(
  continentId: 'water' | 'earth' | 'air',
  x: number,
  z: number,
  zone: ResourceRichnessZone | null,
  nearestSettlementName?: string | null
): string {
  if (zone) return zone.name;
  if (nearestSettlementName) return `Near ${nearestSettlementName}`;
  const contName =
    continentId === 'air' ? 'Aetheris' : continentId === 'earth' ? 'Terravora' : 'Pelagos';
  const compassNS =
    continentId === 'water'
      ? z < -10
        ? 'North'
        : z > 32
        ? 'South'
        : 'Central'
      : continentId === 'earth'
      ? z < 80
        ? 'North'
        : z > 190
        ? 'South'
        : 'Central'
      : z < -375
      ? 'North'
      : z > -245
      ? 'South'
      : 'Central';
  const compassEW =
    continentId === 'water'
      ? x < -55
        ? 'West'
        : x > 15
        ? 'East'
        : ''
      : continentId === 'earth'
      ? x < 245
        ? 'West'
        : x > 395
        ? 'East'
        : ''
      : x < 305
      ? 'West'
      : x > 480
      ? 'East'
      : '';
  const dir = [compassNS, compassEW].filter(Boolean).join(' ');
  return `${dir ? `${dir} ` : ''}${contName} ${continentId === 'air' ? 'Skies' : 'Wilds'}`;
}
