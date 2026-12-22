import type { CauldronBuffId, DailyBountyDef } from '../../types/game';

export type CauldronIngredientKind =
  | 'gold'
  | 'emberRoot'
  | 'tideKelp'
  | 'iceDew'
  | 'seaGlass'
  | 'spiritDew'
  | 'soulFruit'
  | 'ochreShard'
  | 'ironrootAmber'
  | 'slagQuartz'
  | 'basaltCore'
  | 'sunforgeRelic';

export interface CauldronIngredientReq {
  kind: CauldronIngredientKind;
  amount: number;
}

export interface CauldronBrewDef {
  id: CauldronBuffId;
  name: string;
  desc: string;
  continentTag: string;
  battles: number;
  goldCost: number;
  ingredients: CauldronIngredientReq[];
  atkPct?: number;
  defPct?: number;
  maxHpPct?: number;
  critRate?: number;
  lightGainPct?: number;
  color: string;
}

export interface CauldronBrewDef {
  id: CauldronBuffId;
  act: 1 | 2;
  name: string;
  desc: string;
  continentTag: string;
  battles: number;
  goldCost: number;
  ingredients: Array<{ kind: CauldronIngredientKind; amount: number }>;
  atkPct?: number;
  defPct?: number;
  maxHpPct?: number;
  critRate?: number;
  lightGainPct?: number;
  color: string;
}

export const CAULDRON_BREWS: CauldronBrewDef[] = [
  {
    id: 'ember_stew',
    act: 1,
    name: 'Emberheart Potion',
    desc: '+8% Hero ATK for 4 victories.',
    continentTag: 'Valenport Foothills',
    battles: 4,
    goldCost: 90,
    ingredients: [
      { kind: 'gold', amount: 90 },
      { kind: 'emberRoot', amount: 3 },
    ],
    atkPct: 8,
    color: '#F97316',
  },
  {
    id: 'ironbark_tonic',
    act: 1,
    name: 'Tideguard Potion',
    desc: '+9% DEF & +8% Max HP for 4 victories.',
    continentTag: 'Pelagos Coast & Reefs',
    battles: 4,
    goldCost: 100,
    ingredients: [
      { kind: 'gold', amount: 100 },
      { kind: 'tideKelp', amount: 3 },
      { kind: 'seaGlass', amount: 1 },
    ],
    defPct: 9,
    maxHpPct: 8,
    color: '#38BDF8',
  },
  {
    id: 'starlight_elixir',
    act: 1,
    name: 'Frostglow Potion',
    desc: '+4% Crit Rate & +14% Light Charge gain for 4 victories.',
    continentTag: 'Northern Frost Frontier',
    battles: 4,
    goldCost: 125,
    ingredients: [
      { kind: 'gold', amount: 125 },
      { kind: 'iceDew', amount: 3 },
      { kind: 'tideKelp', amount: 2 },
    ],
    critRate: 4,
    lightGainPct: 14,
    color: '#67E8F9',
  },
  {
    id: 'crimson_draught',
    act: 1,
    name: 'Pelagos Vanguard Potion',
    desc: '+6% ATK, +6% DEF & +3% Crit Rate for 4 victories.',
    continentTag: 'All-Pelagos Blend',
    battles: 4,
    goldCost: 180,
    ingredients: [
      { kind: 'gold', amount: 180 },
      { kind: 'emberRoot', amount: 2 },
      { kind: 'tideKelp', amount: 2 },
      { kind: 'iceDew', amount: 3 },
      { kind: 'spiritDew', amount: 1 },
    ],
    atkPct: 6,
    defPct: 6,
    critRate: 3,
    color: '#C084FC',
  },
  {
    id: 'ochre_draught',
    act: 2,
    name: 'Ochre Canyon Draught',
    desc: '+10% Hero ATK & +4% Crit Rate for 5 victories.',
    continentTag: 'Terravora Canyons',
    battles: 5,
    goldCost: 420,
    ingredients: [
      { kind: 'gold', amount: 420 },
      { kind: 'ochreShard', amount: 3 },
      { kind: 'spiritDew', amount: 2 },
    ],
    atkPct: 10,
    critRate: 4,
    color: '#F59E0B',
  },
  {
    id: 'ironroot_elixir',
    act: 2,
    name: 'Ironroot Bulwark Elixir',
    desc: '+12% DEF & +10% Max HP for 5 victories.',
    continentTag: 'Ironroot Highlands',
    battles: 5,
    goldCost: 480,
    ingredients: [
      { kind: 'gold', amount: 480 },
      { kind: 'ironrootAmber', amount: 3 },
      { kind: 'spiritDew', amount: 2 },
    ],
    defPct: 12,
    maxHpPct: 10,
    color: '#10B981',
  },
  {
    id: 'slag_fury',
    act: 2,
    name: 'Slag-Quartz Focus Brew',
    desc: '+5% Crit Rate & +18% Light Charge gain for 5 victories.',
    continentTag: 'Sun-Stone & Jade Faults',
    battles: 5,
    goldCost: 560,
    ingredients: [
      { kind: 'gold', amount: 560 },
      { kind: 'slagQuartz', amount: 3 },
      { kind: 'soulFruit', amount: 1 },
    ],
    critRate: 5,
    lightGainPct: 18,
    color: '#38BDF8',
  },
  {
    id: 'sunforge_tonic',
    act: 2,
    name: 'Sunforge Warlord Tonic',
    desc: '+9% ATK, +9% DEF, +8% HP & +4% Crit Rate for 6 victories.',
    continentTag: 'Iron Bastion Forge',
    battles: 6,
    goldCost: 750,
    ingredients: [
      { kind: 'gold', amount: 750 },
      { kind: 'basaltCore', amount: 2 },
      { kind: 'slagQuartz', amount: 2 },
      { kind: 'soulFruit', amount: 2 },
    ],
    atkPct: 9,
    defPct: 9,
    maxHpPct: 8,
    critRate: 4,
    color: '#FB7185',
  },
];

export const DAILY_BOUNTIES: DailyBountyDef[] = [
  { id: 'daily_slayer', title: 'Frontline Sweep', desc: 'Defeat 25 enemies in any mode', metric: 'kills', target: 25, difficulty: 'standard', rewardGold: 1300, rewardEssence: 24, rewardShards: 18, rewardRerollTokens: 3 },
  { id: 'daily_slayer_elite', title: 'Tidebreaker Hunt', desc: 'Defeat 45 enemies across Pelagos', metric: 'kills', target: 45, difficulty: 'elite', rewardGold: 2200, rewardEssence: 38, rewardShards: 30, rewardRerollTokens: 5 },
  { id: 'daily_materials', title: 'Quarry & Timber Run', desc: 'Break 2 resource nodes in Material Realms', metric: 'material_clears', target: 2, difficulty: 'standard', rewardGold: 1200, rewardEssence: 20, rewardShards: 15, rewardRerollTokens: 3 },
  { id: 'daily_cathedral', title: 'Sanctum Ascent', desc: 'Clear 2 Cathedral floors or 1 Frostcrown run', metric: 'cathedral_floors', target: 2, difficulty: 'elite', rewardGold: 1650, rewardEssence: 28, rewardShards: 22, rewardRerollTokens: 4 },
  { id: 'daily_mercs', title: 'Bounty Board', desc: 'Defeat 1 Wandering Mercenary', metric: 'mercenaries', target: 1, difficulty: 'urgent', rewardGold: 1850, rewardEssence: 28, rewardShards: 26, rewardRerollTokens: 5 },
  { id: 'daily_towns', title: 'Pelagos Defender', desc: 'Defend, recapture, or clear 1 town/outpost', metric: 'town_actions', target: 1, difficulty: 'standard', rewardGold: 1400, rewardEssence: 24, rewardShards: 18, rewardRerollTokens: 3 },
  { id: 'daily_enhance_a1', title: 'Harbor Smithing', desc: 'Enhance gear slots 3 times', metric: 'enhances', target: 3, difficulty: 'standard', rewardGold: 1100, rewardEssence: 20, rewardShards: 15, rewardRerollTokens: 3 },
  { id: 'daily_pray_a1', title: 'Shrine Devotion', desc: 'Perform 1 Sanctuary Prayer', metric: 'prayers', target: 1, difficulty: 'standard', rewardGold: 1050, rewardEssence: 24, rewardShards: 16, rewardRerollTokens: 3 },
  { id: 'daily_contracts_a1', title: 'Charter Fulfillment', desc: 'Complete 1 Harbor or Daily Contract', metric: 'contracts', target: 1, difficulty: 'elite', rewardGold: 1750, rewardEssence: 30, rewardShards: 22, rewardRerollTokens: 5 },
  { id: 'daily_dispatch_a1', title: 'Warband Orders', desc: 'Send or collect 1 Regiment Expedition', metric: 'dispatches', target: 1, difficulty: 'standard', rewardGold: 1300, rewardEssence: 22, rewardShards: 18, rewardRerollTokens: 3 },
  { id: 'daily_bosses_a1', title: 'Champion Slayer', desc: 'Defeat 2 Stage or Contract Bosses', metric: 'bosses', target: 2, difficulty: 'urgent', rewardGold: 2000, rewardEssence: 34, rewardShards: 28, rewardRerollTokens: 5 },
];

export const PROLOGUE_DAILY_BOUNTIES: DailyBountyDef[] = [
  { id: 'daily_prologue_slayer', title: 'Valenport Skirmish', desc: 'Defeat 15 enemies around Valenport', metric: 'kills', target: 15, difficulty: 'standard', rewardGold: 520, rewardEssence: 14, rewardShards: 12, rewardRerollTokens: 2 },
  { id: 'daily_prologue_watch', title: 'Gatehouse Watch', desc: 'Defeat 30 enemies across Prologue waves', metric: 'kills', target: 30, difficulty: 'elite', rewardGold: 920, rewardEssence: 22, rewardShards: 18, rewardRerollTokens: 3 },
  { id: 'daily_prologue_forge', title: 'Campfire Temper', desc: 'Enhance any gear slot 2 times', metric: 'enhances', target: 2, difficulty: 'standard', rewardGold: 480, rewardEssence: 12, rewardShards: 10, rewardRerollTokens: 2 },
  { id: 'daily_prologue_boss', title: 'Break the Line', desc: 'Defeat 1 Stage Boss', metric: 'bosses', target: 1, difficulty: 'urgent', rewardGold: 780, rewardEssence: 18, rewardShards: 15, rewardRerollTokens: 3 },
  { id: 'daily_prologue_pray', title: 'First Whisper', desc: 'Perform 1 Sanctuary Prayer', metric: 'prayers', target: 1, difficulty: 'standard', rewardGold: 580, rewardEssence: 16, rewardShards: 14, rewardRerollTokens: 2 },
];

export const ACT2_DAILY_BOUNTIES: DailyBountyDef[] = [
  { id: 'daily_act2_slayer', title: 'Terravora Vanguard', desc: 'Defeat 40 enemies in Terravora or Realms', metric: 'kills', target: 40, difficulty: 'standard', rewardGold: 4500, rewardEssence: 58, rewardShards: 42, rewardRerollTokens: 5 },
  { id: 'daily_act2_materials', title: 'Sunforge Quarry Run', desc: 'Break 2 resource nodes in Material Realms', metric: 'material_clears', target: 2, difficulty: 'standard', rewardGold: 3900, rewardEssence: 50, rewardShards: 34, rewardRerollTokens: 5 },
  { id: 'daily_act2_mines', title: 'Deep Mines & Sanctum', desc: 'Clear 3 Deep Mines strata or Cathedral floors', metric: 'cathedral_floors', target: 3, difficulty: 'elite', rewardGold: 5200, rewardEssence: 68, rewardShards: 48, rewardRerollTokens: 6 },
  { id: 'daily_act2_mercs', title: 'Canyon Bounty Board', desc: 'Defeat 1 Wandering Mercenary', metric: 'mercenaries', target: 1, difficulty: 'urgent', rewardGold: 5800, rewardEssence: 64, rewardShards: 52, rewardRerollTokens: 6 },
  { id: 'daily_act2_towns', title: 'Terravora Defender', desc: 'Defend, recapture, or clear 1 Terravora hub/outpost', metric: 'town_actions', target: 1, difficulty: 'standard', rewardGold: 4900, rewardEssence: 60, rewardShards: 45, rewardRerollTokens: 5 },
  { id: 'daily_act2_enhance', title: 'Ironvein Forging', desc: 'Enhance gear slots 4 times', metric: 'enhances', target: 4, difficulty: 'standard', rewardGold: 4200, rewardEssence: 54, rewardShards: 38, rewardRerollTokens: 5 },
  { id: 'daily_act2_contracts', title: 'Canyon Charter', desc: 'Complete 1 Daily or Order Contract', metric: 'contracts', target: 1, difficulty: 'elite', rewardGold: 5400, rewardEssence: 72, rewardShards: 48, rewardRerollTokens: 6 },
  { id: 'daily_act2_dispatch', title: 'Regiment March', desc: 'Send or collect 1 Regiment Expedition', metric: 'dispatches', target: 1, difficulty: 'standard', rewardGold: 4600, rewardEssence: 58, rewardShards: 42, rewardRerollTokens: 5 },
  { id: 'daily_act2_bosses', title: 'Gorge Warden Cull', desc: 'Defeat 2 Bosses in any mode', metric: 'bosses', target: 2, difficulty: 'urgent', rewardGold: 6200, rewardEssence: 76, rewardShards: 56, rewardRerollTokens: 8 },
  { id: 'daily_act2_pray', title: 'Echoes of Earth', desc: 'Perform 1 Sanctuary Prayer', metric: 'prayers', target: 1, difficulty: 'standard', rewardGold: 4100, rewardEssence: 54, rewardShards: 38, rewardRerollTokens: 5 },
];

export const POST_ACT2_DAILY_BOUNTIES: DailyBountyDef[] = [
  { id: 'daily_post2_slayer', title: 'Chaos Frontline Purge', desc: 'Defeat 60 enemies in any mode', metric: 'kills', target: 60, difficulty: 'standard', rewardGold: 9500, rewardEssence: 96, rewardShards: 68, rewardRerollTokens: 8 },
  { id: 'daily_post2_materials', title: 'High-Stratum Extraction', desc: 'Break 3 resource nodes in Material Realms', metric: 'material_clears', target: 3, difficulty: 'standard', rewardGold: 8600, rewardEssence: 88, rewardShards: 60, rewardRerollTokens: 8 },
  { id: 'daily_post2_mines', title: 'Abyssal Stratum Delve', desc: 'Clear 3 Deep Mines or Cathedral floors', metric: 'cathedral_floors', target: 3, difficulty: 'elite', rewardGold: 10500, rewardEssence: 110, rewardShards: 78, rewardRerollTokens: 9 },
  { id: 'daily_post2_mercs', title: 'Most Wanted Contract', desc: 'Defeat 1 Wandering Mercenary', metric: 'mercenaries', target: 1, difficulty: 'urgent', rewardGold: 11000, rewardEssence: 102, rewardShards: 74, rewardRerollTokens: 9 },
  { id: 'daily_post2_towns', title: 'Astralis Protector', desc: 'Defend, recapture, or clear 1 bastion or outpost', metric: 'town_actions', target: 1, difficulty: 'standard', rewardGold: 9200, rewardEssence: 94, rewardShards: 68, rewardRerollTokens: 8 },
  { id: 'daily_post2_contracts', title: 'High Charter Mandate', desc: 'Complete 2 Daily or Order Contracts', metric: 'contracts', target: 2, difficulty: 'urgent', rewardGold: 12000, rewardEssence: 122, rewardShards: 86, rewardRerollTokens: 11 },
  { id: 'daily_post2_dispatch', title: 'Expedition Logistics', desc: 'Send or collect 1 Regiment Expedition', metric: 'dispatches', target: 1, difficulty: 'standard', rewardGold: 8900, rewardEssence: 90, rewardShards: 64, rewardRerollTokens: 8 },
  { id: 'daily_post2_enhance', title: 'Titan Tempering', desc: 'Enhance gear slots 5 times', metric: 'enhances', target: 5, difficulty: 'elite', rewardGold: 10200, rewardEssence: 105, rewardShards: 72, rewardRerollTokens: 9 },
  { id: 'daily_post2_bosses', title: 'Harbinger Reckoning', desc: 'Defeat 3 Bosses in any mode', metric: 'bosses', target: 3, difficulty: 'urgent', rewardGold: 12500, rewardEssence: 128, rewardShards: 90, rewardRerollTokens: 11 },
];

export const ACT3_DAILY_BOUNTIES: DailyBountyDef[] = [
  { id: 'daily_act3_sky_purge', title: 'Aetheris Storm Purge', desc: 'Defeat 75 enemies in any mode', metric: 'kills', target: 75, difficulty: 'standard', rewardGold: 32000, rewardEssence: 210, rewardShards: 160, rewardRerollTokens: 12 },
  { id: 'daily_act3_pagoda_delve', title: 'Sky Pagoda Ascent', desc: 'Clear 3 Tower or Cathedral floors', metric: 'cathedral_floors', target: 3, difficulty: 'elite', rewardGold: 38000, rewardEssence: 250, rewardShards: 195, rewardRerollTokens: 14 },
  { id: 'daily_act3_harbingers', title: 'Gale Sovereign Reckoning', desc: 'Defeat 3 Bosses in any mode', metric: 'bosses', target: 3, difficulty: 'urgent', rewardGold: 46000, rewardEssence: 295, rewardShards: 225, rewardRerollTokens: 16 },
  { id: 'daily_act3_contracts', title: 'Sky-Archipelago Charter', desc: 'Complete 2 Daily or Order Contracts', metric: 'contracts', target: 2, difficulty: 'urgent', rewardGold: 42000, rewardEssence: 270, rewardShards: 210, rewardRerollTokens: 16 },
  { id: 'daily_act3_dispatch', title: 'Slipstream Logistics', desc: 'Send or collect 1 Regiment Expedition', metric: 'dispatches', target: 1, difficulty: 'standard', rewardGold: 33000, rewardEssence: 215, rewardShards: 170, rewardRerollTokens: 12 },
  { id: 'daily_act3_wind_shrines', title: 'High-Altitude Sweep', desc: 'Defeat 120 enemies in any mode', metric: 'kills', target: 120, difficulty: 'elite', rewardGold: 44000, rewardEssence: 275, rewardShards: 215, rewardRerollTokens: 16 },
  { id: 'daily_act3_sky_vaults', title: 'Cloudspire Supply Raid', desc: 'Clear 2 Material Dungeons or Vaults', metric: 'material_clears', target: 2, difficulty: 'elite', rewardGold: 48000, rewardEssence: 300, rewardShards: 235, rewardRerollTokens: 17 },
  { id: 'daily_act3_aether_forge', title: 'Aetherforge Tempering', desc: 'Enhance Gear or Relics 4 times', metric: 'enhances', target: 4, difficulty: 'standard', rewardGold: 35000, rewardEssence: 235, rewardShards: 180, rewardRerollTokens: 14 },
  { id: 'daily_act3_citadel_bosses', title: 'Sky-Citadel Bounty', desc: 'Defeat 5 Bosses in any mode', metric: 'bosses', target: 5, difficulty: 'urgent', rewardGold: 56000, rewardEssence: 355, rewardShards: 275, rewardRerollTokens: 18 },
  { id: 'daily_act3_prayer_rites', title: 'Zephyr Sanctuary Rites', desc: 'Perform 3 Prayers or Chest Draws', metric: 'prayers', target: 3, difficulty: 'standard', rewardGold: 36500, rewardEssence: 240, rewardShards: 190, rewardRerollTokens: 14 },
];

export const ALL_DAILY_BOUNTIES: DailyBountyDef[] = [
  ...PROLOGUE_DAILY_BOUNTIES,
  ...DAILY_BOUNTIES,
  ...ACT2_DAILY_BOUNTIES,
  ...POST_ACT2_DAILY_BOUNTIES,
  ...ACT3_DAILY_BOUNTIES,
];

export const OVERFLOW_EXP_STEP = 500;
export const OVERFLOW_ACT2_EXP_STEP = 2500;
export const ACT1_OVERFLOW_CARRYOVER_EXP_CAP = 445000;

export const OVERFLOW_EXCHANGE_OPTIONS = [
  { id: 'gold', label: '+350 Gold', expCost: OVERFLOW_EXP_STEP },
  { id: 'essence', label: '+6 Skill Essence', expCost: OVERFLOW_EXP_STEP },
  { id: 'reroll', label: '+1 Reroll Crystal', expCost: OVERFLOW_EXP_STEP },
] as const;

export const OVERFLOW_ACT2_EXCHANGE_OPTIONS = [
  { id: 'gold', label: '+1,600 Gold', expCost: OVERFLOW_ACT2_EXP_STEP },
  { id: 'essence', label: '+24 Skill Essence', expCost: OVERFLOW_ACT2_EXP_STEP },
  { id: 'reroll', label: '+4 Reroll Crystals', expCost: OVERFLOW_ACT2_EXP_STEP },
] as const;



