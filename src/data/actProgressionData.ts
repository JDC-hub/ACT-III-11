import type { Act2AscensionId, Act3AscensionId, GameState, MaterialBag } from '../types/game';

// ============================================================
// Act II Ascended Class Combat Identities (Stagger / Parry / Combos)
// ============================================================
export interface AscensionCombatPerk {
  id: Act2AscensionId;
  name: string;
  badge: string;
  color: string;
  perkTitle: string;
  perkDesc: string;
  parryStaggerMult: number;
  staggeredDmgMult: number;
  comboBonusMult: number;
  guardHealPct: number;
  guardLightBonus: number;
}

export const ASCENSION_COMBAT_PERKS: Record<Act2AscensionId, AscensionCombatPerk> = {
  knight: {
    id: 'knight',
    name: 'Knight',
    badge: 'VANGUARD',
    color: '#F97316',
    perkTitle: 'Bastion Parry',
    perkDesc: 'Parry deals +50% Stagger damage and triggers a reinforced counter-burst.',
    parryStaggerMult: 1.5,
    staggeredDmgMult: 1.0,
    comboBonusMult: 1.0,
    guardHealPct: 0,
    guardLightBonus: 5,
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    badge: 'EXECUTIONER',
    color: '#A855F7',
    perkTitle: 'Opportunist Rend',
    perkDesc: '+35% REND! combo damage and +20% bonus burst vs Staggered bosses.',
    parryStaggerMult: 1.0,
    staggeredDmgMult: 1.2,
    comboBonusMult: 1.35,
    guardHealPct: 0,
    guardLightBonus: 0,
  },
  cleric: {
    id: 'cleric',
    name: 'Cleric',
    badge: 'WARDEN',
    color: '#22C55E',
    perkTitle: 'Sanctified Guard',
    perkDesc: 'Guard heals 5% max HP, cleanses debuffs, and grants +6 bonus Light charge.',
    parryStaggerMult: 1.0,
    staggeredDmgMult: 1.0,
    comboBonusMult: 1.0,
    guardHealPct: 5,
    guardLightBonus: 6,
  },
  sorcerer: {
    id: 'sorcerer',
    name: 'Sorcerer',
    badge: 'CATALYST',
    color: '#3B82F6',
    perkTitle: 'Arcane Resonance',
    perkDesc: '+30% OVERLOAD! & SHATTER! combo damage and +18% elemental Stagger.',
    parryStaggerMult: 1.0,
    staggeredDmgMult: 1.1,
    comboBonusMult: 1.3,
    guardHealPct: 0,
    guardLightBonus: 0,
  },
};

export function getAscensionCombatPerk(
  ascendedClass?: Act2AscensionId | null
): AscensionCombatPerk | null {
  if (!ascendedClass) return null;
  return ASCENSION_COMBAT_PERKS[ascendedClass] ?? null;
}

// ============================================================
// Act III Ascended Class Combat Identities (Paladin / Slayer / Priest / Archmage)
// ============================================================
export const ACT3_ASCENSION_COMBAT_PERKS: Record<Act3AscensionId, AscensionCombatPerk> = {
  paladin: {
    id: 'knight',
    name: 'Paladin',
    badge: 'AEGIS',
    color: '#F97316',
    perkTitle: 'Zephyr Aegis Parry',
    perkDesc: 'Parry deals +75% Stagger damage, reinforces shields, and restores +8 Light.',
    parryStaggerMult: 1.75,
    staggeredDmgMult: 1.1,
    comboBonusMult: 1.1,
    guardHealPct: 3,
    guardLightBonus: 8,
  },
  slayer: {
    id: 'assassin',
    name: 'Slayer',
    badge: 'GALEBLADE',
    color: '#A855F7',
    perkTitle: 'Tempest Execution',
    perkDesc: '+50% REND! combo damage and +30% bonus burst vs Staggered bosses.',
    parryStaggerMult: 1.1,
    staggeredDmgMult: 1.3,
    comboBonusMult: 1.5,
    guardHealPct: 0,
    guardLightBonus: 2,
  },
  priest: {
    id: 'cleric',
    name: 'Priest',
    badge: 'HALCYON',
    color: '#22C55E',
    perkTitle: 'Halcyon Benediction',
    perkDesc: 'Guard heals 8% max HP, cleanses debuffs, and grants +10 bonus Light charge.',
    parryStaggerMult: 1.0,
    staggeredDmgMult: 1.0,
    comboBonusMult: 1.15,
    guardHealPct: 8,
    guardLightBonus: 10,
  },
  archmage: {
    id: 'sorcerer',
    name: 'Archmage',
    badge: 'STORMWEAVER',
    color: '#3B82F6',
    perkTitle: 'Astrolabe Cataclysm',
    perkDesc: '+45% OVERLOAD! & SHATTER! combo damage and +22% bonus vs Staggered bosses.',
    parryStaggerMult: 1.0,
    staggeredDmgMult: 1.22,
    comboBonusMult: 1.45,
    guardHealPct: 0,
    guardLightBonus: 4,
  },
};

export function getEffectiveAscensionCombatPerk(
  ascendedClass?: Act2AscensionId | null,
  act3AscendedClass?: Act3AscensionId | null
): AscensionCombatPerk | null {
  if (act3AscendedClass && ACT3_ASCENSION_COMBAT_PERKS[act3AscendedClass]) {
    return ACT3_ASCENSION_COMBAT_PERKS[act3AscendedClass];
  }
  return getAscensionCombatPerk(ascendedClass);
}

// ============================================================
// Chapter-Gated Act II Content Rollout (Anti-Overwhelm Pacing)
// ============================================================
export interface Act2ChapterGateDef {
  chapter: 1 | 2 | 3 | 4;
  title: string;
  regionName: string;
  requiredLevel: number;
  requiredStage: number;
  unlocksLabel: string;
  features: string[];
}

export const ACT2_CHAPTER_GATES: Act2ChapterGateDef[] = [
  {
    chapter: 1,
    title: 'Chapter 1 · Sunforge Gate',
    regionName: 'Canyon Approach',
    requiredLevel: 30,
    requiredStage: 57,
    unlocksLabel: 'Eastern Landing',
    features: ['T2 Gear Drops', 'Ochre Shard', 'Class Ascension'],
  },
  {
    chapter: 2,
    title: 'Chapter 2 · Ironroot Basin',
    regionName: 'Dry-Timber Gorge',
    requiredLevel: 36,
    requiredStage: 77,
    unlocksLabel: 'Mid Terravora',
    features: ['Ironroot Amber', 'Terravora Outpost Dispatches', 'Sand-Caravan Ambushes'],
  },
  {
    chapter: 3,
    title: 'Chapter 3 · Slag Quarry',
    regionName: 'Basalt Ridge',
    requiredLevel: 42,
    requiredStage: 106,
    unlocksLabel: 'Quarry Strata',
    features: ['Slag-Quartz & Basalt Core', 'High-Stratum Mines', 'Mythic+ Reroll Pity'],
  },
  {
    chapter: 4,
    title: 'Chapter 4 · Sunforge Core',
    regionName: 'Ember Citadel',
    requiredLevel: 50,
    requiredStage: 126,
    unlocksLabel: 'Sunforge Weapon Gems',
    features: ['Weapon Gem Sockets (5 Colors)', 'Sunforge Relic', 'Mythic+ 4pc Sets & Capstone'],
  },
];

export function isAct2ChapterUnlocked(
  state: Pick<GameState, 'terravoraUnlocked' | 'level' | 'highestStage'>,
  chapter: 1 | 2 | 3 | 4
): boolean {
  if (!state.terravoraUnlocked) return false;
  const gate = ACT2_CHAPTER_GATES.find((g) => g.chapter === chapter);
  if (!gate) return false;
  return state.level >= gate.requiredLevel || state.highestStage >= gate.requiredStage;
}

// ============================================================
// Chapter-Gated Act III Content Rollout (Aetheris Sky Archipelago)
// ============================================================
export interface Act3ChapterGateDef {
  chapter: 1 | 2 | 3 | 4;
  title: string;
  regionName: string;
  requiredLevel: number;
  requiredLiberationId?: string;
  unlocksLabel: string;
  features: string[];
}

export const ACT3_CHAPTER_GATES: Act3ChapterGateDef[] = [
  {
    chapter: 1,
    title: 'Chapter 1 · Western Approach',
    regionName: 'Zephyr Haven & Cloudrest Isle',
    requiredLevel: 76,
    unlocksLabel: 'Sky Landing',
    features: ['Lv.105 Cap', 'Act III Class Names', 'Aetheris Sky-Vault'],
  },
  {
    chapter: 2,
    title: 'Chapter 2 · Cloudspire Arch',
    regionName: 'Cloudspire Citadel & Nimbo Port',
    requiredLevel: 84,
    requiredLiberationId: 'zephyr_haven',
    unlocksLabel: 'Mid Aetheris',
    features: ['Cloudspire Spire Dungeon', 'Sky Pagoda Lv.76–100', 'Aetheris Dispatches'],
  },
  {
    chapter: 3,
    title: 'Chapter 3 · Halcyon Crown',
    regionName: 'Aetherion Bastion & Gale Isles',
    requiredLevel: 92,
    requiredLiberationId: 'cloudspire_citadel',
    unlocksLabel: 'High Slipstream',
    features: ['Tempest Eyrie', 'Relic Slot Lv.7', 'Mythic Pity Vault'],
  },
  {
    chapter: 4,
    title: 'Chapter 4 · Crown of Zephyria',
    regionName: 'Solaris Sky-Citadel & Fallen Crown',
    requiredLevel: 100,
    requiredLiberationId: 'solaris_citadel',
    unlocksLabel: 'Apex Horizon',
    features: ['Crown of Zephyria', 'Zephyria (Lv.105)', 'Act III Capstone'],
  },
];

export function isAct3ChapterUnlocked(
  state: Pick<GameState, 'reclaimedContinents' | 'liberatedNodes' | 'currentContinentId' | 'level'>,
  chapter: 1 | 2 | 3 | 4
): boolean {
  const airUnlocked =
    Boolean(state.reclaimedContinents?.includes('earth')) ||
    Boolean(state.reclaimedContinents?.includes('air')) ||
    state.currentContinentId === 'air' ||
    Boolean(state.liberatedNodes?.includes('earth_harbinger')) ||
    Boolean(state.liberatedNodes?.includes('split_mesa_crag'));
  if (!airUnlocked) return false;
  if (state.reclaimedContinents?.includes('air')) return true;
  const gate = ACT3_CHAPTER_GATES.find((g) => g.chapter === chapter);
  if (!gate) return false;
  if (gate.requiredLiberationId && state.liberatedNodes?.includes(gate.requiredLiberationId)) {
    return true;
  }
  return state.level >= gate.requiredLevel;
}

export function isGemsSystemUnlocked(
  state: Pick<
    GameState,
    'terravoraUnlocked' | 'level' | 'highestStage' | 'reclaimedContinents' | 'liberatedNodes'
  >
): boolean {
  // Unlocks at Sunforge Core (Ch.4) or upon reclaiming Terravora onwards
  if (!state.terravoraUnlocked) return false;
  if (
    state.reclaimedContinents?.includes('earth') ||
    state.liberatedNodes?.includes('earth_harbinger') ||
    state.liberatedNodes?.includes('split_mesa_crag')
  ) {
    return true;
  }
  return isAct2ChapterUnlocked(state, 4);
}

// ============================================================
// Post-Act II Content: Erratic Umbral Maelstrom & Nyxor's Proxies (750K–1.5M Power)
// ============================================================
export function isAbyssalMawErratic(
  state: Pick<GameState, 'reclaimedContinents' | 'liberatedNodes' | 'highestStage'>
): boolean {
  return (
    Boolean(state.reclaimedContinents?.includes('earth')) ||
    Boolean(state.liberatedNodes?.includes('earth_harbinger')) ||
    Boolean(state.liberatedNodes?.includes('split_mesa_crag')) ||
    (state.highestStage ?? 1) > 137
  );
}

export type AbyssalAscentTier = 1 | 2 | 3;

export interface AbyssalAscentSurgeDef {
  tier: AbyssalAscentTier;
  code: string;
  label: string;
  subtitle: string;
  recommendedCp: number;
  enemyLevel: number;
  bossTitle: string;
  lootSummary: string;
  accentHex: string;
  rewardPrisms: number;
  gemDrops: number;
}

export const ABYSSAL_ASCENT_SURGES: AbyssalAscentSurgeDef[] = [
  {
    tier: 1,
    code: 'Base Form',
    label: 'Chaos Descent · Veil Breach (10 Waves)',
    subtitle: 'Battle through 9 Chaos waves to face both the Left Hand and Right Hand of Nyxor',
    recommendedCp: 750000,
    enemyLevel: 76,
    bossTitle: 'The Hands of Nyxor',
    lootSummary: '1× Weapon Gem · 3× Abyssal Prisms',
    accentHex: '#E879F9',
    rewardPrisms: 3,
    gemDrops: 1,
  },
  {
    tier: 2,
    code: 'Evo 1',
    label: 'Chaos Descent · Crimson Fracture (10 Waves)',
    subtitle: 'Breach 9 Fracture waves before confronting The Hands of Nyxor (Crimson)',
    recommendedCp: 1000000,
    enemyLevel: 84,
    bossTitle: 'The Hands of Nyxor · Crimson',
    lootSummary: '2× Weapon Gems · 5× Abyssal Prisms',
    accentHex: '#F43F5E',
    rewardPrisms: 5,
    gemDrops: 2,
  },
  {
    tier: 3,
    code: 'Evo 2',
    label: 'Chaos Descent · Astral Eclipse (10 Waves)',
    subtitle: 'Endure 9 Astral Chaos waves to shatter The Hands of Nyxor (Astral)',
    recommendedCp: 1500000,
    enemyLevel: 92,
    bossTitle: 'The Hands of Nyxor · Astral',
    lootSummary: '3× Weapon Gems · 8× Abyssal Prisms',
    accentHex: '#FBBF24',
    rewardPrisms: 8,
    gemDrops: 3,
  },
];

export function getAbyssalAscentSurgeDef(tier: number): AbyssalAscentSurgeDef {
  return ABYSSAL_ASCENT_SURGES.find((s) => s.tier === tier) ?? ABYSSAL_ASCENT_SURGES[0];
}

// ============================================================
// All-Continent Reputation Bars (Every Continent on Astralis)
// ============================================================
export interface ContinentRepDef {
  id: 'water' | 'earth' | 'air' | 'free' | 'fire' | 'light';
  name: string;
  actLabel: string;
  color: string;
  released: boolean;
  perkSummary: string;
}

export const ALL_CONTINENT_REPS: ContinentRepDef[] = [
  {
    id: 'water',
    name: 'Pelagos',
    actLabel: 'Pelagos Isles',
    color: '#38BDF8',
    released: true,
    perkSummary: 'Player Auction unlock & Tidal supply caches',
  },
  {
    id: 'earth',
    name: 'Terravora',
    actLabel: 'Canyon Frontier',
    color: '#F59E0B',
    released: true,
    perkSummary: 'Gem crafting discounts & Mythic+ canyon cache',
  },
  {
    id: 'air',
    name: 'Aetheris',
    actLabel: 'Sky Archipelago',
    color: '#7DD3FC',
    released: true,
    perkSummary: 'Sky Pagoda charters, Sky-Vault discounts & Ancient Gale cache',
  },
  {
    id: 'free',
    name: 'Vaelor',
    actLabel: 'Uncharted',
    color: '#34D399',
    released: false,
    perkSummary: 'Free-states trade pact (Uncharted Horizon)',
  },
  {
    id: 'fire',
    name: 'Pyrothar',
    actLabel: 'Uncharted',
    color: '#FB7185',
    released: false,
    perkSummary: 'Ashforge mastery (Uncharted Horizon)',
  },
  {
    id: 'light',
    name: 'Solis-Aurelia',
    actLabel: 'Uncharted',
    color: '#FDE047',
    released: false,
    perkSummary: 'Dawn Citadel honor (Uncharted Horizon)',
  },
];

export const REP_MILESTONES = [
  { points: 250, label: 'Allied', bonusLabel: '+5% Gold/EXP', gold: 450, dust: 25, reroll: 0, keys: 0 },
  { points: 500, label: 'Honored', bonusLabel: '-10% Trade Cost', gold: 900, dust: 45, reroll: 2, keys: 1 },
  { points: 1000, label: 'Exalted', bonusLabel: 'Mythic+ Cache & +4% ATK/DEF', gold: 1800, dust: 80, reroll: 3, keys: 2 },
] as const;

export function getContinentRepPoints(state: GameState, continentId: string): number {
  const base = state.continentRep?.[continentId] ?? 0;
  // Seed naturally from liberated towns / siege wins for existing saves
  const bonus =
    continentId === 'water'
      ? (state.reclaimedContinents?.includes('water') ? 250 : 0) +
        (state.townSiegeWins?.['valenport'] ?? 0) * 60 +
        Math.min(200, (state.liberatedNodes?.length ?? 0) * 35)
      : continentId === 'earth'
      ? (state.terravoraUnlocked ? 100 : 0) + (state.townSiegeWins?.['terravora'] ?? 0) * 60
      : continentId === 'air'
      ? (state.reclaimedContinents?.includes('air') ? 300 : state.reclaimedContinents?.includes('earth') ? 100 : 0) +
        (state.townSiegeWins?.['zephyr_haven'] ?? 0) * 60
      : 0;
  return Math.min(1000, base + bonus);
}

export function getRepDiscountPct(state: GameState, continentId: string): number {
  return getContinentRepPoints(state, continentId) >= 500 ? 10 : 0;
}

export function getRepExaltedStatBonusPct(state: GameState): number {
  let bonus = 0;
  ALL_CONTINENT_REPS.forEach((c) => {
    if (getContinentRepPoints(state, c.id) >= 1000) bonus += 4;
  });
  return bonus;
}

// ============================================================
// Valenport Harbour Daily Trade (Act I Gold Sink -> Act II Prep)
// ============================================================
export interface HarbourTradeOffer {
  id: string;
  label: string;
  goldCost: number;
  materialKey?: keyof MaterialBag;
  materialAmt?: number;
  rerollTokens?: number;
  relicDust?: number;
  specialPrayerSeals?: number;
  requiresAct2?: boolean;
  color: string;
}

export const HARBOUR_TRADE_OFFERS: HarbourTradeOffer[] = [
  {
    id: 'harbour_ore_crate',
    label: '18× Forging Ore',
    goldCost: 350,
    materialKey: 'ore',
    materialAmt: 18,
    color: '#CBD5E1',
  },
  {
    id: 'harbour_seaglass',
    label: '4× Sea Glass',
    goldCost: 420,
    materialKey: 'seaGlass',
    materialAmt: 4,
    color: '#38BDF8',
  },
  {
    id: 'harbour_reroll',
    label: '2× Reroll Crystal',
    goldCost: 650,
    rerollTokens: 2,
    color: '#C084FC',
  },
  {
    id: 'harbour_dust',
    label: '35× Relic Dust',
    goldCost: 580,
    relicDust: 35,
    color: '#F59E0B',
  },
  {
    id: 'harbour_special_seal',
    label: '1× Special Seal',
    goldCost: 1600,
    specialPrayerSeals: 1,
    requiresAct2: true,
    color: '#F43F5E',
  },
];
