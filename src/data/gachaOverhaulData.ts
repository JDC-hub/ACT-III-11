import type { EarthGemId } from './phase2Systems';

export type GachaTraitTier =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic';

export const TRAIT_TIER_ORDER: GachaTraitTier[] = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
];

export const TRAIT_TIER_RANK: Record<GachaTraitTier, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

export interface TraitTierStyle {
  label: string;
  color: string;
  borderClass: string;
  bgClass: string;
  textClass: string;
  badgeClass: string;
}

export const TRAIT_TIER_STYLES: Record<GachaTraitTier, TraitTierStyle> = {
  common: {
    label: 'Common',
    color: '#94A3B8',
    borderClass: 'border-slate-600/80',
    bgClass: 'bg-slate-900/70',
    textClass: 'text-slate-300',
    badgeClass: 'bg-slate-700 text-slate-200',
  },
  uncommon: {
    label: 'Uncommon',
    color: '#34D399',
    borderClass: 'border-emerald-500/70',
    bgClass: 'bg-emerald-950/50',
    textClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-600 text-white',
  },
  rare: {
    label: 'Rare',
    color: '#38BDF8',
    borderClass: 'border-sky-400/80',
    bgClass: 'bg-sky-950/55',
    textClass: 'text-sky-300',
    badgeClass: 'bg-sky-500 text-white',
  },
  epic: {
    label: 'Epic',
    color: '#C084FC',
    borderClass: 'border-purple-400/85',
    bgClass: 'bg-purple-950/55',
    textClass: 'text-purple-300',
    badgeClass: 'bg-purple-600 text-white',
  },
  legendary: {
    label: 'Legendary',
    color: '#FBBF24',
    borderClass: 'border-amber-400',
    bgClass: 'bg-amber-950/60',
    textClass: 'text-amber-300',
    badgeClass: 'bg-amber-400 text-[#0B0E14]',
  },
  mythic: {
    label: 'Mythic',
    color: '#FB7185',
    borderClass: 'border-rose-400',
    bgClass: 'bg-gradient-to-br from-rose-950/80 via-fuchsia-950/70 to-amber-950/60',
    textClass: 'text-rose-200',
    badgeClass: 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-white',
  },
};

export interface TraitStatBonuses {
  atkPct?: number;
  defPct?: number;
  hpPct?: number;
  spdPct?: number;
  critRate?: number;
  critDmg?: number;
  skillDmg?: number;
  defPen?: number;
  dmgRed?: number;
  lifesteal?: number;
  cdrPct?: number;
  bossDmgPct?: number;
  goldPct?: number;
  expPct?: number;
}

export interface RollableTraitDef {
  id: string;
  name: string;
  tier: GachaTraitTier;
  summary: string;
  bonuses: TraitStatBonuses;
  /** Optional minimum Act lock (1 = Pelagos, 2 = Terravora, 3 = Aetheris). */
  minAct: 1 | 2 | 3;
}

// ============================================================================
// HERO TRAITS (Common -> Mythic, Act-gated so Act I stays fair)
// ============================================================================
export const HERO_TRAITS: RollableTraitDef[] = [
  // Common
  { id: 'h_sturdy', name: 'Sturdy', tier: 'common', summary: '+5% HP', bonuses: { hpPct: 5 }, minAct: 1 },
  { id: 'h_keen', name: 'Keen', tier: 'common', summary: '+4% ATK', bonuses: { atkPct: 4 }, minAct: 1 },
  { id: 'h_vigilant', name: 'Vigilant', tier: 'common', summary: '+5% DEF', bonuses: { defPct: 5 }, minAct: 1 },
  { id: 'h_thrifty', name: 'Thrifty', tier: 'common', summary: '+8% Gold', bonuses: { goldPct: 8 }, minAct: 1 },
  // Uncommon
  { id: 'h_brawler', name: 'Brawler', tier: 'uncommon', summary: '+7% ATK · +5% HP', bonuses: { atkPct: 7, hpPct: 5 }, minAct: 1 },
  { id: 'h_swift', name: 'Swiftfoot', tier: 'uncommon', summary: '+6% SPD · +3% Crit', bonuses: { spdPct: 6, critRate: 3 }, minAct: 1 },
  { id: 'h_scholar', name: 'Scholar', tier: 'uncommon', summary: '+12% EXP · +8% Gold', bonuses: { expPct: 12, goldPct: 8 }, minAct: 1 },
  { id: 'h_ironclad', name: 'Ironclad', tier: 'uncommon', summary: '+9% DEF · +3% DMG Red', bonuses: { defPct: 9, dmgRed: 3 }, minAct: 1 },
  // Rare
  { id: 'h_savage', name: 'Savage', tier: 'rare', summary: '+10% ATK · +14% Crit DMG', bonuses: { atkPct: 10, critDmg: 14 }, minAct: 1 },
  { id: 'h_vampiric', name: 'Sanguine', tier: 'rare', summary: '+8% ATK · +4% Lifesteal', bonuses: { atkPct: 8, lifesteal: 4 }, minAct: 1 },
  { id: 'h_prospector', name: 'Prospector', tier: 'rare', summary: '+22% Gold · +16% EXP', bonuses: { goldPct: 22, expPct: 16 }, minAct: 1 },
  { id: 'h_spellblade', name: 'Spellblade', tier: 'rare', summary: '+12% Skill DMG · +5% Crit', bonuses: { skillDmg: 12, critRate: 5 }, minAct: 1 },
  // Epic
  { id: 'h_executioner', name: 'Executioner', tier: 'epic', summary: '+15% ATK · +10% DEF Pen · +18% Crit DMG', bonuses: { atkPct: 15, defPen: 10, critDmg: 18 }, minAct: 1 },
  { id: 'h_bulwark', name: 'Bastion', tier: 'epic', summary: '+20% HP · +16% DEF · +6% DMG Red', bonuses: { hpPct: 20, defPct: 16, dmgRed: 6 }, minAct: 1 },
  { id: 'h_chrono', name: 'Quicksilver', tier: 'epic', summary: '+16% Skill DMG · -6% CDR · +8% SPD', bonuses: { skillDmg: 16, cdrPct: 6, spdPct: 8 }, minAct: 1 },
  { id: 'h_gilded', name: 'Gilded', tier: 'epic', summary: '+38% Gold · +24% EXP · +10% ATK', bonuses: { goldPct: 38, expPct: 24, atkPct: 10 }, minAct: 1 },
  // Legendary
  { id: 'h_warlord', name: 'Warlord', tier: 'legendary', summary: '+24% ATK · +14% Boss DMG · +26% Crit DMG', bonuses: { atkPct: 24, bossDmgPct: 14, critDmg: 26 }, minAct: 1 },
  { id: 'h_aegis', name: 'Immortal Aegis', tier: 'legendary', summary: '+30% HP · +24% DEF · +9% DMG Red · +5% LS', bonuses: { hpPct: 30, defPct: 24, dmgRed: 9, lifesteal: 5 }, minAct: 1 },
  { id: 'h_archon', name: 'Arcane Archon', tier: 'legendary', summary: '+26% Skill DMG · -10% CDR · +10% Crit', bonuses: { skillDmg: 26, cdrPct: 10, critRate: 10 }, minAct: 1 },
  // Mythic (STRICTLY Act II+)
  { id: 'h_sovereign', name: 'Sovereign', tier: 'mythic', summary: '+36% ATK · +28% HP · +22% Boss DMG · +38% Crit DMG', bonuses: { atkPct: 36, hpPct: 28, bossDmgPct: 22, critDmg: 38 }, minAct: 2 },
  { id: 'h_celestial', name: 'Celestial', tier: 'mythic', summary: '+34% Skill DMG · -14% CDR · +16% DEF Pen · +12% Crit', bonuses: { skillDmg: 34, cdrPct: 14, defPen: 16, critRate: 12 }, minAct: 2 },
  { id: 'h_monarch', name: 'Golden Monarch', tier: 'mythic', summary: '+65% Gold · +45% EXP · +28% ATK · +22% HP', bonuses: { goldPct: 65, expPct: 45, atkPct: 28, hpPct: 22 }, minAct: 2 },
  { id: 'h_aether_god', name: 'Aetherborn', tier: 'mythic', summary: '+42% ATK · +32% HP · +28% Boss DMG · -12% CDR · +8% LS', bonuses: { atkPct: 42, hpPct: 32, bossDmgPct: 28, cdrPct: 12, lifesteal: 8 }, minAct: 3 },
];

// ============================================================================
// FAMILIAR TRAITS (Common -> Mythic, auto-rolled on Spirit Egg hatch + reroll)
// ============================================================================
export const FAMILIAR_TRAITS: RollableTraitDef[] = [
  // Common
  { id: 'f_playful', name: 'Playful', tier: 'common', summary: '+3% ATK · +3% SPD', bonuses: { atkPct: 3, spdPct: 3 }, minAct: 1 },
  { id: 'f_hardy', name: 'Hardy', tier: 'common', summary: '+5% HP', bonuses: { hpPct: 5 }, minAct: 1 },
  { id: 'f_scavenger', name: 'Scavenger', tier: 'common', summary: '+7% Gold', bonuses: { goldPct: 7 }, minAct: 1 },
  { id: 'f_loyal', name: 'Loyal', tier: 'common', summary: '+5% DEF', bonuses: { defPct: 5 }, minAct: 1 },
  // Uncommon
  { id: 'f_feral', name: 'Feral', tier: 'uncommon', summary: '+6% ATK · +8% Crit DMG', bonuses: { atkPct: 6, critDmg: 8 }, minAct: 1 },
  { id: 'f_nimble', name: 'Nimble', tier: 'uncommon', summary: '+6% SPD · +3% Crit', bonuses: { spdPct: 6, critRate: 3 }, minAct: 1 },
  { id: 'f_lucky', name: 'Lucky', tier: 'uncommon', summary: '+12% Gold · +10% EXP', bonuses: { goldPct: 12, expPct: 10 }, minAct: 1 },
  // Rare
  { id: 'f_fierce', name: 'Alpha', tier: 'rare', summary: '+10% ATK · +8% HP', bonuses: { atkPct: 10, hpPct: 8 }, minAct: 1 },
  { id: 'f_arcane', name: 'Rune-Bonded', tier: 'rare', summary: '+11% Skill DMG · -3% CDR', bonuses: { skillDmg: 11, cdrPct: 3 }, minAct: 1 },
  { id: 'f_hoarder', name: 'Coin-Sniffer', tier: 'rare', summary: '+22% Gold · +14% EXP', bonuses: { goldPct: 22, expPct: 14 }, minAct: 1 },
  // Epic
  { id: 'f_apex', name: 'Apex', tier: 'epic', summary: '+14% ATK · +14% Crit DMG · +8% DEF Pen', bonuses: { atkPct: 14, critDmg: 14, defPen: 8 }, minAct: 1 },
  { id: 'f_guardian', name: 'Soul-Guard', tier: 'epic', summary: '+18% HP · +14% DEF · +5% DMG Red', bonuses: { hpPct: 18, defPct: 14, dmgRed: 5 }, minAct: 1 },
  { id: 'f_shiny', name: 'Shiny', tier: 'epic', summary: '+32% Gold · +22% EXP · +8% ATK', bonuses: { goldPct: 32, expPct: 22, atkPct: 8 }, minAct: 1 },
  // Legendary
  { id: 'f_titan', name: 'Titanborn', tier: 'legendary', summary: '+20% ATK · +24% HP · +12% Boss DMG', bonuses: { atkPct: 20, hpPct: 24, bossDmgPct: 12 }, minAct: 1 },
  { id: 'f_astral', name: 'Astral-Spirit', tier: 'legendary', summary: '+20% Skill DMG · -7% CDR · +7% Crit', bonuses: { skillDmg: 20, cdrPct: 7, critRate: 7 }, minAct: 1 },
  // Mythic (STRICTLY Act II+)
  { id: 'f_prismatic', name: 'Prismatic', tier: 'mythic', summary: '+28% ATK · +28% HP · +26% Crit DMG · +28% Gold', bonuses: { atkPct: 28, hpPct: 28, critDmg: 26, goldPct: 28 }, minAct: 2 },
  { id: 'f_celestial_kin', name: 'Celestial Kin', tier: 'mythic', summary: '+26% Skill DMG · -10% CDR · +18% Boss DMG · +6% LS', bonuses: { skillDmg: 26, cdrPct: 10, bossDmgPct: 18, lifesteal: 6 }, minAct: 2 },
  { id: 'f_divine_crown', name: 'Sky-Sovereign', tier: 'mythic', summary: '+34% ATK · +30% HP · +22% Boss DMG · +45% Gold', bonuses: { atkPct: 34, hpPct: 30, bossDmgPct: 22, goldPct: 45 }, minAct: 3 },
];

export const HERO_TRAIT_MAP: Record<string, RollableTraitDef> = Object.fromEntries(
  HERO_TRAITS.map((t) => [t.id, t])
);
export const FAMILIAR_TRAIT_MAP: Record<string, RollableTraitDef> = Object.fromEntries(
  FAMILIAR_TRAITS.map((t) => [t.id, t])
);

export const HERO_TRAIT_PITY_LEGENDARY = 250;
export const HERO_TRAIT_PITY_MYTHIC = 1000;
export const FAMILIAR_TRAIT_PITY_LEGENDARY = 200;
export const FAMILIAR_TRAIT_PITY_MYTHIC = 800;

export function getHeroTraitRollCost(actLevel: 1 | 2 | 3): { gold: number; tokenCost: number } {
  if (actLevel === 3) return { gold: 650_000, tokenCost: 1 };
  if (actLevel === 2) return { gold: 45_000, tokenCost: 1 };
  return { gold: 1_800, tokenCost: 1 };
}

export function getFamiliarTraitRollCost(actLevel: 1 | 2 | 3): { dew: number; tokenCost: number } {
  if (actLevel === 3) return { dew: 18, tokenCost: 1 };
  if (actLevel === 2) return { dew: 10, tokenCost: 1 };
  return { dew: 5, tokenCost: 1 };
}

/**
 * Returns live tier drop percentages for trait rolling, strictly respecting Act locks.
 * Legendary & Mythic are intentionally ultra-rare long-term chase rolls.
 */
export function getTraitTierWeights(actLevel: 1 | 2 | 3): Record<GachaTraitTier, number> {
  if (actLevel === 1) {
    return { common: 58, uncommon: 26, rare: 11.5, epic: 4.2, legendary: 0.3, mythic: 0 };
  }
  if (actLevel === 2) {
    return { common: 56, uncommon: 26, rare: 12, epic: 5.55, legendary: 0.4, mythic: 0.05 };
  }
  return { common: 54, uncommon: 26, rare: 13, epic: 6.4, legendary: 0.5, mythic: 0.1 };
}

export function getVisibleTraitTiers(actLevel: 1 | 2 | 3): GachaTraitTier[] {
  return actLevel >= 2
    ? ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic']
    : ['common', 'uncommon', 'rare', 'epic', 'legendary'];
}

export function formatOneInOdds(pct: number): string {
  if (pct <= 0) return '—';
  const denom = Math.round(100 / pct);
  if (denom <= 1) return '1 in 1';
  return `1 in ${denom.toLocaleString()}`;
}

export function formatTraitBonusChips(bonuses: TraitStatBonuses): string[] {
  const chips: string[] = [];
  if (bonuses.atkPct) chips.push(`+${bonuses.atkPct}% ATK`);
  if (bonuses.defPct) chips.push(`+${bonuses.defPct}% DEF`);
  if (bonuses.hpPct) chips.push(`+${bonuses.hpPct}% HP`);
  if (bonuses.spdPct) chips.push(`+${bonuses.spdPct}% SPD`);
  if (bonuses.critRate) chips.push(`+${bonuses.critRate}% Crit Rate`);
  if (bonuses.critDmg) chips.push(`+${bonuses.critDmg}% Crit DMG`);
  if (bonuses.skillDmg) chips.push(`+${bonuses.skillDmg}% Skill DMG`);
  if (bonuses.defPen) chips.push(`+${bonuses.defPen}% DEF Pen`);
  if (bonuses.dmgRed) chips.push(`+${bonuses.dmgRed}% DMG Red`);
  if (bonuses.lifesteal) chips.push(`+${bonuses.lifesteal}% Lifesteal`);
  if (bonuses.cdrPct) chips.push(`-${bonuses.cdrPct}% Cooldown`);
  if (bonuses.bossDmgPct) chips.push(`+${bonuses.bossDmgPct}% Boss DMG`);
  if (bonuses.goldPct) chips.push(`+${bonuses.goldPct}% Gold`);
  if (bonuses.expPct) chips.push(`+${bonuses.expPct}% EXP`);
  return chips;
}

export function rollTraitFromPool(
  pool: RollableTraitDef[],
  actLevel: 1 | 2 | 3,
  pityLegendary: number,
  pityMythic: number,
  legendaryCap: number,
  mythicCap: number
): {
  trait: RollableTraitDef;
  nextPityLegendary: number;
  nextPityMythic: number;
  triggeredPity: 'none' | 'legendary' | 'mythic';
} {
  const allowed = pool.filter((t) => t.minAct <= actLevel);
  const weights = getTraitTierWeights(actLevel);
  const canMythic = actLevel >= 2 && allowed.some((t) => t.tier === 'mythic');

  let chosenTier: GachaTraitTier;
  let triggeredPity: 'none' | 'legendary' | 'mythic' = 'none';

  if (canMythic && pityMythic + 1 >= mythicCap) {
    chosenTier = 'mythic';
    triggeredPity = 'mythic';
  } else if (pityLegendary + 1 >= legendaryCap) {
    chosenTier = canMythic && Math.random() < 0.08 ? 'mythic' : 'legendary';
    triggeredPity = chosenTier === 'mythic' ? 'mythic' : 'legendary';
  } else {
    const r = Math.random() * 100;
    let acc = 0;
    chosenTier = 'common';
    for (const tier of TRAIT_TIER_ORDER) {
      acc += weights[tier];
      if (r < acc) {
        chosenTier = tier;
        break;
      }
    }
  }

  let tierPool = allowed.filter((t) => t.tier === chosenTier);
  if (tierPool.length === 0) {
    // Safety fallback down tiers if pool has no entry for chosen tier
    for (let idx = TRAIT_TIER_RANK[chosenTier] - 1; idx >= 0; idx--) {
      tierPool = allowed.filter((t) => t.tier === TRAIT_TIER_ORDER[idx]);
      if (tierPool.length > 0) {
        chosenTier = TRAIT_TIER_ORDER[idx];
        break;
      }
    }
  }
  const trait = tierPool[Math.floor(Math.random() * tierPool.length)] ?? allowed[0] ?? pool[0];

  const isMythic = trait.tier === 'mythic';
  const isLegPlus = trait.tier === 'legendary' || isMythic;
  return {
    trait,
    nextPityLegendary: isLegPlus ? 0 : pityLegendary + 1,
    nextPityMythic: isMythic ? 0 : canMythic ? pityMythic + 1 : pityMythic,
    triggeredPity,
  };
}

export function sumTraitIndexBonus(
  discoveredHero: string[] = [],
  discoveredFam: string[] = [],
  actLevel: 1 | 2 | 3 = 3
): {
  atkPct: number;
  hpPct: number;
  goldPct: number;
  count: number;
  total: number;
} {
  const allowedHero = HERO_TRAITS.filter((t) => t.minAct <= actLevel);
  const allowedFam = FAMILIAR_TRAITS.filter((t) => t.minAct <= actLevel);
  const uniqueHero = new Set(discoveredHero.filter((id) => Boolean(HERO_TRAIT_MAP[id])));
  const uniqueFam = new Set(discoveredFam.filter((id) => Boolean(FAMILIAR_TRAIT_MAP[id])));
  const count = uniqueHero.size + uniqueFam.size;
  const total = allowedHero.length + allowedFam.length;
  // Permanent Roblox-style Index bonus: meaningful grind reward without breaking balance
  return {
    atkPct: Math.min(25, Math.floor(count * 0.6)),
    hpPct: Math.min(25, Math.floor(count * 0.6)),
    goldPct: Math.min(40, count),
    count,
    total,
  };
}

// ============================================================================
// ACT-TIERED FORTUNE CHESTS (Act I -> Act II -> Act III Gold Sinks + Chase)
// ============================================================================
export type FortuneChestTierId = 'pelagos' | 'terravora' | 'aetheris';

export interface FortuneChestTierConfig {
  id: FortuneChestTierId;
  act: 1 | 2 | 3;
  name: string;
  shortName: string;
  subtitle: string;
  accentHex: string;
  gradientClass: string;
  singleGold: number;
  tenGold: number;
  keyCostSingle: number;
  keyCostTen: number;
  jackpotInterval: number;
  chaseLabel: string;
}

export const FORTUNE_CHEST_TIERS: Record<FortuneChestTierId, FortuneChestTierConfig> = {
  pelagos: {
    id: 'pelagos',
    act: 1,
    name: 'Pelagos Harbor Chest',
    shortName: 'Act I · Pelagos',
    subtitle: 'T1 Uncommon–Epic Gear · Pelagos Relics · Trait Tokens · 0.8% Legendary Chase',
    accentHex: '#38BDF8',
    gradientClass: 'from-[#162336] to-[#121722]',
    singleGold: 1_200,
    tenGold: 10_800,
    keyCostSingle: 1,
    keyCostTen: 10,
    jackpotInterval: 25,
    chaseLabel: '0.8% Legendary Chase',
  },
  terravora: {
    id: 'terravora',
    act: 2,
    name: 'Terravora Vault Chest',
    shortName: 'Act II · Terravora',
    subtitle: 'T2 Rare–Mythic Gear · Astral Ore · Terravora Relics · 0.35% Mythic Jackpot',
    accentHex: '#FBBF24',
    gradientClass: 'from-[#2A1D10] to-[#151822]',
    singleGold: 35_000,
    tenGold: 315_000,
    keyCostSingle: 2,
    keyCostTen: 20,
    jackpotInterval: 25,
    chaseLabel: '0.35% Mythic Jackpot',
  },
  aetheris: {
    id: 'aetheris',
    act: 3,
    name: 'Aetheris Sovereign Chest',
    shortName: 'Act III · Aetheris',
    subtitle: 'T3 Mythic/Ancient Shards · Weapon Gems · Abyssal Prisms · 0.03% SECRET Ancient',
    accentHex: '#F472B6',
    gradientClass: 'from-[#2A1328] via-[#1C1630] to-[#111521]',
    singleGold: 550_000,
    tenGold: 4_950_000,
    keyCostSingle: 4,
    keyCostTen: 40,
    jackpotInterval: 25,
    chaseLabel: '0.15% Mythic · 0.03% SECRET',
  },
};

export const ACT3_DROP_GEM_IDS: EarthGemId[] = [
  'crimson_fury',
  'amber_tempo',
  'emerald_vital',
  'cobalt_pierce',
  'violet_ward',
];

// ============================================================================
// ROTATING 6-HOUR LIMITED FEATURED BANNER (strictly Act-locked, offline-safe)
// ============================================================================
export const LIMITED_BANNER_ROTATION_MS = 6 * 60 * 60 * 1000; // 6 hours
export const LIMITED_BANNER_PITY_CAP = 40;

export type LimitedBannerRewardKind =
  | 'trait_tokens'
  | 'relic_pack'
  | 'gem_cache'
  | 'prism_cache'
  | 'star_shards'
  | 'astral_cache';

export interface LimitedBannerDef {
  id: string;
  act: 1 | 2 | 3;
  title: string;
  tagline: string;
  featuredLabel: string;
  accentHex: string;
  gradientClass: string;
  rewardKind: LimitedBannerRewardKind;
  singleGold: number;
  tenGold: number;
  singleKeys: number;
  tenKeys: number;
  featuredChancePct: number;
  endsAtMs: number;
  rotationIndex: number;
}

const LIMITED_BANNER_POOL: Array<Omit<LimitedBannerDef, 'endsAtMs' | 'rotationIndex'>> = [
  // Act I Pool
  {
    id: 'lim_pelagos_relics',
    act: 1,
    title: 'Tidecaller Relic Surge',
    tagline: '2× Rate-Up on Pelagos Epic & Legendary Relic Shards',
    featuredLabel: '12–20× Pelagos Relic Shards',
    accentHex: '#38BDF8',
    gradientClass: 'from-sky-950/90 via-indigo-950/80 to-[#121722]',
    rewardKind: 'relic_pack',
    singleGold: 2_200,
    tenGold: 19_800,
    singleKeys: 1,
    tenKeys: 10,
    featuredChancePct: 4.5,
  },
  {
    id: 'lim_pelagos_traits',
    act: 1,
    title: 'Valenport Fate Cache',
    tagline: 'Rate-Up on Trait Tokens & Spirit Dew for fast Hero/Pet rolling',
    featuredLabel: '5–9× Trait Tokens',
    accentHex: '#FBBF24',
    gradientClass: 'from-amber-950/90 via-orange-950/75 to-[#141722]',
    rewardKind: 'trait_tokens',
    singleGold: 2_200,
    tenGold: 19_800,
    singleKeys: 1,
    tenKeys: 10,
    featuredChancePct: 5.5,
  },
  // Act II Pool
  {
    id: 'lim_terra_relics',
    act: 2,
    title: 'Sunforge Sovereign Banner',
    tagline: 'Featured Terravora Legendary & Mythic Relic Shards',
    featuredLabel: '14–22× Terravora Relic Shards',
    accentHex: '#F59E0B',
    gradientClass: 'from-amber-950/95 via-rose-950/70 to-[#151822]',
    rewardKind: 'relic_pack',
    singleGold: 65_000,
    tenGold: 585_000,
    singleKeys: 2,
    tenKeys: 20,
    featuredChancePct: 4.0,
  },
  {
    id: 'lim_terra_astral',
    act: 2,
    title: 'Deep Quarry Astral Surge',
    tagline: 'Rate-Up on Astral Ore, Trait Tokens & Star Shards',
    featuredLabel: '18–30× Astral Ore + 6× Tokens',
    accentHex: '#34D399',
    gradientClass: 'from-emerald-950/90 via-teal-950/75 to-[#121822]',
    rewardKind: 'astral_cache',
    singleGold: 65_000,
    tenGold: 585_000,
    singleKeys: 2,
    tenKeys: 20,
    featuredChancePct: 5.0,
  },
  // Act III Pool
  {
    id: 'lim_aether_prisms',
    act: 3,
    title: 'Abyssal Prism Eclipse',
    tagline: 'Limited Aetheris Rate-Up for Abyssal Prisms & Star Shards',
    featuredLabel: '6–12× Abyssal Prisms',
    accentHex: '#A78BFA',
    gradientClass: 'from-violet-950/95 via-fuchsia-950/75 to-[#111420]',
    rewardKind: 'prism_cache',
    singleGold: 850_000,
    tenGold: 7_650_000,
    singleKeys: 4,
    tenKeys: 40,
    featuredChancePct: 3.5,
  },
  {
    id: 'lim_aether_gems',
    act: 3,
    title: 'Sovereign Gem Resonance',
    tagline: 'Featured Weapon Gems (for +XV grinding) & Mythic Relic Shards',
    featuredLabel: '2–3× Weapon Gems + Relic Shards',
    accentHex: '#FB7185',
    gradientClass: 'from-rose-950/95 via-purple-950/80 to-[#111420]',
    rewardKind: 'gem_cache',
    singleGold: 850_000,
    tenGold: 7_650_000,
    singleKeys: 4,
    tenKeys: 40,
    featuredChancePct: 3.8,
  },
  {
    id: 'lim_aether_tokens',
    act: 3,
    title: 'Celestial Trait Vault',
    tagline: 'Highest-rate Trait Token & Mythic Ascension cache',
    featuredLabel: '10–16× Trait Tokens',
    accentHex: '#38BDF8',
    gradientClass: 'from-cyan-950/95 via-indigo-950/80 to-[#101522]',
    rewardKind: 'trait_tokens',
    singleGold: 850_000,
    tenGold: 7_650_000,
    singleKeys: 4,
    tenKeys: 40,
    featuredChancePct: 5.0,
  },
];

export function getActiveLimitedBanner(nowMs: number, actLevel: 1 | 2 | 3): LimitedBannerDef {
  const rotationIndex = Math.floor(nowMs / LIMITED_BANNER_ROTATION_MS);
  const endsAtMs = (rotationIndex + 1) * LIMITED_BANNER_ROTATION_MS;
  const eligible = LIMITED_BANNER_POOL.filter((b) => b.act === actLevel);
  const picked = eligible[rotationIndex % Math.max(1, eligible.length)] ?? LIMITED_BANNER_POOL[0];
  return {
    ...picked,
    endsAtMs,
    rotationIndex,
  };
}

export function formatCountdownShort(remainingMs: number): string {
  const totalSec = Math.max(0, Math.floor(remainingMs / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}
