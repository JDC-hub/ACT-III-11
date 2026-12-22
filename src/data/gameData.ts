import {
  Act2AscensionId,
  Act3AscensionId,
  CauldronBuffId,
  ComputedStats,
  DailyBountyDef,
  DungeonId,
  ElementOrigin,
  EnemyArchetype,
  EnemyKitProfile,
  EnemySkillDef,
  EnemyTier,
  EnemyUniqueMechanic,
  EquipSlot,
  FamiliarDef,
  GameState,
  GearClassVariant,
  GearItem,
  GearSubstat,
  GearSubstatId,
  GearUpgradeCost,
  HeroClassId,
  HeroGender,
  OutfitAppearance,
  PowerBreakdownCategory,
  QuestDef,
  Rarity,
  SettlementRank,
  SkillDef,
  SkillElement,
  StageDef,
} from '../types/game';
import { CONTINENTS } from './worldMapData';
import { computeFamiliarHeroBonuses } from './familiarData';
import {
  FAMILIAR_TRAIT_MAP,
  HERO_TRAIT_MAP,
  sumTraitIndexBonus,
} from './gachaOverhaulData';
import {
  TERRAVO_STORY_MONSTERS,
  TERRAVO_STORY_ROSTERS,
  getTerravoraStoryRoster,
  type TerravoraMonsterDef,
  type TerravoraStoryRoster,
} from './terravoraRosters';

export {
  TERRAVO_STORY_MONSTERS,
  TERRAVO_STORY_ROSTERS,
  getTerravoraStoryRoster,
  type TerravoraMonsterDef,
  type TerravoraStoryRoster,
};
import {
  computeArmyHeroBonuses,
  createEmptyTroops,
  getTownGarrisonPerks,
} from './troopData';
import {
  RELIC_PASSIVE_COLLECTION_MULT,
  computeRelicAndSetBonuses,
  normalizeRelicLoadoutState,
} from './relicData';
import {
  computeActiveMythicSets,
  computeGemTotals,
  getWeaponGemSocketCount,
  normalizeGemToken,
} from './phase2Systems';
import { computeFamiliarBondPassives, computeFormationBonuses } from './phase3Systems';
import { getTownSiegeBonusPct } from './phase4Systems';
import { computeCodexMilestoneBonuses } from './phase5Systems';
import { getRepExaltedStatBonusPct } from './actProgressionData';

import { getElementMultiplier as getSharedElementMultiplier } from '../../shared/combatMath';
export {
  MAX_PROLOGUE_LEVEL,
  MAX_PROLOGUE_RANK_INDEX,
  MAX_PROLOGUE_SLOT_LEVEL,
  MAX_FAMILIAR_LEVEL,
  MAX_CH1_LEVEL,
  MAX_CH1_RANK_INDEX,
  MAX_CH1_SLOT_LEVEL,
  MAX_CH1_SKILL_LEVEL,
  MAX_CH1_SKILL_RARITY,
  MAX_CH1_FAMILIAR_LEVEL,
  MAX_CH1_GEAR_TIER,
  ACT1_MAX_ACHIEVABLE_POWER,
  ACT2_UNLOCK_REQUIRED_POWER,
  ACT2_UNLOCK_REQUIRED_LEVEL,
  ACT2_UNLOCK_REQUIRED_RANK,
  MAX_CH2_LEVEL,
  MAX_CH2_RANK_INDEX,
  MAX_CH2_SLOT_LEVEL,
  MAX_CH2_SKILL_LEVEL,
  MAX_CH2_SKILL_RARITY,
  MAX_CH2_FAMILIAR_LEVEL,
  MAX_CH2_MAX_GAINABLE_CP,
  MAX_CH2_MAX_ENEMY_CP,
  MAX_CH3_LEVEL,
  MAX_CH3_RANK_INDEX,
  MAX_CH3_SLOT_LEVEL,
  MAX_CH3_SKILL_LEVEL,
  MAX_CH3_SKILL_RARITY,
  MAX_CH3_FAMILIAR_LEVEL,
  MAX_CH3_GEAR_LEVEL,
  MAX_CH3_MAX_GAINABLE_CP,
  MAX_CH3_MAX_ENEMY_CP,
  MAX_HERO_LEVEL,
  ACT_LEVEL_CAPS,
  getActCapForContinent,
} from './game/balanceConstants';
import {
  MAX_PROLOGUE_LEVEL,
  MAX_PROLOGUE_RANK_INDEX,
  MAX_PROLOGUE_SLOT_LEVEL,
  MAX_FAMILIAR_LEVEL,
  MAX_CH1_LEVEL,
  MAX_CH1_RANK_INDEX,
  MAX_CH1_SLOT_LEVEL,
  MAX_CH1_SKILL_LEVEL,
  MAX_CH1_SKILL_RARITY,
  MAX_CH1_FAMILIAR_LEVEL,
  MAX_CH1_GEAR_TIER,
  ACT1_MAX_ACHIEVABLE_POWER,
  ACT2_UNLOCK_REQUIRED_POWER,
  ACT2_UNLOCK_REQUIRED_LEVEL,
  ACT2_UNLOCK_REQUIRED_RANK,
  MAX_CH2_LEVEL,
  MAX_CH2_RANK_INDEX,
  MAX_CH2_SLOT_LEVEL,
  MAX_CH2_SKILL_LEVEL,
  MAX_CH2_SKILL_RARITY,
  MAX_CH2_FAMILIAR_LEVEL,
  MAX_CH2_MAX_GAINABLE_CP,
  MAX_CH2_MAX_ENEMY_CP,
  MAX_CH3_LEVEL,
  MAX_CH3_RANK_INDEX,
  MAX_CH3_SLOT_LEVEL,
  MAX_CH3_SKILL_LEVEL,
  MAX_CH3_SKILL_RARITY,
  MAX_CH3_FAMILIAR_LEVEL,
  MAX_CH3_GEAR_LEVEL,
  MAX_CH3_MAX_GAINABLE_CP,
  MAX_CH3_MAX_ENEMY_CP,
  MAX_HERO_LEVEL,
  ACT_LEVEL_CAPS,
  getActCapForContinent,
} from './game/balanceConstants';
export {
  getTodayDayKey,
  getEffectiveDailyKey,
  getMsUntilNextDailyReset,
  hashDailyString,
} from './game/dailyTime';
import {
  getEffectiveDailyKey,
  getTodayDayKey,
  seededPickUnique,
} from './game/dailyTime';
export {
  SETTLEMENT_RANK_BY_ID,
  SETTLEMENT_RANK_META,
  getSettlementRank,
  isDefendableSettlementRank,
  isDefendableSettlement,
  getProtectingCityForSettlement,
  getHubWagonRates,
  getHubUpgradeCost,
} from './game/settlementRanks';
export type { UpgradeableHubTier, SettlementRankMeta } from './game/settlementRanks';
import type { UpgradeableHubTier } from './game/settlementRanks';
import { getSettlementRank, SETTLEMENT_RANK_META } from './game/settlementRanks';
export {
  CAULDRON_BREWS,
  DAILY_BOUNTIES,
  PROLOGUE_DAILY_BOUNTIES,
  ACT2_DAILY_BOUNTIES,
  POST_ACT2_DAILY_BOUNTIES,
  ACT3_DAILY_BOUNTIES,
  ALL_DAILY_BOUNTIES,
  OVERFLOW_EXP_STEP,
  OVERFLOW_ACT2_EXP_STEP,
  ACT1_OVERFLOW_CARRYOVER_EXP_CAP,
  OVERFLOW_EXCHANGE_OPTIONS,
  OVERFLOW_ACT2_EXCHANGE_OPTIONS,
} from './game/bountiesAndOverflow';
export type {
  CauldronIngredientKind,
  CauldronIngredientReq,
  CauldronBrewDef,
} from './game/bountiesAndOverflow';
import type { CauldronIngredientKind } from './game/bountiesAndOverflow';
import {
  DAILY_BOUNTIES,
  PROLOGUE_DAILY_BOUNTIES,
  ACT2_DAILY_BOUNTIES,
  POST_ACT2_DAILY_BOUNTIES,
  ACT3_DAILY_BOUNTIES,
} from './game/bountiesAndOverflow';


export function getEnemyTierLevelOffset(tier: EnemyTier): number {
  switch (tier) {
    case 'elite':
      return 1;
    case 'miniboss':
      return 2;
    case 'boss':
      return 3;
    case 'continent_boss':
    case 'overlord':
      return 5;
    default:
      return 0;
  }
}

export function resolveUnitEnemyLevel(
  baseEnemyLevel: number,
  tier: EnemyTier,
  continentId?: string,
  allowExceedActCap = false
): number {
  const safeBase = Math.max(1, Math.round(baseEnemyLevel));
  const raw = safeBase + getEnemyTierLevelOffset(tier);
  if (allowExceedActCap) return raw;
  const actCap = getActCapForContinent(continentId);
  return Math.min(Math.max(safeBase, actCap), raw);
}

/**
 * Smooth baseline encounter Power curve keyed purely to enemyLevel:
 * - Lv. 1–10  (Prologue):  250 -> 2,800
 * - Lv. 11–30 (Pelagos):   3,480 -> 32,000
 * - Lv. 31–75 (Terravora): 42,600 -> 350,000
 * - Lv. 76–105 (Aetheris): 350,000 -> 7,500,000
 * - Lv. 106+   (Beyond):   7,500,000+
 */
export function getBaselinePowerForLevel(enemyLevel: number): number {
  const lv = Math.max(1, enemyLevel);
  if (lv <= 10) {
    return Math.round(250 + Math.pow((lv - 1) / 9, 1.35) * 2550);
  }
  if (lv <= 30) {
    return Math.round(2800 + Math.pow((lv - 10) / 20, 1.25) * 29200);
  }
  if (lv <= 75) {
    return Math.round(40000 + Math.pow((lv - 30) / 45, 1.15) * 310000);
  }
  if (lv <= 105) {
    return Math.round(350000 + Math.pow((lv - 75) / 30, 1.65) * 7150000);
  }
  return Math.round(7500000 + Math.pow((lv - 105) / 25, 1.35) * 6500000);
}

/**
 * Global Story Mode tuning calibrated against realistic ~70%-of-BiS clearing players
 * (since Post Act I / II / III preset accounts carry best-in-slot gear for their act).
 * Towers and Co-op Raids keep their own much harsher endgame multipliers.
 */
function getGlobalEnemyHardcoreScale(enemyLevel: number): {
  hp: number;
  atk: number;
  def: number;
} {
  const lv = Math.max(1, enemyLevel);
  if (lv <= 6) {
    const p = (lv - 1) / 5;
    return { hp: 1.15 + p * 0.15, atk: 1.05 + p * 0.1, def: 1.05 + p * 0.1 };
  }
  if (lv <= 30) {
    // Act I · Pelagos: tough for non-BiS Lv.30 players without blocking solo clears
    const p = (lv - 6) / 24;
    return { hp: 1.3 + p * 0.25, atk: 1.15 + p * 0.2, def: 1.15 + p * 0.1 };
  }
  if (lv <= 75) {
    // Act II · Terravora: steady hard wall above original without needing maxed BiS
    const p = (lv - 30) / 45;
    return { hp: 1.3 - p * 0.15, atk: 1.15 - p * 0.1, def: 1.15 - p * 0.05 };
  }
  // Act III · Aetheris: brutal progressive wall from Lv.76 to Lv.105
  const p = Math.min(1, Math.max(0, (lv - 75) / 30));
  return {
    hp: 1.55 + p * 0.35,
    atk: 1.15 + p * 0.2,
    def: 1.18 + p * 0.22,
  };
}

export function getEnemyStatsForLevel(
  enemyLevel: number,
  tier: EnemyTier = 'regular'
): { hp: number; atk: number; def: number } {
  const lv = Math.max(1, enemyLevel);
  const basePower = getBaselinePowerForLevel(lv);
  let baseHp: number;
  let baseAtk: number;

  if (lv <= 6) {
    baseHp = Math.max(70, Math.round(basePower * 0.38));
    baseAtk = Math.max(10, Math.round(basePower * 0.046));
  } else if (lv <= 30) {
    const p = (lv - 7) / 23;
    baseHp = Math.max(150, Math.round(basePower * (0.45 + p * 0.22)));
    baseAtk = Math.max(20, Math.round(basePower * (0.056 + p * 0.028)));
  } else {
    const p = Math.min(1, (lv - 30) / 45);
    baseHp = Math.round(basePower * (0.72 + p * 0.78));
    baseAtk = Math.round(basePower * (0.068 + p * 0.008));
  }

  const baseDef = Math.max(5, Math.round(baseAtk * 0.82));
  const hc = getGlobalEnemyHardcoreScale(lv);

  const tierScale =
    tier === 'continent_boss' || tier === 'overlord'
      ? { hp: 2.95, atk: 1.44, def: 1.4 }
      : tier === 'boss'
      ? { hp: 2.65, atk: 1.38, def: 1.35 }
      : tier === 'miniboss'
      ? { hp: 2.08, atk: 1.2, def: 1.25 }
      : tier === 'elite'
      ? { hp: 1.42, atk: 1.14, def: 1.15 }
      : { hp: 1.0, atk: 1.0, def: 1.0 };

  return {
    hp: Math.max(40, Math.round(baseHp * tierScale.hp * hc.hp)),
    atk: Math.max(6, Math.round(baseAtk * tierScale.atk * hc.atk)),
    def: Math.max(4, Math.round(baseDef * tierScale.def * hc.def)),
  };
}

/**
 * Calibrates regular-baseline enemy HP & ATK strictly to the encounter's displayed
 * Recommended Power (so a 4.2K CP boss doesn't end up with 40K HP from Lv-curve mismatch
 * or double boss multipliers). BattleArena scales miniboss/boss/harbinger multipliers once.
 */
export function getEnemyStatsForEncounter(
  enemyLevel: number,
  recommendedCp: number,
  tier: EnemyTier = 'regular'
): { hp: number; atk: number; def: number } {
  const lv = Math.max(1, enemyLevel);
  const cpRef = recommendedCp > 0 ? recommendedCp : getBaselinePowerForLevel(lv);
  // Keep enemy stats honest to the advertised recommended CP instead of silently capping them down
  const effectivePower = Math.max(250, cpRef);

  let baseHp: number;
  let baseAtk: number;
  if (lv <= 6) {
    baseHp = Math.max(68, Math.round(effectivePower * 0.4));
    baseAtk = Math.max(9, Math.round(effectivePower * 0.05));
  } else if (lv <= 30) {
    const p = Math.max(0, Math.min(1, (lv - 7) / 23));
    baseHp = Math.max(170, Math.round(effectivePower * (0.52 + p * 0.3)));
    baseAtk = Math.max(22, Math.round(effectivePower * (0.07 + p * 0.034)));
  } else {
    const p = Math.max(0, Math.min(1, (lv - 30) / 45));
    baseHp = Math.round(effectivePower * (0.94 + p * 0.8));
    baseAtk = Math.round(effectivePower * (0.072 + p * 0.008));
  }

  const baseDef = Math.max(5, Math.round(baseAtk * 0.82));
  const hc = getGlobalEnemyHardcoreScale(lv);
  const tierScale =
    tier === 'continent_boss' || tier === 'overlord'
      ? { hp: 2.95, atk: 1.44, def: 1.4 }
      : tier === 'boss'
      ? { hp: 2.65, atk: 1.38, def: 1.35 }
      : tier === 'miniboss'
      ? { hp: 2.08, atk: 1.2, def: 1.25 }
      : tier === 'elite'
      ? { hp: 1.42, atk: 1.14, def: 1.15 }
      : { hp: 1.0, atk: 1.0, def: 1.0 };

  return {
    hp: Math.max(40, Math.round(baseHp * tierScale.hp * hc.hp)),
    atk: Math.max(6, Math.round(baseAtk * tierScale.atk * hc.atk)),
    def: Math.max(4, Math.round(baseDef * tierScale.def * hc.def)),
  };
}

export function getEncounterRecommendedPower(
  enemyLevel: number,
  opts?: {
    waveCount?: number;
    bossTier?: EnemyTier;
    difficultyMult?: number;
  }
): number {
  const base = getBaselinePowerForLevel(enemyLevel);
  const waveMult = opts?.waveCount ? 0.94 + Math.min(5, Math.max(1, opts.waveCount)) * 0.02 : 1.0;
  const tierMult =
    opts?.bossTier === 'continent_boss' || opts?.bossTier === 'overlord'
      ? 1.06
      : opts?.bossTier === 'boss'
      ? 1.02
      : opts?.bossTier === 'miniboss'
      ? 1.0
      : 0.98;
  const diffMult = opts?.difficultyMult ?? 1.0;
  return Math.max(250, Math.round(base * waveMult * tierMult * diffMult));
}

/**
 * Pure stat-driven combat: no artificial level-cap or level-gap penalties.
 * Delta is preserved for UI readiness badges only; combat multipliers remain 1.0x.
 */
export function getLevelDeltaCombatModifiers(
  heroLevel: number,
  enemyLevel: number
): { outMult: number; inMult: number; delta: number } {
  const delta = heroLevel - enemyLevel;
  return { outMult: 1, inMult: 1, delta };
}

export function inferEnemyLevelFromPower(power: number): number {
  const p = Math.max(250, power);
  if (p <= 2800) {
    return Math.max(1, Math.min(10, Math.round(1 + Math.pow((p - 250) / 2550, 1 / 1.35) * 9)));
  }
  if (p <= 35000) {
    return Math.max(11, Math.min(30, Math.round(10 + Math.pow((p - 2800) / 29200, 1 / 1.25) * 20)));
  }
  if (p <= 350000) {
    return Math.max(31, Math.min(75, Math.round(30 + Math.pow((p - 40000) / 310000, 1 / 1.15) * 45)));
  }
  return Math.min(105, Math.round(75 + (p - 350000) / 8500));
}

export function hasTerravoraUnlocked(
  state:
    | Pick<GameState, 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes'>
    | undefined
): boolean {
  if (!state) return false;
  if (state.terravoraUnlocked) return true;
  if (state.reclaimedContinents?.includes('earth')) return true;
  const lib = state.liberatedNodes ?? [];
  return lib.some(
    (id) =>
      id.startsWith('terra_') ||
      id === 'sandstone_crossing' ||
      id === 'terracotta_landing' ||
      id === 'canyon_ward' ||
      id === 'earth_harbinger'
  );
}

export function hasAetherisUnlocked(
  state:
    | Pick<GameState, 'reclaimedContinents' | 'liberatedNodes'>
    | undefined
): boolean {
  if (!state) return false;
  if (state.reclaimedContinents?.includes('earth')) return true;
  if (state.reclaimedContinents?.includes('air')) return true;
  const lib = state.liberatedNodes ?? [];
  return lib.some((id) => id.startsWith('aether_') || id.startsWith('sky_'));
}

export interface Act2UnlockStatus {
  finaleCleared: boolean;
  levelMet: boolean;
  rankMet: boolean;
  powerMet: boolean;
  heroLevel: number;
  requiredLevel: number;
  rankIndex: number;
  requiredRankIndex: number;
  requiredRankName: string;
  heroPower: number;
  requiredPower: number;
  maxAct1Power: number;
  unlocked: boolean;
}

export function getAct2UnlockStatus(
  state: Pick<
    GameState,
    'reclaimedContinents' | 'level' | 'rankIndex' | 'terravoraUnlocked' | 'liberatedNodes'
  >,
  heroPower: number
): Act2UnlockStatus {
  const finaleCleared = Boolean(state.reclaimedContinents?.includes('water'));
  const levelMet = (state.level ?? 1) >= ACT2_UNLOCK_REQUIRED_LEVEL;
  const rankMet = (state.rankIndex ?? 0) >= ACT2_UNLOCK_REQUIRED_RANK;
  const powerMet = heroPower >= ACT2_UNLOCK_REQUIRED_POWER;
  const alreadyUnlocked = hasTerravoraUnlocked(state);
  return {
    finaleCleared,
    levelMet,
    rankMet,
    powerMet,
    heroLevel: state.level ?? 1,
    requiredLevel: ACT2_UNLOCK_REQUIRED_LEVEL,
    rankIndex: state.rankIndex ?? 0,
    requiredRankIndex: ACT2_UNLOCK_REQUIRED_RANK,
    requiredRankName: RANK_TIERS[ACT2_UNLOCK_REQUIRED_RANK]?.name ?? 'Adept III',
    heroPower,
    requiredPower: ACT2_UNLOCK_REQUIRED_POWER,
    maxAct1Power: ACT1_MAX_ACHIEVABLE_POWER,
    unlocked: alreadyUnlocked || (finaleCleared && levelMet && rankMet && powerMet),
  };
}

export type ProgressionScopeState =
  | (Pick<GameState, 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes'> & {
      highestStage?: number;
      level?: number;
    })
  | undefined;

export function getMaxHeroLevel(state: ProgressionScopeState): number {
  if (hasAetherisUnlocked(state)) return MAX_CH3_LEVEL;
  if (hasTerravoraUnlocked(state)) return MAX_CH2_LEVEL;
  if (!isPrologueCleared(state)) return MAX_PROLOGUE_LEVEL;
  return MAX_CH1_LEVEL;
}

export function getMaxRankIndex(state: ProgressionScopeState): number {
  if (hasAetherisUnlocked(state)) return MAX_CH3_RANK_INDEX;
  if (hasTerravoraUnlocked(state)) return MAX_CH2_RANK_INDEX;
  if (!isPrologueCleared(state)) return MAX_PROLOGUE_RANK_INDEX;
  return MAX_CH1_RANK_INDEX;
}

export function getContinentSlotCap(state: ProgressionScopeState): number {
  if (hasAetherisUnlocked(state)) return MAX_CH3_SLOT_LEVEL;
  if (hasTerravoraUnlocked(state)) return MAX_CH2_SLOT_LEVEL;
  if (!isPrologueCleared(state)) return MAX_PROLOGUE_SLOT_LEVEL;
  return MAX_CH1_SLOT_LEVEL;
}

export function getMaxSlotLevel(state: ProgressionScopeState): number {
  const continentCap = getContinentSlotCap(state);
  if (typeof state?.level === 'number' && Number.isFinite(state.level)) {
    return Math.max(1, Math.min(continentCap, Math.floor(state.level)));
  }
  return continentCap;
}

export function getMaxSkillLevel(
  state: Pick<GameState, 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes'> | undefined
): number {
  if (hasAetherisUnlocked(state)) return MAX_CH3_SKILL_LEVEL;
  return hasTerravoraUnlocked(state) ? MAX_CH2_SKILL_LEVEL : MAX_CH1_SKILL_LEVEL;
}

export function getMaxSkillRarity(
  state: Pick<GameState, 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes'> | undefined
): Rarity {
  if (hasAetherisUnlocked(state)) return MAX_CH3_SKILL_RARITY;
  return hasTerravoraUnlocked(state) ? MAX_CH2_SKILL_RARITY : MAX_CH1_SKILL_RARITY;
}

export function getContinentFamiliarCap(
  _state?: Pick<GameState, 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes'>
): number {
  return MAX_FAMILIAR_LEVEL;
}

export function getMaxFamiliarLevel(
  _state?:
    | (Pick<GameState, 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes'> & {
        level?: number;
      })
    | undefined
): number {
  // Familiars always grow independently of Hero level up to Lv. 200
  return MAX_FAMILIAR_LEVEL;
}

export const RANK_TIERS = [
  { name: 'Novice I', cap: 5, bonusMult: 1.0, badgeColor: '#64748B' },
  { name: 'Novice II', cap: 10, bonusMult: 1.03, badgeColor: '#64748B' },
  { name: 'Novice III', cap: 15, bonusMult: 1.06, badgeColor: '#475569' },
  { name: 'Adept I', cap: 20, bonusMult: 1.15, badgeColor: '#3B82F6' },
  { name: 'Adept II', cap: 25, bonusMult: 1.25, badgeColor: '#2563EB' },
  { name: 'Adept III', cap: 30, bonusMult: 1.36, badgeColor: '#1D4ED8' },
  { name: 'Journeyman I', cap: 35, bonusMult: 1.48, badgeColor: '#10B981' },
  { name: 'Journeyman II', cap: 40, bonusMult: 1.60, badgeColor: '#059669' },
  { name: 'Journeyman III', cap: 45, bonusMult: 1.72, badgeColor: '#047857' },
  { name: 'Specialist I', cap: 50, bonusMult: 1.85, badgeColor: '#0EA5E9' },
  { name: 'Specialist II', cap: 55, bonusMult: 1.98, badgeColor: '#0284C7' },
  { name: 'Specialist III', cap: 60, bonusMult: 2.11, badgeColor: '#0369A1' },
  { name: 'Veteran I', cap: 65, bonusMult: 2.24, badgeColor: '#F59E0B' },
  { name: 'Veteran II', cap: 70, bonusMult: 2.37, badgeColor: '#D97706' },
  { name: 'Veteran III', cap: 75, bonusMult: 2.50, badgeColor: '#B45309' },
  { name: 'Master I', cap: 80, bonusMult: 2.68, badgeColor: '#38BDF8' },
  { name: 'Master II', cap: 85, bonusMult: 2.88, badgeColor: '#0EA5E9' },
  { name: 'Master III', cap: 90, bonusMult: 3.12, badgeColor: '#818CF8' },
  { name: 'Grandmaster I', cap: 95, bonusMult: 3.38, badgeColor: '#C084FC' },
  { name: 'Grandmaster II', cap: 100, bonusMult: 3.66, badgeColor: '#F43F5E' },
  { name: 'Grandmaster III', cap: 105, bonusMult: 3.95, badgeColor: '#EF4444' },
];

export type PromoMaterialKey =
  | 'seaGlass'
  | 'coralAmber'
  | 'abyssalPearl'
  | 'ochreShard'
  | 'ironrootAmber'
  | 'slagQuartz'
  | 'basaltCore'
  | 'sunforgeRelic';

export type PelagosPromoMaterialKey = PromoMaterialKey;

export interface PromoMaterialMeta {
  key: PromoMaterialKey;
  name: string;
  tierRange: string;
  colorClass: string;
  accentHex: string;
  sourceHint: string;
  act: 1 | 2;
}

export const PELAGOS_PROMO_MATERIALS: Record<PromoMaterialKey, PromoMaterialMeta> = {
  seaGlass: {
    key: 'seaGlass',
    name: 'Sea-Glass Shard',
    tierRange: 'Ranks up to Lv.15',
    colorClass: 'text-cyan-300',
    accentHex: '#22D3EE',
    sourceHint: 'Prologue Story Missions & Pelagos Coastal POIs',
    act: 1,
  },
  coralAmber: {
    key: 'coralAmber',
    name: 'Tide-Heart Amber',
    tierRange: 'Ranks Lv.20–25',
    colorClass: 'text-amber-300',
    accentHex: '#F59E0B',
    sourceHint: 'Pelagos I-1–I-6 Story Missions & Pelagos Shrines/Wrecks',
    act: 1,
  },
  abyssalPearl: {
    key: 'abyssalPearl',
    name: 'Abyssal Pearl',
    tierRange: 'Rank Lv.30 Mastery',
    colorClass: 'text-fuchsia-300',
    accentHex: '#E879F9',
    sourceHint: 'Pelagos I-7–I-13 Story Missions & Eastern Map POIs',
    act: 1,
  },
  ochreShard: {
    key: 'ochreShard',
    name: 'Ochre Sun-Shard',
    tierRange: 'Journeyman I–II (Lv.35–40)',
    colorClass: 'text-amber-300',
    accentHex: '#F59E0B',
    sourceHint: 'Terravora II-1–II-6, Western Geodes & Deep Mines Sub-1–20',
    act: 2,
  },
  ironrootAmber: {
    key: 'ironrootAmber',
    name: 'Ironroot Amber',
    tierRange: 'Journeyman III–Specialist I (Lv.45–50)',
    colorClass: 'text-orange-300',
    accentHex: '#EA580C',
    sourceHint: 'Terravora II-7–II-12, Pyramid Dungeon 1 & Deep Mines Sub-21–40',
    act: 2,
  },
  slagQuartz: {
    key: 'slagQuartz',
    name: 'Slag-Heart Quartz',
    tierRange: 'Specialist II–III (Lv.55–60)',
    colorClass: 'text-emerald-300',
    accentHex: '#10B981',
    sourceHint: 'Terravora II-13–II-18, Eastern Geodes & Deep Mines Sub-41–65',
    act: 2,
  },
  basaltCore: {
    key: 'basaltCore',
    name: 'Basalt Void-Core',
    tierRange: 'Veteran I–II (Lv.65–70)',
    colorClass: 'text-violet-300',
    accentHex: '#8B5CF6',
    sourceHint: 'Terravora II-19–II-23 & Deep Mines Sub-66–85',
    act: 2,
  },
  sunforgeRelic: {
    key: 'sunforgeRelic',
    name: 'Sunforge Crown Relic',
    tierRange: 'Veteran III Capstone (Lv.75)',
    colorClass: 'text-yellow-300',
    accentHex: '#FACC15',
    sourceHint: 'Terravora II-24–II-25, Deep Mines Sub-86–100 & Late Contracts',
    act: 2,
  },
};

export interface RankPromotionCost {
  gold: number;
  materialKey: PromoMaterialKey;
  materialName: string;
  materialCount: number;
  nextCap: number;
}

export function getRankPromotionCost(
  currentRankIdx: number,
  maxRankIdx = MAX_CH1_RANK_INDEX
): RankPromotionCost | null {
  if (currentRankIdx < 0 || currentRankIdx >= Math.min(maxRankIdx, RANK_TIERS.length - 1)) {
    return null;
  }
  const nextRank = RANK_TIERS[currentRankIdx + 1];
  if (nextRank.cap <= 15) {
    const step = currentRankIdx + 1; // 1, 2 -> cap 10, 15
    return {
      gold: 60 + step * 80,
      materialKey: 'seaGlass',
      materialName: PELAGOS_PROMO_MATERIALS.seaGlass.name,
      materialCount: 2 + step * 2, // 4, 6
      nextCap: nextRank.cap,
    };
  }
  if (nextRank.cap <= 25) {
    const step = currentRankIdx - 1; // 1, 2 -> cap 20, 25
    return {
      gold: 260 + step * 320,
      materialKey: 'coralAmber',
      materialName: PELAGOS_PROMO_MATERIALS.coralAmber.name,
      materialCount: 3 + step * 3, // 6, 9
      nextCap: nextRank.cap,
    };
  }
  if (nextRank.cap <= 30) {
    return {
      gold: 1400,
      materialKey: 'abyssalPearl',
      materialName: PELAGOS_PROMO_MATERIALS.abyssalPearl.name,
      materialCount: 10,
      nextCap: nextRank.cap,
    };
  }
  // Terravora Act II Ranks (Lv.35..75) across 5 materials
  if (nextRank.cap <= 40) {
    const step = nextRank.cap === 35 ? 0 : 1;
    return {
      gold: 2400 + step * 800,
      materialKey: 'ochreShard',
      materialName: PELAGOS_PROMO_MATERIALS.ochreShard.name,
      materialCount: 6 + step * 3, // 6, 9
      nextCap: nextRank.cap,
    };
  }
  if (nextRank.cap <= 50) {
    const step = nextRank.cap === 45 ? 0 : 1;
    return {
      gold: 4200 + step * 1300,
      materialKey: 'ironrootAmber',
      materialName: PELAGOS_PROMO_MATERIALS.ironrootAmber.name,
      materialCount: 8 + step * 3, // 8, 11
      nextCap: nextRank.cap,
    };
  }
  if (nextRank.cap <= 60) {
    const step = nextRank.cap === 55 ? 0 : 1;
    return {
      gold: 7000 + step * 2000,
      materialKey: 'slagQuartz',
      materialName: PELAGOS_PROMO_MATERIALS.slagQuartz.name,
      materialCount: 10 + step * 3, // 10, 13
      nextCap: nextRank.cap,
    };
  }
  if (nextRank.cap <= 70) {
    const step = nextRank.cap === 65 ? 0 : 1;
    return {
      gold: 11500 + step * 3000,
      materialKey: 'basaltCore',
      materialName: PELAGOS_PROMO_MATERIALS.basaltCore.name,
      materialCount: 12 + step * 3, // 12, 15
      nextCap: nextRank.cap,
    };
  }
  return {
    gold: 20000,
    materialKey: 'sunforgeRelic',
    materialName: PELAGOS_PROMO_MATERIALS.sunforgeRelic.name,
    materialCount: 18,
    nextCap: nextRank.cap,
  };
}

export function rollTerravoraPromoMaterial(
  enemyLevel: number,
  isFinalWave: boolean,
  hasElite: boolean
): { key: PromoMaterialKey; count: number } | null {
  const dropChance = isFinalWave ? 1.0 : hasElite ? 0.6 : 0.4;
  if (Math.random() > dropChance) return null;

  const lv = Math.max(31, enemyLevel);
  const count = isFinalWave ? (lv >= 58 ? 3 : 2) : 1;
  if (lv <= 44) {
    return { key: 'ochreShard', count };
  }
  if (lv <= 56) {
    return {
      key: Math.random() < 0.2 && lv <= 47 ? 'ochreShard' : 'ironrootAmber',
      count,
    };
  }
  if (lv <= 66) {
    return {
      key: Math.random() < 0.2 && lv <= 59 ? 'ironrootAmber' : 'slagQuartz',
      count,
    };
  }
  if (lv <= 72) {
    return {
      key: Math.random() < 0.2 && lv <= 68 ? 'slagQuartz' : 'basaltCore',
      count,
    };
  }
  return {
    key: Math.random() < 0.25 && lv <= 74 ? 'basaltCore' : 'sunforgeRelic',
    count,
  };
}

export function rollStoryPromoMaterial(
  stageId: number,
  isFinalWave: boolean,
  hasElite: boolean,
  enemyLevel?: number,
  continentId?: string
): { key: PromoMaterialKey; count: number } | null {
  if (continentId === 'earth' || (enemyLevel !== undefined && enemyLevel >= 31)) {
    return rollTerravoraPromoMaterial(enemyLevel ?? 31, isFinalWave, hasElite);
  }
  const dropChance = isFinalWave ? 1.0 : hasElite ? 0.55 : 0.35;
  if (Math.random() > dropChance) return null;

  const lv = enemyLevel ?? (stageId <= 17 ? Math.min(10, stageId) : Math.min(30, 10 + Math.round((stageId - 17) * 0.52)));
  const count = isFinalWave ? (lv >= 20 ? 2 : 1) : 1;
  if (lv <= 14) {
    return { key: 'seaGlass', count };
  }
  if (lv <= 23) {
    if (lv <= 16 && Math.random() < 0.25) {
      return { key: 'seaGlass', count };
    }
    return { key: 'coralAmber', count };
  }
  if (lv <= 25 && Math.random() < 0.25) {
    return { key: 'coralAmber', count };
  }
  return { key: 'abyssalPearl', count };
}

export type ContinentIngredientKey = 'emberRoot' | 'tideKelp' | 'iceDew';


export const CONTINENT_POTION_INGREDIENTS: Record<
  ContinentIngredientKey,
  {
    key: ContinentIngredientKey;
    name: string;
    region: string;
  }
> = {
  emberRoot: {
    key: 'emberRoot',
    name: 'Ember Root',
    region: 'Valenport Foothills & Redhand Ridge',
  },
  tideKelp: {
    key: 'tideKelp',
    name: 'Tide Kelp',
    region: 'Pelagos Reefs & Coastal Harbors',
  },
  iceDew: {
    key: 'iceDew',
    name: 'Ice Dew',
    region: 'Northern Pelagos Frost Frontier',
  },
};

export function resolveStagePotionIngredientKey(params: {
  stageId: number;
  continentId?: string;
  locationId?: string;
  biome?: string;
  cathedralFloor?: number;
  dungeonDifficulty?: 'normal' | 'hard' | 'insane';
  enemyLevel?: number;
  recommendedCp?: number;
}): ContinentIngredientKey {
  const loc = params.locationId ?? '';
  const lv = params.enemyLevel ?? 1;
  if (params.continentId === 'earth') {
    if (lv >= 58 || loc.includes('sunforge') || loc.includes('basalt') || loc.includes('cragspire')) {
      return 'iceDew';
    }
    if (lv >= 45 || loc.includes('ironroot') || loc.includes('mossforge')) {
      return 'tideKelp';
    }
    return 'emberRoot';
  }
  if (
    params.cathedralFloor ||
    params.dungeonDifficulty ||
    params.biome === 'spire' ||
    loc === 'frostcrown_spire' ||
    loc === 'frostveil_outpost' ||
    loc === 'tidehollow' ||
    loc === 'glass_tide_cathedral' ||
    loc === 'outpost_rimeblight' ||
    loc === 'megacamp_eclipse' ||
    (params.stageId >= 22 && params.stageId <= 26) ||
    (params.stageId >= 36 && params.stageId <= 39) ||
    (params.stageId >= 95 && params.stageId <= 96 && lv >= 20)
  ) {
    return 'iceDew';
  }
  if (
    loc === 'mistwatch' ||
    loc === 'shellcove' ||
    loc === 'reef_trade_city' ||
    loc === 'amberfin_pier' ||
    loc === 'saltwind_reach' ||
    loc.startsWith('solstice') ||
    loc === 'outpost_dreadreef' ||
    loc === 'outpost_gloomwake' ||
    loc === 'smugglers_cove' ||
    (params.stageId >= 18 && params.stageId <= 21) ||
    (params.stageId >= 27 && params.stageId <= 31) ||
    (params.stageId >= 42 && params.stageId <= 56) ||
    (params.stageId >= 92 && params.stageId <= 94)
  ) {
    return 'tideKelp';
  }
  return 'emberRoot';
}

export function rollStagePotionIngredient(params: {
  stageId: number;
  continentId?: string;
  locationId?: string;
  biome?: string;
  cathedralFloor?: number;
  dungeonDifficulty?: 'normal' | 'hard' | 'insane';
  enemyLevel?: number;
  recommendedCp?: number;
  isBossClear: boolean;
  isFinalWave: boolean;
  hasElite: boolean;
}): { key: ContinentIngredientKey; count: number } | null {
  const key = resolveStagePotionIngredientKey(params);
  if (params.cathedralFloor) {
    return { key, count: params.cathedralFloor >= 40 ? 2 : 1 };
  }
  if (params.dungeonDifficulty) {
    return { key, count: params.dungeonDifficulty === 'hard' ? 3 : 2 };
  }
  const chance = params.isBossClear || params.isFinalWave ? 0.9 : params.hasElite ? 0.55 : 0.35;
  if (Math.random() > chance) return null;
  const count = params.isBossClear && params.stageId >= 25 ? 2 : 1;
  return { key, count };
}

export const ENEMY_TIER_CONFIG: Record<
  EnemyTier,
  {
    rank: number;
    label: string;
    showTag: boolean;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    glowHex: string;
  }
> = {
  regular: {
    rank: 1,
    label: 'Regular',
    showTag: false,
    badgeBg: 'bg-slate-800',
    badgeBorder: 'border-slate-600',
    badgeText: 'text-slate-300',
    glowHex: '#94A3B8',
  },
  elite: {
    rank: 2,
    label: 'ELITE',
    showTag: true,
    badgeBg: 'bg-emerald-950/90',
    badgeBorder: 'border-emerald-400',
    badgeText: 'text-emerald-300',
    glowHex: '#22C55E',
  },
  miniboss: {
    rank: 3,
    label: 'MINI-BOSS',
    showTag: true,
    badgeBg: 'bg-yellow-950/90',
    badgeBorder: 'border-yellow-400',
    badgeText: 'text-yellow-300',
    glowHex: '#FACC15',
  },
  boss: {
    rank: 4,
    label: 'BOSS',
    showTag: true,
    badgeBg: 'bg-orange-950/90',
    badgeBorder: 'border-orange-400',
    badgeText: 'text-orange-300',
    glowHex: '#F97316',
  },
  continent_boss: {
    rank: 5,
    label: 'CONTINENT BOSS',
    showTag: true,
    badgeBg: 'bg-red-950/90',
    badgeBorder: 'border-red-400',
    badgeText: 'text-red-300',
    glowHex: '#EF4444',
  },
  overlord: {
    rank: 6,
    label: 'OVERLORD',
    showTag: true,
    badgeBg: 'bg-purple-950/95',
    badgeBorder: 'border-fuchsia-400',
    badgeText: 'text-fuchsia-200',
    glowHex: '#C084FC',
  },
};

export const CLASS_PATH_COLORS = {
  swordsman: '#EF4444', // Red
  mage: '#3B82F6',      // Blue
  knight: '#F97316',    // Orange (all Knight path classes)
  assassin: '#A855F7',  // Purple (all Assassin path classes)
  cleric: '#22C55E',    // Green (all Cleric path classes)
  sorcerer: '#3B82F6',  // Blue (all Sorcerer path classes)
} as const;

export function getClassPathAccentColor(classOrAscId: string | null | undefined): string {
  const key = String(classOrAscId ?? '').toLowerCase();
  if (key === 'knight' || key === 'paladin' || key.includes('knight') || key.includes('paladin')) {
    return CLASS_PATH_COLORS.knight;
  }
  if (key === 'assassin' || key === 'slayer' || key.includes('assassin') || key.includes('slayer')) {
    return CLASS_PATH_COLORS.assassin;
  }
  if (key === 'cleric' || key === 'priest' || key.includes('cleric') || key.includes('priest')) {
    return CLASS_PATH_COLORS.cleric;
  }
  if (key === 'sorcerer' || key === 'archmage' || key.includes('sorcerer') || key.includes('archmage')) {
    return CLASS_PATH_COLORS.sorcerer;
  }
  if (key === 'mage') return CLASS_PATH_COLORS.mage;
  return CLASS_PATH_COLORS.swordsman;
}

export const HERO_CLASSES: Record<
  HeroClassId,
  {
    id: HeroClassId;
    name: string;
    weaponType: 'Sword' | 'Staff';
    accentColor: string;
    traitPcts: { atk: number; def: number; hp: number; spd: number };
    statWeights: { atk: number; def: number; hp: number; spd: number; crit: number };
  }
> = {
  swordsman: {
    id: 'swordsman',
    name: 'Swordsman',
    weaponType: 'Sword',
    accentColor: CLASS_PATH_COLORS.swordsman,
    traitPcts: { atk: 11, def: 13, hp: 13, spd: 7 },
    statWeights: { atk: 1.08, def: 1.18, hp: 1.18, spd: 0.98, crit: 12 },
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    weaponType: 'Staff',
    accentColor: CLASS_PATH_COLORS.mage,
    traitPcts: { atk: 17, def: 7, hp: 8, spd: 12 },
    statWeights: { atk: 1.24, def: 0.98, hp: 1.0, spd: 1.18, crit: 14 },
  },
};

export interface Act2AscensionDef {
  id: Act2AscensionId;
  baseClass: HeroClassId;
  name: string;
  role: 'Sustain / Tank' | 'DPS / Debuff' | 'Sustain / Heal' | 'DPS / Burst';
  act3NextId: Act3AscensionId;
  act3NextName: string;
  accentColor: string;
  summary: string;
  traitPcts: { atk: number; def: number; hp: number; spd: number };
  statMults: { atk: number; def: number; hp: number; spd: number };
  passiveBonuses: {
    critRate?: number;
    critDmg?: number;
    dmgRed?: number;
    defPen?: number;
    skillDmgBonus?: number;
    lightGainBonus?: number;
    healPotencyPct?: number;
    thornsPct?: number;
  };
}

export const ACT2_ASCENSIONS: Record<Act2AscensionId, Act2AscensionDef> = {
  knight: {
    id: 'knight',
    baseClass: 'swordsman',
    name: 'Knight',
    role: 'Sustain / Tank',
    act3NextId: 'paladin',
    act3NextName: 'Paladin',
    accentColor: CLASS_PATH_COLORS.knight,
    summary: 'Fortified vanguard tank with the highest shield cap and mitigation, trading offense for ironclad defense.',
    traitPcts: { atk: 5, def: 19, hp: 18, spd: 4 },
    statMults: { atk: 0.72, def: 1.24, hp: 1.18, spd: 0.9 },
    passiveBonuses: { dmgRed: 10, thornsPct: 14, lightGainBonus: 5 },
  },
  assassin: {
    id: 'assassin',
    baseClass: 'swordsman',
    name: 'Assassin',
    role: 'DPS / Debuff',
    act3NextId: 'slayer',
    act3NextName: 'Slayer',
    accentColor: CLASS_PATH_COLORS.assassin,
    summary: 'Fragile shadow duelist stacking lethal self-buffs, crits, and armor-shredding strikes with minimal defense.',
    traitPcts: { atk: 17, def: 5, hp: 6, spd: 16 },
    statMults: { atk: 1.04, def: 0.58, hp: 0.68, spd: 1.18 },
    passiveBonuses: { critRate: 14, critDmg: 28, defPen: 14 },
  },
  cleric: {
    id: 'cleric',
    baseClass: 'mage',
    name: 'Cleric',
    role: 'Sustain / Heal',
    act3NextId: 'priest',
    act3NextName: 'Priest',
    accentColor: CLASS_PATH_COLORS.cleric,
    summary: 'Devoted healer and buffer with restorative hymns, cleanses, and wards, but very low direct damage.',
    traitPcts: { atk: 5, def: 13, hp: 17, spd: 9 },
    statMults: { atk: 0.62, def: 1.1, hp: 1.16, spd: 0.98 },
    passiveBonuses: { lightGainBonus: 8, healPotencyPct: 18, dmgRed: 4 },
  },
  sorcerer: {
    id: 'sorcerer',
    baseClass: 'mage',
    name: 'Sorcerer',
    role: 'DPS / Burst',
    act3NextId: 'archmage',
    act3NextName: 'Archmage',
    accentColor: CLASS_PATH_COLORS.sorcerer,
    summary: 'Pure glass-cannon caster dealing massive elemental burst damage with no shields, self-buffs, or damage reduction.',
    traitPcts: { atk: 21, def: 1, hp: 4, spd: 12 },
    statMults: { atk: 0.94, def: 0.42, hp: 0.72, spd: 1.06 },
    passiveBonuses: { skillDmgBonus: 16, critRate: 10, defPen: 10 },
  },
};

export const ACT3_ASCENSIONS: Record<
  Act3AscensionId,
  { id: Act3AscensionId; fromAct2: Act2AscensionId; name: string; role: string; accentColor: string }
> = {
  paladin: { id: 'paladin', fromAct2: 'knight', name: 'Paladin', role: 'Sustain / Tank', accentColor: CLASS_PATH_COLORS.knight },
  slayer: { id: 'slayer', fromAct2: 'assassin', name: 'Slayer', role: 'DPS / Debuff', accentColor: CLASS_PATH_COLORS.assassin },
  priest: { id: 'priest', fromAct2: 'cleric', name: 'Priest', role: 'Sustain / Heal', accentColor: CLASS_PATH_COLORS.cleric },
  archmage: { id: 'archmage', fromAct2: 'sorcerer', name: 'Archmage', role: 'DPS / Burst', accentColor: CLASS_PATH_COLORS.sorcerer },
};

export function getAct2BranchesForClass(baseClass: HeroClassId): Act2AscensionDef[] {
  return (Object.values(ACT2_ASCENSIONS) as Act2AscensionDef[]).filter(
    (b) => b.baseClass === baseClass
  );
}

export function getActiveAscensionDef(
  heroClass: HeroClassId,
  ascendedClass?: Act2AscensionId | null
): Act2AscensionDef | null {
  if (!ascendedClass) return null;
  const def = ACT2_ASCENSIONS[ascendedClass];
  return def && def.baseClass === heroClass ? def : null;
}

export function getAct3AscensionDef(
  act3AscendedClass?: Act3AscensionId | null,
  fallbackAct2?: Act2AscensionId | null
): { id: Act3AscensionId; fromAct2: Act2AscensionId; name: string; role: string; accentColor: string } | null {
  if (act3AscendedClass && ACT3_ASCENSIONS[act3AscendedClass]) {
    return ACT3_ASCENSIONS[act3AscendedClass];
  }
  if (fallbackAct2 && ACT2_ASCENSIONS[fallbackAct2]) {
    const nextId = ACT2_ASCENSIONS[fallbackAct2].act3NextId;
    if (nextId && ACT3_ASCENSIONS[nextId]) return ACT3_ASCENSIONS[nextId];
  }
  return null;
}

export function getEffectiveHeroClassLabel(
  heroClass: HeroClassId,
  ascendedClass?: Act2AscensionId | null,
  act3OrUnlocked?: Act3AscensionId | boolean | null
): string {
  const asc = getActiveAscensionDef(heroClass, ascendedClass);
  if (typeof act3OrUnlocked === 'string' && ACT3_ASCENSIONS[act3OrUnlocked]) {
    return ACT3_ASCENSIONS[act3OrUnlocked].name;
  }
  if (act3OrUnlocked === true && asc?.act3NextId && ACT3_ASCENSIONS[asc.act3NextId]) {
    return ACT3_ASCENSIONS[asc.act3NextId].name;
  }
  return asc ? asc.name : HERO_CLASSES[heroClass].name;
}

export const RARITY_ORDER: Rarity[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
  'ancient',
  'divine',
  'immortal',
];

export const MAX_PROLOGUE_GEAR_LEVEL = 15;
export const MAX_CH1_GEAR_LEVEL = 30;
export const MAX_CH2_GEAR_LEVEL = 75;

export const PROLOGUE_LOOT_TABLE: Rarity[] = ['common', 'uncommon', 'rare'];
export const PROLOGUE_STORY_LOOT_TABLE: Rarity[] = ['common', 'uncommon'];
export const CHAPTER1_STORY_LOOT_TABLE: Rarity[] = ['rare', 'epic'];

export const LEGENDARY_PLUS_RARITIES: Rarity[] = [
  'legendary',
  'mythic',
  'ancient',
  'divine',
  'immortal',
];

export const MYTHIC_PLUS_RARITIES: Rarity[] = [
  'mythic',
  'ancient',
  'divine',
  'immortal',
];

export const SUBSTAT_CAPS = {
  critRate: 75,
  defPen: 55,
  dmgRed: 30,
  lifesteal: 10,
  statusResist: 60,
} as const;

export const RARITY_CONFIG: Record<
  Rarity,
  {
    label: string;
    ring: string;
    bg: string;
    text: string;
    hex: string;
    mult: number;
    sellGold: number;
    salvageOre: number;
    salvageRefinedOre: number;
    salvageShards: number;
  }
> = {
  common: {
    label: 'Common',
    ring: 'border-slate-400',
    bg: 'bg-slate-800/80',
    text: 'text-slate-300',
    hex: '#9CA3AF',
    mult: 1.0,
    sellGold: 8,
    salvageOre: 1,
    salvageRefinedOre: 0,
    salvageShards: 1,
  },
  uncommon: {
    label: 'Uncommon',
    ring: 'border-emerald-500',
    bg: 'bg-emerald-950/70',
    text: 'text-emerald-400',
    hex: '#22C55E',
    mult: 1.22,
    sellGold: 18,
    salvageOre: 2,
    salvageRefinedOre: 0,
    salvageShards: 2,
  },
  rare: {
    label: 'Rare',
    ring: 'border-blue-500',
    bg: 'bg-blue-950/70',
    text: 'text-blue-400',
    hex: '#3B82F6',
    mult: 1.48,
    sellGold: 40,
    salvageOre: 3,
    salvageRefinedOre: 0,
    salvageShards: 4,
  },
  epic: {
    label: 'Epic',
    ring: 'border-purple-500',
    bg: 'bg-purple-950/70',
    text: 'text-purple-400',
    hex: '#A855F7',
    mult: 1.8,
    sellGold: 90,
    salvageOre: 5,
    salvageRefinedOre: 1,
    salvageShards: 7,
  },
  legendary: {
    label: 'Legendary',
    ring: 'border-orange-500',
    bg: 'bg-orange-950/70',
    text: 'text-orange-400',
    hex: '#F97316',
    mult: 2.2,
    sellGold: 200,
    salvageOre: 8,
    salvageRefinedOre: 2,
    salvageShards: 12,
  },
  mythic: {
    label: 'Mythic',
    ring: 'border-yellow-400',
    bg: 'bg-yellow-950/70',
    text: 'text-yellow-300',
    hex: '#EAB308',
    mult: 2.68,
    sellGold: 420,
    salvageOre: 12,
    salvageRefinedOre: 3,
    salvageShards: 20,
  },
  ancient: {
    label: 'Ancient',
    ring: 'border-red-500',
    bg: 'bg-red-950/70',
    text: 'text-red-400',
    hex: '#EF4444',
    mult: 3.25,
    sellGold: 850,
    salvageOre: 18,
    salvageRefinedOre: 4,
    salvageShards: 32,
  },
  divine: {
    label: 'Divine',
    ring: 'border-white shadow-[0_0_12px_rgba(255,255,255,0.45)]',
    bg: 'bg-slate-100/15',
    text: 'text-white',
    hex: '#F8FAFC',
    mult: 3.95,
    sellGold: 1750,
    salvageOre: 26,
    salvageRefinedOre: 6,
    salvageShards: 48,
  },
  immortal: {
    label: 'Immortal',
    ring: 'rarity-rainbow-ring',
    bg: 'bg-slate-900',
    text: 'rarity-rainbow-text font-black',
    hex: '#F472B6',
    mult: 4.9,
    sellGold: 3500,
    salvageOre: 40,
    salvageRefinedOre: 9,
    salvageShards: 75,
  },
};

export const SEAL_SHARD_COST = 150;
export const SPECIAL_SEAL_SHARD_COST = 600;
export const SKILL_MAX_STARS = 5;

/**
 * Maps each Act's primary continent to the element inherited by that Act's
 * neutral (shared across subclasses) ultimate skills.
 */
export const ACT_CONTINENT_ELEMENT_MAP: Record<1 | 2 | 3 | 4, SkillElement> = {
  1: 'Water', // Pelagos
  2: 'Earth', // Terravora (Act II neutral ultimates)
  3: 'Air', // Aetheris
  4: 'Fire', // Pyrothar
};

export function getContinentNeutralUltimateElement(act: 1 | 2 | 3 | 4): SkillElement {
  return ACT_CONTINENT_ELEMENT_MAP[act];
}

/**
 * Resolves the element of the main (starter / already-given) ultimate skill.
 * Always remains 'Light' until Darkness is introduced as a playable origin in
 * later seasons (do not surface the future Darkness branch in player-facing UI).
 */
export function getMainUltimateElement(origin: ElementOrigin = 'Light'): SkillElement {
  return origin === 'Dark' ? 'Void' : 'Light';
}

/**
 * NOTE: Adding new Light skills to `SKILLS` automatically updates both Prayer
 * drop pools and the Gacha Odds List popup (`src/utils/gachaOdds.ts`).
 */
export const SKILLS: SkillDef[] = [
  // --- SWORDSMAN: LIGHT (PROLOGUE ENABLED) ---
  {
    id: 'sw_earth_cleave',
    name: 'Bastion Cleave',
    classType: 'swordsman',
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 8.0,
    flatAtk: 64,
    atkPercent: 122,
    hits: 2,
    color: '#D97706',
    unlockCostShards: 5,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'armor_break',
      name: 'Sunder',
      turns: 2,
      value: 20,
      color: '#F59E0B',
      desc: '-20% DEF for 2T',
      chance: 0.6,
    },
  },
  {
    id: 'sw_fire_edge',
    name: 'Cinder Edge',
    classType: 'swordsman',
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 2,
    cooldownSec: 4.5,
    flatAtk: 54,
    atkPercent: 114,
    hits: 2,
    color: '#F97316',
    unlockCostShards: 0,
    vfxPattern: 'ember_sweep',
    applyDebuff: {
      id: 'burn',
      name: 'Cinder Burn',
      turns: 2,
      value: 4,
      color: '#FB923C',
      desc: 'Scorches HP each turn',
      chance: 0.45,
    },
  },
  {
    id: 'sw_water_surge',
    name: 'Tidecutter',
    classType: 'swordsman',
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 5.5,
    flatAtk: 50,
    atkPercent: 112,
    hits: 2,
    color: '#0EA5E9',
    unlockCostShards: 5,
    vfxPattern: 'blade_arc',
  },
  {
    id: 'sw_air_flurry',
    name: 'Gale Flurry',
    classType: 'swordsman',
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 6.5,
    flatAtk: 56,
    atkPercent: 122,
    hits: 3,
    color: '#10B981',
    unlockCostShards: 5,
    vfxPattern: 'tempest_vortex',
  },
  // --- ACT II SWORDSMAN ASCENSIONS (KNIGHT & ASSASSIN) ---
  {
    id: 'sw_knight_chains',
    name: 'Bastion Chains',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 9.0,
    flatAtk: 34,
    atkPercent: 72,
    hits: 2,
    color: '#F59E0B',
    unlockCostShards: 0,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'chained',
      name: 'Chained',
      turns: 2,
      value: 16,
      color: '#94A3B8',
      desc: 'Bound in iron chains: -16% ATK & -20% DEF',
      chance: 0.95,
    },
    applySelfBuff: {
      id: 'aegis',
      name: 'Knight Bulwark',
      turns: 2,
      value: 12,
      color: '#F59E0B',
      desc: '-12% damage taken',
    },
  },
  {
    id: 'sw_knight_phalanx',
    name: 'Iron Phalanx',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 7.5,
    flatAtk: 36,
    atkPercent: 76,
    hits: 2,
    color: '#FBBF24',
    unlockCostShards: 0,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'thorns',
      name: 'Vanguard Spikes',
      turns: 2,
      value: 14,
      color: '#F97316',
      desc: 'Reflects damage back to attackers',
    },
  },
  {
    id: 'sw_assassin_chains',
    name: 'Shadow Shackles',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.5,
    flatAtk: 52,
    atkPercent: 112,
    hits: 3,
    color: '#F43F5E',
    unlockCostShards: 0,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'armor_break',
      name: 'Shadow Rend',
      turns: 2,
      value: 22,
      color: '#F43F5E',
      desc: '-22% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_assassin_blink',
    name: 'Nightstep Sever',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 6.0,
    flatAtk: 58,
    atkPercent: 122,
    hits: 4,
    color: '#E11D48',
    unlockCostShards: 0,
    vfxPattern: 'shadow_blink',
    applyDebuff: {
      id: 'marked',
      name: 'Death Mark',
      turns: 2,
      value: 20,
      color: '#FB7185',
      desc: '+20% damage taken',
      chance: 0.85,
    },
  },
  // --- ACT II SWORDSMAN: KNIGHT (6 NEW NORMALS + 1 CLASS ULT) ---
  {
    id: 'sw_kn_shield_bash',
    name: 'Seismic Shield Bash',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 6.0,
    flatAtk: 38,
    atkPercent: 80,
    shieldPercent: 8,
    hits: 2,
    color: '#D97706',
    unlockCostShards: 8,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'weaken',
      name: 'Concussed',
      turns: 2,
      value: 18,
      color: '#F59E0B',
      desc: '-18% enemy ATK for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_kn_fault_cleave',
    name: 'Faultline Cleave',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 6.5,
    flatAtk: 40,
    atkPercent: 86,
    hits: 2,
    color: '#F59E0B',
    unlockCostShards: 8,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'armor_break',
      name: 'Fault Sunder',
      turns: 2,
      value: 20,
      color: '#FBBF24',
      desc: '-20% enemy DEF for 2T',
      chance: 0.85,
    },
  },
  {
    id: 'sw_kn_vanguard_thrust',
    name: 'Bastion Lance',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 38,
    atkPercent: 78,
    bonusFromDefPct: 26,
    hits: 2,
    color: '#FACC15',
    unlockCostShards: 8,
    vfxPattern: 'blade_arc',
  },
  {
    id: 'sw_kn_retribution',
    name: 'Sun-Oath Counter',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 8.0,
    flatAtk: 40,
    atkPercent: 84,
    hits: 3,
    color: '#F97316',
    unlockCostShards: 8,
    vfxPattern: 'ember_sweep',
    applySelfBuff: {
      id: 'thorns',
      name: 'Sun-Oath Thorns',
      turns: 2,
      value: 18,
      color: '#F97316',
      desc: 'Reflects 18% damage taken',
    },
  },
  {
    id: 'sw_kn_bastion_wall',
    name: 'Bulwark of Stone',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 4,
    cooldownSec: 10.5,
    flatAtk: 0,
    atkPercent: 0,
    shieldPercent: 26,
    cleanseCount: 1,
    hits: 0,
    color: '#FBBF24',
    unlockCostShards: 8,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Stone Bulwark',
      turns: 2,
      value: 16,
      color: '#F59E0B',
      desc: '-16% damage taken for 2T',
    },
  },
  {
    id: 'sw_kn_war_banner',
    name: "Warlord's Standard",
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 5,
    cooldownSec: 11.5,
    flatAtk: 0,
    atkPercent: 0,
    shieldPercent: 18,
    lightGain: 15,
    hits: 0,
    color: '#FDE047',
    unlockCostShards: 8,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Banner Bulwark',
      turns: 2,
      value: 12,
      color: '#FACC15',
      desc: '-12% damage taken & +15 Light',
    },
  },
  {
    id: 'sw_knight_ult',
    name: 'Citadel Unbroken',
    classType: 'swordsman',
    ascensionId: 'knight',
    requiresAct2: true,
    origin: 'Light',
    element: 'Earth',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 17.0,
    flatAtk: 56,
    atkPercent: 112,
    shieldPercent: 22,
    bonusFromDefPct: 32,
    hits: 3,
    color: '#F59E0B',
    unlockCostShards: 12,
    vfxPattern: 'nova_cataclysm',
    applySelfBuff: {
      id: 'aegis',
      name: 'Citadel Aegis',
      turns: 2,
      value: 14,
      color: '#F59E0B',
      desc: '-14% damage taken for 2T',
    },
  },

  // --- ACT II SWORDSMAN: ASSASSIN (6 NEW NORMALS + 1 CLASS ULT) ---
  {
    id: 'sw_as_twin_fang',
    name: 'Twin Viper Fang',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 2,
    cooldownSec: 4.5,
    flatAtk: 58,
    atkPercent: 124,
    hits: 4,
    color: '#FB7185',
    unlockCostShards: 8,
    vfxPattern: 'shadow_blink',
    applyDebuff: {
      id: 'poison',
      name: 'Deep Bleed',
      turns: 2,
      value: 5,
      color: '#E11D48',
      desc: 'Loses 5% HP each turn',
      chance: 0.85,
    },
  },
  {
    id: 'sw_as_artery_slice',
    name: 'Rift Artery Slice',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 2,
    cooldownSec: 5.5,
    flatAtk: 60,
    atkPercent: 128,
    hits: 3,
    color: '#F43F5E',
    unlockCostShards: 8,
    vfxPattern: 'ember_sweep',
    applyDebuff: {
      id: 'armor_break',
      name: 'Rift Rend',
      turns: 2,
      value: 24,
      color: '#FB7185',
      desc: '-24% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_as_gorge_step',
    name: 'Canyon Gale Step',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 62,
    atkPercent: 132,
    hits: 3,
    color: '#10B981',
    unlockCostShards: 8,
    vfxPattern: 'tempest_vortex',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Gale Precision',
      turns: 2,
      value: 22,
      color: '#34D399',
      desc: '+22% ATK for 2T',
    },
  },
  {
    id: 'sw_as_guillotine',
    name: 'Fault Guillotine',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 4,
    cooldownSec: 8.5,
    flatAtk: 68,
    atkPercent: 146,
    bonusVsStaggeredPct: 40,
    hits: 2,
    color: '#E11D48',
    unlockCostShards: 8,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'marked',
      name: 'Execution Mark',
      turns: 2,
      value: 24,
      color: '#F43F5E',
      desc: '+24% damage taken',
      chance: 0.85,
    },
  },
  {
    id: 'sw_as_smoke_veil',
    name: 'Ashveil Mirage',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 4,
    cooldownSec: 9.0,
    flatAtk: 0,
    atkPercent: 0,
    cleanseCount: 1,
    bonusCdrSec: 1.0,
    lightGain: 12,
    hits: 0,
    color: '#38BDF8',
    unlockCostShards: 8,
    vfxPattern: 'tempest_vortex',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Shadow Tempo',
      turns: 2,
      value: 20,
      color: '#38BDF8',
      desc: '+20% ATK & -1.0s non-CDR skill CDs',
    },
  },
  {
    id: 'sw_as_blood_frenzy',
    name: 'Crimson Adrenaline',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 4,
    cooldownSec: 10.0,
    flatAtk: 0,
    atkPercent: 0,
    bonusCdrSec: 1.0,
    lightGain: 15,
    hits: 0,
    color: '#FB7185',
    unlockCostShards: 8,
    vfxPattern: 'shadow_blink',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Crimson Rush',
      turns: 2,
      value: 28,
      color: '#F43F5E',
      desc: '+28% ATK & -1.0s non-CDR skill CDs',
    },
  },
  {
    id: 'sw_assassin_ult',
    name: 'Phantom Eclipse',
    classType: 'swordsman',
    ascensionId: 'assassin',
    requiresAct2: true,
    origin: 'Light',
    element: 'Earth',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 15.5,
    flatAtk: 88,
    atkPercent: 176,
    bonusVsStaggeredPct: 45,
    hits: 5,
    color: '#E11D48',
    unlockCostShards: 12,
    vfxPattern: 'shadow_blink',
    applyDebuff: {
      id: 'marked',
      name: 'Eclipse Mark',
      turns: 2,
      value: 26,
      color: '#FB7185',
      desc: '+26% damage taken',
      chance: 1,
    },
  },

  // --- SWORDSMAN: PURE LIGHT & ACT II NEUTRAL ULTIMATES ---
  {
    id: 'sw_light_ult',
    name: 'Dawnbreaker',
    classType: 'swordsman',
    origin: 'Light',
    element: getMainUltimateElement('Light'),
    isUltimate: true,
    ultimateRole: 'main',
    cooldownTurns: 4,
    cooldownSec: 14.0,
    flatAtk: 86,
    atkPercent: 168,
    hits: 3,
    color: '#FACC15',
    unlockCostShards: 0,
    vfxPattern: 'nova_cataclysm',
  },
  {
    id: 'sw_act2_ult',
    name: 'Tectonic Sovereign',
    classType: 'swordsman',
    requiresAct2: true,
    origin: 'Light',
    element: getContinentNeutralUltimateElement(2),
    isUltimate: true,
    ultimateRole: 'neutral',
    cooldownTurns: 4,
    cooldownSec: 16.5,
    flatAtk: 80,
    atkPercent: 162,
    hits: 4,
    color: '#F59E0B',
    unlockCostShards: 12,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'armor_break',
      name: 'Sovereign Crush',
      turns: 2,
      value: 26,
      color: '#FBBF24',
      desc: '-26% enemy DEF for 2T',
      chance: 1,
    },
  },

  // --- SWORDSMAN: DARK (PROLOGUE LOCKED) ---
  {
    id: 'sw_blight_rend',
    name: 'Venom Rend',
    classType: 'swordsman',
    origin: 'Dark',
    element: 'Blight',
    cooldownTurns: 3,
    flatAtk: 58,
    atkPercent: 120,
    hits: 2,
    color: '#84CC16',
    unlockCostShards: 12,
    vfxPattern: 'venom_burst',
    applyDebuff: {
      id: 'poison',
      name: 'Venom',
      turns: 2,
      value: 4,
      color: '#84CC16',
      desc: 'Blight damage each turn',
      chance: 0.7,
    },
  },
  {
    id: 'sw_shadow_strike',
    name: 'Phantom Cut',
    classType: 'swordsman',
    origin: 'Dark',
    element: 'Shadow',
    cooldownTurns: 2,
    flatAtk: 54,
    atkPercent: 116,
    hits: 2,
    color: '#6366F1',
    unlockCostShards: 12,
    vfxPattern: 'shadow_blink',
  },
  {
    id: 'sw_ash_exec',
    name: 'Cinderbrand',
    classType: 'swordsman',
    origin: 'Dark',
    element: 'Ash',
    cooldownTurns: 3,
    flatAtk: 64,
    atkPercent: 124,
    hits: 1,
    color: '#DC2626',
    unlockCostShards: 12,
    vfxPattern: 'ember_sweep',
  },
  {
    id: 'sw_void_sever',
    name: 'Rift Sever',
    classType: 'swordsman',
    origin: 'Dark',
    element: 'Void',
    cooldownTurns: 4,
    flatAtk: 68,
    atkPercent: 136,
    hits: 3,
    color: '#A855F7',
    unlockCostShards: 12,
    vfxPattern: 'chain_bind',
  },

  // --- MAGE: LIGHT (PROLOGUE ENABLED) ---
  {
    id: 'mg_earth_spire',
    name: 'Monolith Spire',
    classType: 'mage',
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 6.0,
    flatAtk: 60,
    atkPercent: 116,
    hits: 2,
    color: '#D97706',
    unlockCostShards: 5,
    vfxPattern: 'monolith_eruption',
  },
  {
    id: 'mg_fire_orb',
    name: 'Solar Pyre',
    classType: 'mage',
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 2,
    cooldownSec: 4.5,
    flatAtk: 52,
    atkPercent: 110,
    hits: 1,
    color: '#F97316',
    unlockCostShards: 0,
    vfxPattern: 'meteor_rain',
    applyDebuff: {
      id: 'burn',
      name: 'Solar Burn',
      turns: 2,
      value: 4,
      color: '#F97316',
      desc: 'Scorches HP each turn',
      chance: 0.45,
    },
  },
  {
    id: 'mg_water_lance',
    name: 'Glacial Lance',
    classType: 'mage',
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 8.5,
    flatAtk: 48,
    atkPercent: 104,
    hits: 2,
    color: '#0EA5E9',
    unlockCostShards: 5,
    vfxPattern: 'glacial_prison',
    applyDebuff: {
      id: 'frozen',
      name: 'Frozen',
      turns: 1,
      value: 1,
      color: '#38BDF8',
      desc: 'Encased in ice · Skips turn',
      chance: 0.42,
    },
  },
  {
    id: 'mg_air_vortex',
    name: 'Tempest Vortex',
    classType: 'mage',
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 56,
    atkPercent: 122,
    hits: 3,
    color: '#10B981',
    unlockCostShards: 5,
    vfxPattern: 'tempest_vortex',
  },
  // --- ACT II MAGE ASCENSIONS (CLERIC & SORCERER) ---
  {
    id: 'mg_cleric_sanctuary',
    name: 'Radiant Sanctuary',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 4,
    cooldownSec: 9.0,
    flatAtk: 30,
    atkPercent: 64,
    healPercent: 7,
    hits: 2,
    color: '#34D399',
    unlockCostShards: 0,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Holy Grace',
      turns: 2,
      value: 3,
      color: '#34D399',
      desc: 'Restores 3% Max HP per turn',
    },
  },
  {
    id: 'mg_cleric_chains',
    name: 'Penance Chains',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 32,
    atkPercent: 70,
    hits: 2,
    color: '#10B981',
    unlockCostShards: 0,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'chained',
      name: 'Chained',
      turns: 2,
      value: 16,
      color: '#34D399',
      desc: 'Bound in radiant chains: -16% ATK & -20% DEF',
      chance: 0.95,
    },
  },
  {
    id: 'mg_sorcerer_freeze',
    name: 'Permafrost Prison',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 4,
    cooldownSec: 9.5,
    flatAtk: 64,
    atkPercent: 132,
    hits: 3,
    color: '#38BDF8',
    unlockCostShards: 0,
    vfxPattern: 'glacial_prison',
    applyDebuff: {
      id: 'frozen',
      name: 'Frozen',
      turns: 1,
      value: 1,
      color: '#38BDF8',
      desc: 'Frozen solid in ice · Skips turn',
      chance: 0.75,
    },
  },
  {
    id: 'mg_sorcerer_meteor',
    name: 'Crimson Cataclysm',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 7.5,
    flatAtk: 68,
    atkPercent: 144,
    hits: 4,
    color: '#818CF8',
    unlockCostShards: 0,
    vfxPattern: 'meteor_rain',
    applyDebuff: {
      id: 'burn',
      name: 'Starfire Burn',
      turns: 2,
      value: 5,
      color: '#F97316',
      desc: 'Scorches HP each turn',
      chance: 0.85,
    },
  },
  // --- ACT II MAGE: CLERIC (6 NEW NORMALS + 1 CLASS ULT) ---
  {
    id: 'mg_cl_searing_hymn',
    name: 'Searing Hymn',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 2,
    cooldownSec: 5.0,
    flatAtk: 34,
    atkPercent: 74,
    hits: 2,
    color: '#34D399',
    unlockCostShards: 8,
    vfxPattern: 'holy_halo',
    applyDebuff: {
      id: 'burn',
      name: 'Sacred Flame',
      turns: 2,
      value: 4,
      color: '#FBBF24',
      desc: 'Scorches HP each turn',
      chance: 0.8,
    },
  },
  {
    id: 'mg_cl_judgement_mace',
    name: 'Solar Judgement',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 6.5,
    flatAtk: 36,
    atkPercent: 76,
    hits: 2,
    color: '#F59E0B',
    unlockCostShards: 8,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'weaken',
      name: 'Humbled',
      turns: 2,
      value: 22,
      color: '#F59E0B',
      desc: '-22% enemy ATK for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_cl_radiant_lance',
    name: 'Dawnlight Lance',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 8.5,
    flatAtk: 36,
    atkPercent: 78,
    healPercent: 5,
    lightGain: 12,
    hits: 2,
    color: '#FDE047',
    unlockCostShards: 8,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Dawn Blessing',
      turns: 2,
      value: 16,
      color: '#FDE047',
      desc: '+16% ATK for 2T',
    },
  },
  {
    id: 'mg_cl_sunfire_purge',
    name: 'Sunfire Absolution',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 7.5,
    flatAtk: 34,
    atkPercent: 72,
    cleanseCount: 1,
    hits: 2,
    color: '#F97316',
    unlockCostShards: 8,
    vfxPattern: 'meteor_rain',
    applyDebuff: {
      id: 'armor_break',
      name: 'Purged Armor',
      turns: 2,
      value: 20,
      color: '#FB923C',
      desc: '-20% enemy DEF for 2T',
      chance: 0.85,
    },
  },
  {
    id: 'mg_cl_dawn_aegis',
    name: 'Benediction of Dawn',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 4,
    cooldownSec: 10.5,
    flatAtk: 0,
    atkPercent: 0,
    healPercent: 11,
    cleanseCount: 2,
    hits: 0,
    color: '#A7F3D0',
    unlockCostShards: 8,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Dawn Ward',
      turns: 2,
      value: 22,
      color: '#34D399',
      desc: '-22% damage taken for 2T',
    },
  },
  {
    id: 'mg_cl_sanctified_prayer',
    name: 'Sanctified Choir',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 5,
    cooldownSec: 12.0,
    flatAtk: 0,
    atkPercent: 0,
    healPercent: 12,
    lightGain: 18,
    hits: 0,
    color: '#34D399',
    unlockCostShards: 8,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Choir Blessing',
      turns: 3,
      value: 4,
      color: '#10B981',
      desc: 'Restores 4% Max HP per turn',
    },
  },
  {
    id: 'mg_cleric_ult',
    name: 'Cathedral of Light',
    classType: 'mage',
    ascensionId: 'cleric',
    requiresAct2: true,
    origin: 'Light',
    element: 'Earth',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 18.0,
    flatAtk: 50,
    atkPercent: 102,
    healPercent: 15,
    cleanseCount: 2,
    hits: 3,
    color: '#34D399',
    unlockCostShards: 12,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Sanctuary Light',
      turns: 3,
      value: 4,
      color: '#34D399',
      desc: 'Restores 4% Max HP per turn',
    },
  },

  // --- ACT II MAGE: SORCERER (6 NEW NORMALS + 1 CLASS ULT) ---
  {
    id: 'mg_sr_magma_barrage',
    name: 'Magma Salvo',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 2,
    cooldownSec: 5.5,
    flatAtk: 70,
    atkPercent: 148,
    hits: 4,
    color: '#F97316',
    unlockCostShards: 8,
    vfxPattern: 'meteor_rain',
    applyDebuff: {
      id: 'burn',
      name: 'Magma Burn',
      turns: 2,
      value: 6,
      color: '#EA580C',
      desc: 'Scorches HP each turn',
      chance: 0.85,
    },
  },
  {
    id: 'mg_sr_shatterstorm',
    name: 'Glacial Shatterstorm',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 8.5,
    flatAtk: 72,
    atkPercent: 152,
    hits: 3,
    color: '#38BDF8',
    unlockCostShards: 8,
    vfxPattern: 'glacial_prison',
    applyDebuff: {
      id: 'frozen',
      name: 'Frozen',
      turns: 1,
      value: 1,
      color: '#38BDF8',
      desc: 'Encased in ice · Chills bosses',
      chance: 0.65,
    },
  },
  {
    id: 'mg_sr_tectonic_rupture',
    name: 'Tectonic Rupture',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 4,
    cooldownSec: 9.0,
    flatAtk: 76,
    atkPercent: 162,
    bonusVsStaggeredPct: 35,
    hits: 2,
    color: '#D97706',
    unlockCostShards: 8,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'armor_break',
      name: 'Shattered Plate',
      turns: 2,
      value: 26,
      color: '#F59E0B',
      desc: '-26% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_sr_void_bolt',
    name: 'Astral Gale Bolt',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 2,
    cooldownSec: 5.0,
    flatAtk: 68,
    atkPercent: 146,
    hits: 3,
    color: '#818CF8',
    unlockCostShards: 8,
    vfxPattern: 'tempest_vortex',
    applyDebuff: {
      id: 'marked',
      name: 'Astral Mark',
      turns: 2,
      value: 22,
      color: '#A5B4FC',
      desc: '+22% damage taken',
      chance: 0.85,
    },
  },
  {
    id: 'mg_sr_mana_ward',
    name: 'Arcane Prism Lance',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 6.5,
    flatAtk: 70,
    atkPercent: 150,
    hits: 3,
    color: '#38BDF8',
    unlockCostShards: 8,
    vfxPattern: 'glacial_prison',
  },
  {
    id: 'mg_sr_overcharge',
    name: 'Leyline Supernova',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 4,
    cooldownSec: 11.0,
    flatAtk: 82,
    atkPercent: 172,
    hits: 4,
    color: '#818CF8',
    unlockCostShards: 8,
    vfxPattern: 'nova_cataclysm',
  },
  {
    id: 'mg_sorcerer_ult',
    name: 'Sunforge Cataclysm',
    classType: 'mage',
    ascensionId: 'sorcerer',
    requiresAct2: true,
    origin: 'Light',
    element: 'Earth',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 19.0,
    flatAtk: 102,
    atkPercent: 204,
    hits: 5,
    color: '#818CF8',
    unlockCostShards: 12,
    vfxPattern: 'nova_cataclysm',
    applyDebuff: {
      id: 'burn',
      name: 'Sunforge Meltdown',
      turns: 2,
      value: 7,
      color: '#F97316',
      desc: 'Extreme fire DoT',
      chance: 1,
    },
  },

  // --- MAGE: PURE LIGHT & ACT II NEUTRAL ULTIMATES ---
  {
    id: 'mg_light_ult',
    name: 'Astral Nova',
    classType: 'mage',
    origin: 'Light',
    element: getMainUltimateElement('Light'),
    isUltimate: true,
    ultimateRole: 'main',
    cooldownTurns: 4,
    cooldownSec: 14.0,
    flatAtk: 82,
    atkPercent: 160,
    hits: 3,
    color: '#FACC15',
    unlockCostShards: 0,
    vfxPattern: 'nova_cataclysm',
  },
  {
    id: 'mg_act2_ult',
    name: 'Astral Convergence',
    classType: 'mage',
    requiresAct2: true,
    origin: 'Light',
    element: getContinentNeutralUltimateElement(2),
    isUltimate: true,
    ultimateRole: 'neutral',
    cooldownTurns: 4,
    cooldownSec: 18.0,
    flatAtk: 80,
    atkPercent: 164,
    hits: 4,
    color: '#D97706',
    unlockCostShards: 12,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'weaken',
      name: 'Aether Drain',
      turns: 2,
      value: 18,
      color: '#F59E0B',
      desc: '-18% enemy ATK for 2T',
      chance: 1,
    },
  },

  // --- MAGE: DARK (PROLOGUE LOCKED) ---
  {
    id: 'mg_blight_bloom',
    name: 'Miasma Bloom',
    classType: 'mage',
    origin: 'Dark',
    element: 'Blight',
    cooldownTurns: 3,
    flatAtk: 58,
    atkPercent: 120,
    hits: 3,
    color: '#84CC16',
    unlockCostShards: 12,
    vfxPattern: 'venom_burst',
    applyDebuff: {
      id: 'poison',
      name: 'Miasma',
      turns: 2,
      value: 4,
      color: '#84CC16',
      desc: 'Blight damage each turn',
      chance: 0.75,
    },
  },
  {
    id: 'mg_shadow_grasp',
    name: 'Eclipse Grasp',
    classType: 'mage',
    origin: 'Dark',
    element: 'Shadow',
    cooldownTurns: 2,
    flatAtk: 54,
    atkPercent: 116,
    hits: 2,
    color: '#6366F1',
    unlockCostShards: 12,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'chained',
      name: 'Chained',
      turns: 1,
      value: 20,
      color: '#6366F1',
      desc: 'Shadow chains: -20% ATK & DEF',
      chance: 0.65,
    },
  },
  {
    id: 'mg_ash_rain',
    name: 'Ashen Rain',
    classType: 'mage',
    origin: 'Dark',
    element: 'Ash',
    cooldownTurns: 3,
    flatAtk: 64,
    atkPercent: 124,
    hits: 3,
    color: '#DC2626',
    unlockCostShards: 12,
    vfxPattern: 'meteor_rain',
  },
  {
    id: 'mg_void_collapse',
    name: 'Singularity',
    classType: 'mage',
    origin: 'Dark',
    element: 'Void',
    cooldownTurns: 4,
    flatAtk: 68,
    atkPercent: 138,
    hits: 3,
    color: '#A855F7',
    unlockCostShards: 12,
    vfxPattern: 'nova_cataclysm',
  },

  // ============================================================
  // --- ACT III: PALADIN (KNIGHT ASCENSION · 10 Normal + 2 Ults) ---
  // All Act III skills are Light origin (Light/Fire/Water/Earth/Air), start at Epic,
  // and scale higher than Act I & Act II skills even at Epic rarity.
  // ============================================================
  {
    id: 'sw_paladin_aegis_wave',
    name: 'Zephyr Aegis Bash',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.5,
    flatAtk: 88,
    atkPercent: 148,
    shieldPercent: 32,
    cleanseCount: 1,
    hits: 3,
    color: '#F59E0B',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Skyward Bulwark',
      turns: 2,
      value: 18,
      color: '#FBBF24',
      desc: '-18% damage taken for 2T',
    },
  },
  {
    id: 'sw_paladin_solaris_lance',
    name: 'Solaris Sky-Lance',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 6.5,
    flatAtk: 94,
    atkPercent: 156,
    bonusFromDefPct: 35,
    hits: 3,
    color: '#FCD34D',
    unlockCostShards: 18,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'marked',
      name: 'Sun-Seal',
      turns: 2,
      value: 22,
      color: '#F59E0B',
      desc: '+22% damage taken for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_paladin_cloud_bastion',
    name: 'Cloudspire Bastion',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 8.5,
    flatAtk: 84,
    atkPercent: 140,
    shieldPercent: 38,
    bonusFromDefPct: 40,
    hits: 2,
    color: '#D97706',
    unlockCostShards: 18,
    vfxPattern: 'monolith_eruption',
    applySelfBuff: {
      id: 'aegis',
      name: 'Stratosphere Guard',
      turns: 2,
      value: 22,
      color: '#FBBF24',
      desc: '-22% damage taken for 2T',
    },
  },
  {
    id: 'sw_paladin_gale_chains',
    name: 'Empyrean Chains',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 86,
    atkPercent: 144,
    hits: 3,
    color: '#38BDF8',
    unlockCostShards: 18,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'chained',
      name: 'Gale Shackles',
      turns: 2,
      value: 22,
      color: '#60A5FA',
      desc: '-22% enemy ATK & DEF for 2T',
      chance: 0.95,
    },
  },
  {
    id: 'sw_paladin_radiant_counter',
    name: 'Sunfire Reprieve',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 7.2,
    flatAtk: 96,
    atkPercent: 158,
    hits: 3,
    color: '#FB923C',
    unlockCostShards: 18,
    vfxPattern: 'ember_sweep',
    applySelfBuff: {
      id: 'thorns',
      name: 'Radiant Reprisal',
      turns: 2,
      value: 26,
      color: '#F97316',
      desc: 'Reflects 26% damage taken',
    },
  },
  {
    id: 'sw_paladin_mist_vow',
    name: 'Tidecrest Vow',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 8.0,
    flatAtk: 82,
    atkPercent: 138,
    healPercent: 12,
    shieldPercent: 26,
    cleanseCount: 1,
    hits: 2,
    color: '#0EA5E9',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Horizon Vow',
      turns: 3,
      value: 4,
      color: '#38BDF8',
      desc: 'Restores 4% Max HP per turn',
    },
  },
  {
    id: 'sw_paladin_tempest_hammer',
    name: 'Cyclone Verdict',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.8,
    flatAtk: 98,
    atkPercent: 162,
    bonusVsStaggeredPct: 32,
    hits: 3,
    color: '#7DD3FC',
    unlockCostShards: 18,
    vfxPattern: 'tempest_vortex',
    applyDebuff: {
      id: 'weaken',
      name: 'Skybreaker Weight',
      turns: 2,
      value: 22,
      color: '#60A5FA',
      desc: '-22% enemy ATK for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_paladin_tectonic_oath',
    name: 'Sky-Anvil Cleave',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 6.8,
    flatAtk: 95,
    atkPercent: 155,
    bonusFromDefPct: 38,
    hits: 2,
    color: '#F59E0B',
    unlockCostShards: 18,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'armor_break',
      name: 'Citadel Fracture',
      turns: 2,
      value: 24,
      color: '#EA580C',
      desc: '-24% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_paladin_aurora_ward',
    name: 'Aurora Rampart',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 4,
    cooldownSec: 9.0,
    flatAtk: 82,
    atkPercent: 136,
    shieldPercent: 40,
    lightGain: 12,
    cleanseCount: 2,
    hits: 2,
    color: '#FEF08A',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Aurora Shield',
      turns: 2,
      value: 20,
      color: '#FDE047',
      desc: '-20% damage taken for 2T',
    },
  },
  {
    id: 'sw_paladin_cinder_phalanx',
    name: 'Seraphic Phalanx',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 7.4,
    flatAtk: 100,
    atkPercent: 164,
    shieldPercent: 24,
    bonusCdrSec: 1.0,
    hits: 3,
    color: '#F97316',
    unlockCostShards: 18,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'burn',
      name: 'Seraph Scorch',
      turns: 2,
      value: 7,
      color: '#FB923C',
      desc: 'Loses 7% HP each turn',
      chance: 0.9,
    },
  },
  {
    id: 'sw_paladin_ult',
    name: 'Crown of Solaris',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    isAct3Starter: true,
    origin: 'Light',
    element: 'Light',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 15.0,
    flatAtk: 142,
    atkPercent: 215,
    shieldPercent: 40,
    hits: 4,
    color: '#FDE047',
    unlockCostShards: 0,
    vfxPattern: 'monolith_eruption',
    applySelfBuff: {
      id: 'thorns',
      name: 'Solaris Judgement',
      turns: 2,
      value: 26,
      color: '#F59E0B',
      desc: 'Reflects 26% damage taken',
    },
  },
  {
    id: 'sw_paladin_ult_prayer',
    name: 'Aegis of the Seventh Sky',
    classType: 'swordsman',
    ascensionId: 'knight',
    act3AscensionId: 'paladin',
    requiresAct2: true,
    requiresAct3: true,
    isPrayerUltimate: true,
    origin: 'Light',
    element: 'Air',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 15.5,
    flatAtk: 158,
    atkPercent: 238,
    shieldPercent: 48,
    cleanseCount: 2,
    lightGain: 18,
    bonusFromDefPct: 45,
    hits: 5,
    color: '#FBBF24',
    unlockCostShards: 28,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Seventh Sky Ward',
      turns: 3,
      value: 24,
      color: '#FDE047',
      desc: '-24% damage taken for 3T',
    },
  },

  // ============================================================
  // --- ACT III: SLAYER (ASSASSIN ASCENSION · 10 Normal + 2 Ults) ---
  // ============================================================
  {
    id: 'sw_slayer_gale_flurry',
    name: 'Tempest Sever',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 2,
    cooldownSec: 4.5,
    flatAtk: 108,
    atkPercent: 186,
    hits: 5,
    color: '#C084FC',
    unlockCostShards: 18,
    vfxPattern: 'shadow_blink',
    applyDebuff: {
      id: 'poison',
      name: 'Gale Rend',
      turns: 2,
      value: 7,
      color: '#A855F7',
      desc: 'Loses 7% HP each turn',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_windshear_step',
    name: 'Windshear Blink',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 2,
    cooldownSec: 4.8,
    flatAtk: 112,
    atkPercent: 192,
    bonusCdrSec: 1.0,
    hits: 4,
    color: '#38BDF8',
    unlockCostShards: 18,
    vfxPattern: 'shadow_blink',
    applyDebuff: {
      id: 'marked',
      name: 'Slipstream Mark',
      turns: 2,
      value: 26,
      color: '#7DD3FC',
      desc: '+26% damage taken for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_razor_cyclone',
    name: 'Slipstream Fangs',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 2,
    cooldownSec: 5.0,
    flatAtk: 114,
    atkPercent: 196,
    hits: 5,
    color: '#06B6D4',
    unlockCostShards: 18,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'poison',
      name: 'Rime Venom',
      turns: 3,
      value: 6,
      color: '#22D3EE',
      desc: 'Loses 6% HP each turn',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_sunblade_cross',
    name: 'Radiant Cross-Cut',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 5.5,
    flatAtk: 118,
    atkPercent: 202,
    lightGain: 10,
    hits: 4,
    color: '#FDE047',
    unlockCostShards: 18,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'armor_break',
      name: 'Solar Split',
      turns: 2,
      value: 26,
      color: '#FBBF24',
      desc: '-26% enemy DEF for 2T',
      chance: 0.95,
    },
  },
  {
    id: 'sw_slayer_ember_rush',
    name: 'Comet Flurry',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 2,
    cooldownSec: 5.2,
    flatAtk: 120,
    atkPercent: 204,
    hits: 5,
    color: '#FB7185',
    unlockCostShards: 18,
    vfxPattern: 'ember_sweep',
    applyDebuff: {
      id: 'burn',
      name: 'Jetstream Sear',
      turns: 2,
      value: 8,
      color: '#F43F5E',
      desc: 'Loses 8% HP each turn',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_sky_shackle',
    name: 'Cloud-Viper Garrote',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 6.2,
    flatAtk: 116,
    atkPercent: 198,
    bonusVsStaggeredPct: 36,
    hits: 3,
    color: '#D97706',
    unlockCostShards: 18,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'chained',
      name: 'Tethered Wing',
      turns: 2,
      value: 22,
      color: '#F59E0B',
      desc: '-22% enemy ATK & DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_crimson_frenzy',
    name: 'Zephyr Frenzy',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 6.8,
    flatAtk: 104,
    atkPercent: 178,
    hits: 3,
    color: '#F43F5E',
    unlockCostShards: 18,
    vfxPattern: 'shadow_blink',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Gale Adrenaline',
      turns: 2,
      value: 24,
      color: '#FB7185',
      desc: '+24% ATK & tempo for 2T',
    },
  },
  {
    id: 'sw_slayer_crag_execution',
    name: 'Stratosphere Execute',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 7.4,
    flatAtk: 132,
    atkPercent: 218,
    bonusVsStaggeredPct: 42,
    hits: 2,
    color: '#EA580C',
    unlockCostShards: 18,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'weaken',
      name: 'Severed Guard',
      turns: 2,
      value: 24,
      color: '#F97316',
      desc: '-24% enemy ATK for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_squall_pierce',
    name: 'Squall Needle',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 2,
    cooldownSec: 4.6,
    flatAtk: 110,
    atkPercent: 188,
    hits: 4,
    color: '#38BDF8',
    unlockCostShards: 18,
    vfxPattern: 'glacial_prison',
    applyDebuff: {
      id: 'armor_break',
      name: 'Frost Puncture',
      turns: 2,
      value: 24,
      color: '#7DD3FC',
      desc: '-24% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'sw_slayer_prism_twin',
    name: 'Aether Twin-Arc',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 5.8,
    flatAtk: 124,
    atkPercent: 210,
    bonusVsStaggeredPct: 30,
    hits: 6,
    color: '#E879F9',
    unlockCostShards: 18,
    vfxPattern: 'tempest_vortex',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Prism Edge',
      turns: 2,
      value: 20,
      color: '#C084FC',
      desc: '+20% ATK for 2T',
    },
  },
  {
    id: 'sw_slayer_ult',
    name: 'Zephyria Guillotine',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    isAct3Starter: true,
    origin: 'Light',
    element: 'Air',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 13.5,
    flatAtk: 168,
    atkPercent: 255,
    hits: 6,
    color: '#E879F9',
    unlockCostShards: 0,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'weaken',
      name: 'Shattered Wing',
      turns: 2,
      value: 24,
      color: '#C084FC',
      desc: '-24% enemy ATK for 2T',
      chance: 1,
    },
  },
  {
    id: 'sw_slayer_ult_prayer',
    name: 'Heavenrend Eclipse',
    classType: 'swordsman',
    ascensionId: 'assassin',
    act3AscensionId: 'slayer',
    requiresAct2: true,
    requiresAct3: true,
    isPrayerUltimate: true,
    origin: 'Light',
    element: 'Light',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 13.0,
    flatAtk: 188,
    atkPercent: 282,
    bonusVsStaggeredPct: 45,
    hits: 7,
    color: '#F472B6',
    unlockCostShards: 28,
    vfxPattern: 'shadow_blink',
    applyDebuff: {
      id: 'armor_break',
      name: 'Sky-Rift Ruin',
      turns: 3,
      value: 30,
      color: '#EC4899',
      desc: '-30% enemy DEF for 3T',
      chance: 1,
    },
  },

  // ============================================================
  // --- ACT III: PRIEST (CLERIC ASCENSION · 10 Normal + 2 Ults) ---
  // ============================================================
  {
    id: 'mg_priest_halcyon_hymn',
    name: 'Halcyon Chime',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 7.5,
    flatAtk: 74,
    atkPercent: 126,
    healPercent: 14,
    cleanseCount: 2,
    hits: 2,
    color: '#34D399',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Halcyon Grace',
      turns: 3,
      value: 5,
      color: '#10B981',
      desc: 'Restores 5% Max HP per turn',
    },
  },
  {
    id: 'mg_priest_zephyr_mend',
    name: 'Sky-Mist Litany',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 72,
    atkPercent: 122,
    healPercent: 16,
    lightGain: 12,
    hits: 2,
    color: '#6EE7B7',
    unlockCostShards: 18,
    vfxPattern: 'tempest_vortex',
    applySelfBuff: {
      id: 'regen',
      name: 'Zephyr Renewal',
      turns: 3,
      value: 5,
      color: '#34D399',
      desc: 'Restores 5% Max HP per turn',
    },
  },
  {
    id: 'mg_priest_radiant_smite',
    name: 'Empyrean Smite',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 2,
    cooldownSec: 5.8,
    flatAtk: 88,
    atkPercent: 148,
    healPercent: 8,
    hits: 3,
    color: '#FDE047',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applyDebuff: {
      id: 'marked',
      name: 'Choir Brand',
      turns: 2,
      value: 20,
      color: '#FBBF24',
      desc: '+20% damage taken for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_priest_cinder_prayer',
    name: 'Sunlit Censer',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 6.4,
    flatAtk: 90,
    atkPercent: 150,
    cleanseCount: 1,
    hits: 3,
    color: '#FB923C',
    unlockCostShards: 18,
    vfxPattern: 'ember_sweep',
    applyDebuff: {
      id: 'burn',
      name: 'Sacred Ember',
      turns: 2,
      value: 7,
      color: '#F97316',
      desc: 'Loses 7% HP each turn',
      chance: 0.9,
    },
  },
  {
    id: 'mg_priest_tide_sanctuary',
    name: 'Cloudwell Sanctuary',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 8.2,
    flatAtk: 70,
    atkPercent: 118,
    healPercent: 18,
    shieldPercent: 22,
    cleanseCount: 2,
    hits: 2,
    color: '#38BDF8',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'aegis',
      name: 'Sanctuary Veil',
      turns: 2,
      value: 16,
      color: '#7DD3FC',
      desc: '-16% damage taken for 2T',
    },
  },
  {
    id: 'mg_priest_gale_chains',
    name: 'Bell-Tower Seal',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 6.8,
    flatAtk: 82,
    atkPercent: 138,
    hits: 2,
    color: '#A7F3D0',
    unlockCostShards: 18,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'chained',
      name: 'Hymn Bind',
      turns: 2,
      value: 22,
      color: '#34D399',
      desc: '-22% enemy ATK & DEF for 2T',
      chance: 0.95,
    },
  },
  {
    id: 'mg_priest_amber_bell',
    name: 'Stone-Chime Blessing',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 7.6,
    flatAtk: 78,
    atkPercent: 132,
    shieldPercent: 26,
    healPercent: 10,
    hits: 2,
    color: '#F59E0B',
    unlockCostShards: 18,
    vfxPattern: 'monolith_eruption',
    applySelfBuff: {
      id: 'thorns',
      name: 'Sanctified Ward',
      turns: 2,
      value: 20,
      color: '#FBBF24',
      desc: 'Reflects 20% damage taken',
    },
  },
  {
    id: 'mg_priest_dawn_lance',
    name: 'Dawnspire Spear',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 6.2,
    flatAtk: 92,
    atkPercent: 152,
    lightGain: 14,
    hits: 3,
    color: '#FEF08A',
    unlockCostShards: 18,
    vfxPattern: 'blade_arc',
    applyDebuff: {
      id: 'weaken',
      name: 'Purging Glare',
      turns: 2,
      value: 20,
      color: '#FDE047',
      desc: '-20% enemy ATK for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_priest_serenity_pulse',
    name: 'Dewdrop Benediction',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 7.4,
    flatAtk: 68,
    atkPercent: 116,
    healPercent: 15,
    bonusCdrSec: 1.2,
    cleanseCount: 1,
    hits: 2,
    color: '#2DD4BF',
    unlockCostShards: 18,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Dewdrop Aura',
      turns: 3,
      value: 5,
      color: '#14B8A6',
      desc: 'Restores 5% Max HP per turn',
    },
  },
  {
    id: 'mg_priest_solar_absolution',
    name: 'Solar Choir Pulse',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 7.2,
    flatAtk: 86,
    atkPercent: 144,
    healPercent: 12,
    lightGain: 10,
    hits: 3,
    color: '#FDBA74',
    unlockCostShards: 18,
    vfxPattern: 'nova_cataclysm',
    applyDebuff: {
      id: 'armor_break',
      name: 'Penance Sear',
      turns: 2,
      value: 20,
      color: '#FB923C',
      desc: '-20% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_priest_ult',
    name: 'Cloudspire Benediction',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    isAct3Starter: true,
    origin: 'Light',
    element: 'Light',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 14.5,
    flatAtk: 118,
    atkPercent: 188,
    healPercent: 22,
    shieldPercent: 25,
    cleanseCount: 2,
    hits: 3,
    color: '#6EE7B7',
    unlockCostShards: 0,
    vfxPattern: 'holy_halo',
    applyDebuff: {
      id: 'chained',
      name: 'Choir Seal',
      turns: 2,
      value: 22,
      color: '#34D399',
      desc: 'Sealed in sky-light: -22% ATK & DEF',
      chance: 1,
    },
  },
  {
    id: 'mg_priest_ult_prayer',
    name: 'Choir of Empyrean Dawn',
    classType: 'mage',
    ascensionId: 'cleric',
    act3AscensionId: 'priest',
    requiresAct2: true,
    requiresAct3: true,
    isPrayerUltimate: true,
    origin: 'Light',
    element: 'Air',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 14.0,
    flatAtk: 132,
    atkPercent: 208,
    healPercent: 28,
    shieldPercent: 30,
    cleanseCount: 3,
    lightGain: 22,
    hits: 4,
    color: '#10B981',
    unlockCostShards: 28,
    vfxPattern: 'holy_halo',
    applySelfBuff: {
      id: 'regen',
      name: 'Empyrean Chorus',
      turns: 3,
      value: 7,
      color: '#6EE7B7',
      desc: 'Restores 7% Max HP per turn',
    },
  },

  // ============================================================
  // --- ACT III: ARCHMAGE (SORCERER ASCENSION · 10 Normal + 2 Ults) ---
  // ============================================================
  {
    id: 'mg_archmage_astrolabe',
    name: 'Astrolabe Tempest',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 3,
    cooldownSec: 6.5,
    flatAtk: 116,
    atkPercent: 196,
    hits: 4,
    color: '#38BDF8',
    unlockCostShards: 18,
    vfxPattern: 'tempest_vortex',
    applyDebuff: {
      id: 'burn',
      name: 'Plasma Coil',
      turns: 2,
      value: 7,
      color: '#60A5FA',
      desc: 'Charged storm DoT',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_starfall_salvo',
    name: 'Starfall Salvo',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 5.8,
    flatAtk: 126,
    atkPercent: 210,
    hits: 5,
    color: '#FB7185',
    unlockCostShards: 18,
    vfxPattern: 'meteor_rain',
    applyDebuff: {
      id: 'burn',
      name: 'Starfire Brand',
      turns: 2,
      value: 8,
      color: '#F97316',
      desc: 'Loses 8% HP each turn',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_glacial_spire',
    name: 'Altitude Permafrost',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 8.0,
    flatAtk: 122,
    atkPercent: 204,
    hits: 3,
    color: '#22D3EE',
    unlockCostShards: 18,
    vfxPattern: 'glacial_prison',
    applyDebuff: {
      id: 'frozen',
      name: 'Stratosphere Ice',
      turns: 1,
      value: 1,
      color: '#38BDF8',
      desc: 'Frozen solid · Skips turn',
      chance: 0.72,
    },
  },
  {
    id: 'mg_archmage_zenith_beam',
    name: 'Zenith Prism Ray',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 6.2,
    flatAtk: 132,
    atkPercent: 218,
    lightGain: 12,
    hits: 4,
    color: '#FEF08A',
    unlockCostShards: 18,
    vfxPattern: 'nova_cataclysm',
    applyDebuff: {
      id: 'armor_break',
      name: 'Prism Fracture',
      turns: 2,
      value: 26,
      color: '#FDE047',
      desc: '-26% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_tectonic_comet',
    name: 'Sky-Shaker Meteor',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 7.4,
    flatAtk: 138,
    atkPercent: 224,
    bonusVsStaggeredPct: 36,
    hits: 3,
    color: '#F59E0B',
    unlockCostShards: 18,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'weaken',
      name: 'Crater Shock',
      turns: 2,
      value: 22,
      color: '#D97706',
      desc: '-22% enemy ATK for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_cyclone_lance',
    name: 'Gale-Prism Bolt',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Air',
    cooldownTurns: 2,
    cooldownSec: 4.8,
    flatAtk: 112,
    atkPercent: 186,
    bonusCdrSec: 0.8,
    hits: 4,
    color: '#7DD3FC',
    unlockCostShards: 18,
    vfxPattern: 'tempest_vortex',
    applyDebuff: {
      id: 'marked',
      name: 'Arc Conduct',
      turns: 2,
      value: 24,
      color: '#38BDF8',
      desc: '+24% damage taken for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_hail_barrage',
    name: 'Cirrus Hailstorm',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Water',
    cooldownTurns: 3,
    cooldownSec: 6.4,
    flatAtk: 124,
    atkPercent: 206,
    hits: 5,
    color: '#0EA5E9',
    unlockCostShards: 18,
    vfxPattern: 'meteor_rain',
    applyDebuff: {
      id: 'chained',
      name: 'Sleeting Grip',
      turns: 2,
      value: 20,
      color: '#38BDF8',
      desc: '-20% enemy ATK & DEF for 2T',
      chance: 0.85,
    },
  },
  {
    id: 'mg_archmage_solar_overcharge',
    name: 'Corona Overcharge',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Fire',
    cooldownTurns: 3,
    cooldownSec: 7.8,
    flatAtk: 146,
    atkPercent: 234,
    hits: 4,
    color: '#EF4444',
    unlockCostShards: 18,
    vfxPattern: 'nova_cataclysm',
    applySelfBuff: {
      id: 'frenzy',
      name: 'Corona Surge',
      turns: 2,
      value: 26,
      color: '#F87171',
      desc: '+26% ATK for 2T',
    },
  },
  {
    id: 'mg_archmage_ley_convergence',
    name: 'Leyline Fulmination',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Light',
    cooldownTurns: 3,
    cooldownSec: 6.6,
    flatAtk: 128,
    atkPercent: 212,
    lightGain: 10,
    hits: 4,
    color: '#A5B4FC',
    unlockCostShards: 18,
    vfxPattern: 'chain_bind',
    applyDebuff: {
      id: 'marked',
      name: 'Starlight Target',
      turns: 2,
      value: 24,
      color: '#818CF8',
      desc: '+24% damage taken for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_monolith_arc',
    name: 'Amber-Sky Rupture',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    origin: 'Light',
    element: 'Earth',
    cooldownTurns: 3,
    cooldownSec: 7.0,
    flatAtk: 134,
    atkPercent: 220,
    hits: 3,
    color: '#FB923C',
    unlockCostShards: 18,
    vfxPattern: 'monolith_eruption',
    applyDebuff: {
      id: 'armor_break',
      name: 'Shard Shatter',
      turns: 2,
      value: 25,
      color: '#F59E0B',
      desc: '-25% enemy DEF for 2T',
      chance: 0.9,
    },
  },
  {
    id: 'mg_archmage_ult',
    name: 'Supernova Astrolabe',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    isAct3Starter: true,
    origin: 'Light',
    element: 'Air',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 15.0,
    flatAtk: 176,
    atkPercent: 268,
    hits: 5,
    color: '#7DD3FC',
    unlockCostShards: 0,
    vfxPattern: 'nova_cataclysm',
    applyDebuff: {
      id: 'frozen',
      name: 'Aether Stasis',
      turns: 1,
      value: 1,
      color: '#38BDF8',
      desc: 'Suspended in high-altitude frost · Skips turn',
      chance: 0.85,
    },
  },
  {
    id: 'mg_archmage_ult_prayer',
    name: 'Empyrean Zenith',
    classType: 'mage',
    ascensionId: 'sorcerer',
    act3AscensionId: 'archmage',
    requiresAct2: true,
    requiresAct3: true,
    isPrayerUltimate: true,
    origin: 'Light',
    element: 'Light',
    isUltimate: true,
    ultimateRole: 'class',
    cooldownTurns: 4,
    cooldownSec: 15.0,
    flatAtk: 196,
    atkPercent: 296,
    lightGain: 16,
    bonusVsStaggeredPct: 40,
    hits: 6,
    color: '#60A5FA',
    unlockCostShards: 28,
    vfxPattern: 'nova_cataclysm',
    applyDebuff: {
      id: 'burn',
      name: 'Zenith Plasma',
      turns: 3,
      value: 10,
      color: '#38BDF8',
      desc: 'Loses 10% HP each turn',
      chance: 1,
    },
  },

  // ============================================================
  // --- ACT III: NEUTRAL ULTIMATES (AIR · USABLE BY BOTH CLASSES) ---
  // ============================================================
  {
    id: 'act3_neut_ult_skybreaker',
    name: 'Gale Sovereign',
    classType: 'swordsman',
    requiresAct2: true,
    requiresAct3: true,
    isCrossClass: true,
    isPrayerUltimate: true,
    origin: 'Light',
    element: getContinentNeutralUltimateElement(3),
    isUltimate: true,
    ultimateRole: 'neutral',
    cooldownTurns: 4,
    cooldownSec: 14.5,
    flatAtk: 172,
    atkPercent: 260,
    cleanseCount: 1,
    bonusVsStaggeredPct: 40,
    hits: 5,
    color: '#38BDF8',
    unlockCostShards: 26,
    vfxPattern: 'tempest_vortex',
    applyDebuff: {
      id: 'armor_break',
      name: 'Cyclone Sundering',
      turns: 2,
      value: 26,
      color: '#7DD3FC',
      desc: '-26% enemy DEF for 2T',
      chance: 1,
    },
  },
  {
    id: 'act3_neut_ult_aether_convergence',
    name: 'Aetheris Convergence',
    classType: 'mage',
    requiresAct2: true,
    requiresAct3: true,
    isCrossClass: true,
    isPrayerUltimate: true,
    origin: 'Light',
    element: getContinentNeutralUltimateElement(3),
    isUltimate: true,
    ultimateRole: 'neutral',
    cooldownTurns: 4,
    cooldownSec: 15.0,
    flatAtk: 178,
    atkPercent: 266,
    healPercent: 16,
    shieldPercent: 24,
    lightGain: 18,
    hits: 6,
    color: '#7DD3FC',
    unlockCostShards: 26,
    vfxPattern: 'nova_cataclysm',
    applyDebuff: {
      id: 'frozen',
      name: 'Sky-Lock Stasis',
      turns: 1,
      value: 1,
      color: '#38BDF8',
      desc: 'Suspended in Aetheris gales · Skips turn',
      chance: 0.9,
    },
  },
];

export interface SkillAscensionCost {
  shards: number;
  gold: number;
  skillEssence: number;
  starShards: number;
  isAscendToNextRarity: boolean;
}

const STAR_SHARD_COSTS_BY_RARITY = [1, 2, 2, 3, 4, 10, 300, 450, 700];
const ASCEND_SHARD_COSTS_BY_RARITY = [2, 3, 4, 5, 6, 250, 1000, 1500, 0];

// Ultra-brutal Act III progression curve from Mythic ★1 → Ancient ★5
// Total Mythic ★1 → Ancient ★5: 3,400 Shards · 173,200 Skill Essence · 23,660,000 Gold · 119,300 Star Shards
const MYTHIC_STAR_COSTS: SkillAscensionCost[] = [
  // ★0 → ★1 (entry into Mythic stars)
  { shards: 10, gold: 0, skillEssence: 0, starShards: 0, isAscendToNextRarity: false },
  // ★1 → ★2
  { shards: 45, gold: 100000, skillEssence: 1200, starShards: 800, isAscendToNextRarity: false },
  // ★2 → ★3
  { shards: 70, gold: 180000, skillEssence: 2000, starShards: 1400, isAscendToNextRarity: false },
  // ★3 → ★4
  { shards: 100, gold: 300000, skillEssence: 3200, starShards: 2200, isAscendToNextRarity: false },
  // ★4 → ★5
  { shards: 140, gold: 480000, skillEssence: 4800, starShards: 3400, isAscendToNextRarity: false },
];

const MYTHIC_TO_ANCIENT_ASCEND_COST: SkillAscensionCost = {
  shards: 250,
  gold: 1200000,
  skillEssence: 10000,
  starShards: 7500,
  isAscendToNextRarity: true,
};

const ANCIENT_STAR_COSTS: SkillAscensionCost[] = [
  // ★0 → ★1
  { shards: 300, gold: 1800000, skillEssence: 14000, starShards: 10000, isAscendToNextRarity: false },
  // ★1 → ★2
  { shards: 400, gold: 2600000, skillEssence: 20000, starShards: 14000, isAscendToNextRarity: false },
  // ★2 → ★3
  { shards: 520, gold: 3800000, skillEssence: 28000, starShards: 19000, isAscendToNextRarity: false },
  // ★3 → ★4
  { shards: 675, gold: 5400000, skillEssence: 38000, starShards: 26000, isAscendToNextRarity: false },
  // ★4 → ★5
  { shards: 900, gold: 7800000, skillEssence: 52000, starShards: 35000, isAscendToNextRarity: false },
];

export function getDefaultSkillRarity(
  skill?: Pick<SkillDef, 'requiresAct2' | 'requiresAct3'> | null
): Rarity {
  if (skill?.requiresAct3) return 'epic';
  if (skill?.requiresAct2) return 'rare';
  return 'common';
}

export function getSkillMinRarity(
  skill?: Pick<SkillDef, 'requiresAct2' | 'requiresAct3'> | null
): Rarity {
  if (skill?.requiresAct3) return 'epic';
  if (skill?.requiresAct2) return 'rare';
  return 'common';
}

export function getAct3StarterUltimate(
  heroClass: HeroClassId,
  ascendedClass?: Act2AscensionId | null,
  act3AscendedClass?: Act3AscensionId | null
): SkillDef | undefined {
  const act3Id =
    act3AscendedClass ??
    (ascendedClass ? ACT2_ASCENSIONS[ascendedClass]?.act3NextId : undefined);
  if (act3Id) {
    const exact = SKILLS.find(
      (s) =>
        s.requiresAct3 &&
        s.isUltimate &&
        s.isAct3Starter &&
        s.act3AscensionId === act3Id
    );
    if (exact) return exact;
  }
  return SKILLS.find(
    (s) =>
      s.requiresAct3 &&
      s.isUltimate &&
      s.isAct3Starter &&
      s.classType === heroClass
  );
}

export function canHeroUseSkill(
  skill: SkillDef,
  heroClass: HeroClassId,
  ascendedClass?: Act2AscensionId | null,
  act3AscendedClass?: Act3AscensionId | null,
  act2Unlocked = false,
  act3Unlocked = false
): boolean {
  if (skill.origin === 'Dark') return false;
  if (skill.requiresAct3 && !act3Unlocked) return false;
  if (skill.requiresAct2 && !act2Unlocked) return false;
  if (skill.isCrossClass) return true;
  if (skill.classType !== heroClass) return false;
  if (skill.requiresAct3) {
    const effectiveAct3 =
      act3AscendedClass ??
      (ascendedClass ? ACT2_ASCENSIONS[ascendedClass]?.act3NextId : null);
    if (skill.act3AscensionId && skill.act3AscensionId !== effectiveAct3) {
      return false;
    }
    return true;
  }
  if (skill.ascensionId && skill.ascensionId !== ascendedClass) return false;
  return true;
}

export function getNextSkillRarity(
  currentRarity: Rarity,
  maxRarity: Rarity = MAX_CH1_SKILL_RARITY
): Rarity | null {
  const idx = RARITY_ORDER.indexOf(currentRarity);
  const maxIdx = RARITY_ORDER.indexOf(maxRarity);
  if (idx < 0 || idx >= Math.min(maxIdx >= 0 ? maxIdx : RARITY_ORDER.length - 1, RARITY_ORDER.length - 1)) {
    return null;
  }
  return RARITY_ORDER[idx + 1];
}

export function getSkillAscensionCost(
  currentRarity: Rarity,
  currentStars = 0
): SkillAscensionCost {
  const clampedStars = Math.max(0, Math.min(SKILL_MAX_STARS, currentStars));
  if (clampedStars >= SKILL_MAX_STARS) {
    if (currentRarity === 'mythic') return MYTHIC_TO_ANCIENT_ASCEND_COST;
    return {
      shards: getSkillAscendShardCost(currentRarity),
      gold: 0,
      skillEssence: 0,
      starShards: 0,
      isAscendToNextRarity: true,
    };
  }
  if (currentRarity === 'mythic') {
    return MYTHIC_STAR_COSTS[clampedStars] ?? MYTHIC_STAR_COSTS[MYTHIC_STAR_COSTS.length - 1];
  }
  if (currentRarity === 'ancient') {
    return ANCIENT_STAR_COSTS[clampedStars] ?? ANCIENT_STAR_COSTS[ANCIENT_STAR_COSTS.length - 1];
  }
  return {
    shards: getSkillStarShardCost(currentRarity, clampedStars),
    gold: 0,
    skillEssence: 0,
    starShards: 0,
    isAscendToNextRarity: false,
  };
}

export function getSkillStarShardCost(currentRarity: Rarity, currentStars = 0): number {
  const clampedStars = Math.max(0, Math.min(SKILL_MAX_STARS - 1, currentStars));
  if (currentRarity === 'mythic') return MYTHIC_STAR_COSTS[clampedStars]?.shards ?? 38;
  if (currentRarity === 'ancient') return ANCIENT_STAR_COSTS[clampedStars]?.shards ?? 165;
  const idx = Math.max(0, RARITY_ORDER.indexOf(currentRarity));
  return STAR_SHARD_COSTS_BY_RARITY[idx] ?? 10;
}

export function getSkillAscendShardCost(currentRarity: Rarity): number {
  if (currentRarity === 'mythic') return MYTHIC_TO_ANCIENT_ASCEND_COST.shards;
  const idx = Math.max(0, RARITY_ORDER.indexOf(currentRarity));
  return ASCEND_SHARD_COSTS_BY_RARITY[idx] ?? 0;
}

export function getSkillAscensionMultiplier(
  rarity: Rarity = 'common',
  stars = 0
): number {
  const rarityIdx = Math.max(0, RARITY_ORDER.indexOf(rarity));
  const clampedStars = Math.max(0, Math.min(SKILL_MAX_STARS, stars));
  // Controlled progression: +1.5% per star (+7.5% across 5★) +8% per promotion tier (1.475x at Mythic 5★)
  return 1 + rarityIdx * 0.08 + clampedStars * 0.015;
}

export function getSkillScaling(
  skill: Pick<SkillDef, 'flatAtk' | 'atkPercent' | 'healPercent' | 'shieldPercent'>,
  level = 1,
  rarity: Rarity = 'common',
  stars = 0
): { flatAtk: number; atkPercent: number; healPercent?: number; shieldPercent?: number } {
  const lv = Math.max(1, level);
  const levelBonus = (lv - 1) * 0.012;
  const ascendBonus = getSkillAscensionMultiplier(rarity, stars) - 1;
  // Additive level + ascension curve (~1.94x at Lv.40 Mythic 5★ instead of 3.62x)
  const totalMult = 1 + levelBonus + ascendBonus;

  const rarityIdx = Math.max(0, RARITY_ORDER.indexOf(rarity));
  const clampedStars = Math.max(0, Math.min(SKILL_MAX_STARS, stars));
  const healMult = 1 + rarityIdx * 0.04 + clampedStars * 0.01;
  const shieldMult = 1 + rarityIdx * 0.025 + clampedStars * 0.008;

  return {
    flatAtk: Math.round(skill.flatAtk * totalMult),
    atkPercent: Math.round(skill.atkPercent * totalMult),
    healPercent: skill.healPercent
      ? Number((skill.healPercent * healMult).toFixed(1))
      : undefined,
    shieldPercent: skill.shieldPercent
      ? Number((skill.shieldPercent * shieldMult).toFixed(1))
      : undefined,
  };
}

export const HERO_SHIELD_DURATION_SEC = 5.5;
export const HERO_SHIELD_LOCK_RATIO = 0.85;

export function getHeroShieldCapPct(ascendedClass?: Act2AscensionId | null): number {
  if (ascendedClass === 'knight') return 0.38;
  if (ascendedClass === 'cleric' || ascendedClass === 'assassin' || ascendedClass === 'sorcerer') {
    return 0;
  }
  return 0.2;
}

export function isShieldSkillBlockedByCap(
  skill: Pick<SkillDef, 'hits' | 'shieldPercent'>,
  currentShield: number,
  shieldCap: number
): boolean {
  if ((skill.hits ?? 0) > 0 || (skill.shieldPercent ?? 0) <= 0) return false;
  return shieldCap <= 0 || currentShield >= Math.round(shieldCap * HERO_SHIELD_LOCK_RATIO);
}

export const COMBAT_TURN_SEC = 2.2;

export function getSkillCooldownSec(
  skill: Pick<SkillDef, 'cooldownTurns' | 'cooldownSec' | 'isUltimate' | 'requiresAct2'>
): number {
  if (skill.cooldownSec !== undefined) return Number(skill.cooldownSec.toFixed(1));
  if (skill.isUltimate) return skill.requiresAct2 ? 17 : 14;
  return Number((Math.max(1, skill.cooldownTurns) * 2.2 + 0.6).toFixed(1));
}

export function getHeroAttackIntervalSec(spd: number): number {
  const safeSpd = Math.max(20, spd);
  const interval = 1.85 - (Math.log10(safeSpd) - 1.3) * 0.52;
  return Number(Math.max(0.85, Math.min(1.85, interval)).toFixed(2));
}

export function getEnemyAttackIntervalSec(tier: EnemyTier, index = 0): number {
  const base =
    tier === 'overlord' || tier === 'continent_boss'
      ? 2.45
      : tier === 'boss'
      ? 2.55
      : tier === 'miniboss'
      ? 2.7
      : tier === 'elite'
      ? 2.95
      : 3.35;
  const staggerOffset = (index % 4) * 0.18;
  return Number((base + staggerOffset).toFixed(2));
}

export function getSkillUpgradeEssenceCost(currentLevel: number): number {
  return 10 + (currentLevel - 1) * 8;
}

export function getSkillUpgradeGoldCost(currentLevel: number): number {
  return 35 + (currentLevel - 1) * 30;
}

export function getDefaultSkillsForClass(heroClass: HeroClassId): {
  equippedSkills: string[];
  equippedUltimate: string;
} {
  if (heroClass === 'swordsman') {
    return {
      equippedSkills: ['sw_fire_edge'],
      equippedUltimate: 'sw_light_ult',
    };
  }
  return {
    equippedSkills: ['mg_fire_orb'],
    equippedUltimate: 'mg_light_ult',
  };
}

export function getElementMultiplier(
  skillElement: SkillElement,
  targetElement?: SkillElement | 'Chaos'
): number {
  return getSharedElementMultiplier(skillElement, targetElement);
}

export function getElementWeaknesses(
  targetElement?: SkillElement | 'Chaos',
  shieldElement?: SkillElement | 'Chaos'
): SkillElement[] {
  const candidates: SkillElement[] = ['Fire', 'Water', 'Earth', 'Air', 'Light'];
  const checkElem = shieldElement ?? targetElement;
  if (!checkElem) return ['Light'];
  const strong = candidates.filter((el) => getElementMultiplier(el, checkElem) >= 1.2);
  if (strong.length > 0) return strong.slice(0, 2);
  return ['Light'];
}

export interface SmugglerOfferDef {
  id: string;
  label: string;
  costGold?: number;
  costShards?: number;
  kind: 'astralOre' | 'refinedOre' | 'woodStone' | 'spiritBundle' | 'skillEssence' | 'prayerSeals' | 'relic';
  amountLabel: string;
  reward: {
    ore?: number;
    refinedOre?: number;
    astralOre?: number;
    wood?: number;
    stone?: number;
    spiritDew?: number;
    soulFruit?: number;
    skillEssence?: number;
    prayerSeals?: number;
    relic?: boolean;
  };
}

const SMUGGLER_CATALOG: SmugglerOfferDef[] = [
  {
    id: 'smug_refined_pack',
    label: 'Smuggled Ingots',
    costGold: 220,
    kind: 'refinedOre',
    amountLabel: '3 Ref. Ore + 6 Ore',
    reward: { refinedOre: 3, ore: 6 },
  },
  {
    id: 'smug_astral_pack',
    label: 'Starseeker Crystal',
    costGold: 420,
    kind: 'astralOre',
    amountLabel: '2 Astral Ore',
    reward: { astralOre: 2 },
  },
  {
    id: 'smug_timber_stone',
    label: 'Corsair Timber & Stone',
    costGold: 160,
    kind: 'woodStone',
    amountLabel: '16 Wood · 16 Stone',
    reward: { wood: 16, stone: 16 },
  },
  {
    id: 'smug_spirit_bundle',
    label: 'Fey Grove Ration',
    costGold: 260,
    kind: 'spiritBundle',
    amountLabel: '4 Spirit Dew · 1 Fruit',
    reward: { spiritDew: 4, soulFruit: 1 },
  },
  {
    id: 'smug_essence_vial',
    label: 'Alchemist Vial',
    costGold: 190,
    kind: 'skillEssence',
    amountLabel: '18 Skill Essence',
    reward: { skillEssence: 18 },
  },
  {
    id: 'smug_prayer_seal',
    label: 'Gilded Seal',
    costShards: 12,
    kind: 'prayerSeals',
    amountLabel: '2 Prayer Seals',
    reward: { prayerSeals: 2 },
  },
  {
    id: 'smug_relic_crate',
    label: 'Black-Sail Relic',
    costGold: 140,
    kind: 'relic',
    amountLabel: 'Mystery Gear',
    reward: { relic: true },
  },
];

export const SMUGGLER_ROTATION_MS = 5 * 60 * 1000;

export function getSmugglerStockWindow(nowMs = Date.now()): {
  windowKey: string;
  remainingSec: number;
  offers: SmugglerOfferDef[];
} {
  const windowIdx = Math.floor(nowMs / SMUGGLER_ROTATION_MS);
  const nextAt = (windowIdx + 1) * SMUGGLER_ROTATION_MS;
  const remainingSec = Math.max(1, Math.ceil((nextAt - nowMs) / 1000));
  const picks: SmugglerOfferDef[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = (windowIdx * 3 + i * 2) % SMUGGLER_CATALOG.length;
    picks.push(SMUGGLER_CATALOG[idx]);
  }
  return {
    windowKey: `w_${windowIdx}`,
    remainingSec,
    offers: picks,
  };
}

/**
 * NOTE: Adding new Familiars to `FAMILIARS` automatically updates Spirit Egg
 * pull probabilities and the Gacha Odds List popup (`src/utils/gachaOdds.ts`).
 */
export const FAMILIARS: FamiliarDef[] = [
  {
    id: 'lumihorn',
    name: 'Lumihorn',
    title: 'Twilight Spirit',
    element: 'Astral',
    combatElement: 'Water',
    atkBonusPct: 6,
    defBonusPct: 3,
    hpBonusPct: 4,
    spdBonusPct: 7,
    critBonusPct: 2,
    assistName: 'Twilight Pulse',
    assistDesc: 'Strikes target for Light DMG and charges +6% Light Gauge.',
    assistCooldownTurns: 2,
    assistAtkPct: 72,
    assistLightGain: 6,
    unlockStage: 18,
    unlockLabel: 'Break the Siege of Valenport',
    hatchCost: { spiritDew: 6, soulFruit: 1, gold: 280 },
    bubbleText: 'Ready!',
    primaryColor: '#A78BFA',
    accentColor: '#DDD6FE',
  },
  {
    id: 'emberkit',
    name: 'Emberkit',
    title: 'Sunflare Lynx',
    element: 'Ember',
    combatElement: 'Fire',
    atkBonusPct: 9,
    defBonusPct: 2,
    hpBonusPct: 3,
    spdBonusPct: 4,
    critBonusPct: 4,
    assistName: 'Sunflare Pounce',
    assistDesc: 'Rakes target with Fire DMG and inflicts 2T Burn.',
    assistCooldownTurns: 2,
    assistAtkPct: 86,
    assistApplyDebuff: {
      id: 'burn',
      name: 'Sunflare Burn',
      turns: 2,
      value: 4,
      color: '#F97316',
      desc: 'Scorches enemy HP each turn',
    },
    unlockStage: 21,
    unlockLabel: 'Pelagos · Liberate Tidehollow',
    hatchCost: { spiritDew: 6, soulFruit: 1, gold: 280 },
    bubbleText: 'Fierce!',
    primaryColor: '#F97316',
    accentColor: '#FED7AA',
  },
  {
    id: 'mossbear',
    name: 'Bramblecub',
    title: 'Meadow Guardian',
    element: 'Verdant',
    combatElement: 'Earth',
    atkBonusPct: 3,
    defBonusPct: 10,
    hpBonusPct: 10,
    spdBonusPct: 2,
    critBonusPct: 1,
    assistName: 'Bramble Bastion',
    assistDesc: 'Crushes foe for Blight DMG, Weakens foe (-12% ATK), and heals Hero 3% HP.',
    assistCooldownTurns: 3,
    assistAtkPct: 64,
    assistHealPct: 3,
    assistApplyDebuff: {
      id: 'weaken',
      name: 'Bramble Weaken',
      turns: 2,
      value: 12,
      color: '#22C55E',
      desc: '-12% enemy ATK for 2 turns',
    },
    unlockStage: 31,
    unlockLabel: 'Pelagos · Liberate Reef Trade City',
    hatchCost: { spiritDew: 8, soulFruit: 2, gold: 420 },
    bubbleText: 'Guard!',
    primaryColor: '#22C55E',
    accentColor: '#BBF7D0',
  },
  {
    id: 'zephyrowl',
    name: 'Aeroowl',
    title: 'Skycrest Sage',
    element: 'Gale',
    combatElement: 'Air',
    atkBonusPct: 5,
    defBonusPct: 5,
    hpBonusPct: 5,
    spdBonusPct: 11,
    critBonusPct: 3,
    assistName: 'Gale Tailwind',
    assistDesc: 'Sweeps all foes with Air DMG, adds +4% Light, and grants Hero +8% Frenzy.',
    assistCooldownTurns: 2,
    assistAtkPct: 62,
    assistIsAoe: true,
    assistLightGain: 4,
    assistSelfBuff: {
      id: 'frenzy',
      name: 'Gale Tailwind',
      turns: 2,
      value: 8,
      color: '#38BDF8',
      desc: '+8% Hero ATK for 2 turns',
    },
    unlockStage: 45,
    unlockLabel: 'Pelagos · Liberate Amberfin Pier',
    hatchCost: { spiritDew: 10, soulFruit: 3, gold: 560 },
    bubbleText: 'Swift!',
    primaryColor: '#38BDF8',
    accentColor: '#BAE6FD',
  },
  // ================= ACT III: 8 UNIQUE AETHERIS FAMILIARS =================
  {
    id: 'zephryn',
    name: 'Zephryn',
    title: 'Cloud-Wing Wyvern',
    element: 'Gale',
    combatElement: 'Air',
    atkBonusPct: 11,
    defBonusPct: 6,
    hpBonusPct: 7,
    spdBonusPct: 14,
    critBonusPct: 5,
    assistName: 'Slipstream Barrage',
    assistDesc: 'Sweeps all foes with Air DMG, adds +6% Light, and grants Hero +10% Frenzy (2T).',
    assistCooldownTurns: 2,
    assistAtkPct: 88,
    assistIsAoe: true,
    assistLightGain: 6,
    assistSelfBuff: {
      id: 'frenzy',
      name: 'Slipstream Frenzy',
      turns: 2,
      value: 10,
      color: '#2DD4BF',
      desc: '+10% Hero ATK for 2 turns',
    },
    unlockStage: 138,
    unlockLabel: 'Aetheris · Cloudrest Isle',
    hatchCost: { spiritDew: 14, soulFruit: 4, gold: 1200 },
    bubbleText: 'Soar!',
    primaryColor: '#2DD4BF',
    accentColor: '#CCFBF1',
  },
  {
    id: 'astraling',
    name: 'Astraling',
    title: 'Astrolabe Sprite',
    element: 'Astral',
    combatElement: 'Decay',
    atkBonusPct: 8,
    defBonusPct: 11,
    hpBonusPct: 11,
    spdBonusPct: 9,
    critBonusPct: 3,
    assistName: 'Harmonic Alignment',
    assistDesc: 'Strikes for Light DMG, heals Hero 6% HP, adds +8% Light, and raises +12% Shield Guard.',
    assistCooldownTurns: 3,
    assistAtkPct: 76,
    assistHealPct: 6,
    assistLightGain: 8,
    assistSelfBuff: {
      id: 'aegis',
      name: 'Orrery Guard',
      turns: 2,
      value: 12,
      color: '#FDE047',
      desc: '+12% Hero DEF & Ward for 2 turns',
    },
    unlockStage: 140,
    unlockLabel: 'Aetheris · Zephyr Haven',
    hatchCost: { spiritDew: 16, soulFruit: 4, gold: 1400 },
    bubbleText: 'Chime!',
    primaryColor: '#FBBF24',
    accentColor: '#FEF9C3',
  },
  {
    id: 'stormroc',
    name: 'Stormroc',
    title: 'Thundercrest Raptor',
    element: 'Gale',
    combatElement: 'Blight',
    atkBonusPct: 14,
    defBonusPct: 5,
    hpBonusPct: 6,
    spdBonusPct: 13,
    critBonusPct: 7,
    assistName: 'Tempest Dive',
    assistDesc: 'Crashing lightning Air strike that marks target Vulnerable (+15% DMG taken, 2T).',
    assistCooldownTurns: 2,
    assistAtkPct: 108,
    assistApplyDebuff: {
      id: 'marked',
      name: 'Storm Mark',
      turns: 2,
      value: 15,
      color: '#818CF8',
      desc: 'Target takes +15% DMG for 2 turns',
    },
    unlockStage: 142,
    unlockLabel: 'Aetheris · Featherfall Perch',
    hatchCost: { spiritDew: 18, soulFruit: 5, gold: 1600 },
    bubbleText: 'Strike!',
    primaryColor: '#6366F1',
    accentColor: '#FDE047',
  },
  {
    id: 'chimera_chime',
    name: 'Bellkin',
    title: 'Chime Automaton',
    element: 'Astral',
    combatElement: 'Earth',
    atkBonusPct: 7,
    defBonusPct: 14,
    hpBonusPct: 13,
    spdBonusPct: 6,
    critBonusPct: 2,
    assistName: 'Resonant Toll',
    assistDesc: 'AoE Light bell-wave that Weakens foes (-16% ATK, 2T) and restores 4% Hero HP.',
    assistCooldownTurns: 3,
    assistAtkPct: 72,
    assistIsAoe: true,
    assistHealPct: 4,
    assistApplyDebuff: {
      id: 'weaken',
      name: 'Chime Suppress',
      turns: 2,
      value: 16,
      color: '#34D399',
      desc: '-16% enemy ATK for 2 turns',
    },
    unlockStage: 144,
    unlockLabel: 'Aetheris · Gale Archive',
    hatchCost: { spiritDew: 18, soulFruit: 5, gold: 1750 },
    bubbleText: 'Gong!',
    primaryColor: '#10B981',
    accentColor: '#FCD34D',
  },
  {
    id: 'skymanta',
    name: 'Skymanta',
    title: 'Aether Cloud-Ray',
    element: 'Verdant',
    combatElement: 'Water',
    atkBonusPct: 8,
    defBonusPct: 10,
    hpBonusPct: 14,
    spdBonusPct: 11,
    critBonusPct: 3,
    assistName: 'Dew-Mist Glide',
    assistDesc: 'AoE Water sweep that restores 5% Hero HP and Chills enemies (-14% SPD/ATK, 2T).',
    assistCooldownTurns: 2,
    assistAtkPct: 78,
    assistIsAoe: true,
    assistHealPct: 5,
    assistApplyDebuff: {
      id: 'weaken',
      name: 'Mist Chill',
      turns: 2,
      value: 14,
      color: '#38BDF8',
      desc: '-14% enemy ATK for 2 turns',
    },
    unlockStage: 146,
    unlockLabel: 'Aetheris · Stormtalon Rock',
    hatchCost: { spiritDew: 20, soulFruit: 5, gold: 1900 },
    bubbleText: 'Drift!',
    primaryColor: '#06B6D4',
    accentColor: '#E0F2FE',
  },
  {
    id: 'solarisfox',
    name: 'Solarisfox',
    title: 'Twin-Tail Sun-Fox',
    element: 'Ember',
    combatElement: 'Fire',
    atkBonusPct: 15,
    defBonusPct: 4,
    hpBonusPct: 6,
    spdBonusPct: 12,
    critBonusPct: 8,
    assistName: 'Solaris Flare',
    assistDesc: 'Twin-tail Fire burst inflicting 6% Burn (3T) and boosting Hero +12% Frenzy (2T).',
    assistCooldownTurns: 2,
    assistAtkPct: 112,
    assistApplyDebuff: {
      id: 'burn',
      name: 'Solaris Burn',
      turns: 3,
      value: 6,
      color: '#FB923C',
      desc: 'Scorches 6% enemy HP each turn',
    },
    assistSelfBuff: {
      id: 'frenzy',
      name: 'Sun-Tail Grace',
      turns: 2,
      value: 12,
      color: '#FBBF24',
      desc: '+12% Hero ATK for 2 turns',
    },
    unlockStage: 148,
    unlockLabel: 'Aetheris · Sunwind Atoll',
    hatchCost: { spiritDew: 22, soulFruit: 6, gold: 2200 },
    bubbleText: 'Blaze!',
    primaryColor: '#F97316',
    accentColor: '#FEF08A',
  },
  {
    id: 'ironbeak',
    name: 'Gale-Dracon',
    title: 'Crimson Sky-Drake',
    element: 'Ember',
    combatElement: 'Ash',
    atkBonusPct: 16,
    defBonusPct: 9,
    hpBonusPct: 9,
    spdBonusPct: 10,
    critBonusPct: 7,
    assistName: 'Sovereign Rend',
    assistDesc: 'Ancient crimson breath dealing heavy Fire DMG & shattering enemy DEF (-18%, 2T).',
    assistCooldownTurns: 2,
    assistAtkPct: 124,
    assistApplyDebuff: {
      id: 'armor_break',
      name: 'Crimson Sunder',
      turns: 2,
      value: 18,
      color: '#EF4444',
      desc: '-18% enemy DEF for 2 turns',
    },
    unlockStage: 150,
    unlockLabel: 'Aetheris · Cloudspire Citadel',
    hatchCost: { spiritDew: 26, soulFruit: 7, gold: 2600 },
    bubbleText: 'Roar!',
    primaryColor: '#EF4444',
    accentColor: '#FCA5A5',
  },
  {
    id: 'nyx_wisp',
    name: 'Veilmoth',
    title: 'Eclipse Lunar Moth',
    element: 'Astral',
    combatElement: 'Void',
    atkBonusPct: 13,
    defBonusPct: 8,
    hpBonusPct: 9,
    spdBonusPct: 13,
    critBonusPct: 6,
    assistName: 'Eclipse Veil',
    assistDesc: 'AoE Void dust adding +10% Light and marking all foes Vulnerable (+12% DMG taken, 2T).',
    assistCooldownTurns: 2,
    assistAtkPct: 96,
    assistIsAoe: true,
    assistLightGain: 10,
    assistApplyDebuff: {
      id: 'marked',
      name: 'Lunar Veil',
      turns: 2,
      value: 12,
      color: '#C084FC',
      desc: 'Foes take +12% DMG for 2 turns',
    },
    unlockStage: 152,
    unlockLabel: 'Aetheris · Tempest Eyrie',
    hatchCost: { spiritDew: 28, soulFruit: 8, gold: 3000 },
    bubbleText: 'Hush!',
    primaryColor: '#A855F7',
    accentColor: '#F5D0FE',
  },
];

/**
 * Returns true for the 8 Act III (Aetheris) familiars so Act I–II players never see or roll them.
 */
export function isAct3Familiar(fam: Pick<FamiliarDef, 'unlockStage'>): boolean {
  return fam.unlockStage >= 138;
}

/**
 * Active familiar pool gated strictly by Act progression:
 * - Acts I–II: First 4 Pelagos companions only (Lumihorn, Emberkit, Bramblecub, Aeroowl)
 * - Act III (Aetheris unlocked): All 12 companions
 */
export function getAvailableFamiliars(
  state: Pick<GameState, 'reclaimedContinents' | 'highestStage' | 'currentContinentId' | 'liberatedNodes'>
): FamiliarDef[] {
  if (hasAetherisUnlocked(state)) return FAMILIARS;
  return FAMILIARS.filter((f) => !isAct3Familiar(f));
}

export const OUTFITS: OutfitAppearance[] = [
  {
    id: 'blossom_noble',
    name: 'Venetian Noble',
    hairColor: '#F3F4F6',
    cloakColor: '#B91C1C',
    tunicColor: '#1E293B',
    accessory: 'blossom',
    earStyle: 'fox',
  },
  {
    id: 'azure_scholar',
    name: 'Azure Scholar',
    hairColor: '#E0F2FE',
    cloakColor: '#2563EB',
    tunicColor: '#1E293B',
    accessory: 'ribbon',
    earStyle: 'human',
  },
  {
    id: 'suncrest_royal',
    name: 'Doge Royal',
    hairColor: '#FEF3C7',
    cloakColor: '#D97706',
    tunicColor: '#312E81',
    accessory: 'crown',
    earStyle: 'fox',
  },
  {
    id: 'verdant_ranger',
    name: 'Sea Strider',
    hairColor: '#D1FAE5',
    cloakColor: '#15803D',
    tunicColor: '#292524',
    accessory: 'feather',
    earStyle: 'human',
  },
];

interface ChapterBlueprint {
  actLabel: string;
  chapterTitle: string;
  chapterNum: number;
  codePrefix?: string;
  rosterKey?: string;
  name: string;
  continentId: string;
  locationId: string;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  element: SkillElement;
  chapterKind: 'settlement' | 'city';
  levels: number;
  levelStart: number;
  levelEnd: number;
  cpStart: number;
  cpEnd: number;
  enemyName: string;
  enemyElement: SkillElement;
  enemyArchetype: EnemyArchetype;
  eliteName: string;
  eliteElement: SkillElement;
  eliteArchetype: EnemyArchetype;
  minibossName: string;
  minibossElement: SkillElement;
  minibossArchetype: EnemyArchetype;
  bossName: string;
  bossElement: SkillElement;
  bossArchetype: EnemyArchetype;
  isGeneralBoss?: boolean;
  bossTierOverride?: EnemyTier;
  liberateOnClearId?: string;
  requiredHeroLevel?: number;
}

/**
 * NOTE — ENEMY ROSTER REUSE POLICY (DO NOT OVER-CREATE ENEMIES):
 * Chaos, Darkness, Wilds, and Bandits enemies whose names/themes are not tied to a
 * specific continent's theme may be reused across other Acts/continents.
 * IMPORTANT: Any enemy reused in another Act MUST NOT be added to the Codex again
 * (see deduplication & NOTE in `src/data/codexData.ts` -> `CODEX_ENEMIES`).
 */
const CHAPTER_BLUEPRINTS: ChapterBlueprint[] = [
  // ==================== PROLOGUE (VALENPORT) ====================
  {
    actLabel: 'Prologue',
    chapterTitle: 'Prologue I',
    chapterNum: 1,
    name: 'Valenport Inner Circle',
    continentId: 'water',
    locationId: 'valenport_inner',
    biome: 'meadow',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 1,
    levelEnd: 2,
    cpStart: 250,
    cpEnd: 480,
    enemyName: 'Blight-Creep Thrall',
    enemyElement: 'Blight',
    enemyArchetype: 'thrall',
    eliteName: 'Rotten Pikebearer',
    eliteElement: 'Blight',
    eliteArchetype: 'thrall',
    minibossName: 'Gutter-Mire Captain',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Gutter-Mire Captain',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Prologue',
    chapterTitle: 'Prologue II',
    chapterNum: 2,
    name: 'Valenport Market',
    continentId: 'water',
    locationId: 'valenport_market',
    biome: 'meadow',
    element: 'Shadow',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 3,
    levelEnd: 4,
    cpStart: 540,
    cpEnd: 840,
    enemyName: 'Black-Sail Corsair',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Bazaar Shade-Cut',
    eliteElement: 'Shadow',
    eliteArchetype: 'corsair',
    minibossName: 'Razorfin Raider',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Razorfin Raider',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Prologue',
    chapterTitle: 'Prologue III',
    chapterNum: 3,
    name: 'Valenport Courtyard',
    continentId: 'water',
    locationId: 'valenport_courtyard',
    biome: 'meadow',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 5,
    levelEnd: 6,
    cpStart: 950,
    cpEnd: 1380,
    enemyName: 'Blight-Creep Thrall',
    enemyElement: 'Blight',
    enemyArchetype: 'thrall',
    eliteName: 'Rotten Pikebearer',
    eliteElement: 'Blight',
    eliteArchetype: 'thrall',
    minibossName: 'Gutter-Mire Captain',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Gutter-Mire Captain',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Prologue',
    chapterTitle: 'Prologue IV',
    chapterNum: 4,
    name: 'Valenport Outskirts',
    continentId: 'water',
    locationId: 'aqueduct_steps',
    biome: 'woods',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 7,
    levelEnd: 8,
    cpStart: 1520,
    cpEnd: 2050,
    enemyName: 'Aqueduct Scout',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Iron-Prow Enforcer',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Gutter-Mire Captain',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Gutter-Mire Captain',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Prologue',
    chapterTitle: 'Prologue V',
    chapterNum: 5,
    name: 'Valenport Port',
    continentId: 'water',
    locationId: 'valenport',
    biome: 'ruins',
    element: 'Ash',
    chapterKind: 'city',
    levels: 5,
    levelStart: 9,
    levelEnd: 12,
    cpStart: 2180,
    cpEnd: 2800,
    enemyName: 'Black-Sail Corsair',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Iron-Prow Enforcer',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Gutter-Mire Captain',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'The Siegebreaker',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    bossTierOverride: 'boss',
    liberateOnClearId: 'valenport_prologue',
    requiredHeroLevel: 1,
  },

  // ==================== ACT 1 · PELAGOS (I-1 - I-13 · Lv.15–30) ====================
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-1',
    chapterNum: 1,
    name: 'Mistwatch',
    continentId: 'water',
    locationId: 'mistwatch',
    biome: 'woods',
    element: 'Shadow',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 15,
    levelEnd: 16,
    cpStart: 3500,
    cpEnd: 4400,
    enemyName: 'Aqueduct Scout',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Bazaar Shade-Cut',
    eliteElement: 'Shadow',
    eliteArchetype: 'corsair',
    minibossName: 'Razorfin Raider',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Razorfin Raider',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    liberateOnClearId: 'mistwatch',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-2',
    chapterNum: 2,
    name: 'Shellcove',
    continentId: 'water',
    locationId: 'shellcove',
    biome: 'ruins',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 16,
    levelEnd: 17,
    cpStart: 4800,
    cpEnd: 5900,
    enemyName: 'Reef Sea-Drake',
    enemyElement: 'Blight',
    enemyArchetype: 'beast',
    eliteName: 'Coral-Spine Lurker',
    eliteElement: 'Blight',
    eliteArchetype: 'beast',
    minibossName: 'Razorfin Raider',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Razorfin Raider',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    liberateOnClearId: 'shellcove',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-3',
    chapterNum: 3,
    name: 'Tidehollow',
    continentId: 'water',
    locationId: 'tidehollow',
    biome: 'woods',
    element: 'Void',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 17,
    levelEnd: 18,
    cpStart: 6300,
    cpEnd: 7600,
    enemyName: 'Fjord Hollow-Shade',
    enemyElement: 'Shadow',
    enemyArchetype: 'thrall',
    eliteName: 'Frostveil Spellblade',
    eliteElement: 'Void',
    eliteArchetype: 'rime',
    minibossName: 'Reef Occupier',
    minibossElement: 'Blight',
    minibossArchetype: 'corsair',
    bossName: 'Reef Occupier',
    bossElement: 'Blight',
    bossArchetype: 'corsair',
    liberateOnClearId: 'tidehollow',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-4',
    chapterNum: 4,
    name: 'Reef Trade City - Outskirts',
    continentId: 'water',
    locationId: 'reef_trade_city',
    biome: 'ruins',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 19,
    levelEnd: 20,
    cpStart: 8100,
    cpEnd: 9700,
    enemyName: 'Reef Sea-Drake',
    enemyElement: 'Blight',
    enemyArchetype: 'beast',
    eliteName: 'Rotten Pikebearer',
    eliteElement: 'Blight',
    eliteArchetype: 'thrall',
    minibossName: 'Razorfin Raider',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Razorfin Raider',
    bossElement: 'Blight',
    bossArchetype: 'beast',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-5',
    chapterNum: 5,
    name: 'Reef Trade City - Cityscape',
    continentId: 'water',
    locationId: 'reef_trade_city',
    biome: 'ruins',
    element: 'Blight',
    chapterKind: 'city',
    levels: 5,
    levelStart: 20,
    levelEnd: 21,
    cpStart: 10300,
    cpEnd: 12500,
    enemyName: 'Black-Sail Corsair',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Coral-Spine Lurker',
    eliteElement: 'Blight',
    eliteArchetype: 'beast',
    minibossName: 'Razorfin Raider',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Reef Occupier',
    bossElement: 'Blight',
    bossArchetype: 'corsair',
    bossTierOverride: 'miniboss',
    liberateOnClearId: 'reef_trade_city',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-6',
    chapterNum: 6,
    name: 'Reedford',
    continentId: 'water',
    locationId: 'reedford',
    biome: 'meadow',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 22,
    levelEnd: 22,
    cpStart: 13200,
    cpEnd: 15000,
    enemyName: 'Fordland Marauder',
    enemyElement: 'Shadow',
    enemyArchetype: 'siege',
    eliteName: 'Iron-Prow Enforcer',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    liberateOnClearId: 'reedford',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-7',
    chapterNum: 7,
    name: 'Frostveil Outpost',
    continentId: 'water',
    locationId: 'frostveil_outpost',
    biome: 'spire',
    element: 'Void',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 23,
    levelEnd: 24,
    cpStart: 15800,
    cpEnd: 17800,
    enemyName: 'Frostveil Sentry',
    enemyElement: 'Void',
    enemyArchetype: 'rime',
    eliteName: 'Frostveil Spellblade',
    eliteElement: 'Void',
    eliteArchetype: 'rime',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    liberateOnClearId: 'frostveil_outpost',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-8',
    chapterNum: 8,
    name: 'Lumenbrook',
    continentId: 'water',
    locationId: 'lumenbrook',
    biome: 'meadow',
    element: 'Shadow',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 24,
    levelEnd: 25,
    cpStart: 18600,
    cpEnd: 20800,
    enemyName: 'Fjord Hollow-Shade',
    enemyElement: 'Shadow',
    enemyArchetype: 'thrall',
    eliteName: 'Coral-Spine Lurker',
    eliteElement: 'Blight',
    eliteArchetype: 'beast',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    liberateOnClearId: 'lumenbrook',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-9',
    chapterNum: 9,
    name: 'Amberfin Pier',
    continentId: 'water',
    locationId: 'amberfin_pier',
    biome: 'ruins',
    element: 'Shadow',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 25,
    levelEnd: 26,
    cpStart: 21600,
    cpEnd: 23800,
    enemyName: 'Black-Sail Corsair',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Bazaar Shade-Cut',
    eliteElement: 'Shadow',
    eliteArchetype: 'corsair',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    liberateOnClearId: 'amberfin_pier',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-10',
    chapterNum: 10,
    name: 'Saltwind Reach',
    continentId: 'water',
    locationId: 'saltwind_reach',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 27,
    levelEnd: 27,
    cpStart: 24600,
    cpEnd: 26800,
    enemyName: 'Cliffside Ash-Raider',
    enemyElement: 'Ash',
    enemyArchetype: 'corsair',
    eliteName: 'Brine-Flame Arbalist',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    liberateOnClearId: 'saltwind_reach',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-11',
    chapterNum: 11,
    name: 'Solstice Harbor - Pier',
    continentId: 'water',
    locationId: 'solstice_pier',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 28,
    levelEnd: 28,
    cpStart: 27400,
    cpEnd: 28800,
    enemyName: 'Pyre-Oath Marine',
    enemyElement: 'Ash',
    enemyArchetype: 'corsair',
    eliteName: 'Brine-Flame Arbalist',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-12',
    chapterNum: 12,
    name: 'Solstice Harbor - Suburbs',
    continentId: 'water',
    locationId: 'solstice_suburbs',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 29,
    levelEnd: 29,
    cpStart: 29200,
    cpEnd: 30400,
    enemyName: 'Fordland Marauder',
    enemyElement: 'Shadow',
    enemyArchetype: 'siege',
    eliteName: 'Arsenal War-Smith',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Bridgebreaker Orc',
    bossElement: 'Ash',
    bossArchetype: 'siege',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act 1 · Pelagos',
    chapterTitle: 'Pelagos I-13',
    chapterNum: 13,
    name: 'Solstice Harbor - City Hall',
    continentId: 'water',
    locationId: 'solstice_city_hall',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'city',
    levels: 5,
    levelStart: 30,
    levelEnd: 30,
    cpStart: 30800,
    cpEnd: 32000,
    enemyName: 'Cinder-Guard Halberdier',
    enemyElement: 'Ash',
    enemyArchetype: 'siege',
    eliteName: 'Arsenal War-Smith',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Bridgebreaker Orc',
    minibossElement: 'Ash',
    minibossArchetype: 'siege',
    bossName: 'Pyra, Cinder Warlord',
    bossElement: 'Ash',
    bossArchetype: 'general',
    bossTierOverride: 'boss',
    isGeneralBoss: true,
    liberateOnClearId: 'solstice_harbor',
    requiredHeroLevel: 1,
  },

  // ==================== ACT II · TERRAVORA (25 CHAPTERS / 85 STAGES) ====================
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-1',
    chapterNum: 19,
    codePrefix: 'II-1',
    rosterKey: 'sandstone_crossing',
    name: 'Sandstone Crossing',
    continentId: 'earth',
    locationId: 'sandstone_crossing',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 31,
    levelEnd: 32,
    cpStart: 40000,
    cpEnd: 43000,
    enemyName: 'Sandstone Skirmisher',
    enemyElement: 'Earth',
    enemyArchetype: 'corsair',
    eliteName: 'Terracotta Halberdier',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Dune-Reaver',
    minibossElement: 'Earth',
    minibossArchetype: 'corsair',
    bossName: 'Dune-Reaver',
    bossElement: 'Earth',
    bossArchetype: 'corsair',
    liberateOnClearId: 'sandstone_crossing',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-2',
    chapterNum: 20,
    codePrefix: 'II-2',
    rosterKey: 'terracotta_landing',
    name: 'Terracotta Landing',
    continentId: 'earth',
    locationId: 'terracotta_landing',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 32,
    levelEnd: 33,
    cpStart: 44500,
    cpEnd: 48500,
    enemyName: 'Clay-Shield Militia',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Terracotta Halberdier',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Terracotta Halberdier',
    minibossElement: 'Earth',
    minibossArchetype: 'sentinel',
    bossName: 'Terracotta Halberdier',
    bossElement: 'Earth',
    bossArchetype: 'sentinel',
    liberateOnClearId: 'terracotta_landing',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-3',
    chapterNum: 21,
    codePrefix: 'II-3',
    rosterKey: 'canyon_ward',
    name: 'Canyon Ward',
    continentId: 'earth',
    locationId: 'canyon_ward',
    biome: 'shrine',
    element: 'Earth',
    chapterKind: 'city',
    levels: 5,
    levelStart: 33,
    levelEnd: 35,
    cpStart: 50000,
    cpEnd: 56000,
    enemyName: 'Canyon Shade-Footpad',
    enemyElement: 'Shadow',
    enemyArchetype: 'acolyte',
    eliteName: 'Void-Seam Spellblade',
    eliteElement: 'Shadow',
    eliteArchetype: 'cenotaph',
    minibossName: 'Dune-Reaver',
    minibossElement: 'Earth',
    minibossArchetype: 'corsair',
    bossName: 'Strait Breaker',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    isGeneralBoss: false,
    liberateOnClearId: 'canyon_ward',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-4',
    chapterNum: 22,
    codePrefix: 'II-4',
    rosterKey: 'outpost_gorgewatch',
    name: 'Gorgewatch Keep',
    continentId: 'earth',
    locationId: 'outpost_gorgewatch',
    biome: 'ruins',
    element: 'Shadow',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 36,
    levelEnd: 38,
    cpStart: 60000,
    cpEnd: 68000,
    enemyName: 'Void-Dust Stalker',
    enemyElement: 'Shadow',
    enemyArchetype: 'acolyte',
    eliteName: 'Obsidian Rift-Cenotaph',
    eliteElement: 'Shadow',
    eliteArchetype: 'cenotaph',
    minibossName: 'Gorge Warden',
    minibossElement: 'Earth',
    minibossArchetype: 'sentinel',
    bossName: 'Gorge Warden',
    bossElement: 'Earth',
    bossArchetype: 'sentinel',
    liberateOnClearId: 'outpost_gorgewatch',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-5',
    chapterNum: 23,
    codePrefix: 'II-5',
    rosterKey: 'redrock_crossing',
    name: 'Redrock Crossing',
    continentId: 'earth',
    locationId: 'redrock_crossing',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 38,
    levelEnd: 40,
    cpStart: 72000,
    cpEnd: 80000,
    enemyName: 'Quarry Crag-Hewer',
    enemyElement: 'Earth',
    enemyArchetype: 'siege',
    eliteName: 'Smelter Forgemaster',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Granite Siege-Drummer',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Granite Siege-Drummer',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    liberateOnClearId: 'redrock_crossing',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-6',
    chapterNum: 24,
    codePrefix: 'II-6',
    rosterKey: 'outpost_slaghammer',
    name: 'Slaghammer Watch',
    continentId: 'earth',
    locationId: 'outpost_slaghammer',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 41,
    levelEnd: 43,
    cpStart: 84000,
    cpEnd: 92000,
    enemyName: 'Slag-Cinder Raider',
    enemyElement: 'Ash',
    enemyArchetype: 'corsair',
    eliteName: 'Smelter Forgemaster',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Smelter Commander',
    minibossElement: 'Ash',
    minibossArchetype: 'general',
    bossName: 'Smelter Commander',
    bossElement: 'Ash',
    bossArchetype: 'general',
    liberateOnClearId: 'outpost_slaghammer',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-7',
    chapterNum: 25,
    codePrefix: 'II-7',
    rosterKey: 'ochre_terrace',
    name: 'Ochre Terrace',
    continentId: 'earth',
    locationId: 'ochre_terrace',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 43,
    levelEnd: 45,
    cpStart: 96000,
    cpEnd: 106000,
    enemyName: 'Clay-Shield Militia',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Void-Seam Spellblade',
    eliteElement: 'Shadow',
    eliteArchetype: 'cenotaph',
    minibossName: 'Jade-Plate Enforcer',
    minibossElement: 'Earth',
    minibossArchetype: 'sentinel',
    bossName: 'Jade-Plate Enforcer',
    bossElement: 'Earth',
    bossArchetype: 'sentinel',
    liberateOnClearId: 'ochre_terrace',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-8',
    chapterNum: 26,
    codePrefix: 'II-8',
    rosterKey: 'ironroot_bastion_1',
    name: 'Iron Bastion - Outer Wall West',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 46,
    levelEnd: 47,
    cpStart: 110000,
    cpEnd: 118000,
    enemyName: 'Bastion Stone-Pikeman',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Terracotta Halberdier',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Granite Siege-Drummer',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Granite Siege-Drummer',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    liberateOnClearId: 'ironroot_bastion_1',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-9',
    chapterNum: 27,
    codePrefix: 'II-9',
    rosterKey: 'ironroot_bastion_2',
    name: 'Iron Bastion - Great Gatehouse',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'shrine',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 47,
    levelEnd: 49,
    cpStart: 122000,
    cpEnd: 132000,
    enemyName: 'Basalt Pillar-Guard',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Granite Siege-Drummer',
    eliteElement: 'Earth',
    eliteArchetype: 'siege',
    minibossName: 'Gatehouse Colossus',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Gatehouse Colossus',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    liberateOnClearId: 'ironroot_bastion_2',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-10',
    chapterNum: 28,
    codePrefix: 'II-10',
    rosterKey: 'ironroot_bastion_3',
    name: 'Iron Bastion - Wall Ramparts',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 49,
    levelEnd: 51,
    cpStart: 136000,
    cpEnd: 146000,
    enemyName: 'Bastion Stone-Pikeman',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Null-Core Arbalist',
    eliteElement: 'Shadow',
    eliteArchetype: 'corsair',
    minibossName: 'Terracotta Halberdier',
    minibossElement: 'Earth',
    minibossArchetype: 'sentinel',
    bossName: 'Terracotta Halberdier',
    bossElement: 'Earth',
    bossArchetype: 'sentinel',
    liberateOnClearId: 'ironroot_bastion_3',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-11',
    chapterNum: 29,
    codePrefix: 'II-11',
    rosterKey: 'ironroot_bastion_4',
    name: 'Iron Bastion - Agrarian Ring',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'woods',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 51,
    levelEnd: 53,
    cpStart: 150000,
    cpEnd: 160000,
    enemyName: 'Clay-Shield Militia',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Mire-Jade Lasher',
    eliteElement: 'Blight',
    eliteArchetype: 'geomancer',
    minibossName: 'Jade-Plate Enforcer',
    minibossElement: 'Earth',
    minibossArchetype: 'sentinel',
    bossName: 'Jade-Plate Enforcer',
    bossElement: 'Earth',
    bossArchetype: 'sentinel',
    liberateOnClearId: 'ironroot_bastion_4',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-12',
    chapterNum: 30,
    codePrefix: 'II-12',
    rosterKey: 'ironroot_bastion_5',
    name: 'Iron Bastion - Middle Wall',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 53,
    levelEnd: 55,
    cpStart: 164000,
    cpEnd: 176000,
    enemyName: 'Basalt Pillar-Guard',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Jade-Plate Enforcer',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Obsidian Rift-Cenotaph',
    minibossElement: 'Shadow',
    minibossArchetype: 'cenotaph',
    bossName: 'Obsidian Rift-Cenotaph',
    bossElement: 'Shadow',
    bossArchetype: 'cenotaph',
    liberateOnClearId: 'ironroot_bastion_5',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-13',
    chapterNum: 31,
    codePrefix: 'II-13',
    rosterKey: 'ironroot_bastion_6',
    name: 'Iron Bastion - Artisan Ring',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 55,
    levelEnd: 57,
    cpStart: 180000,
    cpEnd: 192000,
    enemyName: 'Quarry Crag-Hewer',
    enemyElement: 'Earth',
    enemyArchetype: 'siege',
    eliteName: 'Smelter Forgemaster',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Granite Siege-Drummer',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Granite Siege-Drummer',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    liberateOnClearId: 'ironroot_bastion_6',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-14',
    chapterNum: 32,
    codePrefix: 'II-14',
    rosterKey: 'ironroot_bastion_7',
    name: 'Iron Bastion - Upper Ring',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'shrine',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 57,
    levelEnd: 59,
    cpStart: 196000,
    cpEnd: 208000,
    enemyName: 'Bastion Stone-Pikeman',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Jade-Plate Enforcer',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Void-Seam Spellblade',
    minibossElement: 'Shadow',
    minibossArchetype: 'cenotaph',
    bossName: 'Void-Seam Spellblade',
    bossElement: 'Shadow',
    bossArchetype: 'cenotaph',
    liberateOnClearId: 'ironroot_bastion_7',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-15',
    chapterNum: 33,
    codePrefix: 'II-15',
    rosterKey: 'ironroot_bastion_8',
    name: 'Iron Bastion - Royal Earth Palace',
    continentId: 'earth',
    locationId: 'ironroot_bastion',
    biome: 'shrine',
    element: 'Earth',
    chapterKind: 'city',
    levels: 5,
    levelStart: 59,
    levelEnd: 61,
    cpStart: 212000,
    cpEnd: 224000,
    enemyName: 'Basalt Pillar-Guard',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Jade-Plate Enforcer',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Gatehouse Colossus',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Stone Marshal',
    bossElement: 'Earth',
    bossArchetype: 'general',
    bossTierOverride: 'boss',
    isGeneralBoss: true,
    liberateOnClearId: 'ironroot_bastion',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-16',
    chapterNum: 34,
    codePrefix: 'II-16',
    rosterKey: 'mossforge_hollow',
    name: 'Mossforge Hollow',
    continentId: 'earth',
    locationId: 'mossforge_hollow',
    biome: 'woods',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 61,
    levelEnd: 63,
    cpStart: 228000,
    cpEnd: 238000,
    enemyName: 'Moss-Rot Crawler',
    enemyElement: 'Blight',
    enemyArchetype: 'geomancer',
    eliteName: 'Mire-Jade Lasher',
    eliteElement: 'Blight',
    eliteArchetype: 'geomancer',
    minibossName: 'Blight-Root Colossal',
    minibossElement: 'Blight',
    minibossArchetype: 'siege',
    bossName: 'Blight-Root Colossal',
    bossElement: 'Blight',
    bossArchetype: 'siege',
    liberateOnClearId: 'mossforge_hollow',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-17',
    chapterNum: 35,
    codePrefix: 'II-17',
    rosterKey: 'outpost_mudjaw',
    name: 'Mudjaw Redoubt',
    continentId: 'earth',
    locationId: 'outpost_mudjaw',
    biome: 'woods',
    element: 'Blight',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 63,
    levelEnd: 65,
    cpStart: 242000,
    cpEnd: 252000,
    enemyName: 'Moss-Rot Crawler',
    enemyElement: 'Blight',
    enemyArchetype: 'geomancer',
    eliteName: 'Mire-Jade Lasher',
    eliteElement: 'Blight',
    eliteArchetype: 'geomancer',
    minibossName: 'Void-Seam Spellblade',
    minibossElement: 'Shadow',
    minibossArchetype: 'cenotaph',
    bossName: 'Void-Seam Spellblade',
    bossElement: 'Shadow',
    bossArchetype: 'cenotaph',
    liberateOnClearId: 'outpost_mudjaw',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-18',
    chapterNum: 36,
    codePrefix: 'II-18',
    rosterKey: 'coppervein_hold',
    name: 'Coppervein Hold',
    continentId: 'earth',
    locationId: 'coppervein_hold',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 65,
    levelEnd: 67,
    cpStart: 256000,
    cpEnd: 268000,
    enemyName: 'Quarry Crag-Hewer',
    enemyElement: 'Earth',
    enemyArchetype: 'siege',
    eliteName: 'Smelter Forgemaster',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Granite Siege-Drummer',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Granite Siege-Drummer',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    liberateOnClearId: 'coppervein_hold',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-19',
    chapterNum: 37,
    codePrefix: 'II-19',
    rosterKey: 'amber_quarry',
    name: 'Amber Quarry',
    continentId: 'earth',
    locationId: 'amber_quarry',
    biome: 'ruins',
    element: 'Shadow',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 67,
    levelEnd: 68,
    cpStart: 270000,
    cpEnd: 280000,
    enemyName: 'Null-Quartz Thrall',
    enemyElement: 'Shadow',
    enemyArchetype: 'cenotaph',
    eliteName: 'Obsidian Rift-Cenotaph',
    eliteElement: 'Shadow',
    eliteArchetype: 'cenotaph',
    minibossName: 'Quarry Lord',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Quarry Lord',
    bossElement: 'Earth',
    bossArchetype: 'siege',
    liberateOnClearId: 'amber_quarry',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-20',
    chapterNum: 38,
    codePrefix: 'II-20',
    rosterKey: 'granite_spire',
    name: 'Granite Spire',
    continentId: 'earth',
    locationId: 'granite_spire',
    biome: 'spire',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 68,
    levelEnd: 69,
    cpStart: 284000,
    cpEnd: 294000,
    enemyName: 'Basalt Pillar-Guard',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Granite Siege-Drummer',
    eliteElement: 'Earth',
    eliteArchetype: 'siege',
    minibossName: 'Null-Core Arbalist',
    minibossElement: 'Shadow',
    minibossArchetype: 'corsair',
    bossName: 'Null-Core Arbalist',
    bossElement: 'Shadow',
    bossArchetype: 'corsair',
    liberateOnClearId: 'granite_spire',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-21',
    chapterNum: 39,
    codePrefix: 'II-21',
    rosterKey: 'cragspire_city',
    name: 'Cragspire City',
    continentId: 'earth',
    locationId: 'cragspire_city',
    biome: 'spire',
    element: 'Shadow',
    chapterKind: 'city',
    levels: 5,
    levelStart: 69,
    levelEnd: 71,
    cpStart: 298000,
    cpEnd: 310000,
    enemyName: 'Abyssal Shale-Hound',
    enemyElement: 'Shadow',
    enemyArchetype: 'corsair',
    eliteName: 'Obsidian Rift-Cenotaph',
    eliteElement: 'Shadow',
    eliteArchetype: 'cenotaph',
    minibossName: 'Quarry Lord',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Ironvein Warden',
    bossElement: 'Earth',
    bossArchetype: 'general',
    bossTierOverride: 'boss',
    isGeneralBoss: true,
    liberateOnClearId: 'cragspire_city',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-22',
    chapterNum: 40,
    codePrefix: 'II-22',
    rosterKey: 'outpost_ironmaw',
    name: 'Ironmaw Bastion',
    continentId: 'earth',
    locationId: 'outpost_ironmaw',
    biome: 'ruins',
    element: 'Ash',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 71,
    levelEnd: 72,
    cpStart: 312000,
    cpEnd: 322000,
    enemyName: 'Slag-Cinder Raider',
    enemyElement: 'Ash',
    enemyArchetype: 'corsair',
    eliteName: 'Smelter Forgemaster',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Obsidian Rift-Cenotaph',
    minibossElement: 'Shadow',
    minibossArchetype: 'cenotaph',
    bossName: 'Obsidian Rift-Cenotaph',
    bossElement: 'Shadow',
    bossArchetype: 'cenotaph',
    liberateOnClearId: 'outpost_ironmaw',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-23',
    chapterNum: 41,
    codePrefix: 'II-23',
    rosterKey: 'basalt_reach',
    name: 'Basalt Reach',
    continentId: 'earth',
    locationId: 'basalt_reach',
    biome: 'ruins',
    element: 'Earth',
    chapterKind: 'settlement',
    levels: 3,
    levelStart: 72,
    levelEnd: 73,
    cpStart: 324000,
    cpEnd: 334000,
    enemyName: 'Basalt Pillar-Guard',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Jade-Plate Enforcer',
    eliteElement: 'Earth',
    eliteArchetype: 'sentinel',
    minibossName: 'Void-Seam Spellblade',
    minibossElement: 'Shadow',
    minibossArchetype: 'cenotaph',
    bossName: 'Void-Seam Spellblade',
    bossElement: 'Shadow',
    bossArchetype: 'cenotaph',
    liberateOnClearId: 'basalt_reach',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-24',
    chapterNum: 42,
    codePrefix: 'II-24',
    rosterKey: 'sunforge_citadel',
    name: 'Sunforge Citadel',
    continentId: 'earth',
    locationId: 'sunforge_citadel',
    biome: 'shrine',
    element: 'Ash',
    chapterKind: 'city',
    levels: 5,
    levelStart: 73,
    levelEnd: 74,
    cpStart: 336000,
    cpEnd: 344000,
    enemyName: 'Furnace Spark-Slinger',
    enemyElement: 'Ash',
    enemyArchetype: 'cenotaph',
    eliteName: 'Smelter Forgemaster',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Smelter Commander',
    minibossElement: 'Ash',
    minibossArchetype: 'general',
    bossName: 'Sunforge Archon',
    bossElement: 'Ash',
    bossArchetype: 'general',
    bossTierOverride: 'boss',
    isGeneralBoss: true,
    liberateOnClearId: 'sunforge_citadel',
    requiredHeroLevel: 1,
  },
  {
    actLabel: 'Act II · Terravora',
    chapterTitle: 'Terravora II-25',
    chapterNum: 43,
    codePrefix: 'II-25',
    rosterKey: 'earth_harbinger',
    name: 'Split Mesa Crag',
    continentId: 'earth',
    locationId: 'split_mesa_crag',
    biome: 'spire',
    element: 'Earth',
    chapterKind: 'city',
    levels: 5,
    levelStart: 74,
    levelEnd: 75,
    cpStart: 346000,
    cpEnd: 355000,
    enemyName: 'Basalt Pillar-Guard',
    enemyElement: 'Earth',
    enemyArchetype: 'sentinel',
    eliteName: 'Obsidian Rift-Cenotaph',
    eliteElement: 'Shadow',
    eliteArchetype: 'cenotaph',
    minibossName: 'Gatehouse Colossus',
    minibossElement: 'Earth',
    minibossArchetype: 'siege',
    bossName: 'Bramok, Titan of the Split Mesa',
    bossElement: 'Earth',
    bossArchetype: 'harbinger',
    bossTierOverride: 'continent_boss',
    isGeneralBoss: true,
    liberateOnClearId: 'earth_harbinger',
    requiredHeroLevel: 1,
  },
];

export const STORY_TOWN_GATES: Record<string, { chapterTitle: string; stageId: number }> = {
  valenport: { chapterTitle: 'Prologue V', stageId: 13 },
  mistwatch: { chapterTitle: 'Pelagos I-1', stageId: 18 },
  shellcove: { chapterTitle: 'Pelagos I-2', stageId: 21 },
  tidehollow: { chapterTitle: 'Pelagos I-3', stageId: 24 },
  reef_trade_city: { chapterTitle: 'Pelagos I-5', stageId: 30 },
  reedford: { chapterTitle: 'Pelagos I-6', stageId: 35 },
  frostveil_outpost: { chapterTitle: 'Pelagos I-7', stageId: 38 },
  lumenbrook: { chapterTitle: 'Pelagos I-8', stageId: 41 },
  amberfin_pier: { chapterTitle: 'Pelagos I-9', stageId: 44 },
  saltwind_reach: { chapterTitle: 'Pelagos I-10', stageId: 47 },
  solstice_harbor: { chapterTitle: 'Pelagos I-13', stageId: 56 },
  sandstone_crossing: { chapterTitle: 'Terravora II-1', stageId: 57 },
  terracotta_landing: { chapterTitle: 'Terravora II-2', stageId: 60 },
  canyon_ward: { chapterTitle: 'Terravora II-3', stageId: 63 },
  redrock_crossing: { chapterTitle: 'Terravora II-5', stageId: 71 },
  ochre_terrace: { chapterTitle: 'Terravora II-7', stageId: 77 },
  ironroot_bastion: { chapterTitle: 'Terravora II-15', stageId: 101 },
  mossforge_hollow: { chapterTitle: 'Terravora II-16', stageId: 106 },
  coppervein_hold: { chapterTitle: 'Terravora II-18', stageId: 112 },
  amber_quarry: { chapterTitle: 'Terravora II-19', stageId: 115 },
  granite_spire: { chapterTitle: 'Terravora II-20', stageId: 118 },
  cragspire_city: { chapterTitle: 'Terravora II-21', stageId: 121 },
  basalt_reach: { chapterTitle: 'Terravora II-23', stageId: 129 },
  sunforge_citadel: { chapterTitle: 'Terravora II-24', stageId: 132 },
  split_mesa_crag: { chapterTitle: 'Terravora II-25', stageId: 137 },
};

export function getTownStoryGate(
  settlementId: string
): { chapterTitle: string; stageId: number } | null {
  return STORY_TOWN_GATES[settlementId] ?? null;
}

let nextStageAutoId = 1;

export const STAGES: StageDef[] = CHAPTER_BLUEPRINTS.flatMap((ch) => {
  const roster = ch.rosterKey ? TERRAVO_STORY_ROSTERS[ch.rosterKey] : undefined;
  return Array.from({ length: ch.levels }, (_, idx) => {
    const id = nextStageAutoId++;
    const levelInChapter = idx + 1;
    const isFinalLevel = levelInChapter === ch.levels;
    const t = ch.levels > 1 ? idx / (ch.levels - 1) : 1;
    const enemyLevel = Math.min(
      getActCapForContinent(ch.continentId),
      Math.max(1, Math.round(ch.levelStart + (ch.levelEnd - ch.levelStart) * t))
    );
    const wavePreset: StageDef['wavePreset'] = !isFinalLevel
      ? 'standard'
      : ch.chapterKind === 'city'
      ? 'city_end'
      : 'settlement_end';
    const isCityBoss = wavePreset === 'city_end';
    const bossTier: EnemyTier = isCityBoss ? (ch.bossTierOverride ?? 'boss') : 'miniboss';
    const cp = Math.round(ch.cpStart + (ch.cpEnd - ch.cpStart) * t);
    const isAct2Stage = ch.continentId === 'earth';
    const baseStats = isAct2Stage
      ? getEnemyStatsForEncounter(enemyLevel, cp, 'regular')
      : getEnemyStatsForLevel(enemyLevel, 'regular');

    return {
      id,
      code: `${ch.codePrefix ?? ch.chapterNum}-${levelInChapter}`,
      name: ch.name,
      actLabel: ch.actLabel,
      chapterTitle: ch.chapterTitle,
      levelInChapter,
      chapterTotalLevels: ch.levels,
      chapterKind: ch.chapterKind,
      wavePreset,
      liberateOnClearId: isFinalLevel ? ch.liberateOnClearId : undefined,
      continentId: ch.continentId,
      locationId: ch.locationId,
      biome: ch.biome,
      element: ch.element,
      enemyLevel,
      recommendedCp: cp,
      enemyName: roster?.enemyName ?? ch.enemyName,
      enemyElement: roster?.enemyElement ?? ch.enemyElement,
      enemyArchetype: roster?.enemyArchetype ?? ch.enemyArchetype,
      enemyAltName: roster?.enemyAltName,
      enemyAltElement: roster?.enemyAltElement,
      enemyAltArchetype: roster?.enemyAltArchetype,
      eliteName: roster?.eliteName ?? ch.eliteName,
      eliteElement: roster?.eliteElement ?? ch.eliteElement,
      eliteArchetype: roster?.eliteArchetype ?? ch.eliteArchetype,
      eliteAltName: roster?.eliteAltName,
      eliteAltElement: roster?.eliteAltElement,
      eliteAltArchetype: roster?.eliteAltArchetype,
      minibossName: roster?.minibossName ?? ch.minibossName,
      minibossElement: roster?.minibossElement ?? ch.minibossElement,
      minibossArchetype: roster?.minibossArchetype ?? ch.minibossArchetype,
      bossName: isCityBoss ? (roster?.bossName ?? ch.bossName) : (roster?.minibossName ?? ch.minibossName),
      bossElement: isCityBoss ? (roster?.bossElement ?? ch.bossElement) : (roster?.minibossElement ?? ch.minibossElement),
      bossTier,
      bossArchetype: isCityBoss ? (roster?.bossArchetype ?? ch.bossArchetype) : (roster?.minibossArchetype ?? ch.minibossArchetype),
      isGeneralBoss: isCityBoss && Boolean(ch.isGeneralBoss),
      enemyHp: baseStats.hp,
      enemyAtk: baseStats.atk,
      goldReward: isAct2Stage
        ? Math.max(450, Math.round(cp * 0.028))
        : Math.max(25, Math.round(cp * 0.032)),
      expReward: isAct2Stage
        ? Math.max(950, Math.round(cp * 0.059))
        : Math.max(55, Math.round(cp * 0.063)),
      shardReward: isAct2Stage
        ? (isCityBoss ? 18 : isFinalLevel ? 9 : 5)
        : (isCityBoss ? (id >= 56 ? 16 : 11) : isFinalLevel ? 6 : 3),
      requiredHeroLevel: ch.requiredHeroLevel ?? 1,
    };
  });
});

export const FROSTCROWN_TRIAL_STAGE: StageDef = (() => {
  const enemyLevel = 15;
  const stats = getEnemyStatsForLevel(enemyLevel, 'regular');
  const recPower = getEncounterRecommendedPower(enemyLevel, {
    waveCount: 4,
    bossTier: 'boss',
    difficultyMult: 0.78,
  });
  return {
    id: 98,
    code: 'SPIRE',
    name: 'Frostcrown Spire',
    actLabel: 'Normal',
    chapterTitle: 'Frostcrown Spire · Normal',
    continentId: 'water',
    locationId: 'frostcrown_spire',
    biome: 'spire',
    element: 'Void',
    enemyLevel,
    recommendedCp: Math.max(6000, recPower),
    liberateOnClearId: 'frostcrown_spire',
    dungeonDifficulty: 'normal',
    legendaryDropChance: 0.25,
    enemyName: 'Rime-Bound Sentinel',
    enemyElement: 'Void',
    enemyArchetype: 'rime',
    eliteName: 'Frostveil Spellblade',
    eliteElement: 'Void',
    eliteArchetype: 'rime',
    minibossName: 'Rime-Shade Brute',
    minibossElement: 'Void',
    minibossArchetype: 'rime',
    bossName: 'Valkor, Void-Warden',
    bossElement: 'Void',
    bossTier: 'boss',
    bossArchetype: 'general',
    isGeneralBoss: true,
    enemyHp: stats.hp,
    enemyAtk: stats.atk,
    goldReward: 210,
    expReward: 780,
    shardReward: 12,
    woodReward: 0,
    stoneReward: 10,
  };
})();

export const FROSTCROWN_HARD_STAGE: StageDef = (() => {
  const enemyLevel = 22;
  const stats = getEnemyStatsForLevel(enemyLevel, 'regular');
  const recPower = getEncounterRecommendedPower(enemyLevel, {
    waveCount: 4,
    bossTier: 'boss',
    difficultyMult: 0.82,
  });
  return {
    id: 97,
    code: 'SPIRE+',
    name: 'Frostcrown Spire',
    actLabel: 'Hard',
    chapterTitle: 'Frostcrown Spire · Hard',
    continentId: 'water',
    locationId: 'frostcrown_spire',
    biome: 'spire',
    element: 'Chaos',
    enemyLevel,
    recommendedCp: Math.max(15000, recPower),
    liberateOnClearId: 'frostcrown_spire',
    dungeonDifficulty: 'hard',
    legendaryDropChance: 0.6,
    enemyName: 'Abyssal Rime-Sentinel',
    enemyElement: 'Void',
    enemyArchetype: 'rime',
    eliteName: 'Void-Tethered Spellblade',
    eliteElement: 'Chaos',
    eliteArchetype: 'rime',
    minibossName: 'Frost-Eclipse Juggernaut',
    minibossElement: 'Chaos',
    minibossArchetype: 'siege',
    bossName: 'Valkor, Abyssal Void-Warden',
    bossElement: 'Chaos',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyTier: 'boss',
    isGeneralBoss: true,
    enemyHp: stats.hp,
    enemyAtk: stats.atk,
    goldReward: 420,
    expReward: 1550,
    shardReward: 20,
    woodReward: 0,
    stoneReward: 16,
  };
})();

export const WOOD_DUNGEON_STAGES: StageDef[] = [
  {
    id: 91,
    code: 'WOOD-I',
    name: 'Timberwatch Grove',
    actLabel: 'Wood Realm · Pelagos',
    chapterTitle: 'Timberwatch Grove',
    continentId: 'water',
    locationId: 'valenport',
    biome: 'woods',
    element: 'Blight',
    enemyLevel: 6,
    recommendedCp: 1200,
    wavePreset: 'city_end',
    enemyName: 'Blight-Bark Stalker',
    enemyElement: 'Blight',
    enemyArchetype: 'beast',
    eliteName: 'Moss-Golem Guard',
    eliteElement: 'Blight',
    eliteArchetype: 'siege',
    minibossName: 'Hollow-Oak Brute',
    minibossElement: 'Blight',
    minibossArchetype: 'siege',
    bossName: 'Gnarled Warden',
    bossElement: 'Blight',
    bossTier: 'boss',
    bossArchetype: 'siege',
    enemyHp: getEnemyStatsForLevel(6, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(6, 'regular').atk,
    goldReward: 65,
    expReward: 120,
    shardReward: 4,
    woodReward: 9,
    stoneReward: 0,
  },
  {
    id: 94,
    code: 'WOOD-II',
    name: 'Whispering Lumberyard',
    actLabel: 'Wood Realm · Pelagos',
    chapterTitle: 'Whispering Lumberyard',
    continentId: 'water',
    locationId: 'shellcove',
    biome: 'woods',
    element: 'Blight',
    enemyLevel: 18,
    recommendedCp: 11200,
    wavePreset: 'city_end',
    enemyName: 'Sap-Wraith Stalker',
    enemyElement: 'Blight',
    enemyArchetype: 'corsair',
    eliteName: 'Ironwood Chopper',
    eliteElement: 'Blight',
    eliteArchetype: 'siege',
    minibossName: 'Rootbound Goliath',
    minibossElement: 'Blight',
    minibossArchetype: 'beast',
    bossName: 'Sylvan Saw-Captain',
    bossElement: 'Blight',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(18, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(18, 'regular').atk,
    goldReward: 150,
    expReward: 420,
    shardReward: 6,
    woodReward: 18,
    stoneReward: 0,
  },
  {
    id: 95,
    code: 'WOOD-III',
    name: 'Elder-Bough Sanctuary',
    actLabel: 'Wood Realm · Pelagos',
    chapterTitle: 'Elder-Bough Sanctuary',
    continentId: 'water',
    locationId: 'lumenbrook',
    biome: 'woods',
    element: 'Shadow',
    enemyLevel: 26,
    recommendedCp: 24800,
    wavePreset: 'city_end',
    enemyName: 'Gloom-Cedar Creeper',
    enemyElement: 'Shadow',
    enemyArchetype: 'beast',
    eliteName: 'Thorn-Heart Sentinel',
    eliteElement: 'Blight',
    eliteArchetype: 'siege',
    minibossName: 'Blight-Canopy Titan',
    minibossElement: 'Blight',
    minibossArchetype: 'siege',
    bossName: 'Oakhallow Sovereign',
    bossElement: 'Shadow',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(26, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(26, 'regular').atk,
    goldReward: 275,
    expReward: 950,
    shardReward: 10,
    woodReward: 28,
    stoneReward: 0,
  },
  {
    id: 97,
    code: 'WOOD-IV',
    name: 'Gale-Bough Skywood',
    actLabel: 'Wood Realm · Aetheris (Act III)',
    chapterTitle: 'Gale-Bough Skywood',
    continentId: 'air',
    locationId: 'cloudrest_isle',
    biome: 'woods',
    element: 'Air',
    enemyLevel: 92,
    recommendedCp: 2250000,
    wavePreset: 'city_end',
    enemyName: 'Cloud-Cedar Stalker',
    enemyElement: 'Air',
    enemyArchetype: 'beast',
    eliteName: 'Tempest-Bark Warden',
    eliteElement: 'Air',
    eliteArchetype: 'siege',
    minibossName: 'Zephyr-Root Goliath',
    minibossElement: 'Air',
    minibossArchetype: 'siege',
    bossName: 'Aether-Canopy Sovereign',
    bossElement: 'Air',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(92, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(92, 'regular').atk,
    goldReward: 2450,
    expReward: 12500,
    shardReward: 28,
    woodReward: 56,
    stoneReward: 0,
  },
];

export const STONE_DUNGEON_STAGES: StageDef[] = [
  {
    id: 92,
    code: 'STONE-I',
    name: 'Driftwood Stoneworks',
    actLabel: 'Stone Realm · Pelagos',
    chapterTitle: 'Driftwood Stoneworks',
    continentId: 'water',
    locationId: 'mistwatch',
    biome: 'ruins',
    element: 'Shadow',
    enemyLevel: 8,
    recommendedCp: 1950,
    wavePreset: 'city_end',
    enemyName: 'Drowned Quarryman',
    enemyElement: 'Shadow',
    enemyArchetype: 'rime',
    eliteName: 'Silt-Stone Sentinel',
    eliteElement: 'Shadow',
    eliteArchetype: 'corsair',
    minibossName: 'Brine-Vault Colossus',
    minibossElement: 'Shadow',
    minibossArchetype: 'siege',
    bossName: 'Vespera of the Locks',
    bossElement: 'Shadow',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(8, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(8, 'regular').atk,
    goldReward: 85,
    expReward: 170,
    shardReward: 5,
    woodReward: 0,
    stoneReward: 9,
  },
  {
    id: 93,
    code: 'STONE-II',
    name: 'Basalt Tide-Quarry',
    actLabel: 'Stone Realm · Pelagos',
    chapterTitle: 'Basalt Tide-Quarry',
    continentId: 'water',
    locationId: 'reedford',
    biome: 'shrine',
    element: 'Ash',
    enemyLevel: 20,
    recommendedCp: 14500,
    wavePreset: 'city_end',
    enemyName: 'Basalt Cinder-Mite',
    enemyElement: 'Ash',
    enemyArchetype: 'beast',
    eliteName: 'Quarry Forge-Raider',
    eliteElement: 'Ash',
    eliteArchetype: 'corsair',
    minibossName: 'Granite-Jaw Drake',
    minibossElement: 'Ash',
    minibossArchetype: 'beast',
    bossName: 'Cinder-Kiln Overseer',
    bossElement: 'Ash',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(20, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(20, 'regular').atk,
    goldReward: 185,
    expReward: 560,
    shardReward: 8,
    woodReward: 0,
    stoneReward: 18,
  },
  {
    id: 96,
    code: 'STONE-III',
    name: 'Granite Vault-Depths',
    actLabel: 'Stone Realm · Pelagos',
    chapterTitle: 'Granite Vault-Depths',
    continentId: 'water',
    locationId: 'saltwind_reach',
    biome: 'spire',
    element: 'Ash',
    enemyLevel: 28,
    recommendedCp: 28500,
    wavePreset: 'city_end',
    enemyName: 'Obsidian Mason',
    enemyElement: 'Ash',
    enemyArchetype: 'cenotaph',
    eliteName: 'Iron-Chisel Brute',
    eliteElement: 'Ash',
    eliteArchetype: 'siege',
    minibossName: 'Monolith Breaker',
    minibossElement: 'Void',
    minibossArchetype: 'siege',
    bossName: 'Magma-Vein Warden',
    bossElement: 'Ash',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(28, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(28, 'regular').atk,
    goldReward: 310,
    expReward: 1120,
    shardReward: 12,
    woodReward: 0,
    stoneReward: 28,
  },
  {
    id: 98,
    code: 'STONE-IV',
    name: 'Cloud-Basalt Sky Quarry',
    actLabel: 'Stone Realm · Aetheris (Act III)',
    chapterTitle: 'Cloud-Basalt Sky Quarry',
    continentId: 'air',
    locationId: 'outpost_stormtalon',
    biome: 'spire',
    element: 'Air',
    enemyLevel: 96,
    recommendedCp: 2850000,
    wavePreset: 'city_end',
    enemyName: 'Sky-Slate Mason',
    enemyElement: 'Air',
    enemyArchetype: 'cenotaph',
    eliteName: 'Storm-Chisel Colossus',
    eliteElement: 'Air',
    eliteArchetype: 'siege',
    minibossName: 'Gale-Monolith Breaker',
    minibossElement: 'Void',
    minibossArchetype: 'siege',
    bossName: 'Astrolabe Quarry Sovereign',
    bossElement: 'Air',
    bossTier: 'boss',
    bossArchetype: 'general',
    enemyHp: getEnemyStatsForLevel(96, 'regular').hp,
    enemyAtk: getEnemyStatsForLevel(96, 'regular').atk,
    goldReward: 2950,
    expReward: 14800,
    shardReward: 32,
    woodReward: 0,
    stoneReward: 56,
  },
];

export const DUNGEON_STAGES: StageDef[] = [
  ...WOOD_DUNGEON_STAGES,
  ...STONE_DUNGEON_STAGES,
  FROSTCROWN_TRIAL_STAGE,
  FROSTCROWN_HARD_STAGE,
];

export const CHAPTER_TRIAL_STAGES: StageDef[] = [
  ...STAGES.filter((st) => st.wavePreset !== 'standard'),
  FROSTCROWN_TRIAL_STAGE,
  FROSTCROWN_HARD_STAGE,
];

const PELAGOS_MONSTER_TRIAL_NAMES = [
  'The Siegebreaker',
  'Razorfin Raider',
  'Vaelor, Reef Occupier',
  'Bridgebreaker Orc',
  'Pyra, Cinder Warlord',
];

const PELAGOS_TRIAL_STAGE_IDS = [17, 23, 34, 43, 56];

export const PELAGOS_BOSS_TRIAL_NAMES = PELAGOS_MONSTER_TRIAL_NAMES;

export const PELAGOS_BOSS_TRIAL_STAGES: StageDef[] = PELAGOS_TRIAL_STAGE_IDS
  .map((id) => STAGES.find((st) => st.id === id))
  .filter((st): st is StageDef => Boolean(st));


export const ENEMY_SKILLS_BY_ELEMENT: Record<string, EnemySkillDef[]> = {
  Blight: [
    {
      id: 'en_blight_lash',
      name: 'Kelp Whip',
      element: 'Blight',
      atkMult: 1.05,
      description: 'Lashes the hero with mire-soaked tendrils.',
    },
    {
      id: 'en_blight_barrage',
      name: 'Barnacle Volley',
      element: 'Blight',
      atkMult: 1.15,
      hits: 2,
      description: 'Fires twin jagged shell shards at the target.',
    },
    {
      id: 'en_blight_spit',
      name: 'Mire Spittle',
      element: 'Blight',
      atkMult: 1.05,
      description: 'Coats the hero in corrosive bog venom.',
      applyDebuff: {
        id: 'poison',
        name: 'Poison',
        turns: 3,
        value: 5,
        color: '#84CC16',
        desc: '5% max HP damage per turn',
      },
    },
    {
      id: 'en_blight_crush',
      name: 'Abyssal Crush',
      element: 'Blight',
      atkMult: 1.25,
      isHeavy: true,
      description: 'Smashes downward to fracture armor plating.',
      applyDebuff: {
        id: 'armor_break',
        name: 'Armor Break',
        turns: 2,
        value: 25,
        color: '#F59E0B',
        desc: '-25% DEF',
      },
    },
    {
      id: 'en_blight_shell',
      name: 'Tide-Carapace',
      element: 'Blight',
      atkMult: 0.9,
      description: 'Hardens barnacle scales to blunt incoming blows.',
      selfBuff: {
        id: 'aegis',
        name: 'Aegis',
        turns: 2,
        value: 25,
        color: '#38BDF8',
        desc: '-25% damage taken',
      },
    },
    {
      id: 'en_blight_briar',
      name: 'Reef Briar Guard',
      element: 'Blight',
      atkMult: 1.0,
      description: 'Sprouts razor spines while surging with swamp fury.',
      selfBuff: {
        id: 'thorns',
        name: 'Thorns',
        turns: 2,
        value: 10,
        color: '#FB7185',
        desc: 'Reflects chip damage',
      },
      applyDebuff: {
        id: 'weaken',
        name: 'Weaken',
        turns: 2,
        value: 18,
        color: '#84CC16',
        desc: '-18% Hero ATK',
      },
    },
  ],
  Shadow: [
    {
      id: 'en_shadow_cut',
      name: 'Eclipse Slash',
      element: 'Shadow',
      atkMult: 1.12,
      hits: 2,
      description: 'Carves twin shadow arcs across the hero.',
    },
    {
      id: 'en_shadow_dart',
      name: 'Dusk Bolt',
      element: 'Shadow',
      atkMult: 1.04,
      description: 'Launches a swift lance of condensed gloom.',
    },
    {
      id: 'en_shadow_mark',
      name: 'Nightfall Mark',
      element: 'Shadow',
      atkMult: 1.0,
      description: 'Etches a shadow sigil that amplifies incoming wounds.',
      applyDebuff: {
        id: 'marked',
        name: 'Marked',
        turns: 2,
        value: 20,
        color: '#A855F7',
        desc: '+20% damage taken',
      },
    },
    {
      id: 'en_shadow_veil',
      name: 'Umbral Surge',
      element: 'Shadow',
      atkMult: 0.95,
      description: 'Channels darkness to heighten strike ferocity.',
      selfBuff: {
        id: 'frenzy',
        name: 'Frenzy',
        turns: 2,
        value: 22,
        color: '#F43F5E',
        desc: '+22% ATK',
      },
    },
    {
      id: 'en_shadow_drain',
      name: 'Gloom Siphon',
      element: 'Shadow',
      atkMult: 1.22,
      isHeavy: true,
      description: 'Drains resolve while shrouding the caster.',
      selfBuff: {
        id: 'aegis',
        name: 'Umbral Ward',
        turns: 2,
        value: 20,
        color: '#818CF8',
        desc: '-20% damage taken',
      },
      applyDebuff: {
        id: 'weaken',
        name: 'Weaken',
        turns: 2,
        value: 20,
        color: '#6366F1',
        desc: '-20% Hero ATK',
      },
    },
  ],
  Ash: [
    {
      id: 'en_ash_flurry',
      name: 'Ember Cleave',
      element: 'Ash',
      atkMult: 1.18,
      hits: 2,
      description: 'Delivers a scorching two-hit weapon sweep.',
    },
    {
      id: 'en_ash_spark',
      name: 'Cinder Toss',
      element: 'Ash',
      atkMult: 1.04,
      description: 'Hurls blazing furnace embers at the hero.',
    },
    {
      id: 'en_ash_brand',
      name: 'Cinderbrand',
      element: 'Ash',
      atkMult: 1.1,
      description: 'Sears flesh with lingering ash-fire.',
      applyDebuff: {
        id: 'burn',
        name: 'Burn',
        turns: 3,
        value: 6,
        color: '#F97316',
        desc: '6% max HP burn per turn',
      },
    },
    {
      id: 'en_ash_mortar',
      name: 'Slag Mortar',
      element: 'Ash',
      atkMult: 1.28,
      isHeavy: true,
      description: 'Crushes shields with molten iron force.',
      applyDebuff: {
        id: 'armor_break',
        name: 'Armor Break',
        turns: 2,
        value: 25,
        color: '#F59E0B',
        desc: '-25% DEF',
      },
    },
    {
      id: 'en_ash_spikes',
      name: 'Cinderplate',
      element: 'Ash',
      atkMult: 0.95,
      description: 'Envelops armor in red-hot retaliatory shards.',
      selfBuff: {
        id: 'thorns',
        name: 'Thorns',
        turns: 2,
        value: 12,
        color: '#FB7185',
        desc: 'Reflects chip damage',
      },
    },
    {
      id: 'en_ash_war_cry',
      name: 'Furnace Warcry',
      element: 'Ash',
      atkMult: 1.14,
      description: 'Stokes battle fury while scorching nearby foes.',
      selfBuff: {
        id: 'frenzy',
        name: 'Frenzy',
        turns: 2,
        value: 22,
        color: '#EF4444',
        desc: '+22% ATK',
      },
      applyDebuff: {
        id: 'burn',
        name: 'Burn',
        turns: 2,
        value: 5,
        color: '#F97316',
        desc: '5% max HP burn per turn',
      },
    },
  ],
  Void: [
    {
      id: 'en_void_lance',
      name: 'Rime-Void Lance',
      element: 'Void',
      atkMult: 1.16,
      hits: 2,
      description: 'Pierces defenses with twin frost-void spears.',
    },
    {
      id: 'en_void_shard',
      name: 'Null Frost',
      element: 'Void',
      atkMult: 1.05,
      description: 'Fires a biting shard of abyssal rime.',
    },
    {
      id: 'en_void_lock',
      name: 'Null Stasis',
      element: 'Void',
      atkMult: 1.0,
      description: 'Chills radiance, slowing Light Charge buildup.',
      applyDebuff: {
        id: 'light_lock',
        name: 'Slowed',
        turns: 2,
        value: 40,
        color: '#818CF8',
        desc: '-40% Light Charge gain',
      },
    },
    {
      id: 'en_void_regen',
      name: 'Glacial Bastion',
      element: 'Void',
      atkMult: 0.92,
      description: 'Knit frost crystals restore vitality each turn.',
      selfBuff: {
        id: 'regen',
        name: 'Regen',
        turns: 3,
        value: 5,
        color: '#34D399',
        desc: 'Restores 5% HP/turn',
      },
    },
    {
      id: 'en_void_collapse',
      name: 'Frostcrown Rupture',
      element: 'Void',
      atkMult: 1.32,
      isHeavy: true,
      description: 'Detonates abyssal ice while fortifying armor.',
      selfBuff: {
        id: 'aegis',
        name: 'Rime Aegis',
        turns: 2,
        value: 25,
        color: '#38BDF8',
        desc: '-25% damage taken',
      },
      applyDebuff: {
        id: 'marked',
        name: 'Marked',
        turns: 2,
        value: 25,
        color: '#C084FC',
        desc: '+25% damage taken',
      },
    },
  ],
  Water: [
    {
      id: 'en_water_lash',
      name: 'Riptide Lash',
      element: 'Water',
      atkMult: 1.1,
      hits: 2,
      description: 'Whips twin high-pressure sea currents.',
    },
    {
      id: 'en_water_bolt',
      name: 'Tidebolt Volley',
      element: 'Water',
      atkMult: 1.04,
      description: 'Launches crisp pressurized spheres of seawater.',
    },
    {
      id: 'en_water_dirge',
      name: 'Siren Dirge',
      element: 'Water',
      atkMult: 1.15,
      description: 'Saps strength with a haunting oceanic resonance.',
      applyDebuff: {
        id: 'weaken',
        name: 'Weaken',
        turns: 2,
        value: 20,
        color: '#38BDF8',
        desc: '-20% Hero ATK',
      },
    },
    {
      id: 'en_water_surge',
      name: 'Tidal Undertow',
      element: 'Water',
      atkMult: 1.28,
      isHeavy: true,
      description: 'Drags the hero beneath heavy swells.',
      applyDebuff: {
        id: 'light_lock',
        name: 'Undertow',
        turns: 2,
        value: 35,
        color: '#0EA5E9',
        desc: '-35% Light Charge gain',
      },
    },
    {
      id: 'en_water_ward',
      name: 'Tide-Veil Mend',
      element: 'Water',
      atkMult: 0.95,
      description: 'Surrounds the caster in restorative seawater.',
      selfBuff: {
        id: 'regen',
        name: 'Tide Mend',
        turns: 3,
        value: 5,
        color: '#38BDF8',
        desc: 'Restores 5% HP/turn',
      },
    },
    {
      id: 'en_water_maelstrom',
      name: 'Sovereign Maelstrom',
      element: 'Water',
      atkMult: 1.3,
      isHeavy: true,
      description: 'Conjures a crushing whirlpool and tidal barrier.',
      selfBuff: {
        id: 'aegis',
        name: 'Tidal Veil',
        turns: 2,
        value: 25,
        color: '#0284C7',
        desc: '-25% damage taken',
      },
      applyDebuff: {
        id: 'armor_break',
        name: 'Brine Crush',
        turns: 2,
        value: 25,
        color: '#38BDF8',
        desc: '-25% DEF',
      },
    },
  ],
  Air: [
    {
      id: 'en_air_gust',
      name: 'Tempest Gust',
      element: 'Air',
      atkMult: 1.08,
      hits: 2,
      description: 'Slices twice with razor-thin wind currents.',
    },
    {
      id: 'en_air_razor',
      name: 'Gale Crescent',
      element: 'Air',
      atkMult: 1.04,
      description: 'Fires a sweeping arc of compressed air.',
    },
    {
      id: 'en_air_updraft',
      name: 'Zephyr Veil',
      element: 'Air',
      atkMult: 0.94,
      description: 'Cushions the caster in spiraling updrafts.',
      selfBuff: {
        id: 'aegis',
        name: 'Wind Veil',
        turns: 2,
        value: 22,
        color: '#10B981',
        desc: '-22% damage taken',
      },
    },
    {
      id: 'en_air_shear',
      name: 'Wind Shear',
      element: 'Air',
      atkMult: 1.24,
      isHeavy: true,
      description: 'Rips through armor with a violent crosswind.',
      applyDebuff: {
        id: 'armor_break',
        name: 'Wind Shear',
        turns: 2,
        value: 22,
        color: '#34D399',
        desc: '-22% DEF',
      },
    },
    {
      id: 'en_air_cyclone',
      name: 'Cyclone Surge',
      element: 'Air',
      atkMult: 1.12,
      description: 'Whips up a fierce tailwind to accelerate strikes.',
      selfBuff: {
        id: 'frenzy',
        name: 'Tailwind',
        turns: 2,
        value: 20,
        color: '#10B981',
        desc: '+20% ATK',
      },
    },
    {
      id: 'en_air_squall',
      name: 'Storm Squall',
      element: 'Air',
      atkMult: 1.28,
      isHeavy: true,
      description: 'Calls a howling squall that batters and disorients foes.',
      selfBuff: {
        id: 'frenzy',
        name: 'Gale Fury',
        turns: 2,
        value: 20,
        color: '#34D399',
        desc: '+20% ATK',
      },
      applyDebuff: {
        id: 'weaken',
        name: 'Buffeted',
        turns: 2,
        value: 18,
        color: '#6EE7B7',
        desc: '-18% Hero ATK',
      },
    },
  ],
  Fire: [
    {
      id: 'en_fire_flare',
      name: 'Solar Flare',
      element: 'Fire',
      atkMult: 1.14,
      hits: 2,
      description: 'Sweeps the target with twin arcs of searing flame.',
    },
    {
      id: 'en_fire_bolt',
      name: 'Ember Bolt',
      element: 'Fire',
      atkMult: 1.05,
      description: 'Hurls a blazing spark of condensed fire.',
    },
    {
      id: 'en_fire_scorch',
      name: 'Scorching Wave',
      element: 'Fire',
      atkMult: 1.12,
      description: 'Ignites armor with lingering flames.',
      applyDebuff: {
        id: 'burn',
        name: 'Burn',
        turns: 3,
        value: 6,
        color: '#F97316',
        desc: '6% max HP burn per turn',
      },
    },
    {
      id: 'en_fire_blaze',
      name: 'Blazing Guard',
      element: 'Fire',
      atkMult: 0.96,
      description: 'Wreathes the body in fiery retaliatory sparks.',
      selfBuff: {
        id: 'thorns',
        name: 'Flame Coat',
        turns: 2,
        value: 12,
        color: '#FB923C',
        desc: 'Reflects chip damage',
      },
    },
    {
      id: 'en_fire_pyre',
      name: 'Cinder Pyre',
      element: 'Fire',
      atkMult: 1.28,
      isHeavy: true,
      description: 'Crashes down in a molten burst that weakens plating.',
      applyDebuff: {
        id: 'armor_break',
        name: 'Melted Guard',
        turns: 2,
        value: 25,
        color: '#F59E0B',
        desc: '-25% DEF',
      },
    },
    {
      id: 'en_fire_inferno',
      name: 'Inferno Roar',
      element: 'Fire',
      atkMult: 1.26,
      isHeavy: true,
      description: 'Erupts with roaring flame, igniting the hero and stoking fury.',
      selfBuff: {
        id: 'frenzy',
        name: 'Ignite',
        turns: 2,
        value: 22,
        color: '#F97316',
        desc: '+22% ATK',
      },
      applyDebuff: {
        id: 'burn',
        name: 'Burn',
        turns: 2,
        value: 5,
        color: '#FB923C',
        desc: '5% max HP burn per turn',
      },
    },
  ],
  Light: [
    {
      id: 'en_light_beam',
      name: 'Dawn Ray',
      element: 'Light',
      atkMult: 1.05,
      description: 'Pierces defenses with a focused beam of sunlight.',
    },
    {
      id: 'en_light_lance',
      name: 'Sunlance Volley',
      element: 'Light',
      atkMult: 1.12,
      hits: 2,
      description: 'Launches twin golden spears of radiant energy.',
    },
    {
      id: 'en_light_sanctum',
      name: 'Sanctum Ward',
      element: 'Light',
      atkMult: 0.94,
      description: 'Summons a gleaming halo barrier to blunt incoming hits.',
      selfBuff: {
        id: 'aegis',
        name: 'Sanctum Aegis',
        turns: 2,
        value: 25,
        color: '#FACC15',
        desc: '-25% damage taken',
      },
    },
    {
      id: 'en_light_grace',
      name: 'Radiant Mend',
      element: 'Light',
      atkMult: 0.92,
      description: 'Bathes the caster in restorative golden light.',
      selfBuff: {
        id: 'regen',
        name: 'Dawn Grace',
        turns: 3,
        value: 5,
        color: '#FDE047',
        desc: 'Restores 5% HP/turn',
      },
    },
    {
      id: 'en_light_glare',
      name: 'Blinding Glare',
      element: 'Light',
      atkMult: 1.12,
      description: 'Flashes searing radiance that dulls the hero’s strikes.',
      applyDebuff: {
        id: 'weaken',
        name: 'Dazzled',
        turns: 2,
        value: 20,
        color: '#FACC15',
        desc: '-20% Hero ATK',
      },
    },
    {
      id: 'en_light_judgment',
      name: 'Solar Judgment',
      element: 'Light',
      atkMult: 1.3,
      isHeavy: true,
      description: 'Drops a pillar of radiant judgment that cracks defenses.',
      selfBuff: {
        id: 'aegis',
        name: 'Halo Ward',
        turns: 2,
        value: 22,
        color: '#FEF08A',
        desc: '-22% damage taken',
      },
      applyDebuff: {
        id: 'armor_break',
        name: 'Sundered Light',
        turns: 2,
        value: 24,
        color: '#F59E0B',
        desc: '-24% DEF',
      },
    },
  ],
  Chaos: [
    {
      id: 'en_chaos_slash',
      name: 'Rift Cleave',
      element: 'Chaos',
      atkMult: 1.15,
      hits: 2,
      description: 'Strikes cleanly along a fracturing void seam.',
    },
    {
      id: 'en_chaos_rift',
      name: 'Eclipse Fracture',
      element: 'Chaos',
      atkMult: 1.25,
      hits: 2,
      description: 'Tears reality to expose weak points.',
      applyDebuff: {
        id: 'marked',
        name: 'Rift Scar',
        turns: 2,
        value: 25,
        color: '#E879F9',
        desc: '+25% damage taken',
      },
    },
    {
      id: 'en_chaos_tether',
      name: 'Chaos Marionette',
      element: 'Chaos',
      atkMult: 1.08,
      description: 'Empowers strike power with erratic rift energy.',
      selfBuff: {
        id: 'frenzy',
        name: 'Chaos Surge',
        turns: 3,
        value: 25,
        color: '#EC4899',
        desc: '+25% ATK',
      },
    },
    {
      id: 'en_chaos_decree',
      name: 'God-Seed Collapse',
      element: 'Chaos',
      atkMult: 1.38,
      isHeavy: true,
      description: 'Shatters guard while raising an eclipse ward.',
      selfBuff: {
        id: 'aegis',
        name: 'Eclipse Aegis',
        turns: 2,
        value: 25,
        color: '#A855F7',
        desc: '-25% damage taken',
      },
      applyDebuff: {
        id: 'armor_break',
        name: 'Shattered Guard',
        turns: 2,
        value: 30,
        color: '#F43F5E',
        desc: '-30% DEF',
      },
    },
  ],
  Earth: [
    {
      id: 'en_earth_slam',
      name: 'Tectonic Slam',
      element: 'Earth',
      atkMult: 1.1,
      description: 'Crushes the hero beneath a falling stone slab.',
    },
    {
      id: 'en_earth_shards',
      name: 'Basalt Barrage',
      element: 'Earth',
      atkMult: 1.16,
      hits: 2,
      description: 'Hurls twin jagged shards of fractured basalt.',
    },
    {
      id: 'en_earth_sunder',
      name: 'Seismic Sundering',
      element: 'Earth',
      atkMult: 1.28,
      isHeavy: true,
      description: 'Splits the earth beneath the hero to fracture armor.',
      applyDebuff: {
        id: 'armor_break',
        name: 'Armor Break',
        turns: 2,
        value: 25,
        color: '#F59E0B',
        desc: '-25% DEF',
      },
    },
    {
      id: 'en_earth_aegis',
      name: 'Monolith Bastion',
      element: 'Earth',
      atkMult: 0.94,
      description: 'Raises interlocking stone plates to blunt incoming blows.',
      selfBuff: {
        id: 'aegis',
        name: 'Stone Aegis',
        turns: 2,
        value: 25,
        color: '#D97706',
        desc: '-25% damage taken',
      },
    },
    {
      id: 'en_earth_thorns',
      name: 'Bedrock Spikes',
      element: 'Earth',
      atkMult: 1.02,
      description: 'Erupts razor quartz spines while staggering the target.',
      selfBuff: {
        id: 'thorns',
        name: 'Thorns',
        turns: 2,
        value: 12,
        color: '#FB7185',
        desc: 'Reflects chip damage',
      },
      applyDebuff: {
        id: 'weaken',
        name: 'Weaken',
        turns: 2,
        value: 18,
        color: '#D97706',
        desc: '-18% Hero ATK',
      },
    },
    {
      id: 'en_earth_quake',
      name: 'Faultline Shockwave',
      element: 'Earth',
      atkMult: 1.22,
      isHeavy: true,
      description: 'Channels subterranean tremors to surge fury and crack shields.',
      selfBuff: {
        id: 'frenzy',
        name: 'Tectonic Surge',
        turns: 2,
        value: 20,
        color: '#F59E0B',
        desc: '+20% ATK',
      },
      applyDebuff: {
        id: 'armor_break',
        name: 'Armor Break',
        turns: 2,
        value: 25,
        color: '#F59E0B',
        desc: '-25% DEF',
      },
    },
  ],
  Decay: [
    {
      id: 'en_decay_rot',
      name: 'Rust Rot',
      element: 'Shadow',
      atkMult: 1.08,
      hits: 2,
      description: 'Corrodes stone and steel with creeping rust.',
    },
    {
      id: 'en_decay_fault',
      name: 'Crumbling Fault',
      element: 'Shadow',
      atkMult: 1.24,
      isHeavy: true,
      description: 'Crumbles armor plating into brittle dust.',
      applyDebuff: {
        id: 'armor_break',
        name: 'Rust Break',
        turns: 2,
        value: 26,
        color: '#B45309',
        desc: '-26% DEF',
      },
    },
    {
      id: 'en_decay_rust',
      name: 'Blighted Rust',
      element: 'Shadow',
      atkMult: 1.05,
      description: 'Coats the hero in corroding mineral spores.',
      applyDebuff: {
        id: 'poison',
        name: 'Corrosion',
        turns: 3,
        value: 5,
        color: '#A16207',
        desc: '5% max HP damage per turn',
      },
    },
    {
      id: 'en_decay_shroud',
      name: 'Decay Shroud',
      element: 'Shadow',
      atkMult: 0.94,
      description: 'Cloaks the caster in hollow crumbling grit.',
      selfBuff: {
        id: 'aegis',
        name: 'Hollow Husk',
        turns: 2,
        value: 24,
        color: '#78716C',
        desc: '-24% damage taken',
      },
    },
    {
      id: 'en_decay_sunder',
      name: 'Marrow Sunder',
      element: 'Shadow',
      atkMult: 1.28,
      isHeavy: true,
      description: 'Shatters resolve and bedrock alike in a wave of decay.',
      selfBuff: {
        id: 'frenzy',
        name: 'Ruin Surge',
        turns: 2,
        value: 20,
        color: '#A16207',
        desc: '+20% ATK',
      },
      applyDebuff: {
        id: 'weaken',
        name: 'Wither',
        turns: 2,
        value: 22,
        color: '#78716C',
        desc: '-22% Hero ATK',
      },
    },
  ],
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getEnemyArchetypeLabel(archetype: EnemyArchetype): string {
  switch (archetype) {
    case 'thrall':
      return 'Blight Thrall';
    case 'corsair':
      return 'Raider / Corsair';
    case 'siege':
      return 'Armored Siege Brute';
    case 'beast':
      return 'Abyssal Beast';
    case 'rime':
      return 'Rime Sentinel';
    case 'general':
      return 'Darkness Commander';
    case 'harbinger':
      return 'Realm Harbinger';
    case 'overlord':
      return 'Chaos Overlord';
    case 'acolyte':
      return 'Choir Acolyte';
    case 'cenotaph':
      return 'Armored Cenotaph';
    case 'cantor':
      return 'Eclipse Cantor';
    case 'pontiff':
      return 'Cathedral Pontiff';
    case 'golem':
      return 'Stone Monolith';
    case 'geomancer':
      return 'Tectonic Caster';
    case 'sentinel':
      return 'Bastion Enforcer';
    case 'chaos_hound':
      return 'Umbral Rift-Hound';
    case 'chaos_mage':
      return 'Veil Rift-Weaver';
    case 'chaos_juggernaut':
      return 'Abyssal Chaos Titan';
    case 'proxy_base':
      return "Nyxor's Proxy · Veil Marionette";
    case 'proxy_evo1':
      return "Nyxor's Proxy · Crimson Vessel";
    case 'proxy_evo2':
      return "Nyxor's Proxy · Astral Sovereign";
    default:
      return 'Hostile';
  }
}

function getUniqueMechanicForBoss(params: {
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  locationId?: string;
  isGeneralBoss?: boolean;
}): EnemyUniqueMechanic | undefined {
  const { name, tier, archetype, element, locationId, isGeneralBoss } = params;
  if (tier !== 'boss' && tier !== 'continent_boss' && tier !== 'overlord') {
    return undefined;
  }
  if (name.toLowerCase().includes('right hand of nyxor')) {
    return {
      id: 'chaos_severance',
      name: 'Severance Rift-Cleave',
      color: '#38BDF8',
      description:
        'Drains Light Charge while channeling Severance. Fill the Blade Break bar before the timer ends or suffer a 75% Max HP armor-piercing cleave + Bleed. Enrages if the Left Hand falls.',
    };
  }
  if (name.toLowerCase().includes('left hand of nyxor')) {
    return {
      id: 'chaos_singularity',
      name: 'Abyssal Erasure & Iron Veil',
      color: '#E879F9',
      description:
        'Channels an unshieldable Stun-Check Insta-Kill bar (interrupt by filling Stun Bar). Restores 65% Veil Shield at 45% HP and enrages if the Right Hand falls.',
    };
  }
  if (archetype === 'proxy_evo2') {
    return {
      id: 'chaos_singularity',
      name: 'The Hands of Nyxor · Astral Eclipse',
      color: '#FBBF24',
      description:
        'Chaos Descent Wave 10 Bosses: Left Hand channels Cosmic Obliteration (8s Stun Check), Right Hand channels Severance Rift-Cleave (6.5s Break Bar).',
    };
  }
  if (archetype === 'proxy_evo1') {
    return {
      id: 'chaos_singularity',
      name: 'The Hands of Nyxor · Crimson Fracture',
      color: '#F43F5E',
      description:
        'Chaos Descent Wave 10 Bosses: Left Hand channels Veil Annihilation (8.8s Stun Check), Right Hand channels Severance Rift-Cleave (7.0s Break Bar).',
    };
  }
  if (tier === 'overlord' || archetype === 'proxy_base') {
    return {
      id: 'chaos_singularity',
      name: 'The Hands of Nyxor',
      color: '#E879F9',
      description:
        'Left Hand channels Abyssal Erasure (9.5s Stun Check + Iron Veil Shield); Right Hand channels Severance Rift-Cleave (7.5s Blade Break + Light Drain).',
    };
  }
  if (locationId === 'split_mesa_crag' || name.toLowerCase().includes('bramok')) {
    return {
      id: 'split_mesa_cataclysm',
      name: 'Split-Mesa Cataclysm',
      color: '#F59E0B',
      description:
        'Every 2nd enemy turn, raises Split-Mesa Bastion (-22% DMG taken) and cracks Hero DEF (-25%), surging ATK below 55% HP.',
    };
  }
  if (tier === 'continent_boss' || locationId === 'pelagos_sanctuary') {
    return {
      id: 'tidal_undertow',
      name: 'Tidal Undertow',
      color: '#38BDF8',
      description:
        'Every 2nd enemy turn, crashes a deep-sea wave that drains 12% Light Charge and restores 4% HP when below 60% HP.',
    };
  }
  if (locationId === 'ironroot_bastion' || (element === 'Earth' && tier === 'boss')) {
    return {
      id: 'tectonic_bulwark',
      name: 'Tectonic Bulwark',
      color: '#D97706',
      description:
        'Every 2nd turn while Armor holds, interlocks Bastion Stone Aegis (-22% DMG taken) and Thorns.',
    };
  }
  if (locationId === 'cragspire_city') {
    return {
      id: 'void_fault',
      name: 'Ironvein Fault',
      color: '#A855F7',
      description:
        'Every 2nd turn below 65% HP, fractures 10% Light Charge and Marks the hero (+20% DMG taken).',
    };
  }
  if (locationId === 'sunforge_citadel') {
    return {
      id: 'solar_crucible',
      name: 'Solar Crucible',
      color: '#F97316',
      description:
        'Every 2nd turn, stokes Furnace Frenzy (+20% ATK) and sears the hero with molten Burn.',
    };
  }
  if (locationId === 'canyon_ward') {
    return {
      id: 'canyon_ambush',
      name: 'Strait-Breaker Ambush',
      color: '#818CF8',
      description:
        'Every 3rd turn unless Guarding, Marks the hero (+20% DMG taken) and empowers Shadow cleaves.',
    };
  }
  if (locationId === 'frostcrown_spire' || element === 'Void') {
    return {
      id: 'permafrost_ward',
      name: 'Permafrost Ward',
      color: '#818CF8',
      description:
        'Reforges a Frost-Void Aegis below 55% HP and chills Light Charge gain on heavy strikes.',
    };
  }
  if (locationId === 'glass_tide_cathedral' || archetype === 'pontiff') {
    return {
      id: 'liturgical_choir',
      name: 'Liturgical Choir',
      color: '#C084FC',
      description:
        'Chants an Abyssal Hymn every 2nd turn, restoring 3% Max HP and bolstering defense unless armor is shattered.',
    };
  }
  if (locationId === 'megacamp_redhand' || archetype === 'siege') {
    return {
      id: 'warlord_bastion',
      name: 'Warlord Counter-Stance',
      color: '#F97316',
      description:
        'Every 2nd turn, raises iron spikes (Thorns) and builds +15% Frenzy ATK while Armor holds.',
    };
  }
  if (isGeneralBoss || archetype === 'general' || name.toLowerCase().includes('kael')) {
    return {
      id: 'abyssal_eclipse',
      name: 'Abyssal Eclipse',
      color: '#F43F5E',
      description:
        'Marks the hero every 3rd turn (+20% DMG taken) and empowers its blade whenever a self-buff is active.',
    };
  }
  return {
    id: 'commanders_banner',
    name: "Commander's Banner",
    color: '#FBBF24',
    description:
      'Rallies every 2nd turn with an Aegis guard and empowers heavy strikes below 50% HP.',
  };
}

export function getEnemyElementColor(element: SkillElement | 'Chaos'): string {
  switch (element) {
    case 'Water':
      return '#38BDF8';
    case 'Earth':
      return '#D97706';
    case 'Air':
      return '#10B981';
    case 'Fire':
      return '#F97316';
    case 'Light':
      return '#FACC15';
    case 'Blight':
      return '#84CC16';
    case 'Shadow':
      return '#818CF8';
    case 'Ash':
      return '#EA580C';
    case 'Void':
      return '#A855F7';
    case 'Chaos':
      return '#E879F9';
    default:
      return '#F43F5E';
  }
}

const DARK_ELEMENTS = new Set<SkillElement | 'Chaos'>([
  'Shadow',
  'Void',
  'Chaos',
  'Blight',
  'Ash',
]);

const DARK_ARCHETYPES = new Set<EnemyArchetype>([
  'thrall',
  'harbinger',
  'overlord',
  'cantor',
  'pontiff',
  'chaos_hound',
  'chaos_mage',
  'chaos_juggernaut',
  'proxy_base',
  'proxy_evo1',
  'proxy_evo2',
]);

const DARK_NAME_PATTERN =
  /\b(corrupt\w*|taint\w*|blight\w*|shadow\w*|dark\w*|eclipse\w*|void\w*|chaos\w*|abyss\w*|dread\w*|umbral\w*|rift\w*|plague\w*|cursed\w*|wraith\w*|nightfall\w*|nyxor\w*|ashbound\w*|dusk\w*|gloom\w*|doom\w*|necrom\w*|spectral|phantom)\b/i;

export function isEnemyDarkTainted(params: {
  name: string;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  isChaosIntrusion?: boolean;
  locationId?: string;
}): boolean {
  if (params.isChaosIntrusion) return true;
  if (DARK_ELEMENTS.has(params.element)) return true;
  if (DARK_ARCHETYPES.has(params.archetype)) return true;
  if (params.locationId === 'glass_tide_cathedral') return true;
  return DARK_NAME_PATTERN.test(params.name);
}

export function buildEnemyKitProfile(params: {
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  stageId: number;
  isGeneralBoss?: boolean;
  isChaosIntrusion?: boolean;
  locationId?: string;
  biome?: StageDef['biome'];
}): EnemyKitProfile {
  const { name, tier, archetype, element, stageId, isGeneralBoss, isChaosIntrusion, locationId } =
    params;
  const seed = hashSeed(`${name}|${tier}|${archetype}|${element}|${stageId}`);
  const isDarkTainted = isEnemyDarkTainted({
    name,
    archetype,
    element,
    isChaosIntrusion,
    locationId,
  });
  const isNaturalElement = !DARK_ELEMENTS.has(element);

  // Main pool ALWAYS matches the enemy's own element (no Shadow fallback for Air/Fire/Light!)
  const pool = ENEMY_SKILLS_BY_ELEMENT[element] ?? ENEMY_SKILLS_BY_ELEMENT.Earth;

  // Canon Dark mirror pairs from sagaCanon.ts:
  // Light: Water, Earth, Air, Fire  <-->  Dark: Blight, Decay, Void, Ash
  const darkMirrorMap: Record<string, string> = {
    Water: 'Blight',
    Earth: 'Decay',
    Air: 'Void',
    Fire: 'Ash',
    Light: 'Shadow',
  };
  const darkSecondaryMap: Record<string, string> = {
    Blight: 'Shadow',
    Shadow: 'Decay',
    Ash: 'Decay',
    Void: 'Shadow',
    Chaos: 'Void',
  };
  const mirrorKey = isNaturalElement ? darkMirrorMap[element] ?? 'Shadow' : darkSecondaryMap[element] ?? 'Shadow';
  const isChaosSource = Boolean(isChaosIntrusion) || element === 'Chaos';

  const darkBonusPool: EnemySkillDef[] = !isDarkTainted
    ? []
    : isChaosSource
    ? [...ENEMY_SKILLS_BY_ELEMENT.Chaos, ...(ENEMY_SKILLS_BY_ELEMENT[mirrorKey] ?? ENEMY_SKILLS_BY_ELEMENT.Shadow)]
    : [...(ENEMY_SKILLS_BY_ELEMENT[mirrorKey] ?? ENEMY_SKILLS_BY_ELEMENT.Shadow)];

  const chaosPool: EnemySkillDef[] = isChaosSource ? ENEMY_SKILLS_BY_ELEMENT.Chaos : [];

  const mainPureStrikes = pool.filter((s) => !s.selfBuff && !s.applyDebuff);
  const mainBuffSkills = pool.filter((s) => Boolean(s.selfBuff));
  const mainDebuffSkills = pool.filter((s) => Boolean(s.applyDebuff));
  const mainHybridSkills = pool.filter((s) => Boolean(s.selfBuff) && Boolean(s.applyDebuff));

  const darkBuffSkills = darkBonusPool.filter((s) => Boolean(s.selfBuff));
  const darkDebuffSkills = [...darkBonusPool, ...chaosPool].filter((s) => Boolean(s.applyDebuff));
  const darkHybridSkills = [...darkBonusPool, ...chaosPool].filter(
    (s) => Boolean(s.selfBuff) && Boolean(s.applyDebuff)
  );

  const picked: EnemySkillDef[] = [];
  const pushUnique = (sk?: EnemySkillDef) => {
    if (sk && !picked.some((p) => p.id === sk.id)) {
      picked.push(sk);
    }
  };
  const pickNextFrom = (arr: EnemySkillDef[], offset: number) => {
    if (arr.length === 0) return undefined;
    for (let i = 0; i < arr.length; i++) {
      const candidate = arr[(offset + i) % arr.length];
      if (!picked.some((p) => p.id === candidate.id)) return candidate;
    }
    return undefined;
  };

  let buffProcChance = 0.15;
  let debuffProcChance = 0.12;

  if (tier === 'regular') {
    // Regular: 1-3 skills, ALWAYS lead with own element; tainted may add 1 Dark skill if 3 slots
    const targetCount = 1 + (seed % 3); // 1, 2, or 3
    pushUnique(pickNextFrom(mainPureStrikes, seed) ?? pool[0]);
    if (targetCount >= 2) {
      if (seed % 2 === 0 && mainPureStrikes.length > 1) {
        pushUnique(pickNextFrom(mainPureStrikes, seed + 1));
      } else {
        pushUnique(pickNextFrom(mainBuffSkills, seed) ?? pickNextFrom(mainDebuffSkills, seed));
      }
    }
    if (targetCount >= 3) {
      if (isDarkTainted && darkBonusPool.length > 0 && seed % 2 === 0) {
        pushUnique(
          pickNextFrom(
            darkDebuffSkills.filter((s) => !s.selfBuff),
            seed
          ) ?? pickNextFrom(darkBonusPool, seed)
        );
      } else if (seed % 3 === 0) {
        pushUnique(
          pickNextFrom(
            mainDebuffSkills.filter((s) => !s.selfBuff),
            seed
          ) ?? pickNextFrom(mainDebuffSkills, seed)
        );
      } else {
        pushUnique(pickNextFrom(mainBuffSkills, seed + 1) ?? pickNextFrom(mainPureStrikes, seed + 2));
      }
    }
    buffProcChance = 0.16;
    debuffProcChance = 0.12;
  } else if (tier === 'elite') {
    // Elite: 2-3 skills, main skills from own element; tainted gets up to 1 additional Dark skill
    const targetCount = 2 + (seed % 2); // 2 or 3
    pushUnique(pickNextFrom(mainPureStrikes, seed) ?? pool[0]);
    pushUnique(pickNextFrom(mainBuffSkills, seed) ?? pickNextFrom(mainDebuffSkills, seed));
    if (targetCount >= 3) {
      if (isDarkTainted && darkBonusPool.length > 0) {
        pushUnique(
          pickNextFrom(
            darkDebuffSkills.filter((s) => !s.selfBuff),
            seed
          ) ?? pickNextFrom(darkBonusPool, seed)
        );
      } else if (seed % 2 === 0) {
        pushUnique(
          pickNextFrom(
            mainDebuffSkills.filter((s) => !s.selfBuff),
            seed
          ) ?? pickNextFrom(mainDebuffSkills, seed)
        );
      } else {
        pushUnique(pickNextFrom(mainBuffSkills, seed + 1) ?? pickNextFrom(mainHybridSkills, seed));
      }
    }
    buffProcChance = 0.44;
    debuffProcChance = 0.38;
  } else if (tier === 'miniboss') {
    // Mini-Boss: 3-4 skills — mostly own element, +1 Dark bonus skill only if Dark-tainted
    const targetCount = 3 + (seed % 2); // 3 or 4
    pushUnique(pickNextFrom(mainBuffSkills, seed) ?? pool[0]);
    pushUnique(
      pickNextFrom(
        mainDebuffSkills.filter((s) => !s.selfBuff),
        seed
      ) ?? pickNextFrom(mainDebuffSkills, seed)
    );
    pushUnique(pickNextFrom(mainPureStrikes, seed));
    if (targetCount >= 4) {
      if (isDarkTainted && darkBonusPool.length > 0) {
        pushUnique(pickNextFrom(darkHybridSkills, seed) ?? pickNextFrom(darkBonusPool, seed));
      } else {
        pushUnique(pickNextFrom(mainHybridSkills, seed) ?? pickNextFrom(mainBuffSkills, seed + 1));
      }
    }
    buffProcChance = 0.62;
    debuffProcChance = 0.56;
  } else if (tier === 'boss' || tier === 'continent_boss') {
    // Boss: 4-5 skills — own element leads (2-3 main skills), +1-2 Dark skills ONLY if Dark-tainted
    const targetCount = Math.min(5, 4 + (seed % 2)); // 4 or 5
    pushUnique(pickNextFrom(mainHybridSkills, seed) ?? pickNextFrom(mainBuffSkills, seed));
    pushUnique(pickNextFrom(mainBuffSkills, seed + 1) ?? pickNextFrom(mainPureStrikes, seed));
    pushUnique(
      pickNextFrom(
        mainDebuffSkills.filter((s) => !s.selfBuff),
        seed
      ) ?? pickNextFrom(mainDebuffSkills, seed)
    );
    if (isDarkTainted && darkBonusPool.length > 0) {
      pushUnique(pickNextFrom(darkHybridSkills, seed) ?? pickNextFrom(darkBuffSkills, seed));
      if (targetCount >= 5) {
        pushUnique(pickNextFrom(darkDebuffSkills, seed + 1) ?? pickNextFrom(darkBonusPool, seed));
      }
    } else {
      pushUnique(pickNextFrom(mainPureStrikes, seed) ?? pickNextFrom(pool, seed + 2));
      if (targetCount >= 5) {
        pushUnique(pickNextFrom(pool, seed + 3));
      }
    }
    buffProcChance = 0.78;
    debuffProcChance = 0.72;
  } else {
    // Overlord (Ch.2+): 5 skills — main element + Dark/Chaos skills if tainted
    pushUnique(pickNextFrom(mainHybridSkills, seed) ?? pool[0]);
    pushUnique(pickNextFrom(mainBuffSkills, seed));
    pushUnique(pickNextFrom(mainDebuffSkills, seed));
    if (isDarkTainted && darkBonusPool.length > 0) {
      pushUnique(pickNextFrom(darkHybridSkills, seed));
      pushUnique(pickNextFrom(chaosPool, seed) ?? pickNextFrom(darkBonusPool, seed + 1));
    } else {
      pushUnique(pickNextFrom(mainPureStrikes, seed));
      pushUnique(pickNextFrom(pool, seed + 1));
    }
    buffProcChance = 0.88;
    debuffProcChance = 0.82;
  }

  // Fallback fill purely from own pool if fewer than needed
  while (picked.length < Math.min(tier === 'regular' ? 1 : 2, pool.length)) {
    const next = pickNextFrom(pool, seed + picked.length);
    if (!next) break;
    picked.push(next);
  }

  // Armor calculation: armored archetypes always carry steel armor; mid/late elite+ can also roll armor
  const alwaysArmored =
    archetype === 'siege' ||
    archetype === 'general' ||
    archetype === 'cenotaph' ||
    archetype === 'pontiff' ||
    archetype === 'golem' ||
    archetype === 'sentinel' ||
    archetype === 'chaos_juggernaut' ||
    archetype === 'proxy_base' ||
    archetype === 'proxy_evo1' ||
    archetype === 'proxy_evo2';
  const rollArmored =
    alwaysArmored ||
    (stageId >= 8 &&
      tier !== 'regular' &&
      (archetype === 'rime' || archetype === 'corsair') &&
      seed % 3 === 0);

  const armorRatio = !rollArmored
    ? 0
    : archetype === 'proxy_evo2'
    ? 0.6
    : archetype === 'proxy_evo1'
    ? 0.52
    : tier === 'overlord'
    ? 0.45
    : tier === 'boss' || tier === 'continent_boss'
    ? 0.45
    : tier === 'miniboss'
    ? 0.36
    : tier === 'elite'
    ? 0.28
    : 0.22;

  // Elemental Shield calculation: casters, harbingers, or elemental champions carry elemental barrier
  const casterArch =
    archetype === 'acolyte' ||
    archetype === 'cantor' ||
    archetype === 'pontiff' ||
    archetype === 'harbinger' ||
    archetype === 'overlord' ||
    archetype === 'geomancer' ||
    archetype === 'chaos_mage' ||
    archetype === 'proxy_base' ||
    archetype === 'proxy_evo1' ||
    archetype === 'proxy_evo2';
  const hasElemShield =
    tier === 'continent_boss' ||
    tier === 'overlord' ||
    (tier === 'boss' && (casterArch || seed % 2 === 0)) ||
    (tier === 'miniboss' && (casterArch || (stageId >= 15 && seed % 3 === 0))) ||
    (tier === 'elite' && casterArch);

  const shieldRatio = !hasElemShield
    ? 0
    : tier === 'overlord' || tier === 'continent_boss'
    ? 0.38
    : tier === 'boss'
    ? 0.3
    : tier === 'miniboss'
    ? 0.24
    : 0.18;

  const shieldReductionPct =
    tier === 'overlord' || tier === 'continent_boss' ? 75 : tier === 'boss' ? 70 : 60;

  const archetypeLabel = getEnemyArchetypeLabel(archetype);
  const uniqueMechanic = getUniqueMechanicForBoss({
    name,
    tier,
    archetype,
    element,
    locationId,
    isGeneralBoss,
  });

  const armorNote =
    armorRatio > 0 ? ' Protected by heavy Steel Armor that blunts blows until shattered.' : '';
  const shieldNote = hasElemShield
    ? ` Surrounded by a ${element} Barrier reducing ${element} damage by ${shieldReductionPct}%.`
    : '';
  const tierFlavor =
    tier === 'overlord'
      ? 'Sovereign entity commanding warped Eclipse power.'
      : tier === 'continent_boss'
      ? 'Apex regional guardian bound by dark currents.'
      : tier === 'boss'
      ? 'Formidable warlord leading fortified Darkness forces.'
      : tier === 'miniboss'
      ? 'Veteran champion anchoring the enemy vanguard.'
      : tier === 'elite'
      ? 'Hardened specialist trained in elemental combat arts.'
      : 'Frontline rank-and-file combatant.';

  const taintNote =
    isDarkTainted && isNaturalElement
      ? isChaosSource
        ? ` Tainted by Chaos—wields bonus Chaos/${mirrorKey} arts.`
        : ` Tainted by ${mirrorKey}—wields bonus ${mirrorKey} arts.`
      : '';

  return {
    skills: picked.slice(0, 5),
    uniqueMechanic,
    buffProcChance,
    debuffProcChance,
    armorRatio,
    shieldElement: hasElemShield ? element : undefined,
    shieldRatio: hasElemShield ? shieldRatio : undefined,
    shieldReductionPct: hasElemShield ? shieldReductionPct : undefined,
    archetypeLabel,
    description: `${archetypeLabel} (${element}). ${tierFlavor}${taintNote}${armorNote}${shieldNote}`,
    isDarkTainted,
  };
}

// Terravora storyline monsters and rosters imported and re-exported from ./terravoraRosters

const TERRAVORA_BOSS_TRIAL_DEFS: Array<{
  id: number;
  code: string;
  name: string;
  chapterTitle: string;
  nodeKey: string;
  locationId: string;
  enemyLevel: number;
  recommendedCp: number;
  requiredHeroLevel: number;
  isGeneralBoss?: boolean;
}> = [
  {
    id: 201,
    code: 'II-3',
    name: 'Canyon Ward',
    chapterTitle: 'Trial II-3',
    nodeKey: 'canyon_ward',
    locationId: 'canyon_ward',
    enemyLevel: 34,
    recommendedCp: 52000,
    requiredHeroLevel: 1,
  },
  {
    id: 202,
    code: 'II-6',
    name: 'Slaghammer Watch',
    chapterTitle: 'Trial II-6',
    nodeKey: 'outpost_slaghammer',
    locationId: 'outpost_slaghammer',
    enemyLevel: 39,
    recommendedCp: 86000,
    requiredHeroLevel: 1,
  },
  {
    id: 203,
    code: 'II-15',
    name: 'Iron Bastion Palace',
    chapterTitle: 'Trial II-15',
    nodeKey: 'ironroot_bastion_8',
    locationId: 'ironroot_bastion',
    enemyLevel: 54,
    recommendedCp: 216000,
    requiredHeroLevel: 1,
    isGeneralBoss: true,
  },
  {
    id: 204,
    code: 'II-21',
    name: 'Cragspire City',
    chapterTitle: 'Trial II-21',
    nodeKey: 'cragspire_city',
    locationId: 'cragspire_city',
    enemyLevel: 66,
    recommendedCp: 302000,
    requiredHeroLevel: 1,
    isGeneralBoss: true,
  },
  {
    id: 205,
    code: 'II-24',
    name: 'Sunforge Citadel',
    chapterTitle: 'Trial II-24',
    nodeKey: 'sunforge_citadel',
    locationId: 'sunforge_citadel',
    enemyLevel: 72,
    recommendedCp: 338000,
    requiredHeroLevel: 1,
    isGeneralBoss: true,
  },
];

export const TERRAVORA_BOSS_TRIAL_STAGES: StageDef[] = TERRAVORA_BOSS_TRIAL_DEFS.map((def, idx) => {
  const roster = TERRAVO_STORY_ROSTERS[def.nodeKey];
  const stats = getEnemyStatsForLevel(def.enemyLevel, 'regular');
  return {
    id: def.id,
    code: def.code,
    name: def.name,
    actLabel: 'Terravora',
    chapterTitle: def.chapterTitle,
    wavePreset: roster?.wavePreset ?? 'city_end',
    continentId: 'earth',
    locationId: def.locationId,
    biome: 'shrine',
    element: 'Earth',
    enemyLevel: def.enemyLevel,
    recommendedCp: def.recommendedCp,
    enemyName: roster?.enemyName ?? 'Basalt Pillar-Guard',
    enemyElement: roster?.enemyElement ?? 'Earth',
    enemyArchetype: roster?.enemyArchetype ?? 'siege',
    enemyAltName: roster?.enemyAltName,
    enemyAltElement: roster?.enemyAltElement,
    enemyAltArchetype: roster?.enemyAltArchetype,
    eliteName: roster?.eliteName,
    eliteElement: roster?.eliteElement,
    eliteArchetype: roster?.eliteArchetype,
    eliteAltName: roster?.eliteAltName,
    eliteAltElement: roster?.eliteAltElement,
    eliteAltArchetype: roster?.eliteAltArchetype,
    minibossName: roster?.minibossName,
    minibossElement: roster?.minibossElement,
    minibossArchetype: roster?.minibossArchetype,
    bossName: roster?.bossName ?? def.name,
    bossElement: roster?.bossElement ?? 'Earth',
    bossTier: roster?.bossTier ?? 'boss',
    bossArchetype: roster?.bossArchetype ?? 'siege',
    isGeneralBoss: Boolean(def.isGeneralBoss),
    enemyHp: stats.hp,
    enemyAtk: stats.atk,
    goldReward: Math.max(1200, Math.round(def.recommendedCp * 0.03)),
    expReward: Math.max(2400, Math.round(def.recommendedCp * 0.06)),
    shardReward: 24 + idx * 6,
    requiredHeroLevel: def.requiredHeroLevel,
  };
});

export const AETHERIS_BOSS_TRIAL_STAGES: StageDef[] = [
  {
    id: 301,
    code: 'III-B1',
    name: 'Cloudspire Citadel',
    actLabel: 'Aetheris',
    chapterTitle: 'Gale-Warden of the Brass Locks',
    wavePreset: 'city_end',
    continentId: 'air',
    locationId: 'cloudspire_citadel',
    biome: 'spire',
    element: 'Air',
    enemyLevel: 97,
    recommendedCp: 5000000,
    enemyName: 'Cloud-Skiff Guard',
    enemyElement: 'Air',
    enemyArchetype: 'corsair',
    bossName: 'Gale-Warden Vael',
    bossElement: 'Air',
    bossTier: 'boss',
    bossArchetype: 'general',
    isGeneralBoss: true,
    enemyHp: getEnemyStatsForEncounter(97, 5000000, 'regular').hp,
    enemyAtk: getEnemyStatsForEncounter(97, 5000000, 'regular').atk,
    goldReward: 420000,
    expReward: 180000,
    shardReward: 80,
    requiredHeroLevel: 90,
  },
  {
    id: 302,
    code: 'III-B2',
    name: 'Halcyon Crown',
    actLabel: 'Aetheris',
    chapterTitle: 'Observatory of the Storm Arbitrator',
    wavePreset: 'city_end',
    continentId: 'air',
    locationId: 'halcyon_crown',
    biome: 'spire',
    element: 'Light',
    enemyLevel: 91,
    recommendedCp: 3900000,
    enemyName: 'Prism Sentinel',
    enemyElement: 'Light',
    enemyArchetype: 'sentinel',
    bossName: 'Storm Arbitrator',
    bossElement: 'Void',
    bossTier: 'boss',
    bossArchetype: 'pontiff',
    isGeneralBoss: true,
    enemyHp: getEnemyStatsForEncounter(91, 3900000, 'regular').hp,
    enemyAtk: getEnemyStatsForEncounter(91, 3900000, 'regular').atk,
    goldReward: 560000,
    expReward: 220000,
    shardReward: 95,
    requiredHeroLevel: 85,
  },
  {
    id: 303,
    code: 'III-B3',
    name: 'Solaris Sky-Citadel',
    actLabel: 'Aetheris',
    chapterTitle: 'Roost of the Sunwind Roc',
    wavePreset: 'city_end',
    continentId: 'air',
    locationId: 'solaris_citadel',
    biome: 'spire',
    element: 'Fire',
    enemyLevel: 102,
    recommendedCp: 5800000,
    enemyName: 'Sunflare Valkyrie',
    enemyElement: 'Fire',
    enemyArchetype: 'beast',
    bossName: 'Solaris Roc Sovereign',
    bossElement: 'Fire',
    bossTier: 'boss',
    bossArchetype: 'chaos_juggernaut',
    isGeneralBoss: true,
    enemyHp: getEnemyStatsForEncounter(102, 5800000, 'regular').hp,
    enemyAtk: getEnemyStatsForEncounter(102, 5800000, 'regular').atk,
    goldReward: 980000,
    expReward: 340000,
    shardReward: 125,
    requiredHeroLevel: 95,
  },
  {
    id: 304,
    code: 'III-B4',
    name: 'Tempest Eyrie',
    actLabel: 'Aetheris',
    chapterTitle: 'Spire of the Storm-Seraph',
    wavePreset: 'city_end',
    continentId: 'air',
    locationId: 'tempest_eyrie',
    biome: 'spire',
    element: 'Air',
    enemyLevel: 108,
    recommendedCp: 6700000,
    enemyName: 'Lightning-Core Drake',
    enemyElement: 'Air',
    enemyArchetype: 'rime',
    bossName: 'Tempest Storm-Seraph',
    bossElement: 'Chaos',
    bossTier: 'boss',
    bossArchetype: 'chaos_mage',
    isGeneralBoss: true,
    enemyHp: getEnemyStatsForEncounter(108, 6700000, 'regular').hp,
    enemyAtk: getEnemyStatsForEncounter(108, 6700000, 'regular').atk,
    goldReward: 1450000,
    expReward: 480000,
    shardReward: 160,
    requiredHeroLevel: 100,
  },
];

export const AETHERIS_FINALE_STAGE: StageDef = {
  id: 305,
  code: 'III-FIN',
  name: 'Crown of Zephyria',
  actLabel: 'Aetheris · Finale',
  chapterTitle: 'Sovereign of the Gale',
  wavePreset: 'city_end',
  continentId: 'air',
  locationId: 'fallen_aether_crown',
  biome: 'spire',
  element: 'Chaos',
  enemyLevel: 110,
  recommendedCp: 7000000,
  enemyName: 'Zephyria Vanguard',
  enemyElement: 'Chaos',
  enemyArchetype: 'chaos_hound',
  eliteName: 'Crimson Gale Herald',
  eliteElement: 'Air',
  eliteArchetype: 'corsair',
  minibossName: 'Storm-Crown Exarch',
  minibossElement: 'Void',
  minibossArchetype: 'pontiff',
  bossName: 'Zephyria · Sovereign of the Gale',
  bossElement: 'Chaos',
  bossTier: 'continent_boss',
  bossArchetype: 'harbinger',
  isGeneralBoss: true,
  enemyHp: Math.round(getEnemyStatsForEncounter(110, 7000000, 'regular').hp * 1.2),
  enemyAtk: Math.round(getEnemyStatsForEncounter(110, 7000000, 'regular').atk * 1.14),
  goldReward: 2800000,
  expReward: 950000,
  shardReward: 320,
  requiredHeroLevel: 104,
};

export function getEnemySkillsForTarget(
  element: SkillElement | 'Chaos',
  tier: EnemyTier
): EnemySkillDef[] {
  const defaultRegularArch: EnemyArchetype = DARK_ELEMENTS.has(element) ? 'thrall' : 'corsair';
  return buildEnemyKitProfile({
    name: `${element}_${tier}`,
    tier,
    archetype: tier === 'boss' ? 'general' : tier === 'elite' ? 'corsair' : defaultRegularArch,
    element,
    stageId: 18,
  }).skills;
}

export function getChaosAgentForStage(stageId: number): {
  name: string;
  tier: EnemyTier;
  archetype: EnemyArchetype;
  element: 'Chaos';
} {
  const agents = [
    'Rift Herald',
    'Rift-Mask Emissary',
    'Voice of the Eclipse',
  ];
  return {
    name: agents[stageId % agents.length],
    tier: stageId >= 18 ? 'boss' : 'miniboss',
    archetype: 'harbinger',
    element: 'Chaos',
  };
}

export const QUESTS: QuestDef[] = [
  {
    id: 'q_slime_10',
    title: 'Clear 10 Enemies',
    target: 10,
    metric: 'kills',
    rewardGold: 360,
    rewardShards: 16,
    rewardEssence: 24,
    rewardOre: 12,
    rewardSeals: 2,
    rewardExp: 450,
  },
  {
    id: 'q_enhance_5',
    title: 'Upgrade Slots ×5',
    target: 5,
    metric: 'enhances',
    rewardGold: 520,
    rewardShards: 22,
    rewardEssence: 32,
    rewardOre: 16,
    rewardSeals: 2,
    rewardExp: 700,
  },
  {
    id: 'q_stage_2',
    title: 'Clear Stage 1-2',
    target: 3,
    metric: 'stage',
    rewardGold: 750,
    rewardShards: 30,
    rewardEssence: 44,
    rewardOre: 20,
    rewardSeals: 4,
    rewardExp: 1100,
  },
  {
    id: 'q_prayer_3',
    title: 'Pray at Altar ×3',
    target: 3,
    metric: 'prayers',
    rewardGold: 480,
    rewardShards: 20,
    rewardEssence: 36,
    rewardOre: 14,
    rewardSeals: 3,
    rewardExp: 650,
  },
  {
    id: 'q_boss_5',
    title: 'Defeat 15 Bosses',
    target: 15,
    metric: 'bosses',
    rewardGold: 1800,
    rewardShards: 64,
    rewardEssence: 80,
    rewardOre: 32,
    rewardSeals: 6,
    rewardExp: 2800,
  },
];

export const ACT1_QUESTS: QuestDef[] = [
  {
    id: 'q_act1_kills_120',
    title: 'Pelagos Vanguard · Clear 120 Enemies',
    target: 120,
    metric: 'kills',
    rewardGold: 2600,
    rewardShards: 58,
    rewardEssence: 90,
    rewardOre: 45,
    rewardSeals: 4,
    rewardExp: 4500,
  },
  {
    id: 'q_act1_enhance_35',
    title: 'Pelagos Forge · Upgrade Slots ×35',
    target: 35,
    metric: 'enhances',
    rewardGold: 3400,
    rewardShards: 66,
    rewardEssence: 105,
    rewardOre: 60,
    rewardSeals: 4,
    rewardExp: 6000,
  },
  {
    id: 'q_act1_stage_56',
    title: 'Pelagos Liberation · Reach Stage I-13',
    target: 56,
    metric: 'stage',
    rewardGold: 5500,
    rewardShards: 98,
    rewardEssence: 150,
    rewardOre: 80,
    rewardSeals: 8,
    rewardExp: 11500,
  },
  {
    id: 'q_act1_prayer_15',
    title: 'Sanctuary Devotion · Pray ×15',
    target: 15,
    metric: 'prayers',
    rewardGold: 2900,
    rewardShards: 62,
    rewardEssence: 120,
    rewardOre: 40,
    rewardSeals: 6,
    rewardExp: 5500,
  },
  {
    id: 'q_act1_boss_25',
    title: "Harbinger's Bane · Defeat 25 Bosses",
    target: 25,
    metric: 'bosses',
    rewardGold: 5200,
    rewardShards: 92,
    rewardEssence: 145,
    rewardOre: 70,
    rewardSeals: 7,
    rewardExp: 9800,
  },
];

export const ACT2_QUESTS: QuestDef[] = [
  {
    id: 'q_act2_kills_600',
    title: 'Terravora Vanguard · Clear 600 Enemies',
    target: 600,
    metric: 'kills',
    rewardGold: 16500,
    rewardShards: 140,
    rewardEssence: 280,
    rewardOre: 140,
    rewardSeals: 6,
    rewardExp: 48000,
  },
  {
    id: 'q_act2_enhance_120',
    title: 'Sunforge Smithing · Upgrade Slots ×120',
    target: 120,
    metric: 'enhances',
    rewardGold: 21000,
    rewardShards: 165,
    rewardEssence: 320,
    rewardOre: 190,
    rewardSeals: 6,
    rewardExp: 65000,
  },
  {
    id: 'q_act2_stage_105',
    title: 'Iron Bastion March · Reach Stage II-15',
    target: 105,
    metric: 'stage',
    rewardGold: 32000,
    rewardShards: 210,
    rewardEssence: 450,
    rewardOre: 240,
    rewardSeals: 10,
    rewardExp: 110000,
  },
  {
    id: 'q_act2_stage_137',
    title: 'Sunforge Reckoning · Reach Stage II-25',
    target: 137,
    metric: 'stage',
    rewardGold: 52000,
    rewardShards: 300,
    rewardEssence: 650,
    rewardOre: 320,
    rewardSeals: 15,
    rewardExp: 195000,
  },
  {
    id: 'q_act2_boss_50',
    title: 'Marshal Breaker · Defeat 50 Bosses',
    target: 50,
    metric: 'bosses',
    rewardGold: 36000,
    rewardShards: 240,
    rewardEssence: 480,
    rewardOre: 260,
    rewardSeals: 12,
    rewardExp: 130000,
  },
];

export const POST_ACT2_QUESTS: QuestDef[] = [
  {
    id: 'q_post2_kills_1500',
    title: 'Astralis Reaper · Clear 1,500 Enemies',
    target: 1500,
    metric: 'kills',
    rewardGold: 95000,
    rewardShards: 340,
    rewardEssence: 720,
    rewardOre: 350,
    rewardSeals: 10,
    rewardExp: 290000,
  },
  {
    id: 'q_post2_enhance_300',
    title: 'Masterwork Resonance · Upgrade Slots ×300',
    target: 300,
    metric: 'enhances',
    rewardGold: 120000,
    rewardShards: 400,
    rewardEssence: 840,
    rewardOre: 460,
    rewardSeals: 10,
    rewardExp: 360000,
  },
  {
    id: 'q_post2_prayer_100',
    title: 'Ascended Litany · Pray at Altar ×100',
    target: 100,
    metric: 'prayers',
    rewardGold: 85000,
    rewardShards: 320,
    rewardEssence: 800,
    rewardOre: 280,
    rewardSeals: 16,
    rewardExp: 260000,
  },
  {
    id: 'q_post2_boss_80',
    title: 'Sovereign Slayer · Defeat 80 Bosses',
    target: 80,
    metric: 'bosses',
    rewardGold: 165000,
    rewardShards: 520,
    rewardEssence: 1050,
    rewardOre: 520,
    rewardSeals: 20,
    rewardExp: 480000,
  },
];

export const ACT3_QUESTS: QuestDef[] = [
  {
    id: 'q_act3_kills_3000',
    title: 'Sky-Archipelago Vanguard · Clear 3,000 Enemies',
    target: 3000,
    metric: 'kills',
    rewardGold: 450000,
    rewardShards: 680,
    rewardEssence: 1360,
    rewardOre: 640,
    rewardSeals: 15,
    rewardExp: 900000,
  },
  {
    id: 'q_act3_enhance_420',
    title: 'Grandmaster Resonance · Upgrade Slots ×420',
    target: 420,
    metric: 'enhances',
    rewardGold: 550000,
    rewardShards: 800,
    rewardEssence: 1560,
    rewardOre: 820,
    rewardSeals: 15,
    rewardExp: 1150000,
  },
  {
    id: 'q_act3_prayer_160',
    title: 'Tempest Litany · Pray at Altar ×160',
    target: 160,
    metric: 'prayers',
    rewardGold: 420000,
    rewardShards: 640,
    rewardEssence: 1480,
    rewardOre: 540,
    rewardSeals: 24,
    rewardExp: 880000,
  },
  {
    id: 'q_act3_boss_120',
    title: 'Gale Sovereign Slayer · Defeat 120 Bosses',
    target: 120,
    metric: 'bosses',
    rewardGold: 750000,
    rewardShards: 980,
    rewardEssence: 1920,
    rewardOre: 960,
    rewardSeals: 32,
    rewardExp: 1500000,
  },
];

export const ALL_MILESTONE_QUESTS: QuestDef[] = [
  ...QUESTS,
  ...ACT1_QUESTS,
  ...ACT2_QUESTS,
  ...POST_ACT2_QUESTS,
  ...ACT3_QUESTS,
];

export type QuestActPhase = 'prologue' | 'act1' | 'act2' | 'post_act2' | 'act3';

export function getQuestActPhase(
  state:
    | Pick<
        GameState,
        'highestStage' | 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes' | 'currentContinentId'
      >
    | undefined
): QuestActPhase {
  if (!state) return 'prologue';
  if (
    state.reclaimedContinents?.includes('air') ||
    state.currentContinentId === 'air' ||
    (state.liberatedNodes ?? []).some((id) =>
      id === 'cloudspire_citadel' ||
      id === 'halcyon_crown' ||
      id === 'zephyr_haven' ||
      id === 'tempest_eyrie' ||
      id.startsWith('aether_') ||
      id.startsWith('sky_')
    )
  ) {
    return 'act3';
  }
  if (
    state.reclaimedContinents?.includes('earth') ||
    state.liberatedNodes?.includes('earth_harbinger') ||
    state.liberatedNodes?.includes('split_mesa_crag')
  ) {
    return 'post_act2';
  }
  if (hasTerravoraUnlocked(state)) return 'act2';
  if (isPrologueCleared(state)) return 'act1';
  return 'prologue';
}

export function getQuestActLabel(phase: QuestActPhase): string {
  switch (phase) {
    case 'prologue':
      return 'Prologue · Valenport';
    case 'act1':
      return 'Act I · Pelagos';
    case 'act2':
      return 'Act II · Terravora';
    case 'post_act2':
      return 'Post-Act II · Astralis';
    case 'act3':
      return 'Act III · Aetheris (Lv.76–105)';
  }
}

export function getActiveQuests(
  state:
    | Pick<
        GameState,
        'highestStage' | 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes' | 'currentContinentId'
      >
    | undefined
): QuestDef[] {
  const phase = getQuestActPhase(state);
  if (phase === 'act3') return ACT3_QUESTS;
  if (phase === 'post_act2') return POST_ACT2_QUESTS;
  if (phase === 'act2') return ACT2_QUESTS;
  if (phase === 'act1') return ACT1_QUESTS;
  return QUESTS;
}

export interface GearCatalogEntry {
  id: string;
  name: string;
  slot: EquipSlot;
  tier: number; // 0 = Prologue T0, 1 = Chapter 1 T1, 2 = Chapter 2 T2
  act: 'act1' | 'act2' | 'act3';
  rarity: Rarity;
  classVariant: GearClassVariant;
  styleVariant: number;
  setId?: string;
  minGearLevel: number;
  maxGearLevel: number;
  lockedGearLevel?: number;
  legacyArchived?: boolean;
  baseAtk: number;
  baseDef: number;
  baseHp: number;
  baseSpd: number;
  lore: string;
  dropSource: string;
}

export const GEAR_CATALOG: GearCatalogEntry[] = [
  // ==================== T0 · PROLOGUE (PELAGOS · Lv.1–15) ====================
  // WEAPONS (T0)
  {
    id: 't0_wpn_traveler',
    name: 'Traveler Armament',
    slot: 'weapon',
    tier: 0,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 1,
    maxGearLevel: 8,
    baseAtk: 24,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 10,
    lore: 'A balanced iron-forged halberd-blade issued to crossroads scouts patrolling Valenport walls.',
    dropSource: 'Prologue · Stages 1-1 to 3-1 & Smithy',
  },
  {
    id: 't0_wpn_halberd',
    name: 'Quayside Halberd',
    slot: 'weapon',
    tier: 0,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 4,
    maxGearLevel: 12,
    baseAtk: 31,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 12,
    lore: 'Bronze-collared dockside polearm tempered to break corsair boarding pikes.',
    dropSource: 'Prologue · Stage Clears, Outposts & Smithy',
  },
  {
    id: 't0_wpn_broadsword',
    name: 'Venetian Broadsword',
    slot: 'weapon',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'swordsman',
    styleVariant: 1,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 40,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 14,
    lore: 'Forged in Valenport shipyards, its crimson fuller slices cleanly through salt-soaked corsair mail.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },
  {
    id: 't0_wpn_sunruby',
    name: 'Sun-Ruby Staff',
    slot: 'weapon',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'mage',
    styleVariant: 0,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 44,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 16,
    lore: 'A gilded ashwood stave crowned with a cut sun-ruby that focuses radiant Light spells.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },

  // OFFHANDS (T0)
  {
    id: 't0_off_buckler',
    name: 'Harbor Buckler',
    slot: 'offhand',
    tier: 0,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 1,
    maxGearLevel: 8,
    baseAtk: 10,
    baseDef: 14,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Riveted oak and harbor-iron targe carried by Pelagos dockwardens against coastal raids.',
    dropSource: 'Prologue · Stages 1-1 to 3-1 & Smithy',
  },
  {
    id: 't0_off_targe',
    name: 'Tidewatch Targe',
    slot: 'offhand',
    tier: 0,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 4,
    maxGearLevel: 12,
    baseAtk: 13,
    baseDef: 18,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Banded steel-rimmed shield painted in turquoise sea-beacon stripes.',
    dropSource: 'Prologue · Stage Clears, Outposts & Smithy',
  },
  {
    id: 't0_off_aegis',
    name: 'Aegis Kite Shield',
    slot: 'offhand',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'swordsman',
    styleVariant: 1,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 16,
    baseDef: 24,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Towering kite shield emblazoned with the Vanguard crest, built to weather siegebreaker blows.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },
  {
    id: 't0_off_grimoire',
    name: 'Sapphire Grimoire',
    slot: 'offhand',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'mage',
    styleVariant: 0,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 20,
    baseDef: 20,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Azure-bound spellcodex inscribed with First Tide runes that orbit its wielder in battle.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },

  // HELMS (T0)
  {
    id: 't0_hlm_hood',
    name: 'Sailor Hood',
    slot: 'helm',
    tier: 0,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 1,
    maxGearLevel: 8,
    baseAtk: 0,
    baseDef: 12,
    baseHp: 85,
    baseSpd: 0,
    lore: 'Sturdy storm-cloth hood and leather cowl favored along Mistwatch cliffs and Valenport quays.',
    dropSource: 'Prologue · Stages 1-1 to 3-1 & Smithy',
  },
  {
    id: 't0_hlm_sallet',
    name: 'Aqueduct Sallet',
    slot: 'helm',
    tier: 0,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 4,
    maxGearLevel: 12,
    baseAtk: 0,
    baseDef: 16,
    baseHp: 110,
    baseSpd: 0,
    lore: 'Open-faced bridge guard sallet brushed with salt-resistant brass.',
    dropSource: 'Prologue · Stage Clears, Outposts & Smithy',
  },
  {
    id: 't0_hlm_visor',
    name: 'Vanguard Visor',
    slot: 'helm',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'swordsman',
    styleVariant: 1,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 0,
    baseDef: 21,
    baseHp: 145,
    baseSpd: 0,
    lore: 'Plumed steel bascinet with an angular brow guard forged for front-line vanguard captains.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },
  {
    id: 't0_hlm_circlet',
    name: 'Skywing Circlet',
    slot: 'helm',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'mage',
    styleVariant: 0,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 0,
    baseDef: 18,
    baseHp: 128,
    baseSpd: 0,
    lore: 'Winged silver circlet set with a sky-gem that sharpens arcane clarity during long sieges.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },

  // ARMOR (T0)
  {
    id: 't0_arm_doublet',
    name: 'Linen Doublet',
    slot: 'armor',
    tier: 0,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 1,
    maxGearLevel: 8,
    baseAtk: 0,
    baseDef: 22,
    baseHp: 140,
    baseSpd: 0,
    lore: 'Layered quilted linen reinforced with brass buckles for agile travel between settlements.',
    dropSource: 'Prologue · Stages 1-1 to 3-1 & Smithy',
  },
  {
    id: 't0_arm_jerkin',
    name: 'Vanguard Jerkin',
    slot: 'armor',
    tier: 0,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 4,
    maxGearLevel: 12,
    baseAtk: 0,
    baseDef: 28,
    baseHp: 180,
    baseSpd: 0,
    lore: 'Studded sea-leather vest lined with chain links to blunt stray blades.',
    dropSource: 'Prologue · Stage Clears, Outposts & Smithy',
  },
  {
    id: 't0_arm_brigandine',
    name: 'Noble Brigandine',
    slot: 'armor',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'swordsman',
    styleVariant: 1,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 0,
    baseDef: 38,
    baseHp: 238,
    baseSpd: 0,
    lore: 'Articulated silver brigandine worn over a crimson surcoat by defenders of the Golden Horn.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },
  {
    id: 't0_arm_robe',
    name: 'Cloudweaver Robe',
    slot: 'armor',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'mage',
    styleVariant: 0,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 0,
    baseDef: 32,
    baseHp: 208,
    baseSpd: 0,
    lore: 'Silk-woven mantle threaded with astral filaments that deflect incoming elemental strikes.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },

  // BOOTS (T0)
  {
    id: 't0_bts_dock',
    name: 'Dock Boots',
    slot: 'boots',
    tier: 0,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 1,
    maxGearLevel: 8,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 65,
    baseSpd: 22,
    lore: 'Tar-sealed leather boots made to keep footing steady on slick harbor flagstones.',
    dropSource: 'Prologue · Stages 1-1 to 3-1 & Smithy',
  },
  {
    id: 't0_bts_cobble',
    name: 'Cobble Striders',
    slot: 'boots',
    tier: 0,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 4,
    maxGearLevel: 12,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 84,
    baseSpd: 28,
    lore: 'Supple calfskin courier boots reinforced at heel and toe for swift marches.',
    dropSource: 'Prologue · Stage Clears, Outposts & Smithy',
  },
  {
    id: 't0_bts_greaves',
    name: 'Meadow Greaves',
    slot: 'boots',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'swordsman',
    styleVariant: 1,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 110,
    baseSpd: 33,
    lore: 'Iron-shod greaves padded for rapid charges across broken bridges and stone courtyards.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },
  {
    id: 't0_bts_cobalt',
    name: 'Cobalt Striders',
    slot: 'boots',
    tier: 0,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'mage',
    styleVariant: 0,
    minGearLevel: 8,
    maxGearLevel: 15,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 96,
    baseSpd: 37,
    lore: 'Feather-trimmed cobalt boots enchanted with a gentle gale step for swift spellcasting.',
    dropSource: 'Prologue · Boss Trials & Rare Chests',
  },

  // ==================== T1 · CHAPTER 1 (PELAGOS · Rare→Legendary, Cap Lv.30) ====================
  // WEAPONS (T1)
  {
    id: 't1_wpn_pike',
    name: 'Pelagic Mariner Pike',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 10,
    maxGearLevel: 18,
    legacyArchived: true,
    baseAtk: 38,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 14,
    lore: 'Salt-tempered iron pike issued to Pelagos harbor regulars guarding reclaimed sea-walls.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_wpn_harpoon',
    name: 'Reef-Iron Glaive',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 12,
    maxGearLevel: 20,
    legacyArchived: true,
    baseAtk: 47,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 16,
    lore: 'Barbed brass-and-steel sea glaive forged to pierce coral carapaces and corsair mail.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_wpn_cutlass',
    name: 'Tempest Cutlass',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 4,
    minGearLevel: 12,
    maxGearLevel: 26,
    baseAtk: 56,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 18,
    lore: 'Curved sea-steel saber forged for Chapter 1 maritime expeditions beyond Pelagos.',
    dropSource: 'Chapter 1 · Pelagos Story, Cathedral & Frostcrown',
  },
  {
    id: 't1_wpn_claymore',
    name: 'Solstice Claymore',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 5,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 74,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 20,
    lore: 'Two-handed solar blade whose tempered fuller hums with ember heat on every cleave.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_wpn_astralrod',
    name: 'Tide-Star Scepter',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 6,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 82,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 24,
    lore: 'Crystalline frost-and-starlight rod channeling high-tier elemental invocations.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_wpn_dawnblade',
    name: 'Sovereign Dawnblade',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 7,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 98,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 24,
    lore: 'Ancient sunlit greatsword locked at Pelagos’s Lv.30 apex with a bonus substat seal.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },
  {
    id: 't1_wpn_celestia',
    name: 'Celestial Starwand',
    slot: 'weapon',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 8,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 108,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 28,
    lore: 'Astral-forged conduit locked at Pelagos’s Lv.30 apex, awakening bonus substats.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },

  // OFFHANDS (T1)
  {
    id: 't1_off_driftwood',
    name: 'Breakwater Roundshield',
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 10,
    maxGearLevel: 18,
    legacyArchived: true,
    baseAtk: 15,
    baseDef: 21,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Iron-banded cedar shield salvaged from Pelagos patrol cutters.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_off_seaguard',
    name: 'Seawatch Heater Shield',
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 12,
    maxGearLevel: 20,
    legacyArchived: true,
    baseAtk: 18,
    baseDef: 25,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Riveted bronze-edged guard carried by coastal garrison defenders.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_off_coral',
    name: 'Coral Bulwark',
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 4,
    minGearLevel: 12,
    maxGearLevel: 26,
    baseAtk: 22,
    baseDef: 30,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Calcified deep-reef shield stronger than iron yet light enough for agile parries.',
    dropSource: 'Chapter 1 · Pelagos Story, Cathedral & Frostcrown',
  },
  {
    id: 't1_off_lionwall',
    name: 'Lioncrest Tower Shield',
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 5,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 28,
    baseDef: 42,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Gilded fortress shield cast for vanguard champions holding Chapter 1 breaches.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_off_starcodex',
    name: "Siren's Star-Codex",
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 6,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 36,
    baseDef: 34,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Floating obsidian-and-sapphire tome bound with tide-silver clasps.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_off_aegis_sovereign',
    name: 'Dawnwall Bastion Shield',
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 7,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 38,
    baseDef: 58,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Radiant sun-crest pavilion shield locked at Pelagos’s Lv.30 apex.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },
  {
    id: 't1_off_astral_lexicon',
    name: 'Celestial Tide-Lexicon',
    slot: 'offhand',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 8,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 48,
    baseDef: 46,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Golden-ringed astral treatise locked at Pelagos’s Lv.30 apex with bonus substat seals.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },

  // HELMS (T1)
  {
    id: 't1_hlm_mariner',
    name: 'Mariner Coif',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 10,
    maxGearLevel: 18,
    legacyArchived: true,
    baseAtk: 0,
    baseDef: 18,
    baseHp: 120,
    baseSpd: 0,
    lore: 'Salt-cured chain coif worn under woolen watch caps along windy piers.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_hlm_seahelm',
    name: 'Tidecrest Barbute',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 12,
    maxGearLevel: 20,
    legacyArchived: true,
    baseAtk: 0,
    baseDef: 22,
    baseHp: 148,
    baseSpd: 0,
    lore: 'Fluted steel helm shaped to deflect salt-spray and corsair arrows.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_hlm_galecrest',
    name: 'Gale-Crest Helm',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 4,
    minGearLevel: 12,
    maxGearLevel: 26,
    baseAtk: 0,
    baseDef: 26,
    baseHp: 175,
    baseSpd: 0,
    lore: 'Aerodynamic steel helm worn by Chapter 1 sky-scouts crossing storm ridges.',
    dropSource: 'Chapter 1 · Pelagos Story, Cathedral & Frostcrown',
  },
  {
    id: 't1_hlm_crimson',
    name: 'Crimson Plate Helm',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 5,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 0,
    baseDef: 36,
    baseHp: 235,
    baseSpd: 0,
    lore: 'Horned scarlet-lacquered greathelm forged for frontline vanguard knights.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_hlm_diadem',
    name: 'Starlight Diadem',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 6,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 0,
    baseDef: 30,
    baseHp: 205,
    baseSpd: 0,
    lore: 'Filigree platinum crown set with twin astral prisms to amplify mana flow.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_hlm_dawn_crown',
    name: 'Sovereign Dawn Greathelm',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 7,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 0,
    baseDef: 48,
    baseHp: 315,
    baseSpd: 0,
    lore: 'Sun-crowned vanguard helm locked at Pelagos’s Lv.30 apex.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },
  {
    id: 't1_hlm_celestial_halo',
    name: 'Celestial Star-Crown',
    slot: 'helm',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 8,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 0,
    baseDef: 40,
    baseHp: 275,
    baseSpd: 0,
    lore: 'Floating halo crown locked at Pelagos’s Lv.30 apex with First Tide starlight.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },

  // ARMOR (T1)
  {
    id: 't1_arm_corslet',
    name: 'Pelagos Ringmail',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 10,
    maxGearLevel: 18,
    legacyArchived: true,
    baseAtk: 0,
    baseDef: 32,
    baseHp: 205,
    baseSpd: 0,
    lore: 'Oiled iron-ring hauberk issued to coastal escort squads.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_arm_garrison',
    name: 'Harbor Cuirass',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 12,
    maxGearLevel: 20,
    legacyArchived: true,
    baseAtk: 0,
    baseDef: 39,
    baseHp: 245,
    baseSpd: 0,
    lore: 'Segmented breastplate lacquered against frost-wind and sea-salt.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_arm_reefscale',
    name: 'Reefscale Hauberk',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 4,
    minGearLevel: 12,
    maxGearLevel: 26,
    baseAtk: 0,
    baseDef: 46,
    baseHp: 285,
    baseSpd: 0,
    lore: 'Overlapping sea-drake scale coat shrugging off arrows and cold salt.',
    dropSource: 'Chapter 1 · Pelagos Story, Cathedral & Frostcrown',
  },
  {
    id: 't1_arm_solstice',
    name: 'Solstice Plate Mail',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 5,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 0,
    baseDef: 64,
    baseHp: 385,
    baseSpd: 0,
    lore: 'Sun-etched chestplate with reinforced pauldrons built for fortress assaults.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_arm_astral',
    name: 'Astral Vestments',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 6,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 0,
    baseDef: 52,
    baseHp: 330,
    baseSpd: 0,
    lore: 'Layered midnight-silk vestments woven with shimmering constellation wards.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_arm_dawnplate',
    name: 'Sovereign Dawnplate',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 7,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 0,
    baseDef: 86,
    baseHp: 515,
    baseSpd: 0,
    lore: 'Gilded fortress armor locked at Pelagos’s Lv.30 apex.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },
  {
    id: 't1_arm_celestial_mantle',
    name: 'Celestial Star-Mantle',
    slot: 'armor',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 8,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 0,
    baseDef: 72,
    baseHp: 445,
    baseSpd: 0,
    lore: 'Astral-woven archmage mantle locked at Pelagos’s Lv.30 apex.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },

  // BOOTS (T1)
  {
    id: 't1_bts_deck',
    name: 'Seawall Boots',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'common',
    classVariant: 'neutral',
    styleVariant: 2,
    minGearLevel: 10,
    maxGearLevel: 18,
    legacyArchived: true,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 95,
    baseSpd: 32,
    lore: 'Hobnailed leather patrol boots built for wet stone breakwaters.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_bts_skirmisher',
    name: 'Gale-Stitch Striders',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'uncommon',
    classVariant: 'neutral',
    styleVariant: 3,
    minGearLevel: 12,
    maxGearLevel: 20,
    legacyArchived: true,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 115,
    baseSpd: 37,
    lore: 'Supple ridge-runner boots braced with bronze ankle plates.',
    dropSource: 'Legacy Chapter 1 Archive',
  },
  {
    id: 't1_bts_windrunner',
    name: 'Windrunner Boots',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 4,
    minGearLevel: 12,
    maxGearLevel: 26,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 135,
    baseSpd: 42,
    lore: 'Wing-stitched frontier boots crafted for swift flank maneuvers.',
    dropSource: 'Chapter 1 · Pelagos Story, Cathedral & Frostcrown',
  },
  {
    id: 't1_bts_sabatons',
    name: 'Titan Sabatons',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 5,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 180,
    baseSpd: 48,
    lore: 'Articulated war-greaves with golden knee-cops that anchor devastating charges.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_bts_starstep',
    name: 'Starstep Slippers',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 6,
    minGearLevel: 18,
    maxGearLevel: 28,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 155,
    baseSpd: 56,
    lore: 'Weightless indigo boots inlaid with silver stardust that glide across any terrain.',
    dropSource: 'Chapter 1 · Elite Trials, Cathedral F21+ & Frostcrown',
  },
  {
    id: 't1_bts_dawn_greaves',
    name: 'Sovereign Dawn Greaves',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 7,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 240,
    baseSpd: 58,
    lore: 'Sun-forged champion greaves locked at Pelagos’s Lv.30 apex.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },
  {
    id: 't1_bts_celestial_treads',
    name: 'Celestial Star-Treads',
    slot: 'boots',
    tier: 1,
    act: 'act1',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 8,
    minGearLevel: 30,
    maxGearLevel: 30,
    lockedGearLevel: 30,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 210,
    baseSpd: 68,
    lore: 'Hovering astral slippers locked at Pelagos’s Lv.30 apex.',
    dropSource: 'Frostcrown Spire (Normal/Hard) & Cathedral Milestones',
  },

  // ==================== T2 · ACT II TERRAVORA (Lv.31–75 · 50 Items) ====================
  // 1) T2 RARE — SANDSTONE / CANYON SET (Neutral, Scaling Lv.31–72)
  {
    id: 't2_wpn_sandstone',
    name: 'Sandstone Crescent Glaive',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 9,
    setId: 't2_rare',
    minGearLevel: 31,
    maxGearLevel: 72,
    baseAtk: 106,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 27,
    lore: 'Sun-baked ochre bronze polearm balanced for canyon skirmishes and arcane channeling.',
    dropSource: 'Terravora · Story Fights & Deep Mines',
  },
  {
    id: 't2_off_sandstone',
    name: 'Canyon Basalt Targe',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 9,
    setId: 't2_rare',
    minGearLevel: 31,
    maxGearLevel: 72,
    baseAtk: 45,
    baseDef: 54,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Layered basalt-and-sandstone buckler ringed with copper quarry bands.',
    dropSource: 'Terravora · Story Fights, Deep Mines & All Dungeons',
  },
  {
    id: 't2_hlm_sandstone',
    name: 'Dune-Strider Casque',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 9,
    setId: 't2_rare',
    minGearLevel: 31,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 46,
    baseHp: 308,
    baseSpd: 0,
    lore: 'Sandstone-visored open casque shielded against canyon dust storms.',
    dropSource: 'Terravora · Story Fights, Deep Mines & All Dungeons',
  },
  {
    id: 't2_arm_sandstone',
    name: 'Ochre Lamellar Coat',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 9,
    setId: 't2_rare',
    minGearLevel: 31,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 82,
    baseHp: 500,
    baseSpd: 0,
    lore: 'Laced terracotta scale coat favored by Terravora strait rangers.',
    dropSource: 'Terravora · Story Fights, Deep Mines & All Dungeons',
  },
  {
    id: 't2_bts_sandstone',
    name: 'Canyon-Tread Boots',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'rare',
    classVariant: 'neutral',
    styleVariant: 9,
    setId: 't2_rare',
    minGearLevel: 31,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 234,
    baseSpd: 66,
    lore: 'Split-sole quarry boots built to grip steep limestone ledges.',
    dropSource: 'Terravora · Story Fights, Deep Mines & All Dungeons',
  },

  // 2) T2 EPIC — IRONVEIN / QUARRY SET (Neutral, Scaling Lv.38–74)
  {
    id: 't2_wpn_ironvein',
    name: 'Ironvein Earth-Halberd',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'epic',
    classVariant: 'neutral',
    styleVariant: 10,
    setId: 't2_epic',
    minGearLevel: 38,
    maxGearLevel: 74,
    baseAtk: 117,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 30,
    lore: 'Heavy amber-veined quarry halberd capable of splitting stone construct plating.',
    dropSource: 'Terravora · Mid/Late Fights, Deep Mines & Dungeons 1–3',
  },
  {
    id: 't2_off_ironvein',
    name: 'Quarry Crucible Guard',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'epic',
    classVariant: 'neutral',
    styleVariant: 10,
    setId: 't2_epic',
    minGearLevel: 38,
    maxGearLevel: 74,
    baseAtk: 49,
    baseDef: 59,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Smelted iron-and-quartz focus shield forged inside Ironroot’s artisan ring.',
    dropSource: 'Terravora · Mid/Late Fights, Deep Mines & Dungeons 1–3',
  },
  {
    id: 't2_hlm_ironvein',
    name: 'Quarry-Forged Barbute',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'epic',
    classVariant: 'neutral',
    styleVariant: 10,
    setId: 't2_epic',
    minGearLevel: 38,
    maxGearLevel: 74,
    baseAtk: 0,
    baseDef: 50,
    baseHp: 338,
    baseSpd: 0,
    lore: 'Reinforced ironvein barbute inlaid with glowing earthstone channels.',
    dropSource: 'Terravora · Mid/Late Fights, Deep Mines & Dungeons 1–3',
  },
  {
    id: 't2_arm_ironvein',
    name: 'Ironvein Brigandine',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'epic',
    classVariant: 'neutral',
    styleVariant: 10,
    setId: 't2_epic',
    minGearLevel: 38,
    maxGearLevel: 74,
    baseAtk: 0,
    baseDef: 90,
    baseHp: 548,
    baseSpd: 0,
    lore: 'Tempered quarry-steel breastplate layered over amber-threaded mail.',
    dropSource: 'Terravora · Mid/Late Fights, Deep Mines & Dungeons 1–3',
  },
  {
    id: 't2_bts_ironvein',
    name: 'Granite-Strider Greaves',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'epic',
    classVariant: 'neutral',
    styleVariant: 10,
    setId: 't2_epic',
    minGearLevel: 38,
    maxGearLevel: 74,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 256,
    baseSpd: 72,
    lore: 'Weighted bronze-and-iron greaves engineered for steady seismic footing.',
    dropSource: 'Terravora · Mid/Late Fights, Deep Mines & Dungeons 1–3',
  },

  // 3A) T2 LEGENDARY SET 1A — MAGE (Solar Oracle, Scaling Lv.38–52)
  {
    id: 't2_wpn_sunstone_mage',
    name: 'Solar Oracle Scepter',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 11,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 121,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 31,
    lore: 'Golden rod crowned with an amber sun-disk carried by the first dawn oracles of Terravora.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_off_sunstone_mage',
    name: 'Cartouche of the First Dawn',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 11,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 54,
    baseDef: 52,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Floating sandstone stele carved with forgotten Solar Oracle litanies.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_hlm_sunstone_mage',
    name: 'Oracle Solar Diadem',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 11,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 0,
    baseDef: 45,
    baseHp: 308,
    baseSpd: 0,
    lore: 'Winged amber-and-gold diadem worn by Solar Oracle spell-keepers.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_arm_sunstone_mage',
    name: 'Oracle Solar Vestments',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 11,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 0,
    baseDef: 81,
    baseHp: 498,
    baseSpd: 0,
    lore: 'Sun-bleached linen and gold filigree mantle humming with sandstone wards.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_bts_sunstone_mage',
    name: 'Oracle Sandstone Treads',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 11,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 235,
    baseSpd: 76,
    lore: 'Gilded ceremonial sandals carried aloft by warm desert thermals.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },

  // 3B) T2 LEGENDARY SET 1B — SWORDSMAN (Khepri Phalanx, Scaling Lv.38–52)
  {
    id: 't2_wpn_sunstone_war',
    name: 'Khepri Khopesh',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 12,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 117,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 29,
    lore: 'Curved bronze-and-amber warblade forged by the Khepri oath-guard to cleave monolith sentinels.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_off_sunstone_war',
    name: 'Khepri Monolith Pavise',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 12,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 43,
    baseDef: 65,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Towering sandstone-ribbed bronze pavise bearing the scarab-sun crest of Khepri.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_hlm_sunstone_war',
    name: 'Khepri Bronze Greathelm',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 12,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 0,
    baseDef: 54,
    baseHp: 353,
    baseSpd: 0,
    lore: 'Jackal-crested bronze warhelm battered clean by gorge sandstorms.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_arm_sunstone_war',
    name: 'Khepri Sandstone Cuirass',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 12,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 0,
    baseDef: 96,
    baseHp: 577,
    baseSpd: 0,
    lore: 'Segmented sun-bronze scale plate built for Khepri vanguard breaches.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },
  {
    id: 't2_bts_sunstone_war',
    name: 'Khepri Sun-Iron Sabatons',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 12,
    setId: 't2_leg_1',
    minGearLevel: 38,
    maxGearLevel: 52,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 269,
    baseSpd: 65,
    lore: 'Heavy bronze-plated greaves that anchor frontline charges on shifting dunes.',
    dropSource: 'Dungeon 1 (Sun-Stone Pyramid), Terravora II-1–II-8 & Mines Sub-1–35',
  },

  // 4A) T2 LEGENDARY SET 2A — MAGE (Verdant Ley-Weaver, Scaling Lv.54–72)
  {
    id: 't2_wpn_jade_mage',
    name: 'Verdant Ley-Weaver Rod',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 13,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 130,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 34,
    lore: 'Emerald focus rod tuned to Terravora’s deepest tectonic ley-lines; at Lv.68–72 it surpasses Lv.60 Astral-Geode & Slag-Monarch gear.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25), Deep Mines Sub-45–100 & Dungeons 2–3',
  },
  {
    id: 't2_off_jade_mage',
    name: 'Emerald Rift Grimoire',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 13,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 58,
    baseDef: 55,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Verdant-plated arcane codex radiating stabilized fissure energy.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25), Deep Mines Sub-45–100 & Dungeons 2–3',
  },
  {
    id: 't2_hlm_jade_mage',
    name: 'Verdant Diadem',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 13,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 48,
    baseHp: 330,
    baseSpd: 0,
    lore: 'Faceted emerald crown amplifying arcane clarity across high-plateau battles.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25), Deep Mines Sub-45–100 & Dungeons 2–3',
  },
  {
    id: 't2_arm_jade_mage',
    name: 'Verdant Arcane Robes',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 13,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 86,
    baseHp: 534,
    baseSpd: 0,
    lore: 'Deep-emerald woven mantle reinforced with crystallized mineral-silk wards.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25) & Deep Mines Sub-45–100 (No Dungeons)',
  },
  {
    id: 't2_bts_jade_mage',
    name: 'Verdant Rift Slippers',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 13,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 252,
    baseSpd: 82,
    lore: 'Emerald-inlaid steppers gliding effortlessly over jagged basalt fractures.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25) & Deep Mines Sub-45–100 (No Dungeons)',
  },

  // 4B) T2 LEGENDARY SET 2B — SWORDSMAN (Tecton Marshal, Scaling Lv.54–72)
  {
    id: 't2_wpn_bastion_war',
    name: 'Tecton Cleaver',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 14,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 125,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 31,
    lore: 'Colossal jade-edged marshal greatsword; at Lv.68–72 its raw edge outweighs Lv.60 Astral-Geode & Slag-Monarch gear.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25), Deep Mines Sub-45–100 & Dungeons 2–3',
  },
  {
    id: 't2_off_bastion_war',
    name: 'Tecton Rampart Tower-Shield',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 14,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 46,
    baseDef: 70,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Thick emerald-and-steel gate shield issued to veteran Tecton marshals.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25) & Deep Mines Sub-45–100 (No Dungeons)',
  },
  {
    id: 't2_hlm_bastion_war',
    name: 'Tecton Marshal Visor',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 14,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 58,
    baseHp: 378,
    baseSpd: 0,
    lore: 'Jade-crested fortress helm forged inside Cragspire’s high foundries.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25) & Deep Mines Sub-45–100 (No Dungeons)',
  },
  {
    id: 't2_arm_bastion_war',
    name: 'Tecton Siege-Plate',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 14,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 103,
    baseHp: 618,
    baseSpd: 0,
    lore: 'Layered mineral-iron siege cuirass capable of halting basalt Titan blows.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25) & Deep Mines Sub-45–100 (No Dungeons)',
  },
  {
    id: 't2_bts_bastion_war',
    name: 'Tecton Ironclad Greaves',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 14,
    setId: 't2_leg_2',
    minGearLevel: 54,
    maxGearLevel: 72,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 288,
    baseSpd: 70,
    lore: 'Heavy emerald-trimmed war-greaves built for the eastern mesa push.',
    dropSource: 'Terravora 2nd Half (II-13 to II-25) & Deep Mines Sub-45–100 (No Dungeons)',
  },

  // 5A) T2 MYTHIC SET 1A — MAGE (Astral-Geode, LOCKED Lv.60 · Dungeon 2 Exclusive)
  {
    id: 't2_wpn_geode_mage',
    name: 'Astral-Geode Resonator',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 138,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 36,
    lore: 'Amethyst-jade crystal stave locked at Lv.60 with dual Mythic substats; outclasses early Verdant Ley-Weaver gear.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_off_geode_mage',
    name: 'Sanctum Prism Codex',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 61,
    baseDef: 59,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Geode-bound crystalline treatise locked at Lv.60 with dual Mythic substats.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_hlm_geode_mage',
    name: 'Astral-Geode Crown',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 0,
    baseDef: 51,
    baseHp: 352,
    baseSpd: 0,
    lore: 'Violet crystal crown locked at Lv.60 mined from the heart of Jade Fault Sanctum.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_arm_geode_mage',
    name: 'Astral-Geode Mantle',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 0,
    baseDef: 92,
    baseHp: 570,
    baseSpd: 0,
    lore: 'Prismatic amethyst-veined mantle locked at Lv.60 with resonant ward-threads.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_bts_geode_mage',
    name: 'Astral-Geode Striders',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 269,
    baseSpd: 87,
    lore: 'Levitating geode boots locked at Lv.60 humming with Jade Fault resonance.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },

  // 5B) T2 MYTHIC SET 1B — SWORDSMAN (Slag-Monarch, LOCKED Lv.60 · Dungeon 2 Exclusive)
  {
    id: 't2_wpn_slag_war',
    name: 'Slag-Monarch Greatsword',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 132,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 33,
    lore: 'Obsidian-amethyst greatsword locked at Lv.60; outclasses early Tecton Marshal gear.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_off_slag_war',
    name: 'Slag-Monarch Bulwark',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 49,
    baseDef: 74,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Crystalline slag-plate fortress shield locked at Lv.60.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_hlm_slag_war',
    name: 'Slag-Monarch Horned Helm',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 0,
    baseDef: 61,
    baseHp: 403,
    baseSpd: 0,
    lore: 'Monarch’s geode-horned greathelm locked at Lv.60.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_arm_slag_war',
    name: 'Slag-Monarch Warplate',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 0,
    baseDef: 110,
    baseHp: 659,
    baseSpd: 0,
    lore: 'Molten-violet crystal battleplate locked at Lv.60.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },
  {
    id: 't2_bts_slag_war',
    name: 'Slag-Monarch War-Greaves',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't2_mythic_1',
    minGearLevel: 60,
    maxGearLevel: 60,
    lockedGearLevel: 60,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 307,
    baseSpd: 74,
    lore: 'Spiked geode-steel greaves locked at Lv.60.',
    dropSource: 'Dungeon 2 Only · Jade Fault Sanctum (Chance Drop)',
  },

  // 6A) T2 MYTHIC SET 2A — MAGE (Helion Eclipse, LOCKED Lv.75 MAX · Dungeon 3 Exclusive)
  {
    id: 't2_wpn_eclipse_mage',
    name: 'Helion Eclipse Archstaff',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 149,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 39,
    lore: 'Pinnacle Terravora archstaff locked at Lv.75 MAX, bearing the blackened crown of the Helion eclipse.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_off_eclipse_mage',
    name: 'Helion Eclipse Lexicon',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 66,
    baseDef: 63,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Solar-core grimoire locked at Lv.75 MAX with blazing crimson-gold sigils.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_hlm_eclipse_mage',
    name: 'Helion Eclipse Aureole',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 0,
    baseDef: 55,
    baseHp: 380,
    baseSpd: 0,
    lore: 'Incandescent eclipse halo locked at Lv.75 MAX.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_arm_eclipse_mage',
    name: 'Helion Eclipse Archrobe',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 0,
    baseDef: 99,
    baseHp: 614,
    baseSpd: 0,
    lore: 'Obsidian-and-sunfire vestments locked at Lv.75 MAX, pinnacle mage armor of Terravora.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_bts_eclipse_mage',
    name: 'Helion Eclipse Sky-Treads',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 290,
    baseSpd: 94,
    lore: 'Sunfire-threaded levitation treads locked at Lv.75 MAX.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },

  // 6B) T2 MYTHIC SET 2B — SWORDSMAN (Solkar Colossus, LOCKED Lv.75 MAX · Dungeon 3 Exclusive)
  {
    id: 't2_wpn_titan_war',
    name: 'Solkar Colossus Executioner',
    slot: 'weapon',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 143,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 36,
    lore: 'Pinnacle Terravora greatsword locked at Lv.75 MAX, quench-forged in the blood-iron heat of Solkar.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_off_titan_war',
    name: 'Solkar Colossus Aegis',
    slot: 'offhand',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 52,
    baseDef: 80,
    baseHp: 0,
    baseSpd: 0,
    lore: 'Unbreakable magma-gold bastion shield locked at Lv.75 MAX.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_hlm_titan_war',
    name: 'Solkar Colossus Greathelm',
    slot: 'helm',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 0,
    baseDef: 66,
    baseHp: 435,
    baseSpd: 0,
    lore: 'Obsidian sovereign crown-helm of the Solkar forge-lords, locked at Lv.75 MAX.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_arm_titan_war',
    name: 'Solkar Colossus Warplate',
    slot: 'armor',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 0,
    baseDef: 119,
    baseHp: 711,
    baseSpd: 0,
    lore: 'Molten-gold Solkar warplate locked at Lv.75 MAX, pinnacle armor of Terravora.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  {
    id: 't2_bts_titan_war',
    name: 'Solkar Colossus Greaves',
    slot: 'boots',
    tier: 2,
    act: 'act2',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't2_mythic_2',
    minGearLevel: 75,
    maxGearLevel: 75,
    lockedGearLevel: 75,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 331,
    baseSpd: 80,
    lore: 'Heavy Solkar war-greaves locked at Lv.75 MAX.',
    dropSource: 'Dungeon 3 Only · Obsidian Sunforge Core (100% on Insane)',
  },
  // ── Act III · Aetheris Tier 3 Epic Gear (Lv.75–105) ──
  {
    id: 't3_wpn_cloudweave_mage',
    name: 'Cloudweave Astrolabe',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 195,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 68,
    lore: 'An Aetheris sky-brass astrolabe calibrated for high-altitude gale magic.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_off_cloudweave_mage',
    name: 'Cloudweave Folio',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 92,
    baseDef: 76,
    baseHp: 265,
    baseSpd: 0,
    lore: 'Wind-chart codex bound in pale storm-vellum.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_hlm_cloudweave_mage',
    name: 'Cloudweave Circlet',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 108,
    baseHp: 520,
    baseSpd: 0,
    lore: 'A featherlight azure band that steadies the mind in crosswinds.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_arm_cloudweave_mage',
    name: 'Cloudweave Mantle',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 156,
    baseHp: 880,
    baseSpd: 0,
    lore: 'Layered cloud-silk robes tailored in Zephyr Haven.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_bts_cloudweave_mage',
    name: 'Cloudweave Slippers',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'mage',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 390,
    baseSpd: 92,
    lore: 'Soft sky-cloth slippers enchanted to tread gusting air currents.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_wpn_windiron_war',
    name: 'Windiron Broadblade',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 210,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 62,
    lore: 'Balanced sky-iron greatsword standard among Aetheris harbor guards.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_off_windiron_war',
    name: 'Windiron Kite-Shield',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 78,
    baseDef: 112,
    baseHp: 340,
    baseSpd: 0,
    lore: 'Riveted light-alloy shield shaped to cut through rushing gusts.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_hlm_windiron_war',
    name: 'Windiron Crest-Helm',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 126,
    baseHp: 580,
    baseSpd: 0,
    lore: 'Swept-wing helmet forged along the azure sea-cliffs.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_arm_windiron_war',
    name: 'Windiron Brigandine',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 178,
    baseHp: 990,
    baseSpd: 0,
    lore: 'Hollowed wind-steel plates crafted for aerial skirmishes.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  {
    id: 't3_bts_windiron_war',
    name: 'Windiron Sabatons',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'epic',
    classVariant: 'swordsman',
    styleVariant: 15,
    setId: 't3_epic',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 420,
    baseSpd: 88,
    lore: 'Grappled boots built for firm footing on swaying suspension bridges.',
    dropSource: 'Aetheris Islands · Sea-Cities & Outposts',
  },
  // ── Act III · Aetheris Tier 3 Legendary Gear (Lv.75–105) ──
  {
    id: 't3_wpn_halcyon_mage',
    name: 'Halcyon Star-Staff',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 295,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 84,
    lore: 'A gilded prism staff humming with clear sunlight above the cloudline.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_off_halcyon_mage',
    name: 'Halcyon Orrery-Tome',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 142,
    baseDef: 108,
    baseHp: 390,
    baseSpd: 0,
    lore: 'Star-ringed treatise transcribed in the archives of Gale Archive.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_hlm_halcyon_mage',
    name: 'Halcyon Diadem',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 152,
    baseHp: 740,
    baseSpd: 0,
    lore: 'Radiant brass diadem inset with sky-opal lenses.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_arm_halcyon_mage',
    name: 'Halcyon Choir-Robe',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 215,
    baseHp: 1210,
    baseSpd: 0,
    lore: 'Ceremonial gold-trimmed vestments woven to shed gale lightning.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_bts_halcyon_mage',
    name: 'Halcyon Sky-Boots',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'mage',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 490,
    baseSpd: 108,
    lore: 'Feathered sky-silk boots blessed by the wind-cantors.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_wpn_skywarden_war',
    name: 'Skybreaker Claymore',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 318,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 78,
    lore: 'Heavy bronze-edged claymore honed to split storm-clouds in a single arc.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_off_skywarden_war',
    name: 'Skybreaker Bulwark',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 112,
    baseDef: 158,
    baseHp: 485,
    baseSpd: 0,
    lore: 'Towering wing-crested shield embossed with the seal of Halcyon Crown.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_hlm_skywarden_war',
    name: 'Skybreaker Barbute',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 178,
    baseHp: 825,
    baseSpd: 0,
    lore: 'Gilded sky-bronze helm favored by Aetherion Bastion captains.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_arm_skywarden_war',
    name: 'Skybreaker Cuirass',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 245,
    baseHp: 1380,
    baseSpd: 0,
    lore: 'Interlocking cloud-forged plate built to weather aerial artillery.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  {
    id: 't3_bts_skywarden_war',
    name: 'Skybreaker Greaves',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'legendary',
    classVariant: 'swordsman',
    styleVariant: 16,
    setId: 't3_leg',
    minGearLevel: 75,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 525,
    baseSpd: 104,
    lore: 'Wing-spurred greaves engineered for rapid leaps between skiffs.',
    dropSource: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
  },
  // ── Act III · Aetheris Tier 3 Mythic Set I (LOCKED Lv.85 — Dungeon 1: Cloudspire Astrolabe) ──
  {
    id: 't3_wpn_tempest_mage',
    name: 'Orrery Sage Scepter',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 395,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 98,
    lore: 'A crackling cyclone scepter calibrated by the brass-ring horologists of the high sky.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_off_tempest_mage',
    name: 'Orrery Sage Grimoire',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 190,
    baseDef: 132,
    baseHp: 480,
    baseSpd: 0,
    lore: 'Star-charted compendium humming with trapped thunderheads.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_hlm_tempest_mage',
    name: 'Orrery Sage Coronet',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 0,
    baseDef: 186,
    baseHp: 910,
    baseSpd: 0,
    lore: 'Crystalline indigo crown orbiting with miniature brass wind-rings.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_arm_tempest_mage',
    name: 'Orrery Sage Raiment',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 0,
    baseDef: 262,
    baseHp: 1480,
    baseSpd: 0,
    lore: 'Woven thunder-silk robes shimmering with high-altitude ozone.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_bts_tempest_mage',
    name: 'Orrery Sage Treads',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 545,
    baseSpd: 120,
    lore: 'Arc-charged boots leaving brief streaks of ionized mist.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_wpn_stormcrest_war',
    name: 'Brass-Ring Vanguard Halberd',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 428,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 92,
    lore: 'Long gale-forged warblade channeled with blue jetstream lightning.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_off_stormcrest_war',
    name: 'Brass-Ring Vanguard Pavilion',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 142,
    baseDef: 194,
    baseHp: 600,
    baseSpd: 0,
    lore: 'Storm-tempered wing-aegis impervious to piercing squall-bolts.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_hlm_stormcrest_war',
    name: 'Brass-Ring Vanguard Visor',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 0,
    baseDef: 218,
    baseHp: 1020,
    baseSpd: 0,
    lore: 'Plumed steel greathelm worn by keepers of the rotating sky-rings.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_arm_stormcrest_war',
    name: 'Brass-Ring Vanguard Plate',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 0,
    baseDef: 300,
    baseHp: 1680,
    baseSpd: 0,
    lore: 'Aether-quenched cuirass lined with wind-absorbing runes.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  {
    id: 't3_bts_stormcrest_war',
    name: 'Brass-Ring Vanguard Sabatons',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 17,
    setId: 't3_mythic_1',
    lockedGearLevel: 85,
    minGearLevel: 85,
    maxGearLevel: 85,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 580,
    baseSpd: 116,
    lore: 'Razor-edged sky-sabatons built for blistering aerial charges.',
    dropSource: 'Dungeon 1 · Cloudspire Astrolabe (Shards & Rare Drop)',
  },
  // ── Act III · Aetheris Tier 3 Mythic Set II (LOCKED Lv.90 — Dungeon 2: Solaris Sky-Sanctum) ──
  {
    id: 't3_wpn_dawnzephyr_mage',
    name: 'Sun-Prism Canticle Astrolabe',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 440,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 105,
    lore: 'A refractive crystal astrolabe tuned to the morning chorus of Aetheris.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_off_dawnzephyr_mage',
    name: 'Sun-Prism Canticle Codex',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 212,
    baseDef: 144,
    baseHp: 525,
    baseSpd: 0,
    lore: 'Helios-inscribed scripture radiating steady radiant barrier light.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_hlm_dawnzephyr_mage',
    name: 'Sun-Prism Canticle Aureole',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 0,
    baseDef: 204,
    baseHp: 995,
    baseSpd: 0,
    lore: 'Sunburst halo-circlet forged from amber skylight prisms.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_arm_dawnzephyr_mage',
    name: 'Sun-Prism Canticle Mantle',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 0,
    baseDef: 288,
    baseHp: 1620,
    baseSpd: 0,
    lore: 'Solar-threaded vestments gleaming with warm golden air-wards.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_bts_dawnzephyr_mage',
    name: 'Sun-Prism Canticle Sandals',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 580,
    baseSpd: 128,
    lore: 'Feather-light sandals gliding on rising morning thermals.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_wpn_solarisaegis_war',
    name: 'Noonlight Aegis Sunblade',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 474,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 99,
    lore: 'Sun-quenched greatsword tempered at the high meridian when no shadows fall.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_off_solarisaegis_war',
    name: 'Noonlight Aegis Buckler',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 158,
    baseDef: 212,
    baseHp: 660,
    baseSpd: 0,
    lore: 'Mirror-burnished solar shield that blinds oncoming sky-lancers.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_hlm_solarisaegis_war',
    name: 'Noonlight Aegis Sallet',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 0,
    baseDef: 240,
    baseHp: 1115,
    baseSpd: 0,
    lore: 'Radiant crested helm worn by wardens of the noon-sun oath.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_arm_solarisaegis_war',
    name: 'Noonlight Aegis Harness',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 0,
    baseDef: 328,
    baseHp: 1840,
    baseSpd: 0,
    lore: 'Orichalcum sky-plate etched with radiating sun-seals.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  {
    id: 't3_bts_solarisaegis_war',
    name: 'Noonlight Aegis Warboots',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 18,
    setId: 't3_mythic_2',
    lockedGearLevel: 90,
    minGearLevel: 90,
    maxGearLevel: 90,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 620,
    baseSpd: 124,
    lore: 'Gilded greaves inlaid with sunstone anchors for crisp aerial strikes.',
    dropSource: 'Dungeon 2 · Solaris Sky-Sanctum (Shards & Rare Drop)',
  },
  // ── Act III · Aetheris Tier 3 Mythic Set III (LOCKED Lv.95 — Dungeon 3: Tempest Spire Vault) ──
  {
    id: 't3_wpn_aethervortex_mage',
    name: 'Cyclonic Arcanum Conduit',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 490,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 112,
    lore: 'A violet lightning conduit bound inside the storm-warded eye of Aetheris.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_off_aethervortex_mage',
    name: 'Cyclonic Arcanum Reliquary',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 236,
    baseDef: 156,
    baseHp: 575,
    baseSpd: 0,
    lore: 'A captive cyclone sphere sealed in Malachai filigree.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_hlm_aethervortex_mage',
    name: 'Cyclonic Arcanum Tiara',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 0,
    baseDef: 224,
    baseHp: 1085,
    baseSpd: 0,
    lore: 'Winged amethyst circlet resonating with high-altitude static.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_arm_aethervortex_mage',
    name: 'Cyclonic Arcanum Shroud',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 0,
    baseDef: 316,
    baseHp: 1775,
    baseSpd: 0,
    lore: 'Layered gale-weave robes charged with crackling violet arcs.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_bts_aethervortex_mage',
    name: 'Cyclonic Arcanum Striders',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'mage',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 615,
    baseSpd: 136,
    lore: 'Zero-weight striders leaving glowing storm-rings behind each step.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_wpn_stormseraph_war',
    name: 'Malachai Seraph Glaive',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 525,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 106,
    lore: 'Seraphic poleblade wielding the shearing thunder of Archon Malachai.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_off_stormseraph_war',
    name: 'Malachai Seraph Ward',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 176,
    baseDef: 232,
    baseHp: 725,
    baseSpd: 0,
    lore: 'Twin-winged tempest shield anchored by electrified cobalt ribs.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_hlm_stormseraph_war',
    name: 'Malachai Seraph Crest',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 0,
    baseDef: 262,
    baseHp: 1215,
    baseSpd: 0,
    lore: 'Six-plumed lightning greathelm worn by the storm-choir elite.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_arm_stormseraph_war',
    name: 'Malachai Seraph Carapace',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 0,
    baseDef: 358,
    baseHp: 2005,
    baseSpd: 0,
    lore: 'Storm-tempered violet plate humming with trapped cyclone force.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  {
    id: 't3_bts_stormseraph_war',
    name: 'Malachai Seraph Sollerets',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'mythic',
    classVariant: 'swordsman',
    styleVariant: 19,
    setId: 't3_mythic_3',
    lockedGearLevel: 95,
    minGearLevel: 95,
    maxGearLevel: 95,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 660,
    baseSpd: 132,
    lore: 'Wing-heeled sollerets tuned for ferocious thunderclap leaps.',
    dropSource: 'Dungeon 3 · Tempest Spire Vault (Shards & Rare Drop)',
  },
  // ── Act III · Aetheris Tier 3 Ancient (Red) Gear (LOCKED Lv.105 — Dungeon 4: Crown of Zephyria Citadel) ──
  {
    id: 't3_wpn_zephyria_mage',
    name: 'Crimson Belfry-Choir Astrolabe',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'mage',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 560,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 120,
    lore: 'A crimson gale-forged astrolabe rung with the fallen bell-tones of the upper sky choir.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_off_zephyria_mage',
    name: 'Crimson Belfry-Choir Hymnal',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'mage',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 265,
    baseDef: 165,
    baseHp: 620,
    baseSpd: 0,
    lore: 'Resonant sky-parchments sealed in scarlet wax by the high choir of Halcyon.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_hlm_zephyria_mage',
    name: 'Crimson Belfry-Choir Crown',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'mage',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 245,
    baseHp: 1180,
    baseSpd: 0,
    lore: 'A feathered scarlet coronet attuned to high-altitude storm currents.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_arm_zephyria_mage',
    name: 'Crimson Belfry-Choir Vestments',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'mage',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 340,
    baseHp: 1920,
    baseSpd: 0,
    lore: 'Weightless crimson silk woven with fallen thunder-filaments.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_bts_zephyria_mage',
    name: 'Crimson Belfry-Choir Slippers',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'mage',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 640,
    baseSpd: 145,
    lore: 'Wind-step slippers that skim effortlessly across drifting stone arches.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_wpn_gale_war',
    name: 'Crimson Skysworn Greatsword',
    slot: 'weapon',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'swordsman',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 590,
    baseDef: 0,
    baseHp: 0,
    baseSpd: 112,
    lore: 'A scarlet storm-blade quenched in the upper jetstream above the clouds.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_off_gale_war',
    name: 'Crimson Skysworn Aegis',
    slot: 'offhand',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'swordsman',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 195,
    baseDef: 250,
    baseHp: 780,
    baseSpd: 0,
    lore: 'An interlocking scarlet wing-shield braced to deflect cyclone volleys.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_hlm_gale_war',
    name: 'Crimson Skysworn Greathelm',
    slot: 'helm',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'swordsman',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 285,
    baseHp: 1320,
    baseSpd: 0,
    lore: 'Winged red war-helm worn by the oath-bound Skysworn champions.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_arm_gale_war',
    name: 'Crimson Skysworn Plate',
    slot: 'armor',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'swordsman',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 390,
    baseHp: 2150,
    baseSpd: 0,
    lore: 'Forged from crimson sky-steel that turns lightning aside without weight.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
  {
    id: 't3_bts_gale_war',
    name: 'Crimson Skysworn Greaves',
    slot: 'boots',
    tier: 3,
    act: 'act3',
    rarity: 'ancient',
    classVariant: 'swordsman',
    styleVariant: 20,
    setId: 't3_ancient',
    lockedGearLevel: 105,
    minGearLevel: 105,
    maxGearLevel: 105,
    baseAtk: 0,
    baseDef: 0,
    baseHp: 690,
    baseSpd: 140,
    lore: 'Sky-spur greaves engineered for lightning-fast lunges across floating citadels.',
    dropSource: 'Dungeon 4 · Crown of Zephyria Citadel (Shards & Ultra-Rare Drop)',
  },
];

export interface SubstatPoolDef {
  id: GearSubstatId;
  label: string;
  min: number;
  max: number;
  mythicPlusOnly?: boolean;
  cap?: number;
}

export const SUBSTAT_POOL: SubstatPoolDef[] = [
  { id: 'critRate', label: 'Crit Rate', min: 3, max: 6, cap: SUBSTAT_CAPS.critRate },
  { id: 'critDmg', label: 'Crit DMG', min: 8, max: 18 },
  { id: 'lightGain', label: 'Light Gain', min: 6, max: 14 },
  { id: 'atkPct', label: 'ATK %', min: 4, max: 9, mythicPlusOnly: true },
  { id: 'hpPct', label: 'HP %', min: 5, max: 11, mythicPlusOnly: true },
  { id: 'defPct', label: 'DEF %', min: 5, max: 11, mythicPlusOnly: true },
  { id: 'defPen', label: 'DEF Pen', min: 5, max: 11, mythicPlusOnly: true, cap: SUBSTAT_CAPS.defPen },
  { id: 'skillDmg', label: 'Skill DMG', min: 6, max: 13, mythicPlusOnly: true },
  { id: 'dmgRed', label: 'DMG Red', min: 3, max: 7, mythicPlusOnly: true, cap: SUBSTAT_CAPS.dmgRed },
  { id: 'lifesteal', label: 'Lifesteal', min: 1, max: 3, mythicPlusOnly: true, cap: SUBSTAT_CAPS.lifesteal },
  { id: 'statusResist', label: 'Status Res', min: 7, max: 14, mythicPlusOnly: true, cap: SUBSTAT_CAPS.statusResist },
];

export interface SubstatThemeProfile {
  title: string;
  summary: string;
  themePool: GearSubstatId[];
}

/**
 * Returns dungeon/continent/class-aligned signature substat pool for Mythic+ gear.
 */
export function getSubstatThemeProfile(
  rarity: Rarity,
  setId?: string,
  classVariant: GearClassVariant = 'neutral'
): SubstatThemeProfile | null {
  if (!MYTHIC_PLUS_RARITIES.includes(rarity)) return null;

  if (setId === 't2_mythic_1') {
    if (classVariant === 'swordsman') {
      return {
        title: 'Jade Fault · Geode Fortress',
        summary: 'Slot 1 guarantees defensive/anti-fault plating (DEF %, HP %, DMG Red, Status Res).',
        themePool: ['defPct', 'hpPct', 'dmgRed', 'statusResist'],
      };
    }
    return {
      title: 'Jade Fault · Void-Breaker',
      summary: 'Slot 1 guarantees barrier-piercing resonance (DEF Pen, Skill DMG, Light Gain, ATK %).',
      themePool: ['defPen', 'skillDmg', 'lightGain', 'atkPct'],
    };
  }

  if (setId === 't2_mythic_2') {
    if (classVariant === 'swordsman') {
      return {
        title: 'Sunforge Core · Molten Juggernaut',
        summary: 'Slot 1 guarantees Titan siege sustain (ATK %, Lifesteal, HP %, DEF %).',
        themePool: ['atkPct', 'lifesteal', 'hpPct', 'defPct'],
      };
    }
    return {
      title: 'Sunforge Core · Solar Burst',
      summary: 'Slot 1 guarantees incandescent burst power (ATK %, Crit DMG, Crit Rate, DEF Pen).',
      themePool: ['atkPct', 'critDmg', 'critRate', 'defPen'],
    };
  }

  return {
    title: 'Terravora Mythic Affinity',
    summary: 'Slot 1 prioritizes core Mythic combat scaling.',
    themePool: ['atkPct', 'hpPct', 'defPct', 'defPen', 'critRate', 'critDmg'],
  };
}

/**
 * Determines substat slot count rules.
 * Stronger sets of the same rarity (e.g. t2_mythic_2 vs t2_mythic_1) roll higher max-line odds.
 */
export function getSubstatSlotSpec(
  rarity: Rarity,
  setId?: string
): { min: number; max: number; highChance: number } {
  if (!LEGENDARY_PLUS_RARITIES.includes(rarity)) {
    return { min: 0, max: 0, highChance: 0 };
  }
  if (rarity === 'legendary') {
    return { min: 1, max: 1, highChance: 0 };
  }
  const isUpperSetInTier = Boolean(
    setId && (setId.endsWith('_2') || setId.endsWith('_3') || setId === 't2_mythic_2')
  );
  if (rarity === 'mythic') {
    return {
      min: 2,
      max: 3,
      highChance: isUpperSetInTier ? 0.7 : 0.3,
    };
  }
  if (rarity === 'ancient') {
    return {
      min: 3,
      max: 4,
      highChance: isUpperSetInTier ? 0.7 : 0.3,
    };
  }
  return { min: 4, max: 4, highChance: 1 };
}

function rollSubstatCount(rarity: Rarity, setId?: string): number {
  const spec = getSubstatSlotSpec(rarity, setId);
  if (spec.min >= spec.max) return spec.min;
  return Math.random() < spec.highChance ? spec.max : spec.min;
}

function getRaritySubstatScale(rarity: Rarity): number {
  return rarity === 'immortal'
    ? 1.8
    : rarity === 'divine'
    ? 1.5
    : rarity === 'ancient'
    ? 1.3
    : rarity === 'mythic'
    ? 1.15
    : 1;
}

function rollSingleSubstat(def: SubstatPoolDef, rarScale: number): GearSubstat {
  const val = Math.max(
    1,
    Math.round((def.min + Math.random() * (def.max - def.min)) * rarScale)
  );
  return { id: def.id, label: def.label, value: val };
}

function rollSubstats(
  rarity: Rarity,
  setId?: string,
  classVariant: GearClassVariant = 'neutral',
  forcedCount?: number,
  lockedSubstat?: GearSubstat
): GearSubstat[] | undefined {
  if (!LEGENDARY_PLUS_RARITIES.includes(rarity)) return undefined;

  const isMythicPlus = MYTHIC_PLUS_RARITIES.includes(rarity);
  const eligiblePool = isMythicPlus
    ? SUBSTAT_POOL
    : SUBSTAT_POOL.filter((entry) => !entry.mythicPlusOnly);

  const spec = getSubstatSlotSpec(rarity, setId);
  const count = Math.max(
    spec.min,
    Math.min(eligiblePool.length, forcedCount ?? rollSubstatCount(rarity, setId))
  );
  const rarScale = getRaritySubstatScale(rarity);

  const result: GearSubstat[] = [];
  const usedIds = new Set<GearSubstatId>();

  if (lockedSubstat && isMythicPlus) {
    result.push({ ...lockedSubstat });
    usedIds.add(lockedSubstat.id);
  }

  // Slot 1 (or first unlocked slot) guarantees a Dungeon + Class Theme stat on Mythic+
  const theme = getSubstatThemeProfile(rarity, setId, classVariant);
  if (theme && result.length < count) {
    const themeCandidates = eligiblePool.filter(
      (e) => theme.themePool.includes(e.id) && !usedIds.has(e.id)
    );
    if (themeCandidates.length > 0) {
      const pick = themeCandidates[Math.floor(Math.random() * themeCandidates.length)];
      result.push(rollSingleSubstat(pick, rarScale));
      usedIds.add(pick.id);
    }
  }

  const remainingCandidates = eligiblePool
    .filter((e) => !usedIds.has(e.id))
    .sort(() => Math.random() - 0.5);

  for (const def of remainingCandidates) {
    if (result.length >= count) break;
    result.push(rollSingleSubstat(def, rarScale));
    usedIds.add(def.id);
  }

  return result;
}

export const SUBSTAT_REROLL_TOKEN_COST = 1;
export const SUBSTAT_REROLL_GOLD_COST = 120;
export const SUBSTAT_LOCK_TOKEN_COST = 1;
export const SUBSTAT_LOCKED_REROLL_GOLD_COST = 250;

export function rerollGearSubstats(
  item: GearItem,
  lockedSubstatId?: GearSubstatId
): GearItem {
  const isMythicPlus = MYTHIC_PLUS_RARITIES.includes(item.rarity);
  const lockedSub =
    isMythicPlus && lockedSubstatId
      ? item.substats?.find((s) => s.id === lockedSubstatId)
      : undefined;
  const spec = getSubstatSlotSpec(item.rarity, item.setId);
  // Preserve rolled slot count so a 3-line Mythic never downgrades to 2 lines on reroll
  const preserveCount = Math.max(spec.min, item.substats?.length ?? 0) || undefined;
  const nextSubs = rollSubstats(
    item.rarity,
    item.setId,
    item.classVariant,
    preserveCount,
    lockedSub
  );
  if (!nextSubs) return item;
  return {
    ...item,
    substats: nextSubs,
  };
}

export function rollGearLevelForEntry(
  entry: GearCatalogEntry,
  targetLevelHint?: number
): number {
  if (typeof entry.lockedGearLevel === 'number') {
    return entry.lockedGearLevel;
  }
  const minLv = entry.minGearLevel;
  const maxLv = entry.maxGearLevel;
  if (minLv >= maxLv) return minLv;
  if (typeof targetLevelHint === 'number' && Number.isFinite(targetLevelHint)) {
    const jitter = Math.floor(Math.random() * 5) - 2; // -2..+2
    return Math.max(minLv, Math.min(maxLv, Math.round(targetLevelHint + jitter)));
  }
  if (entry.tier === 3) {
    const exponent =
      entry.rarity === 'epic'
        ? 3.2
        : entry.rarity === 'legendary'
        ? 2.4
        : entry.rarity === 'mythic'
        ? 1.5
        : 1.15;
    return minLv + Math.floor(Math.pow(Math.random(), exponent) * (maxLv - minLv + 1));
  }
  return minLv + Math.floor(Math.random() * (maxLv - minLv + 1));
}

export function createGearFromEntry(
  entry: GearCatalogEntry,
  targetLevelHint?: number
): GearItem {
  const gearLevel = rollGearLevelForEntry(entry, targetLevelHint);
  return {
    uid: `${entry.id}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    templateId: entry.id,
    name: entry.name,
    slot: entry.slot,
    tier: entry.tier,
    rarity: entry.rarity,
    classVariant: entry.classVariant,
    gearLevel,
    levelLocked: typeof entry.lockedGearLevel === 'number',
    setId: entry.setId,
    baseAtk: entry.baseAtk,
    baseDef: entry.baseDef,
    baseHp: entry.baseHp,
    baseSpd: entry.baseSpd,
    substats: rollSubstats(entry.rarity, entry.setId, entry.classVariant),
    styleVariant: entry.styleVariant,
  };
}

export function migrateLegacyGearItem(item: GearItem): GearItem {
  const normalizedRarity: Rarity =
    (item.rarity as string) === 'unknown' ? 'immortal' : item.rarity;
  const entry =
    GEAR_CATALOG.find((e) => e.id === item.templateId) ??
    GEAR_CATALOG.find(
      (e) =>
        e.tier === (item.tier ?? 0) &&
        e.slot === item.slot &&
        e.rarity === normalizedRarity &&
        e.classVariant === item.classVariant
    );
  const resolvedLevel =
    typeof item.gearLevel === 'number' && Number.isFinite(item.gearLevel)
      ? typeof entry?.lockedGearLevel === 'number'
        ? entry.lockedGearLevel
        : entry
        ? Math.max(entry.minGearLevel, Math.min(entry.maxGearLevel, Math.round(item.gearLevel)))
        : Math.max(1, Math.round(item.gearLevel))
      : entry
      ? typeof entry.lockedGearLevel === 'number'
        ? entry.lockedGearLevel
        : Math.round((entry.minGearLevel + entry.maxGearLevel) / 2)
      : (item.tier ?? 0) === 0
      ? 8
      : (item.tier ?? 0) === 1
      ? normalizedRarity === 'legendary'
        ? 30
        : 20
      : 45;

  const migratedGems =
    item.slot === 'weapon' && Array.isArray(item.gems)
      ? item.gems
          .map((g) => normalizeGemToken(g) ?? '')
          .slice(0, getWeaponGemSocketCount(normalizedRarity))
      : undefined;

  const migratedSetId =
    item.setId === 't3_mythic' ? 't3_mythic_1' : item.setId ?? entry?.setId;
  return {
    ...item,
    rarity: normalizedRarity,
    gems: migratedGems,
    gearLevel: resolvedLevel,
    levelLocked:
      item.levelLocked ?? (typeof entry?.lockedGearLevel === 'number' || (item.tier === 1 && normalizedRarity === 'legendary')),
    setId: migratedSetId,
  };
}

export function createGearItem(
  slot: EquipSlot,
  rarity: Rarity,
  _enhanceLevel = 1,
  classVariant: GearClassVariant = 'neutral',
  tier = 0,
  targetLevelHint?: number,
  setId?: string
): GearItem {
  const match =
    GEAR_CATALOG.find(
      (e) =>
        e.tier === tier &&
        e.slot === slot &&
        e.rarity === rarity &&
        e.classVariant === classVariant &&
        (!setId || e.setId === setId)
    ) ??
    GEAR_CATALOG.find(
      (e) =>
        e.tier === tier &&
        e.slot === slot &&
        e.rarity === rarity &&
        (!setId || e.setId === setId)
    ) ??
    GEAR_CATALOG.find(
      (e) => e.tier === tier && e.slot === slot && e.rarity === rarity
    ) ??
    GEAR_CATALOG.find(
      (e) => e.tier === tier && e.slot === slot && e.classVariant === classVariant
    ) ??
    GEAR_CATALOG.find((e) => e.tier === tier && e.slot === slot) ??
    GEAR_CATALOG.find((e) => e.slot === slot)!;

  const resolvedHint =
    tier === 3
      ? Math.max(75, Math.min(105, targetLevelHint ?? 75))
      : targetLevelHint;
  const created = createGearFromEntry(match, resolvedHint);
  if (!created.setId && match.tier === 1) {
    created.setId =
      match.rarity === 'legendary'
        ? 't1_leg'
        : match.rarity === 'epic'
        ? 't1_epic'
        : match.rarity === 'rare'
        ? 't1_rare'
        : undefined;
  }
  return created;
}

/**
 * Rolls a rarity from the given loot table and selects a matching non-archived item.
 */
export function rollLootFromTable(
  lootTable: Rarity[],
  slot: EquipSlot,
  _enhanceLevel = 1,
  preferredClass?: HeroClassId,
  tier = 0,
  targetLevelHint?: number
): GearItem {
  const idxRoll = Math.random();
  let rarity = lootTable[0];
  if (lootTable.length === 3) {
    rarity = idxRoll > 0.8 ? lootTable[2] : idxRoll > 0.44 ? lootTable[1] : lootTable[0];
  } else if (lootTable.length >= 4) {
    const t = Math.floor(Math.pow(idxRoll, 1.45) * lootTable.length);
    rarity = lootTable[Math.min(lootTable.length - 1, t)];
  } else if (lootTable.length === 2) {
    rarity = idxRoll > 0.68 ? lootTable[1] : lootTable[0];
  }

  const candidates = GEAR_CATALOG.filter(
    (e) => !e.legacyArchived && e.tier === tier && e.slot === slot && e.rarity === rarity
  );
  if (candidates.length === 0) {
    return createGearItem(slot, rarity, 1, preferredClass ?? 'neutral', tier, targetLevelHint);
  }
  if (candidates.length === 1) {
    return createGearFromEntry(candidates[0], targetLevelHint);
  }
  if (preferredClass && Math.random() < 0.68) {
    const classMatch = candidates.find((c) => c.classVariant === preferredClass);
    if (classMatch) return createGearFromEntry(classMatch, targetLevelHint);
  }
  return createGearFromEntry(
    candidates[Math.floor(Math.random() * candidates.length)],
    targetLevelHint
  );
}

export function getTerravoraTargetLevelFromEnemyLevel(
  enemyLevel: number,
  isBoss = false
): number {
  const base = Math.round(Math.max(31, enemyLevel) + (isBoss ? 2 : 0));
  return Math.max(31, Math.min(74, base));
}

export function getTerravoraTargetLevelFromCp(
  recommendedCp: number,
  isBoss = false
): number {
  const p = Math.max(0, Math.min(1, (recommendedCp - 40000) / (350000 - 40000)));
  const base = Math.round(32 + p * 40 + (isBoss ? 2 : 0));
  return Math.max(31, Math.min(74, base));
}

/**
 * Terravora open-world / Story / Deep Mines drop table (Level-driven):
 * - Lv. 31–44 (1st ~1/3: II-1..II-8 or Mines Sub-1..35): Rare, Epic, and Legendary Set 1 (Lv.38-52).
 * - Lv. 45–52 (Middle bridge: II-9..II-12 or Mines Sub-36..44): Rare and Epic.
 * - Lv. 53–75 (2nd Half: II-13..II-25, Outposts, Cities, Mines Sub-45..100): Rare, Epic, and Legendary Set 2 (Lv.54-72).
 * - NEVER drops Mythic Sets 1 or 2 (Dungeon 2 & Dungeon 3 exclusives).
 */
export function rollTerravoraCampaignGear(params: {
  slot?: EquipSlot;
  heroClass: HeroClassId;
  enemyLevel?: number;
  recommendedCp?: number;
  terraStepIndex?: number;
  minesSubFloor?: number;
  isBoss?: boolean;
}): GearItem {
  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const slot = params.slot ?? slots[Math.floor(Math.random() * slots.length)];
  const resolvedEnemyLv =
    params.enemyLevel ??
    (params.minesSubFloor
      ? Math.max(32, Math.min(75, Math.round(32 + ((params.minesSubFloor - 1) / 99) * 43)))
      : inferEnemyLevelFromPower(params.recommendedCp ?? 40000));
  const targetLv = params.minesSubFloor
    ? Math.max(
        31,
        Math.min(74, Math.round(31 + ((params.minesSubFloor - 1) / 99) * 43))
      )
    : getTerravoraTargetLevelFromEnemyLevel(resolvedEnemyLv, params.isBoss);

  const inFirstThird =
    params.minesSubFloor !== undefined
      ? params.minesSubFloor <= 35
      : params.terraStepIndex !== undefined
      ? params.terraStepIndex <= 7
      : resolvedEnemyLv <= 44;

  const inSecondHalf =
    params.minesSubFloor !== undefined
      ? params.minesSubFloor >= 45
      : params.terraStepIndex !== undefined
      ? params.terraStepIndex >= 12
      : resolvedEnemyLv >= 53;

  const r = Math.random();
  let desiredRarity: 'rare' | 'epic' | 'legendary' = 'rare';
  let setId = 't2_rare';

  if (inFirstThird) {
    const legChance = params.isBoss ? 0.28 : 0.12;
    const epicChance = resolvedEnemyLv >= 34 || (params.minesSubFloor ?? 0) >= 12 ? 0.36 : 0.22;
    if (r < legChance) {
      desiredRarity = 'legendary';
      setId = 't2_leg_1';
    } else if (r < legChance + epicChance) {
      desiredRarity = 'epic';
      setId = 't2_epic';
    }
  } else if (inSecondHalf) {
    const legChance = params.isBoss ? 0.36 : 0.18;
    const epicChance = 0.42;
    if (r < legChance) {
      desiredRarity = 'legendary';
      setId = 't2_leg_2';
    } else if (r < legChance + epicChance) {
      desiredRarity = 'epic';
      setId = 't2_epic';
    }
  } else {
    if (r < (params.isBoss ? 0.55 : 0.4)) {
      desiredRarity = 'epic';
      setId = 't2_epic';
    }
  }

  const preferredClass: GearClassVariant =
    desiredRarity === 'legendary'
      ? Math.random() < 0.72
        ? params.heroClass
        : params.heroClass === 'mage'
        ? 'swordsman'
        : 'mage'
      : 'neutral';

  return createGearItem(slot, desiredRarity, 1, preferredClass, 2, targetLv, setId);
}

/**
 * Returns the named gear set label for Act II Terravora sets.
 */
export function getTerravoraSetDisplayName(
  setId: string,
  heroClass?: HeroClassId
): string {
  switch (setId) {
    case 't2_rare':
      return 'Ochre Sandstone';
    case 't2_epic':
      return 'Ironvein';
    case 't2_leg_1':
      return heroClass === 'mage'
        ? 'Solar Oracle'
        : heroClass === 'swordsman'
        ? 'Khepri Phalanx'
        : 'Solar Oracle / Khepri Phalanx';
    case 't2_leg_2':
      return heroClass === 'mage'
        ? 'Verdant Ley-Weaver'
        : heroClass === 'swordsman'
        ? 'Tecton Marshal'
        : 'Verdant Ley-Weaver / Tecton Marshal';
    case 't2_mythic_1':
      return heroClass === 'mage'
        ? 'Astral-Geode'
        : heroClass === 'swordsman'
        ? 'Slag-Monarch'
        : 'Astral-Geode / Slag-Monarch';
    case 't2_mythic_2':
      return heroClass === 'mage'
        ? 'Helion Eclipse'
        : heroClass === 'swordsman'
        ? 'Solkar Colossus'
        : 'Helion Eclipse / Solkar Colossus';
    default:
      return 'Terravora Set';
  }
}

export const GEAR_SHARD_CRAFT_COST = 100;

export interface GearSetDef {
  setId: string;
  name: string;
  swordsmanName?: string;
  mageName?: string;
  tier: 1 | 2 | 3;
  actLabel: string;
  rarity: 'rare' | 'epic' | 'legendary' | 'mythic' | 'ancient';
  hasClassVariants: boolean;
  levelRangeLabel: string;
  targetLevel: number;
  sourceDungeons: DungeonId[];
  sourceLabel: string;
  isLateAct2: boolean;
  isBestDungeonSet?: boolean;
  accentHex: string;
}

export const GEAR_SET_CATALOG: GearSetDef[] = [
  {
    setId: 't1_rare',
    name: 'Tempest Set',
    tier: 1,
    actLabel: 'Pelagos (Act I)',
    rarity: 'rare',
    hasClassVariants: false,
    levelRangeLabel: 'Lv.12–26',
    targetLevel: 20,
    sourceDungeons: ['frostcrown'],
    sourceLabel: 'Frostcrown Spire',
    isLateAct2: false,
    accentHex: '#38BDF8',
  },
  {
    setId: 't1_epic',
    name: 'Solstice / Tide-Star',
    swordsmanName: 'Solstice Set',
    mageName: 'Tide-Star Set',
    tier: 1,
    actLabel: 'Pelagos (Act I)',
    rarity: 'epic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.18–28',
    targetLevel: 24,
    sourceDungeons: ['frostcrown'],
    sourceLabel: 'Frostcrown Spire',
    isLateAct2: false,
    accentHex: '#C084FC',
  },
  {
    setId: 't1_leg',
    name: 'Sovereign / Celestial',
    swordsmanName: 'Sovereign Dawn Set',
    mageName: 'Celestial Star Set',
    tier: 1,
    actLabel: 'Pelagos (Act I)',
    rarity: 'legendary',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.30 Locked',
    targetLevel: 30,
    sourceDungeons: ['frostcrown'],
    sourceLabel: 'Frostcrown Spire',
    isLateAct2: false,
    isBestDungeonSet: true,
    accentHex: '#FB923C',
  },
  {
    setId: 't2_epic',
    name: 'Ironvein Set',
    tier: 2,
    actLabel: 'Terravora (Act II)',
    rarity: 'epic',
    hasClassVariants: false,
    levelRangeLabel: 'Lv.38–74',
    targetLevel: 54,
    sourceDungeons: ['sun_pyramid', 'jade_fault_sanctum', 'obsidian_sunforge_core'],
    sourceLabel: 'All Terravora Dungeons',
    isLateAct2: false,
    accentHex: '#C084FC',
  },
  {
    setId: 't2_leg_1',
    name: 'Khepri Phalanx / Solar Oracle',
    swordsmanName: 'Khepri Phalanx',
    mageName: 'Solar Oracle',
    tier: 2,
    actLabel: 'Early Terravora (Act II)',
    rarity: 'legendary',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.38–52',
    targetLevel: 46,
    sourceDungeons: ['sun_pyramid'],
    sourceLabel: 'Great Sun-Stone Pyramid',
    isLateAct2: false,
    isBestDungeonSet: true,
    accentHex: '#FB923C',
  },
  {
    setId: 't2_leg_2',
    name: 'Tecton Marshal / Verdant Ley-Weaver',
    swordsmanName: 'Tecton Marshal',
    mageName: 'Verdant Ley-Weaver',
    tier: 2,
    actLabel: 'Late Terravora (Act II Late)',
    rarity: 'legendary',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.54–72',
    targetLevel: 64,
    sourceDungeons: ['jade_fault_sanctum', 'obsidian_sunforge_core'],
    sourceLabel: 'Jade Sanctum & Sunforge Core',
    isLateAct2: true,
    accentHex: '#F97316',
  },
  {
    setId: 't2_mythic_1',
    name: 'Slag-Monarch / Astral-Geode',
    swordsmanName: 'Slag-Monarch Set',
    mageName: 'Astral-Geode Set',
    tier: 2,
    actLabel: 'Late Terravora (Act II Late)',
    rarity: 'mythic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.60 Locked',
    targetLevel: 60,
    sourceDungeons: ['jade_fault_sanctum'],
    sourceLabel: 'Jade Fault Sanctum',
    isLateAct2: true,
    isBestDungeonSet: true,
    accentHex: '#F43F5E',
  },
  {
    setId: 't2_mythic_2',
    name: 'Solkar Colossus / Helion Eclipse',
    swordsmanName: 'Solkar Colossus Set',
    mageName: 'Helion Eclipse Set',
    tier: 2,
    actLabel: 'Late Terravora (Act II Late)',
    rarity: 'mythic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.75 MAX',
    targetLevel: 75,
    sourceDungeons: ['obsidian_sunforge_core'],
    sourceLabel: 'Obsidian Sunforge Core',
    isLateAct2: true,
    isBestDungeonSet: true,
    accentHex: '#E11D48',
  },
  {
    setId: 't3_epic',
    name: 'Windiron / Cloudweave',
    swordsmanName: 'Windiron Set',
    mageName: 'Cloudweave Set',
    tier: 3,
    actLabel: 'Aetheris Sky-Archipelago (Act III)',
    rarity: 'epic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.75–105',
    targetLevel: 84,
    sourceDungeons: [],
    sourceLabel: 'Aetheris Islands · Sea-Cities & Outposts',
    isLateAct2: false,
    isBestDungeonSet: false,
    accentHex: '#A855F7',
  },
  {
    setId: 't3_leg',
    name: 'Skybreaker / Halcyon',
    swordsmanName: 'Skybreaker Set',
    mageName: 'Halcyon Set',
    tier: 3,
    actLabel: 'Aetheris Sky-Archipelago (Act III)',
    rarity: 'legendary',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.75–105',
    targetLevel: 92,
    sourceDungeons: [],
    sourceLabel: 'Aetheris Citadels · Sea-Cities & Sky Outposts',
    isLateAct2: false,
    isBestDungeonSet: false,
    accentHex: '#F59E0B',
  },
  {
    setId: 't3_mythic_1',
    name: 'Brass-Ring Vanguard / Orrery Sage',
    swordsmanName: 'Brass-Ring Vanguard Set',
    mageName: 'Orrery Sage Set',
    tier: 3,
    actLabel: 'Aetheris Sky-Archipelago (Act III · Dungeon 1)',
    rarity: 'mythic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.85 LOCKED',
    targetLevel: 85,
    sourceDungeons: ['aether_cloudspire'],
    sourceLabel: 'Dungeon 1 · Cloudspire Astrolabe',
    isLateAct2: false,
    isBestDungeonSet: true,
    accentHex: '#38BDF8',
  },
  {
    setId: 't3_mythic_2',
    name: 'Noonlight Aegis / Sun-Prism Canticle',
    swordsmanName: 'Noonlight Aegis Set',
    mageName: 'Sun-Prism Canticle Set',
    tier: 3,
    actLabel: 'Aetheris Sky-Archipelago (Act III · Dungeon 2)',
    rarity: 'mythic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.90 LOCKED',
    targetLevel: 90,
    sourceDungeons: ['aether_solaris'],
    sourceLabel: 'Dungeon 2 · Solaris Sky-Sanctum',
    isLateAct2: false,
    isBestDungeonSet: true,
    accentHex: '#F59E0B',
  },
  {
    setId: 't3_mythic_3',
    name: 'Malachai Seraph / Cyclonic Arcanum',
    swordsmanName: 'Malachai Seraph Set',
    mageName: 'Cyclonic Arcanum Set',
    tier: 3,
    actLabel: 'Aetheris Sky-Archipelago (Act III · Dungeon 3)',
    rarity: 'mythic',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.95 LOCKED',
    targetLevel: 95,
    sourceDungeons: ['aether_tempest'],
    sourceLabel: 'Dungeon 3 · Tempest Spire Vault',
    isLateAct2: false,
    isBestDungeonSet: true,
    accentHex: '#A855F7',
  },
  {
    setId: 't3_ancient',
    name: 'Crimson Skysworn / Belfry-Choir',
    swordsmanName: 'Crimson Skysworn Set',
    mageName: 'Crimson Belfry-Choir Set',
    tier: 3,
    actLabel: 'Aetheris Sky-Archipelago (Act III · Dungeon 4)',
    rarity: 'ancient',
    hasClassVariants: true,
    levelRangeLabel: 'Lv.105 LOCKED',
    targetLevel: 105,
    sourceDungeons: ['aether_zephyria'],
    sourceLabel: 'Dungeon 4 · Crown of Zephyria Citadel',
    isLateAct2: false,
    isBestDungeonSet: true,
    accentHex: '#EF4444',
  },
];

export function getBestDungeonSetId(dungeonId: DungeonId): string {
  if (dungeonId === 'frostcrown') return 't1_leg';
  if (dungeonId === 'sun_pyramid') return 't2_leg_1';
  if (dungeonId === 'jade_fault_sanctum') return 't2_mythic_1';
  if (dungeonId === 'obsidian_sunforge_core') return 't2_mythic_2';
  if (dungeonId === 'aether_cloudspire') return 't3_mythic_1';
  if (dungeonId === 'aether_solaris') return 't3_mythic_2';
  if (dungeonId === 'aether_tempest') return 't3_mythic_3';
  return 't3_ancient';
}

export function getGearSetDef(setId: string): GearSetDef | undefined {
  return GEAR_SET_CATALOG.find((s) => s.setId === setId);
}

export function getGearSetDisplayName(
  setId: string,
  heroClass?: HeroClassId
): string {
  const def = getGearSetDef(setId);
  if (!def) return getTerravoraSetDisplayName(setId, heroClass);
  if (heroClass === 'swordsman' && def.swordsmanName) return def.swordsmanName;
  if (heroClass === 'mage' && def.mageName) return def.mageName;
  return def.name;
}

export function findCatalogEntryForSet(
  setId: string,
  slot: EquipSlot,
  classVariant: GearClassVariant
): GearCatalogEntry | undefined {
  const def = getGearSetDef(setId);
  if (!def) return undefined;
  if (def.tier === 1) {
    return (
      GEAR_CATALOG.find(
        (e) =>
          !e.legacyArchived &&
          e.tier === 1 &&
          e.slot === slot &&
          e.rarity === def.rarity &&
          e.classVariant === (def.hasClassVariants ? classVariant : 'neutral')
      ) ??
      GEAR_CATALOG.find(
        (e) => !e.legacyArchived && e.tier === 1 && e.slot === slot && e.rarity === def.rarity
      )
    );
  }
  return (
    GEAR_CATALOG.find(
      (e) =>
        e.tier === def.tier &&
        e.slot === slot &&
        e.setId === setId &&
        e.classVariant === (def.hasClassVariants ? classVariant : 'neutral')
    ) ?? GEAR_CATALOG.find((e) => e.tier === def.tier && e.slot === slot && e.setId === setId)
  );
}

export function createGearItemFromSet(
  setId: string,
  slot: EquipSlot,
  preferredClass: HeroClassId
): GearItem | null {
  const def = getGearSetDef(setId);
  if (!def) return null;
  const variant: GearClassVariant = def.hasClassVariants ? preferredClass : 'neutral';
  const item = createGearItem(slot, def.rarity, 1, variant, def.tier, def.targetLevel, setId);
  item.setId = setId;
  return item;
}

export function isAct1FinaleCleared(state: Pick<GameState, 'act1FinaleClaimed' | 'terravoraUnlocked' | 'reclaimedContinents' | 'highestStage'>): boolean {
  return Boolean(
    state.act1FinaleClaimed ||
      state.terravoraUnlocked ||
      state.reclaimedContinents?.includes('water') ||
      (state.highestStage ?? 1) > 56
  );
}

export { isAuctionTradeableGear } from './auctionTradeRules';

/**
 * Terravora Dungeon gear roller (NO Rare drops — Epic, Legendary & Mythic only):
 * - D1 (sun_pyramid): Ironvein (Epic) + Solar Oracle / Khepri Phalanx (Legendary, Lv.38-52).
 * - D2 (jade_fault_sanctum): Ironvein (Epic) + Verdant Ley-Weaver / Tecton Marshal (Legendary) + Astral-Geode / Slag-Monarch (Mythic Lv.60).
 * - D3 (obsidian_sunforge_core): Ironvein (Epic) + Verdant Ley-Weaver / Tecton Marshal (Legendary) + Helion Eclipse / Solkar Colossus (Mythic Lv.75 MAX).
 */
export function rollTerravoraDungeonGear(params: {
  dungeonId: 'sun_pyramid' | 'jade_fault_sanctum' | 'obsidian_sunforge_core';
  rarity: 'rare' | 'epic' | 'legendary' | 'mythic';
  heroClass: HeroClassId;
  slot?: EquipSlot;
  targetLevel?: number;
}): GearItem {
  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const slot = params.slot ?? slots[Math.floor(Math.random() * slots.length)];

  // Act II Dungeons never drop Rare gear; upgrade any 'rare' input to 'epic'.
  let actualRarity: 'epic' | 'legendary' | 'mythic' =
    params.rarity === 'rare' ? 'epic' : params.rarity;
  let setId = 't2_epic';
  let defaultLv = 46;

  if (params.dungeonId === 'sun_pyramid') {
    defaultLv = 46;
    if (actualRarity === 'mythic' || actualRarity === 'legendary') {
      actualRarity = 'legendary';
      setId = 't2_leg_1';
    } else {
      actualRarity = 'epic';
      setId = 't2_epic';
    }
  } else if (params.dungeonId === 'jade_fault_sanctum') {
    defaultLv = 58;
    if (actualRarity === 'mythic') {
      setId = 't2_mythic_1';
    } else if (actualRarity === 'legendary') {
      setId = 't2_leg_2';
    } else {
      actualRarity = 'epic';
      setId = 't2_epic';
    }
  } else {
    defaultLv = 70;
    if (actualRarity === 'mythic') {
      setId = 't2_mythic_2';
    } else if (actualRarity === 'legendary') {
      setId = 't2_leg_2';
    } else {
      actualRarity = 'epic';
      setId = 't2_epic';
    }
  }

  const classVariant: GearClassVariant =
    actualRarity === 'legendary' || actualRarity === 'mythic'
      ? Math.random() < 0.78
        ? params.heroClass
        : params.heroClass === 'mage'
        ? 'swordsman'
        : 'mage'
      : 'neutral';

  return createGearItem(
    slot,
    actualRarity,
    1,
    classVariant,
    2,
    params.targetLevel ?? defaultLv,
    setId
  );
}

/**
 * Act III (Aetheris) Dungeon whole-gear roller (STRICTLY level-locked):
 * - D1 (aether_cloudspire): Mythic Set I (t3_mythic_1), ALWAYS Lv.85
 * - D2 (aether_solaris): Mythic Set II (t3_mythic_2), ALWAYS Lv.90
 * - D3 (aether_tempest): Mythic Set III (t3_mythic_3), ALWAYS Lv.95
 * - D4 (aether_zephyria): Ancient Set (t3_ancient), ALWAYS Lv.105
 */
export function rollAetherisDungeonGear(params: {
  dungeonId: 'aether_cloudspire' | 'aether_solaris' | 'aether_tempest' | 'aether_zephyria';
  heroClass: HeroClassId;
  slot?: EquipSlot;
}): GearItem {
  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const slot = params.slot ?? slots[Math.floor(Math.random() * slots.length)];
  const classVariant: GearClassVariant =
    Math.random() < 0.8
      ? params.heroClass
      : params.heroClass === 'mage'
      ? 'swordsman'
      : 'mage';

  if (params.dungeonId === 'aether_cloudspire') {
    return createGearItem(slot, 'mythic', 1, classVariant, 3, 85, 't3_mythic_1');
  }
  if (params.dungeonId === 'aether_solaris') {
    return createGearItem(slot, 'mythic', 1, classVariant, 3, 90, 't3_mythic_2');
  }
  if (params.dungeonId === 'aether_tempest') {
    return createGearItem(slot, 'mythic', 1, classVariant, 3, 95, 't3_mythic_3');
  }
  return createGearItem(slot, 'ancient', 1, classVariant, 3, 105, 't3_ancient');
}


export function canEquipGear(item: GearItem, heroClass: HeroClassId): boolean {
  return item.classVariant === 'neutral' || item.classVariant === heroClass;
}

export function getSlotResonanceMult(slotLevel = 1): number {
  const safeLv = Math.max(0, slotLevel);
  if (safeLv <= 30) {
    return 1 + Math.floor(safeLv / 10) * 0.14;
  }
  return 1.42 + Math.floor((safeLv - 30) / 10) * 0.14;
}

export function getTierGearScale(tier = 0): number {
  if (tier <= 0) return 1.0;
  if (tier >= 3) return 1.14;
  return 1.08;
}

export function getGearLevelScale(gearLevel?: number, tier = 0): number {
  const fallbackLv = tier <= 0 ? 8 : tier === 1 ? 24 : tier >= 3 ? 90 : 45;
  const maxLv = tier >= 3 ? 105 : 75;
  const lv = Math.max(1, Math.min(maxLv, Math.round(gearLevel ?? fallbackLv)));
  if (tier <= 0) {
    return 0.88 + Math.max(0, lv - 1) * 0.012;
  }
  if (tier === 1) {
    return 0.86 + Math.max(0, lv - 12) * 0.012;
  }
  if (tier >= 3) {
    // Act III Aetheris (Lv.75–105): flattened (+10.2% across 30 levels) so Lv.105 of any rarity stays strictly below Lv.75 of the next rarity across all slots.
    return 1.32 + Math.max(0, lv - 75) * 0.0045;
  }
  // Act II Terravora (Lv.31-75): balanced so Act II max total CP sits cleanly within 500K-750K
  return 0.90 + Math.max(0, lv - 31) * 0.0175;
}

export function getGearStats(item: GearItem, slotLevel = 1) {
  const safeSlotLv = Math.max(1, slotLevel);
  const linearScale =
    safeSlotLv <= 30
      ? 1 + (safeSlotLv - 1) * 0.125
      : safeSlotLv <= 75
      ? 4.625 + (safeSlotLv - 30) * 0.082
      : 8.315 + (safeSlotLv - 75) * 0.085;
  const scale =
    linearScale *
    getSlotResonanceMult(safeSlotLv) *
    getTierGearScale(item.tier ?? 0) *
    getGearLevelScale(item.gearLevel, item.tier ?? 0);
  return {
    atk: item.baseAtk > 0 ? Math.round(item.baseAtk * scale) : 0,
    def: item.baseDef > 0 ? Math.round(item.baseDef * scale) : 0,
    hp: item.baseHp > 0 ? Math.round(item.baseHp * scale) : 0,
    spd: item.baseSpd > 0 ? Math.round(item.baseSpd * scale) : 0,
  };
}

export function getGearPower(
  item: GearItem,
  activeClass: HeroClassId,
  slotLevel = 15
): number {
  if (!canEquipGear(item, activeClass)) return -1;
  const s = getGearStats(item, slotLevel);
  const w = HERO_CLASSES[activeClass]?.statWeights ?? HERO_CLASSES.mage.statWeights;
  const matchBonus = item.classVariant === activeClass ? 1.08 : 1;
  const tierWeight = (item.tier ?? 0) >= 2 ? 1.55 : 1;
  const subBonus = (item.substats ?? []).reduce((sum, sub) => {
    if (sub.id === 'critRate') return sum + sub.value * 4.5 * tierWeight;
    if (sub.id === 'critDmg') return sum + sub.value * 1.6 * tierWeight;
    if (sub.id === 'atkPct') return sum + sub.value * 48 * tierWeight;
    if (sub.id === 'hpPct') return sum + sub.value * 40 * tierWeight;
    if (sub.id === 'defPct') return sum + sub.value * 36 * tierWeight;
    if (sub.id === 'defPen') return sum + sub.value * 34 * tierWeight;
    if (sub.id === 'skillDmg') return sum + sub.value * 28 * tierWeight;
    if (sub.id === 'dmgRed') return sum + sub.value * 44 * tierWeight;
    if (sub.id === 'lifesteal') return sum + sub.value * 54 * tierWeight;
    if (sub.id === 'statusResist') return sum + sub.value * 16 * tierWeight;
    return sum + sub.value * 1.8 * tierWeight;
  }, 0);
  return (
    (s.atk * w.atk * 3.1 +
      s.def * w.def * 2.4 +
      s.hp * w.hp * 0.48 +
      s.spd * w.spd * 1.8) *
      matchBonus +
    subBonus
  );
}

export function autoEquipBestGear(state: GameState): {
  nextState: GameState;
  changedCount: number;
} {
  const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
  const nextEquipped = { ...state.equipped };
  let pool = [...state.inventory];
  let changedCount = 0;

  const nextGemBag: Record<string, number> = { ...(state.gemBag ?? {}) };
  slots.forEach((slot) => {
    const current = nextEquipped[slot];
    const slotLv = state.slotLevels?.[slot] ?? 1;
    const candidates = pool.filter(
      (g) => g.slot === slot && canEquipGear(g, state.heroClass)
    );
    if (candidates.length === 0) return;

    let best: GearItem | null = current && canEquipGear(current, state.heroClass) ? current : null;
    let bestScore = best ? getGearPower(best, state.heroClass, slotLv) : 0;

    candidates.forEach((cand) => {
      const score = getGearPower(cand, state.heroClass, slotLv);
      if (score > bestScore + 0.5) {
        best = cand;
        bestScore = score;
      }
    });

    if (best && (!current || best.uid !== current.uid)) {
      changedCount += 1;
      pool = pool.filter((g) => g.uid !== best!.uid);
      let nextBest: GearItem = best;
      if (slot === 'weapon' && current?.gems?.length) {
        const carried = current.gems
          .map((g) => normalizeGemToken(g))
          .filter((g): g is string => Boolean(g));
        const newCap = getWeaponGemSocketCount(nextBest.rarity);
        const existing = (nextBest.gems ?? [])
          .map((g) => normalizeGemToken(g))
          .filter((g): g is string => Boolean(g));
        if (carried.length > 0 && existing.length === 0 && newCap > 0) {
          nextBest = {
            ...nextBest,
            gems: carried.slice(0, newCap),
          };
          carried.slice(newCap).forEach((gid) => {
            nextGemBag[gid] = (nextGemBag[gid] ?? 0) + 1;
          });
        } else if (carried.length > 0) {
          carried.forEach((gid) => {
            nextGemBag[gid] = (nextGemBag[gid] ?? 0) + 1;
          });
        }
        pool.unshift({ ...current, gems: undefined });
      } else if (current) {
        pool.unshift(current);
      }
      nextEquipped[slot] = nextBest;
    }
  });

  if (changedCount === 0) {
    return { nextState: state, changedCount: 0 };
  }

  return {
    changedCount,
    nextState: {
      ...state,
      equipped: nextEquipped,
      inventory: pool.slice(0, 40),
      gemBag: nextGemBag,
    },
  };
}

export function getSkillCombatScore(
  skill: SkillDef,
  level = 1,
  rarity: Rarity = 'common',
  stars = 0
): number {
  const rarityIdx = Math.max(0, RARITY_ORDER.indexOf(rarity));
  const clampedStars = Math.max(0, Math.min(SKILL_MAX_STARS, stars));
  const scaled = getSkillScaling(skill, level, rarity, clampedStars);
  const dmgScore =
    scaled.flatAtk * 1.2 +
    scaled.atkPercent * 1.9 +
    (skill.bonusFromDefPct ?? 0) * 1.4 +
    (skill.bonusVsStaggeredPct ?? 0) * 0.9;
  const hitMult = 1 + Math.max(0, skill.hits - 1) * 0.05;
  const supportScore =
    (scaled.healPercent ?? 0) * 4.5 +
    (scaled.shieldPercent ?? 0) * 4.5 +
    (skill.cleanseCount ?? 0) * 45 +
    (skill.lightGain ?? 0) * 2.5 +
    (skill.bonusCdrSec ?? 0) * 42 +
    (skill.applySelfBuff ? (skill.applySelfBuff.value ?? 0) * 4.5 : 0) +
    (skill.applyDebuff ? (skill.applyDebuff.value ?? 0) * 3.2 : 0);
  const cdDiv = Math.max(1, 0.85 + skill.cooldownTurns * 0.18);
  const rarityTierWeight = rarityIdx * 750 + clampedStars * 110;
  return rarityTierWeight + (dmgScore * hitMult + supportScore) / cdDiv;
}

export function autoEquipBestSkills(state: GameState): {
  nextState: GameState;
  changed: boolean;
} {
  const act2Ready = hasTerravoraUnlocked(state);
  const asc = act2Ready ? getActiveAscensionDef(state.heroClass, state.ascendedClass) : null;
  const unlockedLight = SKILLS.filter(
    (s) =>
      s.origin === 'Light' &&
      s.classType === state.heroClass &&
      (!s.ascensionId || s.ascensionId === asc?.id) &&
      (!s.requiresAct2 || act2Ready) &&
      state.unlockedSkills.includes(s.id)
  );

  const rankedElem = unlockedLight
    .filter((s) => !s.isUltimate)
    .sort((a, b) => {
      const scoreB = getSkillCombatScore(
        b,
        state.skillLevels?.[b.id] ?? 1,
        state.skillRarities?.[b.id] ?? 'common',
        state.skillStars?.[b.id] ?? 0
      );
      const scoreA = getSkillCombatScore(
        a,
        state.skillLevels?.[a.id] ?? 1,
        state.skillRarities?.[a.id] ?? 'common',
        state.skillStars?.[a.id] ?? 0
      );
      return scoreB - scoreA;
    });

  const bestElemIds = rankedElem.slice(0, 3).map((s) => s.id);
  const rankedUlt = unlockedLight
    .filter((s) => s.isUltimate)
    .sort((a, b) => {
      const scoreB = getSkillCombatScore(
        b,
        state.skillLevels?.[b.id] ?? 1,
        state.skillRarities?.[b.id] ?? 'common',
        state.skillStars?.[b.id] ?? 0
      );
      const scoreA = getSkillCombatScore(
        a,
        state.skillLevels?.[a.id] ?? 1,
        state.skillRarities?.[a.id] ?? 'common',
        state.skillStars?.[a.id] ?? 0
      );
      return scoreB - scoreA;
    });

  const bestUltId = rankedUlt[0]?.id ?? state.equippedUltimate;
  const elemSame =
    bestElemIds.length === state.equippedSkills.length &&
    bestElemIds.every((id, idx) => state.equippedSkills[idx] === id);
  const ultSame = bestUltId === state.equippedUltimate;

  if (elemSame && ultSame) {
    return { nextState: state, changed: false };
  }

  return {
    changed: true,
    nextState: {
      ...state,
      equippedSkills: bestElemIds,
      equippedUltimate: bestUltId,
    },
  };
}

/**
 * Slot upgrades apply to the Gear Slot itself (persisting across all gear swaps)
 * and consume scarce Ore (plus Refined Ore every 5th slot level).
 */
export function getSlotUpgradeCost(slotLevel: number): GearUpgradeCost {
  const nextLv = slotLevel + 1;
  const isMilestone5 = nextLv % 5 === 0;

  if (slotLevel >= 75) {
    // Steep Act III Gear Slot curve (Lv. 76–105): introduces Astral Ore & heavy Refined Ore
    const d = nextLv - 75; // 1..30
    const gold = Math.round(45000 * Math.pow(1.135, d));
    const ore = Math.round(320 + d * 85 + Math.pow(d, 2.05) * 3.8);
    const refinedOre = isMilestone5
      ? Math.round(45 + d * 6 + Math.pow(d, 1.55) * 1.4)
      : Math.round(12 + d * 2.2);
    const astralOre = isMilestone5
      ? Math.round(25 + d * 4.5 + Math.pow(d, 1.55) * 1.1)
      : Math.round(6 + d * 1.2);

    return {
      gold,
      ore,
      refinedOre,
      astralOre,
      isMilestone5,
    };
  }

  const gold = 30 + slotLevel * 25;
  const ore = Math.max(2, 1 + slotLevel * 2);
  const refinedOre = isMilestone5 ? Math.max(1, Math.floor(nextLv / 5)) : 0;

  return {
    gold,
    ore,
    refinedOre,
    astralOre: 0,
    isMilestone5,
  };
}

export function canAffordGearUpgrade(
  cost: GearUpgradeCost,
  materials: GameState['materials'],
  gold = Infinity
): boolean {
  return (
    gold >= cost.gold &&
    materials.ore >= cost.ore &&
    materials.refinedOre >= cost.refinedOre &&
    materials.astralOre >= cost.astralOre
  );
}

const CONTINENT_EXP_MULTIPLIERS = [1, 18, 280, 4200, 64000, 960000, 14400000];

// Smooth 5× Act I EXP requirements across Act II's 3 rank sets (Lv.31–75)
const ACT2_EXP_CURVE_31_TO_75: number[] = [
  // Journeyman I (Lv.31–35): ~445K
  75000, 81000, 88000, 96000, 105000,
  // Journeyman II (Lv.36–40): ~695K
  120000, 129000, 139000, 149000, 160000,
  // Journeyman III (Lv.41–45): ~1.01M (reaches 5× Lv.30 baseline cleanly)
  180000, 190000, 201000, 213000, 225000,
  // Specialist I (Lv.46–50): ~1.40M
  250000, 264000, 278000, 294000, 310000,
  // Specialist II (Lv.51–55): ~1.92M
  345000, 363000, 383000, 403000, 425000,
  // Specialist III (Lv.56–60): ~2.62M
  470000, 495000, 522000, 550000, 580000,
  // Veteran I (Lv.61–65): ~3.54M
  640000, 672000, 706000, 742000, 780000,
  // Veteran II (Lv.66–70): ~4.74M
  860000, 902000, 946000, 992000, 1040000,
  // Veteran III (Lv.71–75): ~6.28M
  1140000, 1196000, 1254000, 1315000, 1380000,
];

// Prologue (Lv.1->15): steady early pace capped at Lv.15
const PROLOGUE_EXP_CURVE_1_TO_15: number[] = [
  260, 380, 560, 820, 1180,
  1600, 2150, 2850, 3700, 4800,
  6100, 7700, 9600, 12000,
];

// Act 1 (Lv.15->30): deliberately slow leveling across 15 levels, bridging into Act 2 (75K at Lv.31)
const ACT1_EXP_CURVE_15_TO_30: number[] = [
  // Novice III -> Adept I (Lv.15->20)
  16000, 19500, 23500, 28000, 33000,
  // Adept I -> Adept II (Lv.20->25)
  38000, 42500, 47000, 51500, 56000,
  // Adept II -> Adept III (Lv.25->30) + Lv.30->31 bridge
  60000, 63500, 66500, 69500, 72500, 74000,
];

// Act 3 (Lv.76->105): smooth steep progression (~192M total) bridging from Lv.75 (1.38M)
const ACT3_EXP_CURVE_76_TO_105: number[] = [
  // Ascendant I (Lv.76–80): ~8.95M
  1520000, 1650000, 1780000, 1920000, 2080000,
  // Ascendant II (Lv.81–85): ~13.3M
  2320000, 2480000, 2650000, 2830000, 3020000,
  // Ascendant III (Lv.86–90): ~19.7M
  3420000, 3660000, 3920000, 4200000, 4500000,
  // Sovereign I (Lv.91–95): ~29.4M
  5120000, 5480000, 5860000, 6260000, 6680000,
  // Sovereign II (Lv.96–100): ~44.0M
  7620000, 8180000, 8780000, 9400000, 10040000,
  // Sovereign III (Lv.101–105): ~67.4M
  11600000, 12450000, 13400000, 14450000, 15500000,
];

export function getExpForNextLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  if (safeLevel <= 14) {
    return PROLOGUE_EXP_CURVE_1_TO_15[safeLevel - 1];
  }
  if (safeLevel >= 15 && safeLevel <= 30) {
    return ACT1_EXP_CURVE_15_TO_30[safeLevel - 15];
  }
  if (safeLevel >= 31 && safeLevel <= 75) {
    return ACT2_EXP_CURVE_31_TO_75[safeLevel - 31];
  }
  if (safeLevel >= 76 && safeLevel <= 105) {
    return ACT3_EXP_CURVE_76_TO_105[safeLevel - 76];
  }
  const rankTierIdx = Math.floor((safeLevel - 1) / 5);
  const continentIdx = Math.floor(rankTierIdx / 3);
  const subRankInContinent = rankTierIdx % 3;
  const posInContinent = (safeLevel - 1) % 15;

  const continentMult =
    continentIdx < CONTINENT_EXP_MULTIPLIERS.length
      ? CONTINENT_EXP_MULTIPLIERS[continentIdx]
      : CONTINENT_EXP_MULTIPLIERS[CONTINENT_EXP_MULTIPLIERS.length - 1] *
        Math.pow(15, continentIdx - (CONTINENT_EXP_MULTIPLIERS.length - 1));

  return Math.round(
    160 * continentMult * Math.pow(1.24, subRankInContinent) * Math.pow(1.18, posInContinent)
  );
}

export const FORTUNE_CHEST_GOLD_SINGLE = 250;
export const FORTUNE_CHEST_GOLD_TEN = 2250;
export const FORTUNE_CHEST_XP_PER_LEVEL = 10;
export const FAMILIAR_EGG_DEW_SINGLE = 5;
export const FAMILIAR_EGG_DEW_TEN = 45;
export const FAMILIAR_EGG_PITY_CAP = 20;

export function computeHeroStats(state: GameState): ComputedStats {
  const cls = HERO_CLASSES[state.heroClass] ?? HERO_CLASSES.mage;
  const rank = RANK_TIERS[Math.min(state.rankIndex, RANK_TIERS.length - 1)];

  const famCap = getMaxFamiliarLevel(state);
  const clampedFamMap =
    state.activeFamiliarId && (state.ownedFamiliars[state.activeFamiliarId] ?? 0) > famCap
      ? { ...state.ownedFamiliars, [state.activeFamiliarId]: famCap }
      : state.ownedFamiliars;
  const famBonuses = computeFamiliarHeroBonuses(
    { ...state, ownedFamiliars: clampedFamMap },
    FAMILIARS
  );

  const baseRawAtk = 10 + (state.level - 1) * 14;
  const baseRawDef = 5 + (state.level - 1) * 7;
  const baseRawHp = 90 + (state.level - 1) * 72;
  const baseRawSpd = 30 + (state.level - 1) * 5.5;

  let gearRawAtk = 0;
  let gearRawDef = 0;
  let gearRawHp = 0;
  let gearRawSpd = 0;
  let equippedGearCount = 0;
  let totalSlotLevels = 0;
  let subCritRate = 0;
  let subCritDmg = 0;
  let subLightGain = 0;
  let subAtkPct = 0;
  let subHpPct = 0;
  let subDefPct = 0;
  let subDefPen = 0;
  let subSkillDmg = 0;
  let subDmgRed = 0;
  let subLifesteal = 0;
  let subStatusResist = 0;

  const slotCap = getMaxSlotLevel(state);
  (Object.keys(state.equipped) as EquipSlot[]).forEach((slot) => {
    const slotLv = Math.max(1, Math.min(slotCap, state.slotLevels?.[slot] ?? 1));
    totalSlotLevels += slotLv;
    const item = state.equipped[slot];
    if (!item) return;
    equippedGearCount += 1;
    const g = getGearStats(item, slotLv);
    const matchBonus = item.classVariant === state.heroClass ? 1.08 : 1;
    gearRawAtk += g.atk * matchBonus;
    gearRawDef += g.def * matchBonus;
    gearRawHp += g.hp * matchBonus;
    gearRawSpd += g.spd * matchBonus;
    item.substats?.forEach((sub) => {
      if (sub.id === 'critRate') subCritRate += sub.value;
      else if (sub.id === 'critDmg') subCritDmg += sub.value;
      else if (sub.id === 'lightGain') subLightGain += sub.value;
      else if (sub.id === 'atkPct') subAtkPct += sub.value;
      else if (sub.id === 'hpPct') subHpPct += sub.value;
      else if (sub.id === 'defPct') subDefPct += sub.value;
      else if (sub.id === 'defPen') subDefPen += sub.value;
      else if (sub.id === 'skillDmg') subSkillDmg += sub.value;
      else if (sub.id === 'dmgRed') subDmgRed += sub.value;
      else if (sub.id === 'lifesteal') subLifesteal += sub.value;
      else if (sub.id === 'statusResist') subStatusResist += sub.value;
    });
  });

  const shrineCount = Math.min(3, state.activatedShrines?.length ?? 0);
  const shrinePct = shrineCount * 4;

  const act1Blessing =
    state.act1FinaleClaimed ||
    (state.reclaimedContinents?.includes('water') &&
      (state.clearedOutposts?.includes('megacamp_redhand') ||
        state.liberatedNodes?.includes('megacamp_redhand')) &&
      (state.clearedOutposts?.includes('megacamp_eclipse') ||
        state.liberatedNodes?.includes('megacamp_eclipse')))
      ? 1.1
      : 1;

  const earthBlessActive = Boolean(state.earthBlessing && state.earthBlessing.battlesRemaining > 0);
  const earthBlessAtkPct = earthBlessActive ? state.earthBlessing?.atkPct ?? 0 : 0;
  const earthBlessDefPct = earthBlessActive ? state.earthBlessing?.defPct ?? 0 : 0;
  const hearthBlessActive = Boolean(state.hearthBlessing && state.hearthBlessing.battlesRemaining > 0);
  const hearthAtkPct = hearthBlessActive ? state.hearthBlessing?.atkPct ?? 0 : 0;

  const activeSets = computeActiveMythicSets(state.equipped);
  const gems = computeGemTotals(state.equipped);
  const form = computeFormationBonuses(state.troopFormation);
  const famBond = computeFamiliarBondPassives(state.ownedFamiliars);
  const codexBonus = computeCodexMilestoneBonuses(state.codexClaimedMilestones);
  const siegePct = getTownSiegeBonusPct(state.townSiegeWins?.['valenport'] ?? 0);
  const repExaltedPct = getRepExaltedStatBonusPct(state);

  let setAtkPct = 0;
  let setDefPct = 0;
  let setHpPct = 0;
  let setCritRate = 0;
  let setCritDmg = 0;
  let setSkillDmg = 0;
  let setDefPen = 0;
  let setDmgRed = 0;
  let setLifesteal = 0;
  let setBossDmgPct = 0;
  activeSets.forEach((s) => {
    if (s.has2pc) {
      setAtkPct += s.set.twoPc.atkPct ?? 0;
      setDefPct += s.set.twoPc.defPct ?? 0;
      setHpPct += s.set.twoPc.hpPct ?? 0;
      setCritRate += s.set.twoPc.critRate ?? 0;
      setSkillDmg += s.set.twoPc.skillDmg ?? 0;
    }
    if (s.has4pc) {
      setDefPen += s.set.fourPc.defPen ?? 0;
      setCritDmg += s.set.fourPc.critDmg ?? 0;
      setDmgRed += s.set.fourPc.dmgRed ?? 0;
      setLifesteal += s.set.fourPc.lifesteal ?? 0;
      setBossDmgPct += s.set.fourPc.bossDmgPct ?? 0;
    }
  });

  const relicLoadout = normalizeRelicLoadoutState(state);
  const relicBonuses = computeRelicAndSetBonuses(relicLoadout.relics, relicLoadout);

  const armyBonuses = computeArmyHeroBonuses(state);
  const heroTrait = state.heroTraitId ? HERO_TRAIT_MAP[state.heroTraitId] : undefined;
  const activeFamTraitId =
    state.activeFamiliarId && state.familiarTraits
      ? state.familiarTraits[state.activeFamiliarId]
      : undefined;
  const famTrait = activeFamTraitId ? FAMILIAR_TRAIT_MAP[activeFamTraitId] : undefined;
  const traitIdx = sumTraitIndexBonus(state.discoveredHeroTraits, state.discoveredFamiliarTraits);
  const htB = heroTrait?.bonuses ?? {};
  const ftB = famTrait?.bonuses ?? {};
  const traitAtkPct = (htB.atkPct ?? 0) + (ftB.atkPct ?? 0) + traitIdx.atkPct;
  const traitDefPct = (htB.defPct ?? 0) + (ftB.defPct ?? 0);
  const traitHpPct = (htB.hpPct ?? 0) + (ftB.hpPct ?? 0) + traitIdx.hpPct;
  const traitSpdPct = (htB.spdPct ?? 0) + (ftB.spdPct ?? 0);
  const traitCritRate = (htB.critRate ?? 0) + (ftB.critRate ?? 0);
  const traitCritDmg = (htB.critDmg ?? 0) + (ftB.critDmg ?? 0);
  const traitDefPen = (htB.defPen ?? 0) + (ftB.defPen ?? 0);
  const traitSkillDmg = (htB.skillDmg ?? 0) + (ftB.skillDmg ?? 0);
  const traitDmgRed = (htB.dmgRed ?? 0) + (ftB.dmgRed ?? 0);
  const traitLifesteal = (htB.lifesteal ?? 0) + (ftB.lifesteal ?? 0);
  const traitCdrPct = (htB.cdrPct ?? 0) + (ftB.cdrPct ?? 0);
  const traitBossDmgPct = (htB.bossDmgPct ?? 0) + (ftB.bossDmgPct ?? 0);
  const ascDef = hasTerravoraUnlocked(state)
    ? getActiveAscensionDef(state.heroClass, state.ascendedClass)
    : null;
  const ascAtkMult = ascDef?.statMults.atk ?? 1;
  const ascDefMult = ascDef?.statMults.def ?? 1;
  const ascHpMult = ascDef?.statMults.hp ?? 1;
  const ascSpdMult = ascDef?.statMults.spd ?? 1;
  const ascPassive = ascDef?.passiveBonuses ?? {};

  // Helper to evaluate total CP with progressive layer flags for accurate category attribution
  const evalLayerCp = (layers: {
    gear: boolean;
    blessings: boolean;
    familiar: boolean;
    army: boolean;
    relics: boolean;
    skills: boolean;
  }): number => {
    const rAtk = baseRawAtk + (layers.gear ? gearRawAtk : 0);
    const rDef = baseRawDef + (layers.gear ? gearRawDef : 0);
    const rHp = baseRawHp + (layers.gear ? gearRawHp : 0);
    const rSpd = baseRawSpd + (layers.gear ? gearRawSpd : 0);

    const layerAct1Bless = layers.blessings ? act1Blessing : 1;
    const layerAtkPct =
      (layers.gear ? subAtkPct + setAtkPct : 0) +
      (layers.blessings
        ? shrinePct + earthBlessAtkPct + hearthAtkPct + codexBonus.atkPct + repExaltedPct + Math.round(siegePct * 0.5) + traitAtkPct
        : 0) +
      (layers.familiar ? famBonuses.heroAtkPct + famBond.atkPct : 0) +
      (layers.relics ? relicBonuses.atkPct : 0);
    const layerDefPct =
      (layers.gear ? subDefPct + setDefPct : 0) +
      (layers.blessings ? shrinePct + earthBlessDefPct + codexBonus.defPct + repExaltedPct + traitDefPct : 0) +
      (layers.familiar ? famBonuses.heroDefPct + famBond.defPct : 0) +
      (layers.relics ? relicBonuses.defPct : 0);
    const layerHpPct =
      (layers.gear ? subHpPct + setHpPct + gems.hpPct : 0) +
      (layers.blessings ? shrinePct + codexBonus.hpPct + traitHpPct : 0) +
      (layers.familiar ? famBonuses.heroHpPct + famBond.hpPct : 0) +
      (layers.relics ? relicBonuses.hpPct : 0);
    const layerSpdPct =
      (layers.blessings ? shrinePct + traitSpdPct : 0) +
      (layers.familiar ? famBonuses.heroSpdPct : 0);

    const lAtk =
      Math.round(
        rAtk * cls.statWeights.atk * ascAtkMult * rank.bonusMult * layerAct1Bless * (1 + layerAtkPct / 100)
      ) + (layers.army ? armyBonuses.atk : 0);
    const lDef =
      Math.round(
        rDef * cls.statWeights.def * ascDefMult * rank.bonusMult * (1 + layerDefPct / 100)
      ) + (layers.army ? armyBonuses.def : 0);
    const lHp =
      Math.round(
        rHp * cls.statWeights.hp * ascHpMult * rank.bonusMult * layerAct1Bless * (1 + layerHpPct / 100)
      ) + (layers.army ? armyBonuses.hp : 0);
    const lSpd = Math.round(
      rSpd * cls.statWeights.spd * ascSpdMult * rank.bonusMult * (1 + layerSpdPct / 100)
    );

    const lCritRate = Math.min(
      SUBSTAT_CAPS.critRate,
      Math.round(
        cls.statWeights.crit +
          (ascPassive.critRate ?? 0) +
          (layers.gear ? subCritRate + setCritRate + gems.critRate : 0) +
          (layers.familiar ? famBonuses.heroCritRate : 0) +
          (layers.army ? armyBonuses.critRate : 0) +
          (layers.relics ? relicBonuses.critRate : 0) +
          (layers.blessings ? traitCritRate : 0)
      )
    );
    const lCritDmg =
      150 +
      Math.round(state.rankIndex * 3) +
      (ascPassive.critDmg ?? 0) +
      (layers.gear ? subCritDmg + setCritDmg + gems.critDmg : 0) +
      (layers.familiar ? famBonuses.heroCritDmg : 0) +
      (layers.army ? armyBonuses.critDmg : 0) +
      (layers.relics ? Math.round(relicBonuses.critDmg) : 0) +
      (layers.blessings ? traitCritDmg : 0);
    const lLightGain =
      (ascPassive.lightGainBonus ?? 0) +
      (layers.gear ? subLightGain : 0) +
      (layers.familiar ? famBonuses.heroLightGain : 0) +
      (layers.relics ? Math.round(relicBonuses.lightGain) : 0);
    const lDefPen = Math.min(
      SUBSTAT_CAPS.defPen,
      Math.round(
        (ascPassive.defPen ?? 0) +
          (layers.gear ? subDefPen + setDefPen + gems.defPen : 0) +
          (layers.army ? armyBonuses.defPen : 0) +
          (layers.familiar ? famBonuses.heroDefPen : 0) +
          (layers.relics ? relicBonuses.defPen : 0) +
          (layers.blessings ? traitDefPen : 0)
      )
    );
    const lSkillDmg = Math.round(
      (ascPassive.skillDmgBonus ?? 0) +
        (layers.gear ? subSkillDmg + setSkillDmg + gems.skillDmg : 0) +
        (layers.army ? armyBonuses.skillDmgBonus + form.skillDmgBonus : 0) +
        (layers.familiar ? famBonuses.heroSkillDmg : 0) +
        (layers.relics ? relicBonuses.skillDmg : 0) +
        (layers.blessings ? traitSkillDmg : 0)
    );
    const lDmgRed =
      ascDef?.id === 'sorcerer'
        ? 0
        : Math.min(
            35,
            Math.round(
              (ascPassive.dmgRed ?? 0) +
                (layers.gear ? subDmgRed + setDmgRed + gems.dmgRed : 0) +
                (layers.army ? armyBonuses.dmgRed + form.dmgRed : 0) +
                (layers.familiar ? famBonuses.heroDmgRed : 0) +
                (layers.relics ? relicBonuses.dmgRed : 0) +
                (layers.blessings ? traitDmgRed : 0)
            )
          );
    const lLifesteal = Math.min(
      SUBSTAT_CAPS.lifesteal,
      Math.round(
        (layers.gear ? subLifesteal + setLifesteal + gems.lifesteal : 0) +
          (layers.familiar ? famBonuses.heroLifesteal : 0) +
          (layers.relics ? relicBonuses.lifesteal : 0) +
          (layers.blessings ? traitLifesteal : 0)
      )
    );
    const lStatusRes = Math.min(
      SUBSTAT_CAPS.statusResist,
      Math.round(
        (layers.gear ? subStatusResist + gems.statusResist : 0) +
          (layers.familiar ? famBonuses.heroStatusResist : 0) +
          (layers.relics ? relicBonuses.statusResist : 0)
      )
    );
    const lCdrPct = Math.min(50, (layers.gear ? gems.cdrPct : 0) + (layers.blessings ? traitCdrPct : 0));
    const lBossPct =
      (layers.gear ? gems.bossDmgPct + setBossDmgPct : 0) +
      (layers.army ? form.bossDmgPct : 0) +
      (layers.blessings ? traitBossDmgPct : 0);

    const cf = 1 + (lCritRate / 100) * ((lCritDmg - 100) / 100);
    const lf = 1 + lLightGain / 400;
    const pf = 1 + lDefPen / 240;
    const skf = 1 + lSkillDmg / 250 + lCdrPct / 320 + lBossPct / 400;
    const suf = 1 + lDmgRed / 140 + lLifesteal / 170 + lStatusRes / 480;
    return Math.round(
      lAtk * 3.1 * cf * lf * pf * skf +
        (lDef * 2.55 + lHp * 0.52) * suf +
        lSpd * 1.8 +
        (layers.skills ? skillPower : 0) +
        (layers.army ? armyBonuses.armyPower : 0)
    );
  };

  let skillPower = 0;
  let equippedSkillCount = 0;
  const baseNonSkillCp = evalLayerCp({
    gear: true,
    blessings: true,
    familiar: true,
    army: true,
    relics: true,
    skills: false,
  });
  const countedElem = state.equippedSkills.slice(0, 3);
  countedElem.forEach((id) => {
    const sk = SKILLS.find((s) => s.id === id && s.classType === state.heroClass && !s.isUltimate);
    if (!sk) return;
    equippedSkillCount += 1;
    const lv = Math.max(1, state.skillLevels?.[id] ?? 1);
    const rar = state.skillRarities?.[id] ?? getDefaultSkillRarity(sk);
    const stars = state.skillStars?.[id] ?? 0;
    const mult = 1 + (lv - 1) * 0.012 + (getSkillAscensionMultiplier(rar, stars) - 1);
    const tierMult = sk.requiresAct3 ? 1.38 : sk.requiresAct2 ? 1.15 : 1.0;
    const weight = 0.01 * Math.pow(mult, 1.55) * tierMult;
    skillPower += Math.round(15 * Math.pow(mult, 2.0) * tierMult + baseNonSkillCp * weight);
  });
  const ultSkill = SKILLS.find(
    (s) =>
      s.id === state.equippedUltimate &&
      (s.isCrossClass || s.classType === state.heroClass) &&
      s.isUltimate
  );
  if (ultSkill) {
    equippedSkillCount += 1;
    const lv = Math.max(1, state.skillLevels?.[ultSkill.id] ?? 1);
    const rar = state.skillRarities?.[ultSkill.id] ?? getDefaultSkillRarity(ultSkill);
    const stars = state.skillStars?.[ultSkill.id] ?? 0;
    const mult = 1 + (lv - 1) * 0.012 + (getSkillAscensionMultiplier(rar, stars) - 1);
    const tierMult = ultSkill.requiresAct3 ? 1.38 : ultSkill.requiresAct2 ? 1.15 : 1.0;
    const weight = 0.016 * Math.pow(mult, 1.55) * tierMult;
    skillPower += Math.round(24 * Math.pow(mult, 2.0) * tierMult + baseNonSkillCp * weight);
  }

  const rawAtk = baseRawAtk + gearRawAtk;
  const rawDef = baseRawDef + gearRawDef;
  const rawHp = baseRawHp + gearRawHp;
  const rawSpd = baseRawSpd + gearRawSpd;

  // Additive % bucket prevents exponential multi-source snowballing while keeping all CP & combat stats 1:1
  const totalAtkPct =
    subAtkPct +
    setAtkPct +
    famBonuses.heroAtkPct +
    famBond.atkPct +
    shrinePct +
    earthBlessAtkPct +
    hearthAtkPct +
    codexBonus.atkPct +
    repExaltedPct +
    Math.round(siegePct * 0.5) +
    relicBonuses.atkPct +
    traitAtkPct;
  const totalDefPct =
    subDefPct +
    setDefPct +
    famBonuses.heroDefPct +
    famBond.defPct +
    shrinePct +
    earthBlessDefPct +
    codexBonus.defPct +
    repExaltedPct +
    relicBonuses.defPct +
    traitDefPct;
  const totalHpPct =
    subHpPct +
    setHpPct +
    gems.hpPct +
    famBonuses.heroHpPct +
    famBond.hpPct +
    shrinePct +
    codexBonus.hpPct +
    relicBonuses.hpPct +
    traitHpPct;
  const totalSpdPct = famBonuses.heroSpdPct + shrinePct + traitSpdPct;

  const atk =
    Math.round(
      rawAtk * cls.statWeights.atk * ascAtkMult * rank.bonusMult * act1Blessing * (1 + totalAtkPct / 100)
    ) + armyBonuses.atk;
  const def =
    Math.round(
      rawDef * cls.statWeights.def * ascDefMult * rank.bonusMult * (1 + totalDefPct / 100)
    ) + armyBonuses.def;
  const maxHp =
    Math.round(
      rawHp * cls.statWeights.hp * ascHpMult * rank.bonusMult * act1Blessing * (1 + totalHpPct / 100)
    ) + armyBonuses.hp;
  const spd = Math.round(
    rawSpd * cls.statWeights.spd * ascSpdMult * rank.bonusMult * (1 + totalSpdPct / 100)
  );

  const critRate = Math.min(
    SUBSTAT_CAPS.critRate,
    Math.round(
      cls.statWeights.crit +
        (ascPassive.critRate ?? 0) +
        subCritRate +
        setCritRate +
        gems.critRate +
        famBonuses.heroCritRate +
        armyBonuses.critRate +
        relicBonuses.critRate +
        traitCritRate
    )
  );
  const critDmg =
    150 +
    Math.round(state.rankIndex * 3) +
    (ascPassive.critDmg ?? 0) +
    subCritDmg +
    setCritDmg +
    gems.critDmg +
    famBonuses.heroCritDmg +
    armyBonuses.critDmg +
    Math.round(relicBonuses.critDmg) +
    traitCritDmg;
  const totalLightGain =
    subLightGain +
    famBonuses.heroLightGain +
    (ascPassive.lightGainBonus ?? 0) +
    Math.round(relicBonuses.lightGain);

  const defPen = Math.min(
    SUBSTAT_CAPS.defPen,
    Math.round(
      subDefPen +
        setDefPen +
        gems.defPen +
        armyBonuses.defPen +
        (ascPassive.defPen ?? 0) +
        famBonuses.heroDefPen +
        relicBonuses.defPen +
        traitDefPen
    )
  );
  const skillDmgBonus = Math.round(
    subSkillDmg +
      setSkillDmg +
      gems.skillDmg +
      form.skillDmgBonus +
      armyBonuses.skillDmgBonus +
      (ascPassive.skillDmgBonus ?? 0) +
      famBonuses.heroSkillDmg +
      relicBonuses.skillDmg +
      traitSkillDmg
  );
  const dmgRed =
    ascDef?.id === 'sorcerer'
      ? 0
      : Math.min(
          35,
          Math.round(
            subDmgRed +
              setDmgRed +
              gems.dmgRed +
              form.dmgRed +
              armyBonuses.dmgRed +
              (ascPassive.dmgRed ?? 0) +
              famBonuses.heroDmgRed +
              relicBonuses.dmgRed +
              traitDmgRed
          )
        );
  const lifesteal = Math.min(
    SUBSTAT_CAPS.lifesteal,
    Math.round(
      subLifesteal +
        setLifesteal +
        gems.lifesteal +
        famBonuses.heroLifesteal +
        relicBonuses.lifesteal +
        traitLifesteal
    )
  );
  const statusResist = Math.min(
    SUBSTAT_CAPS.statusResist,
    Math.round(subStatusResist + gems.statusResist + famBonuses.heroStatusResist + relicBonuses.statusResist)
  );
  const skillCdrPct = Math.min(50, Math.round(gems.cdrPct + traitCdrPct));
  const bossDmgBonus = Math.round(gems.bossDmgPct + setBossDmgPct + form.bossDmgPct + traitBossDmgPct);

  const critFactor = 1 + (critRate / 100) * ((critDmg - 100) / 100);
  const lightFactor = 1 + totalLightGain / 400;
  const penFactor = 1 + defPen / 240;
  const skillFactor = 1 + skillDmgBonus / 250 + skillCdrPct / 320 + bossDmgBonus / 400;
  const sustainFactor = 1 + dmgRed / 140 + lifesteal / 170 + statusResist / 480;

  const combatPower = Math.round(
    atk * 3.1 * critFactor * lightFactor * penFactor * skillFactor +
      (def * 2.55 + maxHp * 0.52) * sustainFactor +
      spd * 1.8 +
      skillPower +
      armyBonuses.armyPower
  );

  // Progressive layer attribution summing cleanly to combatPower
  const cpBase = evalLayerCp({ gear: false, blessings: false, familiar: false, army: false, relics: false, skills: false });
  const cpGear = evalLayerCp({ gear: true, blessings: false, familiar: false, army: false, relics: false, skills: false });
  const cpBless = evalLayerCp({ gear: true, blessings: true, familiar: false, army: false, relics: false, skills: false });
  const cpFam = evalLayerCp({ gear: true, blessings: true, familiar: true, army: false, relics: false, skills: false });
  const cpArmy = evalLayerCp({ gear: true, blessings: true, familiar: true, army: true, relics: false, skills: false });
  const cpRelics = evalLayerCp({ gear: true, blessings: true, familiar: true, army: true, relics: true, skills: false });

  const safeTot = Math.max(1, combatPower);
  const pct = (v: number) => Math.round((v / safeTot) * 1000) / 10;

  const activeFam = state.activeFamiliarId
    ? FAMILIARS.find((f) => f.id === state.activeFamiliarId)
    : null;
  const activeFamLv = state.activeFamiliarId ? clampedFamMap[state.activeFamiliarId] ?? 0 : 0;

  const rawCategories: Array<Omit<PowerBreakdownCategory, 'sharePct'>> = [
    {
      id: 'gear',
      label: 'Gear, Sets & Gems',
      cp: Math.max(0, cpGear - cpBase),
      summary: `${equippedGearCount}/5 Equipped · +${totalSlotLevels} Slot Lvs${activeSets.length > 0 ? ` · ${activeSets.map((s) => `${s.set.name} ${s.count}pc`).join(', ')}` : ''}`,
      accentColor: '#FBBF24',
    },
    {
      id: 'base',
      label: 'Hero Level & Rank',
      cp: Math.max(0, cpBase),
      summary: `Lv.${state.level} ${ascDef?.name ?? cls.name} · ${rank.name} (${rank.bonusMult}×)`,
      accentColor: '#38BDF8',
    },
    {
      id: 'relics',
      label: 'Relics & Resonance',
      cp: Math.max(0, cpRelics - cpArmy),
      summary:
        relicBonuses.unlockedRelics > 0
          ? `${relicBonuses.equippedCount}/${relicBonuses.unlockedSlots} Active · Res Lv.${relicBonuses.resonanceLevel} · ${relicBonuses.passiveCount} Passive (${Number((RELIC_PASSIVE_COLLECTION_MULT * 100).toFixed(1))}%)`
          : 'No Relics Unlocked Yet',
      accentColor: '#F43F5E',
    },
    {
      id: 'familiar',
      label: 'Spirit Familiar & Bonds',
      cp: Math.max(0, cpFam - cpBless),
      summary:
        activeFam && activeFamLv > 0
          ? `${activeFam.name} Lv.${activeFamLv} · +${Number((famBonuses.heroAtkPct + famBond.atkPct).toFixed(1))}% ATK`
          : 'No Active Familiar',
      accentColor: '#34D399',
    },
    {
      id: 'army',
      label: 'Army & Formation',
      cp: Math.max(0, cpArmy - cpFam),
      summary:
        armyBonuses.activeSoldiers > 0
          ? `${armyBonuses.activeSoldiers}/${armyBonuses.commandCap} Soldiers · +${armyBonuses.atk} ATK`
          : 'Formation Tactics Active',
      accentColor: '#FB923C',
    },
    {
      id: 'skills',
      label: 'Skills & Ultimate',
      cp: Math.max(0, combatPower - cpRelics),
      summary: `${equippedSkillCount}/4 Active Skills Equipped`,
      accentColor: '#A78BFA',
    },
    {
      id: 'blessings',
      label: 'Shrines, Codex & Rep',
      cp: Math.max(0, cpBless - cpGear),
      summary: `${shrineCount}/3 Shrines${act1Blessing > 1 ? ' · Pelagos Blessing' : ''}${
        earthBlessActive || hearthBlessActive ? ' · Temp Tonic' : ''
      }`,
      accentColor: '#2DD4BF',
    },
  ];

  const powerBreakdown: PowerBreakdownCategory[] = rawCategories.map((cat) => ({
    ...cat,
    sharePct: pct(cat.cp),
  }));

  return {
    atk,
    def,
    maxHp,
    spd,
    critRate,
    critDmg,
    lightGainBonus: totalLightGain,
    atkPctBonus: Math.round(subAtkPct),
    hpPctBonus: Math.round(subHpPct),
    defPctBonus: Math.round(subDefPct),
    defPen,
    skillDmgBonus,
    dmgRed,
    lifesteal,
    statusResist,
    skillCdrPct,
    bossDmgBonus,
    combatPower,
    powerBreakdown,
    armyBonuses,
    relicBonuses,
  };
}

export function getWorldBossStats(recommendedCp: number): {
  enemyHp: number;
  enemyAtk: number;
  bossBattleHp: number;
  bossBattleAtk: number;
} {
  const p = Math.min(1, Math.max(0, (recommendedCp - 1500) / 38500));
  const enemyHp = Math.max(180, Math.round(recommendedCp * (0.39 + p * 0.2)));
  const enemyAtk = Math.max(20, Math.round(recommendedCp * (0.049 + p * 0.021)));
  return {
    enemyHp,
    enemyAtk,
    bossBattleHp: Math.round(enemyHp * 2.45),
    bossBattleAtk: Math.round(enemyAtk * 1.36),
  };
}

export const MAX_HUB_UPGRADE_LEVEL = 5;


export function isUpgradeableHubTier(tier: string): tier is UpgradeableHubTier {
  return tier === 'capital' || tier === 'city' || tier === 'settlement';
}

const SETTLEMENT_CONTINENT_CACHE: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const c of CONTINENTS) {
    for (const s of c.settlements ?? []) {
      map[s.id] = c.id;
    }
  }
  return map;
})();

export function isHubConquered(
  settlementId: string,
  tier: string,
  state: Pick<GameState, 'liberatedNodes' | 'reclaimedContinents'>
): boolean {
  if (!isUpgradeableHubTier(tier)) return false;
  const ownerContinentId = SETTLEMENT_CONTINENT_CACHE[settlementId] ?? 'water';
  if (state.reclaimedContinents.includes(ownerContinentId)) return true;
  if (settlementId === 'valenport') {
    return state.liberatedNodes.includes('valenport_prologue');
  }
  return state.liberatedNodes.includes(settlementId);
}

export const MAX_MATERIAL_SWEEPS_PER_DAY = 3;
export const MAX_GATHER_TOOL_USES = 30;
export const GATHER_REFILL_ENERGY_COST = 15;
export const GATHER_REFILL_USES_GAIN = 15;

export interface ActiveGatherSource {
  act: 1 | 2 | 3;
  actName: string;
  stage: StageDef;
  kind: 'wood' | 'stone';
  name: string;
  code: string;
  subtitle: string;
  baseYield: number;
  baseGold: number;
  orePerHit: number;
  orePerBreak: number;
  refinedOreChance: number;
  astralOreChance: number;
  relicDustChance: number;
  relicDustQty: number;
  skillEssenceChance: number;
  skillEssenceQty: number;
  unlocked: boolean;
  unlockHint: string;
  paletteKey: 'pelagos' | 'terravora' | 'aetheris';
}

export function getActiveGatherSource(
  state: GameState,
  kind: 'wood' | 'stone'
): ActiveGatherSource {
  const act3 = hasAetherisUnlocked(state);
  const act2 = hasTerravoraUnlocked(state);
  const unlocked =
    (state.highestStage ?? 0) >= 18 ||
    isPrologueCleared(state) ||
    act2 ||
    act3;

  if (kind === 'wood') {
    if (act3) {
      return {
        act: 3,
        actName: 'Act III · Aetheris',
        stage: WOOD_DUNGEON_STAGES[3],
        kind: 'wood',
        name: 'Gale-Bough Skywood',
        code: 'ACT III · TIMBER',
        subtitle: 'Aetheris Sky-Cedar Grove',
        baseYield: 22,
        baseGold: 1150,
        orePerHit: 0,
        orePerBreak: 0,
        refinedOreChance: 0,
        astralOreChance: 0,
        relicDustChance: 0.22,
        relicDustQty: 3,
        skillEssenceChance: 0.16,
        skillEssenceQty: 3,
        unlocked,
        unlockHint: 'Valenport',
        paletteKey: 'aetheris',
      };
    }
    if (act2) {
      return {
        act: 2,
        actName: 'Act II · Terravora',
        stage: WOOD_DUNGEON_STAGES[2],
        kind: 'wood',
        name: 'Ironroot Canyon Grove',
        code: 'ACT II · TIMBER',
        subtitle: 'Terravora Ember-Bark Timber',
        baseYield: 12,
        baseGold: 130,
        orePerHit: 0,
        orePerBreak: 0,
        refinedOreChance: 0,
        astralOreChance: 0,
        relicDustChance: 0.18,
        relicDustQty: 2,
        skillEssenceChance: 0.13,
        skillEssenceQty: 2,
        unlocked,
        unlockHint: 'Valenport',
        paletteKey: 'terravora',
      };
    }
    return {
      act: 1,
      actName: 'Act I · Pelagos',
      stage: WOOD_DUNGEON_STAGES[0],
      kind: 'wood',
      name: 'Timberwatch Grove',
      code: 'ACT I · TIMBER',
      subtitle: 'Pelagos Coastal Timber',
      baseYield: 6,
      baseGold: 35,
      orePerHit: 0,
      orePerBreak: 0,
      refinedOreChance: 0,
      astralOreChance: 0,
      relicDustChance: 0.14,
      relicDustQty: 1,
      skillEssenceChance: 0.10,
      skillEssenceQty: 1,
      unlocked,
      unlockHint: 'Valenport',
      paletteKey: 'pelagos',
    };
  }

  // Stone Vein
  if (act3) {
    return {
      act: 3,
      actName: 'Act III · Aetheris',
      stage: STONE_DUNGEON_STAGES[3],
      kind: 'stone',
      name: 'Cloud-Basalt Sky Quarry',
      code: 'ACT III · QUARRY',
      subtitle: 'Aetheris Storm-Slate Vein',
      baseYield: 22,
      baseGold: 1380,
      orePerHit: 3,
      orePerBreak: 5,
      refinedOreChance: 0.22,
      astralOreChance: 0.04,
      relicDustChance: 0,
      relicDustQty: 0,
      skillEssenceChance: 0,
      skillEssenceQty: 0,
      unlocked,
      unlockHint: 'Valenport',
      paletteKey: 'aetheris',
    };
  }
  if (act2) {
    return {
      act: 2,
      actName: 'Act II · Terravora',
      stage: STONE_DUNGEON_STAGES[2],
      kind: 'stone',
      name: 'Sunforge Basalt Vein',
      code: 'ACT II · QUARRY',
      subtitle: 'Terravora Amber-Slag Quarry',
      baseYield: 12,
      baseGold: 150,
      orePerHit: 2,
      orePerBreak: 3,
      refinedOreChance: 0.16,
      astralOreChance: 0.025,
      relicDustChance: 0,
      relicDustQty: 0,
      skillEssenceChance: 0,
      skillEssenceQty: 0,
      unlocked,
      unlockHint: 'Valenport',
      paletteKey: 'terravora',
    };
  }
  return {
    act: 1,
    actName: 'Act I · Pelagos',
    stage: STONE_DUNGEON_STAGES[0],
    kind: 'stone',
    name: 'Driftwood Stoneworks',
    code: 'ACT I · QUARRY',
    subtitle: 'Pelagos Coastal Quarry',
    baseYield: 6,
    baseGold: 42,
    orePerHit: 1,
    orePerBreak: 2,
    refinedOreChance: 0.10,
    astralOreChance: 0.015,
    relicDustChance: 0,
    relicDustQty: 0,
    skillEssenceChance: 0,
    skillEssenceQty: 0,
    unlocked,
    unlockHint: 'Valenport',
    paletteKey: 'pelagos',
  };
}


export function isPrologueCleared(
  state:
    | {
        highestStage?: number;
        liberatedNodes?: string[];
        reclaimedContinents?: string[];
        terravoraUnlocked?: boolean;
      }
    | undefined
): boolean {
  if (!state) return false;
  return (
    (state.highestStage ?? 1) >= 18 ||
    Boolean(state.liberatedNodes?.includes('valenport_prologue')) ||
    Boolean(state.reclaimedContinents?.includes('water')) ||
    Boolean(state.terravoraUnlocked)
  );
}


export interface ConqueredHubSummary {
  id: string;
  name: string;
  tier: UpgradeableHubTier;
  rank: SettlementRank;
  level: number;
  goldPerMin: number;
  expPerMin: number;
  woodPerMin: number;
  stonePerMin: number;
  orePerMin: number;
  isCaptured?: boolean;
  nextCost: null;
}

export interface WagonIncomeSummary {
  elapsedMinutes: number;
  effectiveMinutes: number;
  baseGoldPerMin: number;
  baseExpPerMin: number;
  territoryGoldPerMin: number;
  territoryExpPerMin: number;
  territoryWoodPerMin: number;
  territoryStonePerMin: number;
  territoryOrePerMin: number;
  totalGoldPerMin: number;
  totalExpPerMin: number;
  pendingGold: number;
  pendingExp: number;
  pendingWood: number;
  pendingStone: number;
  pendingOre: number;
  pendingEssence: number;
  pendingShards: number;
  conqueredHubs: ConqueredHubSummary[];
}

export function getWagonIncomeSummary(
  state: GameState,
  nowMs = Date.now()
): WagonIncomeSummary {
  const elapsedSec = Math.max(
    0,
    Math.min(8 * 3600, Math.floor((nowMs - state.lastIdleCollectAt) / 1000))
  );
  const elapsedMinutes = elapsedSec / 60;
  const effectiveMinutes = elapsedMinutes;
  const terraUnlocked = hasTerravoraUnlocked(state);
  const baseGoldPerMin = 2 + state.highestStage * 2;
  const baseExpPerMin = (3 + state.highestStage * 2) * (terraUnlocked ? 4 : 1);

  let territoryGoldPerMin = 0;
  let territoryExpPerMin = 0;
  let territoryWoodPerMin = 0;
  let territoryStonePerMin = 0;
  let territoryOrePerMin = 0;
  const conqueredHubs: ConqueredHubSummary[] = [];

  for (const continent of CONTINENTS) {
    for (const hub of continent.settlements ?? []) {
      if (!isUpgradeableHubTier(hub.tier)) continue;
      if (!isHubConquered(hub.id, hub.tier, state)) continue;
      const isCaptured = state.townThreats?.[hub.id]?.status === 'captured';
      const rank = getSettlementRank(hub.id, hub.tier);
      const meta = SETTLEMENT_RANK_META[rank];
      if (!isCaptured) {
        territoryGoldPerMin += meta.goldPerMin;
        territoryExpPerMin += meta.expPerMin;
        territoryWoodPerMin += meta.woodPerMin;
        territoryStonePerMin += meta.stonePerMin;
        territoryOrePerMin += meta.orePerMin;
      }
      conqueredHubs.push({
        id: hub.id,
        name: hub.name,
        tier: hub.tier,
        rank,
        level: 1,
        goldPerMin: isCaptured ? 0 : meta.goldPerMin,
        expPerMin: isCaptured ? 0 : meta.expPerMin,
        woodPerMin: isCaptured ? 0 : meta.woodPerMin,
        stonePerMin: isCaptured ? 0 : meta.stonePerMin,
        orePerMin: isCaptured ? 0 : meta.orePerMin,
        isCaptured,
        nextCost: null,
      });
    }
  }

  const repairedGorgeBridge = state.repairedBridges?.includes('quarry_gorge_span') ?? false;
  if (repairedGorgeBridge) {
    territoryGoldPerMin += 12;
    territoryExpPerMin += 20;
  }

  const totalGoldPerMin = baseGoldPerMin + territoryGoldPerMin;
  const totalExpPerMin = baseExpPerMin + territoryExpPerMin;

  return {
    elapsedMinutes,
    effectiveMinutes,
    baseGoldPerMin,
    baseExpPerMin,
    territoryGoldPerMin,
    territoryExpPerMin,
    territoryWoodPerMin: Number(territoryWoodPerMin.toFixed(2)),
    territoryStonePerMin: Number(territoryStonePerMin.toFixed(2)),
    territoryOrePerMin: Number(territoryOrePerMin.toFixed(2)),
    totalGoldPerMin,
    totalExpPerMin,
    pendingGold: Math.floor(effectiveMinutes * totalGoldPerMin),
    pendingExp: Math.floor(effectiveMinutes * totalExpPerMin),
    pendingWood: Math.floor(effectiveMinutes * territoryWoodPerMin),
    pendingStone: Math.floor(effectiveMinutes * territoryStonePerMin),
    pendingOre:
      Math.min(5, Math.floor(elapsedSec / 600)) +
      Math.floor(effectiveMinutes * territoryOrePerMin),
    pendingEssence: Math.min(5, Math.floor(elapsedSec / 720)),
    pendingShards: Math.min(2, Math.floor(elapsedSec / 3600)),
    conqueredHubs,
  };
}

export function createInitialState(
  initialClass: HeroClassId = 'swordsman',
  initialGender: HeroGender = 'boy'
): GameState {
  const defaults = getDefaultSkillsForClass(initialClass);
  const starterSkillIds =
    initialClass === 'swordsman'
      ? ['sw_fire_edge', 'sw_light_ult']
      : ['mg_fire_orb', 'mg_light_ult'];

  return {
    heroName: initialGender === 'girl' ? 'Aria' : 'Aiden',
    heroClass: initialClass,
    heroGender: initialGender,
    starterClassChosen: false,
    ascendedClass: null,
    terravoraUnlocked: false,
    level: 1,
    exp: 0,
    rankIndex: 0,
    gold: 40,
    starShards: 10,
    prayerSeals: 1,
    specialPrayerSeals: 0,
    skillEssence: 4,
    prayersToday: 0,
    prayerPity: 0,
    specialPrayerPity: 0,
    prayerFocusClass: initialClass,
    specialPrayerTargetClass: initialClass,
    energy: 300,
    classBadges: {
      swordsman: 0,
      mage: 0,
    },
    materials: {
      ore: 1,
      refinedOre: 0,
      astralOre: 0,
      wood: 0,
      stone: 0,
      seaGlass: 0,
      coralAmber: 0,
      abyssalPearl: 0,
      ochreShard: 0,
      ironrootAmber: 0,
      slagQuartz: 0,
      basaltCore: 0,
      sunforgeRelic: 0,
      spiritDew: 0,
      soulFruit: 0,
      emberRoot: 0,
      tideKelp: 0,
      iceDew: 0,
      abyssalPrism: 0,
    },
    settlementLevels: {},
    slotLevels: {
      weapon: 1,
      offhand: 1,
      helm: 1,
      armor: 1,
      boots: 1,
    },
    equipped: {
      weapon: null,
      offhand: null,
      helm: null,
      armor: null,
      boots: null,
    },
    inventory: [],
    equippedSkills: defaults.equippedSkills,
    equippedUltimate: defaults.equippedUltimate,
    skillLevels: {
      mg_fire_orb: 1,
      mg_light_ult: 1,
      sw_fire_edge: 1,
      sw_light_ult: 1,
    },
    skillShards: {},
    skillRarities: {
      mg_fire_orb: 'common',
      mg_light_ult: 'common',
      sw_fire_edge: 'common',
      sw_light_ult: 'common',
    },
    skillStars: {
      mg_fire_orb: 0,
      mg_light_ult: 0,
      sw_fire_edge: 0,
      sw_light_ult: 0,
    },
    unlockedSkills: starterSkillIds,
    familiarUnlocked: false,
    activeFamiliarId: null,
    ownedFamiliars: {},
    familiarSkillTrees: {},
    outfitId: 'blossom_noble',
    currentStage: 1,
    highestStage: 1,
    currentContinentId: 'water',
    reclaimedContinents: [],
    activatedShrines: [],
    salvagedNodes: {},
    completedContracts: [],
    clearedOutposts: [],
    liberatedNodes: [],
    discoveredLore: [],
    smugglerUnlocked: false,
    armyReserve: createEmptyTroops(),
    armyTier2: createEmptyTroops(),
    armyTier3: createEmptyTroops(),
    classCrests: createEmptyTroops(),
    townGarrisons: {},
    trainingQueue: [],
    troopDispatches: [],
    mapPatrols: {},
    patrolLastTickAt: Date.now(),
    siegeBuff: null,
    townThreats: {},
    lastRaidRollAt: Date.now(),
    lastSavedAt: Date.now(),
    combatMode: 'turn_based',
    autoBattle: false,
    autoAdvance: true,
    soundEnabled: true,
    musicEnabled: true,
    lastIdleCollectAt: Date.now(),
    claimedQuests: [],
    statsTracker: {
      kills: 0,
      enhances: 0,
      prayers: 0,
      bosses: 0,
    },
    codexGear: [],
    codexEnemies: [],
    codexEnemyNames: [],
    rankTierVersion: 2,
    cathedralHighestFloor: 0,
    cathedralAutoClimb: false,
    cathedralKeys: 8,
    cathedralLastKeyAt: Date.now(),
    cathedralClaimedGoals: [],
    minesHighestSubFloor: 0,
    minesAutoClimb: false,
    minesClaimedGoals: [],
    repairedBridges: [],
    earthBlessing: null,
    frostspireNormalCleared: false,
    frostspireHardCleared: false,
    frostspireCrests: 0,
    dungeonClears: {},
    clearedMaterialDungeons: [],
    materialSweepsUsedToday: 0,
    materialSweepsDay: getTodayDayKey(),
    gatherToolsDay: getTodayDayKey(),
    axeUsesRemaining: MAX_GATHER_TOOL_USES,
    pickaxeUsesRemaining: MAX_GATHER_TOOL_USES,
    bountyHeat: 1,
    activeMercenaries: [],
    discoveredMercenaries: [],
    defeatedMercenaries: [],
    bribedMercenaries: {},
    mercAmbushGraceUntil: 0,
    trackedMercenaryId: null,
    orderClues: [],
    revealedOrderNodes: [],
    escapedOrderNodes: [],
    defeatedOrderNodes: [],
    seenStoryBeats: [],
    autoGarrisonTopUp: false,
    overflowExp: 0,
    rerollTokens: 0,
    lockTokens: 0,
    activeCauldronBuff: null,
    dailyBountiesDay: getTodayDayKey(),
    dailyRefreshSeed: 0,
    dailyCustomResetAt: null,
    dailyBonusClaimedKey: null,
    dailyBountyProgress: {},
    claimedDailyBounties: [],
    dailyContractsDay: getTodayDayKey(),
    dailyContractsCompleted: [],
    loadoutPresets: [null, null, null],
    act1GuideSeen: false,
    act2GuideSeen: false,
    dailyFreePrayerDay: '',
    familiarStars: {},
    familiarHatchPity: 0,
    lastFamiliarPetDay: '',
    fortuneKeys: 0,
    fortuneChestPulls: 0,
    fortuneChestLevel: 1,
    fortuneChestXp: 0,
    relics: {},
    relicStars: {},
    equippedRelics: [null, null, null, null, null],
    relicSlotLevels: [1, 1, 1, 1, 1],
    relicResonanceFloor: 1,
    relicDust: 0,
    relicShards: {},
    relicPulls: 0,
    relicPityEpic: 0,
    relicPityLegendary: 0,
    relicPityMythic: 0,
    dailyFreeRelicDay: '',
    autoSalvageRule: 'off',
    autoSalvageOffClass: false,
    autoLockRarity: 'off',
    hearthBlessing: null,
    gearSetShards: {},
    auctionSellerId: `sxs_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`,
  };
}


export function getActiveDailyBounties(
  state:
    | Pick<
        GameState,
        | 'highestStage'
        | 'reclaimedContinents'
        | 'terravoraUnlocked'
        | 'liberatedNodes'
        | 'dailyRefreshSeed'
        | 'currentContinentId'
      >
    | undefined
): DailyBountyDef[] {
  const phase = getQuestActPhase(state);
  const dailyKey = getEffectiveDailyKey(state);
  if (phase === 'act3') {
    return seededPickUnique(ACT3_DAILY_BOUNTIES, 5, `${dailyKey}:act3`);
  }
  if (phase === 'post_act2') {
    return seededPickUnique(POST_ACT2_DAILY_BOUNTIES, 5, `${dailyKey}:post_act2`);
  }
  if (phase === 'act2') {
    return seededPickUnique(ACT2_DAILY_BOUNTIES, 5, `${dailyKey}:act2`);
  }
  if (phase === 'act1') {
    return seededPickUnique(DAILY_BOUNTIES, 5, `${dailyKey}:act1`);
  }
  return seededPickUnique(PROLOGUE_DAILY_BOUNTIES, 3, `${dailyKey}:prologue`);
}

export function getDailyBonusChestReward(
  state:
    | Pick<
        GameState,
        'highestStage' | 'reclaimedContinents' | 'terravoraUnlocked' | 'liberatedNodes' | 'currentContinentId'
      >
    | undefined
): { gold: number; essence: number; shards: number; rerollTokens: number; lockTokens: number } {
  const phase = getQuestActPhase(state);
  if (phase === 'act3') {
    return { gold: 9500, essence: 160, shards: 110, rerollTokens: 14, lockTokens: 4 };
  }
  if (phase === 'post_act2') {
    return { gold: 4500, essence: 80, shards: 55, rerollTokens: 8, lockTokens: 2 };
  }
  if (phase === 'act2') {
    return { gold: 2600, essence: 50, shards: 35, rerollTokens: 5, lockTokens: 1 };
  }
  if (phase === 'act1') {
    return { gold: 950, essence: 25, shards: 18, rerollTokens: 3, lockTokens: 0 };
  }
  return { gold: 450, essence: 15, shards: 12, rerollTokens: 2, lockTokens: 0 };
}

