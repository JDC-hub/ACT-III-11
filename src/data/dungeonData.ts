import {
  DungeonDifficulty,
  DungeonId,
  EnemyArchetype,
  EnemyTier,
  EquipSlot,
  GearItem,
  HeroClassId,
  Rarity,
  SkillElement,
  StageDef,
} from '../types/game';
import {
  FROSTCROWN_HARD_STAGE,
  FROSTCROWN_TRIAL_STAGE,
  createGearItem,
  getBestDungeonSetId,
  getEnemyStatsForEncounter,
  rollAetherisDungeonGear,
  rollTerravoraDungeonGear,
} from './gameData';

export type { DungeonDifficulty, DungeonId };
export type DungeonRank = 'S' | 'A' | 'B' | 'C' | 'D';

export interface DungeonBuffTotals {
  atkPct: number;
  defPct: number;
  maxHpPct: number;
  critRate: number;
  critDmg: number;
  lightGainPct: number;
  bossDmgPct: number;
  postBattleHealPct: number;
}

export interface DungeonRelicDef {
  id: string;
  name: string;
  desc: string;
  tag: string;
  color: string;
  apply: (b: DungeonBuffTotals) => DungeonBuffTotals;
}

export interface DungeonEncounterUnit {
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  hpMult: number;
  atkMult: number;
  isBossUnit?: boolean;
  isGeneralBoss?: boolean;
}

export interface DungeonEncounterWave {
  eventTag: string;
  isBossReward: boolean;
  isGeneralBoss?: boolean;
  units: DungeonEncounterUnit[];
}

export type DungeonNodeKind =
  | 'entry'
  | 'elite'
  | 'cache'
  | 'shrine'
  | 'gauntlet'
  | 'vault'
  | 'forge'
  | 'miniboss'
  | 'vanguard'
  | 'altar'
  | 'boss';

export interface DungeonNodeDef {
  id: string;
  stageNum: number; // 1..totalStages
  lane: 'center' | 'top' | 'bottom';
  kind: DungeonNodeKind;
  title: string;
  subtitle: string;
  riskLabel: 'Standard' | 'High Risk' | 'Tactical' | '1st Mini-Boss' | '2nd Mini-Boss' | 'Final Boss';
  healPctOnEnter?: number;
  lightBonusOnEnter?: number;
  offersRelicChoice?: boolean;
  bonusGold: number;
  bonusEssence: number;
  bonusShards: number;
  waves: DungeonEncounterWave[];
  nextNodeIds: string[];
  recommendedBossDebuffPct?: number;
}

export interface DungeonRatingTierDef {
  rank: DungeonRank;
  minClearedStage: number;
  requirementLabel: string;
  title: string;
  color: string;
  borderColor: string;
  bgColor: string;
  ancientChance?: number; // For Act III D4 (Ancient Set Lv.105)
  mythicChance?: number; // For D2/D3 Terravora & Act III D1–D3
  legendaryChance: number; // 0..1 (Frostcrown / D1 Leg Set 1)
  epicChance: number;
  rareChance: number;
  sealChance: number;
  bonusGearChance: number;
  crests: number;
  resourceMult: number;
}

export interface DungeonConfig {
  id: DungeonId;
  title: string;
  shortTitle: string;
  act: 'act1' | 'act2' | 'act3';
  totalStages: number;
  accentColor: string;
  supportsInsane: boolean;
  gearHighlight: string;
  unlockRequirementLabel: string;
  biome: StageDef['biome'];
  defaultElement: SkillElement;
  bossArchetype: EnemyArchetype;
  minibossArchetype: EnemyArchetype;
  cpByDifficulty: Partial<Record<DungeonDifficulty, number>>;
  levelByDifficulty: Partial<Record<DungeonDifficulty, number>>;
  bossNameByDifficulty: Partial<Record<DungeonDifficulty, string>>;
}

export const DUNGEON_CONFIGS: Record<DungeonId, DungeonConfig> = {
  frostcrown: {
    id: 'frostcrown',
    title: 'Frostcrown Spire',
    shortTitle: 'Frostcrown',
    act: 'act1',
    totalStages: 7,
    accentColor: '#38BDF8',
    supportsInsane: false,
    gearHighlight: 'T1 Rare / Epic / Legendary (Lv.30 MAX)',
    unlockRequirementLabel: 'Pelagos Story',
    biome: 'spire',
    defaultElement: 'Void',
    bossArchetype: 'general',
    minibossArchetype: 'rime',
    cpByDifficulty: {
      normal: FROSTCROWN_TRIAL_STAGE.recommendedCp,
      hard: FROSTCROWN_HARD_STAGE.recommendedCp,
    },
    levelByDifficulty: { normal: 15, hard: 22 },
    bossNameByDifficulty: {
      normal: 'Valkor, Void-Warden',
      hard: 'Valkor, Abyssal Void-Warden',
    },
  },
  sun_pyramid: {
    id: 'sun_pyramid',
    title: 'Great Sun-Stone Pyramid',
    shortTitle: 'Sun Pyramid',
    act: 'act2',
    totalStages: 8,
    accentColor: '#FBBF24',
    supportsInsane: false,
    gearHighlight: 'Ironvein (Epic) · Solar Oracle / Khepri Phalanx (Legendary · Lv.38–52)',
    unlockRequirementLabel: 'Clear Gorgewatch Keep (II-4)',
    biome: 'ruins',
    defaultElement: 'Earth',
    bossArchetype: 'golem',
    minibossArchetype: 'cenotaph',
    cpByDifficulty: { normal: 80000, hard: 135000 },
    levelByDifficulty: { normal: 38, hard: 48 },
    bossNameByDifficulty: {
      normal: 'Pharaoh-Golem Khepri',
      hard: 'Pharaoh-Golem Khepri, Awakened',
    },
  },
  jade_fault_sanctum: {
    id: 'jade_fault_sanctum',
    title: 'Jade Fault Sanctum',
    shortTitle: 'Jade Sanctum',
    act: 'act2',
    totalStages: 9,
    accentColor: '#34D399',
    supportsInsane: false,
    gearHighlight: 'Ironvein (Epic) · Verdant Ley-Weaver / Tecton Marshal (Legendary) · Astral-Geode / Slag-Monarch (Mythic Lv.60)',
    unlockRequirementLabel: 'Clear Iron Bastion (II-15)',
    biome: 'shrine',
    defaultElement: 'Void',
    bossArchetype: 'cenotaph',
    minibossArchetype: 'golem',
    cpByDifficulty: { normal: 205000, hard: 260000 },
    levelByDifficulty: { normal: 55, hard: 64 },
    bossNameByDifficulty: {
      normal: 'Jade-Fault Archon Karyx',
      hard: 'Jade-Fault Archon Karyx, Void-Shattered',
    },
  },
  obsidian_sunforge_core: {
    id: 'obsidian_sunforge_core',
    title: 'Obsidian Sunforge Core',
    shortTitle: 'Sunforge Core',
    act: 'act2',
    totalStages: 10,
    accentColor: '#F43F5E',
    supportsInsane: true,
    gearHighlight: 'Ironvein (Epic) · Verdant Ley-Weaver / Tecton Marshal (Legendary) · Helion Eclipse / Solkar Colossus (Mythic Lv.75)',
    unlockRequirementLabel: 'Clear Ironmaw Bastion (II-22)',
    biome: 'ruins',
    defaultElement: 'Ash',
    bossArchetype: 'general',
    minibossArchetype: 'siege',
    cpByDifficulty: { normal: 315000, hard: 370000, insane: 450000 },
    levelByDifficulty: { normal: 68, hard: 72, insane: 75 },
    bossNameByDifficulty: {
      normal: 'Obsidian Sun-Colossus Solkar',
      hard: 'Solkar, Solar Forge-Tyrant',
      insane: 'Solkar, Sovereign of the Sunforge (Insane)',
    },
  },
  aether_cloudspire: {
    id: 'aether_cloudspire',
    title: 'Cloudspire Astrolabe',
    shortTitle: 'Cloudspire (D1)',
    act: 'act3',
    totalStages: 8,
    accentColor: '#38BDF8',
    supportsInsane: true,
    gearHighlight: 'Mythic Set I · Brass-Ring Vanguard / Orrery Sage (Lv.85 LOCKED · Shards)',
    unlockRequirementLabel: 'Liberate Zephyr Haven (Act III Ch.1)',
    biome: 'spire',
    defaultElement: 'Air',
    bossArchetype: 'sentinel',
    minibossArchetype: 'general',
    cpByDifficulty: { normal: 2400000, hard: 3200000, insane: 4100000 },
    levelByDifficulty: { normal: 82, hard: 86, insane: 90 },
    bossNameByDifficulty: {
      normal: 'Celestial Astrolabe Sovereign',
      hard: 'Celestial Astrolabe Sovereign, Awakened',
      insane: 'Celestial Astrolabe Sovereign (Insane)',
    },
  },
  aether_solaris: {
    id: 'aether_solaris',
    title: 'Solaris Sky-Sanctum',
    shortTitle: 'Solaris (D2)',
    act: 'act3',
    totalStages: 9,
    accentColor: '#F59E0B',
    supportsInsane: true,
    gearHighlight: 'Mythic Set II · Noonlight Aegis / Sun-Prism Canticle (Lv.90 LOCKED · Shards)',
    unlockRequirementLabel: 'Clear Cloudspire Citadel (Act III Ch.2)',
    biome: 'shrine',
    defaultElement: 'Light',
    bossArchetype: 'general',
    minibossArchetype: 'sentinel',
    cpByDifficulty: { normal: 3600000, hard: 4400000, insane: 5300000 },
    levelByDifficulty: { normal: 88, hard: 92, insane: 96 },
    bossNameByDifficulty: {
      normal: 'Solaris Dawn-Titan',
      hard: 'Solaris Dawn-Titan, Awakened',
      insane: 'Solaris Dawn-Titan (Insane)',
    },
  },
  aether_tempest: {
    id: 'aether_tempest',
    title: 'Tempest Spire Vault',
    shortTitle: 'Tempest Vault (D3)',
    act: 'act3',
    totalStages: 10,
    accentColor: '#A855F7',
    supportsInsane: true,
    gearHighlight: 'Mythic Set III · Malachai Seraph / Cyclonic Arcanum (Lv.95 LOCKED · Shards)',
    unlockRequirementLabel: 'Clear Solaris Sky-Citadel (Act III Ch.3)',
    biome: 'spire',
    defaultElement: 'Air',
    bossArchetype: 'general',
    minibossArchetype: 'overlord',
    cpByDifficulty: { normal: 4900000, hard: 5800000, insane: 6700000 },
    levelByDifficulty: { normal: 93, hard: 97, insane: 101 },
    bossNameByDifficulty: {
      normal: 'Aether-Seraph Malachai',
      hard: 'Aether-Seraph Malachai, Awakened',
      insane: 'Aether-Seraph Malachai (Insane)',
    },
  },
  aether_zephyria: {
    id: 'aether_zephyria',
    title: 'Crown of Zephyria Citadel',
    shortTitle: 'Zephyria Citadel (D4)',
    act: 'act3',
    totalStages: 10,
    accentColor: '#EF4444',
    supportsInsane: true,
    gearHighlight: 'Ancient Set · Crimson Skysworn / Belfry-Choir (Lv.105 LOCKED · Shards)',
    unlockRequirementLabel: 'Clear Tempest Eyrie (Act III Ch.4)',
    biome: 'spire',
    defaultElement: 'Air',
    bossArchetype: 'overlord',
    minibossArchetype: 'harbinger',
    cpByDifficulty: { normal: 6500000, hard: 7600000, insane: 9000000 },
    levelByDifficulty: { normal: 100, hard: 103, insane: 105 },
    bossNameByDifficulty: {
      normal: 'Zephyria, Ascended Gale-Empress',
      hard: 'Zephyria, Ascended Gale-Empress, Awakened',
      insane: 'Zephyria, Ascended Gale-Empress (Insane)',
    },
  },
};

// Kept for existing Frostcrown references
export const DUNGEON_RATING_TABLES: Record<'normal' | 'hard', DungeonRatingTierDef[]> = {
  normal: [
    {
      rank: 'S',
      minClearedStage: 7,
      requirementLabel: 'Full Clear (Final Boss)',
      title: 'Apex Spire Conqueror',
      color: '#FBBF24',
      borderColor: '#F59E0B',
      bgColor: '#2A1F0B',
      legendaryChance: 0.25,
      epicChance: 0.55,
      rareChance: 0.2,
      sealChance: 0.45,
      bonusGearChance: 0.35,
      crests: 2,
      resourceMult: 1.5,
    },
    {
      rank: 'A',
      minClearedStage: 6,
      requirementLabel: '2nd Mini-Boss (Stage 6)',
      title: 'Valiant Pathfinder',
      color: '#C084FC',
      borderColor: '#A855F7',
      bgColor: '#211330',
      legendaryChance: 0.15,
      epicChance: 0.5,
      rareChance: 0.35,
      sealChance: 0.35,
      bonusGearChance: 0.2,
      crests: 1,
      resourceMult: 1.25,
    },
    {
      rank: 'B',
      minClearedStage: 4,
      requirementLabel: '1st Mini-Boss (Stage 4)',
      title: 'Steady Delver',
      color: '#38BDF8',
      borderColor: '#0EA5E9',
      bgColor: '#0C2133',
      legendaryChance: 0.08,
      epicChance: 0.42,
      rareChance: 0.5,
      sealChance: 0.25,
      bonusGearChance: 0.1,
      crests: 1,
      resourceMult: 1.0,
    },
    {
      rank: 'C',
      minClearedStage: 3,
      requirementLabel: 'Inner Wing (Stage 3)',
      title: 'Cautious Raider',
      color: '#34D399',
      borderColor: '#10B981',
      bgColor: '#0B241C',
      legendaryChance: 0.03,
      epicChance: 0.3,
      rareChance: 0.67,
      sealChance: 0.15,
      bonusGearChance: 0,
      crests: 1,
      resourceMult: 0.85,
    },
    {
      rank: 'D',
      minClearedStage: 1,
      requirementLabel: 'Outer Gate (Stages 1–2)',
      title: 'Battered Survivor',
      color: '#94A3B8',
      borderColor: '#64748B',
      bgColor: '#171E2B',
      legendaryChance: 0.01,
      epicChance: 0.19,
      rareChance: 0.8,
      sealChance: 0.08,
      bonusGearChance: 0,
      crests: 1,
      resourceMult: 0.7,
    },
  ],
  hard: [
    {
      rank: 'S',
      minClearedStage: 7,
      requirementLabel: 'Full Clear (Final Boss)',
      title: 'Abyssal Sovereign',
      color: '#FBBF24',
      borderColor: '#F59E0B',
      bgColor: '#2A1F0B',
      legendaryChance: 0.6,
      epicChance: 0.35,
      rareChance: 0.05,
      sealChance: 0.75,
      bonusGearChance: 0.5,
      crests: 3,
      resourceMult: 1.6,
    },
    {
      rank: 'A',
      minClearedStage: 6,
      requirementLabel: '2nd Mini-Boss (Stage 6)',
      title: 'Rimebreaker Elite',
      color: '#E879F9',
      borderColor: '#D946EF',
      bgColor: '#2A1230',
      legendaryChance: 0.42,
      epicChance: 0.43,
      rareChance: 0.15,
      sealChance: 0.6,
      bonusGearChance: 0.3,
      crests: 2,
      resourceMult: 1.35,
    },
    {
      rank: 'B',
      minClearedStage: 4,
      requirementLabel: '1st Mini-Boss (Stage 4)',
      title: 'Spire Challenger',
      color: '#38BDF8',
      borderColor: '#0EA5E9',
      bgColor: '#0C2133',
      legendaryChance: 0.25,
      epicChance: 0.5,
      rareChance: 0.25,
      sealChance: 0.45,
      bonusGearChance: 0.15,
      crests: 2,
      resourceMult: 1.1,
    },
    {
      rank: 'C',
      minClearedStage: 3,
      requirementLabel: 'Inner Wing (Stage 3)',
      title: 'Enduring Vanguard',
      color: '#34D399',
      borderColor: '#10B981',
      bgColor: '#0B241C',
      legendaryChance: 0.12,
      epicChance: 0.48,
      rareChance: 0.4,
      sealChance: 0.3,
      bonusGearChance: 0,
      crests: 1,
      resourceMult: 0.9,
    },
    {
      rank: 'D',
      minClearedStage: 1,
      requirementLabel: 'Outer Gate (Stages 1–2)',
      title: 'Scarred Victor',
      color: '#94A3B8',
      borderColor: '#64748B',
      bgColor: '#171E2B',
      legendaryChance: 0.05,
      epicChance: 0.35,
      rareChance: 0.6,
      sealChance: 0.15,
      bonusGearChance: 0,
      crests: 1,
      resourceMult: 0.75,
    },
  ],
};

export function getDungeonRatingTable(
  dungeonId: DungeonId,
  difficulty: DungeonDifficulty
): DungeonRatingTierDef[] {
  if (dungeonId === 'frostcrown') {
    return DUNGEON_RATING_TABLES[difficulty === 'hard' ? 'hard' : 'normal'];
  }

  const isHard = difficulty === 'hard';
  const isInsane = difficulty === 'insane';

  if (
    dungeonId === 'aether_cloudspire' ||
    dungeonId === 'aether_solaris' ||
    dungeonId === 'aether_tempest' ||
    dungeonId === 'aether_zephyria'
  ) {
    const isAncient = dungeonId === 'aether_zephyria';
    const totalStages = DUNGEON_CONFIGS[dungeonId].totalStages;
    const prefix =
      dungeonId === 'aether_cloudspire'
        ? 'Cloudspire'
        : dungeonId === 'aether_solaris'
        ? 'Solaris'
        : dungeonId === 'aether_tempest'
        ? 'Tempest'
        : 'Zephyria';
    return [
      {
        rank: 'S',
        minClearedStage: totalStages,
        requirementLabel: `Full Clear (Stage ${totalStages} Boss)`,
        title: isAncient ? 'Crimson Gale Sovereign' : `${prefix} Mythic Sovereign`,
        color: isAncient ? '#EF4444' : '#FBBF24',
        borderColor: isAncient ? '#DC2626' : '#F59E0B',
        bgColor: isAncient ? '#2B0B11' : '#2A1F0B',
        ancientChance: isAncient ? 1.0 : undefined,
        mythicChance: isAncient ? undefined : 1.0,
        legendaryChance: 0,
        epicChance: 0,
        rareChance: 0,
        sealChance: isInsane ? 1.0 : isHard ? 0.85 : 0.6,
        bonusGearChance: isAncient ? 0 : isInsane ? 0.3 : isHard ? 0.2 : 0.1,
        crests: 0,
        resourceMult: isInsane ? 2.4 : isHard ? 1.95 : 1.65,
      },
      {
        rank: 'A',
        minClearedStage: totalStages - 1,
        requirementLabel: `2nd Mini-Boss (Stage ${totalStages - 1})`,
        title: `${prefix} Sky Champion`,
        color: '#C084FC',
        borderColor: '#A855F7',
        bgColor: '#211330',
        ancientChance: isAncient ? 1.0 : undefined,
        mythicChance: isAncient ? undefined : 1.0,
        legendaryChance: 0,
        epicChance: 0,
        rareChance: 0,
        sealChance: isInsane ? 0.85 : isHard ? 0.65 : 0.45,
        bonusGearChance: isAncient ? 0 : isInsane ? 0.15 : isHard ? 0.1 : 0.05,
        crests: 0,
        resourceMult: isInsane ? 1.95 : isHard ? 1.6 : 1.35,
      },
      {
        rank: 'B',
        minClearedStage: 4,
        requirementLabel: '1st Mini-Boss (Stage 4)',
        title: `${prefix} Delver`,
        color: '#38BDF8',
        borderColor: '#0EA5E9',
        bgColor: '#0C2133',
        ancientChance: isAncient ? 1.0 : undefined,
        mythicChance: isAncient ? undefined : 1.0,
        legendaryChance: 0,
        epicChance: 0,
        rareChance: 0,
        sealChance: isInsane ? 0.65 : isHard ? 0.45 : 0.3,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isInsane ? 1.6 : isHard ? 1.3 : 1.1,
      },
      {
        rank: 'C',
        minClearedStage: 3,
        requirementLabel: 'Inner Wing (Stage 3)',
        title: `${prefix} Raider`,
        color: '#34D399',
        borderColor: '#10B981',
        bgColor: '#0B241C',
        ancientChance: isAncient ? 1.0 : undefined,
        mythicChance: isAncient ? undefined : 1.0,
        legendaryChance: 0,
        epicChance: 0,
        rareChance: 0,
        sealChance: isInsane ? 0.45 : isHard ? 0.3 : 0.18,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isInsane ? 1.3 : isHard ? 1.05 : 0.9,
      },
      {
        rank: 'D',
        minClearedStage: 1,
        requirementLabel: 'Outer Gate (Stages 1–2)',
        title: `${prefix} Survivor`,
        color: '#94A3B8',
        borderColor: '#64748B',
        bgColor: '#171E2B',
        ancientChance: isAncient ? 1.0 : undefined,
        mythicChance: isAncient ? undefined : 1.0,
        legendaryChance: 0,
        epicChance: 0,
        rareChance: 0,
        sealChance: isInsane ? 0.25 : isHard ? 0.15 : 0.08,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isInsane ? 1.05 : isHard ? 0.85 : 0.72,
      },
    ];
  }

  if (dungeonId === 'sun_pyramid') {
    // 8 Stages: Ironvein (Epic) + Solar Oracle / Khepri Phalanx (Legendary, Lv.38-52) — Zero Rare
    return [
      {
        rank: 'S',
        minClearedStage: 8,
        requirementLabel: 'Full Clear (Stage 8 Boss)',
        title: 'Solar Pyramid Sovereign',
        color: '#FBBF24',
        borderColor: '#F59E0B',
        bgColor: '#2A1F0B',
        legendaryChance: isHard ? 0.65 : 0.32,
        epicChance: isHard ? 0.35 : 0.68,
        rareChance: 0,
        sealChance: isHard ? 0.8 : 0.45,
        bonusGearChance: isHard ? 0.5 : 0.35,
        crests: 0,
        resourceMult: isHard ? 1.65 : 1.5,
      },
      {
        rank: 'A',
        minClearedStage: 7,
        requirementLabel: '2nd Mini-Boss (Stage 7)',
        title: 'Sun-Stone Pathfinder',
        color: '#C084FC',
        borderColor: '#A855F7',
        bgColor: '#211330',
        legendaryChance: isHard ? 0.48 : 0.22,
        epicChance: isHard ? 0.52 : 0.78,
        rareChance: 0,
        sealChance: isHard ? 0.6 : 0.35,
        bonusGearChance: isHard ? 0.3 : 0.2,
        crests: 0,
        resourceMult: isHard ? 1.35 : 1.25,
      },
      {
        rank: 'B',
        minClearedStage: 4,
        requirementLabel: '1st Mini-Boss (Stage 4)',
        title: 'Pyramid Delver',
        color: '#38BDF8',
        borderColor: '#0EA5E9',
        bgColor: '#0C2133',
        legendaryChance: isHard ? 0.32 : 0.15,
        epicChance: isHard ? 0.68 : 0.85,
        rareChance: 0,
        sealChance: isHard ? 0.45 : 0.25,
        bonusGearChance: isHard ? 0.15 : 0.1,
        crests: 0,
        resourceMult: isHard ? 1.15 : 1.0,
      },
      {
        rank: 'C',
        minClearedStage: 3,
        requirementLabel: 'Inner Chamber (Stage 3)',
        title: 'Tomb Raider',
        color: '#34D399',
        borderColor: '#10B981',
        bgColor: '#0B241C',
        legendaryChance: isHard ? 0.22 : 0.1,
        epicChance: isHard ? 0.78 : 0.9,
        rareChance: 0,
        sealChance: isHard ? 0.3 : 0.15,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isHard ? 0.9 : 0.85,
      },
      {
        rank: 'D',
        minClearedStage: 1,
        requirementLabel: 'Causeway (Stages 1–2)',
        title: 'Sandstorm Survivor',
        color: '#94A3B8',
        borderColor: '#64748B',
        bgColor: '#171E2B',
        legendaryChance: isHard ? 0.14 : 0.05,
        epicChance: isHard ? 0.86 : 0.95,
        rareChance: 0,
        sealChance: isHard ? 0.15 : 0.08,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isHard ? 0.75 : 0.7,
      },
    ];
  }

  if (dungeonId === 'jade_fault_sanctum') {
    // 9 Stages: Ironvein (Epic) + Verdant Ley-Weaver / Tecton Marshal (Legendary) + Astral-Geode / Slag-Monarch (Mythic Lv.60) — Zero Rare
    return [
      {
        rank: 'S',
        minClearedStage: 9,
        requirementLabel: 'Full Clear (Stage 9 Boss)',
        title: 'Sanctum Geode Sovereign',
        color: '#FBBF24',
        borderColor: '#F59E0B',
        bgColor: '#2A1F0B',
        mythicChance: isHard ? 0.45 : 0.22,
        legendaryChance: isHard ? 0.4 : 0.36,
        epicChance: isHard ? 0.15 : 0.42,
        rareChance: 0,
        sealChance: isHard ? 0.85 : 0.5,
        bonusGearChance: isHard ? 0.55 : 0.35,
        crests: 0,
        resourceMult: isHard ? 1.7 : 1.5,
      },
      {
        rank: 'A',
        minClearedStage: 8,
        requirementLabel: '2nd Mini-Boss (Stage 8)',
        title: 'Jade Fault Breaker',
        color: '#C084FC',
        borderColor: '#A855F7',
        bgColor: '#211330',
        mythicChance: isHard ? 0.3 : 0.14,
        legendaryChance: isHard ? 0.38 : 0.28,
        epicChance: isHard ? 0.32 : 0.58,
        rareChance: 0,
        sealChance: isHard ? 0.65 : 0.38,
        bonusGearChance: isHard ? 0.32 : 0.2,
        crests: 0,
        resourceMult: isHard ? 1.4 : 1.25,
      },
      {
        rank: 'B',
        minClearedStage: 4,
        requirementLabel: '1st Mini-Boss (Stage 4)',
        title: 'Crystal Vault Seeker',
        color: '#38BDF8',
        borderColor: '#0EA5E9',
        bgColor: '#0C2133',
        mythicChance: isHard ? 0.18 : 0.07,
        legendaryChance: isHard ? 0.3 : 0.2,
        epicChance: isHard ? 0.52 : 0.73,
        rareChance: 0,
        sealChance: isHard ? 0.45 : 0.25,
        bonusGearChance: isHard ? 0.16 : 0.1,
        crests: 0,
        resourceMult: isHard ? 1.15 : 1.0,
      },
      {
        rank: 'C',
        minClearedStage: 3,
        requirementLabel: 'Fault Gallery (Stage 3)',
        title: 'Rift Explorer',
        color: '#34D399',
        borderColor: '#10B981',
        bgColor: '#0B241C',
        mythicChance: isHard ? 0.08 : 0.03,
        legendaryChance: isHard ? 0.22 : 0.12,
        epicChance: isHard ? 0.7 : 0.85,
        rareChance: 0,
        sealChance: isHard ? 0.3 : 0.15,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isHard ? 0.92 : 0.85,
      },
      {
        rank: 'D',
        minClearedStage: 1,
        requirementLabel: 'Rift Threshold (Stages 1–2)',
        title: 'Fault Survivor',
        color: '#94A3B8',
        borderColor: '#64748B',
        bgColor: '#171E2B',
        mythicChance: isHard ? 0.03 : 0.01,
        legendaryChance: isHard ? 0.14 : 0.06,
        epicChance: isHard ? 0.83 : 0.93,
        rareChance: 0,
        sealChance: isHard ? 0.15 : 0.08,
        bonusGearChance: 0,
        crests: 0,
        resourceMult: isHard ? 0.75 : 0.7,
      },
    ];
  }

  // Dungeon 3: Obsidian Sunforge Core (10 Stages · Ironvein Epic + Verdant Ley-Weaver / Tecton Marshal Legendary + Helion Eclipse / Solkar Colossus Mythic Lv.75, 100% Mythic on Insane S)
  return [
    {
      rank: 'S',
      minClearedStage: 10,
      requirementLabel: 'Full Clear (Stage 10 Boss)',
      title: isInsane ? 'Sunforged Mythic Sovereign' : 'Obsidian Forge Conqueror',
      color: isInsane ? '#F43F5E' : '#FBBF24',
      borderColor: isInsane ? '#E11D48' : '#F59E0B',
      bgColor: isInsane ? '#2A0B14' : '#2A1F0B',
      mythicChance: isInsane ? 1.0 : isHard ? 0.25 : 0.08,
      legendaryChance: isInsane ? 0 : isHard ? 0.55 : 0.52,
      epicChance: isInsane ? 0 : isHard ? 0.2 : 0.4,
      rareChance: 0,
      sealChance: isInsane ? 1.0 : isHard ? 0.9 : 0.55,
      bonusGearChance: isInsane ? 0.65 : isHard ? 0.55 : 0.38,
      crests: 0,
      resourceMult: isInsane ? 2.15 : isHard ? 1.75 : 1.55,
    },
    {
      rank: 'A',
      minClearedStage: 9,
      requirementLabel: '2nd Mini-Boss (Stage 9)',
      title: isInsane ? 'Insane Caldera Champion' : 'Sunforge Vanguard',
      color: '#C084FC',
      borderColor: '#A855F7',
      bgColor: '#211330',
      mythicChance: isInsane ? 0.85 : isHard ? 0.16 : 0.05,
      legendaryChance: isInsane ? 0.15 : isHard ? 0.52 : 0.4,
      epicChance: isInsane ? 0 : isHard ? 0.32 : 0.55,
      rareChance: 0,
      sealChance: isInsane ? 0.9 : isHard ? 0.7 : 0.4,
      bonusGearChance: isInsane ? 0.45 : isHard ? 0.35 : 0.22,
      crests: 0,
      resourceMult: isInsane ? 1.75 : isHard ? 1.45 : 1.28,
    },
    {
      rank: 'B',
      minClearedStage: 4,
      requirementLabel: '1st Mini-Boss (Stage 4)',
      title: 'Basalt Core Delver',
      color: '#38BDF8',
      borderColor: '#0EA5E9',
      bgColor: '#0C2133',
      mythicChance: isInsane ? 0.55 : isHard ? 0.08 : 0.02,
      legendaryChance: isInsane ? 0.35 : isHard ? 0.42 : 0.3,
      epicChance: isInsane ? 0.1 : isHard ? 0.5 : 0.68,
      rareChance: 0,
      sealChance: isInsane ? 0.75 : isHard ? 0.5 : 0.28,
      bonusGearChance: isInsane ? 0.25 : isHard ? 0.18 : 0.12,
      crests: 0,
      resourceMult: isInsane ? 1.45 : isHard ? 1.2 : 1.05,
    },
    {
      rank: 'C',
      minClearedStage: 3,
      requirementLabel: 'Inner Foundry (Stage 3)',
      title: 'Caldera Raider',
      color: '#34D399',
      borderColor: '#10B981',
      bgColor: '#0B241C',
      mythicChance: isInsane ? 0.3 : isHard ? 0.03 : 0.01,
      legendaryChance: isInsane ? 0.45 : isHard ? 0.32 : 0.2,
      epicChance: isInsane ? 0.25 : isHard ? 0.65 : 0.79,
      rareChance: 0,
      sealChance: isInsane ? 0.5 : isHard ? 0.32 : 0.18,
      bonusGearChance: 0,
      crests: 0,
      resourceMult: isInsane ? 1.2 : isHard ? 0.95 : 0.88,
    },
    {
      rank: 'D',
      minClearedStage: 1,
      requirementLabel: 'Caldera Gate (Stages 1–2)',
      title: 'Cinder Survivor',
      color: '#94A3B8',
      borderColor: '#64748B',
      bgColor: '#171E2B',
      mythicChance: isInsane ? 0.12 : isHard ? 0.01 : 0,
      legendaryChance: isInsane ? 0.38 : isHard ? 0.22 : 0.12,
      epicChance: isInsane ? 0.5 : isHard ? 0.77 : 0.88,
      rareChance: 0,
      sealChance: isInsane ? 0.3 : isHard ? 0.18 : 0.1,
      bonusGearChance: 0,
      crests: 0,
      resourceMult: isInsane ? 0.95 : isHard ? 0.78 : 0.72,
    },
  ];
}

export const INITIAL_DUNGEON_BUFFS: DungeonBuffTotals = {
  atkPct: 0,
  defPct: 0,
  maxHpPct: 0,
  critRate: 0,
  critDmg: 0,
  lightGainPct: 0,
  bossDmgPct: 0,
  postBattleHealPct: 0,
};

export const DUNGEON_RELICS: DungeonRelicDef[] = [
  {
    id: 'shatter_edge',
    name: 'Shatter Edge',
    desc: '+18% Hero ATK for the rest of this dungeon run.',
    tag: 'Offense',
    color: '#F97316',
    apply: (b) => ({ ...b, atkPct: b.atkPct + 18 }),
  },
  {
    id: 'solar_prism',
    name: 'Solar Prism',
    desc: '+12% Crit Rate and +25% Crit DMG.',
    tag: 'Precision',
    color: '#FBBF24',
    apply: (b) => ({ ...b, critRate: b.critRate + 12, critDmg: b.critDmg + 25 }),
  },
  {
    id: 'glacial_ward',
    name: 'Glacial Ward',
    desc: '+22% DEF and +18% Max HP.',
    tag: 'Defense',
    color: '#38BDF8',
    apply: (b) => ({ ...b, defPct: b.defPct + 22, maxHpPct: b.maxHpPct + 18 }),
  },
  {
    id: 'luminous_core',
    name: 'Luminous Core',
    desc: '+40% Light Charge gain on Strikes, Skills & Guard.',
    tag: 'Ultimate',
    color: '#FACC15',
    apply: (b) => ({ ...b, lightGainPct: b.lightGainPct + 40 }),
  },
  {
    id: 'bossbane_sigil',
    name: 'Bossbane Sigil',
    desc: '+28% Damage dealt against Mini-Bosses and Bosses.',
    tag: 'Slayer',
    color: '#F43F5E',
    apply: (b) => ({ ...b, bossDmgPct: b.bossDmgPct + 28 }),
  },
  {
    id: 'vampiric_rune',
    name: 'Vitality Conduit',
    desc: 'Recover +14% Max HP after clearing each stage.',
    tag: 'Sustain',
    color: '#34D399',
    apply: (b) => ({ ...b, postBattleHealPct: b.postBattleHealPct + 14 }),
  },
];

export function getDungeonBaseStage(
  difficulty: DungeonDifficulty,
  dungeonId: DungeonId = 'frostcrown'
): StageDef {
  if (dungeonId === 'frostcrown') {
    const baseFrost = difficulty === 'hard' ? FROSTCROWN_HARD_STAGE : FROSTCROWN_TRIAL_STAGE;
    const frostHpMult = difficulty === 'hard' ? 1.55 : 1.25;
    const frostAtkMult = difficulty === 'hard' ? 1.35 : 1.15;
    return {
      ...baseFrost,
      enemyHp: Math.round(baseFrost.enemyHp * frostHpMult),
      enemyAtk: Math.round(baseFrost.enemyAtk * frostAtkMult),
    };
  }
  const cfg = DUNGEON_CONFIGS[dungeonId];
  const cp = cfg.cpByDifficulty[difficulty] ?? cfg.cpByDifficulty.normal ?? 80000;
  const enemyLevel = cfg.levelByDifficulty[difficulty] ?? cfg.levelByDifficulty.normal ?? 38;
  const stats = getEnemyStatsForEncounter(enemyLevel, cp, 'regular');
  // Ongoing repeatable dungeon difficulty curve (keeps Story Mode clearable solo while making
  // Hard/Insane dungeons true multi-week progression walls).
  const ongoingHpMult = difficulty === 'insane' ? 1.82 : difficulty === 'hard' ? 1.52 : 1.28;
  const ongoingAtkMult = difficulty === 'insane' ? 1.55 : difficulty === 'hard' ? 1.35 : 1.18;
  const bossName = cfg.bossNameByDifficulty[difficulty] ?? cfg.bossNameByDifficulty.normal ?? cfg.title;
  const diffLabel = difficulty === 'insane' ? 'Insane' : difficulty === 'hard' ? 'Hard' : 'Normal';
  const mainElement: SkillElement | 'Chaos' =
    difficulty === 'insane'
      ? 'Chaos'
      : difficulty === 'hard' && dungeonId !== 'sun_pyramid'
      ? 'Void'
      : cfg.defaultElement;

  const isAct3 = cfg.act === 'act3';
  const stageIdMap: Record<Exclude<DungeonId, 'frostcrown'>, number> = {
    sun_pyramid: 301,
    jade_fault_sanctum: 302,
    obsidian_sunforge_core: 303,
    aether_cloudspire: 401,
    aether_solaris: 402,
    aether_tempest: 403,
    aether_zephyria: 404,
  };
  const codeMap: Record<Exclude<DungeonId, 'frostcrown'>, string> = {
    sun_pyramid: 'PYR',
    jade_fault_sanctum: 'JADE',
    obsidian_sunforge_core: 'SUNF',
    aether_cloudspire: 'CLD',
    aether_solaris: 'SOL',
    aether_tempest: 'TMP',
    aether_zephyria: 'ZEP',
  };
  const enemyRoster: Record<Exclude<DungeonId, 'frostcrown'>, { e: string; el: string; mb: string }> = {
    sun_pyramid: { e: 'Clay-Shield Militia', el: 'Terracotta Halberdier', mb: 'Gorge Warden' },
    jade_fault_sanctum: { e: 'Null-Quartz Thrall', el: 'Obsidian Rift-Cenotaph', mb: 'Blight-Root Colossal' },
    obsidian_sunforge_core: { e: 'Slag-Cinder Raider', el: 'Smelter Forgemaster', mb: 'Smelter Commander' },
    aether_cloudspire: { e: 'Astrolabe Automaton', el: 'Star-Ring Sentinel', mb: 'Cloud-Warden Archon' },
    aether_solaris: { e: 'Dawn-Lance Acolyte', el: 'Sun-Prism Templar', mb: 'Solaris Praetor' },
    aether_tempest: { e: 'Squall-Wing Zealot', el: 'Vortex Herald', mb: 'Storm-Seraph Vanguard' },
    aether_zephyria: { e: 'Gale-Choir Wraith', el: 'Crimson Wind-Inquisitor', mb: 'Eye-of-Storm Arbitrator' },
  };
  const roster = enemyRoster[dungeonId];

  return {
    id: stageIdMap[dungeonId],
    code: codeMap[dungeonId],
    name: cfg.title,
    actLabel: diffLabel,
    chapterTitle: `${cfg.title} · ${diffLabel}`,
    continentId: isAct3 ? 'air' : 'earth',
    locationId: dungeonId,
    biome: cfg.biome,
    element: cfg.defaultElement,
    enemyLevel,
    allowExceedActCap: difficulty === 'insane' || isAct3,
    recommendedCp: cp,
    liberateOnClearId: dungeonId,
    dungeonDifficulty: difficulty,
    enemyName: roster.e,
    enemyElement: cfg.defaultElement,
    enemyArchetype: isAct3 ? 'sentinel' : 'sentinel',
    eliteName: roster.el,
    eliteElement: mainElement === 'Chaos' ? (isAct3 ? 'Air' : 'Ash') : mainElement,
    eliteArchetype: cfg.minibossArchetype,
    minibossName: roster.mb,
    minibossElement: cfg.defaultElement,
    minibossArchetype: cfg.minibossArchetype,
    bossName,
    bossElement: mainElement === 'Chaos' ? 'Chaos' : cfg.defaultElement,
    bossTier: dungeonId === 'aether_zephyria' ? 'continent_boss' : 'boss',
    bossArchetype: cfg.bossArchetype,
    isGeneralBoss: true,
    enemyHp: Math.round(stats.hp * ongoingHpMult),
    enemyAtk: Math.round(stats.atk * ongoingAtkMult),
    goldReward: Math.round(cp * (isAct3 ? 0.065 : 0.022)),
    expReward: Math.round(cp * (isAct3 ? 0.045 : 0.068)),
    shardReward: difficulty === 'insane' ? (isAct3 ? 46 : 34) : difficulty === 'hard' ? (isAct3 ? 34 : 24) : isAct3 ? 24 : 16,
    woodReward: 0,
    stoneReward: difficulty === 'insane' ? 32 : difficulty === 'hard' ? 24 : 16,
  };
}

function buildFrostcrownNodes(difficulty: DungeonDifficulty): DungeonNodeDef[] {
  const base = getDungeonBaseStage(difficulty, 'frostcrown');
  const isHard = difficulty === 'hard';
  const mainEl: SkillElement | 'Chaos' = isHard ? 'Chaos' : 'Void';
  const secEl: SkillElement | 'Chaos' = 'Void';

  const regName = 'Rime-Bound Sentinel';
  const storyRegA = 'Frostveil Sentry';
  const storyRegB = 'Fjord Hollow-Shade';
  const eliteName = 'Frostveil Spellblade';
  const dungeonElite = 'Rime-Forged Sentinel';
  const firstMiniName = 'Rime-Shade Brute';
  const secondMiniNameA = 'Bridgebreaker Orc';
  const secondMiniNameB = 'Rime-Tide Executioner';
  const bossName = base.bossName;

  return [
    {
      id: 'n1_entry',
      stageNum: 1,
      lane: 'center',
      kind: 'entry',
      title: 'Spire Outer Gate',
      subtitle: 'Breach the outer Frostcrown sentry line.',
      riskLabel: 'Standard',
      bonusGold: isHard ? 90 : 50,
      bonusEssence: isHard ? 3 : 2,
      bonusShards: 1,
      nextNodeIds: ['n2_elite', 'n2_cache', 'n2_shrine'],
      waves: [
        {
          eventTag: 'Gate Sentries',
          isBossReward: false,
          units: [
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.42, atkMult: 0.46 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.36, atkMult: 0.42 },
            { name: storyRegB, tier: 'regular', archetype: 'thrall', element: 'Shadow', hpMult: 0.38, atkMult: 0.44 },
          ],
        },
        {
          eventTag: 'Gatekeeper Elite',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.72, atkMult: 0.74 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.36, atkMult: 0.42 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.34, atkMult: 0.4 },
          ],
        },
      ],
    },
    {
      id: 'n2_elite',
      stageNum: 2,
      lane: 'top',
      kind: 'elite',
      title: 'Rimeblade Ambush',
      subtitle: 'High-Risk Gear Spoils · Relic Boon & extra Star Shards.',
      riskLabel: 'High Risk',
      offersRelicChoice: true,
      bonusGold: isHard ? 140 : 80,
      bonusEssence: isHard ? 5 : 3,
      bonusShards: 2,
      nextNodeIds: ['n3_gauntlet', 'n3_vault', 'n3_forge'],
      waves: [
        {
          eventTag: 'Rimeblade Vanguard',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.78, atkMult: 0.76 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.42, atkMult: 0.46 },
            { name: storyRegB, tier: 'regular', archetype: 'thrall', element: 'Shadow', hpMult: 0.36, atkMult: 0.44 },
          ],
        },
        {
          eventTag: 'Twin Spellblades',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.84, atkMult: 0.8 },
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: mainEl, hpMult: 0.76, atkMult: 0.76 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.36, atkMult: 0.44 },
          ],
        },
      ],
    },
    {
      id: 'n2_cache',
      stageNum: 2,
      lane: 'center',
      kind: 'cache',
      title: 'Glacial Supply Depot',
      subtitle: 'Balanced patrol · Extra Gold, Essence & +20% Light.',
      riskLabel: 'Standard',
      lightBonusOnEnter: 20,
      bonusGold: isHard ? 165 : 100,
      bonusEssence: isHard ? 6 : 4,
      bonusShards: 2,
      nextNodeIds: ['n3_gauntlet', 'n3_vault', 'n3_forge'],
      waves: [
        {
          eventTag: 'Depot Raiders',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: mainEl, hpMult: 0.74, atkMult: 0.72 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.4, atkMult: 0.44 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.36, atkMult: 0.42 },
          ],
        },
      ],
    },
    {
      id: 'n2_shrine',
      stageNum: 2,
      lane: 'bottom',
      kind: 'shrine',
      title: 'Frozen Wayshrine',
      subtitle: 'Shorter patrol · Heal 25% HP & choose Relic.',
      riskLabel: 'Tactical',
      healPctOnEnter: 25,
      offersRelicChoice: true,
      bonusGold: isHard ? 95 : 55,
      bonusEssence: isHard ? 3 : 2,
      bonusShards: 1,
      nextNodeIds: ['n3_gauntlet', 'n3_vault', 'n3_forge'],
      waves: [
        {
          eventTag: 'Shrine Wardens',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: secEl, hpMult: 0.66, atkMult: 0.68 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.36, atkMult: 0.42 },
            { name: storyRegB, tier: 'regular', archetype: 'thrall', element: 'Shadow', hpMult: 0.34, atkMult: 0.4 },
          ],
        },
      ],
    },
    {
      id: 'n3_gauntlet',
      stageNum: 3,
      lane: 'top',
      kind: 'gauntlet',
      title: 'Shattered Armory',
      subtitle: 'High-Risk Gear Spoils · Heavy siege waves & Shards.',
      riskLabel: 'High Risk',
      bonusGold: isHard ? 150 : 90,
      bonusEssence: isHard ? 6 : 4,
      bonusShards: 3,
      nextNodeIds: ['n4_miniboss'],
      waves: [
        {
          eventTag: 'Ironclad Line',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: mainEl, hpMult: 0.85, atkMult: 0.78 },
            { name: 'Fordland Marauder', tier: 'regular', archetype: 'siege', element: 'Shadow', hpMult: 0.44, atkMult: 0.48 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.38, atkMult: 0.46 },
          ],
        },
        {
          eventTag: 'Armory Champions',
          isBossReward: false,
          units: [
            { name: 'Iron-Prow Enforcer', tier: 'elite', archetype: 'siege', element: 'Ash', hpMult: 0.9, atkMult: 0.84 },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: secEl, hpMult: 0.72, atkMult: 0.76 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.38, atkMult: 0.46 },
          ],
        },
      ],
    },
    {
      id: 'n3_vault',
      stageNum: 3,
      lane: 'center',
      kind: 'vault',
      title: 'Frostbound Reliquary',
      subtitle: 'Claim a Relic Boon & +25% Light before 1st Mini-Boss.',
      riskLabel: 'Standard',
      lightBonusOnEnter: 25,
      offersRelicChoice: true,
      bonusGold: isHard ? 130 : 80,
      bonusEssence: isHard ? 5 : 3,
      bonusShards: 2,
      nextNodeIds: ['n4_miniboss'],
      waves: [
        {
          eventTag: 'Reliquary Guard',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.8, atkMult: 0.76 },
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: secEl, hpMult: 0.7, atkMult: 0.72 },
            { name: storyRegB, tier: 'regular', archetype: 'thrall', element: 'Shadow', hpMult: 0.36, atkMult: 0.42 },
          ],
        },
      ],
    },
    {
      id: 'n3_forge',
      stageNum: 3,
      lane: 'bottom',
      kind: 'forge',
      title: 'Rime-Touched Forge',
      subtitle: 'Heal 40% HP & gain +35% Light before 1st Mini-Boss.',
      riskLabel: 'Tactical',
      healPctOnEnter: 40,
      lightBonusOnEnter: 35,
      bonusGold: isHard ? 105 : 65,
      bonusEssence: isHard ? 4 : 2,
      bonusShards: 1,
      nextNodeIds: ['n4_miniboss'],
      waves: [
        {
          eventTag: 'Forge Construct',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: secEl, hpMult: 0.76, atkMult: 0.72 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.38, atkMult: 0.44 },
          ],
        },
      ],
    },
    {
      id: 'n4_miniboss',
      stageNum: 4,
      lane: 'center',
      kind: 'miniboss',
      title: firstMiniName,
      subtitle: '1st Mini-Boss · Clear for Rank B & Relic Boon.',
      riskLabel: '1st Mini-Boss',
      offersRelicChoice: true,
      bonusGold: isHard ? 240 : 140,
      bonusEssence: isHard ? 7 : 4,
      bonusShards: isHard ? 4 : 3,
      nextNodeIds: ['n5_abyss', 'n5_altar', 'n5_fountain'],
      waves: [
        {
          eventTag: 'Inner Keep Guard',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.78, atkMult: 0.78 },
            { name: 'Fordland Marauder', tier: 'regular', archetype: 'siege', element: 'Shadow', hpMult: 0.42, atkMult: 0.48 },
            { name: storyRegB, tier: 'regular', archetype: 'thrall', element: 'Shadow', hpMult: 0.38, atkMult: 0.45 },
          ],
        },
        {
          eventTag: '1st Mini-Boss',
          isBossReward: true,
          units: [
            {
              name: firstMiniName,
              tier: 'miniboss',
              archetype: 'rime',
              element: mainEl,
              hpMult: isHard ? 2.05 : 1.88,
              atkMult: isHard ? 1.18 : 1.12,
              isBossUnit: true,
            },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.62, atkMult: 0.66 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.34, atkMult: 0.4 },
          ],
        },
      ],
    },
    {
      id: 'n5_abyss',
      stageNum: 5,
      lane: 'top',
      kind: 'gauntlet',
      title: 'Void-Touched Hall',
      subtitle: 'High-Risk Gear Spoils · Fierce vanguard & Shards.',
      riskLabel: 'High Risk',
      bonusGold: isHard ? 175 : 105,
      bonusEssence: isHard ? 6 : 4,
      bonusShards: 3,
      nextNodeIds: ['n6_vanguard_mb', 'n6_sentinel_mb'],
      waves: [
        {
          eventTag: 'Void Choir',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: mainEl, hpMult: 0.86, atkMult: 0.84 },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: secEl, hpMult: 0.74, atkMult: 0.78 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.4, atkMult: 0.46 },
          ],
        },
        {
          eventTag: 'Abyssal Phalanx',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: mainEl, hpMult: 0.92, atkMult: 0.86 },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.78, atkMult: 0.8 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.4, atkMult: 0.48 },
          ],
        },
      ],
    },
    {
      id: 'n5_altar',
      stageNum: 5,
      lane: 'center',
      kind: 'altar',
      title: 'Altar of Valor',
      subtitle: 'Gain +40% Light & claim a Relic Boon.',
      riskLabel: 'Standard',
      lightBonusOnEnter: 40,
      offersRelicChoice: true,
      bonusGold: isHard ? 130 : 80,
      bonusEssence: isHard ? 5 : 3,
      bonusShards: 2,
      nextNodeIds: ['n6_vanguard_mb', 'n6_sentinel_mb'],
      waves: [
        {
          eventTag: 'Altar Sentinel',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: secEl, hpMult: 0.78, atkMult: 0.74 },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.7, atkMult: 0.72 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.38, atkMult: 0.44 },
          ],
        },
      ],
    },
    {
      id: 'n5_fountain',
      stageNum: 5,
      lane: 'bottom',
      kind: 'shrine',
      title: 'Twilight Spring',
      subtitle: 'Restore 45% HP & +50% Light Charge.',
      riskLabel: 'Tactical',
      healPctOnEnter: 45,
      lightBonusOnEnter: 50,
      bonusGold: isHard ? 110 : 65,
      bonusEssence: isHard ? 4 : 2,
      bonusShards: 1,
      nextNodeIds: ['n6_vanguard_mb', 'n6_sentinel_mb'],
      waves: [
        {
          eventTag: 'Spring Spirit Pack',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: secEl, hpMult: 0.72, atkMult: 0.72 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.4, atkMult: 0.44 },
          ],
        },
      ],
    },
    {
      id: 'n6_vanguard_mb',
      stageNum: 6,
      lane: 'top',
      kind: 'miniboss',
      title: secondMiniNameA,
      subtitle: '2nd Mini-Boss · Clear for Rank A & Weaken Valkor (-12% HP).',
      riskLabel: '2nd Mini-Boss',
      recommendedBossDebuffPct: 12,
      bonusGold: isHard ? 210 : 125,
      bonusEssence: isHard ? 7 : 5,
      bonusShards: 3,
      nextNodeIds: ['n7_boss'],
      waves: [
        {
          eventTag: 'Summit Outer Shield',
          isBossReward: false,
          units: [
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: mainEl, hpMult: 0.88, atkMult: 0.84 },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.78, atkMult: 0.8 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.4, atkMult: 0.46 },
          ],
        },
        {
          eventTag: '2nd Mini-Boss',
          isBossReward: true,
          units: [
            {
              name: secondMiniNameA,
              tier: 'miniboss',
              archetype: 'siege',
              element: 'Ash',
              hpMult: isHard ? 2.15 : 1.96,
              atkMult: isHard ? 1.2 : 1.14,
              isBossUnit: true,
            },
            { name: dungeonElite, tier: 'elite', archetype: 'cenotaph', element: secEl, hpMult: 0.72, atkMult: 0.74 },
          ],
        },
      ],
    },
    {
      id: 'n6_sentinel_mb',
      stageNum: 6,
      lane: 'bottom',
      kind: 'miniboss',
      title: secondMiniNameB,
      subtitle: '2nd Mini-Boss · Clear for Rank A, Relic Boon & +30% Light.',
      riskLabel: '2nd Mini-Boss',
      lightBonusOnEnter: 30,
      offersRelicChoice: true,
      bonusGold: isHard ? 185 : 110,
      bonusEssence: isHard ? 6 : 4,
      bonusShards: 2,
      nextNodeIds: ['n7_boss'],
      waves: [
        {
          eventTag: 'Sanctum Gatekeepers',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.82, atkMult: 0.78 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.42, atkMult: 0.46 },
          ],
        },
        {
          eventTag: '2nd Mini-Boss',
          isBossReward: true,
          units: [
            {
              name: secondMiniNameB,
              tier: 'miniboss',
              archetype: 'rime',
              element: mainEl,
              hpMult: isHard ? 2.08 : 1.9,
              atkMult: isHard ? 1.18 : 1.12,
              isBossUnit: true,
            },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: secEl, hpMult: 0.68, atkMult: 0.7 },
          ],
        },
      ],
    },
    {
      id: 'n7_boss',
      stageNum: 7,
      lane: 'center',
      kind: 'boss',
      title: bossName,
      subtitle: 'Final Boss · Full Clear guarantees S-Rank.',
      riskLabel: 'Final Boss',
      bonusGold: isHard ? 260 : 150,
      bonusEssence: isHard ? 8 : 5,
      bonusShards: isHard ? 5 : 3,
      nextNodeIds: [],
      waves: [
        {
          eventTag: 'Throne Retinue',
          isBossReward: false,
          units: [
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.82, atkMult: 0.8 },
            { name: storyRegA, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.42, atkMult: 0.48 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.4, atkMult: 0.46 },
          ],
        },
        {
          eventTag: 'Final Spire Boss',
          isBossReward: true,
          isGeneralBoss: true,
          units: [
            {
              name: bossName,
              tier: 'boss',
              archetype: base.bossArchetype ?? 'general',
              element: base.bossElement ?? mainEl,
              hpMult: isHard ? 2.6 : 2.28,
              atkMult: isHard ? 1.32 : 1.2,
              isBossUnit: true,
              isGeneralBoss: true,
            },
            { name: eliteName, tier: 'elite', archetype: 'rime', element: mainEl, hpMult: 0.68, atkMult: 0.7 },
            { name: regName, tier: 'regular', archetype: 'rime', element: secEl, hpMult: 0.36, atkMult: 0.44 },
          ],
        },
      ],
    },
  ];
}

function buildTerravoraDungeonNodes(
  dungeonId: Exclude<DungeonId, 'frostcrown'>,
  difficulty: DungeonDifficulty
): DungeonNodeDef[] {
  const cfg = DUNGEON_CONFIGS[dungeonId];
  const base = getDungeonBaseStage(difficulty, dungeonId);
  const totalStages = cfg.totalStages; // 8, 9, or 10
  const isHard = difficulty === 'hard';
  const isInsane = difficulty === 'insane';
  const diffScale = isInsane ? 1.26 : isHard ? 1.16 : 1.08;

  const rosterByDungeon: Record<
    Exclude<DungeonId, 'frostcrown'>,
    {
      regA: string;
      regB: string;
      eliteA: string;
      eliteB: string;
      mini1: string;
      mini2A: string;
      mini2B: string;
      mainEl: SkillElement | 'Chaos';
      secEl: SkillElement;
      entryTitle: string;
      entrySub: string;
      branchTitles: Array<[string, string, string]>;
    }
  > = {
    sun_pyramid: {
      regA: 'Clay-Shield Militia',
      regB: 'Void-Dust Stalker',
      eliteA: 'Terracotta Halberdier',
      eliteB: 'Void-Seam Spellblade',
      mini1: 'Dune-Reaver',
      mini2A: 'Gatehouse Colossus',
      mini2B: 'Gorge Warden',
      mainEl: isHard ? 'Void' : 'Earth',
      secEl: 'Earth',
      entryTitle: 'Pyramid Grand Causeway',
      entrySub: 'Shatter the outer sphinx sentry line of the Sun-Stone Pyramid.',
      branchTitles: [
        ['Sandstone Crypt Ambush', 'Sun-Bronze Supply Cache', 'Amber Obelisk Wayshrine'],
        ['Shattered Sarcophagi', 'Pyramid Solar Reliquary', 'Solar Cistern Forge'],
        ['Gilded Pharaoh Hall', 'Altar of the Sun-Disk', 'Oasis Wellspring'],
        ['Obsidian Guardroom', 'Hierophant Vault', 'Sand-Tempered Sanctum'],
      ],
    },
    jade_fault_sanctum: {
      regA: 'Null-Quartz Thrall',
      regB: 'Rift-Fissure Acolyte',
      eliteA: 'Jade-Plate Enforcer',
      eliteB: 'Obsidian Rift-Cenotaph',
      mini1: 'Blight-Root Colossal',
      mini2A: 'Quarry Lord',
      mini2B: 'Granite Siege-Drummer',
      mainEl: isHard ? 'Chaos' : 'Void',
      secEl: 'Earth',
      entryTitle: 'Jade Fault Descent',
      entrySub: 'Breach the emerald crystal chasm guarding Jade Fault Sanctum.',
      branchTitles: [
        ['Geode Ambush Gallery', 'Mineral Supply Vein', 'Emerald Wayshrine'],
        ['Shattered Crystal Armory', 'Geode Reliquary Vault', 'Mineral Spring Forge'],
        ['Abyssal Quartz Choir', 'Altar of Tectonic Echo', 'Jade Sanctuary Basin'],
        ['Deep Fault Bastion', 'Prism Chamber Vault', 'Resonant Geode Shrine'],
        ['Void-Seam Bulwark', 'Astral Crystal Conduit', 'Deepwater Recovery Font'],
      ],
    },
    obsidian_sunforge_core: {
      regA: 'Slag-Cinder Raider',
      regB: 'Abyssal Shale-Hound',
      eliteA: 'Smelter Forgemaster',
      eliteB: 'Obsidian Rift-Cenotaph',
      mini1: 'Smelter Commander',
      mini2A: 'Sunforge Archon',
      mini2B: 'Quarry Lord',
      mainEl: isInsane ? 'Chaos' : isHard ? 'Ash' : 'Ash',
      secEl: 'Void',
      entryTitle: 'Caldera Basalt Gate',
      entrySub: 'Descend into the molten obsidian throat of the Sunforge Core.',
      branchTitles: [
        ['Crucible Ambush Trench', 'Ingot Supply Depot', 'Emberstone Wayshrine'],
        ['Molten Slag Armory', 'Titan Anvil Reliquary', 'Bellows Recovery Forge'],
        ['Obsidian Magma Span', 'Altar of the First Spark', 'Cinder Spring'],
        ['Sunforged Crucible Hall', 'Solar Core Vault', 'Quenched Iron Shrine'],
        ['Volcanic Bastion Walk', 'Eclipse Shard Conduit', 'Tempered Hearth Font'],
        ['Molten Heart Approach', 'Apex Sun-Rune Chamber', 'Sovereign Cooling Vat'],
      ],
    },
    aether_cloudspire: {
      regA: 'Astrolabe Automaton',
      regB: 'Clockwork Wind-Skiff',
      eliteA: 'Star-Ring Sentinel',
      eliteB: 'Brass Orrery Knight',
      mini1: 'Cloud-Warden Archon',
      mini2A: 'Drift-Ring Arbitrator',
      mini2B: 'Astrolabe Regent',
      mainEl: isInsane ? 'Chaos' : 'Air',
      secEl: 'Light',
      entryTitle: 'Lower Brass Causeway',
      entrySub: 'Ascend the spinning brass rings of Cloudspire Astrolabe.',
      branchTitles: [
        ['Chrono-Gear Ambush', 'Sky-Brass Supply Cache', 'Star-Dial Wayshrine'],
        ['Pendulum Armory', 'Orrery Reliquary Vault', 'Gale-Tension Forge'],
        ['Cloud-Ring Gallery', 'Altar of the Meridian', 'Mist-Dew Basin'],
        ['Celestial Guardroom', 'Astrolabe Core Vault', 'Sky-Tuned Sanctum'],
      ],
    },
    aether_solaris: {
      regA: 'Dawn-Lance Acolyte',
      regB: 'Sun-Glass Skirmisher',
      eliteA: 'Sun-Prism Templar',
      eliteB: 'Radiant Wing-Paladin',
      mini1: 'Solaris Praetor',
      mini2A: 'Solaris Roc Sovereign',
      mini2B: 'Halcyon High Archon',
      mainEl: isInsane ? 'Chaos' : 'Light',
      secEl: 'Air',
      entryTitle: 'Solaris Dawn Stair',
      entrySub: 'Storm the golden skylight steps of Solaris Sky-Sanctum.',
      branchTitles: [
        ['Sunbeam Ambush Terrace', 'Orichalcum Supply Vault', 'Noon-Sun Wayshrine'],
        ['Mirror-Prism Gallery', 'Sun-Prism Reliquary', 'Solar Crucible Forge'],
        ['High Zenith Cloister', 'Altar of Radiant Gales', 'Golden Dew Font'],
        ['Sun-Warden Hall', 'Sanctum Prism Vault', 'Aether-Light Shrine'],
        ['Crownward Approach', 'Helios Shard Conduit', 'Sky-Thermal Basin'],
      ],
    },
    aether_tempest: {
      regA: 'Squall-Wing Zealot',
      regB: 'Arc-Feather Harrier',
      eliteA: 'Vortex Herald',
      eliteB: 'Thunder-Crown Dragoon',
      mini1: 'Storm-Seraph Vanguard',
      mini2A: 'Tempest Storm-Seraph',
      mini2B: 'Stormtalon Commodore',
      mainEl: isInsane ? 'Chaos' : 'Air',
      secEl: 'Void',
      entryTitle: 'Outer Cyclone Gate',
      entrySub: 'Push through shearing thunderheads into Tempest Spire Vault.',
      branchTitles: [
        ['Lightning Trench', 'Storm-Coil Supply Cache', 'Eye-of-Gale Wayshrine'],
        ['Shattered Spire Walk', 'Vortex Reliquary Vault', 'Ozone Recovery Forge'],
        ['Thunder-Choir Nave', 'Altar of the Jetstream', 'Calm-Sky Sanctuary'],
        ['Static Bastion Hall', 'Cyclone Eye Vault', 'Ionized Dew Shrine'],
        ['High-Arc Rampart', 'Tempest Shard Conduit', 'Cloud-Spring Font'],
        ['Seraph Throne Stair', 'Apex Gale Chamber', 'Wind-Ward Recovery Vat'],
      ],
    },
    aether_zephyria: {
      regA: 'Gale-Choir Wraith',
      regB: 'Crimson Squall-Hound',
      eliteA: 'Crimson Wind-Inquisitor',
      eliteB: 'Zephyr-Bound Executioner',
      mini1: 'Eye-of-Storm Arbitrator',
      mini2A: 'Warden of the Fallen Crown',
      mini2B: 'Gale-Empress Herald',
      mainEl: 'Chaos',
      secEl: 'Air',
      entryTitle: 'Scarlet Cloud Bridge',
      entrySub: 'Breach the outer cyclone ring of the Crown of Zephyria Citadel.',
      branchTitles: [
        ['Crimson Gale Ambush', 'Empress Supply Cache', 'Scarlet Wind Wayshrine'],
        ['Broken Diadem Gallery', 'Ancient Choir Reliquary', 'Storm-Heart Forge'],
        ['Cyclone Throne Walk', 'Altar of the Gale Crown', 'Aether Dew Basin'],
        ['Crimson Bastion Hall', 'Mythic Relic Vault', 'Calm-Eye Shrine'],
        ['Upper Jetstream Span', 'Zephyria Shard Conduit', 'Radiant Gale Font'],
        ['Crown Sanctum Approach', 'Empress Vault Chamber', 'Ascendant Hearth Vat'],
      ],
    },
  };

  const r = rosterByDungeon[dungeonId];
  const goldBase = Math.round(cfg.cpByDifficulty[difficulty] ? (cfg.cpByDifficulty[difficulty]! / 700) : 140);
  const essBase = isInsane ? 9 : isHard ? 6 : 4;
  const nodes: DungeonNodeDef[] = [];

  const getNextTargets = (stageNum: number): string[] => {
    if (stageNum === 4) return ['n5_top', 'n5_mid', 'n5_bot'];
    if (stageNum === totalStages - 2) return [`n${totalStages - 1}_mb_a`, `n${totalStages - 1}_mb_b`];
    if (stageNum === totalStages - 1) return [`n${totalStages}_boss`];
    if (stageNum === 3) return ['n4_miniboss'];
    return [`n${stageNum + 1}_top`, `n${stageNum + 1}_mid`, `n${stageNum + 1}_bot`];
  };

  // Stage 1: Entry
  nodes.push({
    id: 'n1_entry',
    stageNum: 1,
    lane: 'center',
    kind: 'entry',
    title: r.entryTitle,
    subtitle: r.entrySub,
    riskLabel: 'Standard',
    bonusGold: Math.round(goldBase * 0.65),
    bonusEssence: essBase,
    bonusShards: isInsane ? 3 : 2,
    nextNodeIds: ['n2_top', 'n2_mid', 'n2_bot'],
    waves: [
      {
        eventTag: 'Outer Sentries',
        isBossReward: false,
        units: [
          { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpMult: 0.42 * diffScale, atkMult: 0.45 * diffScale },
          { name: r.regB, tier: 'regular', archetype: 'beast', element: r.mainEl, hpMult: 0.38 * diffScale, atkMult: 0.43 * diffScale },
        ],
      },
      {
        eventTag: 'Gatekeeper Captain',
        isBossReward: false,
        units: [
          { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpMult: 0.72 * diffScale, atkMult: 0.72 * diffScale },
          { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpMult: 0.38 * diffScale, atkMult: 0.42 * diffScale },
        ],
      },
    ],
  });

  // Track branch titles cleanly across Stages 2,3,5..(totalStages-2)
  let branchIdx = 0;
  for (let st = 2; st <= totalStages - 2; st++) {
    if (st === 4) {
      // Stage 4: 1st Mini-Boss (Rank B)
      nodes.push({
        id: 'n4_miniboss',
        stageNum: 4,
        lane: 'center',
        kind: 'miniboss',
        title: r.mini1,
        subtitle: '1st Mini-Boss · Clear for Rank B & Relic Boon.',
        riskLabel: '1st Mini-Boss',
        offersRelicChoice: true,
        bonusGold: Math.round(goldBase * 1.4),
        bonusEssence: essBase + 3,
        bonusShards: isInsane ? 5 : 4,
        nextNodeIds: getNextTargets(4),
        waves: [
          {
            eventTag: 'Sanctum Escort',
            isBossReward: false,
            units: [
              { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpMult: 0.8 * diffScale, atkMult: 0.78 * diffScale },
              { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpMult: 0.42 * diffScale, atkMult: 0.46 * diffScale },
            ],
          },
          {
            eventTag: '1st Mini-Boss',
            isBossReward: true,
            units: [
              {
                name: r.mini1,
                tier: 'miniboss',
                archetype: cfg.minibossArchetype,
                element: r.mainEl,
                hpMult: 1.9 * diffScale,
                atkMult: 1.12 * diffScale,
                isBossUnit: true,
              },
              { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpMult: 0.64 * diffScale, atkMult: 0.68 * diffScale },
            ],
          },
        ],
      });
      continue;
    }

    const titles = r.branchTitles[branchIdx % r.branchTitles.length];
    branchIdx++;
    const nextIds = getNextTargets(st);
    const stageMult = 1 + (st - 2) * 0.04;

    // Top lane: High Risk Gear Spoils
    nodes.push({
      id: `n${st}_top`,
      stageNum: st,
      lane: 'top',
      kind: st % 2 === 0 ? 'elite' : 'gauntlet',
      title: titles[0],
      subtitle: 'High-Risk Gear Spoils · Extra Star Shards & Relic opportunity.',
      riskLabel: 'High Risk',
      offersRelicChoice: st === 2 || st === 6,
      bonusGold: Math.round(goldBase * 1.15 * stageMult),
      bonusEssence: essBase + 2,
      bonusShards: isInsane ? 5 : 3,
      nextNodeIds: nextIds,
      waves: [
        {
          eventTag: 'High-Risk Vanguard',
          isBossReward: false,
          units: [
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpMult: 0.82 * stageMult * diffScale, atkMult: 0.78 * diffScale },
            { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpMult: 0.42 * diffScale, atkMult: 0.46 * diffScale },
          ],
        },
        {
          eventTag: 'Armored Elite Squad',
          isBossReward: false,
          units: [
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpMult: 0.88 * stageMult * diffScale, atkMult: 0.82 * diffScale },
            { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpMult: 0.4 * diffScale, atkMult: 0.46 * diffScale },
          ],
        },
      ],
    });

    // Center lane: Standard (Relic + Light)
    nodes.push({
      id: `n${st}_mid`,
      stageNum: st,
      lane: 'center',
      kind: st % 2 === 0 ? 'cache' : 'vault',
      title: titles[1],
      subtitle: 'Balanced Route · Claim a Relic Boon & +30% Light Charge.',
      riskLabel: 'Standard',
      lightBonusOnEnter: 30,
      offersRelicChoice: st !== 2 || true,
      bonusGold: Math.round(goldBase * 1.05 * stageMult),
      bonusEssence: essBase + 2,
      bonusShards: 2,
      nextNodeIds: nextIds,
      waves: [
        {
          eventTag: 'Vault Guardians',
          isBossReward: false,
          units: [
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpMult: 0.78 * stageMult * diffScale, atkMult: 0.74 * diffScale },
            { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpMult: 0.4 * diffScale, atkMult: 0.44 * diffScale },
            { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpMult: 0.36 * diffScale, atkMult: 0.42 * diffScale },
          ],
        },
      ],
    });

    // Bottom lane: Tactical (Heal + Light)
    nodes.push({
      id: `n${st}_bot`,
      stageNum: st,
      lane: 'bottom',
      kind: st % 2 === 0 ? 'shrine' : 'forge',
      title: titles[2],
      subtitle: 'Tactical Recovery · Restore 40% HP & +40% Light Charge.',
      riskLabel: 'Tactical',
      healPctOnEnter: 40,
      lightBonusOnEnter: 40,
      offersRelicChoice: st === 2,
      bonusGold: Math.round(goldBase * 0.8 * stageMult),
      bonusEssence: essBase,
      bonusShards: 1,
      nextNodeIds: nextIds,
      waves: [
        {
          eventTag: 'Sanctuary Patrol',
          isBossReward: false,
          units: [
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.secEl, hpMult: 0.72 * stageMult * diffScale, atkMult: 0.7 * diffScale },
            { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpMult: 0.38 * diffScale, atkMult: 0.42 * diffScale },
          ],
        },
      ],
    });
  }

  // Stage (totalStages - 1): 2-Way 2nd Mini-Boss (Rank A)
  const mbStage = totalStages - 1;
  nodes.push(
    {
      id: `n${mbStage}_mb_a`,
      stageNum: mbStage,
      lane: 'top',
      kind: 'miniboss',
      title: r.mini2A,
      subtitle: `2nd Mini-Boss · Clear for Rank A & Weaken Boss (-15% HP).`,
      riskLabel: '2nd Mini-Boss',
      recommendedBossDebuffPct: 15,
      bonusGold: Math.round(goldBase * 1.65),
      bonusEssence: essBase + 4,
      bonusShards: isInsane ? 6 : 4,
      nextNodeIds: [`n${totalStages}_boss`],
      waves: [
        {
          eventTag: 'Inner Citadel Vanguard',
          isBossReward: false,
          units: [
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpMult: 0.9 * diffScale, atkMult: 0.85 * diffScale },
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpMult: 0.82 * diffScale, atkMult: 0.8 * diffScale },
          ],
        },
        {
          eventTag: '2nd Mini-Boss',
          isBossReward: true,
          units: [
            {
              name: r.mini2A,
              tier: 'miniboss',
              archetype: cfg.minibossArchetype,
              element: r.mainEl,
              hpMult: 2.15 * diffScale,
              atkMult: 1.2 * diffScale,
              isBossUnit: true,
            },
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpMult: 0.72 * diffScale, atkMult: 0.74 * diffScale },
          ],
        },
      ],
    },
    {
      id: `n${mbStage}_mb_b`,
      stageNum: mbStage,
      lane: 'bottom',
      kind: 'miniboss',
      title: r.mini2B,
      subtitle: '2nd Mini-Boss · Clear for Rank A, Relic Boon & +35% Light.',
      riskLabel: '2nd Mini-Boss',
      lightBonusOnEnter: 35,
      offersRelicChoice: true,
      bonusGold: Math.round(goldBase * 1.45),
      bonusEssence: essBase + 3,
      bonusShards: isInsane ? 5 : 3,
      nextNodeIds: [`n${totalStages}_boss`],
      waves: [
        {
          eventTag: 'Chamber Wardens',
          isBossReward: false,
          units: [
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpMult: 0.86 * diffScale, atkMult: 0.82 * diffScale },
            { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpMult: 0.44 * diffScale, atkMult: 0.48 * diffScale },
          ],
        },
        {
          eventTag: '2nd Mini-Boss',
          isBossReward: true,
          units: [
            {
              name: r.mini2B,
              tier: 'miniboss',
              archetype: cfg.minibossArchetype,
              element: r.mainEl,
              hpMult: 2.08 * diffScale,
              atkMult: 1.18 * diffScale,
              isBossUnit: true,
            },
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.secEl, hpMult: 0.68 * diffScale, atkMult: 0.7 * diffScale },
          ],
        },
      ],
    }
  );

  // Stage totalStages: Final Boss (Rank S)
  nodes.push({
    id: `n${totalStages}_boss`,
    stageNum: totalStages,
    lane: 'center',
    kind: 'boss',
    title: base.bossName,
    subtitle: 'Final Boss · Full Clear guarantees S-Rank.',
    riskLabel: 'Final Boss',
    bonusGold: Math.round(goldBase * 2.1),
    bonusEssence: essBase + 6,
    bonusShards: isInsane ? 8 : isHard ? 6 : 4,
    nextNodeIds: [],
    waves: [
      {
        eventTag: 'Sanctum Honor Guard',
        isBossReward: false,
        units: [
          { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpMult: 0.88 * diffScale, atkMult: 0.84 * diffScale },
          { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpMult: 0.82 * diffScale, atkMult: 0.8 * diffScale },
        ],
      },
      {
        eventTag: `Final ${cfg.shortTitle} Boss`,
        isBossReward: true,
        isGeneralBoss: true,
        units: [
          {
            name: base.bossName,
            tier: 'boss',
            archetype: cfg.bossArchetype,
            element: base.bossElement ?? r.mainEl,
            hpMult: 2.65 * diffScale,
            atkMult: 1.34 * diffScale,
            isBossUnit: true,
            isGeneralBoss: true,
          },
          { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpMult: 0.72 * diffScale, atkMult: 0.72 * diffScale },
          { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpMult: 0.4 * diffScale, atkMult: 0.46 * diffScale },
        ],
      },
    ],
  });

  return nodes;
}

export function createDungeonRunNodes(
  difficulty: DungeonDifficulty,
  dungeonId: DungeonId = 'frostcrown'
): DungeonNodeDef[] {
  if (dungeonId === 'frostcrown') {
    return buildFrostcrownNodes(difficulty);
  }
  return buildTerravoraDungeonNodes(dungeonId, difficulty);
}

export interface DungeonScoreBreakdown {
  dungeonId: DungeonId;
  totalStages: number;
  clearedStages: number;
  maxClearedStageNum: number;
  milestoneLabel: string;
  rank: DungeonRank;
  ratingTier: DungeonRatingTierDef;
  elapsedSec: number;
  remainingHpPct: number;
  revives: number;
}

export function getDungeonRatingForStage(
  difficulty: DungeonDifficulty,
  maxClearedStageNum: number,
  dungeonId: DungeonId = 'frostcrown'
): DungeonRatingTierDef {
  const table = getDungeonRatingTable(dungeonId, difficulty);
  return (
    table.find((row) => maxClearedStageNum >= row.minClearedStage) ??
    table[table.length - 1]
  );
}

export function evaluateDungeonRank(params: {
  dungeonId?: DungeonId;
  difficulty: DungeonDifficulty;
  clearedStages: number;
  maxClearedStageNum: number;
  elapsedSec: number;
  remainingHpPct: number;
  revives: number;
}): DungeonScoreBreakdown {
  const dungeonId: DungeonId = params.dungeonId ?? 'frostcrown';
  const totalStages = DUNGEON_CONFIGS[dungeonId].totalStages;
  const ratingTier = getDungeonRatingForStage(params.difficulty, params.maxClearedStageNum, dungeonId);
  return {
    dungeonId,
    totalStages,
    clearedStages: params.clearedStages,
    maxClearedStageNum: params.maxClearedStageNum,
    milestoneLabel: ratingTier.requirementLabel,
    rank: ratingTier.rank,
    ratingTier,
    elapsedSec: params.elapsedSec,
    remainingHpPct: Math.round(params.remainingHpPct),
    revives: params.revives,
  };
}

export interface SetShardGrant {
  setId: string;
  amount: number;
  sourceLabel?: string;
}

export interface DungeonRolledRewards {
  gold: number;
  exp: number;
  shards: number;
  essence: number;
  ore: number;
  refinedOre: number;
  astralOre: number;
  stone: number;
  seals: number;
  crests: number;
  spiritDew: number;
  soulFruit: number;
  iceDew: number;
  lockstones: number;
  primaryGear?: GearItem;
  bonusGear?: GearItem;
  setShardGrants: SetShardGrant[];
  breakdown: DungeonScoreBreakdown;
}

function pickTerravoraDungeonTargetLevel(
  dungeonId: 'sun_pyramid' | 'jade_fault_sanctum' | 'obsidian_sunforge_core',
  difficulty: DungeonDifficulty
): number {
  if (dungeonId === 'sun_pyramid') {
    return difficulty === 'hard'
      ? 45 + Math.floor(Math.random() * 8)
      : 38 + Math.floor(Math.random() * 10);
  }
  if (dungeonId === 'jade_fault_sanctum') {
    return difficulty === 'hard'
      ? 58 + Math.floor(Math.random() * 8)
      : 52 + Math.floor(Math.random() * 9);
  }
  return difficulty === 'insane'
    ? 68 + Math.floor(Math.random() * 6)
    : difficulty === 'hard'
    ? 64 + Math.floor(Math.random() * 9)
    : 60 + Math.floor(Math.random() * 9);
}

function rollGearByRatingTier(
  dungeonId: DungeonId,
  difficulty: DungeonDifficulty,
  tierDef: DungeonRatingTierDef,
  heroClass: HeroClassId
): GearItem {
  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const slot = slots[Math.floor(Math.random() * slots.length)];

  if (dungeonId === 'frostcrown') {
    const r = Math.random();
    let rarity: Rarity = 'rare';
    if (r < tierDef.legendaryChance) {
      rarity = 'legendary';
    } else if (r < tierDef.legendaryChance + tierDef.epicChance) {
      rarity = 'epic';
    }
    return createGearItem(slot, rarity, 1, heroClass, 1);
  }

  if (
    dungeonId === 'aether_cloudspire' ||
    dungeonId === 'aether_solaris' ||
    dungeonId === 'aether_tempest' ||
    dungeonId === 'aether_zephyria'
  ) {
    return rollAetherisDungeonGear({ dungeonId, heroClass, slot });
  }

  const r = Math.random();
  const mythicChance = tierDef.mythicChance ?? 0;
  let rarity: 'epic' | 'legendary' | 'mythic' = 'epic';
  if (r < mythicChance) {
    rarity = 'mythic';
  } else if (r < mythicChance + tierDef.legendaryChance) {
    rarity = 'legendary';
  } else if (r < mythicChance + tierDef.legendaryChance + tierDef.epicChance) {
    rarity = 'epic';
  }

  return rollTerravoraDungeonGear({
    slot,
    heroClass,
    dungeonId,
    rarity,
    targetLevel: pickTerravoraDungeonTargetLevel(dungeonId, difficulty),
  });
}

export function isAct3Dungeon(dungeonId?: DungeonId): boolean {
  return (
    dungeonId === 'aether_cloudspire' ||
    dungeonId === 'aether_solaris' ||
    dungeonId === 'aether_tempest' ||
    dungeonId === 'aether_zephyria'
  );
}

/**
 * Reduced whole-gear drop chance for Gear Dungeon Vault.
 * Act III dungeons are ALMOST ALWAYS shards — whole gear is rare and scales per difficulty.
 */
export function getVaultWholeGearChance(
  rank: DungeonRank,
  dungeonId?: DungeonId,
  difficulty: DungeonDifficulty = 'normal'
): number {
  if (dungeonId === 'aether_zephyria') {
    if (difficulty === 'insane') {
      return rank === 'S' ? 0.11 : rank === 'A' ? 0.065 : rank === 'B' ? 0.035 : rank === 'C' ? 0.018 : 0.008;
    }
    if (difficulty === 'hard') {
      return rank === 'S' ? 0.06 : rank === 'A' ? 0.035 : rank === 'B' ? 0.02 : rank === 'C' ? 0.01 : 0.004;
    }
    return rank === 'S' ? 0.03 : rank === 'A' ? 0.015 : rank === 'B' ? 0.008 : rank === 'C' ? 0.003 : 0.001;
  }
  if (isAct3Dungeon(dungeonId)) {
    if (difficulty === 'insane') {
      return rank === 'S' ? 0.22 : rank === 'A' ? 0.14 : rank === 'B' ? 0.08 : rank === 'C' ? 0.04 : 0.02;
    }
    if (difficulty === 'hard') {
      return rank === 'S' ? 0.14 : rank === 'A' ? 0.09 : rank === 'B' ? 0.05 : rank === 'C' ? 0.025 : 0.01;
    }
    return rank === 'S' ? 0.08 : rank === 'A' ? 0.05 : rank === 'B' ? 0.03 : rank === 'C' ? 0.015 : 0.005;
  }
  switch (rank) {
    case 'S':
      return 0.25;
    case 'A':
      return 0.20;
    case 'B':
      return 0.15;
    case 'C':
      return 0.10;
    default:
      return 0.06;
  }
}

export function getVaultBonusGearChance(
  tierDef: DungeonRatingTierDef,
  dungeonId?: DungeonId
): number {
  if (dungeonId === 'aether_zephyria') return 0;
  if (isAct3Dungeon(dungeonId)) return Number((tierDef.bonusGearChance * 0.08).toFixed(3));
  return Number((tierDef.bonusGearChance * 0.25).toFixed(3));
}

export function getHighRiskWholeGearChance(
  difficulty: DungeonDifficulty,
  dungeonId?: DungeonId
): number {
  if (dungeonId === 'aether_zephyria') {
    if (difficulty === 'insane') return 0.05;
    if (difficulty === 'hard') return 0.025;
    return 0.012;
  }
  if (isAct3Dungeon(dungeonId)) {
    if (difficulty === 'insane') return 0.10;
    if (difficulty === 'hard') return 0.06;
    return 0.03;
  }
  if (difficulty === 'insane') return 0.25;
  if (difficulty === 'hard') return 0.22;
  return 0.20;
}

export function getVaultSetShardRewardCount(
  difficulty: DungeonDifficulty,
  rank: DungeonRank,
  dungeonId?: DungeonId
): number {
  if (dungeonId === 'aether_zephyria') {
    if (difficulty === 'insane') {
      return rank === 'S' ? 24 : rank === 'A' ? 19 : rank === 'B' ? 15 : rank === 'C' ? 11 : 8;
    }
    if (difficulty === 'hard') {
      return rank === 'S' ? 16 : rank === 'A' ? 13 : rank === 'B' ? 10 : rank === 'C' ? 7 : 5;
    }
    return rank === 'S' ? 10 : rank === 'A' ? 8 : rank === 'B' ? 6 : rank === 'C' ? 4 : 3;
  }
  if (isAct3Dungeon(dungeonId)) {
    if (difficulty === 'insane') {
      return rank === 'S' ? 38 : rank === 'A' ? 31 : rank === 'B' ? 24 : rank === 'C' ? 19 : 14;
    }
    if (difficulty === 'hard') {
      return rank === 'S' ? 26 : rank === 'A' ? 21 : rank === 'B' ? 16 : rank === 'C' ? 12 : 9;
    }
    return rank === 'S' ? 18 : rank === 'A' ? 14 : rank === 'B' ? 11 : rank === 'C' ? 8 : 6;
  }
  if (difficulty === 'insane') {
    if (rank === 'S') return 40;
    if (rank === 'A') return 34;
    if (rank === 'B') return 28;
    if (rank === 'C') return 23;
    return 17;
  }
  if (difficulty === 'hard') {
    if (rank === 'S') return 28;
    if (rank === 'A') return 24;
    if (rank === 'B') return 20;
    if (rank === 'C') return 15;
    return 11;
  }
  if (rank === 'S') return 22;
  if (rank === 'A') return 18;
  if (rank === 'B') return 14;
  if (rank === 'C') return 11;
  return 8;
}

export function getHighRiskSetShardCount(
  difficulty: DungeonDifficulty,
  dungeonId?: DungeonId
): number {
  if (dungeonId === 'aether_zephyria') {
    if (difficulty === 'insane') return 7;
    if (difficulty === 'hard') return 5;
    return 3;
  }
  if (isAct3Dungeon(dungeonId)) {
    if (difficulty === 'insane') return 11;
    if (difficulty === 'hard') return 7;
    return 4;
  }
  if (difficulty === 'insane') return 11;
  if (difficulty === 'hard') return 7;
  return 4;
}

export function rollDungeonSetIdByTier(
  dungeonId: DungeonId,
  _tierDef?: DungeonRatingTierDef
): string {
  return getBestDungeonSetId(dungeonId);
}

export function mergeSetShardGrants(grants: SetShardGrant[]): SetShardGrant[] {
  const totals = new Map<string, number>();
  for (const g of grants) {
    if (!g.setId || g.amount <= 0) continue;
    totals.set(g.setId, (totals.get(g.setId) ?? 0) + Math.floor(g.amount));
  }
  return Array.from(totals.entries()).map(([setId, amount]) => ({ setId, amount }));
}

/**
 * Separate High-Risk room drop (>= 75% reduced whole-gear chance; drops Set Gear Shards if no whole gear received).
 */
export function rollHighRiskRoomGearOutcome(
  difficulty: DungeonDifficulty,
  heroClass: HeroClassId,
  dungeonId: DungeonId = 'frostcrown'
): { item?: GearItem; setShardGrant?: SetShardGrant } {
  const wholeChance = getHighRiskWholeGearChance(difficulty, dungeonId);
  if (Math.random() < wholeChance) {
    const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
    const slot = slots[Math.floor(Math.random() * slots.length)];

    if (dungeonId === 'frostcrown') {
      const r = Math.random();
      const legendaryChance = difficulty === 'hard' ? 0.08 : 0.03;
      const epicChance = difficulty === 'hard' ? 0.78 : 0.8;
      let rarity: Rarity = 'rare';
      if (r < legendaryChance) rarity = 'legendary';
      else if (r < legendaryChance + epicChance) rarity = 'epic';
      return { item: createGearItem(slot, rarity, 1, heroClass, 1) };
    }

    const table = getDungeonRatingTable(dungeonId, difficulty);
    const cTier = table.find((row) => row.rank === 'C') ?? table[table.length - 1];

    if (dungeonId === 'obsidian_sunforge_core' && difficulty === 'insane' && Math.random() < 0.25) {
      return {
        item: rollTerravoraDungeonGear({
          slot,
          heroClass,
          dungeonId,
          rarity: 'mythic',
          targetLevel: 75,
        }),
      };
    }

    return { item: rollGearByRatingTier(dungeonId, difficulty, cTier, heroClass) };
  }

  const table = getDungeonRatingTable(dungeonId, difficulty);
  const bOrCTier = table.find((row) => row.rank === (difficulty === 'insane' ? 'B' : 'C')) ?? table[table.length - 1];
  const setId = rollDungeonSetIdByTier(dungeonId, bOrCTier);
  return {
    setShardGrant: {
      setId,
      amount: getHighRiskSetShardCount(difficulty, dungeonId),
      sourceLabel: 'High-Risk Spoils',
    },
  };
}

export function rollDungeonCompletionRewards(params: {
  dungeonId?: DungeonId;
  difficulty: DungeonDifficulty;
  heroClass: HeroClassId;
  routeBonusGold: number;
  routeBonusEssence: number;
  routeBonusShards: number;
  breakdown: DungeonScoreBreakdown;
}): DungeonRolledRewards {
  const dungeonId: DungeonId = params.dungeonId ?? params.breakdown.dungeonId ?? 'frostcrown';
  const cfg = DUNGEON_CONFIGS[dungeonId];
  const base = getDungeonBaseStage(params.difficulty, dungeonId);
  const t = params.breakdown.ratingTier;
  const clearRatio = Math.max(0.2, Math.min(1, params.breakdown.maxClearedStageNum / cfg.totalStages));
  const mult = t.resourceMult * clearRatio;
  const isAct2 = cfg.act === 'act2';
  const isHard = params.difficulty === 'hard';
  const isInsane = params.difficulty === 'insane';

  const gold = Math.round(base.goldReward * (isAct2 ? 1.6 : 1.45) * mult + params.routeBonusGold);
  const exp = Math.round(base.expReward * (isAct2 ? 1.75 : 1.65) * mult);
  const shards = Math.max(
    1,
    Math.round(base.shardReward * (isAct2 ? 0.75 : 0.65) * mult + params.routeBonusShards)
  );
  const essence = Math.max(
    1,
    Math.round((isAct2 ? 16 : 8) * mult + params.routeBonusEssence)
  );
  const ore = Math.max(1, Math.round((isInsane ? 18 : isHard ? 10 : 5) * mult));
  const refinedOre = Math.max(1, Math.round((isInsane ? 10 : isHard ? 5 : 2) * mult));
  const astralOre =
    t.rank === 'S'
      ? isInsane
        ? 8
        : isHard
        ? 4
        : 2
      : t.rank === 'A' || isHard || isInsane
      ? isInsane
        ? 4
        : 2
      : 0;
  const stone = Math.max(2, Math.round((base.stoneReward ?? 10) * mult));
  const seals = Math.random() < t.sealChance ? 1 : 0;
  const spiritDew = Math.max(1, Math.round((isInsane ? 8 : isHard ? 5 : 3) * mult));
  const soulFruit =
    t.rank === 'S'
      ? isInsane
        ? 4
        : isHard
        ? 2
        : 1
      : t.rank === 'A' && (isHard || isInsane)
      ? 1
      : 0;
  const iceDew = isAct2 ? 0 : Math.max(2, Math.round((isHard ? 5 : 3) * mult));

  let lockstones = 0;
  if (dungeonId === 'jade_fault_sanctum') {
    if (t.rank === 'S') lockstones = isHard ? 2 : 1;
    else if (t.rank === 'A') lockstones = isHard ? 1 : Math.random() < 0.55 ? 1 : 0;
    else if (t.rank === 'B' && Math.random() < 0.3) lockstones = 1;
  } else if (dungeonId === 'obsidian_sunforge_core') {
    if (t.rank === 'S') lockstones = isInsane ? 3 : isHard ? 2 : 1;
    else if (t.rank === 'A') lockstones = isInsane ? 2 : 1;
    else if (t.rank === 'B') lockstones = isInsane ? 1 : Math.random() < 0.5 ? 1 : 0;
    else if (t.rank === 'C' && isInsane && Math.random() < 0.4) lockstones = 1;
  } else if (isAct3Dungeon(dungeonId)) {
    if (t.rank === 'S') lockstones = isInsane ? 4 : isHard ? 3 : 2;
    else if (t.rank === 'A') lockstones = isInsane ? 3 : isHard ? 2 : 1;
    else if (t.rank === 'B') lockstones = isInsane ? 2 : 1;
    else if (t.rank === 'C' && isInsane) lockstones = 1;
  } else if (dungeonId === 'sun_pyramid' && t.rank === 'S' && isHard && Math.random() < 0.5) {
    lockstones = 1;
  }

  // Act III dungeons almost always reward Set Gear Shards; whole gear is rare and difficulty-scaled.
  const wholeChance = getVaultWholeGearChance(t.rank, dungeonId, params.difficulty);
  const bonusChance = getVaultBonusGearChance(t, dungeonId);
  const primaryGear =
    Math.random() < wholeChance
      ? rollGearByRatingTier(dungeonId, params.difficulty, t, params.heroClass)
      : undefined;
  const bonusGear =
    bonusChance > 0 && Math.random() < bonusChance
      ? rollGearByRatingTier(dungeonId, params.difficulty, t, params.heroClass)
      : undefined;

  const setShardGrants: SetShardGrant[] = [];
  if (!primaryGear && !bonusGear) {
    setShardGrants.push({
      setId: rollDungeonSetIdByTier(dungeonId, t),
      amount: getVaultSetShardRewardCount(params.difficulty, t.rank, dungeonId),
      sourceLabel: 'Dungeon Vault',
    });
  } else if (isAct3Dungeon(dungeonId)) {
    // Even on a rare whole-gear hit in Act III, grant half shard progress so every run feels rewarding
    setShardGrants.push({
      setId: rollDungeonSetIdByTier(dungeonId, t),
      amount: Math.max(2, Math.round(getVaultSetShardRewardCount(params.difficulty, t.rank, dungeonId) * 0.5)),
      sourceLabel: 'Vault Bonus Shards',
    });
  }

  return {
    gold,
    exp,
    shards,
    essence,
    ore,
    refinedOre,
    astralOre,
    stone,
    seals,
    crests: t.crests,
    spiritDew,
    soulFruit,
    iceDew,
    lockstones,
    primaryGear,
    bonusGear,
    setShardGrants,
    breakdown: params.breakdown,
  };
}
