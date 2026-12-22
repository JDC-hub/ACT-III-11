import { ContinentDef } from '../types/game';

export const WORLD_NAME = 'Astralis';
export const WORLD_CONTINENT_COUNT = 7;

/**
 * Central Ocean Breach Portal in the middle ocean between the Light Continents,
 * directly piercing through to the Upside-Down Darkness realm below.
 * Must always remain visible through world shrouds on both the 3D Map and Mini-Map.
 */
export const OCEAN_PORTAL_POS: [number, number] = [132, -74];

export const OCEAN_PORTAL_INFO = {
  id: 'central_ocean_portal',
  name: 'The Umbral Maelstrom',
  subtitle: 'Central Ocean Portal · Upside-Down Breach',
  description:
    'A colossal sea-rift yawning open in the middle ocean between Pelagos, Terravora, and Aetheris. Through its churning obsidian throat, Darkness forces pour upward from the Upside-Down underside of Astralis.',
  position: OCEAN_PORTAL_POS,
};

/**
 * Canon Story Roadmap & World Design Blueprint (Acts I-VI + Two-Sided Darkness):
 * Stored directly in code as the authoritative narrative & progression plan.
 */
export interface ActDirectoryMeta {
  act: 1 | 2 | 3 | 4 | 5 | 6;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';
  continentId: string;
  continentName: string;
  actTitle: string;
}

export const ACT_DIRECTORY_INFO: Record<1 | 2 | 3 | 4 | 5 | 6, ActDirectoryMeta> = {
  1: {
    act: 1,
    roman: 'I',
    continentId: 'water',
    continentName: 'Pelagos',
    actTitle: 'Enemy At The Gates',
  },
  2: {
    act: 2,
    roman: 'II',
    continentId: 'earth',
    continentName: 'Terravora',
    actTitle: 'Shattered Sunforge',
  },
  3: {
    act: 3,
    roman: 'III',
    continentId: 'air',
    continentName: 'Aetheris',
    actTitle: 'Crown of the Tempest',
  },
  4: {
    act: 4,
    roman: 'IV',
    continentId: 'free_city',
    continentName: 'Vaelor',
    actTitle: 'Bastion of the Free',
  },
  5: {
    act: 5,
    roman: 'V',
    continentId: 'fire',
    continentName: 'Pyrothar',
    actTitle: 'Crucible of Embers',
  },
  6: {
    act: 6,
    roman: 'VI',
    continentId: 'light_center',
    continentName: 'Solis-Aurelia',
    actTitle: 'Dawn of the Light',
  },
};

export const WORLD_STORY_CANON = {
  worldStructure:
    'Astralis is a two-sided world: the topside holds the Light Continents (Water, Earth, Air, Fire, plus sovereign Vaelor and Solis-Aurelia), while the mirrored Upside-Down beneath the world plane is Darkness (Blight, Decay, Void, Ash). The Umbral Maelstrom pierces both sides, and three hidden Chaos Gods with twelve Harbingers secretly manipulated the Demon King into breaking the barrier to drain the ancient magic of both realms.',
  lightDarkSplit:
    'Acts I to VI complete Part 1 across the Light World. Act VII begins Part 2 by descending through the Umbral Maelstrom into the inverted Dark World to confront the Demon King and the hidden Chaos hierarchy.',
  acts: [
    {
      act: 1,
      continentId: 'water',
      name: 'Pelagos',
      actTitle: 'Enemy At The Gates',
      summary:
        'Hold Valenport against The Siegebreaker, liberate Pelagos from two Demon Generals (Valkor and Pyra), overcome the awakened tide-harbinger Thalassa, and uncover an unnamed third faction as Malakor opens a shimmering rift east toward Terravora.',
    },
    {
      act: 2,
      continentId: 'earth',
      name: 'Terravora',
      actTitle: 'Shattered Sunforge',
      summary:
        'Cross the Amberfin Strait to hunt Malakor through Terravora’s canyons, triple-walled Iron Bastion, and Deep Mines, uncovering an organized network of masked Harbingers beneath the Earth Generals.',
    },
    {
      act: 3,
      continentId: 'air',
      name: 'Aetheris',
      actTitle: 'Crown of the Tempest',
      summary:
        'Ascend the shattered sky-archipelago above the Fallen Crown to confront Zephyria and witness Nyxor, first of the three Chaos Gods, tearing open the myth.',
    },
    {
      act: 4,
      continentId: 'free_city',
      name: 'Vaelor · Land of the Free',
      actTitle: 'Bastion of the Free',
      summary:
        'A non-elemental sovereign free continent neither elemental nor ruled by the Light. After the upheaval of Act III, the surging Fire Continent grows overwhelmingly powerful and invades Vaelor, forcing the hero to rally and save the free cities.',
    },
    {
      act: 5,
      continentId: 'fire',
      name: 'Pyrothar · The Fire Continent',
      actTitle: 'Crucible of Embers',
      summary:
        'A massive C-shaped volcanic crescent 2.5x the size of Pelagos wrapping Pelagos’s entire western horizon. After saving Vaelor in Act IV, the player launches an assault across the western sea onto Pyrothar to expose Aetherion’s hand.',
    },
    {
      act: 6,
      continentId: 'light_center',
      name: 'Solis-Aurelia · Center of the Light',
      actTitle: 'Dawn of the Light',
      summary:
        'The radiant eastern island sanctum housing the Center of the Light. Securing Solis-Aurelia concludes Part 1 of the Light and Dark Saga, revealing that the Umbral Maelstrom can only be closed from below.',
    },
  ],
  part2DarkWorld: {
    act: 7,
    title: 'Descent to the Upside-Down (Part 2 Begins)',
    summary:
      'Crossing through the Umbral Maelstrom into the inverted Dark World beneath Astralis, exploring Blight, Decay, Void, and Ash realms, confronting the Demon King, and taking the final war to Nyxor, Aetherion, and Khaos-Vorn inside the Abyssal Chaos Spire.',
  },
} as const;

export interface PelagosContractDef {
  id: string;
  title: string;
  hubName: string;
  description: string;
  kind: 'battle' | 'supply' | 'dungeon';
  enemyLevel: number;
  recommendedCp: number;
  enemyName?: string;
  bossName?: string;
  goldCost?: number;
  rewardGold: number;
  rewardShards: number;
  rewardExp: number;
}

export const PELAGOS_CONTRACTS: PelagosContractDef[] = [
  {
    id: 'contract_seadrakes',
    title: 'Clear Sea-Drakes near Shellcove',
    hubName: 'Shellcove',
    description: 'Drive off coastal drakes raiding the southern pearl skiffs.',
    kind: 'battle',
    enemyLevel: 15,
    recommendedCp: 5900,
    enemyName: 'Reef Sea-Drake',
    bossName: 'Razorfin Matriarch',
    rewardGold: 340,
    rewardShards: 12,
    rewardExp: 760,
  },
  {
    id: 'contract_timber',
    title: 'Escort Timber to Saltwind Reach',
    hubName: 'Saltwind Reach',
    description: 'Fund & guard a lantern-timber convoy across Lumenbrook to the eastern cliff shipyards.',
    kind: 'supply',
    enemyLevel: 13,
    recommendedCp: 4500,
    goldCost: 140,
    rewardGold: 520,
    rewardShards: 12,
    rewardExp: 680,
  },
  {
    id: 'contract_quarry_raiders',
    title: 'Clear Quarry Corsair Raiders',
    hubName: 'Reedford',
    description: 'Rout corsair scavengers hijacking masonry stone barges along the central ford.',
    kind: 'battle',
    enemyLevel: 19,
    recommendedCp: 11000,
    enemyName: 'Black-Sail Deckhand',
    bossName: 'Corsair Quartermaster',
    rewardGold: 580,
    rewardShards: 16,
    rewardExp: 1450,
  },
  {
    id: 'contract_cathedral_vigil',
    title: 'Purge Cathedral Choir Sanctum',
    hubName: 'Glass-Tide Cathedral',
    description: 'Cleanse corrupted cantors gathering in the sunken marble vaults.',
    kind: 'battle',
    enemyLevel: 22,
    recommendedCp: 16500,
    enemyName: 'Cinder-Hymn Cantor',
    bossName: 'Choir Master',
    rewardGold: 780,
    rewardShards: 20,
    rewardExp: 2250,
  },
  {
    id: 'contract_ashenfang',
    title: 'Purge Ashen Fang Camp',
    hubName: 'Ashen Fang Camp',
    description: 'Assault the fortified Darkness raid bastion west of the Pelagos river.',
    kind: 'battle',
    enemyLevel: 26,
    recommendedCp: 24000,
    enemyName: 'Eclipse Marauder',
    bossName: 'Ashen Fang Raider',
    rewardGold: 980,
    rewardShards: 26,
    rewardExp: 3200,
  },
  {
    id: 'contract_frostcrown',
    title: 'Conquer Frostcrown Spire',
    hubName: 'Frostcrown Spire',
    description: 'Ascend the frozen northern mountain and shatter the Frostcrown Warden.',
    kind: 'dungeon',
    enemyLevel: 28,
    recommendedCp: 35000,
    enemyName: 'Rime-Bound Sentinel',
    bossName: 'Valkor, Void-Warden',
    rewardGold: 1320,
    rewardShards: 32,
    rewardExp: 4600,
  },
  {
    id: 'contract_redhand_hq',
    title: 'Storm Redhand Fortress (Bandit HQ)',
    hubName: 'Redhand Fortress',
    description: 'Breach the rugged southern cliffside stronghold and topple the Redhand Warchief.',
    kind: 'battle',
    enemyLevel: 29,
    recommendedCp: 37500,
    enemyName: 'Iron-Cutthroat Raider',
    bossName: 'Redhand Warchief',
    rewardGold: 1580,
    rewardShards: 38,
    rewardExp: 5400,
  },
  {
    id: 'contract_eclipse_hq',
    title: 'Siege Obsidian Eclipse Citadel (Darkness HQ)',
    hubName: 'Obsidian Eclipse Citadel',
    description: 'Smash the northern Darkness headquarters and break the Dread Marshal.',
    kind: 'battle',
    enemyLevel: 30,
    recommendedCp: 40000,
    enemyName: 'Abyssal Vanguard',
    bossName: 'Dread Marshal',
    rewardGold: 1850,
    rewardShards: 44,
    rewardExp: 6500,
  },
];

export const TERRAVO_CONTRACTS: PelagosContractDef[] = [
  {
    id: 'contract_terra_strait',
    title: 'Secure Sandstone Strait Crossing',
    hubName: 'Sandstone Crossing',
    description: 'Clear canyon marauders ambushing Amberfin Strait supply ferries.',
    kind: 'battle',
    enemyLevel: 31,
    recommendedCp: 42000,
    enemyName: 'Canyon Stalker',
    bossName: 'Dune-Reaver',
    rewardGold: 2200,
    rewardShards: 42,
    rewardExp: 5400,
  },
  {
    id: 'contract_terra_stone_wagon',
    title: 'Reinforce Iron Bastion Timber & Stone Convoy',
    hubName: 'Iron Bastion',
    description: 'Sponsor heavy quarry wagons hauling granite slabs to Iron Bastion.',
    kind: 'supply',
    enemyLevel: 36,
    recommendedCp: 62000,
    goldCost: 1800,
    rewardGold: 5600,
    rewardShards: 48,
    rewardExp: 7600,
  },
  {
    id: 'contract_terra_pyramid',
    title: 'Raid Great Sun-Stone Pyramid (Dungeon 1)',
    hubName: 'Great Sun-Stone Pyramid',
    description: 'Breach Terravora Dungeon 1 and shatter Pharaoh-Golem Khepri.',
    kind: 'dungeon',
    enemyLevel: 38,
    recommendedCp: 80000,
    enemyName: 'Amber Tomb Sentinel',
    bossName: 'Pharaoh-Golem Khepri',
    rewardGold: 4800,
    rewardShards: 54,
    rewardExp: 10500,
  },
  {
    id: 'contract_terra_slaghammer',
    title: 'Storm Slaghammer Watch',
    hubName: 'Slaghammer Watch',
    description: 'Crush the Smelter Commander’s northern gorge garrison.',
    kind: 'battle',
    enemyLevel: 54,
    recommendedCp: 165000,
    enemyName: 'Slaghammer Bruiser',
    bossName: 'Smelter Commander',
    rewardGold: 7800,
    rewardShards: 72,
    rewardExp: 15400,
  },
  {
    id: 'contract_terra_cragspire',
    title: 'Liberate Cragspire Foundry District',
    hubName: 'Cragspire City',
    description: 'Reclaim the eastern terraced foundry and drive out the Ironvein Warden.',
    kind: 'battle',
    enemyLevel: 66,
    recommendedCp: 265000,
    enemyName: 'Foundry Ironclad',
    bossName: 'Ironvein Warden',
    rewardGold: 11800,
    rewardShards: 90,
    rewardExp: 21800,
  },
  {
    id: 'contract_terra_sunforge',
    title: 'Breach Sunforge Citadel Gates',
    hubName: 'Sunforge Citadel',
    description: 'Break the outer basalt defenses before Harbinger Bramok’s throne.',
    kind: 'battle',
    enemyLevel: 72,
    recommendedCp: 320000,
    enemyName: 'Sunforge Archon Guard',
    bossName: 'Sunforge Archon',
    rewardGold: 15200,
    rewardShards: 110,
    rewardExp: 26500,
  },
];

export const CONTRACT_ACT_CAPS: Record<string, number> = {
  water: 30,
  earth: 75,
  air: 105,
  chaos: 120,
};

export interface RotatingDailyContractDef extends PelagosContractDef {
  isDaily: true;
  modifierLabel: string;
  modifierColor: string;
  rewardOre?: number;
  rewardEssence?: number;
  rewardRerollTokens?: number;
}

const DAILY_CONTRACT_MODIFIERS = [
  { id: 'armored', label: 'Armored', color: '#94A3B8', goldMult: 1.15, shardMult: 1.0, oreBonus: 6 },
  { id: 'swift', label: 'Swift', color: '#38BDF8', goldMult: 1.0, shardMult: 1.25, oreBonus: 3 },
  { id: 'bountiful', label: 'Rich Loot', color: '#FBBF24', goldMult: 1.35, shardMult: 1.2, oreBonus: 8 },
  { id: 'volatile', label: 'Double Shards', color: '#E879F9', goldMult: 1.05, shardMult: 2.0, oreBonus: 4 },
  { id: 'supply_surge', label: 'Bonus Ore', color: '#F97316', goldMult: 1.1, shardMult: 1.0, oreBonus: 14 },
] as const;

const PELAGOS_DAILY_CONTRACT_POOL: Array<{
  slug: string;
  title: string;
  hubName: string;
  description: string;
  kind: 'battle' | 'supply' | 'dungeon';
  enemyName?: string;
  bossName?: string;
  baseLv: number;
  baseCp: number;
  baseGold: number;
  baseShards: number;
  baseExp: number;
  goldCost?: number;
}> = [
  { slug: 'reef_skirmish', title: 'Clear Reef Raider Skiffs', hubName: 'Reef Trade City', description: 'Intercept fast corsair skiffs harassing merchant lanes.', kind: 'battle', enemyName: 'Reef Raider', bossName: 'Skiff Captain', baseLv: 16, baseCp: 6200, baseGold: 420, baseShards: 12, baseExp: 920 },
  { slug: 'mist_patrol', title: 'Mistwatch Fog Ambush', hubName: 'Mistwatch', description: 'Flush out shadow scouts stalking the harbor cliffs.', kind: 'battle', enemyName: 'Fog Stalker', bossName: 'Mist Lieutenant', baseLv: 18, baseCp: 8500, baseGold: 520, baseShards: 14, baseExp: 1180 },
  { slug: 'lumen_convoy', title: 'Fund Lumenbrook Grain Barge', hubName: 'Lumenbrook', description: 'Deliver emergency rations to reinforce the northern sea-wall.', kind: 'supply', baseLv: 17, baseCp: 5000, goldCost: 180, baseGold: 620, baseShards: 14, baseExp: 950 },
  { slug: 'amberfin_drakes', title: 'Cull Amberfin Sea-Drakes', hubName: 'Amberfin Pier', description: 'Drive off nesting drakes threatening coastal ferries.', kind: 'battle', enemyName: 'Coastal Drake', bossName: 'Tide Matriarch', baseLv: 21, baseCp: 13500, baseGold: 740, baseShards: 18, baseExp: 1650 },
  { slug: 'solstice_vigil', title: 'Defend Solstice Lanterns', hubName: 'Solstice Harbor', description: 'Repel night raiders targeting the lighthouse beacons.', kind: 'battle', enemyName: 'Night Corsair', bossName: 'Lantern Reaver', baseLv: 24, baseCp: 18500, baseGold: 920, baseShards: 22, baseExp: 2100 },
  { slug: 'cathedral_sweep', title: 'Sweep Choir Vaults', hubName: 'Glass-Tide Cathedral', description: 'Clear lingering echoes inside the sunken nave.', kind: 'dungeon', enemyName: 'Choir Shade', bossName: 'Bell-Warden', baseLv: 25, baseCp: 22000, baseGold: 1120, baseShards: 26, baseExp: 2650 },
  { slug: 'saltwind_timber', title: 'Sponsor Saltwind Timber Run', hubName: 'Saltwind Reach', description: 'Ship oak spars to rebuild storm-damaged piers.', kind: 'supply', baseLv: 20, baseCp: 8000, goldCost: 260, baseGold: 860, baseShards: 20, baseExp: 1480 },
  { slug: 'frost_raiders', title: 'Break Frostveil Warparty', hubName: 'Frostveil Outpost', description: 'Disrupt rime-bound scavengers sweeping the ice pass.', kind: 'battle', enemyName: 'Rime Raider', bossName: 'Glacier Brute', baseLv: 27, baseCp: 28000, baseGold: 1260, baseShards: 28, baseExp: 3100 },
];

const TERRAVO_DAILY_CONTRACT_POOL: Array<{
  slug: string;
  title: string;
  hubName: string;
  description: string;
  kind: 'battle' | 'supply' | 'dungeon';
  enemyName?: string;
  bossName?: string;
  baseLv: number;
  baseCp: number;
  baseGold: number;
  baseShards: number;
  baseExp: number;
  goldCost?: number;
}> = [
  { slug: 'sand_ambush', title: 'Secure Canyon Toll-Road', hubName: 'Sandstone Crossing', description: 'Clear ambushers taxing incoming Terravora caravans.', kind: 'battle', enemyName: 'Dune Cutthroat', bossName: 'Toll-Captain', baseLv: 34, baseCp: 48000, baseGold: 2400, baseShards: 38, baseExp: 5200 },
  { slug: 'ochre_supplies', title: 'Fund Ochre Masonry Wagon', hubName: 'Ochre Terrace', description: 'Deliver kiln brick and mortar to terraced fortifications.', kind: 'supply', baseLv: 38, baseCp: 60000, goldCost: 1400, baseGold: 4200, baseShards: 44, baseExp: 6800 },
  { slug: 'ironroot_breach', title: 'Clear Ironroot Ravine', hubName: 'Ironroot Bastion', description: 'Rout slag-hounds probing the outer mine shafts.', kind: 'battle', enemyName: 'Slag Hound', bossName: 'Ravine Alpha', baseLv: 44, baseCp: 92000, baseGold: 3600, baseShards: 52, baseExp: 8400 },
  { slug: 'pyramid_echoes', title: 'Clear Pyramid Outer Chamber', hubName: 'Great Sun-Stone Pyramid', description: 'Purge awakened tomb constructs for relic dust.', kind: 'dungeon', enemyName: 'Sun-Stone Sentinel', bossName: 'Tomb Overseer', baseLv: 48, baseCp: 120000, baseGold: 4800, baseShards: 60, baseExp: 10800 },
  { slug: 'coppervein_push', title: 'Escort Coppervein Ore Carts', hubName: 'Coppervein Hold', description: 'Secure heavy smelted ingots en route to the foundry.', kind: 'supply', baseLv: 52, baseCp: 140000, goldCost: 2200, baseGold: 6400, baseShards: 62, baseExp: 11200 },
  { slug: 'cragspire_raid', title: 'Purge Cragspire Saboteurs', hubName: 'Cragspire City', description: 'Eliminate infiltrators disabling the foundry bellows.', kind: 'battle', enemyName: 'Foundry Saboteur', bossName: 'Ash-Blade Chief', baseLv: 58, baseCp: 190000, baseGold: 6800, baseShards: 72, baseExp: 14200 },
  { slug: 'basalt_hunt', title: 'Sweep Basalt Reach Outriders', hubName: 'Basalt Reach', description: 'Hunt armored warbands stalking the obsidian ridge.', kind: 'battle', enemyName: 'Basalt Outrider', bossName: 'Ridge Warlord', baseLv: 64, baseCp: 245000, baseGold: 8900, baseShards: 82, baseExp: 18400 },
  { slug: 'sunforge_vanguard', title: 'Probe Sunforge Outer Gate', hubName: 'Sunforge Citadel', description: 'Strike the outer vanguard to seize forge crystals.', kind: 'dungeon', enemyName: 'Sunforge Guard', bossName: 'Gatebreaker', baseLv: 70, baseCp: 300000, baseGold: 11500, baseShards: 96, baseExp: 22600 },
];

function hashContractSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const AETHERIS_CONTRACTS: PelagosContractDef[] = [
  {
    id: 'contract_air_quay',
    title: 'Clear Azure Quay Updraft Pirates',
    hubName: 'Azure Quay',
    description: 'Drive sky-corsairs off the southern updraft docks linking Pelagos to Aetheris.',
    kind: 'battle',
    enemyLevel: 78,
    recommendedCp: 2200000,
    enemyName: 'Sky-Dock Corsair',
    bossName: 'Tide-Harbor Captain',
    rewardGold: 22000,
    rewardShards: 120,
    rewardExp: 44000,
  },
  {
    id: 'contract_air_supply',
    title: 'Escort Brass Lock Parts to Zephyr Haven',
    hubName: 'Zephyr Haven',
    description: 'Fund sky-skiff repairs hauling brass astrolabe rings across the western channel.',
    kind: 'supply',
    enemyLevel: 82,
    recommendedCp: 1900000,
    goldCost: 12000,
    rewardGold: 36000,
    rewardShards: 140,
    rewardExp: 52000,
  },
  {
    id: 'contract_air_cloudspire',
    title: 'Raid Cloudspire Astrolabe (Dungeon 1)',
    hubName: 'Cloudspire Citadel',
    description: 'Breach Aetheris Dungeon 1 and topple the Celestial Astrolabe Sovereign.',
    kind: 'dungeon',
    enemyLevel: 86,
    recommendedCp: 2400000,
    enemyName: 'Astrolabe Guard',
    bossName: 'Celestial Astrolabe Sovereign',
    rewardGold: 48000,
    rewardShards: 165,
    rewardExp: 68000,
  },
  {
    id: 'contract_air_cerulean',
    title: 'Secure Cerulean Atoll Sea-Lanes',
    hubName: 'Cerulean Atoll',
    description: 'Break the naval blockade encircling the ringed azure domes north of Terravora.',
    kind: 'battle',
    enemyLevel: 90,
    recommendedCp: 3100000,
    enemyName: 'Atoll Privateer',
    bossName: 'Atoll Commodore',
    rewardGold: 56000,
    rewardShards: 185,
    rewardExp: 84000,
  },
  {
    id: 'contract_air_solaris',
    title: 'Liberate Solaris Sky-Citadel Approaches',
    hubName: 'Solaris Sky-Citadel',
    description: 'Clear sunflare outriders guarding the eastern domed floating metropolis.',
    kind: 'battle',
    enemyLevel: 96,
    recommendedCp: 6100000,
    enemyName: 'Sunflare Valkyrie',
    bossName: 'Solaris Praetor',
    rewardGold: 78000,
    rewardShards: 220,
    rewardExp: 118000,
  },
  {
    id: 'contract_air_tempest',
    title: 'Assault Tempest Eyrie Storm-Ring',
    hubName: 'Tempest Eyrie',
    description: 'Disrupt lightning-core pylons before confronting Zephyria above the Fallen Crown.',
    kind: 'dungeon',
    enemyLevel: 102,
    recommendedCp: 7200000,
    enemyName: 'Storm-Seraph Guard',
    bossName: 'Storm-Seraph',
    rewardGold: 98000,
    rewardShards: 260,
    rewardExp: 148000,
  },
];

const AETHERIS_DAILY_CONTRACT_POOL: Array<{
  slug: string;
  title: string;
  hubName: string;
  description: string;
  kind: 'battle' | 'supply' | 'dungeon';
  enemyName?: string;
  bossName?: string;
  baseLv: number;
  baseCp: number;
  baseGold: number;
  baseShards: number;
  baseExp: number;
  goldCost?: number;
}> = [
  { slug: 'quay_patrol', title: 'Clear Azure Quay Raiders', hubName: 'Azure Quay', description: 'Sweep corsair skiffs harassing the southern updraft lifts.', kind: 'battle', enemyName: 'Skiff Raider', bossName: 'Harbor Mate', baseLv: 78, baseCp: 2100000, baseGold: 18500, baseShards: 82, baseExp: 36000 },
  { slug: 'zephyr_brass', title: 'Fund Zephyr Haven Ballast Run', hubName: 'Zephyr Haven', description: 'Supply refined wind-core brass to the western sky-docks.', kind: 'supply', baseLv: 80, baseCp: 1900000, goldCost: 9500, baseGold: 29000, baseShards: 94, baseExp: 44000 },
  { slug: 'cloudspire_sweep', title: 'Sweep Cloudspire Astrolabe', hubName: 'Cloudspire Citadel', description: 'Re-calibrate darkened astrolabe locks across the central spire.', kind: 'dungeon', enemyName: 'Prism Sentinel', bossName: 'Lock-Warden', baseLv: 86, baseCp: 2800000, baseGold: 36000, baseShards: 112, baseExp: 58000 },
  { slug: 'stormtalon_raid', title: 'Purge Stormtalon Sky-Pirates', hubName: 'Stormtalon Rock', description: 'Rout pirate ballista crews atop the southern floating spire.', kind: 'battle', enemyName: 'Stormtalon Cutthroat', bossName: 'Stormtalon Raider', baseLv: 91, baseCp: 3800000, baseGold: 44000, baseShards: 128, baseExp: 72000 },
  { slug: 'halcyon_convoy', title: 'Escort Halcyon Choir Supplies', hubName: 'Halcyon Crown', description: 'Deliver chime-bronze and dawn-mist jars to the eastern monastery.', kind: 'supply', baseLv: 93, baseCp: 4600000, goldCost: 14500, baseGold: 52000, baseShards: 142, baseExp: 88000 },
  { slug: 'tempest_sweep', title: 'Probe Tempest Eyrie Lightning Ring', hubName: 'Tempest Eyrie', description: 'Clear outer storm-drakes gathering around the highest peak.', kind: 'dungeon', enemyName: 'Lightning-Core Drake', bossName: 'Eye-of-Storm Arbitrator', baseLv: 100, baseCp: 6400000, baseGold: 68000, baseShards: 175, baseExp: 115000 },
];

export function getRotatingDailyContracts(
  dailyKey: string,
  heroLevel: number,
  continentId: string
): RotatingDailyContractDef[] {
  const isAir = continentId === 'air';
  const isEarth = continentId === 'earth';
  const pool = isAir
    ? AETHERIS_DAILY_CONTRACT_POOL
    : isEarth
    ? TERRAVO_DAILY_CONTRACT_POOL
    : PELAGOS_DAILY_CONTRACT_POOL;
  const actCap = CONTRACT_ACT_CAPS[continentId] ?? 30;
  let s = hashContractSeed(`${dailyKey}:${continentId}:daily_contracts`);
  const nextRand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  const picked = copy.slice(0, 4);
  const lvScale = isAir
    ? Math.max(1, heroLevel / 82)
    : isEarth
    ? Math.max(1, heroLevel / 38)
    : Math.max(1, heroLevel / 18);
  return picked.map((tpl) => {
    const mod = DAILY_CONTRACT_MODIFIERS[Math.floor(nextRand() * DAILY_CONTRACT_MODIFIERS.length)];
    const scaledLv = Math.min(actCap, Math.max(tpl.baseLv, Math.round(heroLevel)));
    return {
      id: `daily_contract_${continentId}_${tpl.slug}_${dailyKey.replace(/[^a-zA-Z0-9]/g, '_')}`,
      title: tpl.title,
      hubName: tpl.hubName,
      description: tpl.description,
      kind: tpl.kind,
      enemyLevel: scaledLv,
      recommendedCp: tpl.baseCp,
      enemyName: tpl.enemyName,
      bossName: tpl.bossName,
      goldCost: tpl.goldCost,
      rewardGold: Math.round(tpl.baseGold * mod.goldMult * Math.min(2.2, lvScale)),
      rewardShards: Math.round(tpl.baseShards * mod.shardMult),
      rewardExp: Math.round(tpl.baseExp * Math.min(2.0, lvScale)),
      rewardOre: mod.oreBonus + (isEarth ? 10 : 4),
      rewardEssence: isEarth ? 18 : 8,
      rewardRerollTokens: mod.id === 'bountiful' || tpl.kind === 'dungeon' ? 2 : 1,
      isDaily: true,
      modifierLabel: mod.label,
      modifierColor: mod.color,
    };
  });
}

export function getScaledContractEnemyLevel(
  contract: Pick<PelagosContractDef, 'enemyLevel'>,
  heroLevel: number,
  continentId: string
): number {
  const actCap = CONTRACT_ACT_CAPS[continentId] ?? 30;
  const baseLv = Math.max(1, contract.enemyLevel ?? 12);
  return Math.min(actCap, Math.max(baseLv, Math.max(1, Math.round(heroLevel))));
}

export interface PelagosCampaignStep {
  id: string;
  settlementId: string;
  orderLabel: string;
  title: string;
  bossName: string;
  enemyLevel: number;
  recommendedCp: number;
}

export const PELAGOS_CAMPAIGN: PelagosCampaignStep[] = [
  {
    id: 'valenport_prologue',
    settlementId: 'valenport',
    orderLabel: 'PROLOGUE',
    title: 'Valenport I–V',
    bossName: 'The Siegebreaker',
    enemyLevel: 10,
    recommendedCp: 2800,
  },
  {
    id: 'mistwatch',
    settlementId: 'mistwatch',
    orderLabel: 'I-1',
    title: 'Mistwatch',
    bossName: 'Razorfin Raider',
    enemyLevel: 12,
    recommendedCp: 4400,
  },
  {
    id: 'shellcove',
    settlementId: 'shellcove',
    orderLabel: 'I-2',
    title: 'Shellcove',
    bossName: 'Razorfin Raider',
    enemyLevel: 14,
    recommendedCp: 5900,
  },
  {
    id: 'tidehollow',
    settlementId: 'tidehollow',
    orderLabel: 'I-3',
    title: 'Tidehollow',
    bossName: 'Reef Occupier',
    enemyLevel: 16,
    recommendedCp: 7600,
  },
  {
    id: 'reef_trade_city',
    settlementId: 'reef_trade_city',
    orderLabel: 'I-4–I-5',
    title: 'Reef City',
    bossName: 'Reef Occupier',
    enemyLevel: 19,
    recommendedCp: 12500,
  },
  {
    id: 'reedford',
    settlementId: 'reedford',
    orderLabel: 'I-6',
    title: 'Reedford',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 21,
    recommendedCp: 15000,
  },
  {
    id: 'frostveil_outpost',
    settlementId: 'frostveil_outpost',
    orderLabel: 'I-7',
    title: 'Frostveil',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 22,
    recommendedCp: 17800,
  },
  {
    id: 'lumenbrook',
    settlementId: 'lumenbrook',
    orderLabel: 'I-8',
    title: 'Lumenbrook',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 24,
    recommendedCp: 20800,
  },
  {
    id: 'amberfin_pier',
    settlementId: 'amberfin_pier',
    orderLabel: 'I-9',
    title: 'Amberfin Pier',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 25,
    recommendedCp: 23800,
  },
  {
    id: 'saltwind_reach',
    settlementId: 'saltwind_reach',
    orderLabel: 'I-10',
    title: 'Saltwind Reach',
    bossName: 'Bridgebreaker Orc',
    enemyLevel: 27,
    recommendedCp: 26800,
  },
  {
    id: 'solstice_harbor',
    settlementId: 'solstice_harbor',
    orderLabel: 'I-11–I-13',
    title: 'Solstice Harbor',
    bossName: 'Pyra, Cinder Warlord',
    enemyLevel: 30,
    recommendedCp: 32000,
  },
  {
    id: 'frostcrown_spire',
    settlementId: 'frostcrown_spire',
    orderLabel: 'SPIRE',
    title: 'Frostcrown',
    bossName: 'Valkor, Void-Warden',
    enemyLevel: 28,
    recommendedCp: 35000,
  },
];

/**
 * Chapter 1: Pelagos (Massive Maritime Trade Dominion) — spanning the entire landmass
 * from Reef Trade City in the far northwest to Solstice Harbor in the far northeast,
 * anchored by Valenport (Capital), Frostcrown Spire (Frozen Dungeon), Glass-Tide Cathedral
 * (Water/Ice Lore Sanctuary), 8 spaced settlements, and 4 Darkness enemy outposts.
 */
export const CONTINENTS: ContinentDef[] = [
  {
    id: 'water',
    name: 'Pelagos',
    regionTitle: 'Chapter I · Maritime Trade Republic',
    element: 'Water',
    origin: 'Light',
    harbingerName: 'Thalassa',
    harbingerTitle: 'Harbinger · The Drowned Siren',
    lore: 'A grand Venetian-maritime merchant republic built on stone sea-walls, canals, arched aqueducts, and tall bell towers, anchored by Valenport’s Golden Horn and crowned in the northern peaks by the Alpine citadel of Frostcrown Spire.',
    position: [-58, 48],
    primaryColor: 0x1e5c78,
    secondaryColor: 0x3b4d63,
    glowColor: 0x38bdf8,
    hexColor: '#38BDF8',
    enemyLevel: 30,
    recommendedCp: 30000,
    biome: 'ruins',
    links: [],
    settlements: [
      {
        id: 'valenport',
        name: 'Valenport',
        tier: 'capital',
        role: 'Last Standing Maritime Capital',
        description: 'A marble-walled Venetian citadel crowning a peninsula beside the Golden Horn, guarded by twin chain towers, arched aqueducts, canals, a towering Campanile bell tower, and the domed Grand Exchange Basilica.',
        position: [-58, 48],
        color: '#FEF08A',
        enemyLevel: 10,
        recommendedCp: 2800,
      },
      {
        id: 'reef_trade_city',
        name: 'Reef Trade City',
        tier: 'city',
        role: 'Occupied Walled Lagoon Port',
        description: 'Northwestern walled port city of stone bastions, lagoon canals, a harbor clock tower, stone warehouses, and terracotta-roofed guild halls, currently occupied by Abyssal raiders.',
        position: [-106, -16],
        color: '#F43F5E',
        occupiedByDarkness: true,
        enemyLevel: 19,
        recommendedCp: 12500,
        bossName: 'Reef Occupier',
      },
      {
        id: 'solstice_harbor',
        name: 'Solstice Harbor',
        tier: 'city',
        role: 'Occupied Waterfront Arsenal Port',
        description: 'Eastern coastal fortress-port overlooking the open Solstice Bay, with sea-wall bastions, terracotta guild halls, a harbor clock tower, and stone docks seized by Darkness General Pyra.',
        position: [64, -26],
        color: '#F43F5E',
        occupiedByDarkness: true,
        enemyLevel: 30,
        recommendedCp: 30000,
        bossName: 'Pyra, Cinder Warlord',
      },
      {
        id: 'frostcrown_spire',
        name: 'Frostcrown Spire',
        tier: 'dungeon',
        role: 'Alpine Citadel Dungeon',
        description: 'A high Alpine stone citadel and granite viaduct crowning the frozen northern peaks above Pelagos, sealed by Darkness General Valkor. Source of Pelagos Legendary gear with Normal and Hard difficulties.',
        position: [-16, -54],
        color: '#A5F3FC',
        occupiedByDarkness: true,
        enemyLevel: 15,
        recommendedCp: 6500,
        bossName: 'Valkor, Void-Warden',
      },
      {
        id: 'glass_tide_cathedral',
        name: 'Glass-Tide Cathedral',
        tier: 'lore',
        role: 'Sunken 100-Floor Abyssal Cathedral',
        description: 'A crystal mirror-lake crater where a sunken marble cathedral of the First Tide Dynasty descends 100 grindable Darkness floors brimming with corrupted acolytes, gear caches, and astral ore vaults.',
        position: [-68, -46],
        color: '#7DD3FC',
        loreEntry:
          'Long before the Valenport Charter, the First Tide Kings raised this alabaster cathedral over a glacier spring. When the Eternal Freeze swept down from Frostcrown, the tide froze mid-surge, preserving 100 sunken vaults now overrun by Abyssal acolytes, cenotaph knights, and the Fallen Pontiff.',
      },
      {
        id: 'mistwatch',
        name: 'Mistwatch',
        tier: 'settlement',
        role: 'Occupied Cape Town',
        description: 'Western lighthouse cape overrun by shadow corsairs.',
        position: [-96, 42],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 12,
        recommendedCp: 4400,
        bossName: 'Gloomstalker Captain',
      },
      {
        id: 'tidehollow',
        name: 'Tidehollow',
        tier: 'settlement',
        role: 'Occupied Fjord Town',
        description: 'Mist-shrouded cove village damaged and held by Frost Wraiths.',
        position: [-114, -44],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 16,
        recommendedCp: 7600,
        bossName: 'Fjord Shadow-Wraith',
      },
      {
        id: 'frostveil_outpost',
        name: 'Frostveil Outpost',
        tier: 'settlement',
        role: 'Occupied Alpine Town',
        description: 'Mountain camp below Frostcrown captured by Rime-Shade brutes.',
        position: [-26, -24],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 22,
        recommendedCp: 17800,
        bossName: 'Rime-Shade Brute',
      },
      {
        id: 'reedford',
        name: 'Reedford',
        tier: 'settlement',
        role: 'Occupied Bridge Town',
        description: 'Central river crossing seized by Darkness vanguard forces.',
        position: [-14, 18],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 21,
        recommendedCp: 15000,
        bossName: 'Bridgebreaker Orc',
      },
      {
        id: 'lumenbrook',
        name: 'Lumenbrook',
        tier: 'settlement',
        role: 'Occupied Basin Town',
        description: 'Riverside granary town ransacked and garrisoned by Void hounds.',
        position: [24, 6],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 24,
        recommendedCp: 20800,
        bossName: 'Blight-Hound Alpha',
      },
      {
        id: 'shellcove',
        name: 'Shellcove',
        tier: 'settlement',
        role: 'Occupied Pearl Town',
        description: 'Southern sandspit raided and occupied by coastal drakes and marauders.',
        position: [-48, 76],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 14,
        recommendedCp: 5900,
        bossName: 'Razorfin Raider',
      },
      {
        id: 'saltwind_reach',
        name: 'Saltwind Reach',
        tier: 'settlement',
        role: 'Occupied Cliff Town',
        description: 'Eastern salt-terrace village scorched and occupied by Darkness raiders.',
        position: [82, -6],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 27,
        recommendedCp: 26800,
        bossName: 'Salt-Ash Reaver',
      },
      {
        id: 'amberfin_pier',
        name: 'Amberfin Pier',
        tier: 'settlement',
        role: 'Occupied Ferry Town',
        description: 'Southeastern customs pier blockaded by black-sail corsairs.',
        position: [46, 38],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 25,
        recommendedCp: 23800,
        bossName: 'Dusk-Corsair Mate',
      },
      {
        id: 'outpost_ashen_fang',
        name: 'Ashen Fang Camp',
        tier: 'outpost',
        role: 'Faction Raid Camp',
        description: 'A fortified cliffside camp launching raids across Shellcove and Reedford. Clearing it stops raids from this camp.',
        position: [-34, 16],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 24,
        recommendedCp: 24000,
        bossName: 'Ashen Fang Raider',
      },
      {
        id: 'outpost_dreadreef',
        name: 'Dreadreef Encampment',
        tier: 'outpost',
        role: 'Faction Raid Camp',
        description: 'A sea-cliff corsair war-bastion launching raids against Mistwatch, Tidehollow, and Reef Trade City.',
        position: [-84, -10],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 26,
        recommendedCp: 28000,
        bossName: 'Tide-Reaver',
      },
      {
        id: 'outpost_rimeblight',
        name: 'Rimeblight Outpost',
        tier: 'outpost',
        role: 'Faction Raid Fort',
        description: 'An abyssal frost-citadel feeding raids into Frostveil Outpost and Solstice Harbor.',
        position: [12, -38],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 28,
        recommendedCp: 31000,
        bossName: 'Rimeblight Herald',
      },
      {
        id: 'outpost_gloomwake',
        name: 'Gloomwake Bastion',
        tier: 'outpost',
        role: 'Faction Raid Bastion',
        description: 'An eastern Abyssal bastion launching raids toward Lumenbrook, Amberfin Pier, and Saltwind Reach.',
        position: [38, 12],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 29,
        recommendedCp: 34000,
        bossName: 'Gloomwake Warden',
      },
      {
        id: 'megacamp_redhand',
        name: 'Redhand Fortress',
        tier: 'megacamp',
        megacampFaction: 'bandits',
        role: 'Human Bandit Headquarters',
        description: 'A timber-and-iron cliffside war stockade bristling with watchtowers, war-banners, and siege wagons. Assault this 3-wave Bandit HQ to rout the Redhand Warchief, loot Timber/Stone/Ore, and suppress Bandit raids for 15 minutes.',
        position: [10, 40],
        color: '#F97316',
        occupiedByDarkness: true,
        enemyLevel: 29,
        recommendedCp: 37500,
        bossName: 'Redhand Warchief',
      },
      {
        id: 'megacamp_eclipse',
        name: 'Obsidian Eclipse Citadel',
        tier: 'megacamp',
        megacampFaction: 'darkness',
        role: 'Darkness Faction Headquarters',
        description: 'A spiked obsidian bastion crowned with dark crystal spires on the northern ridge. Assault this 3-wave Darkness HQ to defeat the Dread Marshal, earn Star Shards/Astral Ore, shrink Eclipse corruption, and suppress Darkness raids for 15 minutes.',
        position: [-44, -44],
        color: '#E879F9',
        occupiedByDarkness: true,
        enemyLevel: 30,
        recommendedCp: 40000,
        bossName: 'Dread Marshal',
      },
      {
        id: 'smugglers_cove',
        name: "Smuggler's Cove",
        tier: 'cove',
        role: 'Hidden Offshore Island',
        description: 'A secluded rocky island far southwest of Mistwatch Cape where corsair quartermasters stash black-market relics.',
        position: [-124, 62],
        color: '#F472B6',
        enemyLevel: 16,
        recommendedCp: 6500,
        bossName: 'Black-Sail Captain',
      },
      {
        id: 'tide_shrine_north',
        name: 'Highland Tide Shrine',
        tier: 'shrine',
        role: 'Ancient Tide Obelisk',
        description: 'An ancient sea-stone obelisk overlooking the central foothills. Awakening it grants a rich cache of Gold, Star Shards, Essence, Ore, Coral Amber & a Prayer Seal, plus +4% All Stats and +5% Gold & EXP.',
        position: [-42, -16],
        color: '#34D399',
      },
      {
        id: 'tide_shrine_west',
        name: 'Coral Cliff Shrine',
        tier: 'shrine',
        role: 'Ancient Tide Obelisk',
        description: 'A windswept coastal obelisk between Mistwatch and Reef Trade City. Awakening it grants Gold, Star Shards, Essence, Refined Ore, Sea-Glass & a Prayer Seal, plus +4% All Stats and +5% Gold & EXP.',
        position: [-84, 14],
        color: '#34D399',
      },
      {
        id: 'tide_shrine_east',
        name: 'Emerald Bay Shrine',
        tier: 'shrine',
        role: 'Ancient Tide Obelisk',
        description: 'A mossy cliffside shrine overlooking Solstice Harbor in the eastern highlands. Awakening it grants a grand cache of Gold, Shards, Essence, Astral Ore, Abyssal Pearl & a Prayer Seal, plus +4% All Stats and +5% Gold & EXP.',
        position: [44, -8],
        color: '#34D399',
      },
      {
        id: 'wreck_galleon',
        name: 'Gilded Dawn Wreck',
        tier: 'wreck',
        role: 'Sunken Merchant Shipwreck',
        description: 'A half-submerged treasure galleon resting off the southern Valenport reef. Salvage for substantial Gold, Timber, Stone, Ore, Star Shards, Skill Essence, Sea-Glass & Prayer Seals.',
        position: [-78, 70],
        color: '#FBBF24',
      },
      {
        id: 'wreck_schooner',
        name: 'Siren Shoal Wreck',
        tier: 'wreck',
        role: 'Sunken Merchant Shipwreck',
        description: 'A shattered spice schooner near the eastern Saltwind Reach bay. Salvage for a massive haul of Gold, Timber, Stone, Refined & Astral Ore, Star Shards, Essence, Abyssal Pearls & a Prayer Seal.',
        position: [84, 24],
        color: '#FBBF24',
      },
      {
        id: 'wreck_barge',
        name: 'Pearl Barge Wreck',
        tier: 'wreck',
        role: 'Sunken Merchant Shipwreck',
        description: 'An overturned coral barge off Reef Trade City’s outer lagoon. Salvage for hefty Gold, Timber, Stone, Refined & Astral Ore, Star Shards, Essence, Coral Amber & Prayer Seals.',
        position: [-126, 6],
        color: '#FBBF24',
      },
    ],
  },
  {
    id: 'earth',
    name: 'Terravora',
    regionTitle: 'Chapter II · Canyon & Monolith Dominion',
    element: 'Earth',
    origin: 'Light',
    harbingerName: 'Bramok',
    harbingerTitle: 'Harbinger · Titan of the Split Mesa',
    lore: 'A vast canyon-and-terrace dominion southeast across the Amberfin Strait, anchored by the colossal 3-walled Iron Bastion, the central Sun-Stone Pyramid, Stonevein Gorge, and the descending Sub-100 Deep Mines. Enemies span Lv. 31–75 (up to 350K Power).',
    position: [296, 118],
    primaryColor: 0x6b4c35,
    secondaryColor: 0x8c6239,
    glowColor: 0xf59e0b,
    hexColor: '#F59E0B',
    enemyLevel: 75,
    recommendedCp: 350000,
    biome: 'ruins',
    links: [],
    settlements: [
      {
        id: 'ironroot_bastion',
        name: 'Iron Bastion',
        tier: 'capital',
        role: 'Grand 3-Walled Earth Capital (Parts II-8 to II-15)',
        description: 'Colossal Ba Sing Se–inspired triple-walled metropolis across a sweeping southern basin: Great Outer Wall, Agrarian Ring, Middle Wall, Artisan Ring, Inner Citadel Wall, and Royal Earth Palace.',
        position: [242, 232],
        color: '#FBBF24',
        occupiedByDarkness: true,
        enemyLevel: 60,
        recommendedCp: 216000,
        bossName: 'Stone Marshal',
      },
      {
        id: 'sun_pyramid',
        name: 'Great Sun-Stone Pyramid',
        tier: 'dungeon',
        role: 'Terravora Dungeon 1 of 3 · 8 Stages',
        description: 'Monumental stepped Great Sun-Stone Pyramid at the dead center of Terravora. Drops Ironvein (Epic) & Solar Oracle / Khepri Phalanx (Legendary Lv.38–52). Unlocks after clearing II-4 (Gorgewatch Keep).',
        position: [286, 108],
        color: '#FCD34D',
        occupiedByDarkness: true,
        enemyLevel: 38,
        recommendedCp: 80000,
        bossName: 'Pharaoh-Golem Khepri',
      },
      {
        id: 'jade_fault_sanctum',
        name: 'Jade Fault Sanctum',
        tier: 'dungeon',
        role: 'Terravora Dungeon 2 of 3 · 9 Stages',
        description: 'Sunken emerald-quartz rift vault south of Cragspire. Drops Ironvein (Epic), Verdant Ley-Weaver / Tecton Marshal (Legendary) & Astral-Geode / Slag-Monarch (Mythic Lv.60). Unlocks after clearing II-15 (Iron Bastion).',
        position: [362, 194],
        color: '#34D399',
        occupiedByDarkness: true,
        enemyLevel: 55,
        recommendedCp: 205000,
        bossName: 'Jade-Fault Archon Karyx',
      },
      {
        id: 'obsidian_sunforge_core',
        name: 'Obsidian Sunforge Core',
        tier: 'dungeon',
        role: 'Terravora Dungeon 3 of 3 · 10 Stages (Insane)',
        description: 'Volcanic basalt caldera forge beneath Ironmaw Bastion. Drops Ironvein (Epic), Verdant Ley-Weaver / Tecton Marshal (Legendary) & Helion Eclipse / Solkar Colossus (Mythic Lv.75 MAX, 100% on Insane S-Rank). Unlocks after II-22.',
        position: [434, 48],
        color: '#F43F5E',
        occupiedByDarkness: true,
        enemyLevel: 68,
        recommendedCp: 315000,
        bossName: 'Obsidian Sun-Colossus Solkar',
      },
      {
        id: 'terrav_mines',
        name: 'The Deep Mines',
        tier: 'tower',
        role: 'Descending Tower · Sub-1 to Sub-100',
        description: '10 Mining Strata descending from Sub-1 to Sub-100 with sub-bosses every 10 depths. Unlocks after clearing II-3 (Canyon Ward). Unlimited tries, no keys.',
        position: [336, 146],
        color: '#F59E0B',
        enemyLevel: 32,
        recommendedCp: 60000,
      },
      {
        id: 'canyon_ward',
        name: 'Canyon Ward',
        tier: 'city',
        role: 'Northwestern Strait Gate City (Part II-3)',
        description: 'Fortified limestone bastion guarding the northwestern landing across the Amberfin Strait.',
        position: [178, 52],
        color: '#F59E0B',
        occupiedByDarkness: true,
        enemyLevel: 34,
        recommendedCp: 52000,
        bossName: 'Strait Breaker',
      },
      {
        id: 'cragspire_city',
        name: 'Cragspire City',
        tier: 'city',
        role: 'Eastern Mesa Foundry City (Part II-21)',
        description: 'Terraced stone metropolis carved directly into ochre cliffside spires and jade canyon shelves.',
        position: [404, 134],
        color: '#F59E0B',
        occupiedByDarkness: true,
        enemyLevel: 70,
        recommendedCp: 302000,
        bossName: 'Ironvein Warden',
      },
      {
        id: 'sunforge_citadel',
        name: 'Sunforge Citadel',
        tier: 'city',
        role: 'Far-East Basalt Fortress (Part II-24)',
        description: 'Colossal bronze-and-basalt eastern bastion commanding the outer quarry plateau before the Split Mesa Crag.',
        position: [476, 118],
        color: '#F59E0B',
        occupiedByDarkness: true,
        enemyLevel: 74,
        recommendedCp: 338000,
        bossName: 'Sunforge Archon',
      },
      {
        id: 'split_mesa_crag',
        name: 'Split Mesa Crag',
        tier: 'monolith',
        role: 'Shattered Eastern Rock Spire · Chapter II Finale',
        description: 'A jagged obsidian-and-sandstone tectonic crag cleaved above the far eastern cliffs where Harbinger Bramok commands the Split Mesa.',
        position: [502, 74],
        color: '#FB7185',
        occupiedByDarkness: true,
        enemyLevel: 75,
        recommendedCp: 350000,
        bossName: 'Bramok, Titan of the Split Mesa',
      },
      {
        id: 'obsidian_roots_temple',
        name: 'Obsidian Roots Temple',
        tier: 'lore',
        role: 'Ancient Monolith Sanctuary',
        description: 'Moss-draped seven-pillar temple set into southern canyon sinkholes where the First Earth Wardens carved tectonic seals.',
        position: [316, 268],
        color: '#34D399',
        loreEntry:
          'When Astralis cracked during the First Upheaval, ancient Earth Wardens drove seven obsidian pillars deep into Terravora’s magma shelf, binding the continent above the churning sea and opening the sky-currents that lifted Aetheris.',
      },
      {
        id: 'sandstone_crossing',
        name: 'Sandstone Crossing',
        tier: 'settlement',
        role: 'Strait Ferry Landing Town (II-1)',
        description: 'Red-rock ferry landing linking Pelagos merchant caravels to Terravora’s western canyon highways.',
        position: [164, 114],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 31,
        recommendedCp: 40000,
        bossName: 'Dune-Reaver',
      },
      {
        id: 'terracotta_landing',
        name: 'Terracotta Landing',
        tier: 'settlement',
        role: 'Southwestern Clay-Bluff Village (II-2)',
        description: 'Red-clay coastal terrace south of Sandstone Crossing guarding the southwestern cliffside path.',
        position: [172, 178],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 32,
        recommendedCp: 44000,
        bossName: 'Silt-Stalker',
      },
      {
        id: 'terra_ii_2a',
        name: 'Red-Clay Drift',
        tier: 'settlement',
        role: 'Optional Flank Sector (II-2A)',
        description: 'Optional salt-flat smugglers’ bastion west of Terracotta Landing. Counts toward Terravora Liberation % without gating linear story battles.',
        position: [152, 150],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 33,
        recommendedCp: 46000,
        bossName: 'Salt-Fang Bulwark',
        isOptionalBranch: true,
        branchLabel: 'II-2A',
      },
      {
        id: 'terra_ii_2b',
        name: 'Siltstone Ravine',
        tier: 'settlement',
        role: 'Optional Flank Sector (II-2B)',
        description: 'Optional canyon ambush trench southeast of Terracotta Landing. Counts toward Terravora Liberation % without gating linear story battles.',
        position: [164, 216],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 34,
        recommendedCp: 48000,
        bossName: 'Ravine-Breaker',
        isOptionalBranch: true,
        branchLabel: 'II-2B',
      },
      {
        id: 'terra_ii_7a',
        name: 'Sunstone Ridge Pass',
        tier: 'settlement',
        role: 'Optional Plateau Garrison (II-7A)',
        description: 'Optional sunlit ridge redoubt overlooking the Great Pyramid approaches. Counts toward Terravora Liberation %.',
        position: [310, 72],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 42,
        recommendedCp: 86000,
        bossName: 'Sunstone Shield-Chief',
        isOptionalBranch: true,
        branchLabel: 'II-7A',
      },
      {
        id: 'terra_ii_15a',
        name: 'Jade Basin Watch',
        tier: 'settlement',
        role: 'Optional Sinkhole Outpost (II-15A)',
        description: 'Optional mineral basin fortress east of Iron Bastion. Counts toward Terravora Liberation %.',
        position: [316, 192],
        color: '#FB923C',
        occupiedByDarkness: true,
        enemyLevel: 60,
        recommendedCp: 204000,
        bossName: 'Jade-Carapace Warden',
        isOptionalBranch: true,
        branchLabel: 'II-15A',
      },
      {
        id: 'ochre_terrace',
        name: 'Ochre Terrace',
        tier: 'settlement',
        role: 'Terraced Clay Village',
        description: 'Stepped canyon farming settlement nestled among sunlit olive slopes and sandstone arches.',
        position: [208, 142],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 44,
        recommendedCp: 88000,
        bossName: 'Terrace-Bane Husk',
      },
      {
        id: 'redrock_crossing',
        name: 'Redrock Crossing',
        tier: 'settlement',
        role: 'Northern Canyon Town',
        description: 'High plateau outpost town guarding the northern approach above the Great Pyramid.',
        position: [308, 44],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 39,
        recommendedCp: 108000,
        bossName: 'Redrock Pillager',
      },
      {
        id: 'mossforge_hollow',
        name: 'Mossforge Hollow',
        tier: 'settlement',
        role: 'Southern Jade Basin Town',
        description: 'Lush emerald valley village fed by warm canyon mineral springs south of the Mines.',
        position: [344, 228],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 62,
        recommendedCp: 185000,
        bossName: 'Blight-Root Colossal',
      },
      {
        id: 'coppervein_hold',
        name: 'Coppervein Hold',
        tier: 'settlement',
        role: 'Central-East Smelting Village',
        description: 'Bronze-smelting terrace village spanning the upper canyon road west of Amber Quarry.',
        position: [384, 78],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 66,
        recommendedCp: 222000,
        bossName: 'Smelter-Captain',
      },
      {
        id: 'amber_quarry',
        name: 'Amber Quarry',
        tier: 'settlement',
        role: 'Crystal Excavation Town',
        description: 'High plateau mining settlement famous for sun-amber ore veins and granite cranes.',
        position: [422, 100],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 68,
        recommendedCp: 240000,
        bossName: 'Quarry Lord',
      },
      {
        id: 'granite_spire',
        name: 'Granite Spire',
        tier: 'settlement',
        role: 'South-Central Shelf Town',
        description: 'High stepped granite stronghold overlooking the southeastern canyon shelf.',
        position: [404, 174],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 69,
        recommendedCp: 258000,
        bossName: 'Crag-Warden',
      },
      {
        id: 'basalt_reach',
        name: 'Basalt Reach',
        tier: 'settlement',
        role: 'Southeastern Sea-Stack Town',
        description: 'Wind-carved hexagonal basalt harbor clinging to Terravora’s far southeastern cliffs.',
        position: [468, 196],
        color: '#F87171',
        occupiedByDarkness: true,
        enemyLevel: 73,
        recommendedCp: 335000,
        bossName: 'Basalt Drake Matron',
      },
      {
        id: 'outpost_gorgewatch',
        name: 'Gorgewatch Keep',
        tier: 'outpost',
        role: 'Northwestern Cliff Fort',
        description: 'Stone watch-fortress perched along the northwestern ridge between Canyon Ward and Slaghammer.',
        position: [216, 34],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 36,
        recommendedCp: 74000,
        bossName: 'Gorge Warden',
      },
      {
        id: 'outpost_slaghammer',
        name: 'Slaghammer Watch',
        tier: 'outpost',
        role: 'Northern Gorge Fort',
        description: 'Iron-spiked gorge fort guarding the northern cliffs above the Great Pyramid.',
        position: [264, 24],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 41,
        recommendedCp: 160000,
        bossName: 'Smelter Commander',
      },
      {
        id: 'outpost_mudjaw',
        name: 'Mudjaw Redoubt',
        tier: 'outpost',
        role: 'Southern Mesa Camp',
        description: 'Fortified earthen trench-bastion commanding the southern mesa pass.',
        position: [386, 250],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 64,
        recommendedCp: 205000,
        bossName: 'Mudjaw Warlord',
      },
      {
        id: 'outpost_ironmaw',
        name: 'Ironmaw Bastion',
        tier: 'outpost',
        role: 'Eastern Quarry Camp',
        description: 'Heavy iron-clad war camp overlooking the eastern caldera basin.',
        position: [466, 54],
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 72,
        recommendedCp: 285000,
        bossName: 'Ironmaw Over-Captain',
      },
      {
        id: 'earth_shrine_west',
        name: 'Strait Monolith Shrine',
        tier: 'shrine',
        role: 'Western Canyon Obelisk',
        description: 'A glowing amber-jade monolith perched above the Strait cliffs.',
        position: [178, 16],
        color: '#34D399',
      },
      {
        id: 'earth_shrine_mid',
        name: 'Pyramid Sun Obelisk',
        tier: 'shrine',
        role: 'Central Gorge Obelisk',
        description: 'Ancient sun-stone obelisk resonating with amber seams east of the Great Pyramid.',
        position: [344, 96],
        color: '#34D399',
      },
      {
        id: 'earth_shrine_east',
        name: 'Jade Plateau Shrine',
        tier: 'shrine',
        role: 'Eastern Earth Obelisk',
        description: 'An overgrown granite obelisk overlooking Terravora’s far eastern basalt cliffs.',
        position: [478, 156],
        color: '#34D399',
      },
      {
        id: 'geode_stratum_west',
        name: 'Amber Geode Vein',
        tier: 'wreck',
        role: 'Gatherable Quarry Vein',
        description: 'Exposed sunlit amber crystal cluster ready for quarry excavation (Stone, Ore & Earth materials).',
        position: [242, 60],
        color: '#FBBF24',
      },
      {
        id: 'geode_gorge_rift',
        name: 'Stonevein Crystal Seam',
        tier: 'wreck',
        role: 'Gatherable Gorge Vein',
        description: 'Rich mineral shelf along the south rim of Stonevein Gorge.',
        position: [296, 144],
        color: '#FBBF24',
      },
      {
        id: 'geode_quarry_east',
        name: 'Sun-Iron Ore Cache',
        tier: 'wreck',
        role: 'Gatherable Eastern Cache',
        description: 'Abandoned quarry barge brimming with refined ore and stone blocks.',
        position: [366, 162],
        color: '#FBBF24',
      },
      {
        id: 'geode_basalt_shelf',
        name: 'Basalt Relic Dig',
        tier: 'wreck',
        role: 'Gatherable Relic Deposit',
        description: 'Deep volcanic fissure exposing rare astral ore and fossilized earth shards.',
        position: [444, 154],
        color: '#FBBF24',
      },
      {
        id: 'quarry_gorge_span',
        name: 'Stonevein Lift-Bridge',
        tier: 'cove',
        role: 'Interactive Gorge Crossing',
        description: 'Ancient bronze winch-bridge spanning Stonevein Gorge west of the Great Pyramid.',
        position: [238, 104],
        color: '#F59E0B',
      },
      {
        id: 'earthforge_altar',
        name: 'Sunforge Relic Altar',
        tier: 'cove',
        role: 'Interactive Quarry Forge',
        description: 'Stepped earth-altar where quarry miners temper stone and amber ore.',
        position: [444, 114],
        color: '#F59E0B',
      },
    ],
  },
  {
    id: 'air',
    name: 'Aetheris',
    regionTitle: 'Chapter III · Vast Sky & Sea Archipelago',
    element: 'Air',
    origin: 'Light',
    harbingerName: 'Zephyria',
    harbingerTitle: 'Harbinger · Sovereign of the Gale',
    lore: 'A sprawling northern archipelago larger than Terravora, combining soaring floating sky-citadels with bustling sea-level harbor cities ringed around the Fallen Crown. Ascend the Sky Pagoda and conquer the sky-dungeons of Aetheris.',
    position: [385, -315],
    primaryColor: 0x38bdf8,
    secondaryColor: 0xe2e8f0,
    glowColor: 0x7dd3fc,
    hexColor: '#7DD3FC',
    enemyLevel: 110,
    recommendedCp: 7000000,
    biome: 'spire',
    links: [],
    settlements: [
      {
        id: 'cloudspire_citadel',
        name: 'Cloudspire Citadel',
        tier: 'capital',
        role: 'Grand Central Sky Capital (III-17 to III-20)',
        description: 'A colossal alabaster sky-citadel suspended high above the Fallen Crown, anchored by rotating brass wind-rings and azure crystal engines.',
        position: [385, -315],
        elevationY: 26,
        color: '#E0F2FE',
        occupiedByDarkness: true,
        enemyLevel: 97,
        recommendedCp: 5000000,
        bossName: 'Aether-Commander',
      },
      {
        id: 'halcyon_crown',
        name: 'Halcyon Crown',
        tier: 'city',
        role: 'Large Eastern Sky-Dominion (III-12 to III-14)',
        description: 'A massive eastern floating sky-island monastery of marble astrolabes linked to Cloudspire across sweeping cloud-chasms.',
        position: [515, -295],
        elevationY: 28,
        color: '#7DD3FC',
        occupiedByDarkness: true,
        enemyLevel: 90,
        recommendedCp: 3800000,
        bossName: 'Gale Archon',
      },
      {
        id: 'zephyr_haven',
        name: 'Zephyr Haven',
        tier: 'city',
        role: 'Large Linked Western Sky-Dock (III-2 to III-3)',
        description: 'A spacious skyship bastion connected via shattered marble bridge to Cloudspire Citadel, welcoming air-skiffs from Pelagos.',
        position: [255, -285],
        elevationY: 21,
        color: '#7DD3FC',
        occupiedByDarkness: true,
        enemyLevel: 78,
        recommendedCp: 1850000,
        bossName: 'Gale-Corsair',
      },
      {
        id: 'aetherion_bastion',
        name: 'Aetherion Bastion',
        tier: 'city',
        role: 'Northern High-Altitude Sky-Citadel (III-15 to III-16)',
        description: 'An imposing marble fortress hovering above the northern sea-currents, bridged directly to Cloudspire Citadel.',
        position: [435, -425],
        elevationY: 30,
        color: '#93C5FD',
        occupiedByDarkness: true,
        enemyLevel: 93,
        recommendedCp: 4200000,
        bossName: 'Bastion Wind-Lord',
      },
      {
        id: 'solaris_citadel',
        name: 'Solaris Sky-Citadel',
        tier: 'city',
        role: 'Eastern Sunlit Spire City (III-21 to III-24)',
        description: 'A radiant domed floating metropolis overlooking the eastern sapphire horizon.',
        position: [580, -370],
        elevationY: 29,
        color: '#FDE68A',
        occupiedByDarkness: true,
        enemyLevel: 101,
        recommendedCp: 5720000,
        bossName: 'Solaris Praetor',
      },
      {
        id: 'nimbo_port',
        name: 'Nimbo Sky-Port',
        tier: 'city',
        role: 'Northwestern Airship Hub (III-9 to III-10)',
        description: 'A towering sky-dockyard built for long-range wind-galleons navigating the outer archipelago.',
        position: [215, -380],
        elevationY: 24,
        color: '#67E8F9',
        occupiedByDarkness: true,
        enemyLevel: 86,
        recommendedCp: 3020000,
        bossName: 'Cloud-Admiral',
      },
      {
        id: 'tempest_eyrie',
        name: 'Tempest Eyrie',
        tier: 'dungeon',
        role: 'Sky Dungeon (1 of 4 · III-25 to III-30)',
        description: 'The highest disconnected storm-peak of Aetheris, wreathed in lightning rings and cascading sky-falls.',
        position: [355, -475],
        elevationY: 35,
        color: '#C4B5FD',
        occupiedByDarkness: true,
        enemyLevel: 108,
        recommendedCp: 6700000,
        bossName: 'Storm-Seraph',
      },
      {
        id: 'sky_pagoda',
        name: 'Sky Pagoda',
        tier: 'tower',
        role: 'Ascending Tower · Tier 1 to Tier 100',
        description:
          'A soaring 10-wing alabaster sky-pagoda suspended above the heart of Aetheris. Ascend Tiers 1–100 for Relic Dust, Abyssal Prisms, Spirit Dew, Lockstones, and Reroll Crystals. Unlimited tries, no keys.',
        position: [455, -355],
        elevationY: 29,
        color: '#38BDF8',
        enemyLevel: 76,
        recommendedCp: 1500000,
      },
      {
        id: 'gale_archive',
        name: 'Gale Archive',
        tier: 'lore',
        role: 'Floating Wind-Chime Sanctuary',
        description: 'A tranquil disconnected sky-garden where bronze wind-chimes echo prophecies across open cloud channels.',
        position: [285, -420],
        elevationY: 28,
        color: '#67E8F9',
        loreEntry:
          'When Aetheris tore free across the northern ocean, each shard island kept a humming Wind-Core in its roots while sea-level harbor cities rose on the surrounding atolls to trade with the sky-fleets above.',
      },
      {
        id: 'fallen_aether_crown',
        name: 'The Fallen Crown',
        tier: 'lore',
        role: 'Sunken Sea-Level Sky Island',
        description: 'A huge, half-submerged ancient island resting in the sea directly beneath Cloudspire Citadel, ringed by foaming reefs and snapped anchor chains.',
        position: [385, -305],
        elevationY: 2.8,
        color: '#94A3B8',
        loreEntry:
          'Long ago, the Fallen Crown bore the first Sky-Throne beneath Cloudspire. When its wind-core darkened and cracked, its brass anchor chains snapped and the colossal island plunged into the sea, forever grounded in the foaming impact reef.',
      },
      {
        id: 'azure_quay_city',
        name: 'Azure Quay',
        tier: 'city',
        role: 'Sea-Level Harbor City (III-4 to III-5)',
        description: 'A walled island metropolis rising straight from the turquoise southern sea, linking Pelagos trade ships to the updraft lifts above.',
        position: [235, -155],
        elevationY: 3.1,
        color: '#38BDF8',
        occupiedByDarkness: true,
        enemyLevel: 80,
        recommendedCp: 2150000,
        bossName: 'Tide-Harbor Captain',
      },
      {
        id: 'cerulean_atoll_city',
        name: 'Cerulean Atoll',
        tier: 'city',
        role: 'Sea-Level Lagoon City (III-7 to III-8)',
        description: 'A grand ringed water-island capital of stone seawalls, beacon lighthouses, and gleaming azure domes north of the Terravora strait.',
        position: [445, -152],
        elevationY: 3.2,
        color: '#22D3EE',
        occupiedByDarkness: true,
        enemyLevel: 84,
        recommendedCp: 2660000,
        bossName: 'Atoll Commodore',
      },
      {
        id: 'pelagic_spire_city',
        name: 'Pelagic Spire',
        tier: 'city',
        role: 'Eastern Sea-Island Fortress',
        description: 'A fortified island city anchored on rugged volcanic shoals guarding the eastern sea-lanes of Aetheris.',
        position: [575, -205],
        elevationY: 3.3,
        color: '#0EA5E9',
        occupiedByDarkness: true,
        enemyLevel: 89,
        recommendedCp: 4300000,
        bossName: 'Reef-Warden Marshal',
      },
      {
        id: 'mist_harbor_isle',
        name: 'Mist Harbor Isle',
        tier: 'settlement',
        role: 'Western Sea-Island Port',
        description: 'A lantern-lit fishing and skyship-timber port nestled on a misty sea island in the far northwest.',
        position: [172, -445],
        elevationY: 3.0,
        color: '#67E8F9',
        occupiedByDarkness: true,
        enemyLevel: 83,
        recommendedCp: 2900000,
        bossName: 'Fog-Corsair',
      },
      {
        id: 'pearl_arch_isle',
        name: 'Pearl Arch Isle',
        tier: 'settlement',
        role: 'Southern Sea-Level Crossing (III-6)',
        description: 'A crescent coral-stone island town watching the wide northern strait separating Aetheris from Terravora.',
        position: [325, -148],
        elevationY: 3.0,
        color: '#7DD3FC',
        occupiedByDarkness: true,
        enemyLevel: 81,
        recommendedCp: 2300000,
        bossName: 'Arch-Gate Sentinel',
      },
      {
        id: 'tradewind_cay',
        name: 'Tradewind Cay',
        tier: 'settlement',
        role: 'Far-North Sea Island Town',
        description: 'A bustling harbor town built on a windswept white-sand cay beneath the northern auroras.',
        position: [515, -490],
        elevationY: 3.0,
        color: '#38BDF8',
        occupiedByDarkness: true,
        enemyLevel: 95,
        recommendedCp: 5500000,
        bossName: 'North-Wind Corsair',
      },
      {
        id: 'cloudrest_isle',
        name: 'Cloudrest Isle',
        tier: 'settlement',
        role: 'Disconnected Misty Hamlet',
        description: 'A quiet isolated sky-atoll drifting above the western Aetheris sea.',
        position: [185, -320],
        elevationY: 22,
        color: '#93C5FD',
        occupiedByDarkness: true,
        enemyLevel: 76,
        recommendedCp: 1600000,
        bossName: 'Cloud-Wraith',
      },
      {
        id: 'featherfall_perch',
        name: 'Featherfall Perch',
        tier: 'settlement',
        role: 'Southern Breeze Sky-Isle',
        description: 'A lush floating rock ledge suspended above the Aetheris southern sea.',
        position: [325, -210],
        elevationY: 20,
        color: '#93C5FD',
        occupiedByDarkness: true,
        enemyLevel: 82,
        recommendedCp: 2800000,
        bossName: 'Featherfall Harpy-Matriarch',
      },
      {
        id: 'sunwind_atoll',
        name: 'Sunwind Atoll',
        tier: 'settlement',
        role: 'Northeast Floating Meadow',
        description: 'Sun-warmed grass terrace hanging untethered above the northeastern sea.',
        position: [540, -430],
        elevationY: 26,
        color: '#93C5FD',
        occupiedByDarkness: true,
        enemyLevel: 99,
        recommendedCp: 6400000,
        bossName: 'Solaris Roc',
      },
      {
        id: 'cirrus_terrace',
        name: 'Cirrus Terrace',
        tier: 'settlement',
        role: 'High Meadow Sky-Village',
        description: 'Stepped cloud-terraced village overlooking Cerulean Atoll in the water below.',
        position: [465, -225],
        elevationY: 23,
        color: '#BAE6FD',
        occupiedByDarkness: true,
        enemyLevel: 87,
        recommendedCp: 3700000,
        bossName: 'Cirrus Duelist',
      },
      {
        id: 'skydrift_vale',
        name: 'Skydrift Vale',
        tier: 'settlement',
        role: 'Southwest Floating Hamlet',
        description: 'Drifting green valley ringed by wind-chimes above Azure Quay.',
        position: [195, -225],
        elevationY: 19,
        color: '#93C5FD',
        occupiedByDarkness: true,
        enemyLevel: 78,
        recommendedCp: 2000000,
        bossName: 'Drift-Harrier',
      },
      {
        id: 'windsong_ridge',
        name: 'Windsong Ridge',
        tier: 'settlement',
        role: 'Central Sky-Arch Hamlet',
        description: 'A windy stone ridge hovering between Cloudspire and Gale Archive.',
        position: [315, -355],
        elevationY: 25,
        color: '#7DD3FC',
        occupiedByDarkness: true,
        enemyLevel: 88,
        recommendedCp: 4100000,
        bossName: 'Gale-Cantor',
      },
      {
        id: 'starcrest_hamlet',
        name: 'Starcrest Hamlet',
        tier: 'settlement',
        role: 'Far-East Sky-Village',
        description: 'A cliffside hamlet strung with glowing wind-lanterns over the eastern open sea.',
        position: [595, -270],
        elevationY: 24,
        color: '#BAE6FD',
        occupiedByDarkness: true,
        enemyLevel: 92,
        recommendedCp: 4900000,
        bossName: 'Starcrest Lancer',
      },
      {
        id: 'outpost_stormtalon',
        name: 'Stormtalon Rock',
        tier: 'outpost',
        role: 'Raider Sky-Spire (III-11)',
        description: 'A jagged floating spire seized by sky-pirates patrolling the southern sea-lanes.',
        position: [495, -180],
        elevationY: 22,
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 87,
        recommendedCp: 3200000,
        bossName: 'Stormtalon Raider',
      },
      {
        id: 'outpost_squallfang',
        name: 'Squallfang Spire',
        tier: 'outpost',
        role: 'Northern Raider Bastion',
        description: 'A storm-lashed floating pinnacle bristling with corsair ballistas.',
        position: [265, -485],
        elevationY: 27,
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 97,
        recommendedCp: 5900000,
        bossName: 'Squallfang Captain',
      },
      {
        id: 'air_shrine_west',
        name: 'Drift-Ring Shrine',
        tier: 'shrine',
        role: 'Sky Obelisk',
        description: 'A levitating turquoise stone ring hovering peacefully over the southwest channel.',
        position: [245, -195],
        elevationY: 19,
        color: '#34D399',
      },
      {
        id: 'air_shrine_east',
        name: 'Horizon Gale Shrine',
        tier: 'shrine',
        role: 'Eastern Cloud Obelisk',
        description: 'An eastern wind-crystal obelisk perched atop a needle-spire floating isle.',
        position: [615, -330],
        elevationY: 26,
        color: '#34D399',
      },
      {
        id: 'air_shrine_north',
        name: 'Zenith Squall Shrine',
        tier: 'shrine',
        role: 'Northern Zenith Obelisk',
        description: 'A towering alabaster wind-beacon marking the northern edge of Aetheris.',
        position: [410, -500],
        elevationY: 31,
        color: '#34D399',
      },
      {
        id: 'skywreck_gale_barge',
        name: 'Gale Barge Wreck',
        tier: 'wreck',
        role: 'Salvageable Sky-Wreck',
        description: 'A splintered merchant air-barge caught in a western cloud eddy, loaded with Refined Ore, Astral Ore, and Star Shards.',
        position: [235, -340],
        elevationY: 18,
        color: '#F59E0B',
      },
      {
        id: 'skywreck_solaris_skiff',
        name: 'Solaris Skiff Wreck',
        tier: 'wreck',
        role: 'Salvageable Sky-Wreck',
        description: 'A gilded courier skiff drifting south of Solaris Sky-Citadel, brimming with high-grade alloy and Prayer Seals.',
        position: [565, -315],
        elevationY: 22,
        color: '#FBBF24',
      },
      {
        id: 'skywreck_tempest_frigate',
        name: 'Tempest Frigate Wreck',
        tier: 'wreck',
        role: 'Salvageable Sky-Wreck',
        description: 'A storm-cracked warship hull hovering near Tempest Eyrie with intact Astral core canisters.',
        position: [405, -460],
        elevationY: 27,
        color: '#38BDF8',
      },
      {
        id: 'aether_smuggler_cove',
        name: 'Cloud-Corsair Cove',
        tier: 'cove',
        role: 'Black-Market Sky-Dock',
        description: 'A lantern-lit floating smugglers’ ring anchored beneath the western slipstream. Bribe, trade, or raid their vault.',
        position: [158, -268],
        elevationY: 16,
        color: '#C084FC',
      },
      {
        id: 'aetherforge_altar',
        name: 'Aetherforge Altar',
        tier: 'monolith',
        role: 'Gale-Tempered Forge Altar',
        description: 'A sacred brass-and-cyan forge monolith channeling high-altitude lightning to grant a powerful combat blessing.',
        position: [485, -405],
        elevationY: 29,
        color: '#38BDF8',
      },
      {
        id: 'outpost_galetalon',
        name: 'Galetalon Perch',
        tier: 'outpost',
        role: 'Raider Sky-Spire',
        description: 'A jagged wind-swept spire seized by Galetalon sky-reavers harassing northern trade routes.',
        position: [345, -255],
        elevationY: 21,
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 86,
        recommendedCp: 4100000,
        bossName: 'Galetalon Sky-Reaver',
      },
      {
        id: 'outpost_cloudcorsair',
        name: 'Cloud-Corsair Bastion',
        tier: 'outpost',
        role: 'Raider Sky-Spire',
        description: 'A fortified pirate buoy station levitating above the eastern sea approaches.',
        position: [545, -240],
        elevationY: 23,
        color: '#C084FC',
        occupiedByDarkness: true,
        enemyLevel: 91,
        recommendedCp: 4950000,
        bossName: 'Cloud-Corsair Quartermaster',
      },
      {
        id: 'megacamp_tempest_armada',
        name: 'Tempest Armada',
        tier: 'megacamp',
        role: 'Sky-Armada Mega-Stronghold',
        description: 'The flagship war-citadel of the Tempest corsair fleet. Crush High Dread-Admiral Vael to silence Aetheris sky-raids.',
        position: [305, -460],
        elevationY: 31,
        color: '#A855F7',
        occupiedByDarkness: true,
        enemyLevel: 99,
        recommendedCp: 6600000,
        bossName: 'High Dread-Admiral Vael',
      },
    ],
  },
  {
    id: 'free_city',
    name: 'Vaelor',
    regionTitle: 'Chapter IV · Land of the Free (Non-Elemental)',
    element: 'Free',
    origin: 'Free',
    harbingerName: 'Pyrothar Vanguard',
    harbingerTitle: 'Invasion Fleet · Fire Dominion',
    lore: 'An independent maritime free-city federation south of Pelagos, bound by neither elemental patron nor the Light. After Act III, the surging Fire Continent grows powerful enough to strike Vaelor, igniting Act IV.',
    position: [25, 196],
    primaryColor: 0x3f6212,
    secondaryColor: 0xd6d3d1,
    glowColor: 0x34d399,
    hexColor: '#34D399',
    enemyLevel: 120,
    recommendedCp: 12000000,
    biome: 'meadow',
    links: [],
    settlements: [
      {
        id: 'vaelor_free_citadel',
        name: 'Freeport of Vaelor',
        tier: 'capital',
        role: 'Sovereign Free City (Act IV Shrouded)',
        description: 'An unaligned guild-republic of bronze viaducts and neutral merchant-knights, standing as the first target of the Fire Continent’s post-Act III offensive.',
        position: [25, 196],
        color: '#34D399',
      },
    ],
  },
  {
    id: 'fire',
    name: 'Pyrothar',
    regionTitle: 'Chapter V · The Fire Crescent (2.5× Pelagos)',
    element: 'Fire',
    origin: 'Light',
    harbingerName: 'Pyrothar Sovereign',
    harbingerTitle: 'Warlord of the Cinder Crescent',
    lore: 'A colossal C-shaped volcanic crescent island wrapping the entire western horizon of Pelagos at 2.5× Pelagos’s scale. Growing mighty after Act III, Pyrothar invades the Land of the Free before facing an all-out player assault in Act V.',
    position: [-365, 8],
    primaryColor: 0x7c2d12,
    secondaryColor: 0x241d21,
    glowColor: 0xf97316,
    hexColor: '#F97316',
    enemyLevel: 150,
    recommendedCp: 20000000,
    biome: 'ruins',
    links: [],
    settlements: [
      {
        id: 'pyrothar_caldera',
        name: 'Cinder Crescent Forge',
        tier: 'capital',
        role: 'Fire Continent Heartland (Act V Shrouded)',
        description: 'The towering basalt caldera capital at the spine of the giant western Fire Crescent, serving as the objective of the Act V all-out assault after saving Vaelor.',
        position: [-365, 8],
        color: '#FB923C',
      },
    ],
  },
  {
    id: 'light_center',
    name: 'Solis-Aurelia',
    regionTitle: 'Chapter VI · Center of the Light',
    element: 'Light',
    origin: 'Light',
    harbingerName: 'The Dawn Arbiter',
    harbingerTitle: 'Warden · Center of the Light',
    lore: 'A grand luminous island continent beyond the eastern horizon where the true Center of the Light endures, holding the supreme Dawn Sanctum directly opposed to the Upside-Down Darkness.',
    position: [595, -24],
    primaryColor: 0xfde047,
    secondaryColor: 0xf8fafc,
    glowColor: 0xfef08a,
    hexColor: '#FEF08A',
    enemyLevel: 180,
    recommendedCp: 32000000,
    biome: 'shrine',
    links: [],
    settlements: [
      {
        id: 'solis_sanctum',
        name: 'Solis Dawn Sanctum',
        tier: 'capital',
        role: 'Center of the Light (Act VI Shrouded)',
        description: 'The radiant alabaster heartland where the primal Wellspring of Light stands watch over Astralis.',
        position: [595, -24],
        color: '#FEF08A',
      },
    ],
  },
];

export const TERRAVO_CAMPAIGN: PelagosCampaignStep[] = [
  { id: 'sandstone_crossing', settlementId: 'sandstone_crossing', orderLabel: 'II-1', title: 'Sandstone Crossing', bossName: 'Dune-Reaver', enemyLevel: 31, recommendedCp: 40000 },
  { id: 'terracotta_landing', settlementId: 'terracotta_landing', orderLabel: 'II-2', title: 'Terracotta Landing', bossName: 'Silt-Stalker', enemyLevel: 32, recommendedCp: 44000 },
  { id: 'canyon_ward', settlementId: 'canyon_ward', orderLabel: 'II-3', title: 'Canyon Ward', bossName: 'Strait Breaker', enemyLevel: 34, recommendedCp: 52000 },
  { id: 'outpost_gorgewatch', settlementId: 'outpost_gorgewatch', orderLabel: 'II-4', title: 'Gorgewatch Keep', bossName: 'Gorge Warden', enemyLevel: 36, recommendedCp: 62000 },
  { id: 'redrock_crossing', settlementId: 'redrock_crossing', orderLabel: 'II-5', title: 'Redrock Crossing', bossName: 'Redrock Pillager', enemyLevel: 39, recommendedCp: 74000 },
  { id: 'outpost_slaghammer', settlementId: 'outpost_slaghammer', orderLabel: 'II-6', title: 'Slaghammer Watch', bossName: 'Smelter Commander', enemyLevel: 41, recommendedCp: 86000 },
  { id: 'ochre_terrace', settlementId: 'ochre_terrace', orderLabel: 'II-7', title: 'Ochre Terrace', bossName: 'Terrace-Bane Husk', enemyLevel: 44, recommendedCp: 98000 },
  { id: 'ironroot_bastion_1', settlementId: 'ironroot_bastion', orderLabel: 'II-8', title: 'Iron Bastion - Outer Wall West', bossName: 'Outer Wall Siege-Captain', enemyLevel: 46, recommendedCp: 112000 },
  { id: 'ironroot_bastion_2', settlementId: 'ironroot_bastion', orderLabel: 'II-9', title: 'Iron Bastion - Great Gatehouse', bossName: 'Gatehouse Colossus', enemyLevel: 48, recommendedCp: 126000 },
  { id: 'ironroot_bastion_3', settlementId: 'ironroot_bastion', orderLabel: 'II-10', title: 'Iron Bastion - Wall Ramparts', bossName: 'Rampart Stone-Marshal', enemyLevel: 50, recommendedCp: 140000 },
  { id: 'ironroot_bastion_4', settlementId: 'ironroot_bastion', orderLabel: 'II-11', title: 'Iron Bastion - Agrarian Ring', bossName: 'Terrace Overseer', enemyLevel: 52, recommendedCp: 154000 },
  { id: 'ironroot_bastion_5', settlementId: 'ironroot_bastion', orderLabel: 'II-12', title: 'Iron Bastion - Middle Wall', bossName: 'Inner-Gate Bulwark', enemyLevel: 54, recommendedCp: 168000 },
  { id: 'ironroot_bastion_6', settlementId: 'ironroot_bastion', orderLabel: 'II-13', title: 'Iron Bastion - Artisan Ring', bossName: 'Foundry Ward-Captain', enemyLevel: 56, recommendedCp: 184000 },
  { id: 'ironroot_bastion_7', settlementId: 'ironroot_bastion', orderLabel: 'II-14', title: 'Iron Bastion - Upper Ring', bossName: 'Grand Dai-Captain', enemyLevel: 58, recommendedCp: 200000 },
  { id: 'ironroot_bastion_8', settlementId: 'ironroot_bastion', orderLabel: 'II-15', title: 'Iron Bastion - Royal Earth Palace', bossName: 'Stone Marshal', enemyLevel: 60, recommendedCp: 216000 },
  { id: 'mossforge_hollow', settlementId: 'mossforge_hollow', orderLabel: 'II-16', title: 'Mossforge Hollow', bossName: 'Blight-Root Colossal', enemyLevel: 62, recommendedCp: 232000 },
  { id: 'outpost_mudjaw', settlementId: 'outpost_mudjaw', orderLabel: 'II-17', title: 'Mudjaw Redoubt', bossName: 'Mudjaw Warlord', enemyLevel: 64, recommendedCp: 246000 },
  { id: 'coppervein_hold', settlementId: 'coppervein_hold', orderLabel: 'II-18', title: 'Coppervein Hold', bossName: 'Smelter-Captain', enemyLevel: 66, recommendedCp: 260000 },
  { id: 'amber_quarry', settlementId: 'amber_quarry', orderLabel: 'II-19', title: 'Amber Quarry', bossName: 'Quarry Lord', enemyLevel: 68, recommendedCp: 274000 },
  { id: 'granite_spire', settlementId: 'granite_spire', orderLabel: 'II-20', title: 'Granite Spire', bossName: 'Crag-Warden', enemyLevel: 69, recommendedCp: 288000 },
  { id: 'cragspire_city', settlementId: 'cragspire_city', orderLabel: 'II-21', title: 'Cragspire City', bossName: 'Ironvein Warden', enemyLevel: 70, recommendedCp: 302000 },
  { id: 'outpost_ironmaw', settlementId: 'outpost_ironmaw', orderLabel: 'II-22', title: 'Ironmaw Bastion', bossName: 'Ironmaw Over-Captain', enemyLevel: 72, recommendedCp: 316000 },
  { id: 'basalt_reach', settlementId: 'basalt_reach', orderLabel: 'II-23', title: 'Basalt Reach', bossName: 'Basalt Drake Matron', enemyLevel: 73, recommendedCp: 328000 },
  { id: 'sunforge_citadel', settlementId: 'sunforge_citadel', orderLabel: 'II-24', title: 'Sunforge Citadel', bossName: 'Sunforge Archon', enemyLevel: 74, recommendedCp: 338000 },
  { id: 'earth_harbinger', settlementId: 'split_mesa_crag', orderLabel: 'II-25', title: 'Split Mesa Crag', bossName: 'Bramok, Titan of the Split Mesa', enemyLevel: 75, recommendedCp: 350000 },
];

export const AETHERIS_CAMPAIGN: PelagosCampaignStep[] = [
  // Western Approach (III-1 to III-6)
  { id: 'cloudrest_isle', settlementId: 'cloudrest_isle', orderLabel: 'III-1', title: 'Cloudrest Isle', bossName: 'Cloud-Wraith', enemyLevel: 76, recommendedCp: 1600000 },
  { id: 'zephyr_haven_1', settlementId: 'zephyr_haven', orderLabel: 'III-2', title: 'Zephyr Haven - Outer Quay', bossName: 'Gale-Skiff Warden', enemyLevel: 77, recommendedCp: 1720000 },
  { id: 'zephyr_haven_2', settlementId: 'zephyr_haven', orderLabel: 'III-3', title: 'Zephyr Haven - Corsair Dock', bossName: 'Gale-Corsair', enemyLevel: 78, recommendedCp: 1850000 },
  { id: 'azure_quay_city_1', settlementId: 'azure_quay_city', orderLabel: 'III-4', title: 'Azure Quay - Sea-Wall Chain Gate', bossName: 'Chain-Gate Reaver', enemyLevel: 79, recommendedCp: 2000000 },
  { id: 'azure_quay_city_2', settlementId: 'azure_quay_city', orderLabel: 'III-5', title: 'Azure Quay - Updraft Lift Tower', bossName: 'Tide-Harbor Captain', enemyLevel: 80, recommendedCp: 2150000 },
  { id: 'pearl_arch_isle', settlementId: 'pearl_arch_isle', orderLabel: 'III-6', title: 'Pearl Arch Isle', bossName: 'Arch-Gate Sentinel', enemyLevel: 81, recommendedCp: 2300000 },

  // Mid-Archipelago & Stormtalon (III-7 to III-13)
  { id: 'cerulean_atoll_city_1', settlementId: 'cerulean_atoll_city', orderLabel: 'III-7', title: 'Cerulean Atoll - Reef Cannon Ring', bossName: 'Lagoon Bombardier', enemyLevel: 82, recommendedCp: 2480000 },
  { id: 'cerulean_atoll_city_2', settlementId: 'cerulean_atoll_city', orderLabel: 'III-8', title: 'Cerulean Atoll - Anchorage', bossName: 'Atoll Commodore', enemyLevel: 84, recommendedCp: 2660000 },
  { id: 'nimbo_port_1', settlementId: 'nimbo_port', orderLabel: 'III-9', title: 'Nimbo Sky-Port - Lower Cloud-Yard', bossName: 'Rigger Saboteur-Lord', enemyLevel: 85, recommendedCp: 2840000 },
  { id: 'nimbo_port_2', settlementId: 'nimbo_port', orderLabel: 'III-10', title: 'Nimbo Sky-Port - Flagship Berth', bossName: 'Cloud-Admiral', enemyLevel: 86, recommendedCp: 3020000 },
  { id: 'outpost_stormtalon', settlementId: 'outpost_stormtalon', orderLabel: 'III-11', title: 'Stormtalon Rock', bossName: 'Stormtalon Raider', enemyLevel: 87, recommendedCp: 3200000 },
  { id: 'halcyon_crown_1', settlementId: 'halcyon_crown', orderLabel: 'III-12', title: 'Halcyon Crown - Outer Colonnade', bossName: 'Astrolabe Sentinel', enemyLevel: 88, recommendedCp: 3400000 },
  { id: 'halcyon_crown_2', settlementId: 'halcyon_crown', orderLabel: 'III-13', title: 'Halcyon Crown - Slipstream Choir', bossName: 'Choir Tempest-Cantor', enemyLevel: 89, recommendedCp: 3600000 },

  // Eastern Bastions & Cloudspire Siege (III-14 to III-22)
  { id: 'halcyon_crown_3', settlementId: 'halcyon_crown', orderLabel: 'III-14', title: 'Halcyon Crown - Gale Archon Sanctum', bossName: 'Gale Archon', enemyLevel: 90, recommendedCp: 3800000 },
  { id: 'aetherion_bastion_1', settlementId: 'aetherion_bastion', orderLabel: 'III-15', title: 'Aetherion Bastion - Windbreak Ramparts', bossName: 'Rampart Gale-Captain', enemyLevel: 92, recommendedCp: 4000000 },
  { id: 'aetherion_bastion_2', settlementId: 'aetherion_bastion', orderLabel: 'III-16', title: 'Aetherion Bastion - Inner Sky-Keep', bossName: 'Bastion Wind-Lord', enemyLevel: 93, recommendedCp: 4200000 },
  { id: 'cloudspire_citadel_1', settlementId: 'cloudspire_citadel', orderLabel: 'III-17', title: 'Cloudspire - Outer Brass Ring', bossName: 'Ring-Lock Colossus', enemyLevel: 94, recommendedCp: 4400000 },
  { id: 'cloudspire_citadel_2', settlementId: 'cloudspire_citadel', orderLabel: 'III-18', title: 'Cloudspire - Turbine Conduit Bridge', bossName: 'Turbine Arc-Warden', enemyLevel: 95, recommendedCp: 4600000 },
  { id: 'cloudspire_citadel_3', settlementId: 'cloudspire_citadel', orderLabel: 'III-19', title: 'Cloudspire - Inverted Astrolabe Hall', bossName: 'Astrolabe High-Magus', enemyLevel: 96, recommendedCp: 4800000 },
  { id: 'cloudspire_citadel_4', settlementId: 'cloudspire_citadel', orderLabel: 'III-20', title: 'Cloudspire - Sovereign Gatehouse', bossName: 'Aether-Commander', enemyLevel: 97, recommendedCp: 5000000 },
  { id: 'solaris_citadel_1', settlementId: 'solaris_citadel', orderLabel: 'III-21', title: 'Solaris - Sun-Mirror Cloister', bossName: 'Mirror-Blade Justicar', enemyLevel: 98, recommendedCp: 5180000 },
  { id: 'solaris_citadel_2', settlementId: 'solaris_citadel', orderLabel: 'III-22', title: 'Solaris - Refraction Gallery', bossName: 'Prism-Lance Herald', enemyLevel: 99, recommendedCp: 5360000 },

  // Solaris Inner Dome & Tempest Eyrie Ascent (III-23 to III-30)
  { id: 'solaris_citadel_3', settlementId: 'solaris_citadel', orderLabel: 'III-23', title: 'Solaris - Radiant Phalanx Court', bossName: 'Dawn Phalanx-Marshal', enemyLevel: 100, recommendedCp: 5540000 },
  { id: 'solaris_citadel_4', settlementId: 'solaris_citadel', orderLabel: 'III-24', title: 'Solaris - Dawn-Fire Sanctum', bossName: 'Solaris Praetor', enemyLevel: 101, recommendedCp: 5720000 },
  { id: 'tempest_eyrie_1', settlementId: 'tempest_eyrie', orderLabel: 'III-25', title: 'Tempest Eyrie - Squall-Step Stair', bossName: 'Squall-Step Reaver', enemyLevel: 103, recommendedCp: 5900000 },
  { id: 'tempest_eyrie_2', settlementId: 'tempest_eyrie', orderLabel: 'III-26', title: 'Tempest Eyrie - Static Spire Terrace', bossName: 'Arc-Spire Zealot', enemyLevel: 104, recommendedCp: 6060000 },
  { id: 'tempest_eyrie_3', settlementId: 'tempest_eyrie', orderLabel: 'III-27', title: 'Tempest Eyrie - Thunder-Bell Causeway', bossName: 'Thunder-Bell Inquisitor', enemyLevel: 105, recommendedCp: 6220000 },
  { id: 'tempest_eyrie_4', settlementId: 'tempest_eyrie', orderLabel: 'III-28', title: 'Tempest Eyrie - Void-Eye Threshold', bossName: 'Eye-of-Storm Harbinger', enemyLevel: 106, recommendedCp: 6380000 },
  { id: 'tempest_eyrie_5', settlementId: 'tempest_eyrie', orderLabel: 'III-29', title: 'Tempest Eyrie - Seraph Outer Ring', bossName: 'Vortex Arch-Templar', enemyLevel: 107, recommendedCp: 6540000 },
  { id: 'tempest_eyrie_6', settlementId: 'tempest_eyrie', orderLabel: 'III-30', title: 'Tempest Eyrie - Storm-Seraph Roost', bossName: 'Storm-Seraph', enemyLevel: 108, recommendedCp: 6700000 },

  // Finale
  { id: 'fallen_aether_crown', settlementId: 'fallen_aether_crown', orderLabel: 'III-FIN', title: 'Crown of Zephyria', bossName: 'Zephyria, Sovereign of the Gale', enemyLevel: 110, recommendedCp: 7000000 },
];

/**
 * Hidden Endgame Continent: stays hidden until all realms exist and are reclaimed.
 */
export const HIDDEN_CHAOS_CONTINENT: ContinentDef = {
  id: 'chaos',
  name: 'Abyssal Chaos Spire',
  regionTitle: 'Hidden Seat of the Eclipse',
  element: 'Chaos',
  origin: 'Nexus',
  harbingerName: 'The Chaos Gods',
  harbingerTitle: 'Architects of the Eclipse',
  lore: 'Beyond the shattered eastern horizon lies the hidden throne of the Chaos Gods.',
  position: [705, -490],
  primaryColor: 0x3b1b32,
  secondaryColor: 0x1a0f1f,
  glowColor: 0xf43f5e,
  hexColor: '#F43F5E',
  enemyLevel: 210,
  recommendedCp: 50000000,
  biome: 'spire',
  links: [],
};

export interface PoiAccessGateResult {
  unlocked: boolean;
  requirementLabel: string;
  stageId: number;
}

export function getPoiAccessGate(
  settlementId: string,
  progress: {
    reclaimedContinents: string[];
    liberatedNodes: string[];
    clearedOutposts: string[];
    minesHighestSubFloor?: number;
  }
): PoiAccessGateResult {
  // The Deep Mines: unlocks after clearing II-3 (Canyon Ward)
  if (settlementId === 'terrav_mines') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.liberatedNodes.includes('canyon_ward') ||
      progress.liberatedNodes.includes('canyon_ward_2');
    return {
      unlocked,
      requirementLabel: 'Clear Canyon Ward (II-3)',
      stageId: 56,
    };
  }
  // Dungeon 1 of Terravora (The Great Sun-Stone Pyramid): unlocks after clearing II-4 (Gorgewatch Keep)
  if (settlementId === 'sun_pyramid') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.clearedOutposts.includes('outpost_gorgewatch') ||
      progress.liberatedNodes.includes('outpost_gorgewatch');
    return {
      unlocked,
      requirementLabel: 'Clear Gorgewatch Keep (II-4)',
      stageId: 56,
    };
  }
  // Dungeon 2 of Terravora (Jade Fault Sanctum): unlocks after clearing II-15 (Iron Bastion)
  if (settlementId === 'jade_fault_sanctum') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.liberatedNodes.includes('ironroot_bastion_8') ||
      progress.liberatedNodes.includes('ironroot_bastion');
    return {
      unlocked,
      requirementLabel: 'Clear Iron Bastion (II-15)',
      stageId: 56,
    };
  }
  // Dungeon 3 of Terravora (Obsidian Sunforge Core): unlocks after clearing II-22 (Ironmaw Bastion)
  if (settlementId === 'obsidian_sunforge_core') {
    const earthCleared = progress.reclaimedContinents.includes('earth');
    const unlocked =
      earthCleared ||
      progress.clearedOutposts.includes('outpost_ironmaw') ||
      progress.liberatedNodes.includes('outpost_ironmaw');
    return {
      unlocked,
      requirementLabel: 'Clear Ironmaw Bastion (II-22)',
      stageId: 56,
    };
  }
  // Optional Terravora Branch Sectors (II-2A, II-2B, II-7A, II-15A): excluded from linear story, count toward Liberation %
  if (settlementId === 'terra_ii_2a' || settlementId === 'terra_ii_2b') {
    const unlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.liberatedNodes.includes('terracotta_landing');
    return {
      unlocked,
      requirementLabel: 'Clear Terracotta Landing (II-2)',
      stageId: 56,
    };
  }
  if (settlementId === 'terra_ii_7a') {
    const unlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.liberatedNodes.includes('redrock_crossing');
    return {
      unlocked,
      requirementLabel: 'Clear Redrock Crossing (II-5)',
      stageId: 56,
    };
  }
  if (settlementId === 'terra_ii_15a') {
    const unlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.liberatedNodes.includes('mossforge_hollow');
    return {
      unlocked,
      requirementLabel: 'Clear Mossforge Hollow (II-16)',
      stageId: 56,
    };
  }
  // Aetheris (Act III): gate all 27 island, sea-city, citadel, outpost, dungeon, lore, and shrine POIs on Terravora liberation
  const AETHERIS_POI_IDS = new Set([
    'cloudspire_citadel',
    'halcyon_crown',
    'zephyr_haven',
    'aetherion_bastion',
    'solaris_citadel',
    'nimbo_port',
    'tempest_eyrie',
    'sky_pagoda',
    'gale_archive',
    'fallen_aether_crown',
    'azure_quay_city',
    'cerulean_atoll_city',
    'pelagic_spire_city',
    'mist_harbor_isle',
    'pearl_arch_isle',
    'tradewind_cay',
    'cloudrest_isle',
    'featherfall_perch',
    'sunwind_atoll',
    'cirrus_terrace',
    'skydrift_vale',
    'windsong_ridge',
    'starcrest_hamlet',
    'outpost_stormtalon',
    'outpost_squallfang',
    'outpost_galetalon',
    'outpost_cloudcorsair',
    'megacamp_tempest_armada',
    'skywreck_gale_barge',
    'skywreck_solaris_skiff',
    'skywreck_tempest_frigate',
    'aether_smuggler_cove',
    'aetherforge_altar',
    'air_shrine_west',
    'air_shrine_east',
    'air_shrine_north',
  ]);
  if (AETHERIS_POI_IDS.has(settlementId) || settlementId.startsWith('air_') || settlementId.startsWith('skywreck_')) {
    const aetherisUnlocked =
      progress.reclaimedContinents.includes('earth') ||
      progress.reclaimedContinents.includes('air') ||
      progress.liberatedNodes.includes('earth_harbinger') ||
      progress.liberatedNodes.includes('split_mesa_crag');
    const airCleared = progress.reclaimedContinents.includes('air');
    const hasAirLib = (id: string) =>
      airCleared || progress.liberatedNodes.includes(id) || progress.clearedOutposts.includes(id);

    if (!aetherisUnlocked) {
      return {
        unlocked: false,
        requirementLabel: 'Reclaim Terravora (II-25)',
        stageId: 301,
      };
    }

    // Chapter-gated Aetheris progression (matches ACT3_CHAPTER_GATES)
    const ch2Ids = new Set([
      'cloudspire_citadel',
      'nimbo_port',
      'cerulean_atoll_city',
      'pearl_arch_isle',
      'featherfall_perch',
      'mist_harbor_isle',
      'outpost_stormtalon',
      'outpost_galetalon',
      'cirrus_terrace',
      'windsong_ridge',
      'gale_archive',
      'skywreck_gale_barge',
    ]);
    const ch3Ids = new Set([
      'halcyon_crown',
      'aetherion_bastion',
      'pelagic_spire_city',
      'starcrest_hamlet',
      'tradewind_cay',
      'outpost_squallfang',
      'outpost_cloudcorsair',
      'skywreck_solaris_skiff',
      'aetherforge_altar',
      'air_shrine_east',
      'air_shrine_north',
    ]);
    const ch4Ids = new Set([
      'solaris_citadel',
      'sunwind_atoll',
      'tempest_eyrie',
      'fallen_aether_crown',
      'skywreck_tempest_frigate',
      'megacamp_tempest_armada',
    ]);

    if (ch4Ids.has(settlementId)) {
      const ch4Open = hasAirLib('halcyon_crown') || hasAirLib('cloudspire_citadel');
      if (settlementId === 'tempest_eyrie' || settlementId === 'fallen_aether_crown') {
        const finaleOpen = ch4Open && (hasAirLib('solaris_citadel') || airCleared);
        return {
          unlocked: finaleOpen,
          requirementLabel: 'Liberate Solaris Sky-Citadel (Act III Ch.3)',
          stageId: 304,
        };
      }
      return {
        unlocked: ch4Open,
        requirementLabel: 'Liberate Halcyon Crown or Cloudspire (Act III Ch.2)',
        stageId: 303,
      };
    }
    if (ch3Ids.has(settlementId)) {
      return {
        unlocked: hasAirLib('zephyr_haven') || hasAirLib('azure_quay_city') || hasAirLib('cloudspire_citadel'),
        requirementLabel: 'Liberate Zephyr Haven (Act III Ch.1)',
        stageId: 302,
      };
    }
    if (ch2Ids.has(settlementId)) {
      return {
        unlocked: hasAirLib('cloudrest_isle') || hasAirLib('zephyr_haven') || hasAirLib('azure_quay_city'),
        requirementLabel: 'Liberate Cloudrest Isle or Zephyr Haven (Act III Ch.1)',
        stageId: 301,
      };
    }
    return {
      unlocked: true,
      requirementLabel: 'Act III · Aetheris',
      stageId: 301,
    };
  }
  // Earth shrines, lore sanctuaries, geodes & interactibles are explorable once their continent is unlocked
  if (
    settlementId.startsWith('earth_') ||
    settlementId.startsWith('geode_') ||
    settlementId === 'quarry_gorge_span' ||
    settlementId === 'earthforge_altar' ||
    settlementId === 'obsidian_roots_temple'
  ) {
    return { unlocked: true, requirementLabel: 'Astralis', stageId: 1 };
  }
  if (progress.reclaimedContinents.includes('water')) {
    return { unlocked: true, requirementLabel: 'Pelagos', stageId: 1 };
  }
  const hasLib = (id: string) =>
    progress.liberatedNodes.includes(id) || progress.clearedOutposts.includes(id);

  switch (settlementId) {
    case 'wreck_galleon':
      return {
        unlocked: hasLib('valenport_prologue') && hasLib('mistwatch'),
        requirementLabel: 'Mistwatch (Pelagos I-1)',
        stageId: 18,
      };
    case 'smugglers_cove':
      return {
        unlocked: hasLib('mistwatch'),
        requirementLabel: 'Mistwatch (Pelagos I-1)',
        stageId: 18,
      };
    case 'tide_shrine_west':
      return {
        unlocked: hasLib('tidehollow'),
        requirementLabel: 'Tidehollow (Pelagos I-3)',
        stageId: 24,
      };
    case 'glass_tide_cathedral':
      return {
        unlocked: hasLib('tidehollow') || hasLib('reef_trade_city'),
        requirementLabel: 'Tidehollow (Pelagos I-3)',
        stageId: 24,
      };
    case 'wreck_barge':
      return {
        unlocked: hasLib('reef_trade_city'),
        requirementLabel: 'Reef City (Pelagos I-5)',
        stageId: 30,
      };
    case 'tide_shrine_north':
      return {
        unlocked: hasLib('reedford'),
        requirementLabel: 'Reedford (Pelagos I-6)',
        stageId: 35,
      };
    case 'wreck_schooner':
      return {
        unlocked: hasLib('amberfin_pier') || hasLib('saltwind_reach'),
        requirementLabel: 'Amberfin Pier (Pelagos I-9)',
        stageId: 44,
      };
    case 'tide_shrine_east':
      return {
        unlocked: hasLib('saltwind_reach') || hasLib('solstice_harbor'),
        requirementLabel: 'Saltwind Reach (Pelagos I-10)',
        stageId: 47,
      };
    default:
      return { unlocked: true, requirementLabel: 'Pelagos', stageId: 1 };
  }
}
