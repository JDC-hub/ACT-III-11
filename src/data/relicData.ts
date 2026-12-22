import { Rarity } from '../types/game';

// Relics strictly span Epic → Legendary → Mythic forever across all Acts.
export type RelicRarity = Extract<Rarity, 'epic' | 'legendary' | 'mythic'>;
export type VisibleRelicRarity = RelicRarity;

export type RelicContinentId =
  | 'water'
  | 'earth'
  | 'air'
  | 'free_city'
  | 'fire'
  | 'light_center';

export interface RelicStatFields {
  atkPct?: number;
  defPct?: number;
  hpPct?: number;
  critRate?: number;
  critDmg?: number;
  skillDmg?: number;
  goldPct?: number;
  expPct?: number;
  defPen?: number;
  dmgRed?: number;
  lifesteal?: number;
  statusResist?: number;
  lightGain?: number;
}

export interface RelicDef {
  id: string;
  continentId: 'water' | 'earth' | 'air';
  act: 1 | 2 | 3;
  setId: string;
  name: string;
  rarity: RelicRarity;
  maxLevel: number;
  desc: string;
  lore: string;
  accentHex: string;
  perLv: RelicStatFields;
}

export interface RelicSetBonusTier {
  requiredCount: number;
  label: string;
  stats: RelicStatFields;
}

export interface RelicSetDef {
  id: string;
  continentId: 'water' | 'earth' | 'air';
  act: 1 | 2 | 3;
  name: string;
  theme: string;
  accentHex: string;
  tiers: RelicSetBonusTier[];
}

export interface RelicVaultMeta {
  continentId: RelicContinentId;
  act: number;
  actLabel: string;
  name: string;
  subtitle: string;
  accentHex: string;
  implemented: boolean;
  totalRelicsCount: number;
  mythicCount: number;
  comingSoonDesc?: string;
}

export const MAX_RELIC_LOADOUT_SLOTS = 5;
export const MAX_RELIC_SLOT_LEVEL = 7;
export const MAX_RELIC_STARS = 5;
export const RELIC_PASSIVE_COLLECTION_MULT = 0.005;

// Progressive shard multiplier per star step (0★→1★ = 1× full base shard equivalent, up to 4× at 5★)
export const RELIC_STAR_COST_MULTS = [1, 1.5, 2, 3, 4] as const;
// Brutal Act III multiplier per star step (60× base shards total across 0★→5★!)
export const ACT3_RELIC_STAR_COST_MULTS = [3, 6, 10, 16, 25] as const;

// Stat scaling bonus per Star by rarity (+0.02/★ Epic, +0.04/★ Leg, +0.06/★ Mythic)
export const RELIC_STAR_STEP_BY_RARITY: Record<RelicRarity, number> = {
  epic: 0.02,
  legendary: 0.04,
  mythic: 0.06,
};

export const RELIC_PULL_GOLD_BY_VAULT: Record<
  'water' | 'earth' | 'air',
  { x1: number; x10: number; x50: number }
> = {
  water: { x1: 600, x10: 5400, x50: 25000 },
  earth: { x1: 1500, x10: 13500, x50: 62500 },
  air: { x1: 3200, x10: 28800, x50: 135000 },
};

export const RELIC_PULL_GOLD_1 = RELIC_PULL_GOLD_BY_VAULT.water.x1;
export const RELIC_PULL_GOLD_10 = RELIC_PULL_GOLD_BY_VAULT.water.x10;
export const RELIC_PULL_GOLD_50 = RELIC_PULL_GOLD_BY_VAULT.water.x50;
export const RELIC_PITY_EPIC = 35;
export const RELIC_PITY_LEGENDARY = 150;
export const RELIC_PITY_MYTHIC = 600;
// Legacy alias preserved for backward-compatible imports
export const RELIC_PITY_RARE = RELIC_PITY_EPIC;

export const RELIC_VISIBLE_RARITIES: VisibleRelicRarity[] = ['mythic', 'legendary', 'epic'];
export const RELIC_PULL_SHARD_PCT = 94.25;

/**
 * NOTE: Whole-Relic probabilities + Shard rate (94.25%) total 100%.
 * Shared directly with `computeRelicVaultOdds` in `src/utils/gachaOdds.ts`.
 */
export const RELIC_GACHA_RATES: Record<VisibleRelicRarity, number> = {
  epic: 4.95,
  legendary: 0.7,
  mythic: 0.1,
};

export const RELIC_SHARD_WEIGHTS: Record<VisibleRelicRarity, number> = {
  epic: 70,
  legendary: 22,
  mythic: 8,
};

export const RELIC_SHARD_ASSEMBLY_COST: Record<RelicRarity, number> = {
  epic: 30,
  legendary: 60,
  mythic: 100,
};

export function getRelicStarUpgradeShardCost(
  rarity: RelicRarity,
  currentStars: number,
  act: 1 | 2 | 3 = 1
): number | null {
  const clamped = Math.max(0, Math.floor(currentStars));
  if (clamped >= MAX_RELIC_STARS) return null;
  const mults = act === 3 ? ACT3_RELIC_STAR_COST_MULTS : RELIC_STAR_COST_MULTS;
  const mult = mults[clamped];
  if (!mult) return null;
  return Math.round(RELIC_SHARD_ASSEMBLY_COST[rarity] * mult);
}

export function getRelicStarMultiplier(
  stars: number,
  rarity: RelicRarity = 'epic'
): number {
  const clamped = Math.max(0, Math.min(MAX_RELIC_STARS, Math.floor(stars)));
  const step = RELIC_STAR_STEP_BY_RARITY[rarity] ?? 0.02;
  return Number((1 + clamped * step).toFixed(2));
}

export function getRelicEffectiveMultiplier(
  stars: number,
  rarity: RelicRarity
): number {
  return getRelicStarMultiplier(stars, rarity);
}

// Duplicate whole relics at 5★ Max (and shard pulls at 5★ Max) convert into Relic Dust
export const RELIC_MAX_DUPE_DUST: Record<RelicRarity, number> = {
  epic: 35,
  legendary: 90,
  mythic: 260,
};

export const RELIC_CRAFT_DUST_COST: Record<RelicRarity, number> = {
  epic: 140,
  legendary: 340,
  mythic: 750,
};

export const RELIC_SLOT_UPGRADE_COSTS: Record<number, { dust: number; gold: number }> = {
  1: { dust: 15, gold: 2500 }, // Lv.1 -> Lv.2
  2: { dust: 35, gold: 6000 }, // Lv.2 -> Lv.3
  3: { dust: 75, gold: 16000 }, // Lv.3 -> Lv.4 (Act II)
  4: { dust: 140, gold: 38000 }, // Lv.4 -> Lv.5 (Act II)
  5: { dust: 1800, gold: 2500000 }, // Lv.5 -> Lv.6 (Act III)
  6: { dust: 4200, gold: 6500000 }, // Lv.6 -> Lv.7 (Act III)
};

export function getRelicSlotUpgradeCost(
  currentLv: number
): { dust: number; gold: number } | null {
  return RELIC_SLOT_UPGRADE_COSTS[currentLv] ?? null;
}

export function getUnlockedRelicSlotCount(state: {
  highestStage?: number;
  liberatedNodes?: string[];
  reclaimedContinents?: string[];
  terravoraUnlocked?: boolean;
  level?: number;
  rankIndex?: number;
}): number {
  const prologueCleared =
    (state.highestStage ?? 1) >= 18 ||
    Boolean(state.liberatedNodes?.includes('valenport_prologue')) ||
    Boolean(state.reclaimedContinents?.includes('water')) ||
    Boolean(state.terravoraUnlocked);
  if (!prologueCleared) return 0;

  const terraUnlocked =
    Boolean(state.terravoraUnlocked) ||
    Boolean(state.reclaimedContinents?.includes('water'));
  if (!terraUnlocked) return 3;

  // Act II unlocks Slot 4 on entry and Slot 5 at Specialist I (Lv.45 / RankIndex >= 8)
  if ((state.level ?? 1) >= 45 || (state.rankIndex ?? 0) >= 8) {
    return 5;
  }
  return 4;
}

export function getMaxRelicSlotLevel(state: {
  reclaimedContinents?: string[];
  terravoraUnlocked?: boolean;
  currentContinentId?: string;
  liberatedNodes?: string[];
}): number {
  const airUnlocked =
    Boolean(state.reclaimedContinents?.includes('earth')) ||
    Boolean(state.reclaimedContinents?.includes('air')) ||
    state.currentContinentId === 'air' ||
    Boolean(state.liberatedNodes?.includes('earth_harbinger')) ||
    Boolean(state.liberatedNodes?.includes('split_mesa_crag'));
  if (airUnlocked) return 7;
  const terraUnlocked =
    Boolean(state.terravoraUnlocked) ||
    Boolean(state.reclaimedContinents?.includes('water'));
  return terraUnlocked ? 5 : 3;
}

export function getRelicSlotUnlockLabel(slotIndex: number): string {
  if (slotIndex < 3) return 'Break the Siege of Valenport';
  if (slotIndex === 3) return 'Shatter the Eastern Storm-Wall';
  return 'Lv.45 (Journeyman III+) Beyond the Storm';
}

export const LEGACY_CURIO_TO_RELIC: Record<string, string> = {
  curio_copper_compass: 'rel_p_copper_compass',
  curio_sea_glass_lens: 'rel_p_sea_glass_lens',
  curio_harbor_ledger: 'rel_p_harbor_ledger',
  curio_amber_flask: 'rel_p_amber_flask',
  curio_tide_charm: 'rel_p_tide_charm',
  curio_star_astrolabe: 'rel_p_star_astrolabe',
};

export const RELIC_VAULTS: RelicVaultMeta[] = [
  {
    continentId: 'water',
    act: 1,
    actLabel: 'Pelagos',
    name: 'Pelagos Vault',
    subtitle: '30 Pelagos Relics · 6 Sets · 2 Mythics',
    accentHex: '#38BDF8',
    implemented: true,
    totalRelicsCount: 30,
    mythicCount: 2,
  },
  {
    continentId: 'earth',
    act: 2,
    actLabel: 'Terravora',
    name: 'Terravora Vault',
    subtitle: '15 Terravora Relics · 3 Sets · 2 Mythics',
    accentHex: '#F59E0B',
    implemented: true,
    totalRelicsCount: 15,
    mythicCount: 2,
  },
  {
    continentId: 'air',
    act: 3,
    actLabel: 'Aetheris',
    name: 'Aetheris Sky-Vault',
    subtitle: '15 Aetheris Relics · 3 Sets · 5 Mythics',
    accentHex: '#7DD3FC',
    implemented: true,
    totalRelicsCount: 15,
    mythicCount: 5,
  },
  {
    continentId: 'free_city',
    act: 4,
    actLabel: 'Vaelor',
    name: 'Vaelor Vault',
    subtitle: 'Free-City Guild Relics',
    accentHex: '#34D399',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Merchant-knight charters and neutral league relics.',
  },
  {
    continentId: 'fire',
    act: 5,
    actLabel: 'Pyrothar',
    name: 'Pyrothar Caldera Vault',
    subtitle: 'Volcanic Crescent Relics',
    accentHex: '#F97316',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Basalt war-horns and caldera flame relics.',
  },
  {
    continentId: 'light_center',
    act: 6,
    actLabel: 'Solis-Aurelia',
    name: 'Solis-Aurelia Vault',
    subtitle: 'Dawn Sanctum Relics',
    accentHex: '#FEF08A',
    implemented: false,
    totalRelicsCount: 30,
    mythicCount: 2,
    comingSoonDesc: 'Radiant Light-Core relics from the Center of the Light.',
  },
];

export const RELIC_SETS: RelicSetDef[] = [
  // ================= ACT I: PELAGOS (6 SETS × 5 = 30 RELICS) =================
  {
    id: 'set_valenport_fleet',
    continentId: 'water',
    act: 1,
    name: 'Valenport Fleet',
    theme: 'Harbor Trade & Vanguard Tempo',
    accentHex: '#FBBF24',
    tiers: [
      {
        requiredCount: 3,
        label: '+3% Gold Gain & +1.5% ATK',
        stats: { goldPct: 3, atkPct: 1.5 },
      },
      {
        requiredCount: 5,
        label: '+7% Gold Gain, +4% EXP & +3% ATK',
        stats: { goldPct: 7, expPct: 4, atkPct: 3 },
      },
    ],
  },
  {
    id: 'set_tidehollow_corsairs',
    continentId: 'water',
    act: 1,
    name: 'Tidehollow Corsairs',
    theme: 'Precision Strikes & Plunder',
    accentHex: '#38BDF8',
    tiers: [
      {
        requiredCount: 3,
        label: '+1% Crit Rate & +2.5% Crit DMG',
        stats: { critRate: 1, critDmg: 2.5 },
      },
      {
        requiredCount: 5,
        label: '+2% Crit Rate, +5% Crit DMG & +0.5% Lifesteal',
        stats: { critRate: 2, critDmg: 5, lifesteal: 0.5 },
      },
    ],
  },
  {
    id: 'set_golden_horn',
    continentId: 'water',
    act: 1,
    name: 'Golden Horn Citadel',
    theme: 'Seawall Bastion & Vitality',
    accentHex: '#34D399',
    tiers: [
      {
        requiredCount: 3,
        label: '+1.5% Max HP & +1.5% DEF',
        stats: { hpPct: 1.5, defPct: 1.5 },
      },
      {
        requiredCount: 5,
        label: '+3.5% Max HP, +3.5% DEF & +1.5% DMG Red',
        stats: { hpPct: 3.5, defPct: 3.5, dmgRed: 1.5 },
      },
    ],
  },
  {
    id: 'set_frostcrown_vigil',
    continentId: 'water',
    act: 1,
    name: 'Frostcrown Vigil',
    theme: 'Glacial Arcana & Light Charge',
    accentHex: '#818CF8',
    tiers: [
      {
        requiredCount: 3,
        label: '+2% Skill DMG & +2.5% Light Charge',
        stats: { skillDmg: 2, lightGain: 2.5 },
      },
      {
        requiredCount: 5,
        label: '+4% Skill DMG, +1.5% DEF Pen & +5% Light',
        stats: { skillDmg: 4, defPen: 1.5, lightGain: 5 },
      },
    ],
  },
  {
    id: 'set_solstice_warhost',
    continentId: 'water',
    act: 1,
    name: 'Solstice Warhost',
    theme: 'Ash Siege & Warlord Might',
    accentHex: '#F97316',
    tiers: [
      {
        requiredCount: 3,
        label: '+2% ATK & +2.5% Crit DMG',
        stats: { atkPct: 2, critDmg: 2.5 },
      },
      {
        requiredCount: 5,
        label: '+4% ATK, +1.5% DEF Pen & +5% Crit DMG',
        stats: { atkPct: 4, defPen: 1.5, critDmg: 5 },
      },
    ],
  },
  {
    id: 'set_abyssal_astrolabe',
    continentId: 'water',
    act: 1,
    name: 'Abyssal Astrolabe',
    theme: 'Sovereign Tide & Star Mastery',
    accentHex: '#E879F9',
    tiers: [
      {
        requiredCount: 3,
        label: '+1.5% ATK/DEF/HP & +2% Skill DMG',
        stats: { atkPct: 1.5, defPct: 1.5, hpPct: 1.5, skillDmg: 2 },
      },
      {
        requiredCount: 5,
        label: '+3.5% ATK/DEF/HP, +4% Skill DMG & +1.5% DMG Red',
        stats: { atkPct: 3.5, defPct: 3.5, hpPct: 3.5, skillDmg: 4, dmgRed: 1.5 },
      },
    ],
  },

  // ================= ACT II: TERRAVORA (3 SETS × 5 = 15 RELICS) =================
  {
    id: 'set_terra_sandstone',
    continentId: 'earth',
    act: 2,
    name: 'Sandstone Wayfarers',
    theme: 'Strait Convoys & Canyon Blades',
    accentHex: '#FBBF24',
    tiers: [
      {
        requiredCount: 3,
        label: '+1.5% ATK & +3% Gold Gain',
        stats: { atkPct: 1.5, goldPct: 3 },
      },
      {
        requiredCount: 5,
        label: '+3.5% ATK, +1.5% Crit Rate & +0.5% Lifesteal',
        stats: { atkPct: 3.5, critRate: 1.5, lifesteal: 0.5 },
      },
    ],
  },
  {
    id: 'set_terra_ironbastion',
    continentId: 'earth',
    act: 2,
    name: 'Iron Bastion Forgelords',
    theme: 'Triple-Wall Armor & Deep Mines',
    accentHex: '#FB923C',
    tiers: [
      {
        requiredCount: 3,
        label: '+2% DEF & +2% Max HP',
        stats: { defPct: 2, hpPct: 2 },
      },
      {
        requiredCount: 5,
        label: '+4% DEF, +4% Max HP & +1.5% DMG Red',
        stats: { defPct: 4, hpPct: 4, dmgRed: 1.5 },
      },
    ],
  },
  {
    id: 'set_terra_splitmesa',
    continentId: 'earth',
    act: 2,
    name: 'Split Mesa Titans',
    theme: 'Tectonic Core & Sunforge Apex',
    accentHex: '#EF4444',
    tiers: [
      {
        requiredCount: 3,
        label: '+2% Skill DMG & +1.5% ATK/DEF/HP',
        stats: { skillDmg: 2, atkPct: 1.5, defPct: 1.5, hpPct: 1.5 },
      },
      {
        requiredCount: 5,
        label: '+4% Skill DMG, +3.5% ATK/DEF/HP & +1.5% DEF Pen',
        stats: { skillDmg: 4, atkPct: 3.5, defPct: 3.5, hpPct: 3.5, defPen: 1.5 },
      },
    ],
  },
  // ================= ACT III: AETHERIS SKY-VAULT (3 SETS × 5 = 15 RELICS) =================
  {
    id: 'set_air_zephyr_fleet',
    continentId: 'air',
    act: 3,
    name: 'Zephyr Sky-Fleet',
    theme: 'Slipstream Tempo & Sky-Corsair Precision',
    accentHex: '#7DD3FC',
    tiers: [
      {
        requiredCount: 3,
        label: '+2.5% ATK, +2.5% Crit DMG & +1% Light Gain',
        stats: { atkPct: 2.5, critDmg: 2.5, lightGain: 1 },
      },
      {
        requiredCount: 5,
        label: '+5% ATK, +5.5% Crit DMG & +2% DEF Pen',
        stats: { atkPct: 5, critDmg: 5.5, defPen: 2 },
      },
    ],
  },
  {
    id: 'set_air_halcyon_choir',
    continentId: 'air',
    act: 3,
    name: 'Halcyon Astrolabe Choir',
    theme: 'Wind-Core Resonance & Sky-Bastion Ward',
    accentHex: '#67E8F9',
    tiers: [
      {
        requiredCount: 3,
        label: '+2.5% DEF, +2.5% HP & +2% Skill DMG',
        stats: { defPct: 2.5, hpPct: 2.5, skillDmg: 2 },
      },
      {
        requiredCount: 5,
        label: '+5% DEF, +5% HP, +4% Skill DMG & +1.5% DMG Red',
        stats: { defPct: 5, hpPct: 5, skillDmg: 4, dmgRed: 1.5 },
      },
    ],
  },
  {
    id: 'set_air_zephyria_crown',
    continentId: 'air',
    act: 3,
    name: 'Crown of the Fallen Sky',
    theme: 'Mythic Tempest Relics & Gale Sovereignty',
    accentHex: '#EAB308',
    tiers: [
      {
        requiredCount: 3,
        label: '+3% ATK/DEF/HP & +2.5% Skill DMG',
        stats: { atkPct: 3, defPct: 3, hpPct: 3, skillDmg: 2.5 },
      },
      {
        requiredCount: 5,
        label: '+6% ATK/DEF/HP, +5% Skill DMG & +2% DEF Pen',
        stats: { atkPct: 6, defPct: 6, hpPct: 6, skillDmg: 5, defPen: 2 },
      },
    ],
  },
];

/**
 * NOTE: Adding new Relics to `ALL_RELICS` automatically updates Relic Vault and
 * Fortune Chest prize lists + per-item percentages in the Gacha Odds List popup.
 */
export const ALL_RELICS: RelicDef[] = [
  // ===== SET 1: VALENPORT FLEET (All Epic) =====
  {
    id: 'rel_p_copper_compass',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Copper Tide Compass',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% ATK per Lv',
    lore: 'Issued to Valenport patrol skiffs charting the outer sea-chains.',
    accentHex: '#F97316',
    perLv: { atkPct: 0.6 },
  },
  {
    id: 'rel_p_harbor_ledger',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Harbor Guild Ledger',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+1.6% Battle Gold per Lv',
    lore: 'Salt-stained manifest tracking tariffs along the Grand Exchange docks.',
    accentHex: '#FBBF24',
    perLv: { goldPct: 1.6 },
  },
  {
    id: 'rel_p_chain_link',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Golden Horn Chain Link',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% DEF per Lv',
    lore: 'Forged bronze link salvaged from the harbor boom that held back Darkness galleys.',
    accentHex: '#D97706',
    perLv: { defPct: 0.6 },
  },
  {
    id: 'rel_p_mariner_astrolabe',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: "Mariner's Sextant",
    rarity: 'epic',
    maxLevel: 5,
    desc: '+1.4% Battle EXP per Lv',
    lore: 'Calibrated to read Pelagos stars even through coastal storm squalls.',
    accentHex: '#38BDF8',
    perLv: { expPct: 1.4 },
  },
  {
    id: 'rel_p_doge_charter',
    continentId: 'water',
    act: 1,
    setId: 'set_valenport_fleet',
    name: 'Valenport Admiralty Seal',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% ATK & +0.6% Max HP per Lv',
    lore: 'Stamped in crimson wax by the Maritime Senate for captains of the counter-offensive.',
    accentHex: '#F59E0B',
    perLv: { atkPct: 0.6, hpPct: 0.6 },
  },

  // ===== SET 2: TIDEHOLLOW CORSAIRS (All Epic) =====
  {
    id: 'rel_p_rusty_hook',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Fjord Boarding Hook',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.4% Crit Rate per Lv',
    lore: 'Weighted iron claw tossed across mist-shrouded decks in Tidehollow Cove.',
    accentHex: '#94A3B8',
    perLv: { critRate: 0.4 },
  },
  {
    id: 'rel_p_smuggler_coin',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Black-Sail Doubloon',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% Crit DMG per Lv',
    lore: 'Clipped silver coin traded among smugglers on the southwestern reefs.',
    accentHex: '#FACC15',
    perLv: { critDmg: 0.9 },
  },
  {
    id: 'rel_p_sea_glass_lens',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Sea-Glass Spyglass',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.45% Crit Rate per Lv',
    lore: 'Polished green sea-glass lens built to spot hidden weak points in heavy armor.',
    accentHex: '#22D3EE',
    perLv: { critRate: 0.45 },
  },
  {
    id: 'rel_p_crimson_compass',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: 'Corsair Blood-Compass',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.15% Lifesteal & +0.8% Crit DMG per Lv',
    lore: 'Crimson-tinted needle said to guide raiders toward vital arteries and sunken gold.',
    accentHex: '#F43F5E',
    perLv: { lifesteal: 0.15, critDmg: 0.8 },
  },
  {
    id: 'rel_p_siren_fang',
    continentId: 'water',
    act: 1,
    setId: 'set_tidehollow_corsairs',
    name: "Wraith-Captain's Fang",
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.45% Crit Rate & +1.0% Crit DMG per Lv',
    lore: 'Serrated abyssal trophy torn from the Fjord Shadow-Wraith during the northern landing.',
    accentHex: '#C084FC',
    perLv: { critRate: 0.45, critDmg: 1.0 },
  },

  // ===== SET 3: GOLDEN HORN CITADEL (All Epic) =====
  {
    id: 'rel_p_stone_brick',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Limestone Bastion Ward',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% DEF per Lv',
    lore: 'Carved ward-block from Valenport’s unbroken outer seawall.',
    accentHex: '#CBD5E1',
    perLv: { defPct: 0.6 },
  },
  {
    id: 'rel_p_amber_flask',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Coral Amber Flask',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% Max HP per Lv',
    lore: 'Alchemical tonic steeped with Pelagic kelp and golden reef resin.',
    accentHex: '#34D399',
    perLv: { hpPct: 0.6 },
  },
  {
    id: 'rel_p_tide_charm',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Breakwater Ward Seal',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% DEF per Lv',
    lore: 'Blue-enameled amulet worn by the watchmen guarding the twin chain towers.',
    accentHex: '#818CF8',
    perLv: { defPct: 0.7 },
  },
  {
    id: 'rel_p_bell_clapper',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Campanile Bronze Bell',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Max HP per Lv',
    lore: 'Miniature chime cast from the same bronze as Valenport’s great watchtower bell.',
    accentHex: '#FBBF24',
    perLv: { hpPct: 0.7 },
  },
  {
    id: 'rel_p_paladin_buckler',
    continentId: 'water',
    act: 1,
    setId: 'set_golden_horn',
    name: 'Tide-Wall Aegis Crest',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.4% DMG Red & +0.7% DEF per Lv',
    lore: 'Embossed gold-and-azure shield badge awarded to defenders of the Golden Horn.',
    accentHex: '#38BDF8',
    perLv: { dmgRed: 0.4, defPct: 0.7 },
  },

  // ===== SET 4: FROSTCROWN VIGIL (All Epic) =====
  {
    id: 'rel_p_rime_shard',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Alpine Rime Splinter',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Skill DMG per Lv',
    lore: 'Cold shard chipped from the frozen viaducts below Frostcrown Spire.',
    accentHex: '#7DD3FC',
    perLv: { skillDmg: 0.7 },
  },
  {
    id: 'rel_p_glacial_chime',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Glacial Cathedral Bell',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.8% Skill DMG per Lv',
    lore: 'Frosted silver handbell that rings without a breeze inside the sunken vaults.',
    accentHex: '#67E8F9',
    perLv: { skillDmg: 0.8 },
  },
  {
    id: 'rel_p_void_prism',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Sunken Vault Prism',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.4% DEF Pen & +0.7% Skill DMG per Lv',
    lore: 'Refracts Void-tainted beams inside the Glass-Tide Cathedral into piercing rays.',
    accentHex: '#A78BFA',
    perLv: { defPen: 0.4, skillDmg: 0.7 },
  },
  {
    id: 'rel_p_pontiff_chalice',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: 'Glass-Tide Chalice',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% Light Charge & +0.6% Max HP per Lv',
    lore: 'Alabaster goblet once carried by the First Tide Kings before the Eternal Freeze.',
    accentHex: '#FDE047',
    perLv: { lightGain: 0.9, hpPct: 0.6 },
  },
  {
    id: 'rel_p_valkor_crown',
    continentId: 'water',
    act: 1,
    setId: 'set_frostcrown_vigil',
    name: "Valkor's Frost-Iron Sigil",
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% Skill DMG & +0.5% DEF Pen per Lv',
    lore: 'Shattered command seal dropped by Darkness General Valkor atop Frostcrown Spire.',
    accentHex: '#818CF8',
    perLv: { skillDmg: 0.9, defPen: 0.5 },
  },

  // ===== SET 5: SOLSTICE WARHOST (3 Epic, 1 Legendary, 1 Mythic #1) =====
  {
    id: 'rel_p_cinder_rivet',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Solstice Cinder Rivet',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% ATK per Lv',
    lore: 'Heat-blackened iron bolt pulled from the ash-wall barricades of Solstice Harbor.',
    accentHex: '#FB923C',
    perLv: { atkPct: 0.6 },
  },
  {
    id: 'rel_p_ash_banner',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Ash-Wall Pennant',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% ATK & +0.5% DEF per Lv',
    lore: 'Singed crimson standard raised by Vanguard shock squads breaching the eastern docks.',
    accentHex: '#EF4444',
    perLv: { atkPct: 0.6, defPct: 0.5 },
  },
  {
    id: 'rel_p_forge_bellows',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Harbor Arsenal Hammer',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% ATK & +0.7% Crit DMG per Lv',
    lore: 'Heavy naval smithing mallet used to forge armor-piercing bolts for Solstice artillery.',
    accentHex: '#F97316',
    perLv: { atkPct: 0.7, critDmg: 0.7 },
  },
  {
    id: 'rel_p_pyra_gauntlet',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: "Pyra's Scorched Gauntlet",
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.2% ATK, +0.6% DEF Pen & +1.2% Crit DMG per Lv',
    lore: 'Cinder-forged war gauntlet wrested from Darkness General Pyra after the siege broke.',
    accentHex: '#FB923C',
    perLv: { atkPct: 1.2, defPen: 0.6, critDmg: 1.2 },
  },
  {
    id: 'rel_p_solstice_ember',
    continentId: 'water',
    act: 1,
    setId: 'set_solstice_warhost',
    name: 'Heart-Ember of Solstice',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.3% ATK, +1.0% Crit Rate, +2.6% Crit DMG & +0.8% DEF Pen per Lv',
    lore: 'One of only two Pelagos Mythics: an undying solar core kept beneath Solstice Harbor since the founding of the Light Continents.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 2.3, critRate: 1.0, critDmg: 2.6, defPen: 0.8 },
  },

  // ===== SET 6: ABYSSAL ASTROLABE (3 Epic, 1 Legendary, 1 Mythic #2) =====
  {
    id: 'rel_p_abyss_scale',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Pelagic Siren Scale',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% Max HP & +0.6% Status Res per Lv',
    lore: 'Iridescent deep-trench scale washed onto Black Bay after storm surges.',
    accentHex: '#2DD4BF',
    perLv: { hpPct: 0.6, statusResist: 0.6 },
  },
  {
    id: 'rel_p_rift_splinter',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Torn Seam Splinter',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Skill DMG & +0.6% Status Res per Lv',
    lore: 'Violet glass fragment left behind wherever Malakor’s rift-anchors crack.',
    accentHex: '#A855F7',
    perLv: { skillDmg: 0.7, statusResist: 0.6 },
  },
  {
    id: 'rel_p_thalassa_pearl',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Black Bay Tide-Pearl',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.65% ATK/DEF/HP per Lv',
    lore: 'Luminous black pearl born where Thalassa’s storm-song parted the eastern sea.',
    accentHex: '#D946EF',
    perLv: { atkPct: 0.65, defPct: 0.65, hpPct: 0.65 },
  },
  {
    id: 'rel_p_eclipse_monocle',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: "Malakor's Fractured Mask",
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.2% Skill DMG, +0.7% Crit Rate & +0.8% Status Res per Lv',
    lore: 'Half-shattered rift visor shed by Malakor before he fled eastward across the storm-wall.',
    accentHex: '#E879F9',
    perLv: { skillDmg: 1.2, critRate: 0.7, statusResist: 0.8 },
  },
  {
    id: 'rel_p_star_astrolabe',
    continentId: 'water',
    act: 1,
    setId: 'set_abyssal_astrolabe',
    name: 'Sovereign Pelagos Astrolabe',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.0% ATK/DEF/HP, +2.4% Skill DMG & +1.4% Light Charge per Lv',
    lore: 'One of only two Pelagos Mythics: the celestial tide-wheel of the First Admirals, charting every star above the Great Portal.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 2.0, defPct: 2.0, hpPct: 2.0, skillDmg: 2.4, lightGain: 1.4 },
  },

  // =====================================================================
  // ACT II: TERRAVORA RELIC VAULT (15 RELICS · 3 SETS · 2 MYTHICS)
  // =====================================================================
  {
    id: 'rel_t_ochre_badge',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Redrock Wayfarer Tag',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+1.4% Gold & +0.6% ATK per Lv',
    lore: 'Copper ferry pass carried across the Amberfin Strait into Sandstone Crossing.',
    accentHex: '#F59E0B',
    perLv: { goldPct: 1.4, atkPct: 0.6 },
  },
  {
    id: 'rel_t_canyon_rope',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Gorge Winch Grapple',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.65% Max HP per Lv',
    lore: 'Tempered steel hook used by canyon scouts spanning Stonevein Gorge.',
    accentHex: '#94A3B8',
    perLv: { hpPct: 0.65 },
  },
  {
    id: 'rel_t_amber_pick',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: "Ironroot Miner's Pick",
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% ATK & +0.55% DEF per Lv',
    lore: 'Resin-wrapped prospecting pick hardened in terracotta kiln fires.',
    accentHex: '#EA580C',
    perLv: { atkPct: 0.6, defPct: 0.55 },
  },
  {
    id: 'rel_t_oasis_flask',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Mossforge Spring Vial',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Max HP & +0.15% Lifesteal per Lv',
    lore: 'Mineral water sealed from the moss-draped canyon springs below Iron Bastion.',
    accentHex: '#34D399',
    perLv: { hpPct: 0.7, lifesteal: 0.15 },
  },
  {
    id: 'rel_t_khepri_scarab',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_sandstone',
    name: 'Sun-Stone Scarab Seal',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.5% Crit Rate & +1.0% Crit DMG per Lv',
    lore: 'Gilded solar talisman lifted from the inner chamber of the Great Sun-Stone Pyramid.',
    accentHex: '#FACC15',
    perLv: { critRate: 0.5, critDmg: 1.0 },
  },

  {
    id: 'rel_t_slag_bolt',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Slaghammer Rivet',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.65% DEF per Lv',
    lore: 'Heavy furnace-cast rivet binding the outer ramparts of Iron Bastion.',
    accentHex: '#78716C',
    perLv: { defPct: 0.65 },
  },
  {
    id: 'rel_t_granite_tablet',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Granite Spire Rune',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.6% DEF & +0.6% Max HP per Lv',
    lore: 'Etched earth-ward slate guarding the quarry climbs of Granite Spire.',
    accentHex: '#A8A29E',
    perLv: { defPct: 0.6, hpPct: 0.6 },
  },
  {
    id: 'rel_t_jade_lens',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Jade Aquifer Lens',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Skill DMG & +0.5% DEF Pen per Lv',
    lore: 'Crystalline green prism cut from the subterranean aquifers of Jade Fault Sanctum.',
    accentHex: '#10B981',
    perLv: { skillDmg: 0.7, defPen: 0.5 },
  },
  {
    id: 'rel_t_marshal_crest',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Iron-Bastion Marshal Crest',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.1% DEF, +1.1% HP & +0.6% DMG Red per Lv',
    lore: 'Triple-ringed sigil claimed from the Royal Earth Palace after the Stone Marshal fell.',
    accentHex: '#FB923C',
    perLv: { defPct: 1.1, hpPct: 1.1, dmgRed: 0.6 },
  },
  {
    id: 'rel_t_sunforge_anvil',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_ironbastion',
    name: 'Core of the Obsidian Sunforge',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.3% ATK, +1.8% DEF, +1.1% DEF Pen & +2.0% Crit DMG per Lv',
    lore: 'Terravora Mythic: a blazing magma-stone core tempered inside Solkar’s Obsidian Sunforge.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 2.3, defPct: 1.8, defPen: 1.1, critDmg: 2.0 },
  },

  {
    id: 'rel_t_basalt_chunk',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Basalt Monolith Shard',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Skill DMG per Lv',
    lore: 'Dense volcanic stone humming faintly above the seven magma pillars.',
    accentHex: '#64748B',
    perLv: { skillDmg: 0.7 },
  },
  {
    id: 'rel_t_tectonic_bell',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Obsidian Pillar Chime',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.7% Skill DMG & +0.7% Light Charge per Lv',
    lore: 'Resonant chime struck by the First Earth Wardens to steady continental faultlines.',
    accentHex: '#A78BFA',
    perLv: { skillDmg: 0.7, lightGain: 0.7 },
  },
  {
    id: 'rel_t_karyx_shard',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Karyx Archon Lattice',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.8% Skill DMG & +0.5% Crit Rate per Lv',
    lore: 'Geometric Void crystal torn from Jade-Fault Archon Karyx.',
    accentHex: '#C084FC',
    perLv: { skillDmg: 0.8, critRate: 0.5 },
  },
  {
    id: 'rel_t_obsidian_crown',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: "Titan's Cleaved Crown",
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.2% ATK, +1.2% Crit DMG & +0.7% Status Res per Lv',
    lore: 'Split basalt circlet dropped atop the broken ridge of Split Mesa Crag.',
    accentHex: '#F59E0B',
    perLv: { atkPct: 1.2, critDmg: 1.2, statusResist: 0.7 },
  },
  {
    id: 'rel_t_bramok_heart',
    continentId: 'earth',
    act: 2,
    setId: 'set_terra_splitmesa',
    name: 'Tectonic Heart of Bramok',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.0% ATK/DEF/HP, +2.2% Skill DMG & +0.8% DMG Red per Lv',
    lore: 'Terravora Mythic: the living continental heartstone freed when Harbinger Bramok was toppled.',
    accentHex: '#F43F5E',
    perLv: { atkPct: 2.0, defPct: 2.0, hpPct: 2.0, skillDmg: 2.2, dmgRed: 0.8 },
  },
  // ===== SET 10: ZEPHYR SKY-FLEET (Act III Aetheris) =====
  {
    id: 'rel_a_brass_sextant',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyr_fleet',
    name: 'Sky-Skiff Sextant',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% ATK & +0.7% Crit Rate per Lv',
    lore: 'Calibrated brass dial used to chart updraft lanes between Zephyr Haven and Cloudspire.',
    accentHex: '#7DD3FC',
    perLv: { atkPct: 0.9, critRate: 0.7 },
  },
  {
    id: 'rel_a_gale_vane',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyr_fleet',
    name: 'Alabaster Gale Vane',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+1.0% Gold & +1.0% EXP per Lv',
    lore: 'Carved feather-vane that sings whenever favorable sky-tides cross the strait.',
    accentHex: '#38BDF8',
    perLv: { goldPct: 1.0, expPct: 1.0 },
  },
  {
    id: 'rel_a_corsair_spyglass',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyr_fleet',
    name: 'Stormtalon Spyglass',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.4% Crit DMG & +0.9% DEF Pen per Lv',
    lore: 'Tinted lens looted from raiders roosting on jagged Stormtalon Rock.',
    accentHex: '#F59E0B',
    perLv: { critDmg: 1.4, defPen: 0.9 },
  },
  {
    id: 'rel_a_cloud_compass',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyr_fleet',
    name: 'Drift-Ring Gyrocompass',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.3% ATK & +0.8% Light Gain per Lv',
    lore: 'Humming turquoise ring needle that points steadfastly toward the Wind-Cores.',
    accentHex: '#22D3EE',
    perLv: { atkPct: 1.3, lightGain: 0.8 },
  },
  {
    id: 'rel_a_aether_helm',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyr_fleet',
    name: 'Helm of Zephyr Haven',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.0% ATK, +1.8% Crit DMG & +0.8% Lifesteal per Lv',
    lore: 'Aetheris Mythic: the gilded helm wheel that guided the first sky-fleet above the storms.',
    accentHex: '#EAB308',
    perLv: { atkPct: 2.0, critDmg: 1.8, lifesteal: 0.8 },
  },
  // ===== SET 11: HALCYON ASTROLABE CHOIR (Act III Aetheris) =====
  {
    id: 'rel_a_wind_chime',
    continentId: 'air',
    act: 3,
    setId: 'set_air_halcyon_choir',
    name: 'Archive Bronze Chime',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% DEF & +0.8% HP per Lv',
    lore: 'Suspended chime from Gale Archive whose resonant hum calms lightning squalls.',
    accentHex: '#67E8F9',
    perLv: { defPct: 0.9, hpPct: 0.8 },
  },
  {
    id: 'rel_a_cloud_lantern',
    continentId: 'air',
    act: 3,
    setId: 'set_air_halcyon_choir',
    name: 'Cloudrest Beacon Jar',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% HP & +0.7% Status Res per Lv',
    lore: 'Bottled dawn-mist kept lit along the lonely ledges of Cloudrest Isle.',
    accentHex: '#93C5FD',
    perLv: { hpPct: 0.9, statusResist: 0.7 },
  },
  {
    id: 'rel_a_feather_seal',
    continentId: 'air',
    act: 3,
    setId: 'set_air_halcyon_choir',
    name: 'Featherfall Choir Seal',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.3% Skill DMG & +0.7% DMG Red per Lv',
    lore: 'Ivory wax impression pressed with the crest of the Sky-Harpy wardens.',
    accentHex: '#F59E0B',
    perLv: { skillDmg: 1.3, dmgRed: 0.7 },
  },
  {
    id: 'rel_a_halcyon_orrery',
    continentId: 'air',
    act: 3,
    setId: 'set_air_halcyon_choir',
    name: 'Halcyon Pocket Orrery',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.2% DEF, +1.2% HP & +0.8% Light Gain per Lv',
    lore: 'Miniature spinning sky-model tracking every floating shard around Halcyon Crown.',
    accentHex: '#60A5FA',
    perLv: { defPct: 1.2, hpPct: 1.2, lightGain: 0.8 },
  },
  {
    id: 'rel_a_tempest_aegis',
    continentId: 'air',
    act: 3,
    setId: 'set_air_halcyon_choir',
    name: 'Tempest Seraph Aegis',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+1.9% DEF, +2.0% HP & +1.1% DMG Red per Lv',
    lore: 'Aetheris Mythic: radiant wing-shield forged in the lightning eye of Tempest Eyrie.',
    accentHex: '#EAB308',
    perLv: { defPct: 1.9, hpPct: 2.0, dmgRed: 1.1 },
  },
  // ===== SET 12: CROWN OF THE FALLEN SKY (Act III Mythic Pinnacle) =====
  {
    id: 'rel_a_snapped_link',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyria_crown',
    name: 'Fallen Anchor Link',
    rarity: 'epic',
    maxLevel: 5,
    desc: '+0.9% ATK & +0.9% Skill DMG per Lv',
    lore: 'Fractured brass chain recovered from the sea-floor halo of the Fallen Crown.',
    accentHex: '#94A3B8',
    perLv: { atkPct: 0.9, skillDmg: 0.9 },
  },
  {
    id: 'rel_a_solaris_plume',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyria_crown',
    name: 'Solaris Roc Plume',
    rarity: 'legendary',
    maxLevel: 5,
    desc: '+1.4% ATK, +1.0% Crit Rate & +0.9% DEF Pen per Lv',
    lore: 'Blazing sky-feather shed above the sunlit terraces of Sunwind Atoll.',
    accentHex: '#FB923C',
    perLv: { atkPct: 1.4, critRate: 1.0, defPen: 0.9 },
  },
  {
    id: 'rel_a_cloudspire_core',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyria_crown',
    name: 'Cloudspire Wind-Core',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.0% ATK, +2.0% Skill DMG & +1.1% Crit DMG per Lv',
    lore: 'Aetheris Mythic: the singing azure turbine that keeps Cloudspire Citadel aloft.',
    accentHex: '#EAB308',
    perLv: { atkPct: 2.0, skillDmg: 2.0, critDmg: 1.1 },
  },
  {
    id: 'rel_a_fallen_diadem',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyria_crown',
    name: 'Crimson Diadem of Aetheris',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.5% ATK/DEF/HP, +2.4% Skill DMG & +1.0% DEF Pen per Lv',
    lore: 'Aetheris Mythic Relic: blood-ruby crown salvaged from the first Sky-Throne before its fall.',
    accentHex: '#EAB308',
    perLv: { atkPct: 2.5, defPct: 2.5, hpPct: 2.5, skillDmg: 2.4, defPen: 1.0 },
  },
  {
    id: 'rel_a_zephyria_sigil',
    continentId: 'air',
    act: 3,
    setId: 'set_air_zephyria_crown',
    name: 'Sigil of Sovereign Gale',
    rarity: 'mythic',
    maxLevel: 5,
    desc: '+2.8% ATK, +2.6% Crit DMG, +2.2% Skill DMG & +1.2% DMG Red per Lv',
    lore: 'Aetheris Mythic Relic: the crimson seal wrested from Zephyria above the shattered sky.',
    accentHex: '#EAB308',
    perLv: { atkPct: 2.8, critDmg: 2.6, skillDmg: 2.2, dmgRed: 1.2 },
  },
];

export const RELIC_BY_ID: Record<string, RelicDef> = Object.fromEntries(
  ALL_RELICS.map((r) => [r.id, r])
);

export function getRelicSetById(setId: string): RelicSetDef | undefined {
  return RELIC_SETS.find((s) => s.id === setId);
}

export function getRelicSlotLevelMultiplier(slotLevel: number): number {
  const clamped = Math.max(1, Math.min(MAX_RELIC_SLOT_LEVEL, Math.floor(slotLevel)));
  return 1 + (clamped - 1) * 0.25; // Lv.1 = 1.00×, Lv.2 = 1.25×, Lv.3 = 1.50×, Lv.4 = 1.75×, Lv.5 = 2.00×, Lv.7 = 2.50×
}

export function getRelicStatsAtLevel(
  relic: RelicDef,
  level: number,
  stars = 0
): Partial<Record<keyof RelicDef['perLv'], number>> {
  const slotMult = getRelicSlotLevelMultiplier(Math.min(relic.maxLevel, level));
  const effMult = getRelicEffectiveMultiplier(stars, relic.rarity);
  const out: Partial<Record<keyof RelicDef['perLv'], number>> = {};
  (Object.entries(relic.perLv) as Array<[keyof RelicDef['perLv'], number | undefined]>).forEach(
    ([key, val]) => {
      if (typeof val === 'number' && val > 0) {
        out[key] = Number((val * slotMult * effMult).toFixed(2));
      }
    }
  );
  return out;
}

const RARITY_PRIORITY: Record<RelicRarity, number> = {
  epic: 1,
  legendary: 2,
  mythic: 3,
};

export function migrateLegacyCuriosToRelics(
  relics: Record<string, number> | undefined,
  legacyCurios: Record<string, number> | undefined
): Record<string, number> {
  const out: Record<string, number> = {};
  if (relics && typeof relics === 'object') {
    Object.entries(relics).forEach(([k, v]) => {
      if (RELIC_BY_ID[k] && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        out[k] = Math.max(1, Math.min(RELIC_BY_ID[k].maxLevel, Math.floor(v)));
      }
    });
  }
  if (legacyCurios && typeof legacyCurios === 'object') {
    Object.entries(legacyCurios).forEach(([oldId, v]) => {
      const mapped = LEGACY_CURIO_TO_RELIC[oldId];
      if (mapped && RELIC_BY_ID[mapped] && typeof v === 'number' && Number.isFinite(v) && v > 0) {
        const clamped = Math.max(1, Math.min(RELIC_BY_ID[mapped].maxLevel, Math.floor(v)));
        out[mapped] = Math.max(out[mapped] ?? 0, clamped);
      }
    });
  }
  return out;
}

export interface NormalizedRelicLoadout {
  relics: Record<string, number>;
  relicStars: Record<string, number>;
  equippedRelics: Array<string | null>;
  relicSlotLevels: number[];
  relicResonanceFloor: number;
  unlockedSlots: number;
  maxSlotLevel: number;
  resonanceLevel: number;
}

export function normalizeRelicLoadoutState(input: {
  relics?: Record<string, number>;
  relicStars?: Record<string, number>;
  relicCurios?: Record<string, number>;
  equippedRelics?: Array<string | null>;
  relicSlotLevels?: number[];
  relicResonanceFloor?: number;
  highestStage?: number;
  liberatedNodes?: string[];
  reclaimedContinents?: string[];
  terravoraUnlocked?: boolean;
  level?: number;
  rankIndex?: number;
}): NormalizedRelicLoadout {
  const relics = migrateLegacyCuriosToRelics(input.relics, input.relicCurios);
  const relicStars: Record<string, number> = {};
  if (input.relicStars && typeof input.relicStars === 'object') {
    Object.entries(input.relicStars).forEach(([id, rawStar]) => {
      if ((relics[id] ?? 0) > 0 && typeof rawStar === 'number' && Number.isFinite(rawStar)) {
        relicStars[id] = Math.max(0, Math.min(MAX_RELIC_STARS, Math.floor(rawStar)));
      }
    });
  }
  const unlockedSlots = getUnlockedRelicSlotCount(input);
  const maxSlotLevel = getMaxRelicSlotLevel(input);

  const hasSavedSlotsArray = Array.isArray(input.equippedRelics);
  const hasSavedSlotLevels = Array.isArray(input.relicSlotLevels);

  // Sanitize equippedRelics (length 5, unique valid owned IDs)
  const equippedRelics: Array<string | null> = Array(MAX_RELIC_LOADOUT_SLOTS).fill(null);
  const seen = new Set<string>();
  if (hasSavedSlotsArray) {
    for (let i = 0; i < MAX_RELIC_LOADOUT_SLOTS; i++) {
      const rawId = input.equippedRelics![i];
      if (
        typeof rawId === 'string' &&
        RELIC_BY_ID[rawId] &&
        (relics[rawId] ?? 0) > 0 &&
        !seen.has(rawId)
      ) {
        equippedRelics[i] = rawId;
        seen.add(rawId);
      }
    }
  } else {
    // Legacy save migration: auto-slot top owned relics into available active slots
    const ownedSorted = Object.keys(relics)
      .filter((id) => (relics[id] ?? 0) > 0 && Boolean(RELIC_BY_ID[id]))
      .sort((a, b) => {
        const ra = RARITY_PRIORITY[RELIC_BY_ID[a].rarity];
        const rb = RARITY_PRIORITY[RELIC_BY_ID[b].rarity];
        if (rb !== ra) return rb - ra;
        return (relics[b] ?? 0) - (relics[a] ?? 0);
      });
    for (let i = 0; i < Math.min(unlockedSlots, ownedSorted.length); i++) {
      equippedRelics[i] = ownedSorted[i];
      seen.add(ownedSorted[i]);
    }
  }

  // Sanitize relicSlotLevels (length 5, clamped 1..maxSlotLevel)
  const relicSlotLevels = Array.from({ length: MAX_RELIC_LOADOUT_SLOTS }, (_, i) => {
    if (hasSavedSlotLevels && typeof input.relicSlotLevels![i] === 'number') {
      return Math.max(1, Math.min(maxSlotLevel, Math.floor(input.relicSlotLevels![i])));
    }
    // Legacy migration: derive initial slot levels from highest previously owned relic levels
    const eqId = equippedRelics[i];
    if (eqId && relics[eqId]) {
      return Math.max(1, Math.min(maxSlotLevel, relics[eqId]));
    }
    return 1;
  });

  const activeSlotLevels =
    unlockedSlots > 0 ? relicSlotLevels.slice(0, unlockedSlots) : [1];
  const minUnlockedSlotLv = Math.min(...activeSlotLevels);
  const savedFloor =
    typeof input.relicResonanceFloor === 'number' && Number.isFinite(input.relicResonanceFloor)
      ? Math.max(1, Math.min(MAX_RELIC_SLOT_LEVEL, Math.floor(input.relicResonanceFloor)))
      : 1;
  const resonanceLevel = Math.max(savedFloor, minUnlockedSlotLv);

  return {
    relics,
    relicStars,
    equippedRelics,
    relicSlotLevels,
    relicResonanceFloor: resonanceLevel,
    unlockedSlots,
    maxSlotLevel,
    resonanceLevel,
  };
}

export function getSetUnlockProgress(
  setDef: RelicSetDef,
  relics: Record<string, number> | undefined,
  equippedIds?: Set<string>
): {
  members: RelicDef[];
  unlockedCount: number;
  equippedCount: number;
  activeTiers: RelicSetBonusTier[];
} {
  const members = ALL_RELICS.filter((r) => r.setId === setDef.id);
  const unlockedCount = members.filter((r) => (relics?.[r.id] ?? 0) > 0).length;
  const countForSet = equippedIds
    ? members.filter((r) => equippedIds.has(r.id)).length
    : unlockedCount;
  const matched = setDef.tiers.filter((t) => countForSet >= t.requiredCount);
  // Higher set tier replaces lower tier (prevents double-stacking 3/5 + 5/5)
  const highestTier = matched.length > 0 ? [matched[matched.length - 1]] : [];
  return {
    members,
    unlockedCount,
    equippedCount: equippedIds ? countForSet : 0,
    activeTiers: highestTier,
  };
}

export function computeRelicAndSetBonuses(
  relics: Record<string, number> | undefined,
  loadout?: {
    relicStars?: Record<string, number>;
    equippedRelics?: Array<string | null>;
    relicSlotLevels?: number[];
    relicResonanceFloor?: number;
    unlockedSlots?: number;
    maxSlotLevel?: number;
  }
) {
  let atkPct = 0;
  let defPct = 0;
  let hpPct = 0;
  let critRate = 0;
  let critDmg = 0;
  let skillDmg = 0;
  let goldPct = 0;
  let expPct = 0;
  let defPen = 0;
  let dmgRed = 0;
  let lifesteal = 0;
  let statusResist = 0;
  let lightGain = 0;
  let unlockedRelics = 0;
  let equippedCount = 0;
  let passiveCount = 0;
  let activeSetBonuses = 0;

  const unlockedSlots = Math.max(0, Math.min(MAX_RELIC_LOADOUT_SLOTS, loadout?.unlockedSlots ?? 3));
  const maxSlotLevel = loadout?.maxSlotLevel ?? MAX_RELIC_SLOT_LEVEL;
  const slotLevels = Array.from({ length: MAX_RELIC_LOADOUT_SLOTS }, (_, i) =>
    Math.max(1, Math.min(maxSlotLevel, Math.floor(loadout?.relicSlotLevels?.[i] ?? 1)))
  );
  const activeSlotLevels = unlockedSlots > 0 ? slotLevels.slice(0, unlockedSlots) : [1];
  const resonanceLevel = Math.max(
    1,
    Math.min(
      MAX_RELIC_SLOT_LEVEL,
      Math.max(loadout?.relicResonanceFloor ?? 1, Math.min(...activeSlotLevels))
    )
  );

  // Map equipped relic ID -> active slot level (within unlockedSlots)
  const equippedSlotLevelById = new Map<string, number>();
  const equippedArr = loadout?.equippedRelics ?? [];
  for (let i = 0; i < unlockedSlots; i++) {
    const id = equippedArr[i];
    if (id && RELIC_BY_ID[id] && (relics?.[id] ?? 0) > 0 && !equippedSlotLevelById.has(id)) {
      equippedSlotLevelById.set(id, slotLevels[i]);
    }
  }
  const equippedIdSet = new Set(equippedSlotLevelById.keys());

  const addStats = (s: RelicStatFields, mult = 1) => {
    atkPct += (s.atkPct ?? 0) * mult;
    defPct += (s.defPct ?? 0) * mult;
    hpPct += (s.hpPct ?? 0) * mult;
    critRate += (s.critRate ?? 0) * mult;
    critDmg += (s.critDmg ?? 0) * mult;
    skillDmg += (s.skillDmg ?? 0) * mult;
    goldPct += (s.goldPct ?? 0) * mult;
    expPct += (s.expPct ?? 0) * mult;
    defPen += (s.defPen ?? 0) * mult;
    dmgRed += (s.dmgRed ?? 0) * mult;
    lifesteal += (s.lifesteal ?? 0) * mult;
    statusResist += (s.statusResist ?? 0) * mult;
    lightGain += (s.lightGain ?? 0) * mult;
  };

  if (relics) {
    for (const rel of ALL_RELICS) {
      const owned = (relics[rel.id] ?? 0) > 0;
      if (!owned) continue;
      unlockedRelics += 1;
      const stars = loadout?.relicStars?.[rel.id] ?? 0;
      const starAndTierMult = getRelicEffectiveMultiplier(stars, rel.rarity);

      const eqSlotLv = equippedSlotLevelById.get(rel.id);
      if (eqSlotLv !== undefined) {
        // Active Loadout Slot: 100% power at the slot's level multiplier × Star/Tier multiplier
        equippedCount += 1;
        addStats(rel.perLv, getRelicSlotLevelMultiplier(eqSlotLv) * starAndTierMult);
      } else {
        // Unequipped collection relic: passive power at global Resonance Level × Star/Tier multiplier
        passiveCount += 1;
        addStats(
          rel.perLv,
          getRelicSlotLevelMultiplier(resonanceLevel) * RELIC_PASSIVE_COLLECTION_MULT * starAndTierMult
        );
      }
    }

    // Only relics placed in Active Loadout Slots count toward active Set Bonuses
    for (const setDef of RELIC_SETS) {
      const { activeTiers } = getSetUnlockProgress(setDef, relics, equippedIdSet);
      for (const tier of activeTiers) {
        activeSetBonuses += 1;
        addStats(tier.stats, 1);
      }
    }
  }

  return {
    atkPct: Math.round(atkPct * 10) / 10,
    defPct: Math.round(defPct * 10) / 10,
    hpPct: Math.round(hpPct * 10) / 10,
    critRate: Math.round(critRate * 10) / 10,
    critDmg: Math.round(critDmg * 10) / 10,
    skillDmg: Math.round(skillDmg * 10) / 10,
    goldPct: Math.round(goldPct * 10) / 10,
    expPct: Math.round(expPct * 10) / 10,
    defPen: Math.round(defPen * 10) / 10,
    dmgRed: Math.round(dmgRed * 10) / 10,
    lifesteal: Math.round(lifesteal * 10) / 10,
    statusResist: Math.round(statusResist * 10) / 10,
    lightGain: Math.round(lightGain * 10) / 10,
    unlockedRelics,
    equippedCount,
    passiveCount,
    resonanceLevel,
    unlockedSlots,
    maxSlotLevel,
    activeSetBonuses,
  };
}

export interface RelicPullOutcome {
  kind: 'whole' | 'shards';
  rarity: VisibleRelicRarity;
  relic: RelicDef;
  shardCount: number;
}

function pickRandomVaultRelicByRarity(
  vaultRelics: RelicDef[],
  rarity: VisibleRelicRarity
): RelicDef {
  const pool = vaultRelics.filter((r) => r.rarity === rarity);
  const candidates = pool.length > 0 ? pool : vaultRelics;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function rollRelicGachaRarity(
  pityEpic: number,
  pityLegendary: number,
  pityMythic: number
): RelicRarity {
  if (pityMythic + 1 >= RELIC_PITY_MYTHIC) {
    return 'mythic';
  }
  if (pityLegendary + 1 >= RELIC_PITY_LEGENDARY) {
    return Math.random() < 0.08 ? 'mythic' : 'legendary';
  }
  if (pityEpic + 1 >= RELIC_PITY_EPIC) {
    const r = Math.random() * 100;
    if (r < 1.1) return 'mythic';
    if (r < 13.0) return 'legendary';
    return 'epic';
  }
  const roll = Math.random() * 100;
  if (roll < RELIC_GACHA_RATES.mythic) return 'mythic';
  if (roll < RELIC_GACHA_RATES.mythic + RELIC_GACHA_RATES.legendary) return 'legendary';
  return 'epic';
}

export function rollRelicVaultPullOutcome(
  pityEpic: number,
  pityLegendary: number,
  pityMythic: number,
  vaultRelics: RelicDef[]
): RelicPullOutcome {
  // Pity thresholds guarantee a whole relic drop (never just shards)
  if (pityMythic + 1 >= RELIC_PITY_MYTHIC) {
    return {
      kind: 'whole',
      rarity: 'mythic',
      relic: pickRandomVaultRelicByRarity(vaultRelics, 'mythic'),
      shardCount: 0,
    };
  }
  if (pityLegendary + 1 >= RELIC_PITY_LEGENDARY) {
    const rarity: VisibleRelicRarity = Math.random() < 0.08 ? 'mythic' : 'legendary';
    return {
      kind: 'whole',
      rarity,
      relic: pickRandomVaultRelicByRarity(vaultRelics, rarity),
      shardCount: 0,
    };
  }
  if (pityEpic + 1 >= RELIC_PITY_EPIC) {
    const r = Math.random() * 100;
    const rarity: VisibleRelicRarity =
      r < 1.1 ? 'mythic' : r < 13.0 ? 'legendary' : 'epic';
    return {
      kind: 'whole',
      rarity,
      relic: pickRandomVaultRelicByRarity(vaultRelics, rarity),
      shardCount: 0,
    };
  }

  // Normal roll: whole Mythic (0.10%), Legendary (0.70%), Epic (4.95%), or Relic Shards (94.25%)
  const roll = Math.random() * 100;
  let acc = RELIC_GACHA_RATES.mythic;
  if (roll < acc) {
    return {
      kind: 'whole',
      rarity: 'mythic',
      relic: pickRandomVaultRelicByRarity(vaultRelics, 'mythic'),
      shardCount: 0,
    };
  }
  acc += RELIC_GACHA_RATES.legendary;
  if (roll < acc) {
    return {
      kind: 'whole',
      rarity: 'legendary',
      relic: pickRandomVaultRelicByRarity(vaultRelics, 'legendary'),
      shardCount: 0,
    };
  }
  acc += RELIC_GACHA_RATES.epic;
  if (roll < acc) {
    return {
      kind: 'whole',
      rarity: 'epic',
      relic: pickRandomVaultRelicByRarity(vaultRelics, 'epic'),
      shardCount: 0,
    };
  }

  // Primary drop: 1-3 Relic Shards weighted toward Epic, then Legendary, then Mythic
  const sr = Math.random() * 100;
  const shardRarity: VisibleRelicRarity =
    sr < RELIC_SHARD_WEIGHTS.mythic
      ? 'mythic'
      : sr < RELIC_SHARD_WEIGHTS.mythic + RELIC_SHARD_WEIGHTS.legendary
      ? 'legendary'
      : 'epic';
  const countRoll = Math.random();
  const shardCount = countRoll < 0.65 ? 1 : countRoll < 0.9 ? 2 : 3;

  return {
    kind: 'shards',
    rarity: shardRarity,
    relic: pickRandomVaultRelicByRarity(vaultRelics, shardRarity),
    shardCount,
  };
}
