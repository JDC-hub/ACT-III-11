import { ActiveMercenaryTracker, ContractSealId, GameState, SkillElement, TroopTier, TroopUnitId } from '../types/game';
import { CONTINENTS } from './worldMapData';

export type MercenaryWeaponStyle = 'blade' | 'bow' | 'halberd' | 'dagger' | 'staff';

export function mapWeaponStyleToTroopClass(style: MercenaryWeaponStyle, _troopTypeId?: string): TroopUnitId {
  if (style === 'bow') return 'ranger';
  if (style === 'dagger') return 'assassin';
  if (style === 'staff') return 'mage';
  if (style === 'halberd') return 'cavalry';
  return 'swordsman';
}

export function getMercenaryContinentId(sealId: ContractSealId): 'water' | 'earth' | 'air' {
  if (sealId.startsWith('bronze_')) return 'air';
  return sealId.startsWith('iron_') ? 'earth' : 'water';
}

export function mapSealToTroopTier(sealId: ContractSealId): TroopTier {
  // Act 1 Copper = T1, Act 2 Iron = T2, Act 3 Bronze = T3
  if (sealId.startsWith('bronze_')) return 3;
  return sealId.startsWith('iron_') ? 2 : 1;
}

export function getMercenaryClassCrestDrop(merc: Pick<MercenaryDef, 'weaponStyle' | 'troopTypeId' | 'sealId' | 'troopClass' | 'troopTier'>): {
  unitId: TroopUnitId;
  count: number;
} {
  const unitId = merc.troopClass ?? mapWeaponStyleToTroopClass(merc.weaponStyle, merc.troopTypeId);
  const tier = merc.troopTier ?? mapSealToTroopTier(merc.sealId);
  return { unitId, count: tier >= 3 ? 2 : 1 };
}

export interface ContractSealMeta {
  id: ContractSealId;
  label: string;
  companyName: string;
  rankIndex: number;
  cpRange: string;
  accentHex: string;
  perkText: string;
  unlockRequirementDesc: string;
}

export interface MercenaryDef {
  id: string;
  troopTypeId: string;
  troopClass?: TroopUnitId;
  troopTier?: TroopTier;
  name: string;
  title: string;
  sealId: ContractSealId;
  rankOrder: number;
  weaponStyle: MercenaryWeaponStyle;
  element: SkillElement;
  enemyLevel: number;
  recommendedCp: number;
  revealStage: number;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  patrolNodes: string[];
  crestPrimary: string;
  crestAccent: string;
  strengths: string[];
  weakness: string;
  clueHint: string;
  lore: string;
  rewardGold: number;
  rewardShards: number;
  rewardEssence: number;
  rewardExp: number;
}

export interface MercenaryTroopTypeDef {
  id: string;
  act: 'act1' | 'act2' | 'act3';
  sealTierLabel: string;
  troopClass?: TroopUnitId;
  troopTierLabel?: string;
  name: string;
  category: 'regular' | 'boss';
  weaponStyle: MercenaryWeaponStyle;
  element: SkillElement;
  biome: 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
  enemyLevel: number;
  recommendedCp: number;
  lore: string;
  drops: string;
  escortPersonas?: Array<{ name: string; location: string; note?: string; enemyLevel?: number; recommendedCp?: number }>;
}

/**
 * Canonical Mercenary Troop Types across Acts I–III:
 * - Act I (Pelagos · Copper Seals I–III): strictly Tier 1 Troop Classes (Swordsman, Ranger, Mage, Cavalry, Assassin)
 * - Act II (Terravora · Iron Seals I–III): Tier 1 & Tier 2 Troop Class Mixture across all 5 classes
 * - Act III (Aetheris · Bronze Seals I–III): Tier 3 Sky-Archipelago companies
 */
export const MERCENARY_TROOP_TYPES: MercenaryTroopTypeDef[] = [
  // ---- ACT I (Tier 1 Troop Classes Only) ----
  {
    id: 'merc_type_sellsword',
    act: 'act1',
    sealTierLabel: 'Guild Escort · T1 Swordsman',
    troopClass: 'swordsman',
    troopTierLabel: 'T1 Swordsman',
    name: 'Guild Sell-Sword',
    category: 'regular',
    weaponStyle: 'blade',
    element: 'Ash',
    biome: 'ruins',
    enemyLevel: 12,
    recommendedCp: 4200,
    lore: 'Hired Tier 1 human swordsmen flanking Copper Seal bounty hunters along Pelagos roads.',
    drops: 'Bounty Gold · Copper Contract Escort Spoils',
    escortPersonas: [
      {
        name: 'Guild Sell-Sword',
        location: 'Pelagos Bounty Contracts & Mercenary Ambushes',
        note: 'Tier 1 Swordsman Escort',
        enemyLevel: 12,
        recommendedCp: 4200,
      },
    ],
  },
  {
    id: 'merc_type_saltblade',
    act: 'act1',
    sealTierLabel: 'Copper Seals I–III · T1 Swordsman',
    troopClass: 'swordsman',
    troopTierLabel: 'T1 Swordsman',
    name: 'Guild Swordsman',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Blight',
    biome: 'ruins',
    enemyLevel: 12,
    recommendedCp: 4200,
    lore: 'Frontline Tier 1 human swordsmen relying on counter-ripostes, precision parries, and steel pressure.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_ash_ranger',
    act: 'act1',
    sealTierLabel: 'Copper Seal I · T1 Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T1 Ranger',
    name: 'Guild Ranger',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Ash',
    biome: 'woods',
    enemyLevel: 13,
    recommendedCp: 5300,
    lore: 'Hooded Tier 1 human marksmen firing burn-tipped volleys from woodland roadblocks and cliffside ambushes.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Forging Ore',
  },
  {
    id: 'merc_type_halberdier',
    act: 'act1',
    sealTierLabel: 'Copper Seals I–III · T1 Cavalry',
    troopClass: 'cavalry',
    troopTierLabel: 'T1 Cavalry',
    name: 'Mounted Lancer Cavalry',
    category: 'boss',
    weaponStyle: 'halberd',
    element: 'Shadow',
    biome: 'ruins',
    enemyLevel: 14,
    recommendedCp: 6400,
    lore: 'Armored Tier 1 human cavalry riding barded warhorses and breaking vanguard lines with heavy polearms.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_assassin',
    act: 'act1',
    sealTierLabel: 'Copper Seals I–II · T1 Assassin',
    troopClass: 'assassin',
    troopTierLabel: 'T1 Assassin',
    name: 'Guild Assassin',
    category: 'boss',
    weaponStyle: 'dagger',
    element: 'Shadow',
    biome: 'ruins',
    enemyLevel: 15,
    recommendedCp: 7600,
    lore: 'Masked Tier 1 twin-dagger guild stalkers striking from dusk roads with critical bleed flurries.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_arbalist',
    act: 'act1',
    sealTierLabel: 'Copper Seal II · T1 Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T1 Ranger',
    name: 'Glass-Eye Ranger',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Void',
    biome: 'ruins',
    enemyLevel: 18,
    recommendedCp: 10800,
    lore: 'Long-range Tier 1 sharpshooters punching through armor plating with Void-tipped heavy bolts.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Refined Ore',
  },
  {
    id: 'merc_type_battlemage',
    act: 'act1',
    sealTierLabel: 'Copper Seals II–III · T1 Mage',
    troopClass: 'mage',
    troopTierLabel: 'T1 Mage',
    name: 'Arcanum Mage',
    category: 'boss',
    weaponStyle: 'staff',
    element: 'Ash',
    biome: 'shrine',
    enemyLevel: 19,
    recommendedCp: 12900,
    lore: 'Renegade Tier 1 human spellcasters chaining cinder barrages, Void resonance chimes, and judgment hexes.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Spirit Dew',
  },
  {
    id: 'merc_type_sovereign',
    act: 'act1',
    sealTierLabel: 'Copper Seals II–III · T1 Swordsman Captain',
    troopClass: 'swordsman',
    troopTierLabel: 'T1 Swordsman',
    name: 'Copper Seal Sword-Captain',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Void',
    biome: 'spire',
    enemyLevel: 23,
    recommendedCp: 20500,
    lore: 'Elite Tier 1 swordsman commanders leading Copper II and Copper III companies with Bastion shields.',
    drops: 'Bounty Gold · Star Shards · Prayer Seals · Soul Fruit',
  },

  // ---- ACT II RESERVE (Iron Seals I–III · Tier 1 & Tier 2 Troop Mixture) ----
  {
    id: 'merc_type_canyon_shieldbearer',
    act: 'act2',
    sealTierLabel: 'Iron Seal I · T1/T2 Swordsman',
    troopClass: 'swordsman',
    troopTierLabel: 'T2 Shieldbearer Captain',
    name: 'Canyon Shieldbearer Captain',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Earth',
    biome: 'ruins',
    enemyLevel: 36,
    recommendedCp: 65000,
    lore: 'Iron Seal captains commanding Tier 1 Swordsmen and Tier 2 Shieldbearer Captains behind bronze canyon towers.',
    drops: 'Iron Seal Bounty · Refined Ore · Terravora Relics',
  },
  {
    id: 'merc_type_sunlance_charger',
    act: 'act2',
    sealTierLabel: 'Iron Seal I–III · T1/T2 Cavalry',
    troopClass: 'cavalry',
    troopTierLabel: 'T2 Sunlance Charger',
    name: 'Sunlance Outrider',
    category: 'boss',
    weaponStyle: 'halberd',
    element: 'Earth',
    biome: 'meadow',
    enemyLevel: 44,
    recommendedCp: 98000,
    lore: 'Mounted Iron Seal horsemen leading Tier 1 Cavalry and Tier 2 Sunlance Chargers across canyon passes.',
    drops: 'Iron Seal Bounty · Refined Ore · Cavalry Crests',
  },
  {
    id: 'merc_type_sand_skirmisher',
    act: 'act2',
    sealTierLabel: 'Iron Seal II · T1/T2 Assassin',
    troopClass: 'assassin',
    troopTierLabel: 'T2 Shadow Stalker',
    name: 'Sand-Viper Shadow Stalker',
    category: 'boss',
    weaponStyle: 'dagger',
    element: 'Blight',
    biome: 'ruins',
    enemyLevel: 48,
    recommendedCp: 120000,
    lore: 'Cloaked Iron Seal cutthroats blending Tier 1 Assassins with Tier 2 Shadow Stalkers along quarry caravans.',
    drops: 'Iron Seal Bounty · Star Shards · Astral Ore',
  },
  {
    id: 'merc_type_quarry_sapper',
    act: 'act2',
    sealTierLabel: 'Iron Seal II · T1/T2 Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T2 Arbalist Marksman',
    name: 'Quarry Arbalist Marksman',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Ash',
    biome: 'shrine',
    enemyLevel: 60,
    recommendedCp: 185000,
    lore: 'Iron Seal siege-archers mixing Tier 1 Rangers and Tier 2 Arbalist Marksmen across Stonevein Gorge.',
    drops: 'Iron Seal Bounty · Refined Ore · Soul Fruit',
  },
  {
    id: 'merc_type_monolith_hexer',
    act: 'act2',
    sealTierLabel: 'Iron Seal III · T1/T2 Mage',
    troopClass: 'mage',
    troopTierLabel: 'T2 Battle-Mage',
    name: 'Monolith Battle-Mage',
    category: 'boss',
    weaponStyle: 'staff',
    element: 'Void',
    biome: 'shrine',
    enemyLevel: 72,
    recommendedCp: 265000,
    lore: 'Exiled Terravora arcane captains mixing Tier 1 Mages and Tier 2 Battle-Mages inside Iron Seal warbands.',
    drops: 'Iron Seal Bounty · Astral Ore · Prayer Seals',
  },

  // ---- ACT III (3 Types · Bronze Seals I–III) ----
  {
    id: 'merc_type_sky_corsair',
    act: 'act3',
    sealTierLabel: 'Bronze Seals I–III · Sky Duelist',
    troopClass: 'swordsman',
    troopTierLabel: 'T3 Swordsman',
    name: 'Sky-Skiff Corsair',
    category: 'boss',
    weaponStyle: 'blade',
    element: 'Air',
    biome: 'spire',
    enemyLevel: 78,
    recommendedCp: 1850000,
    lore: 'Aetheris privateer bladesmen boarding floating sanctuaries with gale-infused sabers.',
    drops: 'Bronze Seal Bounty · Astral Ore · Relic Dust',
  },
  {
    id: 'merc_type_gale_windstrider',
    act: 'act3',
    sealTierLabel: 'Bronze Seals I–III · Gale Ranger',
    troopClass: 'ranger',
    troopTierLabel: 'T3 Ranger',
    name: 'Gale Windstrider',
    category: 'boss',
    weaponStyle: 'bow',
    element: 'Air',
    biome: 'spire',
    enemyLevel: 90,
    recommendedCp: 3450000,
    lore: 'Longbow sharpshooters riding Aetheris updrafts between shattered sky-atolls.',
    drops: 'Bronze Seal Bounty · Astral Ore · Relic Dust',
  },
  {
    id: 'merc_type_tempest_archon',
    act: 'act3',
    sealTierLabel: 'Bronze Seals I–III · Tempest Mage',
    troopClass: 'mage',
    troopTierLabel: 'T3 Mage',
    name: 'Tempest Bond-Mage',
    category: 'boss',
    weaponStyle: 'staff',
    element: 'Void',
    biome: 'spire',
    enemyLevel: 98,
    recommendedCp: 4700000,
    lore: 'Apex Bronze Seal contract sorcerers binding storm-cores and eclipse sigils.',
    drops: 'Bronze Seal Bounty · Relic Dust · Lockstones',
  },
];

export const CONTRACT_SEALS: ContractSealMeta[] = [
  {
    id: 'copper_1',
    label: 'Copper Seal I',
    companyName: 'The Ironhounds',
    rankIndex: 1,
    cpRange: 'Lv. 12–16 · 4.2K – 8.8K',
    accentHex: '#D97706',
    perkText: '+10% Bounty Gold from all Mercenary hunts',
    unlockRequirementDesc: 'Open across Pelagos once Valenport is defended',
  },
  {
    id: 'copper_2',
    label: 'Copper Seal II',
    companyName: 'The Bloodsworn',
    rankIndex: 2,
    cpRange: 'Lv. 18–23 · 10.8K – 20.5K',
    accentHex: '#F59E0B',
    perkText: '+15% Exp & +1 Bonus Star Shard per Contract Hunt',
    unlockRequirementDesc: 'Defeat at least 2 Copper Seal I mercenaries or clear Pelagos I-4',
  },
  {
    id: 'copper_3',
    label: 'Copper Seal III',
    companyName: 'The Gilded Blades',
    rankIndex: 3,
    cpRange: 'Lv. 24–30 · 23.5K – 36.5K',
    accentHex: '#FBBF24',
    perkText: '+10% Rare/Epic Gear Drop Luck on Mercenary & Dungeon clears',
    unlockRequirementDesc: 'Defeat at least 2 Copper Seal II mercenaries or clear Pelagos I-8',
  },
  {
    id: 'iron_1',
    label: 'Iron Seal I',
    companyName: 'The Basalt Company',
    rankIndex: 4,
    cpRange: 'Lv. 33–45 · 52K – 128K',
    accentHex: '#94A3B8',
    perkText: '+10% Bounty Gold & Bonus Refined Ore from Terravora hunts',
    unlockRequirementDesc: 'Issued across the canyon borders of Terravora',
  },
  {
    id: 'iron_2',
    label: 'Iron Seal II',
    companyName: 'The Redrock Vanguard',
    rankIndex: 5,
    cpRange: 'Lv. 49–63 · 158K – 295K',
    accentHex: '#38BDF8',
    perkText: '+15% Bounty EXP & +1 Bonus Astral Ore per Iron Seal Hunt',
    unlockRequirementDesc: 'Defeat at least 2 Iron Seal I mercenaries or push deeper into Terravora',
  },
  {
    id: 'iron_3',
    label: 'Iron Seal III',
    companyName: 'The Obsidian Pact',
    rankIndex: 6,
    cpRange: 'Lv. 66–75 · 335K – 490K',
    accentHex: '#F43F5E',
    perkText: '+12% Epic/Legendary Gear Drop Luck across Terravora Hunts',
    unlockRequirementDesc: 'Defeat at least 2 Iron Seal II mercenaries or breach the eastern mesa',
  },
  {
    id: 'bronze_1',
    label: 'Bronze Seal I',
    companyName: 'The Gale-Wing Pact',
    rankIndex: 7,
    cpRange: 'Lv. 78–86 · 1.85M – 2.85M',
    accentHex: '#CD7F32',
    perkText: '+12% Bounty Gold & Bonus Relic Dust from Aetheris hunts',
    unlockRequirementDesc: 'Reclaim Terravora to open Act III: Aetheris bounties',
  },
  {
    id: 'bronze_2',
    label: 'Bronze Seal II',
    companyName: 'The Solaris Talons',
    rankIndex: 8,
    cpRange: 'Lv. 88–96 · 3.15M – 4.35M',
    accentHex: '#D99559',
    perkText: '+15% Bounty EXP & +2 Bonus Star Shards per Bronze Seal hunt',
    unlockRequirementDesc: 'Defeat at least 2 Bronze Seal I mercenaries or advance in Aetheris',
  },
  {
    id: 'bronze_3',
    label: 'Bronze Seal III',
    companyName: 'The Stormcrown Charter',
    rankIndex: 9,
    cpRange: 'Lv. 98–105 · 4.7M – 6.2M',
    accentHex: '#F5B041',
    perkText: '+15% High-Tier Gear Luck & Bonus Lockstones across Aetheris hunts',
    unlockRequirementDesc: 'Defeat at least 2 Bronze Seal II mercenaries or ascend the upper skies',
  },
];

export const MERCENARIES: MercenaryDef[] = [
  // ================= COPPER SEAL I (5 Tier 1 Class Hunters) =================
  {
    id: 'merc_c1_garrick',
    troopTypeId: 'merc_type_saltblade',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Garrick Thorne',
    title: 'The Salt-Blade',
    sealId: 'copper_1',
    rankOrder: 1,
    weaponStyle: 'blade',
    element: 'Blight',
    enemyLevel: 12,
    recommendedCp: 4200,
    revealStage: 14,
    biome: 'ruins',
    patrolNodes: ['mistwatch', 'shellcove', 'valenport'],
    crestPrimary: '#B45309',
    crestAccent: '#38BDF8',
    strengths: ['Quick Counter-Riposte', 'Salt-Poison Edge'],
    weakness: 'Vulnerable to high-tier burst combos',
    clueHint: 'Patrols the southern docks between Valenport and Shellcove.',
    lore: 'A disgraced Pelagos marine officer who now collects privateer bounty writs along the harbor roads.',
    rewardGold: 260,
    rewardShards: 10,
    rewardEssence: 8,
    rewardExp: 440,
  },
  {
    id: 'merc_c1_mira',
    troopTypeId: 'merc_type_ash_ranger',
    troopClass: 'ranger',
    troopTier: 1,
    name: 'Mira Vance',
    title: 'Ash-Quiver',
    sealId: 'copper_1',
    rankOrder: 2,
    weaponStyle: 'bow',
    element: 'Ash',
    enemyLevel: 13,
    recommendedCp: 5300,
    revealStage: 18,
    biome: 'woods',
    patrolNodes: ['shellcove', 'reedford', 'outpost_ashen_fang'],
    crestPrimary: '#9A3412',
    crestAccent: '#FDBA74',
    strengths: ['Burn-Tipped Volley', 'High Evasion Opening'],
    weakness: 'Low armor rating against heavy melee skills',
    clueHint: 'Ambushes supply convoys near Shellcove and Ashen Fang Camp.',
    lore: 'Once a border scout of Astralis, Mira tracks targets by campfire smoke and sells their gear to highest bidders.',
    rewardGold: 320,
    rewardShards: 12,
    rewardEssence: 10,
    rewardExp: 580,
  },
  {
    id: 'merc_c1_tovin',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Tovin Halberd',
    title: 'The Dock-Breaker',
    sealId: 'copper_1',
    rankOrder: 3,
    weaponStyle: 'halberd',
    element: 'Shadow',
    enemyLevel: 14,
    recommendedCp: 6400,
    revealStage: 21,
    biome: 'ruins',
    patrolNodes: ['tidehollow', 'reef_trade_city', 'mistwatch'],
    crestPrimary: '#78350F',
    crestAccent: '#94A3B8',
    strengths: ['Mounted War-Charge', 'High HP Pool'],
    weakness: 'Slow speed; weak against sustained Fire/Arcane DoTs',
    clueHint: 'Rides the misty fjord causeways outside Tidehollow.',
    lore: 'A towering ex-dockyard enforcer riding an armored harbor charger clad in salvaged galleon plate.',
    rewardGold: 390,
    rewardShards: 14,
    rewardEssence: 11,
    rewardExp: 740,
  },
  {
    id: 'merc_c1_sera',
    troopTypeId: 'merc_type_assassin',
    troopClass: 'assassin',
    troopTier: 1,
    name: 'Sera Vane',
    title: 'The Lantern-Cut',
    sealId: 'copper_1',
    rankOrder: 4,
    weaponStyle: 'dagger',
    element: 'Shadow',
    enemyLevel: 15,
    recommendedCp: 7600,
    revealStage: 25,
    biome: 'ruins',
    patrolNodes: ['reef_trade_city', 'outpost_dreadreef', 'mistwatch'],
    crestPrimary: '#92400E',
    crestAccent: '#A78BFA',
    strengths: ['Twin Bleed Strikes', 'Crit-Heavy Ambush'],
    weakness: 'Fragile once Aegis or Defense buffs are active',
    clueHint: 'Lurks near Reef Trade City alleys and Dreadreef cliff paths.',
    lore: 'A quiet guild assassin hired by Pelagos black-market syndicates to silence meddlesome adventurers.',
    rewardGold: 460,
    rewardShards: 16,
    rewardEssence: 13,
    rewardExp: 920,
  },
  {
    id: 'merc_c1_hector',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Hector Pike',
    title: 'Ironhound Cavalry Captain',
    sealId: 'copper_1',
    rankOrder: 5,
    weaponStyle: 'halberd',
    element: 'Ash',
    enemyLevel: 16,
    recommendedCp: 8800,
    revealStage: 30,
    biome: 'meadow',
    patrolNodes: ['reedford', 'valenport', 'lumenbrook'],
    crestPrimary: '#B45309',
    crestAccent: '#F87171',
    strengths: ['Cavalry Trample', 'Disciplined Guard'],
    weakness: 'Leaves openings immediately after heavy lance charges',
    clueHint: 'Leads Ironhound riders across the central Reedford bridge.',
    lore: 'Mounted leader of the Copper I Ironhounds, Hector treats every contract on Astralis as a cavalry campaign.',
    rewardGold: 550,
    rewardShards: 18,
    rewardEssence: 15,
    rewardExp: 1150,
  },

  // ================= COPPER SEAL II (5 Tier 1 Class Hunters) =================
  {
    id: 'merc_c2_alden',
    troopTypeId: 'merc_type_arbalist',
    troopClass: 'ranger',
    troopTier: 1,
    name: 'Alden Mercer',
    title: 'Glass-Eye Ranger',
    sealId: 'copper_2',
    rankOrder: 6,
    weaponStyle: 'bow',
    element: 'Void',
    enemyLevel: 18,
    recommendedCp: 10800,
    revealStage: 30,
    biome: 'ruins',
    patrolNodes: ['reef_trade_city', 'glass_tide_cathedral', 'tidehollow'],
    crestPrimary: '#D97706',
    crestAccent: '#67E8F9',
    strengths: ['Armor-Piercing Bolts', 'Marked Target Focus'],
    weakness: 'Struggles when rushed by high-SPD duelists',
    clueHint: 'Scouts the rim above Glass-Tide Cathedral with a brass spyglass.',
    lore: 'Replaced his lost eye with polished sea-glass from the Cathedral crater; never misses a bounty mark.',
    rewardGold: 680,
    rewardShards: 22,
    rewardEssence: 17,
    rewardExp: 1450,
  },
  {
    id: 'merc_c2_isolde',
    troopTypeId: 'merc_type_battlemage',
    troopClass: 'mage',
    troopTier: 1,
    name: 'Isolde Vey',
    title: 'Ember-Vein Mage',
    sealId: 'copper_2',
    rankOrder: 7,
    weaponStyle: 'staff',
    element: 'Ash',
    enemyLevel: 19,
    recommendedCp: 12900,
    revealStage: 35,
    biome: 'shrine',
    patrolNodes: ['frostveil_outpost', 'outpost_ashen_fang', 'reedford'],
    crestPrimary: '#EA580C',
    crestAccent: '#FDE047',
    strengths: ['Cinder Barrage', 'Self-Ignite Buffs'],
    weakness: 'Water & Ice skills extinguish her ember shield',
    clueHint: 'Tracks travelers along the mountain passes below Frostveil.',
    lore: 'Expelled from the Valenport Arcanum for illegal cinder dueling, now sells spells to the highest writ.',
    rewardGold: 800,
    rewardShards: 24,
    rewardEssence: 19,
    rewardExp: 1780,
  },
  {
    id: 'merc_c2_bramwell',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Bramwell Cross',
    title: 'Mounted Outrider',
    sealId: 'copper_2',
    rankOrder: 8,
    weaponStyle: 'halberd',
    element: 'Blight',
    enemyLevel: 21,
    recommendedCp: 15200,
    revealStage: 38,
    biome: 'meadow',
    patrolNodes: ['lumenbrook', 'reedford', 'amberfin_pier'],
    crestPrimary: '#CA8A04',
    crestAccent: '#A3E635',
    strengths: ['Armored Warhorse', 'Regenerating Tonic'],
    weakness: 'High burst or Armor Break cuts through his plating',
    clueHint: 'Patrols toll roadblocks on horseback near Lumenbrook and Amberfin Pier.',
    lore: 'A gilded highwayman mounted on a heavy dappled steed, collecting war-tariffs across Pelagos roads.',
    rewardGold: 950,
    rewardShards: 27,
    rewardEssence: 22,
    rewardExp: 2180,
  },
  {
    id: 'merc_c2_nyxia',
    troopTypeId: 'merc_type_assassin',
    troopClass: 'assassin',
    troopTier: 1,
    name: 'Nyxia Crow',
    title: 'Night-Bell Assassin',
    sealId: 'copper_2',
    rankOrder: 9,
    weaponStyle: 'dagger',
    element: 'Shadow',
    enemyLevel: 22,
    recommendedCp: 17800,
    revealStage: 41,
    biome: 'woods',
    patrolNodes: ['lumenbrook', 'outpost_gloomwake', 'amberfin_pier'],
    crestPrimary: '#B45309',
    crestAccent: '#F472B6',
    strengths: ['Multi-Hit Shadow Flurry', 'Light-Lock Poison'],
    weakness: 'Thorns and counter-defense punish her rapid hits',
    clueHint: 'Stalks targets on dusk roads around Gloomwake and Lumenbrook.',
    lore: 'Leaves a silver bell beside every fallen mark; rumored to trade intel with Darkness scouts.',
    rewardGold: 1120,
    rewardShards: 30,
    rewardEssence: 24,
    rewardExp: 2650,
  },
  {
    id: 'merc_c2_rowan',
    troopTypeId: 'merc_type_sovereign',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Sir Rowan Black',
    title: 'The Oathbreaker',
    sealId: 'copper_2',
    rankOrder: 10,
    weaponStyle: 'blade',
    element: 'Void',
    enemyLevel: 23,
    recommendedCp: 20500,
    revealStage: 43,
    biome: 'spire',
    patrolNodes: ['frostveil_outpost', 'outpost_rimeblight', 'frostcrown_spire'],
    crestPrimary: '#D97706',
    crestAccent: '#C084FC',
    strengths: ['Aegis Bastion', 'Void-Steel Cleave'],
    weakness: 'Class Ultimates shatter his oath-breaker guard',
    clueHint: 'Patrols the alpine snowline between Frostveil and Rimeblight.',
    lore: 'A former Vanguard knight who tore off his crest to captain the Copper II Bloodsworn.',
    rewardGold: 1300,
    rewardShards: 34,
    rewardEssence: 27,
    rewardExp: 3150,
  },

  // ================= COPPER SEAL III (5 Tier 1 Class Hunters) =================
  {
    id: 'merc_c3_cassian',
    troopTypeId: 'merc_type_saltblade',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Cassian Bell',
    title: 'Gilded Swordsman',
    sealId: 'copper_3',
    rankOrder: 11,
    weaponStyle: 'blade',
    element: 'Ash',
    enemyLevel: 24,
    recommendedCp: 23500,
    revealStage: 45,
    biome: 'ruins',
    patrolNodes: ['amberfin_pier', 'saltwind_reach', 'valenport'],
    crestPrimary: '#F59E0B',
    crestAccent: '#FEF08A',
    strengths: ['Precision Parry', 'Crit Surge Buff'],
    weakness: 'Sustained elemental pressure wears down his stance',
    clueHint: 'Challenges rising heroes along Amberfin Pier and coastal plazas.',
    lore: 'Flamboyant Pelagos fencing champion whose gilded rapier has ended twenty high-profile bounties.',
    rewardGold: 1520,
    rewardShards: 38,
    rewardEssence: 30,
    rewardExp: 3750,
  },
  {
    id: 'merc_c3_vespera',
    troopTypeId: 'merc_type_battlemage',
    troopClass: 'mage',
    troopTier: 1,
    name: 'Vespera Solis',
    title: 'The Bell-Mage',
    sealId: 'copper_3',
    rankOrder: 12,
    weaponStyle: 'staff',
    element: 'Void',
    enemyLevel: 26,
    recommendedCp: 26500,
    revealStage: 47,
    biome: 'shrine',
    patrolNodes: ['saltwind_reach', 'solstice_harbor', 'tide_shrine_east'],
    crestPrimary: '#EAB308',
    crestAccent: '#38BDF8',
    strengths: ['Arcane Echo Shield', 'Triple Resonance Cast'],
    weakness: 'High-SPD physical rushes interrupt her ritual tempo',
    clueHint: 'Rings corrupted sanctuary bells near Saltwind Reach.',
    lore: 'Scholar of Astralis bell-towers turned hunter, weaving Void resonance into golden chimes.',
    rewardGold: 1750,
    rewardShards: 42,
    rewardEssence: 34,
    rewardExp: 4400,
  },
  {
    id: 'merc_c3_darius',
    troopTypeId: 'merc_type_halberdier',
    troopClass: 'cavalry',
    troopTier: 1,
    name: 'Darius Gale',
    title: 'Tempest Cavalry Lancer',
    sealId: 'copper_3',
    rankOrder: 13,
    weaponStyle: 'halberd',
    element: 'Blight',
    enemyLevel: 27,
    recommendedCp: 29800,
    revealStage: 50,
    biome: 'ruins',
    patrolNodes: ['solstice_harbor', 'outpost_gloomwake', 'saltwind_reach'],
    crestPrimary: '#FBBF24',
    crestAccent: '#34D399',
    strengths: ['Relentless Gallop Charge', 'Armor-Break Lance'],
    weakness: 'Defending with high DEF/Healing stalls his blitz',
    clueHint: 'Gallops along the eastern sea-wall road outside Solstice Harbor.',
    lore: 'Rides a swift war-stallion ahead of guild columns across Pelagos, taking only the richest contracts.',
    rewardGold: 2020,
    rewardShards: 46,
    rewardEssence: 38,
    rewardExp: 5100,
  },
  {
    id: 'merc_c3_morgana',
    troopTypeId: 'merc_type_battlemage',
    troopClass: 'mage',
    troopTier: 1,
    name: 'Lady Morgana Vale',
    title: 'Crimson Arcanist',
    sealId: 'copper_3',
    rankOrder: 14,
    weaponStyle: 'staff',
    element: 'Ash',
    enemyLevel: 29,
    recommendedCp: 33000,
    revealStage: 53,
    biome: 'shrine',
    patrolNodes: ['solstice_harbor', 'megacamp_eclipse', 'frostcrown_spire'],
    crestPrimary: '#F59E0B',
    crestAccent: '#FB7185',
    strengths: ['Pyre Judgment', 'Weaken & Burn Hexes'],
    weakness: 'Class Ultimates purge and overwhelm her hexes',
    clueHint: 'Escorts high-value writs between Solstice Harbor and Eclipse Citadel.',
    lore: 'A cold noble inquisitor who treats Astralis contracts as a purge of rival champions.',
    rewardGold: 2350,
    rewardShards: 52,
    rewardEssence: 42,
    rewardExp: 5900,
  },
  {
    id: 'merc_c3_kaelen',
    troopTypeId: 'merc_type_sovereign',
    troopClass: 'swordsman',
    troopTier: 1,
    name: 'Kaelen Houndmaster',
    title: 'Copper III Sovereign',
    sealId: 'copper_3',
    rankOrder: 15,
    weaponStyle: 'blade',
    element: 'Void',
    enemyLevel: 30,
    recommendedCp: 36500,
    revealStage: 55,
    biome: 'spire',
    patrolNodes: ['megacamp_redhand', 'solstice_harbor', 'valenport'],
    crestPrimary: '#FBBF24',
    crestAccent: '#F43F5E',
    strengths: ['Apex War-Frenzy', 'Tactical Counter & Regen'],
    weakness: 'Requires Class Ultimate & upgraded gear synergy',
    clueHint: 'Roams freely across Pelagos roads hunting top-ranked heroes.',
    lore: 'Undefeated champion of the Copper III Gilded Blades, the supreme Tier 1 sword hunter of Chapter 1.',
    rewardGold: 2800,
    rewardShards: 62,
    rewardEssence: 50,
    rewardExp: 7000,
  },

  // ================= IRON SEAL I (5 Act II Canyon Hunters · Lv. 33–45) =================
  {
    id: 'merc_i1_vorn',
    troopTypeId: 'merc_type_canyon_shieldbearer',
    troopClass: 'swordsman',
    troopTier: 2,
    name: 'Vorn Calder',
    title: 'Basalt Gatekeeper',
    sealId: 'iron_1',
    rankOrder: 1,
    weaponStyle: 'blade',
    element: 'Earth',
    enemyLevel: 33,
    recommendedCp: 52000,
    revealStage: 58,
    biome: 'ruins',
    patrolNodes: ['sandstone_crossing', 'terracotta_landing', 'canyon_ward'],
    crestPrimary: '#64748B',
    crestAccent: '#F59E0B',
    strengths: ['Heavy Shield Wall', 'Armor-Shatter Cleave'],
    weakness: 'Vulnerable to Air & sustained Water pressure',
    clueHint: 'Guards the western ferry landings between Sandstone Crossing and Canyon Ward.',
    lore: 'A disgraced Iron Bastion sergeant leading armored canyon sellswords along the strait roads.',
    rewardGold: 3600,
    rewardShards: 68,
    rewardEssence: 54,
    rewardExp: 9200,
  },
  {
    id: 'merc_i1_sable',
    troopTypeId: 'merc_type_quarry_sapper',
    troopClass: 'ranger',
    troopTier: 2,
    name: 'Sable Kestrel',
    title: 'Ochre Arbalist',
    sealId: 'iron_1',
    rankOrder: 2,
    weaponStyle: 'bow',
    element: 'Ash',
    enemyLevel: 36,
    recommendedCp: 68000,
    revealStage: 61,
    biome: 'ruins',
    patrolNodes: ['canyon_ward', 'ochre_terrace', 'redrock_crossing'],
    crestPrimary: '#78716C',
    crestAccent: '#FB923C',
    strengths: ['Piercing Cinder Bolts', 'Armor-Bypass Volley'],
    weakness: 'Fragile when rushed down inside guard breaks',
    clueHint: 'Sights passing caravans from the sandstone ledges above Ochre Terrace.',
    lore: 'A Terravora siege-engineer who turned quarry demolition charges into high-velocity bounty bolts.',
    rewardGold: 4300,
    rewardShards: 76,
    rewardEssence: 60,
    rewardExp: 11800,
  },
  {
    id: 'merc_i1_drake',
    troopTypeId: 'merc_type_sunlance_charger',
    troopClass: 'cavalry',
    troopTier: 2,
    name: 'Doran Sunlance',
    title: 'Mesa Outrider',
    sealId: 'iron_1',
    rankOrder: 3,
    weaponStyle: 'halberd',
    element: 'Fire',
    enemyLevel: 39,
    recommendedCp: 86000,
    revealStage: 64,
    biome: 'meadow',
    patrolNodes: ['ochre_terrace', 'redrock_crossing', 'sun_pyramid'],
    crestPrimary: '#475569',
    crestAccent: '#F97316',
    strengths: ['Blazing Lance Charge', 'Relentless Speed'],
    weakness: 'Water-element freezes break his charge momentum',
    clueHint: 'Leads mounted lancers along the sun-baked causeways north of the Sun-Stone Pyramid.',
    lore: 'Veteran desert lancer commanding Tier 2 Sunlance Chargers across the western canyon plateau.',
    rewardGold: 5100,
    rewardShards: 85,
    rewardEssence: 68,
    rewardExp: 14600,
  },
  {
    id: 'merc_i1_nyx',
    troopTypeId: 'merc_type_sand_skirmisher',
    troopClass: 'assassin',
    troopTier: 2,
    name: 'Nyxia Thorn',
    title: 'Silt-Viper Stalker',
    sealId: 'iron_1',
    rankOrder: 4,
    weaponStyle: 'dagger',
    element: 'Blight',
    enemyLevel: 42,
    recommendedCp: 106000,
    revealStage: 67,
    biome: 'ruins',
    patrolNodes: ['terracotta_landing', 'terra_ii_2a', 'ochre_terrace'],
    crestPrimary: '#334155',
    crestAccent: '#84CC16',
    strengths: ['Venomous Twin Fangs', 'Double Bleed Tempo'],
    weakness: 'Fire bursts overwhelm her light leather plating',
    clueHint: 'Haunts Red-Clay Drift and the canyon ambush trenches at dusk.',
    lore: 'Desert poison-mistress whose twin blades drip with Terravora scorpion toxin.',
    rewardGold: 6000,
    rewardShards: 94,
    rewardEssence: 75,
    rewardExp: 18000,
  },
  {
    id: 'merc_i1_orion',
    troopTypeId: 'merc_type_monolith_hexer',
    troopClass: 'mage',
    troopTier: 2,
    name: 'Orlan Riftweaver',
    title: 'Basalt Arcanist',
    sealId: 'iron_1',
    rankOrder: 5,
    weaponStyle: 'staff',
    element: 'Void',
    enemyLevel: 45,
    recommendedCp: 128000,
    revealStage: 70,
    biome: 'shrine',
    patrolNodes: ['redrock_crossing', 'sun_pyramid', 'terra_ii_7a'],
    crestPrimary: '#475569',
    crestAccent: '#C084FC',
    strengths: ['Void Resonance Barrier', 'Mana-Drain Sigils'],
    weakness: 'Earth & Light ultimates crack his Void ward',
    clueHint: 'Channels ancient monolith runes around Sunstone Ridge Pass.',
    lore: 'Commanding captain of the Basalt Company who binds canyon fissures into lethal Void seals.',
    rewardGold: 7100,
    rewardShards: 105,
    rewardEssence: 84,
    rewardExp: 22000,
  },

  // ================= IRON SEAL II (5 Redrock Vanguard Hunters · Lv. 49–63) =================
  {
    id: 'merc_i2_talia',
    troopTypeId: 'merc_type_canyon_shieldbearer',
    troopClass: 'swordsman',
    troopTier: 2,
    name: 'Talia Ironwall',
    title: 'Bastion Champion',
    sealId: 'iron_2',
    rankOrder: 1,
    weaponStyle: 'blade',
    element: 'Light',
    enemyLevel: 49,
    recommendedCp: 158000,
    revealStage: 73,
    biome: 'ruins',
    patrolNodes: ['ochre_terrace', 'ironroot_bastion', 'terrav_mines'],
    crestPrimary: '#0284C7',
    crestAccent: '#FDE047',
    strengths: ['Radiant Aegis Counter', 'Stalwart Bastion Defense'],
    weakness: 'High-penetration assassin bursts bypass her guard',
    clueHint: 'Inspects Iron Seal checkpoints outside Iron Bastion and the Deep Mines.',
    lore: 'Former Iron Bastion duelist who forged the Redrock Vanguard into a disciplined wall of steel.',
    rewardGold: 8600,
    rewardShards: 118,
    rewardEssence: 96,
    rewardExp: 27000,
  },
  {
    id: 'merc_i2_darius',
    troopTypeId: 'merc_type_sunlance_charger',
    troopClass: 'cavalry',
    troopTier: 2,
    name: 'Darius Stonehoof',
    title: 'Faultbreaker Lancer',
    sealId: 'iron_2',
    rankOrder: 2,
    weaponStyle: 'halberd',
    element: 'Earth',
    enemyLevel: 53,
    recommendedCp: 190000,
    revealStage: 76,
    biome: 'meadow',
    patrolNodes: ['ironroot_bastion', 'terra_ii_15a', 'jade_fault_sanctum'],
    crestPrimary: '#0369A1',
    crestAccent: '#F59E0B',
    strengths: ['Seismic Lance Impact', 'Armor-Crushing Impact'],
    weakness: 'Air skills expose his heavy barded mount',
    clueHint: 'Patrols Jade Basin Watch and the approaches to Jade Fault Sanctum.',
    lore: 'Rides an iron-barded canyon charger strong enough to splinter stone barricades on impact.',
    rewardGold: 10200,
    rewardShards: 132,
    rewardEssence: 108,
    rewardExp: 32500,
  },
  {
    id: 'merc_i2_kestrel',
    troopTypeId: 'merc_type_quarry_sapper',
    troopClass: 'ranger',
    troopTier: 2,
    name: 'Kaelith Windeye',
    title: 'Gorge Marksman',
    sealId: 'iron_2',
    rankOrder: 3,
    weaponStyle: 'bow',
    element: 'Air',
    enemyLevel: 56,
    recommendedCp: 224000,
    revealStage: 79,
    biome: 'shrine',
    patrolNodes: ['terrav_mines', 'mossforge_hollow', 'jade_fault_sanctum'],
    crestPrimary: '#0EA5E9',
    crestAccent: '#34D399',
    strengths: ['Gale Precision Volleys', 'Rapid Crit Cycling'],
    weakness: 'Fire bursts melt her lightweight gale cloak',
    clueHint: 'Hunts bounty targets across the emerald mineral springs of Mossforge Hollow.',
    lore: 'Master bowwoman who fires three wind-steered bolts before her targets hear the bowstring.',
    rewardGold: 11800,
    rewardShards: 148,
    rewardEssence: 120,
    rewardExp: 38500,
  },
  {
    id: 'merc_i2_malik',
    troopTypeId: 'merc_type_sand_skirmisher',
    troopClass: 'assassin',
    troopTier: 2,
    name: 'Malik Duskridge',
    title: 'Faultline Shadow',
    sealId: 'iron_2',
    rankOrder: 4,
    weaponStyle: 'dagger',
    element: 'Shadow',
    enemyLevel: 60,
    recommendedCp: 258000,
    revealStage: 82,
    biome: 'ruins',
    patrolNodes: ['mossforge_hollow', 'ironroot_bastion', 'granite_spire'],
    crestPrimary: '#1E293B',
    crestAccent: '#38BDF8',
    strengths: ['Shadow Blink Execution', 'Armor-Rend Mark'],
    weakness: 'Light skills shatter his shadow decoy',
    clueHint: 'Ambushes climbers ascending the southern shelf toward Granite Spire.',
    lore: 'An elusive Redrock Vanguard blade-hunter who collects the crests of defeated quarry captains.',
    rewardGold: 13600,
    rewardShards: 164,
    rewardEssence: 134,
    rewardExp: 45000,
  },
  {
    id: 'merc_i2_isolde',
    troopTypeId: 'merc_type_monolith_hexer',
    troopClass: 'mage',
    troopTier: 2,
    name: 'Isolde Prismborn',
    title: 'Jade Seer-Captain',
    sealId: 'iron_2',
    rankOrder: 5,
    weaponStyle: 'staff',
    element: 'Void',
    enemyLevel: 63,
    recommendedCp: 295000,
    revealStage: 85,
    biome: 'shrine',
    patrolNodes: ['jade_fault_sanctum', 'coppervein_hold', 'granite_spire'],
    crestPrimary: '#0369A1',
    crestAccent: '#A78BFA',
    strengths: ['Quartz Resonance Burst', 'Rift Hex Shield'],
    weakness: 'Stagger windows halt her prism chants',
    clueHint: 'Commands arcane quarry teams along Coppervein Hold and Jade Fault Sanctum.',
    lore: 'Commander of the Redrock Vanguard whose void-quartz staff refracts incoming spells.',
    rewardGold: 15600,
    rewardShards: 182,
    rewardEssence: 148,
    rewardExp: 52500,
  },

  // ================= IRON SEAL III (5 Obsidian Pact Apex Hunters · Lv. 66–75) =================
  {
    id: 'merc_i3_torin',
    troopTypeId: 'merc_type_canyon_shieldbearer',
    troopClass: 'swordsman',
    troopTier: 2,
    name: 'Torin Slagheart',
    title: 'Crucible Bulwark',
    sealId: 'iron_3',
    rankOrder: 1,
    weaponStyle: 'blade',
    element: 'Ash',
    enemyLevel: 66,
    recommendedCp: 335000,
    revealStage: 88,
    biome: 'ruins',
    patrolNodes: ['coppervein_hold', 'amber_quarry', 'cragspire_city'],
    crestPrimary: '#9F1239',
    crestAccent: '#F97316',
    strengths: ['Molten Bastion Armor', 'Ash-Burn Riposte'],
    weakness: 'Water skills quench his molten slag shield',
    clueHint: 'Blocks the upper smelter highways leading into Amber Quarry and Cragspire City.',
    lore: 'Obsidian Pact vanguard captain clad in crucible-forged basalt plates.',
    rewardGold: 17800,
    rewardShards: 204,
    rewardEssence: 165,
    rewardExp: 61000,
  },
  {
    id: 'merc_i3_vespera',
    troopTypeId: 'merc_type_quarry_sapper',
    troopClass: 'ranger',
    troopTier: 2,
    name: 'Vespera Ashbolt',
    title: 'Sunforge Deadeye',
    sealId: 'iron_3',
    rankOrder: 2,
    weaponStyle: 'bow',
    element: 'Void',
    enemyLevel: 69,
    recommendedCp: 372000,
    revealStage: 91,
    biome: 'spire',
    patrolNodes: ['amber_quarry', 'granite_spire', 'cragspire_city'],
    crestPrimary: '#881337',
    crestAccent: '#C084FC',
    strengths: ['Void-Fletched Siegeshot', 'Lethal Crit Salvos'],
    weakness: 'Requires active guard timing against her charged bolt',
    clueHint: 'Takes high perches overlooking the crystal cranes of Amber Quarry.',
    lore: 'Her heavy obsidian arbalest punches straight through fortress gates from a mile away.',
    rewardGold: 20200,
    rewardShards: 226,
    rewardEssence: 184,
    rewardExp: 70000,
  },
  {
    id: 'merc_i3_galen',
    troopTypeId: 'merc_type_sunlance_charger',
    troopClass: 'cavalry',
    troopTier: 2,
    name: 'Galen Cinderpike',
    title: 'Caldera War-Rider',
    sealId: 'iron_3',
    rankOrder: 3,
    weaponStyle: 'halberd',
    element: 'Fire',
    enemyLevel: 71,
    recommendedCp: 412000,
    revealStage: 94,
    biome: 'ruins',
    patrolNodes: ['cragspire_city', 'obsidian_sunforge_core', 'sunforge_citadel'],
    crestPrimary: '#BE123C',
    crestAccent: '#FACC15',
    strengths: ['Solar Flare Trample', 'High DEF Penetration'],
    weakness: 'Sustain heals & Earth bastions blunt his opening rush',
    clueHint: 'Charges across the basalt bridges between Cragspire City and Sunforge Citadel.',
    lore: 'Master lancer of the Obsidian Pact whose warhorse hooves ignite the sandstone roads.',
    rewardGold: 22800,
    rewardShards: 250,
    rewardEssence: 204,
    rewardExp: 80000,
  },
  {
    id: 'merc_i3_rhea',
    troopTypeId: 'merc_type_sand_skirmisher',
    troopClass: 'assassin',
    troopTier: 2,
    name: 'Rhea Obsidianfang',
    title: 'Rift Executioner',
    sealId: 'iron_3',
    rankOrder: 4,
    weaponStyle: 'dagger',
    element: 'Fire',
    enemyLevel: 73,
    recommendedCp: 452000,
    revealStage: 97,
    biome: 'spire',
    patrolNodes: ['basalt_reach', 'obsidian_sunforge_core', 'sunforge_citadel'],
    crestPrimary: '#4C0519',
    crestAccent: '#F43F5E',
    strengths: ['Chaos Rift Flurry', 'Relentless Frenzy Tempo'],
    weakness: 'Light ultimates shatter her Chaos veil',
    clueHint: 'Stalks elite challengers outside the Obsidian Sunforge Core caldera.',
    lore: 'Ruthless Obsidian Pact blade-mistress rumored to have survived deep-fault Chaos tremors.',
    rewardGold: 25500,
    rewardShards: 276,
    rewardEssence: 226,
    rewardExp: 91000,
  },
  {
    id: 'merc_i3_bael',
    troopTypeId: 'merc_type_monolith_hexer',
    troopClass: 'mage',
    troopTier: 2,
    name: 'Arch-Hexer Baelor',
    title: 'Iron III Sovereign',
    sealId: 'iron_3',
    rankOrder: 5,
    weaponStyle: 'staff',
    element: 'Earth',
    enemyLevel: 75,
    recommendedCp: 490000,
    revealStage: 100,
    biome: 'spire',
    patrolNodes: ['sunforge_citadel', 'split_mesa_crag', 'obsidian_sunforge_core'],
    crestPrimary: '#E11D48',
    crestAccent: '#FBBF24',
    strengths: ['Sovereign Tectonic Overload', 'Chaos Barrier & High Crit'],
    weakness: 'Demands full Act II Ascension synergy & Mythic readiness',
    clueHint: 'Holds court along the Split Mesa approaches commanding the Obsidian Pact.',
    lore: 'Undefeated grandmaster of Iron Seal III and supreme bounty commander of Terravora.',
    rewardGold: 29000,
    rewardShards: 310,
    rewardEssence: 255,
    rewardExp: 105000,
  },
  // ================= BRONZE SEAL I (Act III · Aetheris · Lv.78–86 · 5 Hunters) =================
  {
    id: 'merc_s1_caelus',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'swordsman',
    troopTier: 3,
    name: 'Caelus Vane',
    title: 'Cloud-Skiff Commodore',
    sealId: 'bronze_1',
    rankOrder: 1,
    enemyLevel: 78,
    recommendedCp: 1850000,
    revealStage: 101,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Air',
    weaponStyle: 'blade',
    crestPrimary: '#38BDF8',
    crestAccent: '#E0F2FE',
    strengths: ['Gale Boarding Slash', 'High Sky-Skiff Tempo'],
    weakness: 'Heavy Earth guard breaks his slipstream',
    clueHint: 'Boards floating supply skiffs around the lower sky docks.',
    lore: 'Former sky-naval commodore who trades gale-forged blades for Bronze Seal charters.',
    rewardGold: 42000,
    rewardShards: 340,
    rewardEssence: 280,
    rewardExp: 165000,
  },
  {
    id: 'merc_s1_lyra',
    troopTypeId: 'merc_type_gale_windstrider',
    troopClass: 'ranger',
    troopTier: 3,
    name: 'Lyra Galebow',
    title: 'Updraft Marksman',
    sealId: 'bronze_1',
    rankOrder: 2,
    enemyLevel: 80,
    recommendedCp: 2100000,
    revealStage: 101,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Air',
    weaponStyle: 'bow',
    crestPrimary: '#67E8F9',
    crestAccent: '#FEF08A',
    strengths: ['Jetstream Volley', 'Pinpoint Updraft Crit'],
    weakness: 'Closing distance disrupts her long draw',
    clueHint: 'Snipes across wind-bridges spanning the outer cloud terrace.',
    lore: 'Sharp-eyed windstrider whose feathered shafts ride jetstream updrafts across entire atolls.',
    rewardGold: 46000,
    rewardShards: 365,
    rewardEssence: 300,
    rewardExp: 182000,
  },
  {
    id: 'merc_s1_orion',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'cavalry',
    troopTier: 3,
    name: 'Orion Stormlance',
    title: 'Tempest Lancer',
    sealId: 'bronze_1',
    rankOrder: 3,
    enemyLevel: 82,
    recommendedCp: 2350000,
    revealStage: 102,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Light',
    weaponStyle: 'halberd',
    crestPrimary: '#818CF8',
    crestAccent: '#F8FAFC',
    strengths: ['Thunder-Arch Dive', 'Radiant Lance Barrier'],
    weakness: 'Void debuffs blunt his diving surge',
    clueHint: 'Patrols the high brass arches overlooking the wind-gates.',
    lore: 'Armored sky-lancer leading boarding wings through lightning-torn cloud canyons.',
    rewardGold: 50000,
    rewardShards: 390,
    rewardEssence: 320,
    rewardExp: 198000,
  },
  {
    id: 'merc_s1_sera',
    troopTypeId: 'merc_type_tempest_archon',
    troopClass: 'mage',
    troopTier: 3,
    name: 'Sera Chimeweaver',
    title: 'Cantor of the Belfry',
    sealId: 'bronze_1',
    rankOrder: 4,
    enemyLevel: 84,
    recommendedCp: 2600000,
    revealStage: 102,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Void',
    weaponStyle: 'staff',
    crestPrimary: '#C084FC',
    crestAccent: '#FDE047',
    strengths: ['Resonant Ward-Bell', 'Silence & Eclipse Dust'],
    weakness: 'Burst Light skills shatter her chime tempo',
    clueHint: 'Chants ward-bells near the outer wind-belfry anchorage.',
    lore: 'Bell-mage of the Gale-Wing Pact capable of silencing wind-currents with a single chime.',
    rewardGold: 54000,
    rewardShards: 415,
    rewardEssence: 340,
    rewardExp: 215000,
  },
  {
    id: 'merc_b1_kestrel',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'assassin',
    troopTier: 3,
    name: 'Kestrel Vex',
    title: 'Sky-Hook Cutthroat',
    sealId: 'bronze_1',
    rankOrder: 5,
    enemyLevel: 86,
    recommendedCp: 2850000,
    revealStage: 103,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Air',
    weaponStyle: 'dagger',
    crestPrimary: '#0EA5E9',
    crestAccent: '#F97316',
    strengths: ['Grapple Backstab', 'Crosswind Bleed'],
    weakness: 'Sustained guard counters his blink strikes',
    clueHint: 'Ambushes courier masts swinging beneath the cloud docks.',
    lore: 'Rope-running assassin prized by the Gale-Wing Pact for silent deck clearances.',
    rewardGold: 58000,
    rewardShards: 440,
    rewardEssence: 360,
    rewardExp: 232000,
  },
  // ================= BRONZE SEAL II (Act III · Aetheris · Lv.88–96 · 5 Hunters) =================
  {
    id: 'merc_b2_darius',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'swordsman',
    troopTier: 3,
    name: 'Darius Sunveil',
    title: 'Dawn-Sabre Duelist',
    sealId: 'bronze_2',
    rankOrder: 1,
    enemyLevel: 88,
    recommendedCp: 3150000,
    revealStage: 103,
    biome: 'shrine',
    patrolNodes: ['sky_gate'],
    element: 'Light',
    weaponStyle: 'blade',
    crestPrimary: '#F59E0B',
    crestAccent: '#FEF08A',
    strengths: ['Blinding Riposte', 'Sunlit Lunge Chain'],
    weakness: 'Shadow magic dims his solar parry window',
    clueHint: 'Duels challengers along the golden causeways at high noon.',
    lore: 'Aristocratic sword-captain of the Solaris Talons whose gilded blade mirrors dawn light.',
    rewardGold: 62000,
    rewardShards: 465,
    rewardEssence: 380,
    rewardExp: 252000,
  },
  {
    id: 'merc_b2_vespera',
    troopTypeId: 'merc_type_gale_windstrider',
    troopClass: 'ranger',
    troopTier: 3,
    name: 'Vespera Cloudshot',
    title: 'Horizon Longbow',
    sealId: 'bronze_2',
    rankOrder: 2,
    enemyLevel: 90,
    recommendedCp: 3450000,
    revealStage: 104,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Air',
    weaponStyle: 'bow',
    crestPrimary: '#0891B2',
    crestAccent: '#67E8F9',
    strengths: ['Tailwind Scatter', 'Piercing Altitude Shot'],
    weakness: 'Fast melee pressure interrupts her volley',
    clueHint: 'Watches the drifting brass rings from upper watch-spires.',
    lore: 'Master tracker who calculates wind-shear across three floating islands before releasing.',
    rewardGold: 66000,
    rewardShards: 490,
    rewardEssence: 400,
    rewardExp: 270000,
  },
  {
    id: 'merc_b2_tiberius',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'cavalry',
    troopTier: 3,
    name: 'Tiberius Galehelm',
    title: 'Sky-Drake Dragoon',
    sealId: 'bronze_2',
    rankOrder: 3,
    enemyLevel: 92,
    recommendedCp: 3750000,
    revealStage: 104,
    biome: 'shrine',
    patrolNodes: ['sky_gate'],
    element: 'Fire',
    weaponStyle: 'halberd',
    crestPrimary: '#EA580C',
    crestAccent: '#FDE047',
    strengths: ['Meteor Halberd Charge', 'Cinder Guard Stance'],
    weakness: 'Water bursts quench his charging momentum',
    clueHint: 'Rides armored patrols circling the ember-lit cliff bridges.',
    lore: 'Heavy dragoon who forged his war-halberd inside the upper kiln-belfries of Aetheris.',
    rewardGold: 71000,
    rewardShards: 515,
    rewardEssence: 425,
    rewardExp: 288000,
  },
  {
    id: 'merc_b2_nyxia',
    troopTypeId: 'merc_type_tempest_archon',
    troopClass: 'mage',
    troopTier: 3,
    name: 'Nyxia Astrolabe',
    title: 'Star-Ring Arcanist',
    sealId: 'bronze_2',
    rankOrder: 4,
    enemyLevel: 94,
    recommendedCp: 4050000,
    revealStage: 104,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Void',
    weaponStyle: 'staff',
    crestPrimary: '#6366F1',
    crestAccent: '#E879F9',
    strengths: ['Orbital Gravity Well', 'Astral Ward Shield'],
    weakness: 'Burst physical strikes pierce her ring barrier',
    clueHint: 'Aligns spinning brass rings above the quiet mist terraces.',
    lore: 'Stargazing mercenary mage who bends falling starlight into crushing kinetic halos.',
    rewardGold: 76000,
    rewardShards: 545,
    rewardEssence: 450,
    rewardExp: 308000,
  },
  {
    id: 'merc_b2_riven',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'assassin',
    troopTier: 3,
    name: 'Riven Squallstep',
    title: 'Slipstream Blade',
    sealId: 'bronze_2',
    rankOrder: 5,
    enemyLevel: 96,
    recommendedCp: 4350000,
    revealStage: 105,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Water',
    weaponStyle: 'dagger',
    crestPrimary: '#0284C7',
    crestAccent: '#A5F3FC',
    strengths: ['Mist-Step Flurry', 'Rending Tide-Cut'],
    weakness: 'Area control locks down his dashing feints',
    clueHint: 'Vanishes into passing rain-clouds along the upper piers.',
    lore: 'Cold-blooded duelist hired by the Solaris Talons to erase rival charter captains.',
    rewardGold: 81000,
    rewardShards: 575,
    rewardEssence: 475,
    rewardExp: 328000,
  },
  // ================= BRONZE SEAL III (Act III · Aetheris · Lv.98–105 · 5 Hunters) =================
  {
    id: 'merc_b3_aurelia',
    troopTypeId: 'merc_type_gale_windstrider',
    troopClass: 'ranger',
    troopTier: 3,
    name: 'Aurelia Prismbow',
    title: 'Zenith Hawk-Eye',
    sealId: 'bronze_3',
    rankOrder: 1,
    enemyLevel: 98,
    recommendedCp: 4700000,
    revealStage: 105,
    biome: 'shrine',
    patrolNodes: ['sky_gate'],
    element: 'Light',
    weaponStyle: 'bow',
    crestPrimary: '#EAB308',
    crestAccent: '#FFFFFF',
    strengths: ['Prism Lance-Arrow', 'Blinding Zenith Barrage'],
    weakness: 'Void shields dampen her radiant crit bursts',
    clueHint: 'Perches atop the gilded arches facing the upper stormfront.',
    lore: 'Champion archer of the Stormcrown Charter whose arrows split daylight into beams.',
    rewardGold: 86000,
    rewardShards: 605,
    rewardEssence: 500,
    rewardExp: 348000,
  },
  {
    id: 'merc_b3_malcor',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'cavalry',
    troopTier: 3,
    name: 'Malcor Thunderpike',
    title: 'Cyclone Vanguard',
    sealId: 'bronze_3',
    rankOrder: 2,
    enemyLevel: 100,
    recommendedCp: 5050000,
    revealStage: 105,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Air',
    weaponStyle: 'halberd',
    crestPrimary: '#4F46E5',
    crestAccent: '#67E8F9',
    strengths: ['Lightning Lance Sweep', 'Static Fortress Guard'],
    weakness: 'Earth shatter breaks his coiled armor charge',
    clueHint: 'Charges through thunderheads guarding the northern sky-bridge.',
    lore: 'Veteran mounted captain whose thunder-forged pike heralds every Stormcrown raid.',
    rewardGold: 91000,
    rewardShards: 635,
    rewardEssence: 525,
    rewardExp: 368000,
  },
  {
    id: 'merc_b3_isolde',
    troopTypeId: 'merc_type_tempest_archon',
    troopClass: 'mage',
    troopTier: 3,
    name: 'Isolde Riftchant',
    title: 'Eclipse Bond-Weaver',
    sealId: 'bronze_3',
    rankOrder: 3,
    enemyLevel: 102,
    recommendedCp: 5450000,
    revealStage: 105,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Void',
    weaponStyle: 'staff',
    crestPrimary: '#9333EA',
    crestAccent: '#F472B6',
    strengths: ['Storm-Sigil Cascade', 'Void Siphon Seal'],
    weakness: 'Sustained Light pressure unravels her eclipse chants',
    clueHint: 'Inscribes glowing runes around the fractured tempest pillars.',
    lore: 'High bond-mage entrusted with sealing forbidden storm-contracts beneath the crown.',
    rewardGold: 97000,
    rewardShards: 670,
    rewardEssence: 555,
    rewardExp: 392000,
  },
  {
    id: 'merc_b3_zephryn',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'assassin',
    troopTier: 3,
    name: 'Zephryn Nightwing',
    title: 'Phantom Gale-Reaper',
    sealId: 'bronze_3',
    rankOrder: 4,
    enemyLevel: 104,
    recommendedCp: 5800000,
    revealStage: 105,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Shadow',
    weaponStyle: 'dagger',
    crestPrimary: '#334155',
    crestAccent: '#F43F5E',
    strengths: ['Shadow-Gale Execution', 'Double Severance'],
    weakness: 'High HP mitigation survives his opening ambush',
    clueHint: 'Strikes silently between lightning flashes near the citadel ramparts.',
    lore: 'Feared executioner of the Stormcrown Charter who leaves only torn bronze ribbons.',
    rewardGold: 104000,
    rewardShards: 705,
    rewardEssence: 585,
    rewardExp: 416000,
  },
  {
    id: 'merc_s1_valerion',
    troopTypeId: 'merc_type_sky_corsair',
    troopClass: 'swordsman',
    troopTier: 3,
    name: 'Valerion Redcrest',
    title: 'Sovereign Hunt-Marshal',
    sealId: 'bronze_3',
    rankOrder: 5,
    enemyLevel: 105,
    recommendedCp: 6200000,
    revealStage: 105,
    biome: 'spire',
    patrolNodes: ['sky_gate'],
    element: 'Fire',
    weaponStyle: 'blade',
    crestPrimary: '#EF4444',
    crestAccent: '#FCA5A5',
    strengths: ['Crimson Gale Execution', 'Ancient Armor-Break'],
    weakness: 'Demands full Act III Aetheris synergy & endgame gear',
    clueHint: 'Challenges sworn champions beneath the Crown of Zephyria.',
    lore: 'Crimson-mantled marshal of the Stormcrown Charter bearing a legendary sky-forged greatsword.',
    rewardGold: 112000,
    rewardShards: 750,
    rewardEssence: 620,
    rewardExp: 450000,
  },
];

export const FUTURE_SEAL_PREVIEW: Array<{ label: string; regions: string; count: number }> = [];

export const MERC_TRUCE_DURATION_MS = 12 * 60 * 1000;

export function getMercTruceDurationMs(merc: MercenaryDef): number {
  if (merc.sealId.startsWith('bronze_')) return 6 * 60 * 1000; // Act III: 6m
  if (merc.sealId.startsWith('iron_')) return 9 * 60 * 1000;   // Act II: 9m
  return MERC_TRUCE_DURATION_MS;                               // Act I: 12m
}

export function getMercAmbushGraceMs(heroLevel = 1): number {
  if (heroLevel >= 76) return 120_000; // Act III: 2m grace
  if (heroLevel >= 31) return 180_000; // Act II: 3m grace
  return 240_000;                      // Act I: 4m grace
}

export function getMercenaryBribeCost(
  merc: MercenaryDef,
  bountyHeat = 1,
  _heroLevel = 1
): number {
  const safeHeat = Math.max(0, Math.min(5, Math.round(bountyHeat)));
  const heatMult = 1 + Math.max(0, safeHeat - 1) * 0.2;
  const sealMultMap: Record<string, number> = {
    copper_1: 1.2,
    copper_2: 1.65,
    copper_3: 2.2,
    iron_1: 4.0,
    iron_2: 5.2,
    iron_3: 6.5,
    bronze_1: 9.0,
    bronze_2: 11.5,
    bronze_3: 14.0,
  };
  const sealMult = sealMultMap[merc.sealId] ?? 1.5;
  return Math.max(150, Math.round(merc.rewardGold * sealMult * heatMult));
}

export function getBountyPayoffCost(heat: number, heroLevel = 1): number {
  const safeHeat = Math.max(0, Math.min(5, Math.round(heat)));
  if (safeHeat <= 0) return 0;
  const lv = Math.max(1, Math.floor(heroLevel));
  if (lv <= 30) {
    return safeHeat * Math.round(150 + lv * 18);
  }
  if (lv <= 75) {
    return safeHeat * Math.round(1200 + (lv - 30) * 190);
  }
  return safeHeat * Math.round(18000 + (lv - 75) * 4200);
}

export function getMercenaryScaledRewards(
  merc: MercenaryDef,
  bountyHeat: number,
  huntingCount: number
): {
  multiplier: number;
  gold: number;
  shards: number;
  essence: number;
  exp: number;
  seals: number;
  ore: number;
  refinedOre: number;
  astralOre: number;
  spiritDew: number;
  soulFruit: number;
  lockstones: number;
} {
  const safeHeat = Math.max(0, Math.min(5, Math.round(bountyHeat)));
  const safeHunting = Math.max(0, Math.round(huntingCount));
  const multiplier = Number(
    (1 + Math.max(0, safeHeat - 1) * 0.25 + Math.max(0, safeHunting - 1) * 0.18).toFixed(2)
  );
  const sealRank =
    merc.sealId === 'bronze_3'
      ? 9
      : merc.sealId === 'bronze_2'
      ? 8
      : merc.sealId === 'bronze_1'
      ? 7
      : merc.sealId === 'iron_3'
      ? 6
      : merc.sealId === 'iron_2'
      ? 5
      : merc.sealId === 'iron_1'
      ? 4
      : merc.sealId === 'copper_3'
      ? 3
      : merc.sealId === 'copper_2'
      ? 2
      : 1;
  const isBronze = sealRank >= 7;
  const isIron = sealRank >= 4 && sealRank < 7;
  return {
    multiplier,
    gold: Math.round(merc.rewardGold * (isBronze ? 4.2 : isIron ? 1.8 : 2.25) * multiplier),
    shards: Math.round(merc.rewardShards * (isBronze ? 1.4 : isIron ? 1.5 : 2.1) * multiplier),
    essence: Math.round(merc.rewardEssence * (isBronze ? 1.4 : isIron ? 1.5 : 2.1) * multiplier),
    exp: Math.round(merc.rewardExp * (isBronze ? 1.65 : isIron ? 1.75 : 2.0) * multiplier),
    seals: Math.max(2, Math.round(sealRank * (isBronze ? 1.2 : isIron ? 1.5 : 2) * multiplier)),
    ore: Math.max(6, Math.round((merc.rankOrder * 0.9 + sealRank * 2.5) * 2 * multiplier)),
    refinedOre: isBronze
      ? Math.max(12, Math.round((sealRank + 5) * multiplier))
      : merc.sealId === 'iron_3'
      ? Math.max(8, Math.round(11 * multiplier))
      : merc.sealId === 'iron_2'
      ? Math.max(6, Math.round(8 * multiplier))
      : merc.sealId === 'iron_1'
      ? Math.max(4, Math.round(6 * multiplier))
      : merc.sealId === 'copper_3'
      ? Math.max(3, Math.round(5 * multiplier))
      : merc.sealId === 'copper_2'
      ? Math.max(2, Math.round(3 * multiplier))
      : Math.max(1, Math.round(1 * multiplier)),
    astralOre: isBronze
      ? Math.max(4, Math.round((sealRank - 3) * multiplier))
      : isIron
      ? Math.max(1, Math.round((sealRank - 3) * multiplier))
      : 0,
    spiritDew:
      merc.revealStage >= 14
        ? Math.max(2, Math.round((sealRank >= 3 ? sealRank + 2 : sealRank + 1) * multiplier))
        : 0,
    soulFruit: isBronze
      ? Math.max(3, Math.round((sealRank - 3) * multiplier))
      : merc.sealId === 'iron_3'
      ? Math.max(3, Math.round(3 * multiplier))
      : merc.sealId === 'iron_2'
      ? Math.max(2, Math.round(2 * multiplier))
      : merc.sealId === 'iron_1'
      ? Math.max(1, Math.round(1.5 * multiplier))
      : merc.sealId === 'copper_3'
      ? Math.max(2, Math.round(1.5 * multiplier))
      : merc.sealId === 'copper_2' && merc.rankOrder >= 4
      ? 1
      : 0,
    lockstones: isBronze ? (merc.sealId === 'bronze_3' ? 4 : merc.sealId === 'bronze_2' ? 3 : 2) : merc.enemyLevel >= 52 ? (merc.enemyLevel >= 66 ? 2 : 1) : 0,
  };
}

export function getMercenaryById(id: string): MercenaryDef | undefined {
  return MERCENARIES.find((m) => m.id === id);
}

export function getMercenarySealPerks(defeatedIds: string[]) {
  const c1Done = MERCENARIES.filter((m) => m.sealId === 'copper_1' && defeatedIds.includes(m.id)).length;
  const c2Done = MERCENARIES.filter((m) => m.sealId === 'copper_2' && defeatedIds.includes(m.id)).length;
  const c3Done = MERCENARIES.filter((m) => m.sealId === 'copper_3' && defeatedIds.includes(m.id)).length;
  const i1Done = MERCENARIES.filter((m) => m.sealId === 'iron_1' && defeatedIds.includes(m.id)).length;
  const i2Done = MERCENARIES.filter((m) => m.sealId === 'iron_2' && defeatedIds.includes(m.id)).length;
  const i3Done = MERCENARIES.filter((m) => m.sealId === 'iron_3' && defeatedIds.includes(m.id)).length;
  const b1Done = MERCENARIES.filter((m) => m.sealId === 'bronze_1' && defeatedIds.includes(m.id)).length;
  const b2Done = MERCENARIES.filter((m) => m.sealId === 'bronze_2' && defeatedIds.includes(m.id)).length;
  const b3Done = MERCENARIES.filter((m) => m.sealId === 'bronze_3' && defeatedIds.includes(m.id)).length;
  return {
    c1Done,
    c2Done,
    c3Done,
    i1Done,
    i2Done,
    i3Done,
    b1Done,
    b2Done,
    b3Done,
    goldBonusPct:
      (c1Done >= 5 ? 10 : c1Done * 2) +
      (i1Done >= 5 ? 10 : i1Done * 2) +
      (b1Done >= 5 ? 12 : b1Done * 2),
    shardBonus: (c2Done >= 5 ? 2 : c2Done >= 2 ? 1 : 0) + (b2Done >= 5 ? 2 : b2Done >= 2 ? 1 : 0),
    astralOreBonus: i2Done >= 5 ? 2 : i2Done >= 2 ? 1 : 0,
    lootLuckPct:
      (c3Done >= 5 ? 10 : c3Done * 2) +
      (i3Done >= 5 ? 12 : i3Done * 2) +
      (b3Done >= 5 ? 15 : b3Done * 3),
  };
}

export function isSealUnlocked(sealId: ContractSealId, state: GameState): boolean {
  if (sealId === 'copper_1') return true;
  const defeated = state.defeatedMercenaries ?? [];
  const aetherisOpen =
    (state.reclaimedContinents ?? []).includes('earth') ||
    (state.reclaimedContinents ?? []).includes('air') ||
    state.currentContinentId === 'air';
  if (sealId === 'bronze_1') {
    return aetherisOpen;
  }
  if (sealId === 'bronze_2') {
    if (!aetherisOpen) return false;
    const b1Count = MERCENARIES.filter(
      (m) => m.sealId === 'bronze_1' && defeated.includes(m.id)
    ).length;
    return b1Count >= 2 || (state.highestStage ?? 1) >= 103;
  }
  if (sealId === 'bronze_3') {
    if (!aetherisOpen) return false;
    const b2Count = MERCENARIES.filter(
      (m) => m.sealId === 'bronze_2' && defeated.includes(m.id)
    ).length;
    return b2Count >= 2 || (state.highestStage ?? 1) >= 105;
  }
  if (sealId === 'copper_2') {
    const c1Count = MERCENARIES.filter(
      (m) => m.sealId === 'copper_1' && defeated.includes(m.id)
    ).length;
    return c1Count >= 2 || state.highestStage >= 24;
  }
  if (sealId === 'copper_3') {
    const c2Count = MERCENARIES.filter(
      (m) => m.sealId === 'copper_2' && defeated.includes(m.id)
    ).length;
    return c2Count >= 2 || state.highestStage >= 40;
  }
  const hasFinishedAct1 =
    Boolean(state.act1FinaleClaimed) ||
    (state.reclaimedContinents ?? []).includes('water') ||
    Boolean(state.terravoraUnlocked);
  const allCopperDone = MERCENARIES.filter((m) => m.sealId.startsWith('copper_')).every((m) =>
    defeated.includes(m.id)
  );
  const iron1Open = hasFinishedAct1 && allCopperDone;
  if (sealId === 'iron_1') {
    return iron1Open;
  }
  if (sealId === 'iron_2') {
    if (!iron1Open) return false;
    const i1Count = MERCENARIES.filter(
      (m) => m.sealId === 'iron_1' && defeated.includes(m.id)
    ).length;
    return i1Count >= 2 || (state.highestStage ?? 1) >= 74;
  }
  if (!iron1Open) return false;
  const i2Count = MERCENARIES.filter(
    (m) => m.sealId === 'iron_2' && defeated.includes(m.id)
  ).length;
  return i2Count >= 2 || (state.highestStage ?? 1) >= 88;
}

export function isMercenaryRevealed(merc: MercenaryDef, state: GameState): boolean {
  if (!isSealUnlocked(merc.sealId, state)) return false;
  if ((state.discoveredMercenaries ?? []).includes(merc.id)) return true;
  if ((state.defeatedMercenaries ?? []).includes(merc.id)) return true;
  if ((state.highestStage ?? 1) >= merc.revealStage) return true;
  if (merc.sealId === 'copper_1' && state.liberatedNodes.includes('valenport_prologue') && merc.rankOrder === 1) {
    return true;
  }
  if (
    merc.patrolNodes.some(
      (id) => state.liberatedNodes.includes(id) || state.clearedOutposts.includes(id)
    )
  ) {
    return true;
  }
  return false;
}

export function getSettlementCoords(nodeId: string, continentId = 'water'): [number, number] {
  const cont = CONTINENTS.find((c) => c.id === continentId) ?? CONTINENTS[0];
  const found = cont.settlements?.find((s) => s.id === nodeId);
  if (found) return [found.position[0], found.position[1]];
  return [cont.position[0], cont.position[1]];
}

export function getHeroMapTargetCoords(state: GameState): [number, number] {
  const cont = CONTINENTS.find((c) => c.id === state.currentContinentId) ?? CONTINENTS[0];
  if (cont.id === 'water' || cont.id === 'earth') {
    const liberated = state.liberatedNodes ?? [];
    const latestHub = [...(cont.settlements ?? [])]
      .reverse()
      .find((s) => (s.tier === 'settlement' || s.tier === 'city' ? liberated.includes(s.id) : false));
    if (latestHub) return [latestHub.position[0], latestHub.position[1]];
    return [cont.position[0], cont.position[1]];
  }
  return [cont.position[0], cont.position[1]];
}

export function isMercenaryBribed(mercId: string, state: GameState, now = Date.now()): boolean {
  const until = state.bribedMercenaries?.[mercId] ?? 0;
  return until > now;
}

/**
 * Ensures 0 to 5 mercenaries are active on the World Map at any time, matching bountyHeat (0..5).
 */
export function syncActiveMercenaries(state: GameState, now = Date.now()): ActiveMercenaryTracker[] {
  const targetCount = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
  if (targetCount === 0) return [];

  const defeated = state.defeatedMercenaries ?? [];
  const bribed = state.bribedMercenaries ?? {};
  const existing = (state.activeMercenaries ?? [])
    .filter((t) => {
      const m = getMercenaryById(t.id);
      return Boolean(m) && !defeated.includes(t.id) && isSealUnlocked(m!.sealId, state);
    })
    .map((t) => {
      const m = getMercenaryById(t.id);
      const contId = m ? getMercenaryContinentId(m.sealId) : t.continentId;
      const hasTruce = (bribed[t.id] ?? 0) > now;
      if (hasTruce) {
        return { ...t, continentId: contId, mode: 'truce' as const, alertLevel: 0 as const };
      }
      if (t.mode === 'truce') {
        return { ...t, continentId: contId, mode: 'patrolling' as const, alertLevel: 0 as const };
      }
      return { ...t, continentId: contId };
    });

  // Pick undefeated, non-bribed mercenaries ordered near the player's current highest unlocked seal
  const availablePool = MERCENARIES.filter((m) => {
    if (defeated.includes(m.id)) return false;
    if ((bribed[m.id] ?? 0) > now) return false;
    if (existing.some((e) => e.id === m.id)) return false;
    return isSealUnlocked(m.sealId, state);
  });

  const [heroX, heroZ] = getHeroMapTargetCoords(state);
  const next = existing.slice(0, targetCount);
  while (next.length < targetCount && availablePool.length > 0) {
    const idx = Math.floor(Math.random() * Math.min(availablePool.length, 6));
    const chosen = availablePool.splice(idx, 1)[0];
    const mercCont = getMercenaryContinentId(chosen.sealId);
    // Prefer a patrol node farthest from the hero's current hub so hunters don't spawn right on top of you
    const sortedNodes = [...chosen.patrolNodes].sort((a, b) => {
      const [ax, az] = getSettlementCoords(a, mercCont);
      const [bx, bz] = getSettlementCoords(b, mercCont);
      return Math.hypot(bx - heroX, bz - heroZ) - Math.hypot(ax - heroX, az - heroZ);
    });
    const startNode = sortedNodes[0] ?? (mercCont === 'earth' ? 'sandstone_crossing' : 'valenport');
    const [sx, sz] = getSettlementCoords(startNode, mercCont);
    const outAngle = Math.atan2(sz - heroZ, sx - heroX) + (next.length - 1) * 0.45;
    next.push({
      id: chosen.id,
      continentId: mercCont,
      x: Number((sx + Math.cos(outAngle) * 18).toFixed(2)),
      z: Number((sz + Math.sin(outAngle) * 18).toFixed(2)),
      targetNodeId: chosen.patrolNodes[0] ?? startNode,
      mode: next.length === 0 && mercCont === state.currentContinentId ? 'hunting' : 'patrolling',
      lastMovedAt: now,
      alertLevel: 0,
      lastAlertAt: 0,
    });
  }

  return next;
}

export interface MercenaryProximityAlert {
  level: 1 | 2;
  mercId: string;
  mercName: string;
  dist: number;
}

/**
 * Advances roaming mercenaries across Pelagos / Terravora toward either the player's hub (hunting)
 * or patrol settlements (patrolling / truce), emitting multi-stage proximity alerts before forcing an ambush.
 */
export function stepActiveMercenaries(
  state: GameState,
  now = Date.now(),
  allowAmbush = true
): {
  trackers: ActiveMercenaryTracker[];
  huntingWarningName: string | null;
  alertEvent: MercenaryProximityAlert | null;
  ambushMercId: string | null;
} {
  const synced = syncActiveMercenaries(state, now);
  if (synced.length === 0) {
    return { trackers: [], huntingWarningName: null, alertEvent: null, ambushMercId: null };
  }

  const [heroX, heroZ] = getHeroMapTargetCoords(state);
  const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
  const bribed = state.bribedMercenaries ?? {};
  const inGrace = now < (state.mercAmbushGraceUntil ?? 0);
  const patrolSoldiers = Object.values(state.mapPatrols ?? {}).reduce(
    (s, p) =>
      s +
      Object.values(p.units ?? {}).reduce((us, c) => us + Math.max(0, Number(c) || 0), 0),
    0
  );
  const patrolSlowMult = Math.max(0.35, 1 - Math.min(0.65, patrolSoldiers * 0.035));

  let huntingWarningName: string | null = null;
  let alertEvent: MercenaryProximityAlert | null = null;
  let ambushMercId: string | null = null;

  const maxActiveHunters = heat <= 2 ? 1 : heat <= 4 ? 2 : 3;

  const stepped = synced.map((tracker, idx) => {
    const def = getMercenaryById(tracker.id);
    if (!def) return tracker;

    const hasTruce = (bribed[tracker.id] ?? 0) > now;
    const sameContinent = tracker.continentId === state.currentContinentId;
    const isHunting = !hasTruce && sameContinent && idx < maxActiveHunters;
    const mode: 'hunting' | 'patrolling' | 'truce' = hasTruce
      ? 'truce'
      : isHunting
      ? 'hunting'
      : 'patrolling';

    const [destX, destZ] = isHunting
      ? [heroX, heroZ]
      : getSettlementCoords(tracker.targetNodeId, tracker.continentId);

    const dx = destX - tracker.x;
    const dz = destZ - tracker.z;
    const dist = Math.hypot(dx, dz);

    let nextX = tracker.x;
    let nextZ = tracker.z;
    let nextTarget = tracker.targetNodeId;
    let nextAlertLevel: 0 | 1 | 2 = hasTruce || inGrace ? 0 : tracker.alertLevel ?? 0;
    let nextAlertAt = tracker.lastAlertAt ?? 0;

    if (mode === 'hunting') {
      const heroDist = Math.hypot(heroX - tracker.x, heroZ - tracker.z);

      if (inGrace) {
        // Keep a wide buffer during grace cooldown and back away if too close
        if (heroDist < 20) {
          const angle = heroDist > 0.1 ? Math.atan2(tracker.z - heroZ, tracker.x - heroX) : idx * 1.3;
          const stepOut = Math.min(2.4, 21 - heroDist);
          nextX = Number((tracker.x + Math.cos(angle) * stepOut).toFixed(2));
          nextZ = Number((tracker.z + Math.sin(angle) * stepOut).toFixed(2));
        }
        nextAlertLevel = 0;
      } else {
        const minStopDist = 2.2;
        if (heroDist > minStopDist) {
          const actSpeedBonus =
            state.level >= 76 ? 0.35 : state.level >= 31 ? 0.18 : 0;
          const speed = ((heat >= 4 ? 1.15 : 0.85) + actSpeedBonus) * patrolSlowMult;
          const step = Math.min(heroDist - minStopDist, speed);
          nextX = Number((tracker.x + ((heroX - tracker.x) / heroDist) * step).toFixed(2));
          nextZ = Number((tracker.z + ((heroZ - tracker.z) / heroDist) * step).toFixed(2));
        }

        const postDist = Math.hypot(heroX - nextX, heroZ - nextZ);

        // Escalating multi-warning system with wider spacing and slower cadence before forced battle
        if (postDist >= 14) {
          nextAlertLevel = 0;
        } else if (postDist < 11.5 && nextAlertLevel < 1) {
          nextAlertLevel = 1;
          nextAlertAt = now;
          if (!alertEvent) {
            alertEvent = { level: 1, mercId: def.id, mercName: def.name, dist: postDist };
          }
          huntingWarningName = def.name;
        } else if (postDist < 7.0 && nextAlertLevel === 1 && now - nextAlertAt >= 15000) {
          nextAlertLevel = 2;
          nextAlertAt = now;
          if (!alertEvent) {
            alertEvent = { level: 2, mercId: def.id, mercName: def.name, dist: postDist };
          }
          huntingWarningName = def.name;
        } else if (
          allowAmbush &&
          !ambushMercId &&
          postDist < 3.4 &&
          nextAlertLevel >= 2 &&
          now - nextAlertAt >= 15000
        ) {
          ambushMercId = def.id;
          // Push hunter far back after ambush trigger so they cannot crowd the player again soon
          const pushAngle =
            postDist > 0.1 ? Math.atan2(nextZ - heroZ, nextX - heroX) : idx * 1.4 + 0.5;
          nextX = Number((heroX + Math.cos(pushAngle) * 24).toFixed(2));
          nextZ = Number((heroZ + Math.sin(pushAngle) * 24).toFixed(2));
          nextAlertLevel = 0;
          nextAlertAt = now;
        }
      }
    } else {
      if (dist < 2.4) {
        const nodes = def.patrolNodes;
        const curIdx = nodes.indexOf(tracker.targetNodeId);
        nextTarget = nodes[(curIdx + 1) % nodes.length] ?? nodes[0];
      } else {
        const speed = 1.0;
        const step = Math.min(dist, speed);
        nextX = Number((tracker.x + (dx / dist) * step).toFixed(2));
        nextZ = Number((tracker.z + (dz / dist) * step).toFixed(2));
      }
    }

    return {
      ...tracker,
      x: nextX,
      z: nextZ,
      targetNodeId: nextTarget,
      mode,
      lastMovedAt: now,
      alertLevel: nextAlertLevel,
      lastAlertAt: nextAlertAt,
    };
  });

  return { trackers: stepped, huntingWarningName, alertEvent, ambushMercId };
}
