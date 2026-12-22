import {
  ArmyCorpsEmblemShape,
  ArmyCorpsId,
  ArmyCorpsRole,
  ArmyCorpsState,
  ArmyHeroBonuses,
  EnemyArchetype,
  EnemyTier,
  GameState,
  RaidFactionId,
  RegimentMap,
  RegimentRole,
  RegimentState,
  SkillElement,
  TownThreatState,
  TrainingBatch,
  TroopCounts,
  TroopPatrolAssignment,
  TroopTier,
  TroopUnitId,
} from '../types/game';
import { CONTINENTS } from './worldMapData';
import {
  MAX_HUB_UPGRADE_LEVEL,
  getProtectingCityForSettlement,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  isDefendableSettlement,
  isHubConquered,
  isUpgradeableHubTier,
} from './gameData';

export interface TroopUnitDef {
  id: TroopUnitId;
  name: string;
  shortLabel: string;
  tier: 1;
  role: string;
  power: number;
  goldCost: number;
  woodCost: number;
  stoneCost: number;
  trainSec: number;
  accentHex: string;
  badgeBg: string;
}

export interface TroopTierMeta {
  tier: TroopTier;
  title: string;
  tierLabel: string;
  power: number;
  statSummary: string;
}

export const TROOP_UNIT_IDS: TroopUnitId[] = [
  'swordsman',
  'ranger',
  'mage',
  'cavalry',
  'assassin',
];

export const TROOP_UNITS: Record<TroopUnitId, TroopUnitDef> = {
  swordsman: {
    id: 'swordsman',
    name: 'Swordsman',
    shortLabel: 'SWD',
    tier: 1,
    role: 'Frontline Shield · +HP / +DEF / +DMG Red',
    power: 12,
    goldCost: 14,
    woodCost: 1,
    stoneCost: 1,
    trainSec: 2,
    accentHex: '#EF4444',
    badgeBg: '#2B161B',
  },
  ranger: {
    id: 'ranger',
    name: 'Ranger',
    shortLabel: 'RNG',
    tier: 1,
    role: 'Marksman · +ATK / +Crit Rate / +DEF Pen',
    power: 13,
    goldCost: 16,
    woodCost: 2,
    stoneCost: 0,
    trainSec: 2,
    accentHex: '#22C55E',
    badgeBg: '#11291D',
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    shortLabel: 'MGE',
    tier: 1,
    role: 'Arcanist · +ATK / +Skill DMG / +Crit DMG',
    power: 15,
    goldCost: 20,
    woodCost: 1,
    stoneCost: 2,
    trainSec: 3,
    accentHex: '#38BDF8',
    badgeBg: '#0E2336',
  },
  cavalry: {
    id: 'cavalry',
    name: 'Cavalry',
    shortLabel: 'CAV',
    tier: 1,
    role: 'Lancer · +ATK / +HP / +DEF',
    power: 18,
    goldCost: 24,
    woodCost: 2,
    stoneCost: 1,
    trainSec: 3,
    accentHex: '#F59E0B',
    badgeBg: '#2C200E',
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    shortLabel: 'ASN',
    tier: 1,
    role: 'Stalker · +ATK / +Crit DMG / +DEF Pen',
    power: 16,
    goldCost: 22,
    woodCost: 1,
    stoneCost: 1,
    trainSec: 3,
    accentHex: '#A855F7',
    badgeBg: '#221533',
  },
};

export const TROOP_TIER_META: Record<TroopUnitId, Record<TroopTier, TroopTierMeta>> = {
  swordsman: {
    1: { tier: 1, title: 'Swordsman', tierLabel: 'T1', power: 12, statSummary: '+14 HP, +2 DEF, +0.2% DMG Red' },
    2: { tier: 2, title: 'Shieldbearer Captain', tierLabel: 'T2', power: 28, statSummary: '+34 HP, +5 DEF, +0.5% DMG Red' },
    3: { tier: 3, title: 'Ironbound Paladin', tierLabel: 'T3', power: 62, statSummary: '+76 HP, +12 DEF, +1.0% DMG Red' },
  },
  ranger: {
    1: { tier: 1, title: 'Ranger', tierLabel: 'T1', power: 13, statSummary: '+3 ATK, +0.25% Crit, +0.2% DEF Pen' },
    2: { tier: 2, title: 'Arbalist Marksman', tierLabel: 'T2', power: 30, statSummary: '+7 ATK, +0.55% Crit, +0.5% DEF Pen' },
    3: { tier: 3, title: 'Gale Sharpshooter', tierLabel: 'T3', power: 66, statSummary: '+16 ATK, +1.1% Crit, +1.0% DEF Pen' },
  },
  mage: {
    1: { tier: 1, title: 'Mage', tierLabel: 'T1', power: 15, statSummary: '+3 ATK, +0.4% Skill DMG, +0.3% Crit DMG' },
    2: { tier: 2, title: 'Battle-Mage', tierLabel: 'T2', power: 35, statSummary: '+7 ATK, +0.9% Skill DMG, +0.8% Crit DMG' },
    3: { tier: 3, title: 'Tempest Archmage', tierLabel: 'T3', power: 76, statSummary: '+16 ATK, +2.0% Skill DMG, +1.6% Crit DMG' },
  },
  cavalry: {
    1: { tier: 1, title: 'Cavalry', tierLabel: 'T1', power: 18, statSummary: '+3 ATK, +16 HP, +2 DEF' },
    2: { tier: 2, title: 'Sunlance Charger', tierLabel: 'T2', power: 42, statSummary: '+7 ATK, +38 HP, +5 DEF' },
    3: { tier: 3, title: 'Solar Sovereign Lancer', tierLabel: 'T3', power: 90, statSummary: '+16 ATK, +84 HP, +11 DEF' },
  },
  assassin: {
    1: { tier: 1, title: 'Assassin', tierLabel: 'T1', power: 16, statSummary: '+4 ATK, +0.2% Crit, +0.4% Crit DMG' },
    2: { tier: 2, title: 'Shadow Stalker', tierLabel: 'T2', power: 38, statSummary: '+9 ATK, +0.45% Crit, +1.0% Crit DMG' },
    3: { tier: 3, title: 'Nightblade Sovereign', tierLabel: 'T3', power: 82, statSummary: '+20 ATK, +0.9% Crit, +2.2% Crit DMG' },
  },
};

export interface RaidFactionDef {
  id: RaidFactionId;
  name: string;
  shortName: string;
  accentHex: string;
  bgClass: string;
  borderClass: string;
  enemyName: string;
  bossName: string;
  archetype: EnemyArchetype;
  element: SkillElement | 'Chaos';
  tier: EnemyTier;
  recaptureHint: string;
}

export const RAID_FACTIONS: Record<RaidFactionId, RaidFactionDef> = {
  darkness: {
    id: 'darkness',
    name: 'Darkness Raid',
    shortName: 'Darkness',
    accentHex: '#F43F5E',
    bgClass: 'bg-rose-950/90',
    borderClass: 'border-rose-500/80',
    enemyName: 'Abyssal Vanguard',
    bossName: 'Dread Marshal',
    archetype: 'siege',
    element: 'Shadow',
    tier: 'miniboss',
    recaptureHint: 'Win the Recapture Battle or launch a Garrison Assault to break Darkness occupation.',
  },
  bandits: {
    id: 'bandits',
    name: 'Human Bandit Raid',
    shortName: 'Bandits',
    accentHex: '#F97316',
    bgClass: 'bg-orange-950/90',
    borderClass: 'border-orange-500/80',
    enemyName: 'Iron-Cutthroat Raider',
    bossName: 'Redhand Warchief',
    archetype: 'corsair',
    element: 'Ash',
    tier: 'miniboss',
    recaptureHint: 'Defeat the Bandit Warchief in battle or overwhelm them with Reserve troops.',
  },
  chaos_control: {
    id: 'chaos_control',
    name: 'Chaos Control',
    shortName: 'Chaos',
    accentHex: '#C084FC',
    bgClass: 'bg-purple-950/90',
    borderClass: 'border-fuchsia-500/80',
    enemyName: 'Chaos-Rift Enforcer',
    bossName: 'Chaos Inquisitor',
    archetype: 'general',
    element: 'Chaos',
    tier: 'boss',
    recaptureHint: 'Shatter the Chaos Rift Anchor via Hero Battle or high-power Troop Assault.',
  },
  frostbound: {
    id: 'frostbound',
    name: 'Frostbound Warband',
    shortName: 'Frostbound',
    accentHex: '#38BDF8',
    bgClass: 'bg-sky-950/90',
    borderClass: 'border-sky-400/80',
    enemyName: 'Rime-Cleaver Reaver',
    bossName: 'Frostbound Jarl',
    archetype: 'rime',
    element: 'Void',
    tier: 'miniboss',
    recaptureHint: 'Break the Frostbound shield wall in combat or send a reinforced column.',
  },
  corsairs: {
    id: 'corsairs',
    name: 'Corsair Armada',
    shortName: 'Corsairs',
    accentHex: '#10B981',
    bgClass: 'bg-emerald-950/90',
    borderClass: 'border-emerald-400/80',
    enemyName: 'Black-Sail Marauder',
    bossName: 'Corsair Quartermaster',
    archetype: 'corsair',
    element: 'Blight',
    tier: 'miniboss',
    recaptureHint: 'Clear the Corsair landing party in battle or sweep the harbor with Reserve troops.',
  },
};

export const RAID_FACTION_LIST: RaidFactionId[] = [
  'darkness',
  'bandits',
  'chaos_control',
  'frostbound',
  'corsairs',
];

export const RAID_DURATION_MS = 120_000;
export const RAID_ROLL_INTERVAL_MS = 240_000;
export const MEGACAMP_SUPPRESS_DURATION_MS = 15 * 60 * 1000;

export function createEmptyTroops(): TroopCounts {
  return {
    swordsman: 0,
    ranger: 0,
    mage: 0,
    cavalry: 0,
    assassin: 0,
  };
}

export function normalizeTroops(raw?: Partial<TroopCounts> | null): TroopCounts {
  return {
    swordsman: Math.max(0, Math.floor(raw?.swordsman ?? 0)),
    ranger: Math.max(0, Math.floor(raw?.ranger ?? 0)),
    mage: Math.max(0, Math.floor(raw?.mage ?? 0)),
    cavalry: Math.max(0, Math.floor(raw?.cavalry ?? 0)),
    assassin: Math.max(0, Math.floor(raw?.assassin ?? 0)),
  };
}

export function getTotalTroopCount(counts?: Partial<TroopCounts> | null): number {
  if (!counts) return 0;
  return TROOP_UNIT_IDS.reduce((sum, id) => sum + Math.max(0, Math.floor(counts[id] ?? 0)), 0);
}

export function getTroopPower(
  counts?: Partial<TroopCounts> | null,
  tier: TroopTier = 1
): number {
  if (!counts) return 0;
  return TROOP_UNIT_IDS.reduce(
    (sum, id) =>
      sum + Math.max(0, Math.floor(counts[id] ?? 0)) * TROOP_TIER_META[id][tier].power,
    0
  );
}

export function getCombinedReservePower(state: Pick<GameState, 'armyReserve' | 'armyTier2' | 'armyTier3'>): number {
  return (
    getTroopPower(state.armyReserve, 1) +
    getTroopPower(state.armyTier2, 2) +
    getTroopPower(state.armyTier3, 3)
  );
}

export function getCombinedReserveCount(state: Pick<GameState, 'armyReserve' | 'armyTier2' | 'armyTier3'>): number {
  return (
    getTotalTroopCount(state.armyReserve) +
    getTotalTroopCount(state.armyTier2) +
    getTotalTroopCount(state.armyTier3)
  );
}

export function getPromoteTroopCost(
  fromTier: 1 | 2,
  count = 1
): {
  gold: number;
  refinedOre: number;
  astralOre: number;
  crests: number;
  minHeroLevel: number;
} {
  const qty = Math.max(1, Math.floor(count));
  if (fromTier === 1) {
    return {
      gold: 45 * qty,
      refinedOre: 1 * qty,
      astralOre: 0,
      crests: 1 * qty,
      minHeroLevel: 1,
    };
  }
  return {
    gold: 135 * qty,
    refinedOre: 0,
    astralOre: 1 * qty,
    crests: 2 * qty,
    minHeroLevel: 1,
  };
}

/**
 * Tier 1: Prologue & Act I+
 * Tier 2: Unlocks in Act II (Terravora unlocked after Pelagos Harbinger)
 */
export function isTroopTierUnlocked(
  tier: TroopTier,
  state?: Pick<GameState, 'reclaimedContinents'> | null
): boolean {
  if (tier === 1) return true;
  if (tier === 2) return Boolean(state?.reclaimedContinents?.includes('water'));
  return false;
}

/**
 * True only when the player is nearing the finale of Act I · Pelagos (and hasn't unlocked Act II yet).
 */
export function isNearingEndOfAct1(
  state?: Pick<GameState, 'reclaimedContinents' | 'highestStage' | 'liberatedNodes' | 'level'> | null
): boolean {
  if (!state) return false;
  if (state.reclaimedContinents?.includes('water')) return false;
  if ((state.highestStage ?? 1) >= 42) return true;
  if ((state.level ?? 1) >= 24) return true;
  const lib = state.liberatedNodes ?? [];
  return (
    lib.includes('lumenbrook') ||
    lib.includes('amberfin_pier') ||
    lib.includes('saltwind_reach') ||
    lib.includes('solstice_harbor') ||
    lib.includes('frostcrown_spire')
  );
}

export function getArmyCommandCap(
  state: Pick<GameState, 'level' | 'liberatedNodes' | 'reclaimedContinents'>
): number {
  const conquered = getAllConqueredHubs(state).length;
  return Math.max(
    12,
    12 +
      Math.floor((state.level ?? 1) * 0.85) +
      conquered * 2 +
      (state.reclaimedContinents?.length ?? 0) * 8
  );
}

/**
 * Computes direct Hero stats & Combat Power granted by all 5 permanent Regiments
 * regardless of role (reserve, patrol, garrison, expedition) — zero penalty for deploying!
 * Falls back to legacy soldier counts if `state.regiments` is not present.
 */
export function computeArmyHeroBonuses(
  state: Pick<
    GameState,
    | 'level'
    | 'liberatedNodes'
    | 'reclaimedContinents'
    | 'armyReserve'
    | 'armyTier2'
    | 'armyTier3'
    | 'regiments'
    | 'armyCorps'
  >
): ArmyHeroBonuses {
  const cap = getArmyCommandCap(state);

  if (Array.isArray(state.armyCorps) && state.armyCorps.length > 0) {
    return computeCorpsHeroBonuses(normalizeArmyCorpsList(state.armyCorps, state));
  }

  if (state.regiments) {
    const regs = normalizeRegiments(state.regiments, state);
    const synergies = computeRegimentSynergies(regs);
    const synMult = 1 + synergies.totalBonusPct / 100;

    let atk = 0;
    let hp = 0;
    let def = 0;
    let critRate = 0;
    let critDmg = 0;
    let skillDmgBonus = 0;
    let defPen = 0;
    let dmgRed = 0;
    let armyPower = 0;
    let t1Count = 0;
    let t2Count = 0;
    let totalHeadcount = 0;

    for (const uid of TROOP_UNIT_IDS) {
      const reg = regs[uid];
      const tierWeight = reg.tier === 2 ? 2.1 : 1.0;
      const lvFactor = 0.65 + reg.level * 0.24;
      const scale = lvFactor * tierWeight * synMult;
      const eqSoldiers = getRegimentEquivalentSoldiers(reg);
      totalHeadcount += eqSoldiers;
      if (reg.tier === 2) t2Count += 1;
      else t1Count += 1;

      if (uid === 'swordsman') {
        hp += 28 * scale;
        def += 4.5 * scale;
        dmgRed += 0.35 * (reg.level * 0.25 + 1) * tierWeight * synMult;
      } else if (uid === 'ranger') {
        atk += 6.2 * scale;
        critRate += 0.42 * (reg.level * 0.22 + 1) * tierWeight * synMult;
        defPen += 0.38 * (reg.level * 0.22 + 1) * tierWeight * synMult;
      } else if (uid === 'mage') {
        atk += 6.4 * scale;
        skillDmgBonus += 0.75 * (reg.level * 0.24 + 1) * tierWeight * synMult;
        critDmg += 0.65 * (reg.level * 0.22 + 1) * tierWeight * synMult;
      } else if (uid === 'cavalry') {
        atk += 5.4 * scale;
        hp += 30 * scale;
        def += 3.8 * scale;
      } else if (uid === 'assassin') {
        atk += 8.2 * scale;
        critRate += 0.32 * (reg.level * 0.22 + 1) * tierWeight * synMult;
        critDmg += 0.85 * (reg.level * 0.22 + 1) * tierWeight * synMult;
        defPen += 0.3 * (reg.level * 0.22 + 1) * tierWeight * synMult;
      }
      armyPower += getRegimentEffectivePower(reg) * synMult;
    }

    return {
      activeSoldiers: totalHeadcount,
      totalSoldiers: totalHeadcount,
      commandCap: Math.max(cap, totalHeadcount),
      tierCounts: { t1: t1Count, t2: t2Count, t3: 0 },
      synergyNames: synergies.activeNames,
      synergyBonusPct: synergies.totalBonusPct,
      atk: Math.round(atk),
      hp: Math.round(hp),
      def: Math.round(def),
      critRate: Math.min(20, Number(critRate.toFixed(1))),
      critDmg: Math.min(50, Math.round(critDmg)),
      skillDmgBonus: Math.min(45, Math.round(skillDmgBonus)),
      defPen: Math.min(20, Math.round(defPen)),
      dmgRed: Math.min(14, Math.round(dmgRed)),
      armyPower: Math.round(armyPower),
    };
  }

  const t2 = isTroopTierUnlocked(2, state) ? normalizeTroops(state.armyTier2) : createEmptyTroops();
  const t1 = normalizeTroops(state.armyReserve);
  const totalSoldiers = getTotalTroopCount(t2) + getTotalTroopCount(t1);

  let remaining = cap;
  let usedT2 = 0;
  let usedT1 = 0;
  let atk = 0;
  let hp = 0;
  let def = 0;
  let critRate = 0;
  let critDmg = 0;
  let skillDmgBonus = 0;
  let defPen = 0;
  let dmgRed = 0;
  let armyPower = 0;

  const applyTier = (counts: TroopCounts, tier: TroopTier) => {
    if (remaining <= 0) return;
    const totalInTier = getTotalTroopCount(counts);
    if (totalInTier <= 0) return;
    const scale = totalInTier <= remaining ? 1 : remaining / totalInTier;
    const taken = Math.min(remaining, totalInTier);
    remaining -= taken;
    if (tier === 2) usedT2 += taken;
    else usedT1 += taken;

    const w = tier === 2 ? 2.35 : 1.0;

    const swd = counts.swordsman * scale;
    const rng = counts.ranger * scale;
    const mge = counts.mage * scale;
    const cav = counts.cavalry * scale;
    const asn = counts.assassin * scale;

    hp += swd * 14 * w + cav * 16 * w;
    def += swd * 2.2 * w + cav * 1.9 * w;
    atk += rng * 3.0 * w + mge * 3.0 * w + cav * 2.8 * w + asn * 4.0 * w;

    critRate += rng * 0.22 * w + asn * 0.18 * w;
    critDmg += mge * 0.3 * w + asn * 0.42 * w;
    skillDmgBonus += mge * 0.4 * w;
    defPen += rng * 0.2 * w + asn * 0.15 * w;
    dmgRed += swd * 0.18 * w;

    for (const uid of TROOP_UNIT_IDS) {
      armyPower += counts[uid] * scale * TROOP_TIER_META[uid][tier].power;
    }
  };

  if (isTroopTierUnlocked(2, state)) applyTier(t2, 2);
  applyTier(t1, 1);

  return {
    activeSoldiers: usedT1 + usedT2,
    totalSoldiers,
    commandCap: cap,
    tierCounts: { t1: usedT1, t2: usedT2, t3: 0 },
    atk: Math.round(atk),
    hp: Math.round(hp),
    def: Math.round(def),
    critRate: Math.min(18, Number(critRate.toFixed(1))),
    critDmg: Math.min(45, Math.round(critDmg)),
    skillDmgBonus: Math.min(40, Math.round(skillDmgBonus)),
    defPen: Math.min(18, Math.round(defPen)),
    dmgRed: Math.min(12, Math.round(dmgRed)),
    armyPower: Math.round(armyPower),
  };
}

// =====================================================================
// BARRACKS TIMED DISPATCHES (EXPEDITIONS)
// =====================================================================

export interface DispatchMissionDef {
  id: string;
  title: string;
  subtitle: string;
  durationSec: number;
  minSoldiers: number;
  preferredClasses: TroopUnitId[];
  minHeroLevel: number;
  requiredAct?: 1 | 2;
  rewardsSummary: string;
  baseGold: number;
  baseWood: number;
  baseStone: number;
  baseOre: number;
  baseRefinedOre: number;
  baseAstralOre: number;
  baseShards: number;
  baseSpiritDew: number;
  baseSoulFruit: number;
  rerollCrystalChance: number;
  lockstoneChance: number;
  crestChance: number;
}

export const DISPATCH_MISSIONS: DispatchMissionDef[] = [
  {
    id: 'timber_quarry_run',
    title: 'Timber & Quarry Run',
    subtitle: 'Short supply sweep along Valenport & Reedford logging roads',
    durationSec: 15 * 60,
    minSoldiers: 4,
    preferredClasses: ['swordsman', 'cavalry'],
    minHeroLevel: 1,
    rewardsSummary: 'Gold · Wood · Stone · Ore · Crest Chance',
    baseGold: 180,
    baseWood: 10,
    baseStone: 10,
    baseOre: 6,
    baseRefinedOre: 0,
    baseAstralOre: 0,
    baseShards: 2,
    baseSpiritDew: 0,
    baseSoulFruit: 0,
    rerollCrystalChance: 0,
    lockstoneChance: 0,
    crestChance: 0.45,
  },
  {
    id: 'grove_relic_search',
    title: 'Shrine Relic Expedition',
    subtitle: 'Arcanist & scout detachment exploring tidewrecks and sacred wells',
    durationSec: 30 * 60,
    minSoldiers: 6,
    preferredClasses: ['mage', 'ranger'],
    minHeroLevel: 1,
    rewardsSummary: 'Gold · Refined Ore · Star Shards · Spirit Dew',
    baseGold: 340,
    baseWood: 6,
    baseStone: 6,
    baseOre: 10,
    baseRefinedOre: 2,
    baseAstralOre: 0,
    baseShards: 5,
    baseSpiritDew: 3,
    baseSoulFruit: 0,
    rerollCrystalChance: 0.35,
    lockstoneChance: 0,
    crestChance: 0.65,
  },
  {
    id: 'merc_supply_intercept',
    title: 'Mercenary Caravan Intercept',
    subtitle: 'Ambush Copper & Iron Guild couriers carrying forge seals and crests',
    durationSec: 60 * 60,
    minSoldiers: 8,
    preferredClasses: ['assassin', 'cavalry'],
    minHeroLevel: 1,
    rewardsSummary: 'Gold · Class Crests · Soul Fruit · Reroll Crystal',
    baseGold: 680,
    baseWood: 8,
    baseStone: 8,
    baseOre: 14,
    baseRefinedOre: 4,
    baseAstralOre: 0,
    baseShards: 9,
    baseSpiritDew: 4,
    baseSoulFruit: 1,
    rerollCrystalChance: 0.85,
    lockstoneChance: 0.15,
    crestChance: 1.0,
  },
  {
    id: 'sunforge_vault_convoy',
    title: 'Deep Sunforge Convoy',
    subtitle: 'Heavy expedition through Terravora canyon veins and Titan ruins',
    durationSec: 120 * 60,
    minSoldiers: 12,
    preferredClasses: ['cavalry', 'mage'],
    minHeroLevel: 1,
    requiredAct: 2,
    rewardsSummary: 'High Gold · Astral Ore · Aether Lockstone · Crests',
    baseGold: 1450,
    baseWood: 12,
    baseStone: 14,
    baseOre: 22,
    baseRefinedOre: 7,
    baseAstralOre: 3,
    baseShards: 16,
    baseSpiritDew: 6,
    baseSoulFruit: 2,
    rerollCrystalChance: 1.0,
    lockstoneChance: 0.55,
    crestChance: 1.0,
  },
];

export function rollDispatchRewards(
  def: DispatchMissionDef,
  unitId: TroopUnitId,
  tier: TroopTier,
  count: number
) {
  const affinityMult = def.preferredClasses.includes(unitId) ? 1.25 : 1.0;
  const tierMult = tier === 3 ? 1.65 : tier === 2 ? 1.3 : 1.0;
  const squadScale = Math.min(1.5, 1 + Math.max(0, count - def.minSoldiers) * 0.04);
  const mult = affinityMult * tierMult * squadScale;

  const bonusRoll = (p: number) =>
    Math.random() < Math.min(1, p * affinityMult * (tier === 3 ? 1.3 : 1)) ? 1 : 0;

  return {
    gold: Math.round(def.baseGold * mult),
    wood: Math.round(def.baseWood * mult),
    stone: Math.round(def.baseStone * mult),
    ore: Math.round(def.baseOre * mult),
    refinedOre: Math.round(def.baseRefinedOre * mult),
    astralOre: Math.round(def.baseAstralOre * mult),
    shards: Math.round(def.baseShards * mult),
    spiritDew: Math.round(def.baseSpiritDew * mult),
    soulFruit: Math.round(def.baseSoulFruit * mult),
    rerollTokens: bonusRoll(def.rerollCrystalChance),
    lockTokens: bonusRoll(def.lockstoneChance),
    crests: bonusRoll(def.crestChance) + (tier >= 2 && def.crestChance >= 0.65 ? 1 : 0),
    crestUnitId: unitId,
  };
}

// =====================================================================
// MAP PATROLS (PREVENT AMBUSHES, REVEAL MERCS, GATHER SPOILS)
// =====================================================================

export interface PatrolRegionDef {
  id: string;
  name: string;
  continentId: 'water' | 'earth';
  minSoldiers: number;
  maxSoldiers: number;
  unlockRequirementLabel: string;
  recommendedUnit: TroopUnitId;
  goldPerMinBase: number;
  orePer3MinChance: number;
}

export const PATROL_REGIONS: PatrolRegionDef[] = [
  {
    id: 'pelagos_south_roads',
    name: 'Southern Straits Roads',
    continentId: 'water',
    minSoldiers: 3,
    maxSoldiers: 8,
    unlockRequirementLabel: 'Clear Valenport Prologue',
    recommendedUnit: 'ranger',
    goldPerMinBase: 14,
    orePer3MinChance: 0.45,
  },
  {
    id: 'pelagos_fjord_coast',
    name: 'Tidehollow & Reef Lanes',
    continentId: 'water',
    minSoldiers: 4,
    maxSoldiers: 10,
    unlockRequirementLabel: 'Liberate Mistwatch or Reef Trade City',
    recommendedUnit: 'cavalry',
    goldPerMinBase: 22,
    orePer3MinChance: 0.65,
  },
  {
    id: 'pelagos_northern_reach',
    name: 'Solstice & Spire Perimeter',
    continentId: 'water',
    minSoldiers: 5,
    maxSoldiers: 12,
    unlockRequirementLabel: 'Liberate Lumenbrook or Solstice Harbor',
    recommendedUnit: 'assassin',
    goldPerMinBase: 30,
    orePer3MinChance: 0.85,
  },
  {
    id: 'terra_canyon_routes',
    name: 'Terravora Canyon Caravans',
    continentId: 'earth',
    minSoldiers: 5,
    maxSoldiers: 14,
    unlockRequirementLabel: 'Shatter the Eastern Storm-Wall',
    recommendedUnit: 'cavalry',
    goldPerMinBase: 55,
    orePer3MinChance: 1.0,
  },
  {
    id: 'terra_sunforge_rim',
    name: 'Sunforge & Gorge Rim',
    continentId: 'earth',
    minSoldiers: 6,
    maxSoldiers: 16,
    unlockRequirementLabel: 'Liberate Iron Bastion, Cragspire, or Sunforge Citadel',
    recommendedUnit: 'swordsman',
    goldPerMinBase: 85,
    orePer3MinChance: 1.0,
  },
];

export function isPatrolRegionUnlocked(regionId: string, state: GameState): boolean {
  const lib = state.liberatedNodes ?? [];
  const waterRecl = state.reclaimedContinents.includes('water');
  const earthRecl = state.reclaimedContinents.includes('earth');
  if (regionId === 'pelagos_south_roads') {
    return waterRecl || lib.includes('valenport_prologue');
  }
  if (regionId === 'pelagos_fjord_coast') {
    return waterRecl || lib.includes('mistwatch') || lib.includes('reef_trade_city');
  }
  if (regionId === 'pelagos_northern_reach') {
    return waterRecl || lib.includes('lumenbrook') || lib.includes('solstice_harbor');
  }
  if (regionId === 'terra_canyon_routes') {
    return hasTerravoraUnlocked(state);
  }
  if (regionId === 'terra_sunforge_rim') {
    return (
      earthRecl ||
      lib.includes('ironroot_bastion') ||
      lib.includes('cragspire_city') ||
      lib.includes('sunforge_citadel') ||
      lib.includes('coppervein_hold')
    );
  }
  return false;
}

export function getPatrolPowerForAssignment(p?: TroopPatrolAssignment | null): number {
  if (!p) return 0;
  return getTroopPower(p.units, 1);
}

export function getTotalPatrolSoldiers(state: Pick<GameState, 'mapPatrols'>): number {
  const patrols = state.mapPatrols ?? {};
  return Object.values(patrols).reduce((sum, p) => sum + getTotalTroopCount(p.units), 0);
}

/**
 * Active patrol soldiers slow roaming hunters and reduce ambush frequency (up to 65% mitigation).
 */
export function getPatrolAmbushMitigationPct(
  state: Pick<GameState, 'mapPatrols' | 'armyCorps'>
): number {
  let total = getTotalPatrolSoldiers(state);
  if (Array.isArray(state.armyCorps) && state.armyCorps.length > 0) {
    const corpsPatrol = state.armyCorps
      .filter((c) => c.role === 'patrol')
      .reduce((sum, c) => sum + getTotalTroopCount(c.troops), 0);
    total = Math.max(total, corpsPatrol);
  }
  if (total <= 0) return 0;
  return Math.min(65, Math.round(total * 3.5));
}

// =====================================================================
// TOWN GARRISON PERKS
// =====================================================================

export interface TownGarrisonPerkSummary {
  goldBonusPct: number;
  expBonusPct: number;
  wallDefenseBonus: number;
  arcanePotencyPct: number;
  bountySupportCount: number;
}

export function getTownGarrisonPerks(garrison?: Partial<TroopCounts> | null): TownGarrisonPerkSummary {
  const g = normalizeTroops(garrison);
  const frontline = g.swordsman + g.cavalry;
  const scouts = g.ranger + g.assassin;
  const mages = g.mage;
  return {
    goldBonusPct: Math.min(60, frontline * 6 + g.cavalry * 2),
    expBonusPct: Math.min(50, frontline * 5 + mages * 3),
    wallDefenseBonus: scouts * 12 + mages * 8,
    arcanePotencyPct: Math.min(10, mages * 2),
    bountySupportCount: scouts,
  };
}

// =====================================================================
// CAMP SWEEP & VANGUARD SIEGE SUPPORT
// =====================================================================

export function getCampSweepRequirement(recommendedCp = 5000): {
  requiredTroopPower: number;
  gold: number;
  wood: number;
  stone: number;
  ore: number;
} {
  const reqPower = Math.max(80, Math.min(1800, Math.round(Math.sqrt(Math.max(1000, recommendedCp)) * 2.2)));
  const tierScale = recommendedCp >= 40000 ? 3 : recommendedCp >= 15000 ? 2 : 1;
  return {
    requiredTroopPower: reqPower,
    gold: 110 * tierScale,
    wood: 4 * tierScale,
    stone: 4 * tierScale,
    ore: 3 * tierScale,
  };
}

export function buildVanguardSiegeBuff(
  state: Pick<GameState, 'armyReserve' | 'armyTier2' | 'regiments' | 'armyCorps' | 'reclaimedContinents'>
): {
  unitsUsed: TroopCounts;
  soldiersCommitted: number;
  bossHpCutPct: number;
  shieldCutPct: number;
  label: string;
} | null {
  if (Array.isArray(state.armyCorps) && state.armyCorps.length > 0) {
    const corpsList = normalizeArmyCorpsList(state.armyCorps, state);
    const activePool = corpsList.filter((c) => getTotalTroopCount(c.troops) > 0);
    if (activePool.length === 0) return null;
    const unitsUsed = createEmptyTroops();
    let totalSoldiers = 0;
    let power = 0;
    // Prefer Idle/Patrol/Scavenge Corps first, then Garrison Corps as vanguard support
    const sorted = [...activePool].sort((a, b) => {
      const rank = (r: ArmyCorpsRole) => (r === 'idle' ? 0 : r === 'patrol' ? 1 : r === 'scavenge' ? 2 : 3);
      return rank(a.role) - rank(b.role);
    });
    for (const c of sorted) {
      const tr = normalizeTroops(c.troops);
      for (const uid of TROOP_UNIT_IDS) unitsUsed[uid] += tr[uid];
      totalSoldiers += getTotalTroopCount(tr);
      power += getCorpsPower(c);
    }
    const commitMax = Math.min(20, Math.max(4, totalSoldiers));
    const bossHpCutPct = Math.min(22, Math.max(8, Math.round(6 + commitMax * 0.85)));
    const shieldCutPct = Math.min(35, Math.max(12, Math.round(10 + power * 0.05)));
    return {
      unitsUsed,
      soldiersCommitted: commitMax,
      bossHpCutPct,
      shieldCutPct,
      label: `${sorted.length} Corps Vanguard (-${bossHpCutPct}% Boss HP · -${shieldCutPct}% Armor/Shield)`,
    };
  }

  const tier2Unlocked = isTroopTierUnlocked(2, state);
  const reserve = normalizeTroops(state.armyReserve);
  const reserveT2 = tier2Unlocked ? normalizeTroops(state.armyTier2) : createEmptyTroops();
  const availT1 = getTotalTroopCount(reserve);
  const availT2 = getTotalTroopCount(reserveT2);
  const totalWeighted = availT1 + availT2 * 2;
  const regPowerBonus = state.regiments
    ? Math.round(
        TROOP_UNIT_IDS.reduce(
          (sum, uid) => sum + getRegimentEffectivePower(state.regiments![uid]),
          0
        ) * 0.35
      )
    : 0;
  if (totalWeighted < 4 && !state.regiments) return null;

  const commitMax = Math.min(12, Math.max(state.regiments ? 6 : 0, totalWeighted));
  const unitsUsed = createEmptyTroops();
  let rem = commitMax;
  for (const uid of TROOP_UNIT_IDS) {
    if (rem <= 0) break;
    const take = Math.min(rem, reserve[uid]);
    if (take > 0) {
      unitsUsed[uid] = take;
      rem -= take;
    }
  }
  const power = Math.max(getTroopPower(unitsUsed, 1), regPowerBonus);
  const bossHpCutPct = Math.min(22, Math.max(10, Math.round(8 + commitMax * 1.1)));
  const shieldCutPct = Math.min(35, Math.max(15, Math.round(12 + power * 0.1)));

  return {
    unitsUsed,
    soldiersCommitted: commitMax,
    bossHpCutPct,
    shieldCutPct,
    label: `${commitMax} Vanguard (-${bossHpCutPct}% Boss HP · -${shieldCutPct}% Armor/Shield)`,
  };
}

export function getTownGarrisonCap(
  tier: string,
  level: number
): number {
  const lv = Math.max(1, Math.min(MAX_HUB_UPGRADE_LEVEL, Math.round(level)));
  if (tier === 'capital') return 5 + (lv >= 5 ? 3 : lv >= 3 ? 2 : lv >= 2 ? 1 : 0);
  if (tier === 'city') return 5 + Math.floor(lv / 2);
  return 5 + Math.floor((lv - 1) / 2);
}

export function getTownWallPower(
  tier: string,
  level: number
): number {
  const lv = Math.max(1, Math.min(MAX_HUB_UPGRADE_LEVEL, Math.round(level)));
  if (tier === 'capital') return 90 + (lv - 1) * 55;
  if (tier === 'city') return 65 + (lv - 1) * 42;
  return 40 + (lv - 1) * 28;
}

export function getTownDefenseTotal(
  tier: string,
  level: number,
  garrison?: Partial<TroopCounts> | null
): number {
  const perks = getTownGarrisonPerks(garrison);
  return getTownWallPower(tier, level) + getTroopPower(garrison) + perks.wallDefenseBonus;
}

export function getTrainBatchCost(unitId: TroopUnitId, count: number): {
  gold: number;
  wood: number;
  stone: number;
  durationMs: number;
} {
  const def = TROOP_UNITS[unitId];
  const qty = Math.max(1, Math.floor(count));
  return {
    gold: def.goldCost * qty,
    wood: def.woodCost * qty,
    stone: def.stoneCost * qty,
    durationMs: def.trainSec * qty * 1000,
  };
}

export function resolveActiveTrainingQueue(
  queue: TrainingBatch[],
  reserve: TroopCounts,
  nowMs = Date.now()
): {
  nextQueue: TrainingBatch[];
  nextReserve: TroopCounts;
  completedCount: number;
} {
  if (!queue || queue.length === 0) {
    return { nextQueue: queue ?? [], nextReserve: reserve, completedCount: 0 };
  }
  const nextQueue: TrainingBatch[] = [];
  const nextReserve = { ...reserve };
  let completedCount = 0;
  for (const batch of queue) {
    if (nowMs >= batch.completesAt) {
      nextReserve[batch.unitId] = (nextReserve[batch.unitId] ?? 0) + batch.count;
      completedCount += batch.count;
    } else {
      nextQueue.push(batch);
    }
  }
  return { nextQueue, nextReserve, completedCount };
}

export const OUTPOST_RAID_INFO: Record<
  string,
  { id: string; name: string; defaultFaction: RaidFactionId }
> = {
  outpost_dreadreef: {
    id: 'outpost_dreadreef',
    name: 'Dreadreef Camp',
    defaultFaction: 'corsairs',
  },
  outpost_ashen_fang: {
    id: 'outpost_ashen_fang',
    name: 'Ashen Fang Encampment',
    defaultFaction: 'bandits',
  },
  outpost_rimeblight: {
    id: 'outpost_rimeblight',
    name: 'Rimeblight Watch',
    defaultFaction: 'frostbound',
  },
  outpost_gloomwake: {
    id: 'outpost_gloomwake',
    name: 'Gloomwake Bastion',
    defaultFaction: 'darkness',
  },
  outpost_gorgewatch: {
    id: 'outpost_gorgewatch',
    name: 'Gorgewatch Keep',
    defaultFaction: 'bandits',
  },
  outpost_slaghammer: {
    id: 'outpost_slaghammer',
    name: 'Slaghammer Watch',
    defaultFaction: 'darkness',
  },
  outpost_mudjaw: {
    id: 'outpost_mudjaw',
    name: 'Mudjaw Redoubt',
    defaultFaction: 'bandits',
  },
  outpost_ironmaw: {
    id: 'outpost_ironmaw',
    name: 'Ironmaw Bastion',
    defaultFaction: 'chaos_control',
  },
};

export const MEGACAMP_INFO: Record<
  string,
  { id: string; name: string; faction: 'bandits' | 'darkness'; bossName: string }
> = {
  megacamp_redhand: {
    id: 'megacamp_redhand',
    name: 'Redhand Fortress',
    faction: 'bandits',
    bossName: 'Redhand Warchief',
  },
  megacamp_eclipse: {
    id: 'megacamp_eclipse',
    name: 'Obsidian Eclipse Citadel',
    faction: 'darkness',
    bossName: 'Dread Marshal',
  },
};

export const TOWN_SOURCE_CAMP_MAP: Record<string, string> = {
  mistwatch: 'outpost_dreadreef',
  tidehollow: 'outpost_dreadreef',
  reef_trade_city: 'outpost_dreadreef',
  shellcove: 'outpost_ashen_fang',
  reedford: 'outpost_ashen_fang',
  frostveil_outpost: 'outpost_rimeblight',
  solstice_harbor: 'outpost_rimeblight',
  lumenbrook: 'outpost_gloomwake',
  saltwind_reach: 'outpost_gloomwake',
  amberfin_pier: 'outpost_gloomwake',
  sandstone_crossing: 'outpost_gorgewatch',
  terracotta_landing: 'outpost_gorgewatch',
  terra_ii_2a: 'outpost_gorgewatch',
  terra_ii_2b: 'outpost_gorgewatch',
  canyon_ward: 'outpost_gorgewatch',
  redrock_crossing: 'outpost_gorgewatch',
  ochre_terrace: 'outpost_slaghammer',
  terra_ii_7a: 'outpost_slaghammer',
  ironroot_bastion: 'outpost_slaghammer',
  terra_ii_15a: 'outpost_mudjaw',
  mossforge_hollow: 'outpost_mudjaw',
  granite_spire: 'outpost_mudjaw',
  coppervein_hold: 'outpost_ironmaw',
  amber_quarry: 'outpost_ironmaw',
  cragspire_city: 'outpost_ironmaw',
  basalt_reach: 'outpost_ironmaw',
  sunforge_citadel: 'outpost_ironmaw',
};

export function getSourceCampForTown(townId: string): string {
  return TOWN_SOURCE_CAMP_MAP[townId] ?? 'outpost_gloomwake';
}

export function getCampDisplayName(campId?: string): string {
  if (!campId) return 'Gloomwake Bastion';
  return OUTPOST_RAID_INFO[campId]?.name ?? campId;
}

const HIGH_PRESSURE_SETTLEMENTS = new Set([
  'lumenbrook',
  'amberfin_pier',
  'saltwind_reach',
  'frostveil_outpost',
  'redrock_crossing',
  'amber_quarry',
  'basalt_reach',
]);

export function getRecaptureRequiredTroops(
  tier: string,
  hubLv: number,
  townId?: string,
  factionId?: RaidFactionId
): number {
  const lv = Math.max(1, Math.min(MAX_HUB_UPGRADE_LEVEL, Math.round(levelClamp(hubLv))));
  const heavyFaction = factionId === 'chaos_control' || factionId === 'darkness';

  if (tier === 'settlement') {
    const highPressure = Boolean(townId && HIGH_PRESSURE_SETTLEMENTS.has(townId));
    const req = lv >= 3 || (highPressure && lv >= 2) || heavyFaction ? 3 : 2;
    return Math.max(2, Math.min(3, req));
  }
  if (tier === 'city') {
    let req = lv >= 4 ? 5 : lv >= 2 ? 4 : 3;
    if (townId === 'solstice_harbor' || heavyFaction) {
      req = Math.min(5, req + 1);
    }
    return Math.max(3, Math.min(5, req));
  }
  if (tier === 'capital') {
    return Math.min(7, 5 + Math.floor((lv - 1) / 2));
  }
  if (tier === 'outpost') return lv >= 3 ? 5 : 4;
  if (tier === 'cove') return 4;
  if (tier === 'lore') return 5;
  if (tier === 'dungeon') return 6;
  if (tier === 'megacamp') return 7;
  return 2;
}

function levelClamp(lv: number): number {
  return Number.isFinite(lv) ? lv : 1;
}

export function isMegaCampPermanentlyCleared(
  campId: string,
  state: Pick<GameState, 'clearedOutposts' | 'liberatedNodes' | 'reclaimedContinents'>
): boolean {
  if (!state.reclaimedContinents?.includes('water')) return false;
  return Boolean(
    state.clearedOutposts?.includes(campId) || state.liberatedNodes?.includes(campId)
  );
}

export function isAct1FullyLiberated(
  state: Pick<GameState, 'clearedOutposts' | 'liberatedNodes' | 'reclaimedContinents'>
): boolean {
  return (
    Boolean(state.reclaimedContinents?.includes('water')) &&
    isMegaCampPermanentlyCleared('megacamp_redhand', state) &&
    isMegaCampPermanentlyCleared('megacamp_eclipse', state)
  );
}

export function isCampCleared(
  campId: string,
  state: Pick<GameState, 'clearedOutposts' | 'liberatedNodes' | 'reclaimedContinents'>
): boolean {
  if (campId.startsWith('megacamp_')) {
    return isMegaCampPermanentlyCleared(campId, state);
  }
  if (
    (campId === 'outpost_dreadreef' ||
      campId === 'outpost_ashen_fang' ||
      campId === 'outpost_rimeblight' ||
      campId === 'outpost_gloomwake') &&
    state.reclaimedContinents.includes('water')
  ) {
    return true;
  }
  if (
    (campId === 'outpost_gorgewatch' ||
      campId === 'outpost_slaghammer' ||
      campId === 'outpost_mudjaw' ||
      campId === 'outpost_ironmaw') &&
    state.reclaimedContinents.includes('earth')
  ) {
    return true;
  }
  return (
    state.clearedOutposts.includes(campId) || state.liberatedNodes.includes(campId)
  );
}

export function getAllConqueredHubs(
  state: Pick<GameState, 'liberatedNodes' | 'reclaimedContinents'>
) {
  const result: Array<{
    id: string;
    name: string;
    tier: 'capital' | 'city' | 'settlement';
    continentId: string;
    recommendedCp: number;
    bossName?: string;
    position: [number, number];
  }> = [];

  for (const c of CONTINENTS) {
    for (const s of c.settlements ?? []) {
      if (!isUpgradeableHubTier(s.tier)) continue;
      if (!isHubConquered(s.id, s.tier, state)) continue;
      result.push({
        id: s.id,
        name: s.name,
        tier: s.tier,
        continentId: c.id,
        recommendedCp: s.recommendedCp ?? (s.tier === 'capital' ? 580 : s.tier === 'city' ? 1800 : 1000),
        bossName: s.bossName,
        position: s.position,
      });
    }
  }
  return result;
}

export function isFactionSuppressed(
  factionId: RaidFactionId,
  state: Partial<Pick<GameState, 'raidSuppressionUntil' | 'clearedOutposts' | 'liberatedNodes' | 'reclaimedContinents'>>,
  nowMs = Date.now()
): boolean {
  const libState = {
    clearedOutposts: state.clearedOutposts ?? [],
    liberatedNodes: state.liberatedNodes ?? [],
    reclaimedContinents: state.reclaimedContinents ?? [],
  };
  if (factionId === 'bandits' && isMegaCampPermanentlyCleared('megacamp_redhand', libState)) {
    return true;
  }
  if (
    (factionId === 'darkness' || factionId === 'chaos_control') &&
    isMegaCampPermanentlyCleared('megacamp_eclipse', libState)
  ) {
    return true;
  }
  const sup = state.raidSuppressionUntil;
  if (!sup) return false;
  if (factionId === 'bandits') return (sup.bandits ?? 0) > nowMs;
  if (factionId === 'darkness' || factionId === 'chaos_control') {
    return (sup.darkness ?? 0) > nowMs;
  }
  return false;
}

export function rollNextTownThreat(
  state: GameState,
  nowMs = Date.now()
): TownThreatState | null {
  const existingThreats = state.townThreats ?? {};
  const existingList = Object.values(existingThreats);
  const activeCount = existingList.length;
  const activeRaidCount = existingList.filter((t) => t.status === 'raid').length;
  if (activeRaidCount >= 1 || activeCount >= 2) return null;
  if (Math.random() > 0.55) return null;

  const availableFactions = RAID_FACTION_LIST.filter(
    (f) => !isFactionSuppressed(f, state, nowMs)
  );
  if (availableFactions.length === 0) return null;

  const earthUnlocked = hasTerravoraUnlocked(state);
  const airUnlocked = hasAetherisUnlocked(state);
  const conquered = getAllConqueredHubs(state).filter((h) => {
    const validCont =
      h.continentId === 'water' ||
      (earthUnlocked && h.continentId === 'earth') ||
      (airUnlocked && h.continentId === 'air');
    if (!validCont || h.id === 'valenport' || existingThreats[h.id]) return false;
    const campId = getSourceCampForTown(h.id);
    if (isCampCleared(campId, state)) return false;
    const campInfo = OUTPOST_RAID_INFO[campId];
    if (campInfo && isFactionSuppressed(campInfo.defaultFaction, state, nowMs)) {
      return false;
    }
    // Towns, villages, and hamlets can ONLY be attacked when their nearest protecting City/Capital is captured.
    if (!isDefendableSettlement(h.id, h.tier)) {
      const cont = CONTINENTS.find((c) => c.id === h.continentId);
      const protector = cont
        ? getProtectingCityForSettlement(h.id, cont.settlements ?? [])
        : null;
      if (protector && existingThreats[protector.id]?.status !== 'captured') {
        return false;
      }
    }
    return true;
  });
  if (conquered.length === 0) return null;

  const target = conquered[Math.floor(Math.random() * conquered.length)];
  const sourceCampId = getSourceCampForTown(target.id);
  const campInfo = OUTPOST_RAID_INFO[sourceCampId];
  const factionId =
    campInfo && !isFactionSuppressed(campInfo.defaultFaction, state, nowMs) && Math.random() < 0.65
      ? campInfo.defaultFaction
      : availableFactions[Math.floor(Math.random() * availableFactions.length)];
  const hubLv = Math.max(1, Math.min(MAX_HUB_UPGRADE_LEVEL, state.settlementLevels?.[target.id] ?? 1));
  const requiredTroops = getRecaptureRequiredTroops(
    target.tier,
    hubLv,
    target.id,
    factionId
  );
  const wallPow = getTownWallPower(target.tier, hubLv);
  const actBonus = target.continentId === 'air' ? 85 : target.continentId === 'earth' ? 40 : 0;
  const power = Math.round(wallPow + requiredTroops * 12 + actBonus);

  return {
    townId: target.id,
    factionId,
    sourceCampId,
    requiredTroops,
    status: 'raid',
    power,
    startedAt: nowMs,
    expiresAt: nowMs + RAID_DURATION_MS,
  };
}

// =====================================================================
// TROOP SYSTEM FIX C: PERMANENT REGIMENT SQUADS
// (5 Regiments · Lv 1–50 · Tier 1 in Act I, Tier 2 in Act II only)
// =====================================================================

export const MAX_REGIMENT_LEVEL = 50;

export const REGIMENT_ROLE_META: Record<
  RegimentRole,
  { id: RegimentRole; label: string; shortLabel: string; desc: string; accent: string }
> = {
  reserve: {
    id: 'reserve',
    label: 'Reserve',
    shortLabel: 'RSV',
    desc: 'Ready at Barracks for Recapture Assaults & Vanguard Boss Buffs.',
    accent: '#94A3B8',
  },
  patrol: {
    id: 'patrol',
    label: 'Patrol',
    shortLabel: 'PTR',
    desc: 'Slows roaming Mercenaries & passively generates Gold, Ore & Shards.',
    accent: '#34D399',
  },
  garrison: {
    id: 'garrison',
    label: 'Garrison',
    shortLabel: 'GRN',
    desc: 'Fortifies all conquered towns automatically to prevent raids.',
    accent: '#FBBF24',
  },
  expedition: {
    id: 'expedition',
    label: 'Expedition',
    shortLabel: 'EXP',
    desc: 'Runs timed missions for Gold, Ore, Refined Ore, Crystals & Crests.',
    accent: '#38BDF8',
  },
};

export const REGIMENT_ROLES: RegimentRole[] = ['reserve', 'patrol', 'garrison', 'expedition'];

export function createDefaultRegiments(): RegimentMap {
  return {
    swordsman: { unitId: 'swordsman', level: 1, tier: 1, role: 'garrison' },
    ranger: { unitId: 'ranger', level: 1, tier: 1, role: 'patrol' },
    mage: { unitId: 'mage', level: 1, tier: 1, role: 'reserve' },
    cavalry: { unitId: 'cavalry', level: 1, tier: 1, role: 'reserve' },
    assassin: { unitId: 'assassin', level: 1, tier: 1, role: 'reserve' },
  };
}

export function normalizeRegiments(
  raw?: Partial<Record<TroopUnitId, Partial<RegimentState>>> | null,
  state?: Pick<GameState, 'reclaimedContinents'> | null
): RegimentMap {
  const defaults = createDefaultRegiments();
  const tier2Allowed = isTroopTierUnlocked(2, state);
  const out = {} as RegimentMap;
  for (const uid of TROOP_UNIT_IDS) {
    const base = defaults[uid];
    const item = raw?.[uid];
    const roleRaw = item?.role;
    const role: RegimentRole =
      roleRaw === 'reserve' ||
      roleRaw === 'patrol' ||
      roleRaw === 'garrison' ||
      roleRaw === 'expedition'
        ? roleRaw
        : base.role;
    const tier: 1 | 2 = item?.tier === 2 && tier2Allowed ? 2 : 1;
    out[uid] = {
      unitId: uid,
      level: Math.max(1, Math.min(MAX_REGIMENT_LEVEL, Math.floor(item?.level ?? base.level))),
      tier,
      role,
      expeditionDefId: item?.expeditionDefId ?? null,
      expeditionStartedAt: item?.expeditionStartedAt ?? null,
      expeditionCompletesAt: item?.expeditionCompletesAt ?? null,
      pendingGold: Math.max(0, Math.floor(item?.pendingGold ?? 0)),
      pendingOre: Math.max(0, Math.floor(item?.pendingOre ?? 0)),
      pendingShards: Math.max(0, Math.floor(item?.pendingShards ?? 0)),
      pendingCrests: Math.max(0, Math.floor(item?.pendingCrests ?? 0)),
    };
  }
  return out;
}

/**
 * One-time migration from legacy per-soldier counts into permanent Regiment Squads.
 */
export function deriveRegimentsFromLegacyState(
  state: Pick<
    GameState,
    | 'regiments'
    | 'armyReserve'
    | 'armyTier2'
    | 'townGarrisons'
    | 'mapPatrols'
    | 'reclaimedContinents'
  >
): RegimentMap {
  if (state.regiments) {
    return normalizeRegiments(state.regiments, state);
  }
  const regs = createDefaultRegiments();
  const tier2Allowed = isTroopTierUnlocked(2, state);
  const t1 = normalizeTroops(state.armyReserve);
  const t2 = normalizeTroops(state.armyTier2);
  const garrisonTotals = createEmptyTroops();
  for (const g of Object.values(state.townGarrisons ?? {})) {
    for (const uid of TROOP_UNIT_IDS) garrisonTotals[uid] += Math.max(0, Math.floor(g?.[uid] ?? 0));
  }
  const patrolTotals = createEmptyTroops();
  for (const p of Object.values(state.mapPatrols ?? {})) {
    for (const uid of TROOP_UNIT_IDS) patrolTotals[uid] += Math.max(0, Math.floor(p?.units?.[uid] ?? 0));
  }

  for (const uid of TROOP_UNIT_IDS) {
    const ownedUnits = t1[uid] + t2[uid] * 2 + garrisonTotals[uid] + patrolTotals[uid];
    const derivedLevel = Math.max(1, Math.min(MAX_REGIMENT_LEVEL, 1 + Math.floor(ownedUnits / 3)));
    const derivedTier: 1 | 2 = tier2Allowed && t2[uid] > 0 ? 2 : 1;
    let role: RegimentRole = regs[uid].role;
    if (patrolTotals[uid] > garrisonTotals[uid] && patrolTotals[uid] > t1[uid]) {
      role = 'patrol';
    } else if (garrisonTotals[uid] > t1[uid]) {
      role = 'garrison';
    } else if (ownedUnits > 0) {
      role = 'reserve';
    }
    regs[uid] = {
      unitId: uid,
      level: derivedLevel,
      tier: derivedTier,
      role,
      expeditionDefId: null,
      expeditionStartedAt: null,
      expeditionCompletesAt: null,
      pendingGold: 0,
      pendingOre: 0,
      pendingShards: 0,
      pendingCrests: 0,
    };
  }
  return regs;
}

export function getRegimentEquivalentSoldiers(reg: RegimentState): number {
  const tierFactor = reg.tier === 2 ? 1.5 : 1;
  return Math.max(2, Math.round((2 + reg.level * 0.7) * tierFactor));
}

export function getRegimentEffectivePower(reg: RegimentState): number {
  const baseUnitPower = TROOP_TIER_META[reg.unitId][reg.tier].power;
  const lvScale = 1.4 + (reg.level - 1) * 0.65;
  return Math.round(baseUnitPower * lvScale);
}

export function getRegimentUpgradeCost(
  currentLevel: number,
  levels = 1
): { gold: number; wood: number; stone: number; levelsGained: number } {
  const start = Math.max(1, Math.floor(currentLevel));
  const maxAdd = Math.max(0, MAX_REGIMENT_LEVEL - start);
  const qty = Math.min(Math.max(1, Math.floor(levels)), maxAdd);
  let gold = 0;
  let wood = 0;
  let stone = 0;
  for (let i = 0; i < qty; i++) {
    const lv = start + i;
    gold += Math.round(32 + lv * 22 + Math.pow(lv, 1.32) * 3);
    wood += Math.max(1, Math.floor(1 + lv * 0.55));
    stone += Math.max(1, Math.floor(1 + lv * 0.45));
  }
  return { gold, wood, stone, levelsGained: qty };
}

export function getRegimentPromoteCost(reg: RegimentState): {
  gold: number;
  refinedOre: number;
  crests: number;
  minLevel: number;
} {
  return {
    gold: 260,
    refinedOre: 4,
    crests: 3,
    minLevel: Math.min(5, reg.level > 0 ? 5 : 5),
  };
}

export interface RegimentSynergyInfo {
  id: string;
  name: string;
  bonusPct: number;
  requirement: string;
  active: boolean;
}

export function computeRegimentSynergies(regs: RegimentMap): {
  synergies: RegimentSynergyInfo[];
  activeNames: string[];
  totalBonusPct: number;
} {
  const shieldwallActive = regs.swordsman.level >= 3 && regs.cavalry.level >= 3;
  const arcaneVolleyActive = regs.ranger.level >= 3 && regs.mage.level >= 3;
  const vanguardStrikeActive = regs.cavalry.level >= 5 && regs.assassin.level >= 5;
  const fullOrderActive = TROOP_UNIT_IDS.every((uid) => regs[uid].level >= 8);
  const veteranTierActive = TROOP_UNIT_IDS.filter((uid) => regs[uid].tier === 2).length >= 2;

  const synergies: RegimentSynergyInfo[] = [
    {
      id: 'shieldwall',
      name: 'Iron Shieldwall',
      bonusPct: 10,
      requirement: 'Swordsman & Cavalry Lv.3',
      active: shieldwallActive,
    },
    {
      id: 'arcane_volley',
      name: 'Arcane Volley',
      bonusPct: 10,
      requirement: 'Ranger & Mage Lv.3',
      active: arcaneVolleyActive,
    },
    {
      id: 'vanguard_strike',
      name: 'Vanguard Strike',
      bonusPct: 12,
      requirement: 'Cavalry & Assassin Lv.5',
      active: vanguardStrikeActive,
    },
    {
      id: 'full_warband',
      name: 'United Warband',
      bonusPct: 15,
      requirement: 'All 5 Regiments Lv.8',
      active: fullOrderActive,
    },
    {
      id: 'veteran_banner',
      name: 'Terravora Vanguard',
      bonusPct: 12,
      requirement: '2+ Tier 2 Regiments',
      active: veteranTierActive,
    },
  ];

  const active = synergies.filter((s) => s.active);
  return {
    synergies,
    activeNames: active.map((s) => s.name),
    totalBonusPct: active.reduce((sum, s) => sum + s.bonusPct, 0),
  };
}

export function getRegimentExpeditionRewards(
  def: DispatchMissionDef,
  reg: RegimentState
) {
  const affinityMult = def.preferredClasses.includes(reg.unitId) ? 1.25 : 1.0;
  const tierMult = reg.tier === 2 ? 1.35 : 1.0;
  const lvMult = 1 + Math.max(0, reg.level - 1) * 0.045;
  const mult = affinityMult * tierMult * lvMult;
  const bonusRoll = (p: number) =>
    Math.random() < Math.min(1, p * affinityMult * (reg.tier === 2 ? 1.15 : 1)) ? 1 : 0;

  return {
    gold: Math.round(def.baseGold * mult),
    wood: Math.round(def.baseWood * mult),
    stone: Math.round(def.baseStone * mult),
    ore: Math.round(def.baseOre * mult),
    refinedOre: Math.round(def.baseRefinedOre * mult),
    astralOre: Math.round(def.baseAstralOre * mult),
    shards: Math.round(def.baseShards * mult),
    spiritDew: Math.round(def.baseSpiritDew * mult),
    soulFruit: Math.round(def.baseSoulFruit * mult),
    rerollTokens: bonusRoll(def.rerollCrystalChance),
    lockTokens: bonusRoll(def.lockstoneChance),
    crests: bonusRoll(def.crestChance) + (reg.tier === 2 && def.crestChance >= 0.65 ? 1 : 0),
    crestUnitId: reg.unitId,
  };
}

/**
 * Keeps legacy troop buckets (`armyReserve`, `armyTier2`, `townGarrisons`, `mapPatrols`)
 * derived from the 5 permanent Regiments so WorldMap3D, TownViewerModal, and Faction War
 * stay accurate with zero manual headcount micro.
 */
export function syncLegacyTroopBucketsFromRegiments(
  regiments: RegimentMap,
  state: Pick<GameState, 'liberatedNodes' | 'reclaimedContinents' | 'mapPatrols' | 'townGarrisons'>
): {
  armyReserve: TroopCounts;
  armyTier2: TroopCounts;
  townGarrisons: Record<string, TroopCounts>;
  mapPatrols: Record<string, TroopPatrolAssignment>;
} {
  const armyReserve = createEmptyTroops();
  const armyTier2 = createEmptyTroops();
  const tier2Allowed = isTroopTierUnlocked(2, state);

  for (const uid of TROOP_UNIT_IDS) {
    const reg = regiments[uid];
    const eq = getRegimentEquivalentSoldiers(reg);
    if (reg.tier === 2 && tier2Allowed) {
      armyTier2[uid] = Math.max(1, Math.round(eq * 0.65));
      armyReserve[uid] = Math.max(1, Math.round(eq * 0.5));
    } else {
      armyReserve[uid] = eq;
    }
  }

  // Distribute garrison regiments evenly across conquered hubs
  const hubs = getAllConqueredHubs(state);
  const townGarrisons: Record<string, TroopCounts> = {};
  const garrisonRegs = TROOP_UNIT_IDS.filter((uid) => regiments[uid].role === 'garrison');
  if (hubs.length > 0) {
    for (const hub of hubs) {
      const counts = createEmptyTroops();
      if (garrisonRegs.length > 0) {
        for (const uid of garrisonRegs) {
          const eq = getRegimentEquivalentSoldiers(regiments[uid]);
          counts[uid] = Math.max(1, Math.round(eq / Math.max(1, Math.min(3, hubs.length))));
        }
      }
      townGarrisons[hub.id] = counts;
    }
  }

  // Reflect patrol regiments into active map patrol entry so hunter slowdown still works
  const mapPatrols: Record<string, TroopPatrolAssignment> = {};
  const patrolRegs = TROOP_UNIT_IDS.filter((uid) => regiments[uid].role === 'patrol');
  if (patrolRegs.length > 0) {
    const units = createEmptyTroops();
    for (const uid of patrolRegs) {
      units[uid] = getRegimentEquivalentSoldiers(regiments[uid]);
    }
    const regionId = state.reclaimedContinents.includes('water')
      ? 'terra_canyon_routes'
      : 'pelagos_south_roads';
    const existing = state.mapPatrols?.[regionId];
    mapPatrols[regionId] = {
      regionId,
      units,
      startedAt: existing?.startedAt ?? Date.now(),
      pendingGold: existing?.pendingGold ?? 0,
      pendingOre: existing?.pendingOre ?? 0,
      pendingShards: existing?.pendingShards ?? 0,
      pendingCrests: existing?.pendingCrests ?? 0,
    };
  }

  return { armyReserve, armyTier2, townGarrisons, mapPatrols };
}

export function getTotalPendingRegimentSpoils(regiments?: RegimentMap | null): {
  gold: number;
  ore: number;
  shards: number;
  crests: number;
  readyExpeditions: number;
} {
  if (!regiments) return { gold: 0, ore: 0, shards: 0, crests: 0, readyExpeditions: 0 };
  const now = Date.now();
  let gold = 0;
  let ore = 0;
  let shards = 0;
  let crests = 0;
  let readyExpeditions = 0;
  for (const uid of TROOP_UNIT_IDS) {
    const r = regiments[uid];
    if (!r) continue;
    gold += r.pendingGold ?? 0;
    ore += r.pendingOre ?? 0;
    shards += r.pendingShards ?? 0;
    crests += r.pendingCrests ?? 0;
    if (r.role === 'expedition' && r.expeditionCompletesAt && now >= r.expeditionCompletesAt) {
      readyExpeditions += 1;
    }
  }
  return { gold, ore, shards, crests, readyExpeditions };
}

// =====================================================================
// 5 ARMY CORPS SYSTEM (Strictly 5 Corps · Deployable on World Map)
// =====================================================================

export const MAX_ARMY_CORPS = 5;
export const CORPS_MAX_TROOPS = 20;

export const ARMY_CORPS_IDS: ArmyCorpsId[] = [
  'corps_1',
  'corps_2',
  'corps_3',
  'corps_4',
  'corps_5',
];

export const ARMY_CORPS_PRESETS: Array<{
  id: ArmyCorpsId;
  name: string;
  shortLabel: string;
  emblemColor: string;
  emblemShape: ArmyCorpsEmblemShape;
}> = [
  { id: 'corps_1', name: 'Legio I Vanguard', shortLabel: 'LEG I', emblemColor: '#FBBF24', emblemShape: 'shield' },
  { id: 'corps_2', name: 'Legio II Custodes', shortLabel: 'LEG II', emblemColor: '#34D399', emblemShape: 'crown' },
  { id: 'corps_3', name: 'Legio III Galea', shortLabel: 'LEG III', emblemColor: '#38BDF8', emblemShape: 'wing' },
  { id: 'corps_4', name: 'Legio IV Ferrata', shortLabel: 'LEG IV', emblemColor: '#FB7185', emblemShape: 'anvil' },
  { id: 'corps_5', name: 'Legio V Umbra', shortLabel: 'LEG V', emblemColor: '#C084FC', emblemShape: 'fang' },
];

export const ARMY_CORPS_ROLE_META: Record<
  ArmyCorpsRole,
  { id: ArmyCorpsRole; label: string; shortLabel: string; desc: string; accent: string }
> = {
  idle: {
    id: 'idle',
    label: 'Barracks',
    shortLabel: 'IDLE',
    desc: 'Stationed at Crossroads Barracks, ready to deploy anywhere.',
    accent: '#94A3B8',
  },
  garrison: {
    id: 'garrison',
    label: 'Garrison',
    shortLabel: 'DEF',
    desc: 'Defends 1 settlement from raids. Max 5 settlements defended.',
    accent: '#FBBF24',
  },
  patrol: {
    id: 'patrol',
    label: 'Patrol',
    shortLabel: 'PTR',
    desc: 'Roams the continent slowing mercenaries & gathering Gold/Ore/Shards.',
    accent: '#34D399',
  },
  scavenge: {
    id: 'scavenge',
    label: 'Scavenge',
    shortLabel: 'SCV',
    desc: 'Actively scavenges Wood, Stone, Ore & Star Shards on the map.',
    accent: '#38BDF8',
  },
};

export const ARMY_CORPS_ROLES: ArmyCorpsRole[] = ['idle', 'garrison', 'patrol', 'scavenge'];

export function createDefaultArmyCorps(): ArmyCorpsState[] {
  return ARMY_CORPS_PRESETS.map((preset, idx) => ({
    id: preset.id,
    name: preset.name,
    shortLabel: preset.shortLabel,
    emblemColor: preset.emblemColor,
    emblemShape: preset.emblemShape,
    tier: 1,
    troops:
      idx === 0
        ? { swordsman: 2, ranger: 1, mage: 0, cavalry: 0, assassin: 0 }
        : idx === 1
        ? { swordsman: 1, ranger: 1, mage: 0, cavalry: 0, assassin: 0 }
        : createEmptyTroops(),
    role: idx === 0 ? 'garrison' : idx === 1 ? 'patrol' : 'idle',
    continentId: 'water',
    targetSettlementId: idx === 0 ? 'valenport' : null,
    pendingGold: 0,
    pendingWood: 0,
    pendingStone: 0,
    pendingOre: 0,
    pendingRefinedOre: 0,
    pendingShards: 0,
    pendingCrests: 0,
  }));
}

export function normalizeArmyCorpsList(
  raw?: ArmyCorpsState[] | null,
  state?: Pick<GameState, 'reclaimedContinents'> | null
): ArmyCorpsState[] {
  const defaults = createDefaultArmyCorps();
  const tier2Allowed = isTroopTierUnlocked(2, state);
  const byId = new Map<string, Partial<ArmyCorpsState>>();
  for (const item of raw ?? []) {
    if (item?.id) byId.set(item.id, item);
  }
  const usedGarrisons = new Set<string>();
  return ARMY_CORPS_PRESETS.map((preset, idx) => {
    const base = defaults[idx];
    const src = byId.get(preset.id);
    const troops = src?.troops ? normalizeTroops(src.troops) : { ...base.troops };
    // Clamp total troops per corps to CORPS_MAX_TROOPS
    let total = getTotalTroopCount(troops);
    if (total > CORPS_MAX_TROOPS) {
      let over = total - CORPS_MAX_TROOPS;
      for (const uid of [...TROOP_UNIT_IDS].reverse()) {
        if (over <= 0) break;
        const cut = Math.min(over, troops[uid]);
        troops[uid] -= cut;
        over -= cut;
      }
    }
    const roleRaw = src?.role;
    let role: ArmyCorpsRole =
      roleRaw === 'idle' || roleRaw === 'garrison' || roleRaw === 'patrol' || roleRaw === 'scavenge'
        ? roleRaw
        : base.role;
    let targetSettlementId = src?.targetSettlementId ?? (role === 'garrison' ? base.targetSettlementId : null);
    if (role === 'garrison') {
      const targetDef = targetSettlementId
        ? CONTINENTS.flatMap((c) => c.settlements ?? []).find((s) => s.id === targetSettlementId)
        : null;
      const canGarrisonTarget =
        Boolean(targetSettlementId) &&
        isDefendableSettlement(targetSettlementId as string, targetDef?.tier);
      if (!targetSettlementId || !canGarrisonTarget || usedGarrisons.has(targetSettlementId)) {
        role = 'idle';
        targetSettlementId = null;
      } else {
        usedGarrisons.add(targetSettlementId);
      }
    }
    const continentId: 'water' | 'earth' | 'air' =
      src?.continentId === 'air'
        ? 'air'
        : src?.continentId === 'earth'
        ? 'earth'
        : 'water';
    const rawName = src?.name?.trim() ?? '';
    const isLegacyName =
      !rawName ||
      rawName === 'I Vanguard Corps' ||
      rawName === 'II Warden Corps' ||
      rawName === 'III Gale Corps' ||
      rawName === 'IV Iron Corps' ||
      rawName === 'V Shadow Corps';
    const targetMapX =
      role === 'idle' || typeof src?.targetMapX !== 'number' || !Number.isFinite(src.targetMapX)
        ? null
        : src.targetMapX;
    const targetMapZ =
      role === 'idle' || typeof src?.targetMapZ !== 'number' || !Number.isFinite(src.targetMapZ)
        ? null
        : src.targetMapZ;
    const targetLocationLabel =
      role === 'idle' ? null : src?.targetLocationLabel?.trim() || null;
    const scavengeZoneId =
      role === 'scavenge' ? src?.scavengeZoneId?.trim() || null : null;
    return {
      id: preset.id,
      name: isLegacyName ? preset.name : rawName,
      shortLabel: preset.shortLabel,
      emblemColor: preset.emblemColor,
      emblemShape: preset.emblemShape,
      tier: src?.tier === 2 && tier2Allowed ? 2 : 1,
      troops,
      role,
      continentId,
      targetSettlementId,
      targetMapX,
      targetMapZ,
      targetLocationLabel,
      scavengeZoneId,
      pendingGold: Math.max(0, Math.floor(src?.pendingGold ?? 0)),
      pendingWood: Math.max(0, Math.floor(src?.pendingWood ?? 0)),
      pendingStone: Math.max(0, Math.floor(src?.pendingStone ?? 0)),
      pendingOre: Math.max(0, Math.floor(src?.pendingOre ?? 0)),
      pendingRefinedOre: Math.max(0, Math.floor(src?.pendingRefinedOre ?? 0)),
      pendingShards: Math.max(0, Math.floor(src?.pendingShards ?? 0)),
      pendingCrests: Math.max(0, Math.floor(src?.pendingCrests ?? 0)),
    };
  });
}

export function deriveCorpsFromState(
  state: Pick<
    GameState,
    | 'armyCorps'
    | 'regiments'
    | 'armyReserve'
    | 'armyTier2'
    | 'townGarrisons'
    | 'liberatedNodes'
    | 'reclaimedContinents'
  >
): ArmyCorpsState[] {
  if (Array.isArray(state.armyCorps) && state.armyCorps.length > 0) {
    return normalizeArmyCorpsList(state.armyCorps, state);
  }
  const corps = createDefaultArmyCorps();
  const tier2Allowed = isTroopTierUnlocked(2, state);
  const hubs = getAllConqueredHubs(state);
  const pool = createEmptyTroops();
  if (state.regiments) {
    for (const uid of TROOP_UNIT_IDS) {
      pool[uid] = Math.min(25, Math.max(2, getRegimentEquivalentSoldiers(state.regiments[uid])));
    }
  } else {
    const t1 = normalizeTroops(state.armyReserve);
    const t2 = normalizeTroops(state.armyTier2);
    for (const uid of TROOP_UNIT_IDS) {
      pool[uid] = t1[uid] + t2[uid];
    }
  }
  // Spread pool across the 5 Corps up to CORPS_MAX_TROOPS each
  let idx = 0;
  for (const uid of TROOP_UNIT_IDS) {
    let rem = pool[uid];
    let guard = 0;
    while (rem > 0 && guard < 100) {
      guard++;
      const c = corps[idx % MAX_ARMY_CORPS];
      const room = CORPS_MAX_TROOPS - getTotalTroopCount(c.troops);
      if (room > 0) {
        const give = Math.min(room, rem, 2);
        c.troops[uid] += give;
        rem -= give;
      }
      idx++;
    }
  }
  if (tier2Allowed && state.regiments) {
    corps[0].tier = state.regiments.swordsman?.tier === 2 ? 2 : 1;
    corps[1].tier = state.regiments.ranger?.tier === 2 ? 2 : 1;
  }
  const defendableHubs = hubs.filter((h) => isDefendableSettlement(h.id, h.tier));
  if (defendableHubs.length > 0) {
    corps[0].role = 'garrison';
    corps[0].targetSettlementId = defendableHubs[0].id;
    corps[0].continentId =
      defendableHubs[0].continentId === 'air'
        ? 'air'
        : defendableHubs[0].continentId === 'earth'
        ? 'earth'
        : 'water';
  }
  return normalizeArmyCorpsList(corps, state);
}

export function getCorpsTroopCount(corps?: Partial<ArmyCorpsState> | null): number {
  return getTotalTroopCount(corps?.troops);
}

export function getCorpsPower(corps?: Partial<ArmyCorpsState> | null): number {
  if (!corps) return 0;
  const tier: 1 | 2 = corps.tier === 2 ? 2 : 1;
  return getTroopPower(corps.troops, tier);
}

export function getCorpsGarrisonedAt(
  corpsList: ArmyCorpsState[],
  settlementId: string
): ArmyCorpsState | null {
  return (
    corpsList.find(
      (c) => c.role === 'garrison' && c.targetSettlementId === settlementId
    ) ?? null
  );
}

export function getCorpsPromoteCost(corps: ArmyCorpsState): {
  gold: number;
  refinedOre: number;
  minTroops: number;
} {
  return {
    gold: 280,
    refinedOre: 4,
    minTroops: 4,
  };
}

export function getTotalPendingCorpsSpoils(corpsList?: ArmyCorpsState[] | null): {
  gold: number;
  wood: number;
  stone: number;
  ore: number;
  refinedOre: number;
  shards: number;
  crests: number;
} {
  const out = { gold: 0, wood: 0, stone: 0, ore: 0, refinedOre: 0, shards: 0, crests: 0 };
  for (const c of corpsList ?? []) {
    out.gold += c.pendingGold ?? 0;
    out.wood += c.pendingWood ?? 0;
    out.stone += c.pendingStone ?? 0;
    out.ore += c.pendingOre ?? 0;
    out.refinedOre += c.pendingRefinedOre ?? 0;
    out.shards += c.pendingShards ?? 0;
    out.crests += c.pendingCrests ?? 0;
  }
  return out;
}

export function computeCorpsHeroBonuses(
  corpsList: ArmyCorpsState[]
): ArmyHeroBonuses {
  let atk = 0;
  let hp = 0;
  let def = 0;
  let critRate = 0;
  let critDmg = 0;
  let skillDmgBonus = 0;
  let defPen = 0;
  let dmgRed = 0;
  let armyPower = 0;
  let t1 = 0;
  let t2 = 0;
  let total = 0;

  for (const c of corpsList) {
    const tr = normalizeTroops(c.troops);
    const cnt = getTotalTroopCount(tr);
    total += cnt;
    const w = c.tier === 2 ? 2.15 : 1.0;
    if (c.tier === 2) t2 += cnt;
    else t1 += cnt;

    hp += tr.swordsman * 14 * w + tr.cavalry * 16 * w;
    def += tr.swordsman * 2.2 * w + tr.cavalry * 1.9 * w;
    atk += tr.ranger * 3.0 * w + tr.mage * 3.0 * w + tr.cavalry * 2.8 * w + tr.assassin * 4.0 * w;
    critRate += tr.ranger * 0.22 * w + tr.assassin * 0.18 * w;
    critDmg += tr.mage * 0.3 * w + tr.assassin * 0.42 * w;
    skillDmgBonus += tr.mage * 0.4 * w;
    defPen += tr.ranger * 0.2 * w + tr.assassin * 0.15 * w;
    dmgRed += tr.swordsman * 0.18 * w;
    armyPower += getTroopPower(tr, c.tier);
  }

  return {
    activeSoldiers: total,
    totalSoldiers: total,
    commandCap: MAX_ARMY_CORPS * CORPS_MAX_TROOPS,
    tierCounts: { t1, t2, t3: 0 },
    atk: Math.round(atk),
    hp: Math.round(hp),
    def: Math.round(def),
    critRate: Math.min(20, Number(critRate.toFixed(1))),
    critDmg: Math.min(50, Math.round(critDmg)),
    skillDmgBonus: Math.min(45, Math.round(skillDmgBonus)),
    defPen: Math.min(20, Math.round(defPen)),
    dmgRed: Math.min(14, Math.round(dmgRed)),
    armyPower: Math.round(armyPower),
  };
}

/**
 * Keeps legacy troop buckets derived strictly from the 5 Army Corps:
 * ONLY settlements that have a garrisoned Corps receive defense troops!
 */
export function syncLegacyTroopBucketsFromCorps(
  corpsList: ArmyCorpsState[],
  state: Pick<GameState, 'reclaimedContinents' | 'mapPatrols'>
): {
  armyReserve: TroopCounts;
  armyTier2: TroopCounts;
  townGarrisons: Record<string, TroopCounts>;
  mapPatrols: Record<string, TroopPatrolAssignment>;
} {
  const armyReserve = createEmptyTroops();
  const armyTier2 = createEmptyTroops();
  const townGarrisons: Record<string, TroopCounts> = {};
  const mapPatrols: Record<string, TroopPatrolAssignment> = {};
  const tier2Allowed = isTroopTierUnlocked(2, state);

  for (const c of corpsList) {
    const tr = normalizeTroops(c.troops);
    for (const uid of TROOP_UNIT_IDS) {
      if (c.tier === 2 && tier2Allowed) armyTier2[uid] += tr[uid];
      else armyReserve[uid] += tr[uid];
    }
    if (c.role === 'garrison' && c.targetSettlementId) {
      townGarrisons[c.targetSettlementId] = { ...tr };
    }
    if (c.role === 'patrol' && getTotalTroopCount(tr) > 0) {
      const regionId =
        c.continentId === 'earth' || c.continentId === 'air'
          ? 'terra_canyon_routes'
          : 'pelagos_south_roads';
      const existing = mapPatrols[regionId];
      const mergedUnits = existing ? { ...existing.units } : createEmptyTroops();
      for (const uid of TROOP_UNIT_IDS) mergedUnits[uid] += tr[uid];
      mapPatrols[regionId] = {
        regionId,
        units: mergedUnits,
        startedAt: existing?.startedAt ?? Date.now(),
        pendingGold: existing?.pendingGold ?? 0,
        pendingOre: existing?.pendingOre ?? 0,
        pendingShards: existing?.pendingShards ?? 0,
        pendingCrests: existing?.pendingCrests ?? 0,
      };
    }
  }

  return { armyReserve, armyTier2, townGarrisons, mapPatrols };
}

