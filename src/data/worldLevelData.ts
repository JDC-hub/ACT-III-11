import type { StageDef } from '../types/game';

export type WorldLevelTier = 1 | 2 | 3 | 4 | 5 | 6;
export type WorldLevelContentCategory =
  | 'story'
  | 'dungeon'
  | 'tower'
  | 'war'
  | 'mercenary'
  | 'overworld'
  | 'exempt';

export interface WorldLevelDisplayInfo {
  tier: WorldLevelTier;
  maxTier: WorldLevelTier;
  roman: string;
  title: string;
  levelRange: string;
  regionLabel: string;
  isLowered: boolean;
  canLower: boolean;
  accentHex: string;
}

interface WorldLevelInternalConfig extends WorldLevelDisplayInfo {
  minHeroLevel: number;
  zoneLevelFloor: number;
  zoneCpFloor: number;
  story: { hp: number; atk: number; def: number; reward: number };
  dungeon: { hp: number; atk: number; def: number; reward: number };
  tower: { hp: number; atk: number; def: number; reward: number };
  war: { hp: number; atk: number; def: number; reward: number };
  overworld: { hp: number; atk: number; def: number; reward: number };
}

/**
 * Tiered World Level definitions (WL 1–6).
 * Numeric multipliers are strictly internal to combat & reward math and must never
 * be rendered in player-facing UI.
 */
const WORLD_LEVEL_CONFIGS: Record<WorldLevelTier, WorldLevelInternalConfig> = {
  1: {
    tier: 1,
    maxTier: 6,
    roman: 'I',
    title: 'Novice Realm',
    levelRange: 'Lv. 1–20',
    regionLabel: 'Prologue & Pelagos',
    isLowered: false,
    canLower: false,
    accentHex: '#38bdf8',
    minHeroLevel: 1,
    zoneLevelFloor: 1,
    zoneCpFloor: 0,
    story: { hp: 1.85, atk: 1.65, def: 1.2, reward: 3.2 },
    dungeon: { hp: 1.55, atk: 1.18, def: 1.12, reward: 2.4 },
    tower: { hp: 1.35, atk: 1.08, def: 1.05, reward: 2.2 },
    war: { hp: 1.4, atk: 1.15, def: 1.15, reward: 2.0 },
    overworld: { hp: 1.55, atk: 1.3, def: 1.15, reward: 2.5 },
  },
  2: {
    tier: 2,
    maxTier: 6,
    roman: 'II',
    title: 'Tidebreaker',
    levelRange: 'Lv. 21–30',
    regionLabel: 'Pelagos Isles',
    isLowered: false,
    canLower: true,
    accentHex: '#22d3ee',
    minHeroLevel: 21,
    zoneLevelFloor: 24,
    zoneCpFloor: 32000,
    story: { hp: 1.65, atk: 1.3, def: 1.18, reward: 3.4 },
    dungeon: { hp: 1.9, atk: 1.36, def: 1.22, reward: 2.8 },
    tower: { hp: 0.72, atk: 0.74, def: 0.82, reward: 2.6 },
    war: { hp: 1.55, atk: 1.2, def: 1.18, reward: 2.6 },
    overworld: { hp: 1.65, atk: 1.28, def: 1.18, reward: 2.8 },
  },
  3: {
    tier: 3,
    maxTier: 6,
    roman: 'III',
    title: 'Ironbound',
    levelRange: 'Lv. 31–55',
    regionLabel: 'Terravora Wastes',
    isLowered: false,
    canLower: true,
    accentHex: '#f59e0b',
    minHeroLevel: 31,
    zoneLevelFloor: 42,
    zoneCpFloor: 145000,
    story: { hp: 1.45, atk: 1.18, def: 1.15, reward: 3.8 },
    dungeon: { hp: 1.85, atk: 1.28, def: 1.22, reward: 3.2 },
    tower: { hp: 0.78, atk: 0.72, def: 0.82, reward: 3.0 },
    war: { hp: 1.5, atk: 1.16, def: 1.18, reward: 3.0 },
    overworld: { hp: 1.55, atk: 1.22, def: 1.2, reward: 3.1 },
  },
  4: {
    tier: 4,
    maxTier: 6,
    roman: 'IV',
    title: 'Sunforge Crucible',
    levelRange: 'Lv. 56–75',
    regionLabel: 'High Terravora',
    isLowered: false,
    canLower: true,
    accentHex: '#f97316',
    minHeroLevel: 56,
    zoneLevelFloor: 68,
    zoneCpFloor: 380000,
    story: { hp: 1.38, atk: 1.15, def: 1.15, reward: 4.2 },
    dungeon: { hp: 1.68, atk: 1.2, def: 1.18, reward: 3.6 },
    tower: { hp: 0.56, atk: 0.62, def: 0.76, reward: 3.4 },
    war: { hp: 1.45, atk: 1.12, def: 1.16, reward: 3.5 },
    overworld: { hp: 1.5, atk: 1.18, def: 1.18, reward: 3.4 },
  },
  5: {
    tier: 5,
    maxTier: 6,
    roman: 'V',
    title: 'Tempest Warden',
    levelRange: 'Lv. 76–95',
    regionLabel: 'Aetheris Reach',
    isLowered: false,
    canLower: true,
    accentHex: '#a78bfa',
    minHeroLevel: 76,
    zoneLevelFloor: 88,
    zoneCpFloor: 3600000,
    story: { hp: 0.52, atk: 0.66, def: 0.78, reward: 4.8 },
    dungeon: { hp: 1.12, atk: 0.9, def: 1.0, reward: 4.4 },
    tower: { hp: 0.54, atk: 0.64, def: 0.76, reward: 4.0 },
    war: { hp: 1.35, atk: 1.06, def: 1.12, reward: 4.2 },
    overworld: { hp: 0.85, atk: 0.82, def: 0.9, reward: 4.0 },
  },
  6: {
    tier: 6,
    maxTier: 6,
    roman: 'VI',
    title: 'Gale Sovereign',
    levelRange: 'Lv. 96–105',
    regionLabel: 'Crown of Aetheris',
    isLowered: false,
    canLower: true,
    accentHex: '#f43f5e',
    minHeroLevel: 96,
    zoneLevelFloor: 102,
    zoneCpFloor: 7600000,
    story: { hp: 0.42, atk: 0.58, def: 0.72, reward: 5.5 },
    dungeon: { hp: 0.92, atk: 0.78, def: 0.92, reward: 5.0 },
    tower: { hp: 0.48, atk: 0.6, def: 0.74, reward: 4.8 },
    war: { hp: 1.3, atk: 1.04, def: 1.1, reward: 4.8 },
    overworld: { hp: 0.78, atk: 0.76, def: 0.86, reward: 4.6 },
  },
};

export const WORLD_LEVEL_ORDER: WorldLevelTier[] = [1, 2, 3, 4, 5, 6];

export function getMaxWorldLevel(heroLevel: number): WorldLevelTier {
  const lv = Math.max(1, Math.floor(heroLevel || 1));
  if (lv >= 96) return 6;
  if (lv >= 76) return 5;
  if (lv >= 56) return 4;
  if (lv >= 31) return 3;
  if (lv >= 21) return 2;
  return 1;
}

export function getEffectiveWorldLevel(
  heroLevel: number,
  worldLevelOffset = 0
): WorldLevelTier {
  const maxTier = getMaxWorldLevel(heroLevel);
  const offset = worldLevelOffset === -1 && maxTier > 1 ? -1 : 0;
  return Math.max(1, maxTier + offset) as WorldLevelTier;
}

/**
 * Safe metadata for World Map & badges. Exposes zero combat multipliers.
 */
export function getWorldLevelDisplay(
  heroLevel: number,
  worldLevelOffset = 0
): WorldLevelDisplayInfo {
  const maxTier = getMaxWorldLevel(heroLevel);
  const tier = getEffectiveWorldLevel(heroLevel, worldLevelOffset);
  const cfg = WORLD_LEVEL_CONFIGS[tier];
  return {
    tier,
    maxTier,
    roman: cfg.roman,
    title: cfg.title,
    levelRange: cfg.levelRange,
    regionLabel: cfg.regionLabel,
    isLowered: tier < maxTier,
    canLower: maxTier > 1,
    accentHex: cfg.accentHex,
  };
}

export function getWorldLevelTierMeta(tier: WorldLevelTier): {
  tier: WorldLevelTier;
  roman: string;
  title: string;
  levelRange: string;
  regionLabel: string;
  accentHex: string;
} {
  const cfg = WORLD_LEVEL_CONFIGS[tier];
  return {
    tier: cfg.tier,
    roman: cfg.roman,
    title: cfg.title,
    levelRange: cfg.levelRange,
    regionLabel: cfg.regionLabel,
    accentHex: cfg.accentHex,
  };
}

export function resolveWorldLevelCategory(stage: StageDef): WorldLevelContentCategory {
  if (
    stage.dungeonDifficulty ||
    stage.isAbyssalAscent ||
    stage.skyPagodaTier ||
    stage.cathedralFloor ||
    stage.minesSubFloor
  ) {
    return 'exempt';
  }
  if (stage.code?.startsWith('WAR ')) return 'war';
  if (stage.mercenaryId) return 'mercenary';
  if (stage.liberateOnClearId || stage.locationId) return 'overworld';
  return 'story';
}

export interface HiddenWorldLevelScaling {
  hpMult: number;
  atkMult: number;
  defMult: number;
  rewardMult: number;
  zoneLevelFloor: number;
  zoneCpFloor: number;
}

/**
 * Hidden Seal-tier escalation for roaming Mercenaries (Copper < Iron < Bronze, I < II < III).
 * Ensures higher Seal contracts remain strictly more dangerous and rewarding than lower Seals
 * even after World Level catch-up lifts earlier regions.
 */
export function getMercenarySealTierMultiplier(code?: string): {
  hp: number;
  atk: number;
  def: number;
  reward: number;
} {
  switch (code) {
    case 'CS-II':
      return { hp: 1.12, atk: 1.09, def: 1.06, reward: 1.12 };
    case 'CS-III':
      return { hp: 1.24, atk: 1.18, def: 1.12, reward: 1.25 };
    case 'IS-I':
      return { hp: 1.45, atk: 1.26, def: 1.2, reward: 1.45 };
    case 'IS-II':
      return { hp: 1.62, atk: 1.36, def: 1.28, reward: 1.62 };
    case 'IS-III':
      return { hp: 1.8, atk: 1.48, def: 1.36, reward: 1.8 };
    case 'BS-I':
      return { hp: 2.05, atk: 1.6, def: 1.42, reward: 2.1 };
    case 'BS-II':
      return { hp: 2.3, atk: 1.74, def: 1.52, reward: 2.36 };
    case 'BS-III':
      return { hp: 2.58, atk: 1.9, def: 1.62, reward: 2.65 };
    case 'CS-I':
    default:
      return { hp: 1.0, atk: 1.0, def: 1.0, reward: 1.0 };
  }
}

/**
 * Internal combat scaling for a given World Level tier & content category.
 * Automatically boosts lagging earlier-act encounters when the player revisits them
 * at higher World Levels so Pelagos/Terravora remain challenging and rewarding.
 * Solo Towers, Gear Dungeons, and Chaos Ascent are strictly exempt.
 */
export function getHiddenWorldLevelScaling(
  tier: WorldLevelTier,
  category: WorldLevelContentCategory,
  stageRecommendedCp?: number,
  stageLevel?: number,
  stageCode?: string
): HiddenWorldLevelScaling {
  if (category === 'exempt') {
    return {
      hpMult: 1,
      atkMult: 1,
      defMult: 1,
      rewardMult: 1,
      zoneLevelFloor: stageLevel ?? 1,
      zoneCpFloor: stageRecommendedCp ?? 0,
    };
  }
  const cfg = WORLD_LEVEL_CONFIGS[tier];
  const base =
    category === 'mercenary'
      ? {
          hp: 1.0 + (tier - 1) * 0.12,
          atk: 1.0 + (tier - 1) * 0.08,
          def: 1.0 + (tier - 1) * 0.07,
          reward: cfg.overworld.reward,
        }
      : cfg[category];

  // Revisit catch-up floor for older regions (e.g. launching Pelagos content or Mercenaries at WL 4–6)
  let catchUpHp = 1;
  let catchUpAtk = 1;
  let catchUpDef = 1;
  const shouldApplyFloor = category === 'overworld' || category === 'war' || category === 'mercenary';

  if (shouldApplyFloor && stageRecommendedCp && stageRecommendedCp > 0 && cfg.zoneCpFloor > stageRecommendedCp) {
    // Smooth capped catch-up ratio so earlier regions feel scaled to your World Level
    // without breaking late-act damage curves.
    const ratio = cfg.zoneCpFloor / Math.max(1000, stageRecommendedCp);
    if (category === 'mercenary') {
      // Gentle catch-up so Copper stays challenging while leaving clear headroom for Iron & Bronze Seals
      catchUpHp = Math.min(18, Math.pow(ratio, 0.58));
      catchUpAtk = Math.min(7.5, Math.pow(ratio, 0.44));
      catchUpDef = Math.min(6.5, Math.pow(ratio, 0.42));
    } else {
      catchUpHp = Math.min(28, Math.pow(ratio, 0.72));
      catchUpAtk = Math.min(10, Math.pow(ratio, 0.56));
      catchUpDef = Math.min(9, Math.pow(ratio, 0.54));
    }
  }

  const sealMult =
    category === 'mercenary'
      ? getMercenarySealTierMultiplier(stageCode)
      : { hp: 1, atk: 1, def: 1, reward: 1 };

  return {
    hpMult: base.hp * catchUpHp * sealMult.hp,
    atkMult: base.atk * catchUpAtk * sealMult.atk,
    defMult: base.def * catchUpDef * sealMult.def,
    rewardMult: base.reward * sealMult.reward,
    zoneLevelFloor: cfg.zoneLevelFloor,
    zoneCpFloor: cfg.zoneCpFloor,
  };
}
