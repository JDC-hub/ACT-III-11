/**
 * Shared Co-op Multiplayer & Class Synergy definitions.
 * Kept self-contained (no enums, no extensionless runtime imports) so both
 * Vite/React on the client and Node.js (`node server.ts` / `tsx server.ts`)
 * can import it directly.
 */

import {
  getEffectiveWorldLevel,
  getHiddenWorldLevelScaling,
} from './worldLevelData.ts';

export type CoopHeroClass = 'swordsman' | 'mage';
export type CoopAscensionId = 'knight' | 'assassin' | 'cleric' | 'sorcerer';
export type CoopRoleId = CoopAscensionId | CoopHeroClass;
export type CoopBossId =
  | 'coop_sun_pyramid'
  | 'coop_jade_fault'
  | 'coop_sunforge_core'
  | 'coop_nyxor_base'
  | 'coop_nyxor_evo1'
  | 'coop_nyxor_evo2'
  | 'coop_war_pelagos'
  | 'coop_war_terravora'
  | 'coop_war_aetheris';

export type CoopDifficulty = 'normal' | 'hard' | 'insane';

export interface CoopLaunchIntent {
  bossId: CoopBossId;
  difficulty: CoopDifficulty;
  mode: 'create' | 'join' | 'browse';
  joinCode?: string;
}

export type CoopElement =
  | 'Earth'
  | 'Fire'
  | 'Water'
  | 'Air'
  | 'Light'
  | 'Void'
  | 'Shadow'
  | 'Blight'
  | 'Ash'
  | 'Chaos';

export type CoopSceneTheme = 'terravora_petra' | 'terravora_ziggurat' | 'chaos_spire';
export type CoopBiome = 'meadow' | 'woods' | 'ruins' | 'shrine' | 'spire';
export type CoopEnemyArchetype =
  | 'thrall'
  | 'beast'
  | 'corsair'
  | 'siege'
  | 'rime'
  | 'general'
  | 'harbinger'
  | 'golem'
  | 'sentinel'
  | 'cenotaph'
  | 'overlord'
  | 'chaos_hound'
  | 'chaos_mage'
  | 'chaos_juggernaut'
  | 'proxy_base'
  | 'proxy_evo1'
  | 'proxy_evo2';
export type CoopEnemyTier =
  | 'regular'
  | 'elite'
  | 'miniboss'
  | 'boss'
  | 'continent_boss'
  | 'overlord';

export interface ClassSynergyProfile {
  id: CoopRoleId;
  name: string;
  roleTitle: string;
  shortTag: string;
  accentColor: string;
  strength: string;
  weakness: string;
  teamJob: string;
  bestWith: string[];
}

export const CLASS_SYNERGY_PROFILES: Record<CoopRoleId, ClassSynergyProfile> = {
  knight: {
    id: 'knight',
    name: 'Knight',
    roleTitle: 'Vanguard / Tank',
    shortTag: 'TANK',
    accentColor: '#F59E0B',
    strength: 'Highest DEF, exclusive capped shield (38% HP), Taunt, and ally damage intercept.',
    weakness: 'Very low DPS; cannot clear boss enrage timers alone.',
    teamJob: 'Hold boss aggro, soak Tank Busters, and intercept 35% of party AoE damage.',
    bestWith: ['Cleric', 'Sorcerer', 'Assassin'],
  },
  cleric: {
    id: 'cleric',
    name: 'Cleric',
    roleTitle: 'Support / Healer',
    shortTag: 'HEAL',
    accentColor: '#34D399',
    strength: 'Party heals, debuff cleanses, Regen, Light Charge regen, and fallen-ally Revive.',
    weakness: 'Low direct DPS and no shields; fragile under focused boss strikes.',
    teamJob: 'Keep the Knight topped off, cleanse boss corruption, fuel ultimates, and revive downed allies.',
    bestWith: ['Knight', 'Sorcerer', 'Assassin'],
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    roleTitle: 'Striker / Enabler',
    shortTag: 'BREAK',
    accentColor: '#FB7185',
    strength: 'Fast self-buffs, high single-target DPS, heavy Stagger break, Armor Break, and Marked.',
    weakness: 'Low HP/DEF and no shields; falls quickly without aggro control.',
    teamJob: 'Shred boss DEF, apply Marked (+20–26% damage taken), and trigger Stagger Expose (+35% party damage).',
    bestWith: ['Sorcerer', 'Knight', 'Cleric'],
  },
  sorcerer: {
    id: 'sorcerer',
    name: 'Sorcerer',
    roleTitle: 'Artillery / Finisher',
    shortTag: 'BURST',
    accentColor: '#818CF8',
    strength: 'Highest burst DPS and Resonance Detonations (+22% bonus dmg + party Light Charge).',
    weakness: 'Zero shields, zero self-buffs, zero damage reduction, lowest DEF.',
    teamJob: 'Detonate boss debuffs placed by allies and melt bosses during Stagger windows.',
    bestWith: ['Knight', 'Assassin', 'Cleric'],
  },
  swordsman: {
    id: 'swordsman',
    name: 'Swordsman',
    roleTitle: 'Frontline Bruiser',
    shortTag: 'VAN',
    accentColor: '#38BDF8',
    strength: 'Balanced melee strikes and early Armor Break with light threat generation.',
    weakness: 'No dedicated party shield or sustain until class ascension.',
    teamJob: 'Help hold front-line pressure and shred boss armor.',
    bestWith: ['Cleric', 'Mage'],
  },
  mage: {
    id: 'mage',
    name: 'Mage',
    roleTitle: 'Arcane Caster',
    shortTag: 'DPS',
    accentColor: '#A78BFA',
    strength: 'Elemental multi-hit spells that detonate debuffs for bonus squad damage.',
    weakness: 'Low HP/DEF until supported by a dedicated tank and healer.',
    teamJob: 'Chain elemental bursts onto debuffed enemies.',
    bestWith: ['Knight', 'Swordsman'],
  },
};

export interface TeamSynergyBonus {
  id: 'iron_and_faith' | 'shadow_and_flame' | 'vanguard_line' | 'sanctified_surge' | 'full_quartet';
  name: string;
  requirement: string;
  summary: string;
  accentColor: string;
  healReceivedPct?: number;
  tauntBonusSec?: number;
  debuffedDmgPct?: number;
  interceptPct?: number;
  healLightBonus?: number;
  allHpPct?: number;
  allDmgPct?: number;
  allLightGainPct?: number;
  allStaggerPct?: number;
}

export const TEAM_SYNERGY_BONUSES: TeamSynergyBonus[] = [
  {
    id: 'iron_and_faith',
    name: 'Iron & Faith',
    requirement: 'Knight + Cleric',
    summary: '+12% party healing received & Knight Taunt/Intercept lasts +1.5s.',
    accentColor: '#34D399',
    healReceivedPct: 12,
    tauntBonusSec: 1.5,
  },
  {
    id: 'shadow_and_flame',
    name: 'Shadow & Flame',
    requirement: 'Assassin + Sorcerer',
    summary: '+18% damage against bosses afflicted by Marked or Armor Break.',
    accentColor: '#FB7185',
    debuffedDmgPct: 18,
  },
  {
    id: 'vanguard_line',
    name: 'Vanguard Line',
    requirement: 'Knight + Assassin or Sorcerer',
    summary: 'Knight skills intercept 35% of incoming AoE damage aimed at allies.',
    accentColor: '#F59E0B',
    interceptPct: 35,
  },
  {
    id: 'sanctified_surge',
    name: 'Sanctified Surge',
    requirement: 'Cleric + Sorcerer',
    summary: 'Cleric heals also grant +8% Light Charge to all living allies.',
    accentColor: '#818CF8',
    healLightBonus: 8,
  },
  {
    id: 'full_quartet',
    name: 'Full Vanguard Quartet',
    requirement: 'Knight + Cleric + Assassin + Sorcerer',
    summary: '+10% Max HP, +10% All Damage, +10% Light Gain & +15% Boss Stagger.',
    accentColor: '#B9D86A',
    allHpPct: 10,
    allDmgPct: 10,
    allLightGainPct: 10,
    allStaggerPct: 15,
  },
];

export function computeActiveTeamSynergies(roles: CoopRoleId[]): TeamSynergyBonus[] {
  const set = new Set<CoopRoleId>(roles);
  const hasKnight = set.has('knight');
  const hasCleric = set.has('cleric');
  const hasAssassin = set.has('assassin');
  const hasSorcerer = set.has('sorcerer');

  const active: TeamSynergyBonus[] = [];
  if (hasKnight && hasCleric) active.push(TEAM_SYNERGY_BONUSES[0]);
  if (hasAssassin && hasSorcerer) active.push(TEAM_SYNERGY_BONUSES[1]);
  if (hasKnight && (hasAssassin || hasSorcerer)) active.push(TEAM_SYNERGY_BONUSES[2]);
  if (hasCleric && hasSorcerer) active.push(TEAM_SYNERGY_BONUSES[3]);
  if (hasKnight && hasCleric && hasAssassin && hasSorcerer) active.push(TEAM_SYNERGY_BONUSES[4]);
  return active;
}

export function getMissingRoleSuggestions(roles: CoopRoleId[]): string[] {
  const set = new Set<CoopRoleId>(roles);
  const tips: string[] = [];
  if (!set.has('knight') && !set.has('swordsman')) {
    tips.push('Add a Knight to hold boss Taunt and intercept AoE bursts.');
  }
  if (!set.has('cleric')) {
    tips.push('Add a Cleric for party heals, cleanses, and fallen-ally Revive.');
  }
  if (!set.has('assassin')) {
    tips.push('Add an Assassin for Armor Break, Marked, and fast Stagger breaks.');
  }
  if (!set.has('sorcerer') && !set.has('mage')) {
    tips.push('Add a Sorcerer for Resonance Detonations and top burst DPS.');
  }
  return tips;
}

export interface CoopEnemyUnitTemplate {
  name: string;
  tier: CoopEnemyTier;
  archetype: CoopEnemyArchetype;
  element: CoopElement;
  /** Solo hpMult relative to getEnemyStatsForEncounter(level, cp, 'regular').hp */
  hpRatio: number;
  /** Solo atkMult relative to getEnemyStatsForEncounter(level, cp, 'regular').atk */
  atkRatio: number;
  /** Optional solo kit overrides */
  armorRatio?: number;
  shieldRatio?: number;
  shieldElement?: CoopElement;
  attackIntervalSec?: number;
  isBossUnit?: boolean;
  /** For Gear Dungeons, multiply hpRatio/atkRatio by solo diffScale (1.08 / 1.16 / 1.26) */
  scalesWithDiffFactor?: boolean;
}

export interface CoopWaveDef {
  waveNumber: number;
  label: string;
  enemies: CoopEnemyUnitTemplate[];
}

export interface CoopRewardsPayload {
  gold: number;
  exp?: number;
  skillEssence: number;
  starShards: number;
  astralOre: number;
  ore?: number;
  refinedOre?: number;
  stone?: number;
  spiritDew?: number;
  soulFruit?: number;
  lockstones?: number;
  abyssalPrisms?: number;
  gemDrops?: number;
  gearDungeonId?: 'sun_pyramid' | 'jade_fault_sanctum' | 'obsidian_sunforge_core';
  bossId?: CoopBossId;
  difficulty?: CoopDifficulty;
  maxClearedStageNum?: number;
  clearedStages?: number;
  highRiskClears?: number;
  routeBonusGold?: number;
  routeBonusEssence?: number;
  routeBonusShards?: number;
  rank?: 'S' | 'A' | 'B' | 'C' | 'D';
  lootSummary: string;
}

export interface CoopBossDef {
  id: CoopBossId;
  category: 'gear_dungeon' | 'abyssal_maw' | 'faction_war';
  gearDungeonId?: 'sun_pyramid' | 'jade_fault_sanctum' | 'obsidian_sunforge_core';
  totalStages?: number;
  minibossArchetype?: CoopEnemyArchetype;
  supportedDifficulties?: CoopDifficulty[];
  nyxorFormCode?: 'Base Form' | 'Evo 1' | 'Evo 2';
  continentId: 'earth' | 'water';
  allowExceedActCap?: boolean;
  name: string;
  title: string;
  regionLabel: string;
  element: CoopElement;
  archetype: CoopEnemyArchetype;
  tier: CoopEnemyTier;
  biome: CoopBiome;
  sceneTheme: CoopSceneTheme;
  chaosRiftOverlay: boolean;
  level: number;
  recommendedCp: number;
  attackIntervalSec: number;
  enrageSec: number;
  lootSummary: string;
  stunCheck?: {
    title: string;
    countdownSec: number;
    baseStun: number;
    cooldownSec: number;
  };
  waves: CoopWaveDef[];
}

export const COOP_BOSSES: CoopBossDef[] = [
  {
    id: 'coop_sun_pyramid',
    category: 'gear_dungeon',
    gearDungeonId: 'sun_pyramid',
    totalStages: 8,
    minibossArchetype: 'cenotaph',
    supportedDifficulties: ['normal', 'hard'],
    continentId: 'earth',
    name: 'Pharaoh-Golem Khepri',
    title: 'Great Sun-Stone Pyramid',
    regionLabel: 'Terravora · Gear Dungeon I',
    element: 'Earth',
    archetype: 'golem',
    tier: 'boss',
    biome: 'ruins',
    sceneTheme: 'terravora_petra',
    chaosRiftOverlay: false,
    level: 38,
    recommendedCp: 80000,
    attackIntervalSec: 3.1,
    enrageSec: 185,
    lootSummary: 'Ironvein (Epic) · Solar Oracle / Khepri Phalanx (Legendary · Lv.38–52)',
    waves: [
      {
        waveNumber: 1,
        label: 'Sanctum Honor Guard',
        enemies: [
          {
            name: 'Terracotta Halberdier',
            tier: 'elite',
            archetype: 'sentinel',
            element: 'Earth',
            hpRatio: 0.88,
            atkRatio: 0.84,
            scalesWithDiffFactor: true,
            attackIntervalSec: 3.0,
          },
          {
            name: 'Void-Seam Spellblade',
            tier: 'elite',
            archetype: 'cenotaph',
            element: 'Earth',
            hpRatio: 0.82,
            atkRatio: 0.8,
            scalesWithDiffFactor: true,
            attackIntervalSec: 2.9,
          },
        ],
      },
      {
        waveNumber: 2,
        label: 'Final Sun Pyramid Boss',
        enemies: [
          {
            name: 'Pharaoh-Golem Khepri',
            tier: 'boss',
            archetype: 'golem',
            element: 'Earth',
            hpRatio: 2.65,
            atkRatio: 1.34,
            scalesWithDiffFactor: true,
            isBossUnit: true,
          },
          {
            name: 'Void-Seam Spellblade',
            tier: 'elite',
            archetype: 'cenotaph',
            element: 'Earth',
            hpRatio: 0.72,
            atkRatio: 0.72,
            scalesWithDiffFactor: true,
            attackIntervalSec: 3.1,
          },
          {
            name: 'Clay-Shield Militia',
            tier: 'regular',
            archetype: 'sentinel',
            element: 'Earth',
            hpRatio: 0.4,
            atkRatio: 0.46,
            scalesWithDiffFactor: true,
            attackIntervalSec: 2.7,
          },
        ],
      },
    ],
  },
  {
    id: 'coop_jade_fault',
    category: 'gear_dungeon',
    gearDungeonId: 'jade_fault_sanctum',
    totalStages: 9,
    minibossArchetype: 'golem',
    supportedDifficulties: ['normal', 'hard'],
    continentId: 'earth',
    name: 'Jade-Fault Archon Karyx',
    title: 'Jade Fault Sanctum',
    regionLabel: 'Terravora · Gear Dungeon II',
    element: 'Void',
    archetype: 'cenotaph',
    tier: 'boss',
    biome: 'shrine',
    sceneTheme: 'terravora_ziggurat',
    chaosRiftOverlay: false,
    level: 55,
    recommendedCp: 205000,
    attackIntervalSec: 2.95,
    enrageSec: 195,
    lootSummary: 'Ironvein (Epic) · Verdant Ley-Weaver / Tecton Marshal (Legendary) · Astral-Geode / Slag-Monarch (Mythic Lv.60)',
    waves: [
      {
        waveNumber: 1,
        label: 'Sanctum Honor Guard',
        enemies: [
          {
            name: 'Jade-Plate Enforcer',
            tier: 'elite',
            archetype: 'sentinel',
            element: 'Void',
            hpRatio: 0.88,
            atkRatio: 0.84,
            scalesWithDiffFactor: true,
            attackIntervalSec: 3.0,
          },
          {
            name: 'Obsidian Rift-Cenotaph',
            tier: 'elite',
            archetype: 'cenotaph',
            element: 'Earth',
            hpRatio: 0.82,
            atkRatio: 0.8,
            scalesWithDiffFactor: true,
            attackIntervalSec: 3.0,
          },
        ],
      },
      {
        waveNumber: 2,
        label: 'Final Jade Sanctum Boss',
        enemies: [
          {
            name: 'Jade-Fault Archon Karyx',
            tier: 'boss',
            archetype: 'cenotaph',
            element: 'Void',
            hpRatio: 2.65,
            atkRatio: 1.34,
            scalesWithDiffFactor: true,
            isBossUnit: true,
          },
          {
            name: 'Obsidian Rift-Cenotaph',
            tier: 'elite',
            archetype: 'cenotaph',
            element: 'Void',
            hpRatio: 0.72,
            atkRatio: 0.72,
            scalesWithDiffFactor: true,
            attackIntervalSec: 3.0,
          },
          {
            name: 'Null-Quartz Thrall',
            tier: 'regular',
            archetype: 'sentinel',
            element: 'Earth',
            hpRatio: 0.4,
            atkRatio: 0.46,
            scalesWithDiffFactor: true,
            attackIntervalSec: 2.6,
          },
        ],
      },
    ],
  },
  {
    id: 'coop_sunforge_core',
    category: 'gear_dungeon',
    gearDungeonId: 'obsidian_sunforge_core',
    totalStages: 10,
    minibossArchetype: 'siege',
    supportedDifficulties: ['normal', 'hard', 'insane'],
    continentId: 'earth',
    name: 'Obsidian Sun-Colossus Solkar',
    title: 'Obsidian Sunforge Core',
    regionLabel: 'Terravora · Gear Dungeon III',
    element: 'Ash',
    archetype: 'general',
    tier: 'boss',
    biome: 'ruins',
    sceneTheme: 'terravora_petra',
    chaosRiftOverlay: true,
    level: 68,
    recommendedCp: 315000,
    attackIntervalSec: 2.8,
    enrageSec: 210,
    lootSummary: 'Ironvein (Epic) · Verdant Ley-Weaver / Tecton Marshal (Legendary) · Helion Eclipse / Solkar Colossus (Mythic Lv.75)',
    waves: [
      {
        waveNumber: 1,
        label: 'Sanctum Honor Guard',
        enemies: [
          {
            name: 'Smelter Forgemaster',
            tier: 'elite',
            archetype: 'sentinel',
            element: 'Ash',
            hpRatio: 0.88,
            atkRatio: 0.84,
            scalesWithDiffFactor: true,
            attackIntervalSec: 2.9,
          },
          {
            name: 'Obsidian Rift-Cenotaph',
            tier: 'elite',
            archetype: 'cenotaph',
            element: 'Void',
            hpRatio: 0.82,
            atkRatio: 0.8,
            scalesWithDiffFactor: true,
            attackIntervalSec: 2.95,
          },
        ],
      },
      {
        waveNumber: 2,
        label: 'Final Sunforge Boss',
        enemies: [
          {
            name: 'Obsidian Sun-Colossus Solkar',
            tier: 'boss',
            archetype: 'general',
            element: 'Ash',
            hpRatio: 2.65,
            atkRatio: 1.34,
            scalesWithDiffFactor: true,
            isBossUnit: true,
          },
          {
            name: 'Obsidian Rift-Cenotaph',
            tier: 'elite',
            archetype: 'cenotaph',
            element: 'Ash',
            hpRatio: 0.72,
            atkRatio: 0.72,
            scalesWithDiffFactor: true,
            attackIntervalSec: 3.0,
          },
          {
            name: 'Slag-Cinder Raider',
            tier: 'regular',
            archetype: 'sentinel',
            element: 'Void',
            hpRatio: 0.4,
            atkRatio: 0.46,
            scalesWithDiffFactor: true,
            attackIntervalSec: 2.55,
          },
        ],
      },
    ],
  },
  ...(() => {
    const buildNyxor10Waves = (tier: 1 | 2 | 3): CoopWaveDef[] => {
      const formTag = tier === 3 ? 'Astral' : tier === 2 ? 'Crimson' : 'Veil';
      const houndName =
        tier === 3 ? 'Astral Fang-Hound' : tier === 2 ? 'Crimson Rift-Hound' : 'Umbral Rift-Hound';
      const mageName =
        tier === 3
          ? 'Astral Singularity Weaver'
          : tier === 2
          ? 'Fracture Spell-Weaver'
          : 'Veil Rift-Weaver';
      const titanName =
        tier === 3
          ? 'Sovereign Chaos Colossus'
          : tier === 2
          ? 'Crimson Fracture-Titan'
          : 'Abyssal Chaos Titan';
      const mini5Name =
        tier === 3
          ? 'Nyxor Herald · Eclipse Arbiter'
          : tier === 2
          ? 'Nyxor Herald · Crimson Executioner'
          : 'Nyxor Herald · Veil-Bound Archon';
      const mini9Name =
        tier === 3
          ? 'Throneguard of the Astral Veil'
          : tier === 2
          ? 'Crimson Breach Warden'
          : 'Outer Veil Gatekeeper';
      const proxyName =
        tier === 3
          ? "Nyxor's Proxy · Astral Sovereign (Controlled by Nyxor)"
          : tier === 2
          ? "Nyxor's Proxy · Crimson Vessel (Controlled by Nyxor)"
          : "Nyxor's Proxy · Veil Marionette (Controlled by Nyxor)";
      const proxyArch: CoopEnemyArchetype =
        tier === 3 ? 'proxy_evo2' : tier === 2 ? 'proxy_evo1' : 'proxy_base';
      const atkPace = tier === 3 ? 2.4 : tier === 2 ? 2.55 : 2.7;

      return [
        {
          waveNumber: 1,
          label: `${formTag} Rift Skirmishers`,
          enemies: [
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.36, atkRatio: 0.44, attackIntervalSec: atkPace },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.36, atkRatio: 0.44, attackIntervalSec: atkPace },
            { name: mageName, tier: 'regular', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.38, atkRatio: 0.48, attackIntervalSec: atkPace + 0.1 },
          ],
        },
        {
          waveNumber: 2,
          label: 'Abyssal Pack Advance',
          enemies: [
            { name: mageName, tier: 'elite', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.54, atkRatio: 0.62, attackIntervalSec: atkPace + 0.1 },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.38, atkRatio: 0.46, attackIntervalSec: atkPace },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.38, atkRatio: 0.46, attackIntervalSec: atkPace },
            { name: mageName, tier: 'regular', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.38, atkRatio: 0.48, attackIntervalSec: atkPace + 0.1 },
          ],
        },
        {
          waveNumber: 3,
          label: 'Chaos Phalanx Line',
          enemies: [
            { name: titanName, tier: 'elite', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 0.62, atkRatio: 0.68, attackIntervalSec: atkPace + 0.2 },
            { name: mageName, tier: 'regular', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.4, atkRatio: 0.5, attackIntervalSec: atkPace + 0.1 },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.38, atkRatio: 0.48, attackIntervalSec: atkPace },
          ],
        },
        {
          waveNumber: 4,
          label: 'Fractured Veil Chorus',
          enemies: [
            { name: mageName, tier: 'elite', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.56, atkRatio: 0.66, attackIntervalSec: atkPace + 0.1 },
            { name: mageName, tier: 'elite', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.56, atkRatio: 0.66, attackIntervalSec: atkPace + 0.1 },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.4, atkRatio: 0.48, attackIntervalSec: atkPace },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.4, atkRatio: 0.48, attackIntervalSec: atkPace },
          ],
        },
        {
          waveNumber: 5,
          label: `${formTag} Vanguard Commander`,
          enemies: [
            { name: mini5Name, tier: 'miniboss', archetype: tier === 2 ? 'chaos_juggernaut' : 'chaos_mage', element: 'Chaos', hpRatio: 1.18, atkRatio: 0.96, isBossUnit: true, attackIntervalSec: atkPace + 0.15 },
            { name: titanName, tier: 'elite', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 0.58, atkRatio: 0.64, attackIntervalSec: atkPace + 0.2 },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.4, atkRatio: 0.48, attackIntervalSec: atkPace },
          ],
        },
        {
          waveNumber: 6,
          label: 'Maelstrom Maw Stampede',
          enemies: [
            { name: houndName, tier: 'elite', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.56, atkRatio: 0.68, attackIntervalSec: atkPace - 0.1 },
            { name: houndName, tier: 'elite', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.56, atkRatio: 0.68, attackIntervalSec: atkPace - 0.1 },
            { name: titanName, tier: 'elite', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 0.62, atkRatio: 0.68, attackIntervalSec: atkPace + 0.2 },
          ],
        },
        {
          waveNumber: 7,
          label: 'Obsidian Rift Bastion',
          enemies: [
            { name: titanName, tier: 'elite', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 0.64, atkRatio: 0.72, attackIntervalSec: atkPace + 0.2 },
            { name: titanName, tier: 'elite', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 0.64, atkRatio: 0.72, attackIntervalSec: atkPace + 0.2 },
            { name: mageName, tier: 'elite', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.58, atkRatio: 0.68, attackIntervalSec: atkPace + 0.1 },
          ],
        },
        {
          waveNumber: 8,
          label: 'Nyxor Chosen Cohort',
          enemies: [
            { name: mageName, tier: 'elite', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.6, atkRatio: 0.72, attackIntervalSec: atkPace + 0.1 },
            { name: titanName, tier: 'elite', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 0.66, atkRatio: 0.74, attackIntervalSec: atkPace + 0.2 },
            { name: houndName, tier: 'elite', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.58, atkRatio: 0.7, attackIntervalSec: atkPace - 0.1 },
            { name: houndName, tier: 'regular', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.42, atkRatio: 0.5, attackIntervalSec: atkPace },
          ],
        },
        {
          waveNumber: 9,
          label: 'Sanctum Threshold Guard',
          enemies: [
            { name: mini9Name, tier: 'miniboss', archetype: 'chaos_juggernaut', element: 'Chaos', hpRatio: 1.32, atkRatio: 1.04, isBossUnit: true, attackIntervalSec: atkPace + 0.15 },
            { name: mageName, tier: 'elite', archetype: 'chaos_mage', element: 'Chaos', hpRatio: 0.62, atkRatio: 0.72, attackIntervalSec: atkPace + 0.1 },
            { name: houndName, tier: 'elite', archetype: 'chaos_hound', element: 'Chaos', hpRatio: 0.58, atkRatio: 0.7, attackIntervalSec: atkPace - 0.1 },
          ],
        },
        {
          waveNumber: 10,
          label: `Chaos Descent · Twin Hands of Nyxor (${tier === 3 ? 'Astral' : tier === 2 ? 'Crimson' : 'Base'})`,
          enemies: [
            {
              name: tier === 3 ? 'Left Hand of Nyxor · Astral Clasp' : tier === 2 ? 'Left Hand of Nyxor · Crimson Grip' : 'Left Hand of Nyxor',
              tier: 'overlord',
              archetype: proxyArch,
              element: 'Chaos',
              hpRatio: 1.85,
              atkRatio: 1.18,
              isBossUnit: true,
            },
            {
              name: tier === 3 ? 'Right Hand of Nyxor · Eclipse Blade' : tier === 2 ? 'Right Hand of Nyxor · Crimson Edge' : 'Right Hand of Nyxor',
              tier: 'overlord',
              archetype: proxyArch,
              element: 'Chaos',
              hpRatio: 1.65,
              atkRatio: 1.32,
              isBossUnit: true,
              attackIntervalSec: Math.max(1.8, atkPace - 0.25),
            },
          ],
        },
      ];
    };

    const nyxorBosses: CoopBossDef[] = [
      {
        id: 'coop_nyxor_base',
        category: 'abyssal_maw',
        nyxorFormCode: 'Base Form',
        continentId: 'water',
        allowExceedActCap: true,
        name: 'Twin Hands of Nyxor (Base Form)',
        title: 'Chaos Descent · Base Form',
        regionLabel: 'Chaos Descent · Base Form (10 Waves)',
        element: 'Chaos',
        archetype: 'proxy_base',
        tier: 'overlord',
        biome: 'spire',
        sceneTheme: 'chaos_spire',
        chaosRiftOverlay: true,
        level: 76,
        recommendedCp: 750000,
        attackIntervalSec: 2.7,
        enrageSec: 270,
        lootSummary: '1× Weapon Gem · 3× Abyssal Prisms',
        stunCheck: {
          title: 'ABYSSAL ERASURE',
          countdownSec: 9.5,
          baseStun: 100,
          cooldownSec: 12.0,
        },
        waves: buildNyxor10Waves(1),
      },
      {
        id: 'coop_nyxor_evo1',
        category: 'abyssal_maw',
        nyxorFormCode: 'Evo 1',
        continentId: 'water',
        allowExceedActCap: true,
        name: 'Twin Hands of Nyxor · Crimson (Evo 1)',
        title: 'Chaos Descent · Evo 1',
        regionLabel: 'Chaos Descent · Evo 1 (10 Waves)',
        element: 'Chaos',
        archetype: 'proxy_evo1',
        tier: 'overlord',
        biome: 'spire',
        sceneTheme: 'chaos_spire',
        chaosRiftOverlay: true,
        level: 84,
        recommendedCp: 1000000,
        attackIntervalSec: 2.55,
        enrageSec: 285,
        lootSummary: '2× Weapon Gems · 5× Abyssal Prisms',
        stunCheck: {
          title: 'VEIL ANNIHILATION',
          countdownSec: 8.8,
          baseStun: 115,
          cooldownSec: 10.5,
        },
        waves: buildNyxor10Waves(2),
      },
      {
        id: 'coop_nyxor_evo2',
        category: 'abyssal_maw',
        nyxorFormCode: 'Evo 2',
        continentId: 'water',
        allowExceedActCap: true,
        name: 'Twin Hands of Nyxor · Astral (Evo 2)',
        title: 'Chaos Descent · Evo 2',
        regionLabel: 'Chaos Descent · Evo 2 (10 Waves)',
        element: 'Chaos',
        archetype: 'proxy_evo2',
        tier: 'overlord',
        biome: 'spire',
        sceneTheme: 'chaos_spire',
        chaosRiftOverlay: true,
        level: 92,
        recommendedCp: 1500000,
        attackIntervalSec: 2.4,
        enrageSec: 300,
        lootSummary: '3× Weapon Gems · 8× Abyssal Prisms',
        stunCheck: {
          title: 'COSMIC OBLITERATION',
          countdownSec: 8.0,
          baseStun: 130,
          cooldownSec: 9.5,
        },
        waves: buildNyxor10Waves(3),
      },
    ];
    return nyxorBosses;
  })(),
  {
    id: 'coop_war_pelagos',
    category: 'faction_war',
    supportedDifficulties: ['normal', 'hard', 'insane'],
    continentId: 'water',
    allowExceedActCap: true,
    name: 'Pelagos Siege · Joint Defense',
    title: 'Allied War Front (Act I)',
    regionLabel: 'Pelagos Isles',
    element: 'Water',
    archetype: 'corsair',
    tier: 'boss',
    biome: 'shrine',
    sceneTheme: 'terravora_petra',
    chaosRiftOverlay: false,
    level: 30,
    recommendedCp: 42000,
    attackIntervalSec: 2.35,
    enrageSec: 180,
    lootSummary: 'War Gold, EXP, Star Shards & Siege Renown',
    stunCheck: {
      title: 'SIEGE BREAKER',
      countdownSec: 11,
      baseStun: 120,
      cooldownSec: 22,
    },
    waves: [
      {
        waveNumber: 1,
        label: 'Wave 1 · Vanguard',
        enemies: [
          { name: 'Siege Raider', tier: 'regular', archetype: 'corsair', element: 'Water', hpRatio: 0.72, atkRatio: 0.65 },
          { name: 'Harbor Marksman', tier: 'regular', archetype: 'cenotaph', element: 'Water', hpRatio: 0.62, atkRatio: 0.7 },
        ],
      },
      {
        waveNumber: 2,
        label: 'Wave 2 · Shock Line',
        enemies: [
          { name: 'Shieldbreaker', tier: 'elite', archetype: 'sentinel', element: 'Water', hpRatio: 1.05, atkRatio: 0.85 },
          { name: 'Siege Captain', tier: 'miniboss', archetype: 'general', element: 'Void', hpRatio: 1.55, atkRatio: 1.02 },
        ],
      },
      {
        waveNumber: 3,
        label: 'Wave 3 · Warlord',
        enemies: [
          { name: 'Pelagos Siege Warlord', tier: 'boss', archetype: 'general', element: 'Void', hpRatio: 2.75, atkRatio: 1.32, isBossUnit: true, scalesWithDiffFactor: true },
          { name: 'Banner Guard', tier: 'elite', archetype: 'sentinel', element: 'Water', hpRatio: 0.9, atkRatio: 0.75 },
        ],
      },
    ],
  },
  {
    id: 'coop_war_terravora',
    category: 'faction_war',
    supportedDifficulties: ['normal', 'hard', 'insane'],
    continentId: 'earth',
    allowExceedActCap: true,
    name: 'Terravora Siege · Joint Defense',
    title: 'Allied War Front (Act II)',
    regionLabel: 'Terravora Wastes',
    element: 'Fire',
    archetype: 'sentinel',
    tier: 'boss',
    biome: 'ruins',
    sceneTheme: 'terravora_ziggurat',
    chaosRiftOverlay: true,
    level: 75,
    recommendedCp: 420000,
    attackIntervalSec: 2.2,
    enrageSec: 185,
    lootSummary: 'War Gold, EXP, Star Shards & Mythic Salvage',
    stunCheck: {
      title: 'BASTION HOLD',
      countdownSec: 10.5,
      baseStun: 150,
      cooldownSec: 20,
    },
    waves: [
      {
        waveNumber: 1,
        label: 'Wave 1 · Iron Column',
        enemies: [
          { name: 'Dune Pillager', tier: 'regular', archetype: 'siege', element: 'Fire', hpRatio: 0.82, atkRatio: 0.72 },
          { name: 'Ash Bombardier', tier: 'elite', archetype: 'chaos_mage', element: 'Fire', hpRatio: 0.96, atkRatio: 0.82 },
        ],
      },
      {
        waveNumber: 2,
        label: 'Wave 2 · War Engines',
        enemies: [
          { name: 'Bastion Crusher', tier: 'miniboss', archetype: 'golem', element: 'Earth', hpRatio: 1.68, atkRatio: 1.05 },
          { name: 'Obsidian Halberdier', tier: 'elite', archetype: 'sentinel', element: 'Void', hpRatio: 1.1, atkRatio: 0.88 },
        ],
      },
      {
        waveNumber: 3,
        label: 'Wave 3 · Iron Sovereign',
        enemies: [
          { name: 'Terravora Warlord', tier: 'boss', archetype: 'overlord', element: 'Void', hpRatio: 3.05, atkRatio: 1.4, isBossUnit: true, scalesWithDiffFactor: true },
          { name: 'Cinder Zealot', tier: 'elite', archetype: 'siege', element: 'Fire', hpRatio: 1.0, atkRatio: 0.82 },
        ],
      },
    ],
  },
  {
    id: 'coop_war_aetheris',
    category: 'faction_war',
    supportedDifficulties: ['normal', 'hard', 'insane'],
    continentId: 'water',
    allowExceedActCap: true,
    name: 'Aetheris Siege · Joint Defense',
    title: 'Allied War Front (Act III)',
    regionLabel: 'Aetheris Reach',
    element: 'Air',
    archetype: 'sentinel',
    tier: 'continent_boss',
    biome: 'spire',
    sceneTheme: 'chaos_spire',
    chaosRiftOverlay: true,
    level: 105,
    recommendedCp: 7800000,
    attackIntervalSec: 2.05,
    enrageSec: 190,
    lootSummary: 'War Gold, EXP, Star Shards & Gale Relics',
    stunCheck: {
      title: 'GALE COUNTER',
      countdownSec: 10,
      baseStun: 185,
      cooldownSec: 19,
    },
    waves: [
      {
        waveNumber: 1,
        label: 'Wave 1 · Storm Vanguard',
        enemies: [
          { name: 'Gale Reaver', tier: 'elite', archetype: 'harbinger', element: 'Air', hpRatio: 0.95, atkRatio: 0.82 },
          { name: 'Sky-Rift Sniper', tier: 'elite', archetype: 'chaos_mage', element: 'Void', hpRatio: 0.88, atkRatio: 0.86 },
        ],
      },
      {
        waveNumber: 2,
        label: 'Wave 2 · Archon Cohort',
        enemies: [
          { name: 'Storm-Guard Archon', tier: 'miniboss', archetype: 'sentinel', element: 'Air', hpRatio: 1.75, atkRatio: 1.08 },
          { name: 'Void Inquisitor', tier: 'elite', archetype: 'general', element: 'Void', hpRatio: 1.15, atkRatio: 0.9 },
        ],
      },
      {
        waveNumber: 3,
        label: 'Wave 3 · Gale Warlord',
        enemies: [
          { name: 'Aetheris Siege Overlord', tier: 'continent_boss', archetype: 'overlord', element: 'Chaos', hpRatio: 3.15, atkRatio: 1.38, isBossUnit: true, scalesWithDiffFactor: true },
          { name: 'Tempest Herald', tier: 'elite', archetype: 'chaos_mage', element: 'Air', hpRatio: 1.02, atkRatio: 0.82 },
        ],
      },
    ],
  },
];

export const COOP_BOSS_MAP: Record<CoopBossId, CoopBossDef> = {
  coop_sun_pyramid: COOP_BOSSES[0],
  coop_jade_fault: COOP_BOSSES[1],
  coop_sunforge_core: COOP_BOSSES[2],
  coop_nyxor_base: COOP_BOSSES[3],
  coop_nyxor_evo1: COOP_BOSSES[4],
  coop_nyxor_evo2: COOP_BOSSES[5],
  coop_war_pelagos: COOP_BOSSES[6],
  coop_war_terravora: COOP_BOSSES[7],
  coop_war_aetheris: COOP_BOSSES[8],
};

export const LEGACY_COOP_BOSS_MAP: Record<string, CoopBossId> = {
  pelagos_valkor: 'coop_sun_pyramid',
  terravora_bramok: 'coop_jade_fault',
  terravora_abyssal: 'coop_sunforge_core',
};

/**
 * Internal hidden multiplayer scaling so 2–4 player squads face slightly stronger enemies,
 * while never showing scaling labels or multipliers in the UI and preserving solo Power & Loot.
 */
const HIDDEN_PARTY_MODIFIERS: Record<
  1 | 2 | 3 | 4,
  { hp: number; atk: number; def: number; stun: number }
> = {
  1: { hp: 1.0, atk: 1.0, def: 1.0, stun: 1.0 },
  2: { hp: 1.38, atk: 1.08, def: 1.05, stun: 1.45 },
  3: { hp: 1.72, atk: 1.15, def: 1.09, stun: 1.85 },
  4: { hp: 2.05, atk: 1.22, def: 1.13, stun: 2.25 },
};

/**
 * Multi-player raid baseline for Chaos Descent (Twin Hands of Nyxor).
 * Solo players face the full raid boss rather than a nerfed 1-player version,
 * while 2–4 player squads scale gently so team roles (tank/healer/DPS) shine.
 */
const ABYSSAL_MAW_PARTY_MODIFIERS: Record<
  1 | 2 | 3 | 4,
  { hp: number; atk: number; def: number; stun: number }
> = {
  1: { hp: 1.0, atk: 1.0, def: 1.0, stun: 1.0 },
  2: { hp: 1.15, atk: 1.04, def: 1.03, stun: 1.15 },
  3: { hp: 1.28, atk: 1.06, def: 1.05, stun: 1.28 },
  4: { hp: 1.42, atk: 1.09, def: 1.08, stun: 1.42 },
};

export function getChaosDescentRaidScale(
  tier: number,
  isBossUnit: boolean
): { hp: number; atk: number; def: number; stun: number } {
  const t = Math.max(1, Math.min(3, Math.round(tier)));
  if (isBossUnit) {
    if (t === 1) return { hp: 2.35, atk: 1.48, def: 1.45, stun: 1.4 };
    if (t === 2) return { hp: 2.85, atk: 1.72, def: 1.65, stun: 1.65 };
    return { hp: 3.45, atk: 1.98, def: 1.85, stun: 1.95 };
  }
  if (t === 1) return { hp: 2.45, atk: 1.55, def: 1.5, stun: 1.0 };
  if (t === 2) return { hp: 3.05, atk: 1.82, def: 1.72, stun: 1.0 };
  return { hp: 3.75, atk: 2.12, def: 1.95, stun: 1.0 };
}

export function getChaosDescentTierForBossId(bossId: CoopBossId): number {
  if (bossId === 'coop_nyxor_evo2') return 3;
  if (bossId === 'coop_nyxor_evo1') return 2;
  return 1;
}

const DUNGEON_COOP_DIFFICULTY_PROFILES: Partial<
  Record<
    CoopBossId,
    Record<
      CoopDifficulty,
      {
        label: string;
        bossName: string;
        level: number;
        recommendedCp: number;
        diffScale: number;
      }
    >
  >
> = {
  coop_sun_pyramid: {
    normal: {
      label: 'Normal',
      bossName: 'Pharaoh-Golem Khepri',
      level: 38,
      recommendedCp: 80000,
      diffScale: 1.08,
    },
    hard: {
      label: 'Hard',
      bossName: 'Pharaoh-Golem Khepri, Awakened',
      level: 48,
      recommendedCp: 135000,
      diffScale: 1.16,
    },
    insane: {
      label: 'Hard',
      bossName: 'Pharaoh-Golem Khepri, Awakened',
      level: 48,
      recommendedCp: 135000,
      diffScale: 1.16,
    },
  },
  coop_jade_fault: {
    normal: {
      label: 'Normal',
      bossName: 'Jade-Fault Archon Karyx',
      level: 55,
      recommendedCp: 205000,
      diffScale: 1.08,
    },
    hard: {
      label: 'Hard',
      bossName: 'Jade-Fault Archon Karyx, Void-Shattered',
      level: 64,
      recommendedCp: 260000,
      diffScale: 1.16,
    },
    insane: {
      label: 'Hard',
      bossName: 'Jade-Fault Archon Karyx, Void-Shattered',
      level: 64,
      recommendedCp: 260000,
      diffScale: 1.16,
    },
  },
  coop_sunforge_core: {
    normal: {
      label: 'Normal',
      bossName: 'Obsidian Sun-Colossus Solkar',
      level: 68,
      recommendedCp: 315000,
      diffScale: 1.08,
    },
    hard: {
      label: 'Hard',
      bossName: 'Solkar, Solar Forge-Tyrant',
      level: 72,
      recommendedCp: 370000,
      diffScale: 1.16,
    },
    insane: {
      label: 'Insane',
      bossName: 'Solkar, Sovereign of the Sunforge (Insane)',
      level: 75,
      recommendedCp: 450000,
      diffScale: 1.26,
    },
  },
};

export function resolveCoopDifficulty(boss: CoopBossDef, raw?: unknown): CoopDifficulty {
  if (boss.category !== 'gear_dungeon') return 'normal';
  const supported = boss.supportedDifficulties ?? ['normal'];
  if (raw === 'insane' && supported.includes('insane')) return 'insane';
  if ((raw === 'hard' || raw === 'insane') && supported.includes('hard')) return 'hard';
  return 'normal';
}

export function getCoopDifficultyScaling(boss: CoopBossDef, rawDifficulty: CoopDifficulty = 'normal') {
  const diff = resolveCoopDifficulty(boss, rawDifficulty);
  const preset = DUNGEON_COOP_DIFFICULTY_PROFILES[boss.id]?.[diff];
  if (preset) {
    return {
      difficulty: diff,
      label: preset.label,
      bossName: preset.bossName,
      level: preset.level,
      recommendedCp: preset.recommendedCp,
      diffScale: preset.diffScale,
    };
  }
  return {
    difficulty: diff,
    label: boss.nyxorFormCode ?? 'Normal',
    bossName: boss.name,
    level: boss.level,
    recommendedCp: boss.recommendedCp,
    diffScale: 1.0,
  };
}

function getSoloBaselinePowerForLevel(enemyLevel: number): number {
  const lv = Math.max(1, enemyLevel);
  if (lv <= 10) return Math.round(250 + Math.pow((lv - 1) / 9, 1.35) * 2550);
  if (lv <= 30) return Math.round(2800 + Math.pow((lv - 10) / 20, 1.25) * 29200);
  if (lv <= 75) return Math.round(40000 + Math.pow((lv - 30) / 45, 1.15) * 310000);
  return Math.round(350000 + (lv - 75) * 8500);
}

function getSoloHardcoreScale(enemyLevel: number): { hp: number; atk: number; def: number } {
  const lv = Math.max(1, enemyLevel);
  if (lv <= 6) {
    const p = (lv - 1) / 5;
    return { hp: 1.5 + p * 0.45, atk: 1.35 + p * 0.35, def: 1.25 + p * 0.3 };
  }
  if (lv <= 30) {
    const p = (lv - 6) / 24;
    return { hp: 1.95 + p * 0.45, atk: 1.7 + p * 0.4, def: 1.55 + p * 0.35 };
  }
  if (lv <= 75) {
    const p = (lv - 30) / 45;
    return { hp: 2.4 + p * 0.4, atk: 2.1 + p * 0.2, def: 1.9 + p * 0.2 };
  }
  return { hp: 2.4, atk: 2.0, def: 1.9 };
}

function getSoloRegularEncounterStats(
  enemyLevel: number,
  recommendedCp: number
): { hp: number; atk: number; def: number } {
  const lv = Math.max(1, enemyLevel);
  const effectivePower = Math.max(250, recommendedCp > 0 ? recommendedCp : getSoloBaselinePowerForLevel(lv));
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
  const hc = getSoloHardcoreScale(lv);
  return {
    hp: Math.round(baseHp * hc.hp),
    atk: Math.round(baseAtk * hc.atk),
    def: Math.round(baseDef * hc.def),
  };
}

function getSoloEnemyStatsForLevel(
  enemyLevel: number,
  tier: CoopEnemyTier
): { hp: number; atk: number; def: number } {
  const lv = Math.max(1, enemyLevel);
  const basePower = getSoloBaselinePowerForLevel(lv);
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
  const hc = getSoloHardcoreScale(lv);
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

function getSoloArmorAndShieldRatios(
  tier: CoopEnemyTier,
  archetype: CoopEnemyArchetype
): { armorRatio: number; shieldRatio: number } {
  const alwaysArmored =
    archetype === 'siege' ||
    archetype === 'general' ||
    archetype === 'cenotaph' ||
    archetype === 'golem' ||
    archetype === 'sentinel' ||
    archetype === 'chaos_juggernaut' ||
    archetype === 'proxy_base' ||
    archetype === 'proxy_evo1' ||
    archetype === 'proxy_evo2';
  const armorRatio = !alwaysArmored
    ? 0
    : archetype === 'proxy_evo2'
    ? 0.6
    : archetype === 'proxy_evo1'
    ? 0.52
    : tier === 'overlord'
    ? 0.55
    : tier === 'boss' || tier === 'continent_boss'
    ? 0.45
    : tier === 'miniboss'
    ? 0.36
    : tier === 'elite'
    ? 0.28
    : 0.22;

  const casterArch =
    archetype === 'harbinger' ||
    archetype === 'overlord' ||
    archetype === 'chaos_mage' ||
    archetype === 'proxy_base' ||
    archetype === 'proxy_evo1' ||
    archetype === 'proxy_evo2';
  const hasElemShield =
    tier === 'continent_boss' ||
    tier === 'overlord' ||
    (tier === 'boss' && casterArch) ||
    (tier === 'miniboss' && casterArch) ||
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

  return { armorRatio, shieldRatio };
}

export interface ComputedCoopWaveUnit {
  name: string;
  tier: CoopEnemyTier;
  archetype: CoopEnemyArchetype;
  element: CoopElement;
  maxHp: number;
  atk: number;
  baseDef: number;
  maxArmor: number;
  maxShield: number;
  shieldElement?: CoopElement;
  attackIntervalSec: number;
  isBossUnit: boolean;
}

export function buildCoopWaveUnits(
  boss: CoopBossDef,
  waveIndex: number,
  difficulty: CoopDifficulty = 'normal',
  partySize = 1
): ComputedCoopWaveUnit[] {
  const diffScaleInfo = getCoopDifficultyScaling(boss, difficulty);
  const waveDef = boss.waves[waveIndex] ?? boss.waves[boss.waves.length - 1];
  const baseStage = getSoloRegularEncounterStats(diffScaleInfo.level, diffScaleInfo.recommendedCp);
  const clampedParty = Math.max(1, Math.min(4, Math.round(partySize))) as 1 | 2 | 3 | 4;
  const hiddenParty = HIDDEN_PARTY_MODIFIERS[clampedParty];
  const isEarth = boss.continentId === 'earth';
  const earthPressure = isEarth ? 1.15 : 1.0;
  const earthDefPressure = isEarth ? 1.1 : 1.0;
  const allowExceedActCap = Boolean(boss.allowExceedActCap || diffScaleInfo.difficulty === 'insane');

  const resolvedMainElement: CoopElement =
    boss.category === 'gear_dungeon'
      ? diffScaleInfo.difficulty === 'insane'
        ? 'Chaos'
        : diffScaleInfo.difficulty === 'hard' && boss.id !== 'coop_sun_pyramid'
        ? 'Void'
        : boss.element
      : boss.element;

  return waveDef.enemies.map((tpl) => {
    const tierOffset =
      tpl.tier === 'elite'
        ? 1
        : tpl.tier === 'miniboss'
        ? 2
        : tpl.tier === 'boss'
        ? 3
        : tpl.tier === 'continent_boss' || tpl.tier === 'overlord'
        ? 5
        : 0;
    const rawLevel = diffScaleInfo.level + tierOffset;
    const unitLevel = allowExceedActCap
      ? rawLevel
      : Math.min(Math.max(diffScaleInfo.level, isEarth ? 75 : 30), rawLevel);
    const tierStats = getSoloEnemyStatsForLevel(unitLevel, tpl.tier);

    const diffMult = tpl.scalesWithDiffFactor ? diffScaleInfo.diffScale : 1.0;
    const bpHpMult = tpl.hpRatio * diffMult;
    const bpAtkMult = tpl.atkRatio * diffMult;

    const isAbyssalMaw = boss.category === 'abyssal_maw';
    const isRaidBoss =
      Boolean(tpl.isBossUnit) ||
      tpl.tier === 'miniboss' ||
      tpl.tier === 'boss' ||
      tpl.tier === 'continent_boss' ||
      tpl.tier === 'overlord';
    const raidScale = isAbyssalMaw
      ? getChaosDescentRaidScale(getChaosDescentTierForBossId(boss.id), isRaidBoss)
      : { hp: 1.0, atk: 1.0, def: 1.0, stun: 1.0 };
    const partyMod = isAbyssalMaw ? ABYSSAL_MAW_PARTY_MODIFIERS[clampedParty] : hiddenParty;

    const soloHp = Math.max(18, Math.round(baseStage.hp * bpHpMult * earthPressure * raidScale.hp));
    const soloAtk = Math.max(4, Math.round(baseStage.atk * bpAtkMult * earthPressure * raidScale.atk));
    const soloDef = Math.max(
      3,
      Math.round(
        Math.max(tierStats.def, soloAtk * 0.78) *
          (0.85 + Math.min(0.4, bpAtkMult * 0.22)) *
          earthDefPressure *
          raidScale.def
      )
    );

    const kitRatios = getSoloArmorAndShieldRatios(tpl.tier, tpl.archetype);
    const armorRatio = tpl.armorRatio ?? kitRatios.armorRatio;
    const shieldRatio = tpl.shieldRatio ?? kitRatios.shieldRatio;

    const wlTier = getEffectiveWorldLevel(Math.max(1, diffScaleInfo.level));
    const wlScale =
      boss.category === 'faction_war'
        ? getHiddenWorldLevelScaling(
            wlTier,
            'war',
            diffScaleInfo.recommendedCp,
            diffScaleInfo.level
          )
        : { hpMult: 1, atkMult: 1, defMult: 1 };
    const maxHp = Math.max(1200, Math.round(soloHp * partyMod.hp * wlScale.hpMult));
    const atk = Math.max(400, Math.round(soloAtk * partyMod.atk * wlScale.atkMult));
    const baseDef = Math.max(200, Math.round(soloDef * partyMod.def * wlScale.defMult));
    const maxArmor = armorRatio > 0 ? Math.max(10, Math.round(maxHp * armorRatio)) : 0;
    const maxShield = shieldRatio > 0 ? Math.max(10, Math.round(maxHp * shieldRatio)) : 0;

    const displayName =
      tpl.isBossUnit && boss.category === 'gear_dungeon' ? diffScaleInfo.bossName : tpl.name;
    const unitElement =
      tpl.isBossUnit && boss.category === 'gear_dungeon' ? resolvedMainElement : tpl.element;

    return {
      name: displayName,
      tier: tpl.tier,
      archetype: tpl.archetype,
      element: unitElement,
      maxHp,
      atk,
      baseDef,
      maxArmor,
      maxShield,
      shieldElement: maxShield > 0 ? tpl.shieldElement ?? unitElement : undefined,
      attackIntervalSec: tpl.attackIntervalSec ?? boss.attackIntervalSec,
      isBossUnit: Boolean(tpl.isBossUnit),
    };
  });
}

export function getSoloBossDisplayStats(
  boss: CoopBossDef,
  difficulty: CoopDifficulty = 'normal'
): { level: number; recommendedCp: number; hp: number; atk: number; def: number } {
  const diffScaleInfo = getCoopDifficultyScaling(boss, difficulty);
  const finalWaveIdx = boss.waves.length - 1;
  const soloUnits = buildCoopWaveUnits(boss, finalWaveIdx, diffScaleInfo.difficulty, 1);
  const bossUnit = soloUnits.find((u) => u.isBossUnit) ?? soloUnits[0];
  return {
    level: diffScaleInfo.level,
    recommendedCp: diffScaleInfo.recommendedCp,
    hp: bossUnit?.maxHp ?? 100000,
    atk: bossUnit?.atk ?? 5000,
    def: bossUnit?.baseDef ?? 4000,
  };
}

export function getScaledBossStun(boss: CoopBossDef, partySize: number): number {
  const base = boss.stunCheck?.baseStun ?? 100;
  const clamped = Math.max(1, Math.min(4, Math.round(partySize))) as 1 | 2 | 3 | 4;
  if (boss.category === 'abyssal_maw') {
    const raid = getChaosDescentRaidScale(getChaosDescentTierForBossId(boss.id), true);
    return Math.round(base * raid.stun * ABYSSAL_MAW_PARTY_MODIFIERS[clamped].stun);
  }
  return Math.round(base * HIDDEN_PARTY_MODIFIERS[clamped].stun);
}

export type CoopDungeonRank = 'S' | 'A' | 'B' | 'C' | 'D';

export type CoopDungeonNodeKind =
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

export type CoopDungeonRiskLabel =
  | 'Standard'
  | 'High Risk'
  | 'Tactical'
  | '1st Mini-Boss'
  | '2nd Mini-Boss'
  | 'Final Boss';

export interface CoopDungeonRelicDef {
  id: 'shatter_edge' | 'solar_prism' | 'glacial_ward' | 'luminous_core' | 'bossbane_sigil' | 'vampiric_rune';
  name: string;
  desc: string;
  tag: string;
  color: string;
  atkPct?: number;
  defPct?: number;
  maxHpPct?: number;
  critRate?: number;
  critDmg?: number;
  lightGainPct?: number;
  bossDmgPct?: number;
  postBattleHealPct?: number;
}

export const COOP_DUNGEON_RELICS: CoopDungeonRelicDef[] = [
  {
    id: 'shatter_edge',
    name: 'Shatter Edge',
    desc: '+18% Hero ATK for the rest of this dungeon run.',
    tag: 'Offense',
    color: '#F97316',
    atkPct: 18,
  },
  {
    id: 'solar_prism',
    name: 'Solar Prism',
    desc: '+12% Crit Rate and +25% Crit DMG.',
    tag: 'Precision',
    color: '#FBBF24',
    critRate: 12,
    critDmg: 25,
  },
  {
    id: 'glacial_ward',
    name: 'Glacial Ward',
    desc: '+22% DEF and +18% Max HP.',
    tag: 'Defense',
    color: '#38BDF8',
    defPct: 22,
    maxHpPct: 18,
  },
  {
    id: 'luminous_core',
    name: 'Luminous Core',
    desc: '+40% Light Charge gain on Strikes, Skills & Guard.',
    tag: 'Ultimate',
    color: '#FACC15',
    lightGainPct: 40,
  },
  {
    id: 'bossbane_sigil',
    name: 'Bossbane Sigil',
    desc: '+28% Damage dealt against Mini-Bosses and Bosses.',
    tag: 'Slayer',
    color: '#F43F5E',
    bossDmgPct: 28,
  },
  {
    id: 'vampiric_rune',
    name: 'Vitality Conduit',
    desc: 'Recover +14% Max HP after clearing each stage.',
    tag: 'Sustain',
    color: '#34D399',
    postBattleHealPct: 14,
  },
];

export interface CoopDungeonNodeSnapshot {
  id: string;
  stageNum: number;
  lane: 'center' | 'top' | 'bottom';
  kind: CoopDungeonNodeKind;
  title: string;
  subtitle: string;
  riskLabel: CoopDungeonRiskLabel;
  healPctOnEnter?: number;
  lightBonusOnEnter?: number;
  offersRelicChoice?: boolean;
  recommendedBossDebuffPct?: number;
  bonusGold: number;
  bonusEssence: number;
  bonusShards: number;
  nextNodeIds: string[];
  waveCount: number;
}

export interface CoopDungeonNodeDef extends CoopDungeonNodeSnapshot {
  waves: CoopWaveDef[];
}

export interface CoopDungeonRankBreakdown {
  rank: CoopDungeonRank;
  title: string;
  color: string;
  requirementLabel: string;
  resourceMult: number;
}

export interface CoopDungeonStateSnapshot {
  totalStages: number;
  currentStageNum: number;
  maxClearedStageNum: number;
  nodes: CoopDungeonNodeSnapshot[];
  clearedNodeIds: string[];
  availableNodeIds: string[];
  activeNodeId: string | null;
  nodeVotes: Record<string, string>;
  bossHpScale: number;
  highRiskClears: number;
  routeBonusGold: number;
  routeBonusEssence: number;
  routeBonusShards: number;
  relicChoicesByPlayer: Record<string, CoopDungeonRelicDef[]>;
  pickedRelicIdsByPlayer: Record<string, string[]>;
  phaseDeadlineAt?: number | null;
  revivesCount: number;
  rankBreakdown: CoopDungeonRankBreakdown | null;
}

interface CoopDungeonRatingRow {
  rank: CoopDungeonRank;
  minClearedStage: number;
  requirementLabel: string;
  title: string;
  color: string;
  resourceMult: number;
}

export function getCoopDungeonRatingTable(
  bossId: CoopBossId,
  difficulty: CoopDifficulty
): CoopDungeonRatingRow[] {
  const isHard = difficulty === 'hard';
  const isInsane = difficulty === 'insane';

  if (bossId === 'coop_sun_pyramid') {
    return [
      { rank: 'S', minClearedStage: 8, requirementLabel: 'Full Clear (Stage 8 Boss)', title: 'Solar Pyramid Sovereign', color: '#FBBF24', resourceMult: isHard ? 1.65 : 1.5 },
      { rank: 'A', minClearedStage: 7, requirementLabel: '2nd Mini-Boss (Stage 7)', title: 'Sun-Stone Pathfinder', color: '#C084FC', resourceMult: isHard ? 1.35 : 1.25 },
      { rank: 'B', minClearedStage: 4, requirementLabel: '1st Mini-Boss (Stage 4)', title: 'Pyramid Delver', color: '#38BDF8', resourceMult: isHard ? 1.15 : 1.0 },
      { rank: 'C', minClearedStage: 3, requirementLabel: 'Inner Chamber (Stage 3)', title: 'Tomb Raider', color: '#34D399', resourceMult: isHard ? 0.9 : 0.85 },
      { rank: 'D', minClearedStage: 1, requirementLabel: 'Causeway (Stages 1–2)', title: 'Sandstorm Survivor', color: '#94A3B8', resourceMult: isHard ? 0.75 : 0.7 },
    ];
  }

  if (bossId === 'coop_jade_fault') {
    return [
      { rank: 'S', minClearedStage: 9, requirementLabel: 'Full Clear (Stage 9 Boss)', title: 'Sanctum Geode Sovereign', color: '#FBBF24', resourceMult: isHard ? 1.7 : 1.5 },
      { rank: 'A', minClearedStage: 8, requirementLabel: '2nd Mini-Boss (Stage 8)', title: 'Jade Fault Breaker', color: '#C084FC', resourceMult: isHard ? 1.4 : 1.25 },
      { rank: 'B', minClearedStage: 4, requirementLabel: '1st Mini-Boss (Stage 4)', title: 'Crystal Vault Seeker', color: '#38BDF8', resourceMult: isHard ? 1.15 : 1.0 },
      { rank: 'C', minClearedStage: 3, requirementLabel: 'Fault Gallery (Stage 3)', title: 'Rift Explorer', color: '#34D399', resourceMult: isHard ? 0.92 : 0.85 },
      { rank: 'D', minClearedStage: 1, requirementLabel: 'Rift Threshold (Stages 1–2)', title: 'Fault Survivor', color: '#94A3B8', resourceMult: isHard ? 0.75 : 0.7 },
    ];
  }

  return [
    { rank: 'S', minClearedStage: 10, requirementLabel: 'Full Clear (Stage 10 Boss)', title: isInsane ? 'Sunforged Mythic Sovereign' : 'Obsidian Forge Conqueror', color: isInsane ? '#F43F5E' : '#FBBF24', resourceMult: isInsane ? 2.15 : isHard ? 1.75 : 1.55 },
    { rank: 'A', minClearedStage: 9, requirementLabel: '2nd Mini-Boss (Stage 9)', title: isInsane ? 'Insane Caldera Champion' : 'Sunforge Vanguard', color: '#C084FC', resourceMult: isInsane ? 1.75 : isHard ? 1.45 : 1.28 },
    { rank: 'B', minClearedStage: 4, requirementLabel: '1st Mini-Boss (Stage 4)', title: 'Basalt Core Delver', color: '#38BDF8', resourceMult: isInsane ? 1.45 : isHard ? 1.2 : 1.05 },
    { rank: 'C', minClearedStage: 3, requirementLabel: 'Inner Foundry (Stage 3)', title: 'Caldera Raider', color: '#34D399', resourceMult: isInsane ? 1.2 : isHard ? 0.95 : 0.88 },
    { rank: 'D', minClearedStage: 1, requirementLabel: 'Caldera Gate (Stages 1–2)', title: 'Cinder Survivor', color: '#94A3B8', resourceMult: isInsane ? 0.95 : isHard ? 0.78 : 0.72 },
  ];
}

export function evaluateCoopDungeonRank(
  bossId: CoopBossId,
  difficulty: CoopDifficulty,
  maxClearedStageNum: number
): CoopDungeonRankBreakdown {
  const table = getCoopDungeonRatingTable(bossId, difficulty);
  const row = table.find((r) => maxClearedStageNum >= r.minClearedStage) ?? table[table.length - 1];
  return {
    rank: row.rank,
    title: row.title,
    color: row.color,
    requirementLabel: row.requirementLabel,
    resourceMult: row.resourceMult,
  };
}

export function buildCoopDungeonNodes(
  bossId: CoopBossId,
  rawDifficulty: CoopDifficulty = 'normal'
): CoopDungeonNodeDef[] {
  const boss = COOP_BOSS_MAP[bossId] ?? COOP_BOSSES[0];
  if (boss.category !== 'gear_dungeon') return [];
  const diffInfo = getCoopDifficultyScaling(boss, rawDifficulty);
  const diff = diffInfo.difficulty;
  const totalStages = boss.totalStages ?? 8;
  const isHard = diff === 'hard';
  const isInsane = diff === 'insane';

  const roster: Record<
    'coop_sun_pyramid' | 'coop_jade_fault' | 'coop_sunforge_core',
    {
      regA: string;
      regB: string;
      eliteA: string;
      eliteB: string;
      mini1: string;
      mini2A: string;
      mini2B: string;
      miniArch: CoopEnemyArchetype;
      mainEl: CoopElement;
      secEl: CoopElement;
      entryTitle: string;
      entrySub: string;
      branchTitles: Array<[string, string, string]>;
    }
  > = {
    coop_sun_pyramid: {
      regA: 'Clay-Shield Militia',
      regB: 'Void-Dust Stalker',
      eliteA: 'Terracotta Halberdier',
      eliteB: 'Void-Seam Spellblade',
      mini1: 'Dune-Reaver',
      mini2A: 'Gatehouse Colossus',
      mini2B: 'Gorge Warden',
      miniArch: 'cenotaph',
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
    coop_jade_fault: {
      regA: 'Null-Quartz Thrall',
      regB: 'Rift-Fissure Acolyte',
      eliteA: 'Jade-Plate Enforcer',
      eliteB: 'Obsidian Rift-Cenotaph',
      mini1: 'Blight-Root Colossal',
      mini2A: 'Quarry Lord',
      mini2B: 'Granite Siege-Drummer',
      miniArch: 'golem',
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
    coop_sunforge_core: {
      regA: 'Slag-Cinder Raider',
      regB: 'Abyssal Shale-Hound',
      eliteA: 'Smelter Forgemaster',
      eliteB: 'Obsidian Rift-Cenotaph',
      mini1: 'Smelter Commander',
      mini2A: 'Sunforge Archon',
      mini2B: 'Quarry Lord',
      miniArch: 'siege',
      mainEl: isInsane ? 'Chaos' : 'Ash',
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
  };

  const r = roster[boss.id as 'coop_sun_pyramid' | 'coop_jade_fault' | 'coop_sunforge_core'] ?? roster.coop_sun_pyramid;
  const goldBase = Math.round(diffInfo.recommendedCp / 700);
  const essBase = isInsane ? 9 : isHard ? 6 : 4;
  const nodes: CoopDungeonNodeDef[] = [];

  const getNextTargets = (stageNum: number): string[] => {
    if (stageNum === 4) return ['n5_top', 'n5_mid', 'n5_bot'];
    if (stageNum === totalStages - 2) return [`n${totalStages - 1}_mb_a`, `n${totalStages - 1}_mb_b`];
    if (stageNum === totalStages - 1) return [`n${totalStages}_boss`];
    if (stageNum === 3) return ['n4_miniboss'];
    return [`n${stageNum + 1}_top`, `n${stageNum + 1}_mid`, `n${stageNum + 1}_bot`];
  };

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
    waveCount: 2,
    waves: [
      {
        waveNumber: 1,
        label: 'Outer Sentries',
        enemies: [
          { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpRatio: 0.42, atkRatio: 0.45, scalesWithDiffFactor: true, attackIntervalSec: 2.8 },
          { name: r.regB, tier: 'regular', archetype: 'beast', element: r.mainEl, hpRatio: 0.38, atkRatio: 0.43, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
        ],
      },
      {
        waveNumber: 2,
        label: 'Gatekeeper Captain',
        enemies: [
          { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpRatio: 0.72, atkRatio: 0.72, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
          { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpRatio: 0.38, atkRatio: 0.42, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
        ],
      },
    ],
  });

  let branchIdx = 0;
  for (let st = 2; st <= totalStages - 2; st++) {
    if (st === 4) {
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
        waveCount: 2,
        waves: [
          {
            waveNumber: 1,
            label: 'Sanctum Escort',
            enemies: [
              { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpRatio: 0.8, atkRatio: 0.78, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
              { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpRatio: 0.42, atkRatio: 0.46, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
            ],
          },
          {
            waveNumber: 2,
            label: '1st Mini-Boss',
            enemies: [
              { name: r.mini1, tier: 'miniboss', archetype: r.miniArch, element: r.mainEl, hpRatio: 1.9, atkRatio: 1.12, scalesWithDiffFactor: true, isBossUnit: true, attackIntervalSec: 2.85 },
              { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpRatio: 0.64, atkRatio: 0.68, scalesWithDiffFactor: true, attackIntervalSec: 3.0 },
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
      waveCount: 2,
      waves: [
        {
          waveNumber: 1,
          label: 'High-Risk Vanguard',
          enemies: [
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpRatio: 0.82 * stageMult, atkRatio: 0.78, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
            { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpRatio: 0.42, atkRatio: 0.46, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
          ],
        },
        {
          waveNumber: 2,
          label: 'Armored Elite Squad',
          enemies: [
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpRatio: 0.88 * stageMult, atkRatio: 0.82, scalesWithDiffFactor: true, attackIntervalSec: 2.95 },
            { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpRatio: 0.4, atkRatio: 0.46, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
          ],
        },
      ],
    });

    nodes.push({
      id: `n${st}_mid`,
      stageNum: st,
      lane: 'center',
      kind: st % 2 === 0 ? 'cache' : 'vault',
      title: titles[1],
      subtitle: 'Balanced Route · Claim a Relic Boon & +30% Light Charge.',
      riskLabel: 'Standard',
      lightBonusOnEnter: 30,
      offersRelicChoice: true,
      bonusGold: Math.round(goldBase * 1.05 * stageMult),
      bonusEssence: essBase + 2,
      bonusShards: 2,
      nextNodeIds: nextIds,
      waveCount: 1,
      waves: [
        {
          waveNumber: 1,
          label: 'Vault Guardians',
          enemies: [
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpRatio: 0.78 * stageMult, atkRatio: 0.74, scalesWithDiffFactor: true, attackIntervalSec: 2.95 },
            { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpRatio: 0.4, atkRatio: 0.44, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
            { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpRatio: 0.36, atkRatio: 0.42, scalesWithDiffFactor: true, attackIntervalSec: 2.65 },
          ],
        },
      ],
    });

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
      waveCount: 1,
      waves: [
        {
          waveNumber: 1,
          label: 'Sanctuary Patrol',
          enemies: [
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.secEl, hpRatio: 0.72 * stageMult, atkRatio: 0.7, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
            { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpRatio: 0.38, atkRatio: 0.42, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
          ],
        },
      ],
    });
  }

  const mbStage = totalStages - 1;
  nodes.push(
    {
      id: `n${mbStage}_mb_a`,
      stageNum: mbStage,
      lane: 'top',
      kind: 'miniboss',
      title: r.mini2A,
      subtitle: '2nd Mini-Boss · Clear for Rank A & Weaken Boss (-15% HP).',
      riskLabel: '2nd Mini-Boss',
      recommendedBossDebuffPct: 15,
      bonusGold: Math.round(goldBase * 1.65),
      bonusEssence: essBase + 4,
      bonusShards: isInsane ? 6 : 4,
      nextNodeIds: [`n${totalStages}_boss`],
      waveCount: 2,
      waves: [
        {
          waveNumber: 1,
          label: 'Inner Citadel Vanguard',
          enemies: [
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpRatio: 0.9, atkRatio: 0.85, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpRatio: 0.82, atkRatio: 0.8, scalesWithDiffFactor: true, attackIntervalSec: 2.95 },
          ],
        },
        {
          waveNumber: 2,
          label: '2nd Mini-Boss',
          enemies: [
            { name: r.mini2A, tier: 'miniboss', archetype: r.miniArch, element: r.mainEl, hpRatio: 2.15, atkRatio: 1.2, scalesWithDiffFactor: true, isBossUnit: true, attackIntervalSec: 2.8 },
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpRatio: 0.72, atkRatio: 0.74, scalesWithDiffFactor: true, attackIntervalSec: 2.95 },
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
      waveCount: 2,
      waves: [
        {
          waveNumber: 1,
          label: 'Chamber Wardens',
          enemies: [
            { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpRatio: 0.86, atkRatio: 0.82, scalesWithDiffFactor: true, attackIntervalSec: 2.95 },
            { name: r.regB, tier: 'regular', archetype: 'beast', element: r.secEl, hpRatio: 0.44, atkRatio: 0.48, scalesWithDiffFactor: true, attackIntervalSec: 2.7 },
          ],
        },
        {
          waveNumber: 2,
          label: '2nd Mini-Boss',
          enemies: [
            { name: r.mini2B, tier: 'miniboss', archetype: r.miniArch, element: r.mainEl, hpRatio: 2.08, atkRatio: 1.18, scalesWithDiffFactor: true, isBossUnit: true, attackIntervalSec: 2.8 },
            { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.secEl, hpRatio: 0.68, atkRatio: 0.7, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
          ],
        },
      ],
    }
  );

  nodes.push({
    id: `n${totalStages}_boss`,
    stageNum: totalStages,
    lane: 'center',
    kind: 'boss',
    title: diffInfo.bossName,
    subtitle: 'Final Boss · Full Clear guarantees S-Rank.',
    riskLabel: 'Final Boss',
    bonusGold: Math.round(goldBase * 2.1),
    bonusEssence: essBase + 6,
    bonusShards: isInsane ? 8 : isHard ? 6 : 4,
    nextNodeIds: [],
    waveCount: 2,
    waves: [
      {
        waveNumber: 1,
        label: 'Sanctum Honor Guard',
        enemies: [
          { name: r.eliteA, tier: 'elite', archetype: 'sentinel', element: r.mainEl, hpRatio: 0.88, atkRatio: 0.84, scalesWithDiffFactor: true, attackIntervalSec: 2.9 },
          { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.secEl, hpRatio: 0.82, atkRatio: 0.8, scalesWithDiffFactor: true, attackIntervalSec: 2.95 },
        ],
      },
      {
        waveNumber: 2,
        label: `Final ${boss.title} Boss`,
        enemies: [
          { name: diffInfo.bossName, tier: 'boss', archetype: boss.archetype, element: r.mainEl, hpRatio: 2.65, atkRatio: 1.34, scalesWithDiffFactor: true, isBossUnit: true },
          { name: r.eliteB, tier: 'elite', archetype: 'cenotaph', element: r.mainEl, hpRatio: 0.72, atkRatio: 0.72, scalesWithDiffFactor: true, attackIntervalSec: 3.0 },
          { name: r.regA, tier: 'regular', archetype: 'sentinel', element: r.secEl, hpRatio: 0.4, atkRatio: 0.46, scalesWithDiffFactor: true, attackIntervalSec: 2.65 },
        ],
      },
    ],
  });

  return nodes;
}

export function buildCoopDungeonWaveUnits(
  boss: CoopBossDef,
  node: CoopDungeonNodeDef,
  waveIdx: number,
  difficulty: CoopDifficulty = 'normal',
  partySize = 1,
  bossHpScale = 1
): ComputedCoopWaveUnit[] {
  const waveDef = node.waves[waveIdx] ?? node.waves[node.waves.length - 1];
  const virtualBoss: CoopBossDef = {
    ...boss,
    waves: [waveDef],
  };
  const units = buildCoopWaveUnits(virtualBoss, 0, difficulty, partySize);
  const totalStages = boss.totalStages ?? 8;
  if (node.stageNum === totalStages && bossHpScale > 0 && bossHpScale < 1) {
    return units.map((u) => {
      if (!u.isBossUnit) return u;
      const maxHp = Math.max(1200, Math.round(u.maxHp * bossHpScale));
      const maxArmor = u.maxArmor > 0 ? Math.max(10, Math.round(u.maxArmor * bossHpScale)) : 0;
      const maxShield = u.maxShield > 0 ? Math.max(10, Math.round(u.maxShield * bossHpScale)) : 0;
      return { ...u, maxHp, maxArmor, maxShield };
    });
  }
  return units;
}

/**
 * Exact solo rewards matching Gear Dungeons (Rank-scaled) and Umbral Maelstrom (Weapon Gems + Abyssal Prisms ONLY).
 * No Co-op loot multipliers or separate party reward mechanics.
 */
export function getScaledCoopRewards(
  boss: CoopBossDef,
  _partySize = 1,
  difficulty: CoopDifficulty = 'normal',
  dungeonProgress?: {
    maxClearedStageNum: number;
    clearedStages?: number;
    highRiskClears?: number;
    routeBonusGold?: number;
    routeBonusEssence?: number;
    routeBonusShards?: number;
  }
): CoopRewardsPayload {
  const diffScaleInfo = getCoopDifficultyScaling(boss, difficulty);

  if (boss.category === 'abyssal_maw') {
    const gemDrops = boss.id === 'coop_nyxor_evo2' ? 3 : boss.id === 'coop_nyxor_evo1' ? 2 : 1;
    const abyssalPrisms = boss.id === 'coop_nyxor_evo2' ? 11 : boss.id === 'coop_nyxor_evo1' ? 7 : 4;
    return {
      gold: 0,
      exp: 0,
      skillEssence: 0,
      starShards: 0,
      astralOre: 0,
      abyssalPrisms,
      gemDrops,
      bossId: boss.id,
      difficulty: 'normal',
      lootSummary: boss.lootSummary,
    };
  }

  const diff = diffScaleInfo.difficulty;
  const isHard = diff === 'hard';
  const isInsane = diff === 'insane';
  const totalStages = boss.totalStages ?? 8;
  const maxClearedStageNum = Math.max(1, Math.min(totalStages, dungeonProgress?.maxClearedStageNum ?? totalStages));
  const rankBreakdown = evaluateCoopDungeonRank(boss.id, diff, maxClearedStageNum);
  const clearRatio = Math.max(0.2, Math.min(1, maxClearedStageNum / totalStages));
  const mult = rankBreakdown.resourceMult * clearRatio;

  const cp = diffScaleInfo.recommendedCp;
  const baseGold = Math.round(cp * 0.022);
  const baseExp = Math.round(cp * 0.068);
  const baseShard = isInsane ? 34 : isHard ? 24 : 16;
  const baseStone = isInsane ? 32 : isHard ? 24 : 16;

  const astralOre =
    rankBreakdown.rank === 'S'
      ? isInsane
        ? 8
        : isHard
        ? 4
        : 2
      : rankBreakdown.rank === 'A' || isHard || isInsane
      ? isInsane
        ? 4
        : 2
      : 0;

  let lockstones = 0;
  if (boss.gearDungeonId === 'jade_fault_sanctum') {
    if (rankBreakdown.rank === 'S') lockstones = isHard ? 2 : 1;
    else if (rankBreakdown.rank === 'A' && isHard) lockstones = 1;
  } else if (boss.gearDungeonId === 'obsidian_sunforge_core') {
    if (rankBreakdown.rank === 'S') lockstones = isInsane ? 3 : isHard ? 2 : 1;
    else if (rankBreakdown.rank === 'A') lockstones = isInsane ? 2 : 1;
    else if (rankBreakdown.rank === 'B' && isInsane) lockstones = 1;
  }

  return {
    gold: Math.round(baseGold * 1.6 * mult + (dungeonProgress?.routeBonusGold ?? 0)),
    exp: Math.round(baseExp * 1.75 * mult),
    skillEssence: Math.max(1, Math.round(16 * mult + (dungeonProgress?.routeBonusEssence ?? 0))),
    starShards: Math.max(1, Math.round(baseShard * 0.75 * mult + (dungeonProgress?.routeBonusShards ?? 0))),
    ore: Math.max(1, Math.round((isInsane ? 18 : isHard ? 10 : 5) * mult)),
    refinedOre: Math.max(1, Math.round((isInsane ? 10 : isHard ? 5 : 2) * mult)),
    astralOre,
    stone: Math.max(2, Math.round(baseStone * mult)),
    spiritDew: Math.max(1, Math.round((isInsane ? 8 : isHard ? 5 : 3) * mult)),
    soulFruit:
      rankBreakdown.rank === 'S'
        ? isInsane
          ? 4
          : isHard
          ? 2
          : 1
        : rankBreakdown.rank === 'A' && (isHard || isInsane)
        ? 1
        : 0,
    lockstones,
    gearDungeonId: boss.gearDungeonId,
    bossId: boss.id,
    difficulty: diff,
    maxClearedStageNum,
    clearedStages: dungeonProgress?.clearedStages ?? maxClearedStageNum,
    highRiskClears: dungeonProgress?.highRiskClears ?? 0,
    routeBonusGold: dungeonProgress?.routeBonusGold ?? 0,
    routeBonusEssence: dungeonProgress?.routeBonusEssence ?? 0,
    routeBonusShards: dungeonProgress?.routeBonusShards ?? 0,
    rank: rankBreakdown.rank,
    lootSummary: boss.lootSummary,
  };
}

export interface CoopSkillDebuff {
  id: 'armor_break' | 'marked' | 'chained' | 'weaken' | 'burn' | 'poison' | 'frozen';
  value: number;
  durationSec: number;
  chance: number;
}

export interface CoopSkillBuff {
  id: 'aegis' | 'thorns' | 'frenzy' | 'regen';
  value: number;
  durationSec: number;
}

export interface CoopSkillSpec {
  id: string;
  name: string;
  element: CoopElement;
  isUltimate: boolean;
  cooldownSec: number;
  atkPercent: number;
  flatAtk: number;
  hits: number;
  bonusFromDefPct?: number;
  bonusVsStaggeredPct?: number;
  shieldPercent?: number;
  healPercent?: number;
  cleanseCount?: number;
  lightGain?: number;
  bonusCdrSec?: number;
  debuff?: CoopSkillDebuff;
  selfBuff?: CoopSkillBuff;
  stagger: number;
  threatMult?: number;
  tauntSec?: number;
  interceptSec?: number;
  partyHeal?: boolean;
  partyCleanse?: boolean;
  partyRegen?: boolean;
  partyLightGain?: number;
  reviveAlly?: boolean;
}

const s = (spec: CoopSkillSpec): CoopSkillSpec => spec;

export const COOP_SKILL_SPECS: CoopSkillSpec[] = [
  // Base Swordsman
  s({ id: 'sw_earth_cleave', name: 'Bastion Cleave', element: 'Earth', isUltimate: false, cooldownSec: 8, atkPercent: 122, flatAtk: 64, hits: 2, debuff: { id: 'armor_break', value: 20, durationSec: 6, chance: 0.6 }, stagger: 12, threatMult: 1.6, tauntSec: 3 }),
  s({ id: 'sw_fire_edge', name: 'Cinder Edge', element: 'Fire', isUltimate: false, cooldownSec: 4.5, atkPercent: 114, flatAtk: 54, hits: 2, debuff: { id: 'burn', value: 4, durationSec: 6, chance: 0.45 }, stagger: 8 }),
  s({ id: 'sw_water_surge', name: 'Tidecutter', element: 'Water', isUltimate: false, cooldownSec: 5.5, atkPercent: 112, flatAtk: 50, hits: 2, stagger: 9 }),
  s({ id: 'sw_air_flurry', name: 'Gale Flurry', element: 'Air', isUltimate: false, cooldownSec: 6.5, atkPercent: 122, flatAtk: 56, hits: 3, stagger: 10 }),

  // Knight (Tank / Aggro / Intercept / Capped Shield)
  s({ id: 'sw_knight_chains', name: 'Bastion Chains', element: 'Water', isUltimate: false, cooldownSec: 9, atkPercent: 72, flatAtk: 34, hits: 2, debuff: { id: 'chained', value: 16, durationSec: 6, chance: 0.95 }, selfBuff: { id: 'aegis', value: 12, durationSec: 5.5 }, stagger: 14, threatMult: 2.8, tauntSec: 4.5, interceptSec: 4 }),
  s({ id: 'sw_knight_phalanx', name: 'Iron Phalanx', element: 'Light', isUltimate: false, cooldownSec: 7.5, atkPercent: 76, flatAtk: 36, hits: 2, selfBuff: { id: 'thorns', value: 14, durationSec: 6 }, stagger: 11, threatMult: 2.4, interceptSec: 4.5 }),
  s({ id: 'sw_kn_shield_bash', name: 'Seismic Shield Bash', element: 'Air', isUltimate: false, cooldownSec: 6, atkPercent: 80, flatAtk: 38, hits: 2, shieldPercent: 8, debuff: { id: 'weaken', value: 18, durationSec: 6, chance: 0.9 }, stagger: 16, threatMult: 2.6, tauntSec: 3.5 }),
  s({ id: 'sw_kn_fault_cleave', name: 'Faultline Cleave', element: 'Fire', isUltimate: false, cooldownSec: 6.5, atkPercent: 86, flatAtk: 40, hits: 2, debuff: { id: 'armor_break', value: 20, durationSec: 6, chance: 0.85 }, stagger: 12, threatMult: 2.0 }),
  s({ id: 'sw_kn_vanguard_thrust', name: 'Bastion Lance', element: 'Light', isUltimate: false, cooldownSec: 7, atkPercent: 78, flatAtk: 38, hits: 2, bonusFromDefPct: 26, stagger: 12, threatMult: 2.4, tauntSec: 3 }),
  s({ id: 'sw_kn_retribution', name: 'Sun-Oath Counter', element: 'Fire', isUltimate: false, cooldownSec: 8, atkPercent: 84, flatAtk: 40, hits: 3, selfBuff: { id: 'thorns', value: 18, durationSec: 6 }, stagger: 11, threatMult: 2.2 }),
  s({ id: 'sw_kn_bastion_wall', name: 'Bulwark of Stone', element: 'Water', isUltimate: false, cooldownSec: 10.5, atkPercent: 0, flatAtk: 0, hits: 0, shieldPercent: 26, cleanseCount: 1, selfBuff: { id: 'aegis', value: 16, durationSec: 6 }, stagger: 0, threatMult: 3.0, tauntSec: 5, interceptSec: 6 }),
  s({ id: 'sw_kn_war_banner', name: "Warlord's Standard", element: 'Air', isUltimate: false, cooldownSec: 11.5, atkPercent: 0, flatAtk: 0, hits: 0, shieldPercent: 18, lightGain: 15, selfBuff: { id: 'aegis', value: 12, durationSec: 6 }, stagger: 0, threatMult: 2.6, interceptSec: 5.5, partyLightGain: 10 }),
  s({ id: 'sw_knight_ult', name: 'Citadel Unbroken', element: 'Earth', isUltimate: true, cooldownSec: 17, atkPercent: 112, flatAtk: 56, hits: 3, shieldPercent: 22, bonusFromDefPct: 32, selfBuff: { id: 'aegis', value: 14, durationSec: 6.5 }, stagger: 24, threatMult: 3.5, tauntSec: 6, interceptSec: 7 }),

  // Assassin (Striker / Debuff / Stagger Enabler)
  s({ id: 'sw_assassin_chains', name: 'Shadow Shackles', element: 'Air', isUltimate: false, cooldownSec: 7.5, atkPercent: 112, flatAtk: 52, hits: 3, debuff: { id: 'armor_break', value: 22, durationSec: 7, chance: 0.9 }, stagger: 18, threatMult: 0.85 }),
  s({ id: 'sw_assassin_blink', name: 'Nightstep Sever', element: 'Fire', isUltimate: false, cooldownSec: 6, atkPercent: 122, flatAtk: 58, hits: 4, debuff: { id: 'marked', value: 20, durationSec: 7, chance: 0.85 }, stagger: 15, threatMult: 0.85 }),
  s({ id: 'sw_as_twin_fang', name: 'Twin Viper Fang', element: 'Water', isUltimate: false, cooldownSec: 4.5, atkPercent: 124, flatAtk: 58, hits: 4, debuff: { id: 'poison', value: 5, durationSec: 6, chance: 0.85 }, stagger: 14, threatMult: 0.85 }),
  s({ id: 'sw_as_artery_slice', name: 'Rift Artery Slice', element: 'Fire', isUltimate: false, cooldownSec: 5.5, atkPercent: 128, flatAtk: 60, hits: 3, debuff: { id: 'armor_break', value: 24, durationSec: 7, chance: 0.9 }, stagger: 16, threatMult: 0.85 }),
  s({ id: 'sw_as_gorge_step', name: 'Canyon Gale Step', element: 'Air', isUltimate: false, cooldownSec: 7, atkPercent: 132, flatAtk: 62, hits: 3, selfBuff: { id: 'frenzy', value: 22, durationSec: 6 }, stagger: 14, threatMult: 0.85 }),
  s({ id: 'sw_as_guillotine', name: 'Fault Guillotine', element: 'Light', isUltimate: false, cooldownSec: 8.5, atkPercent: 146, flatAtk: 68, hits: 2, bonusVsStaggeredPct: 40, debuff: { id: 'marked', value: 24, durationSec: 7, chance: 0.85 }, stagger: 20, threatMult: 0.9 }),
  s({ id: 'sw_as_smoke_veil', name: 'Ashveil Mirage', element: 'Air', isUltimate: false, cooldownSec: 9, atkPercent: 0, flatAtk: 0, hits: 0, cleanseCount: 1, lightGain: 12, bonusCdrSec: 1, selfBuff: { id: 'frenzy', value: 20, durationSec: 6 }, stagger: 0, threatMult: 0.4 }),
  s({ id: 'sw_as_blood_frenzy', name: 'Crimson Adrenaline', element: 'Fire', isUltimate: false, cooldownSec: 10, atkPercent: 0, flatAtk: 0, hits: 0, lightGain: 15, bonusCdrSec: 1, selfBuff: { id: 'frenzy', value: 28, durationSec: 6 }, stagger: 0, threatMult: 0.5 }),
  s({ id: 'sw_assassin_ult', name: 'Phantom Eclipse', element: 'Earth', isUltimate: true, cooldownSec: 15.5, atkPercent: 176, flatAtk: 88, hits: 5, bonusVsStaggeredPct: 45, debuff: { id: 'marked', value: 26, durationSec: 8, chance: 1 }, stagger: 30, threatMult: 0.95 }),

  // Swordsman Main & Canyon Ultimates
  s({ id: 'sw_light_ult', name: 'Dawnbreaker', element: 'Light', isUltimate: true, cooldownSec: 14, atkPercent: 168, flatAtk: 86, hits: 3, stagger: 22 }),
  s({ id: 'sw_act2_ult', name: 'Tectonic Sovereign', element: 'Earth', isUltimate: true, cooldownSec: 16.5, atkPercent: 162, flatAtk: 80, hits: 4, debuff: { id: 'armor_break', value: 26, durationSec: 7, chance: 1 }, stagger: 26 }),

  // Base Mage
  s({ id: 'mg_earth_spire', name: 'Monolith Spire', element: 'Earth', isUltimate: false, cooldownSec: 6, atkPercent: 116, flatAtk: 60, hits: 2, stagger: 10 }),
  s({ id: 'mg_fire_orb', name: 'Solar Pyre', element: 'Fire', isUltimate: false, cooldownSec: 4.5, atkPercent: 110, flatAtk: 52, hits: 1, debuff: { id: 'burn', value: 4, durationSec: 6, chance: 0.45 }, stagger: 7 }),
  s({ id: 'mg_water_lance', name: 'Glacial Lance', element: 'Water', isUltimate: false, cooldownSec: 8.5, atkPercent: 104, flatAtk: 48, hits: 2, debuff: { id: 'frozen', value: 1, durationSec: 3, chance: 0.42 }, stagger: 12 }),
  s({ id: 'mg_air_vortex', name: 'Tempest Vortex', element: 'Air', isUltimate: false, cooldownSec: 7, atkPercent: 122, flatAtk: 56, hits: 3, stagger: 9 }),

  // Cleric (Party Heal / Cleanse / Regen / Light Fuel / Revive)
  s({ id: 'mg_cleric_sanctuary', name: 'Radiant Sanctuary', element: 'Light', isUltimate: false, cooldownSec: 9, atkPercent: 64, flatAtk: 30, hits: 2, healPercent: 9, selfBuff: { id: 'regen', value: 3, durationSec: 6 }, stagger: 8, threatMult: 0.7, partyHeal: true, partyRegen: true }),
  s({ id: 'mg_cleric_chains', name: 'Penance Chains', element: 'Air', isUltimate: false, cooldownSec: 7, atkPercent: 70, flatAtk: 32, hits: 2, debuff: { id: 'chained', value: 16, durationSec: 6, chance: 0.95 }, stagger: 11, threatMult: 0.75 }),
  s({ id: 'mg_cl_searing_hymn', name: 'Searing Hymn', element: 'Fire', isUltimate: false, cooldownSec: 5, atkPercent: 74, flatAtk: 34, hits: 2, debuff: { id: 'burn', value: 4, durationSec: 6, chance: 0.8 }, stagger: 8, threatMult: 0.75 }),
  s({ id: 'mg_cl_judgement_mace', name: 'Solar Judgement', element: 'Light', isUltimate: false, cooldownSec: 6.5, atkPercent: 76, flatAtk: 36, hits: 2, debuff: { id: 'weaken', value: 22, durationSec: 6, chance: 0.9 }, stagger: 10, threatMult: 0.75 }),
  s({ id: 'mg_cl_radiant_lance', name: 'Dawnlight Lance', element: 'Light', isUltimate: false, cooldownSec: 8.5, atkPercent: 78, flatAtk: 36, hits: 2, healPercent: 6, lightGain: 12, selfBuff: { id: 'frenzy', value: 16, durationSec: 6 }, stagger: 9, threatMult: 0.75, partyHeal: true, partyLightGain: 8 }),
  s({ id: 'mg_cl_sunfire_purge', name: 'Sunfire Absolution', element: 'Fire', isUltimate: false, cooldownSec: 7.5, atkPercent: 72, flatAtk: 34, hits: 2, cleanseCount: 1, debuff: { id: 'armor_break', value: 20, durationSec: 6, chance: 0.85 }, stagger: 9, threatMult: 0.75, partyCleanse: true }),
  s({ id: 'mg_cl_dawn_aegis', name: 'Benediction of Dawn', element: 'Air', isUltimate: false, cooldownSec: 10.5, atkPercent: 0, flatAtk: 0, hits: 0, healPercent: 14, cleanseCount: 2, selfBuff: { id: 'aegis', value: 18, durationSec: 6 }, stagger: 0, threatMult: 0.6, partyHeal: true, partyCleanse: true }),
  s({ id: 'mg_cl_sanctified_prayer', name: 'Sanctified Choir', element: 'Water', isUltimate: false, cooldownSec: 12, atkPercent: 0, flatAtk: 0, hits: 0, healPercent: 15, lightGain: 18, selfBuff: { id: 'regen', value: 4, durationSec: 8 }, stagger: 0, threatMult: 0.6, partyHeal: true, partyRegen: true, partyLightGain: 14 }),
  s({ id: 'mg_cleric_ult', name: 'Cathedral of Light', element: 'Earth', isUltimate: true, cooldownSec: 18, atkPercent: 102, flatAtk: 50, hits: 3, healPercent: 20, cleanseCount: 2, selfBuff: { id: 'regen', value: 4, durationSec: 8 }, stagger: 16, threatMult: 0.7, partyHeal: true, partyCleanse: true, partyRegen: true, partyLightGain: 12, reviveAlly: true }),

  // Sorcerer (Pure Glass-Cannon Burst / Resonance Detonation)
  s({ id: 'mg_sorcerer_freeze', name: 'Permafrost Prison', element: 'Water', isUltimate: false, cooldownSec: 9.5, atkPercent: 132, flatAtk: 64, hits: 3, debuff: { id: 'frozen', value: 1, durationSec: 3, chance: 0.75 }, stagger: 14, threatMult: 0.9 }),
  s({ id: 'mg_sorcerer_meteor', name: 'Crimson Cataclysm', element: 'Fire', isUltimate: false, cooldownSec: 7.5, atkPercent: 144, flatAtk: 68, hits: 4, debuff: { id: 'burn', value: 5, durationSec: 6, chance: 0.85 }, stagger: 12, threatMult: 0.95 }),
  s({ id: 'mg_sr_magma_barrage', name: 'Magma Salvo', element: 'Fire', isUltimate: false, cooldownSec: 5.5, atkPercent: 148, flatAtk: 70, hits: 4, debuff: { id: 'burn', value: 6, durationSec: 6, chance: 0.85 }, stagger: 11, threatMult: 0.95 }),
  s({ id: 'mg_sr_shatterstorm', name: 'Glacial Shatterstorm', element: 'Water', isUltimate: false, cooldownSec: 8.5, atkPercent: 152, flatAtk: 72, hits: 3, debuff: { id: 'frozen', value: 1, durationSec: 3, chance: 0.65 }, stagger: 14, threatMult: 0.9 }),
  s({ id: 'mg_sr_tectonic_rupture', name: 'Tectonic Rupture', element: 'Light', isUltimate: false, cooldownSec: 9, atkPercent: 162, flatAtk: 76, hits: 2, bonusVsStaggeredPct: 35, debuff: { id: 'armor_break', value: 26, durationSec: 6, chance: 0.9 }, stagger: 16, threatMult: 0.95 }),
  s({ id: 'mg_sr_void_bolt', name: 'Astral Gale Bolt', element: 'Air', isUltimate: false, cooldownSec: 5, atkPercent: 146, flatAtk: 68, hits: 3, debuff: { id: 'marked', value: 22, durationSec: 6, chance: 0.85 }, stagger: 10, threatMult: 0.9 }),
  s({ id: 'mg_sr_mana_ward', name: 'Arcane Prism Lance', element: 'Water', isUltimate: false, cooldownSec: 6.5, atkPercent: 150, flatAtk: 70, hits: 3, stagger: 10, threatMult: 0.95 }),
  s({ id: 'mg_sr_overcharge', name: 'Leyline Supernova', element: 'Fire', isUltimate: false, cooldownSec: 11, atkPercent: 172, flatAtk: 82, hits: 4, stagger: 14, threatMult: 1.0 }),
  s({ id: 'mg_sorcerer_ult', name: 'Sunforge Cataclysm', element: 'Earth', isUltimate: true, cooldownSec: 19, atkPercent: 204, flatAtk: 102, hits: 5, debuff: { id: 'burn', value: 7, durationSec: 6, chance: 1 }, stagger: 24, threatMult: 1.0 }),

  // Mage Main & Canyon Ultimates
  s({ id: 'mg_light_ult', name: 'Astral Nova', element: 'Light', isUltimate: true, cooldownSec: 14, atkPercent: 160, flatAtk: 82, hits: 3, stagger: 20 }),
  s({ id: 'mg_act2_ult', name: 'Astral Convergence', element: 'Earth', isUltimate: true, cooldownSec: 18, atkPercent: 164, flatAtk: 80, hits: 4, debuff: { id: 'weaken', value: 18, durationSec: 6, chance: 1 }, stagger: 24 }),
];

export const COOP_SKILL_MAP: Record<string, CoopSkillSpec> = Object.fromEntries(
  COOP_SKILL_SPECS.map((spec) => [spec.id, spec])
);

export const COOP_RARITY_MULT: Record<string, number> = {
  common: 1.0,
  uncommon: 1.06,
  rare: 1.12,
  epic: 1.19,
  legendary: 1.27,
  mythic: 1.35,
  ancient: 1.4,
  divine: 1.45,
  immortal: 1.48,
};

export function getCoopSkillMult(level: number, rarity: string, stars: number): number {
  const lv = Math.max(1, Math.min(60, Math.round(level)));
  const st = Math.max(0, Math.min(5, Math.round(stars)));
  const rarBase = COOP_RARITY_MULT[rarity] ?? 1.0;
  const ascMult = rarBase + st * 0.025;
  return 1 + (lv - 1) * 0.012 + (ascMult - 1);
}

export function getCoopShieldCapPct(role: CoopRoleId): number {
  if (role === 'knight') return 0.38;
  if (role === 'cleric' || role === 'assassin' || role === 'sorcerer') return 0;
  return 0.2;
}

export const COOP_SHIELD_DURATION_SEC = 5.5;
export const COOP_SHIELD_LOCK_RATIO = 0.85;
export const COOP_TAUNT_COOLDOWN_SEC = 10.0;
export const COOP_REVIVE_COOLDOWN_SEC = 24.0;
export const COOP_GUARD_COOLDOWN_SEC = 6.0;
export const COOP_GUARD_DURATION_SEC = 2.6;
export const COOP_SPEED_MULT = 3;
export const COOP_DECISION_MS = 10_000;

export type CoopAutoTactic = 'balanced' | 'save_ult' | 'defensive';

export interface CoopHeroLoadoutPayload {
  clientId: string;
  uid?: string | null;
  displayName: string;
  heroClass: CoopHeroClass;
  heroGender: 'boy' | 'girl';
  ascendedClass: CoopAscensionId | null;
  outfitId: string;
  level: number;
  combatPower: number;
  stats: {
    maxHp: number;
    atk: number;
    def: number;
    spd: number;
    critRate: number;
    critDmg: number;
    defPen: number;
    skillDmgBonus: number;
    dmgRed: number;
    lightGainBonus: number;
  };
  skills: Array<{ id: string; level: number; rarity: string; stars: number }>;
  ultimate: { id: string; level: number; rarity: string; stars: number };
}

export interface CoopActiveEffect {
  id: string;
  label: string;
  value: number;
  remainingSec: number;
  kind: 'buff' | 'debuff';
  color: string;
}

export interface CoopPlayerSnapshot {
  id: string;
  displayName: string;
  heroClass: CoopHeroClass;
  heroGender: 'boy' | 'girl';
  ascendedClass: CoopAscensionId | null;
  role: CoopRoleId;
  outfitId: string;
  level: number;
  combatPower: number;
  ready: boolean;
  isHost: boolean;
  connected: boolean;
  alive: boolean;
  hp: number;
  maxHp: number;
  shield: number;
  shieldCap: number;
  shieldSec: number;
  lightGauge: number;
  threat: number;
  guardSec: number;
  guardCdSec: number;
  interceptSec: number;
  tauntCdSec: number;
  reviveCdSec: number;
  focusedEnemyUid: string | null;
  tactic?: CoopAutoTactic;
  skillIds: string[];
  skillCds: number[];
  effects: CoopActiveEffect[];
  stats: {
    damageDealt: number;
    healingDone: number;
    damageBlocked: number;
    synergiesTriggered: number;
  };
}

export interface CoopBossTelegraph {
  kind: 'strike' | 'tank_buster' | 'seismic_slam' | 'corruption' | 'void_drain';
  label: string;
  targetPlayerId: string | null;
  targetName: string | null;
  remainingSec: number;
  totalSec: number;
}

export interface CoopRoomEnemySnapshot {
  uid: string;
  name: string;
  tier: CoopEnemyTier;
  archetype: CoopEnemyArchetype;
  element: CoopElement;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  shieldElement?: CoopElement;
  armor: number;
  maxArmor: number;
  stagger: number;
  maxStagger: number;
  staggeredSec: number;
  tauntTargetId: string | null;
  tauntTargetName: string | null;
  tauntSec: number;
  telegraph: CoopBossTelegraph | null;
  effects: CoopActiveEffect[];
  isBossUnit: boolean;
}

export interface CoopBossSnapshot {
  id: CoopBossId;
  difficulty: CoopDifficulty;
  name: string;
  title: string;
  element: CoopElement;
  archetype: CoopEnemyArchetype;
  tier: CoopEnemyTier;
  level: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  armor: number;
  maxArmor: number;
  stagger: number;
  maxStagger: number;
  staggeredSec: number;
  tauntTargetId: string | null;
  tauntTargetName: string | null;
  tauntSec: number;
  enraged: boolean;
  enrageRemainingSec: number;
  telegraph: CoopBossTelegraph | null;
  effects: CoopActiveEffect[];
}

export interface CoopStunCheckState {
  active: boolean;
  title: string;
  remainingSec: number;
  maxSec: number;
  stunProgress: number;
  maxStun: number;
}

export interface CoopFxBurst {
  id: string;
  ts: number;
  sourceType: 'player' | 'enemy';
  sourceId: string;
  targetType: 'player' | 'enemy' | 'all';
  targetId?: string;
  text: string;
  kind: 'damage' | 'crit' | 'heal' | 'shield' | 'stagger' | 'stun_break' | 'insta_kill' | 'boss_hit';
  element: CoopElement;
  color: string;
  isUltimate?: boolean;
}

export interface CoopCombatEvent {
  id: string;
  text: string;
  kind: 'damage' | 'heal' | 'shield' | 'synergy' | 'status' | 'boss' | 'system';
  color: string;
  ts: number;
}

export interface CoopChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  role: CoopRoleId;
  text: string;
  ts: number;
}

export type CoopRoomStatus = 'lobby' | 'map' | 'active' | 'relic' | 'victory' | 'defeat';

export interface CoopPublicRoomSummary {
  code: string;
  hostName: string;
  bossId: CoopBossId;
  difficulty: CoopDifficulty;
  playerCount: number;
  maxPlayers: number;
  status: CoopRoomStatus;
  roles: CoopRoleId[];
}

export interface CoopRoomSnapshot {
  code: string;
  hostId: string;
  isPublic: boolean;
  status: CoopRoomStatus;
  bossId: CoopBossId;
  difficulty: CoopDifficulty;
  speedMult?: number;
  waveIndex: number;
  totalWaves: number;
  waveLabel: string;
  elapsedSec: number;
  enrageRemainingSec: number;
  enraged: boolean;
  clearId: string | null;
  dungeon: CoopDungeonStateSnapshot | null;
  players: CoopPlayerSnapshot[];
  enemies: CoopRoomEnemySnapshot[];
  boss: CoopBossSnapshot | null;
  stunCheck: CoopStunCheckState | null;
  fxBursts: CoopFxBurst[];
  activeSynergies: TeamSynergyBonus[];
  recentEvents: CoopCombatEvent[];
  chat?: CoopChatMessage[];
}

export type ClientToServerMessage =
  | { type: 'room:list' }
  | { type: 'room:create'; bossId: CoopBossId; difficulty?: CoopDifficulty; isPublic: boolean; player: CoopHeroLoadoutPayload }
  | { type: 'room:join'; roomCode: string; player: CoopHeroLoadoutPayload }
  | { type: 'room:leave' }
  | { type: 'room:ready'; ready: boolean }
  | { type: 'room:setBoss'; bossId: CoopBossId; difficulty?: CoopDifficulty }
  | { type: 'room:setDifficulty'; difficulty: CoopDifficulty }
  | { type: 'room:start' }
  | { type: 'room:returnLobby' }
  | { type: 'room:voteNode'; nodeId: string }
  | { type: 'room:enterVotedNode' }
  | { type: 'room:pickRelic'; relicId: string }
  | { type: 'room:finishDungeon' }
  | { type: 'room:chat'; text: string }
  | { type: 'combat:tactic'; tactic: CoopAutoTactic }
  | { type: 'combat:cast'; skillIndex: 0 | 1 | 2 | 3 }
  | { type: 'combat:target'; enemyUid: string }
  | { type: 'combat:guard' }
  | { type: 'combat:taunt' }
  | { type: 'combat:revive'; targetPlayerId: string };

export type ServerToClientMessage =
  | { type: 'room:list:update'; rooms: CoopPublicRoomSummary[] }
  | { type: 'room:state'; room: CoopRoomSnapshot }
  | { type: 'room:left' }
  | { type: 'room:chat:append'; message: CoopChatMessage }
  | { type: 'room:error'; message: string };
