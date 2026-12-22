import {
  ComputedStats,
  FamiliarDef,
  FamiliarSkillNodeDef,
  FamiliarSkillNodeId,
  GameState,
} from '../types/game';
import { getFamiliarEvolutionStage } from './phase3Systems';

/**
 * Familiar Skill & Stat Trees — Overhauled Multi-Branch Architecture (Part 1 + Part 2)
 *
 * Each Familiar has 16 interconnected nodes split across 2 Parts (8 nodes per Part):
 * - Part 1 (Awakening Bond):
 *   - Core (`root`) -> 3 specialized branches:
 *     1. Left (`familiar`): Familiar Assist DMG, Crit Rate/DMG, & Cooldown reduction.
 *     2. Center (`tactical`): Combat Substats & Assist utility (Armor Break, Lifesteal, Status Resist).
 *     3. Right (`hero`): Primary Hero ATK/DEF/HP/SPD, Crit & Light Charge bonuses.
 *   - Converges into Part 1 Capstone (`capstone`).
 * - Part 2 (Ascended Covenant — unlocks once ALL Part 1 nodes for that Familiar reach max rank):
 *   - Ascended Core (`p2_root`) -> 3 Ascended branches (`p2_fam_*`, `p2_tac_*`, `p2_hero_*`) -> Transcendent Capstone (`p2_capstone`).
 *
 * Non-active hatched Familiars also contribute passive Roster Resonance (base 10%, up to 15% with Part 2)
 * of their scaled Hero Bond & Tactical stat-tree bonuses.
 */
export const FAMILIAR_TREE_HERO_STAT_SCALE = 0.35;
export const FAMILIAR_TREE_ASSIST_POWER_SCALE = 0.3;
export const FAMILIAR_TREE_RESONANCE_BASE = 0.1;
export const FAMILIAR_TREE_RESONANCE_CAP = 0.15;
export const FAMILIAR_TREE_RESONANCE_BONUS_SCALE = 0.5;

export const FAMILIAR_SKILL_TREES: Record<string, FamiliarSkillNodeDef[]> = {
  lumihorn: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Astral Attunement',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +10% Assist DMG & +2 Light · Hero +2% ATK & +2% SPD per rank',
      famPowerPctPerRank: 10,
      famBonusLightPerRank: 2,
      heroAtkPctPerRank: 2,
      heroSpdPctPerRank: 2,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Prism Pulse',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +14% Assist DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 14,
      famCritRatePerRank: 6,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Refracted Focus',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2.5% Skill DMG & +2% DEF Pen · Familiar ignores 4% DEF per rank',
      heroSkillDmgPerRank: 2.5,
      heroDefPenPerRank: 2,
      famArmorBreakPctPerRank: 4,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Twilight Conduit',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +3% ATK & +5% Light Charge Gain per rank',
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 5,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Starlight Resonance',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+20% Familiar Crit DMG & +3 Assist Light per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 20,
      famBonusLightPerRank: 3,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Luminous Siphon',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% Status Resist · Familiar Assist heals Hero for 8% of DMG dealt per rank',
      heroStatusResistPerRank: 3,
      famBonusLifestealPctPerRank: 8,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Moonlit Precision',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2% Crit Rate & +7% Crit DMG per rank',
      heroCritRatePerRank: 2,
      heroCritDmgPerRank: 7,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Synchronized Eclipse',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +20% Assist DMG · Hero +3% All Stats & +3% Skill DMG per rank',
      famPowerPctPerRank: 20,
      heroAtkPctPerRank: 3,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroSkillDmgPerRank: 3,
    },

    // ================= PART 2 (UNLOCKED AFTER PART 1 COMPLETE) =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Celestial Crown',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +14% Assist DMG & +3 Light · Hero +3% ATK, +3% SPD & +2% Skill DMG per rank',
      famPowerPctPerRank: 14,
      famBonusLightPerRank: 3,
      heroAtkPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroSkillDmgPerRank: 2,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Nova Prism',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +18% Assist DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 18,
      famCritRatePerRank: 6,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Astral Piercing',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +2.5% DEF Pen & +3% Skill DMG · Familiar ignores +6% DEF per rank',
      heroDefPenPerRank: 2.5,
      heroSkillDmgPerRank: 3,
      famArmorBreakPctPerRank: 6,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Sovereign Radiance',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +4% ATK, +3% HP & +5% Light Charge Gain per rank',
      heroAtkPctPerRank: 4,
      heroHpPctPerRank: 3,
      heroLightGainPerRank: 5,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Halo Surge',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+25% Familiar Crit DMG, +4 Assist Light & +2% Hero Heal per rank',
      famCritDmgPerRank: 25,
      famBonusLightPerRank: 4,
      famBonusHealPctPerRank: 2,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Harmonic Veil',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +2.5% DMG Red & +4% Status Resist per rank (Max: +5% Roster Resonance)',
      heroDmgRedPerRank: 2.5,
      heroStatusResistPerRank: 4,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Eclipse Mastery',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +2% Crit Rate, +8% Crit DMG & +2% Lifesteal per rank',
      heroCritRatePerRank: 2,
      heroCritDmgPerRank: 8,
      heroLifestealPerRank: 2,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Astral Convergence',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +28% Assist DMG & +10% Assist Lifesteal · Hero +4% All Stats & +4% Skill DMG per rank',
      famPowerPctPerRank: 28,
      famBonusLifestealPctPerRank: 10,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroSpdPctPerRank: 4,
      heroSkillDmgPerRank: 4,
    },
  ],

  emberkit: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Kindled Fang',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +12% Assist DMG · Hero +3% ATK & +1.5% Crit Rate per rank',
      famPowerPctPerRank: 12,
      heroAtkPctPerRank: 3,
      heroCritRatePerRank: 1.5,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Wildfire Claw',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +16% Assist DMG & +7% Familiar Crit Rate per rank',
      famPowerPctPerRank: 16,
      famCritRatePerRank: 7,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Searing Rend',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2.5% DEF Pen · Familiar ignores +5% DEF per rank',
      heroDefPenPerRank: 2.5,
      famArmorBreakPctPerRank: 5,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Blazing Pact',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +4% ATK & +8% Crit DMG per rank',
      heroAtkPctPerRank: 4,
      heroCritDmgPerRank: 8,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Solar Blitz',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+24% Familiar Crit DMG per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 24,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Smoldering Brand',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2% Lifesteal per rank (Max: Assist Burn lasts +1 Turn)',
      heroLifestealPerRank: 2,
      famBonusDebuffTurnsAtMax: 1,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Scorched Tempo',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2.5% Crit Rate & +3% SPD per rank',
      heroCritRatePerRank: 2.5,
      heroSpdPctPerRank: 3,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Sunflare Synchronization',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +22% Assist DMG · Hero +4% ATK, +3% DEF/HP & +8% Crit DMG per rank',
      famPowerPctPerRank: 22,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroCritDmgPerRank: 8,
    },

    // ================= PART 2 =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Inferno Mantle',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +15% Assist DMG · Hero +4% ATK & +2.5% Skill DMG per rank',
      famPowerPctPerRank: 15,
      heroAtkPctPerRank: 4,
      heroSkillDmgPerRank: 2.5,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Cinder Fang',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +20% Assist DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 20,
      famCritRatePerRank: 6,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Crucible Bite',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +3% DEF Pen & +2% Crit Rate · Familiar ignores +6% DEF per rank',
      heroDefPenPerRank: 3,
      heroCritRatePerRank: 2,
      famArmorBreakPctPerRank: 6,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Pyreheart Pact',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +5% ATK & +3% SPD per rank',
      heroAtkPctPerRank: 5,
      heroSpdPctPerRank: 3,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Meteor Pounce',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+28% Familiar Crit DMG & +10% Assist Lifesteal per rank',
      famCritDmgPerRank: 28,
      famBonusLifestealPctPerRank: 10,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Crimson Leech',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +2.5% Lifesteal & +3% Skill DMG per rank (Max: +5% Roster Resonance)',
      heroLifestealPerRank: 2.5,
      heroSkillDmgPerRank: 3,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Sunstroke Fury',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +2.5% Crit Rate & +10% Crit DMG per rank',
      heroCritRatePerRank: 2.5,
      heroCritDmgPerRank: 10,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Solar Cataclysm',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +32% Assist DMG · Hero +5% ATK, +3% DEF/HP, +10% Crit DMG & +3% DEF Pen per rank',
      famPowerPctPerRank: 32,
      heroAtkPctPerRank: 5,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroCritDmgPerRank: 10,
      heroDefPenPerRank: 3,
    },
  ],

  mossbear: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Earthen Fur',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +10% Assist DMG & +2% Heal · Hero +3% DEF & +3% Max HP per rank',
      famPowerPctPerRank: 10,
      famBonusHealPctPerRank: 2,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Bramble Slam',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +14% Assist DMG & +2% Hero Heal per rank',
      famPowerPctPerRank: 14,
      famBonusHealPctPerRank: 2,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Briar Ward',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2% DMG Reduction & +3% Status Resist per rank',
      heroDmgRedPerRank: 2,
      heroStatusResistPerRank: 3,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Bulwark Bond',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +5% DEF & +4% Max HP per rank',
      heroDefPctPerRank: 5,
      heroHpPctPerRank: 4,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Verdant Shelter',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+20% Familiar Crit DMG & +3% Hero Heal per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 20,
      famBonusHealPctPerRank: 3,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Thorncrown Sap',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +2% Lifesteal per rank (Max: Assist Weaken lasts +1 Turn)',
      heroLifestealPerRank: 2,
      famBonusDebuffTurnsAtMax: 1,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Living Root',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% ATK & +4% Light Charge Gain per rank',
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 4,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Grove Bastion',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +18% DMG & +3% Heal · Hero +3% All Stats & +2% DMG Red per rank',
      famPowerPctPerRank: 18,
      famBonusHealPctPerRank: 3,
      heroAtkPctPerRank: 3,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroDmgRedPerRank: 2,
    },

    // ================= PART 2 =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Heartwood Shell',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +14% DMG & +2% Heal · Hero +4% DEF, +4% HP & +1.5% DMG Red per rank',
      famPowerPctPerRank: 14,
      famBonusHealPctPerRank: 2,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroDmgRedPerRank: 1.5,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Titan Maul',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +18% Assist DMG & +5% Familiar Crit Rate per rank',
      famPowerPctPerRank: 18,
      famCritRatePerRank: 5,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Deepstone Carapace',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +2% DMG Red & +4% Status Resist · Familiar ignores +4% DEF per rank',
      heroDmgRedPerRank: 2,
      heroStatusResistPerRank: 4,
      famArmorBreakPctPerRank: 4,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Ancient Bark',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +5% DEF & +5% Max HP per rank',
      heroDefPctPerRank: 5,
      heroHpPctPerRank: 5,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Springtide Mend',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+24% Familiar Crit DMG, +3% Hero Heal & +3 Assist Light per rank',
      famCritDmgPerRank: 24,
      famBonusHealPctPerRank: 3,
      famBonusLightPerRank: 3,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Vital Canopy',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +3% Lifesteal & +3% Skill DMG per rank (Max: +5% Roster Resonance)',
      heroLifestealPerRank: 3,
      heroSkillDmgPerRank: 3,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Unyielding Roots',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +3% ATK, +5% Light Gain & +6% Crit DMG per rank',
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 5,
      heroCritDmgPerRank: 6,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Worldtree Sanctuary',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +25% DMG & +4% Heal · Hero +4% All Stats & +3% DMG Red per rank',
      famPowerPctPerRank: 25,
      famBonusHealPctPerRank: 4,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroSpdPctPerRank: 4,
      heroDmgRedPerRank: 3,
    },
  ],

  zephyrowl: [
    // ================= PART 1 =================
    {
      id: 'root',
      page: 1,
      name: 'Gale Feather',
      branch: 'core',
      maxRank: 3,
      costDewBase: 2,
      costDewStep: 1,
      summary: 'Familiar +10% Assist DMG & +2 Light · Hero +4% SPD & +2% ATK per rank',
      famPowerPctPerRank: 10,
      famBonusLightPerRank: 2,
      heroSpdPctPerRank: 4,
      heroAtkPctPerRank: 2,
    },
    {
      id: 'fam_1',
      page: 1,
      name: 'Tempest Swoop',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Familiar +15% AoE DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 15,
      famCritRatePerRank: 6,
    },
    {
      id: 'tac_1',
      page: 1,
      name: 'Shear Wind',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 2,
      summary: 'Hero +2% Skill DMG & +2% DEF Pen · Familiar ignores +4% DEF per rank',
      heroSkillDmgPerRank: 2,
      heroDefPenPerRank: 2,
      famArmorBreakPctPerRank: 4,
    },
    {
      id: 'hero_1',
      page: 1,
      name: 'Tailwind Stride',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'root', minRank: 1 }],
      costDewBase: 3,
      costDewStep: 1,
      summary: 'Hero +5% SPD & +4% Light Charge Gain per rank',
      heroSpdPctPerRank: 5,
      heroLightGainPerRank: 4,
    },
    {
      id: 'fam_2',
      page: 1,
      name: 'Cyclone Cadence',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'fam_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 3,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: '+20% Familiar Crit DMG & +3 Assist Light per rank (Max: -1 Assist Turn)',
      famCritDmgPerRank: 20,
      famBonusLightPerRank: 3,
      famCooldownReduceAtMax: 1,
    },
    {
      id: 'tac_2',
      page: 1,
      name: 'Jetstream Rhythm',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'tac_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% Status Resist per rank (Max: Assist Frenzy lasts +1 Turn)',
      heroStatusResistPerRank: 3,
      famBonusDebuffTurnsAtMax: 1,
    },
    {
      id: 'hero_2',
      page: 1,
      name: 'Keen Talons',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'hero_1', minRank: 1 }],
      costDewBase: 4,
      costDewStep: 2,
      costFruitBase: 1,
      costFruitStep: 1,
      summary: 'Hero +3% ATK & +7% Crit DMG per rank',
      heroAtkPctPerRank: 3,
      heroCritDmgPerRank: 7,
    },
    {
      id: 'capstone',
      page: 1,
      name: 'Skycrest Covenant',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'fam_2', minRank: 1 },
        { nodeId: 'tac_2', minRank: 1 },
        { nodeId: 'hero_2', minRank: 1 },
      ],
      costDewBase: 6,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      costShardsBase: 4,
      summary: 'Familiar +20% AoE DMG · Hero +3% All Stats & +2% Crit Rate per rank',
      famPowerPctPerRank: 20,
      heroAtkPctPerRank: 3,
      heroDefPctPerRank: 3,
      heroHpPctPerRank: 3,
      heroSpdPctPerRank: 3,
      heroCritRatePerRank: 2,
    },

    // ================= PART 2 =================
    {
      id: 'p2_root',
      page: 2,
      name: 'Stratosphere Plume',
      branch: 'core',
      maxRank: 3,
      requiresPart1Complete: true,
      costDewBase: 7,
      costDewStep: 2,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +14% AoE DMG & +3 Light · Hero +5% SPD & +3% ATK per rank',
      famPowerPctPerRank: 14,
      famBonusLightPerRank: 3,
      heroSpdPctPerRank: 5,
      heroAtkPctPerRank: 3,
    },
    {
      id: 'p2_fam_1',
      page: 2,
      name: 'Typhoon Dive',
      branch: 'familiar',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Familiar +18% AoE DMG & +6% Familiar Crit Rate per rank',
      famPowerPctPerRank: 18,
      famCritRatePerRank: 6,
    },
    {
      id: 'p2_tac_1',
      page: 2,
      name: 'Razor Squall',
      branch: 'tactical',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +2.5% DEF Pen & +3% Skill DMG · Familiar ignores +5% DEF per rank',
      heroDefPenPerRank: 2.5,
      heroSkillDmgPerRank: 3,
      famArmorBreakPctPerRank: 5,
    },
    {
      id: 'p2_hero_1',
      page: 2,
      name: 'Zephyr Sovereignty',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_root', minRank: 1 }],
      costDewBase: 8,
      costDewStep: 3,
      costFruitBase: 2,
      costFruitStep: 1,
      summary: 'Hero +5% SPD, +3% ATK & +5% Light Charge Gain per rank',
      heroSpdPctPerRank: 5,
      heroAtkPctPerRank: 3,
      heroLightGainPerRank: 5,
    },
    {
      id: 'p2_fam_2',
      page: 2,
      name: 'Vortex Gust',
      branch: 'familiar',
      maxRank: 2,
      requires: [{ nodeId: 'p2_fam_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: '+25% Familiar Crit DMG, +3 Assist Light & +8% Assist Lifesteal per rank',
      famCritDmgPerRank: 25,
      famBonusLightPerRank: 3,
      famBonusLifestealPctPerRank: 8,
    },
    {
      id: 'p2_tac_2',
      page: 2,
      name: 'Cloudstep Instinct',
      branch: 'tactical',
      maxRank: 2,
      requires: [{ nodeId: 'p2_tac_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 4,
      costFruitBase: 3,
      costFruitStep: 2,
      costShardsBase: 6,
      summary: 'Hero +2% DMG Red & +4% Status Resist per rank (Max: +5% Roster Resonance)',
      heroDmgRedPerRank: 2,
      heroStatusResistPerRank: 4,
      rosterResonanceBonusAtMax: 0.05,
    },
    {
      id: 'p2_hero_2',
      page: 2,
      name: 'Aether Dive',
      branch: 'hero',
      maxRank: 3,
      requires: [{ nodeId: 'p2_hero_1', minRank: 1 }],
      costDewBase: 10,
      costDewStep: 3,
      costFruitBase: 3,
      costFruitStep: 1,
      summary: 'Hero +2.5% Crit Rate & +8% Crit DMG per rank',
      heroCritRatePerRank: 2.5,
      heroCritDmgPerRank: 8,
    },
    {
      id: 'p2_capstone',
      page: 2,
      name: 'Tempest Sovereign',
      branch: 'capstone',
      maxRank: 2,
      requires: [
        { nodeId: 'p2_fam_2', minRank: 1 },
        { nodeId: 'p2_tac_2', minRank: 1 },
        { nodeId: 'p2_hero_2', minRank: 1 },
      ],
      costDewBase: 14,
      costDewStep: 5,
      costFruitBase: 4,
      costFruitStep: 2,
      costShardsBase: 10,
      summary: 'Familiar +28% AoE DMG · Hero +4% All Stats, +3% Crit Rate & +4% Skill DMG per rank',
      famPowerPctPerRank: 28,
      heroAtkPctPerRank: 4,
      heroDefPctPerRank: 4,
      heroHpPctPerRank: 4,
      heroSpdPctPerRank: 4,
      heroCritRatePerRank: 3,
      heroSkillDmgPerRank: 4,
    },
  ],
};

export const FAMILIAR_PAGE_UNLOCK_LEVELS: Record<1 | 2 | 3 | 4, number> = {
  1: 1,
  2: 41,
  3: 81,
  4: 101,
};

export const FAMILIAR_PAGE_AGE_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'Hatchling',
  2: 'Fledgling',
  3: 'Juvenile',
  4: 'Adult',
};

export function getFamiliarPageUnlockLevel(page: 1 | 2 | 3 | 4): number {
  return FAMILIAR_PAGE_UNLOCK_LEVELS[page] ?? 1;
}

export function getFamiliarSkillTree(familiarId: string): FamiliarSkillNodeDef[] {
  return FAMILIAR_SKILL_TREES[familiarId] ?? FAMILIAR_SKILL_TREES.lumihorn;
}

export function getFamiliarSkillNodesForPage(
  familiarId: string,
  page: 1 | 2 | 3 | 4
): FamiliarSkillNodeDef[] {
  return getFamiliarSkillTree(familiarId).filter((n) => n.page === page);
}

export function getFamiliarNodeRank(
  trees: GameState['familiarSkillTrees'] | undefined,
  familiarId: string,
  nodeId: FamiliarSkillNodeId
): number {
  return Math.max(0, trees?.[familiarId]?.[nodeId] ?? 0);
}

export function getFamiliarPageProgress(
  familiarId: string,
  page: 1 | 2 | 3 | 4,
  trees: GameState['familiarSkillTrees'] | undefined
): { currentRanks: number; maxRanks: number; completed: boolean } {
  const nodes = getFamiliarSkillNodesForPage(familiarId, page);
  let currentRanks = 0;
  let maxRanks = 0;
  for (const node of nodes) {
    maxRanks += node.maxRank;
    currentRanks += Math.min(node.maxRank, getFamiliarNodeRank(trees, familiarId, node.id));
  }
  return {
    currentRanks,
    maxRanks,
    completed: maxRanks > 0 && currentRanks >= maxRanks,
  };
}

export function getFamiliarPart1Progress(
  familiarId: string,
  trees: GameState['familiarSkillTrees'] | undefined
): { currentRanks: number; maxRanks: number; completed: boolean } {
  return getFamiliarPageProgress(familiarId, 1, trees);
}

export function isFamiliarPart1Complete(
  familiarId: string,
  trees: GameState['familiarSkillTrees'] | undefined
): boolean {
  return getFamiliarPageProgress(familiarId, 1, trees).completed;
}

export function isFamiliarPageUnlocked(
  page: 1 | 2 | 3 | 4,
  familiarLevel: number
): boolean {
  return Math.max(0, Math.floor(familiarLevel)) >= getFamiliarPageUnlockLevel(page);
}

export function isFamiliarNodeUnlocked(
  familiarId: string,
  nodeDef: FamiliarSkillNodeDef,
  trees: GameState['familiarSkillTrees'] | undefined,
  familiarLevel = 1
): boolean {
  const reqLv = Math.max(
    nodeDef.minFamiliarLevel ?? 1,
    getFamiliarPageUnlockLevel(nodeDef.page)
  );
  if (familiarLevel < reqLv) {
    return false;
  }
  if (!nodeDef.requires || nodeDef.requires.length === 0) return true;
  return nodeDef.requires.every(
    (req) => getFamiliarNodeRank(trees, familiarId, req.nodeId) >= req.minRank
  );
}

/**
 * Super-hard multi-currency Skill & Stat Tree costs scaling steeply by Age Page (1–4) and Rank.
 */
export function getFamiliarSkillCost(
  nodeDef: FamiliarSkillNodeDef,
  currentRank: number
): { spiritDew: number; soulFruit: number; starShards: number } {
  const rank = Math.max(0, Math.floor(currentRank));
  const page = nodeDef.page;
  const rawDew = nodeDef.costDewBase + rank * nodeDef.costDewStep;
  const rawFruit = nodeDef.costFruitBase
    ? nodeDef.costFruitBase + rank * (nodeDef.costFruitStep ?? 1)
    : 0;
  const rawShards = nodeDef.costShardsBase ? nodeDef.costShardsBase * (rank + 1) : 0;

  if (page === 1) {
    const rankMult = Math.pow(1.48, rank);
    return {
      spiritDew: Math.max(12, Math.round(rawDew * 6 * rankMult)),
      soulFruit: rawFruit > 0 ? Math.max(3, Math.round(rawFruit * 2.8 * Math.pow(1.42, rank))) : 0,
      starShards: rawShards > 0 ? Math.max(24, Math.round(rawShards * 6 * Math.pow(1.45, rank))) : 0,
    };
  }
  if (page === 2) {
    const rankMult = Math.pow(1.56, rank);
    return {
      spiritDew: Math.max(55, Math.round(rawDew * 7.5 * rankMult)),
      soulFruit: Math.max(10, Math.round(Math.max(4, rawFruit) * 3.8 * Math.pow(1.5, rank))),
      starShards: Math.max(48, Math.round(Math.max(6, rawShards) * 7.5 * Math.pow(1.52, rank))),
    };
  }
  if (page === 3) {
    const rankMult = Math.pow(1.66, rank);
    return {
      spiritDew: Math.max(160, Math.round(rawDew * 11 * rankMult)),
      soulFruit: Math.max(28, Math.round(Math.max(5, rawFruit) * 6 * Math.pow(1.58, rank))),
      starShards: Math.max(135, Math.round(Math.max(10, rawShards) * 12 * Math.pow(1.6, rank))),
    };
  }
  // Page 4: Adult (Lv. 101–200) — mythic endgame investment
  const rankMult = Math.pow(1.76, rank);
  return {
    spiritDew: Math.max(420, Math.round(rawDew * 18 * rankMult)),
    soulFruit: Math.max(72, Math.round(Math.max(6, rawFruit) * 10 * Math.pow(1.68, rank))),
    starShards: Math.max(340, Math.round(Math.max(14, rawShards) * 20 * Math.pow(1.7, rank))),
  };
}

/**
 * Familiar Level Scaling — Independent Lv. 1–200 progression across 4 Ages:
 * Lv.1 -> 1.00x | Lv.40 -> 1.47x | Lv.80 -> 1.99x | Lv.100 -> 2.35x | Lv.200 -> 4.35x
 */
export function getFamiliarLevelScale(level: number): number {
  const lv = Math.max(1, Math.min(200, Math.floor(level)));
  if (lv <= 40) {
    return 1 + (lv - 1) * 0.012;
  }
  if (lv <= 80) {
    return 1 + 39 * 0.012 + (lv - 40) * 0.013;
  }
  if (lv <= 100) {
    return 1 + 39 * 0.012 + 40 * 0.013 + (lv - 80) * 0.018;
  }
  return 1 + 39 * 0.012 + 40 * 0.013 + 20 * 0.018 + (lv - 100) * 0.02;
}

/**
 * Super-hard Familiar Training Costs across Lv. 1–200.
 * Higher age brackets also require Soul Fruit and Star Shards.
 */
export function getFamiliarTrainCost(currentLevel: number): {
  gold: number;
  spiritDew: number;
  soulFruit: number;
  starShards: number;
} {
  const lv = Math.max(1, Math.min(199, Math.floor(currentLevel)));
  if (lv < 40) {
    // Hatchling (Lv. 1–40)
    return {
      gold: Math.round(1200 * Math.pow(1.092, lv - 1)),
      spiritDew: Math.round(4 + (lv - 1) * 0.9 + Math.pow(lv, 1.42) * 0.14),
      soulFruit: lv >= 20 ? Math.max(1, Math.floor((lv - 15) / 4)) : 0,
      starShards: 0,
    };
  }
  if (lv < 80) {
    // Fledgling (Lv. 41–80)
    const d = lv - 39;
    return {
      gold: Math.round(46000 * Math.pow(1.06, d)),
      spiritDew: Math.round(72 + d * 4.2 + Math.pow(d, 1.38) * 0.5),
      soulFruit: Math.round(6 + d * 0.48 + Math.pow(d, 1.15) * 0.12),
      starShards: Math.round(10 + d * 1.4),
    };
  }
  if (lv < 100) {
    // Juvenile (Lv. 81–100): sharp Act III wall
    const d = lv - 79;
    return {
      gold: Math.round(1200000 * Math.pow(1.18, d)),
      spiritDew: Math.round(650 + d * 85 + Math.pow(d, 1.85) * 6),
      soulFruit: Math.round(65 + d * 12 + Math.pow(d, 1.65) * 0.9),
      starShards: Math.round(250 + d * 55 + Math.pow(d, 1.75) * 3.5),
    };
  }
  // Adult (Lv. 101–200): super-endgame abyss (steep multi-billion Gold, no trillions)
  const d = lv - 99;
  return {
    gold: Math.round(35000000 + d * 1800000 + Math.pow(d, 2.05) * 65000),
    spiritDew: Math.round(4200 + d * 450 + Math.pow(d, 2.25) * 8),
    soulFruit: Math.round(450 + d * 42 + Math.pow(d, 2.05) * 1.4),
    starShards: Math.round(2200 + d * 260 + Math.pow(d, 2.18) * 5.2),
  };
}

export function isFamiliarMilestoneUnlocked(
  fam: FamiliarDef,
  state: Pick<GameState, 'familiarUnlocked' | 'highestStage' | 'liberatedNodes'>
): boolean {
  if (!state.familiarUnlocked && (state.highestStage ?? 1) < 18) return false;
  if (fam.unlockStage <= 18) return true;
  if ((state.highestStage ?? 1) >= fam.unlockStage) return true;
  if (fam.id === 'emberkit' && state.liberatedNodes.includes('tidehollow')) return true;
  if (fam.id === 'mossbear' && state.liberatedNodes.includes('reef_trade_city')) return true;
  if (fam.id === 'zephyrowl' && state.liberatedNodes.includes('amberfin_pier')) return true;
  return false;
}

export interface FamiliarTreeSummary {
  famPowerPct: number;
  famCritRate: number;
  famCritDmg: number;
  famCooldownReduce: number;
  famBonusLight: number;
  famBonusHealPct: number;
  famArmorBreakPct: number;
  famBonusDebuffTurns: number;
  famBonusLifestealPct: number;
  rosterResonanceBonus: number;
  heroAtkPct: number;
  heroDefPct: number;
  heroHpPct: number;
  heroSpdPct: number;
  heroCritRate: number;
  heroCritDmg: number;
  heroLightGain: number;
  heroDefPen: number;
  heroSkillDmg: number;
  heroDmgRed: number;
  heroLifesteal: number;
  heroStatusResist: number;
}

export function summarizeFamiliarTree(
  familiarId: string,
  trees: GameState['familiarSkillTrees'] | undefined
): FamiliarTreeSummary {
  const nodes = getFamiliarSkillTree(familiarId);
  const out: FamiliarTreeSummary = {
    famPowerPct: 0,
    famCritRate: 0,
    famCritDmg: 0,
    famCooldownReduce: 0,
    famBonusLight: 0,
    famBonusHealPct: 0,
    famArmorBreakPct: 0,
    famBonusDebuffTurns: 0,
    famBonusLifestealPct: 0,
    rosterResonanceBonus: 0,
    heroAtkPct: 0,
    heroDefPct: 0,
    heroHpPct: 0,
    heroSpdPct: 0,
    heroCritRate: 0,
    heroCritDmg: 0,
    heroLightGain: 0,
    heroDefPen: 0,
    heroSkillDmg: 0,
    heroDmgRed: 0,
    heroLifesteal: 0,
    heroStatusResist: 0,
  };

  nodes.forEach((node) => {
    const rank = Math.min(node.maxRank, getFamiliarNodeRank(trees, familiarId, node.id));
    if (rank <= 0) return;
    out.famPowerPct += (node.famPowerPctPerRank ?? 0) * FAMILIAR_TREE_ASSIST_POWER_SCALE * rank;
    out.famCritRate += (node.famCritRatePerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.famCritDmg += (node.famCritDmgPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    if (node.famCooldownReduceAtMax && rank >= node.maxRank) {
      out.famCooldownReduce += node.famCooldownReduceAtMax;
    }
    out.famBonusLight += (node.famBonusLightPerRank ?? 0) * 0.5 * rank;
    out.famBonusHealPct += (node.famBonusHealPctPerRank ?? 0) * 0.5 * rank;
    out.famArmorBreakPct += (node.famArmorBreakPctPerRank ?? 0) * 0.4 * rank;
    if (node.famBonusDebuffTurnsAtMax && rank >= node.maxRank) {
      out.famBonusDebuffTurns += node.famBonusDebuffTurnsAtMax;
    }
    out.famBonusLifestealPct += (node.famBonusLifestealPctPerRank ?? 0) * 0.5 * rank;
    if (node.rosterResonanceBonusAtMax && rank >= node.maxRank) {
      out.rosterResonanceBonus += node.rosterResonanceBonusAtMax * FAMILIAR_TREE_RESONANCE_BONUS_SCALE;
    }

    out.heroAtkPct += (node.heroAtkPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroDefPct += (node.heroDefPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroHpPct += (node.heroHpPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroSpdPct += (node.heroSpdPctPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroCritRate += (node.heroCritRatePerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroCritDmg += (node.heroCritDmgPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroLightGain += (node.heroLightGainPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroDefPen += (node.heroDefPenPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroSkillDmg += (node.heroSkillDmgPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroDmgRed += (node.heroDmgRedPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroLifesteal += (node.heroLifestealPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
    out.heroStatusResist += (node.heroStatusResistPerRank ?? 0) * FAMILIAR_TREE_HERO_STAT_SCALE * rank;
  });

  return out;
}

function fmtNodeVal(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function getFamiliarNodeEffectiveSummary(node: FamiliarSkillNodeDef): string {
  const famParts: string[] = [];
  const heroParts: string[] = [];
  const maxParts: string[] = [];

  if (node.famPowerPctPerRank) famParts.push(`+${fmtNodeVal(node.famPowerPctPerRank * FAMILIAR_TREE_ASSIST_POWER_SCALE)}% Assist DMG`);
  if (node.famCritRatePerRank) famParts.push(`+${fmtNodeVal(node.famCritRatePerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit`);
  if (node.famCritDmgPerRank) famParts.push(`+${fmtNodeVal(node.famCritDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit DMG`);
  if (node.famBonusLightPerRank) famParts.push(`+${fmtNodeVal(node.famBonusLightPerRank * 0.5)} Light`);
  if (node.famBonusHealPctPerRank) famParts.push(`+${fmtNodeVal(node.famBonusHealPctPerRank * 0.5)}% Heal`);
  if (node.famArmorBreakPctPerRank) famParts.push(`+${fmtNodeVal(node.famArmorBreakPctPerRank * 0.4)}% DEF Ignore`);
  if (node.famBonusLifestealPctPerRank) famParts.push(`+${fmtNodeVal(node.famBonusLifestealPctPerRank * 0.5)}% Leech`);

  if (node.heroAtkPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroAtkPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% ATK`);
  if (node.heroDefPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroDefPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% DEF`);
  if (node.heroHpPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroHpPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% HP`);
  if (node.heroSpdPctPerRank) heroParts.push(`+${fmtNodeVal(node.heroSpdPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% SPD`);
  if (node.heroCritRatePerRank) heroParts.push(`+${fmtNodeVal(node.heroCritRatePerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit`);
  if (node.heroCritDmgPerRank) heroParts.push(`+${fmtNodeVal(node.heroCritDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Crit DMG`);
  if (node.heroLightGainPerRank) heroParts.push(`+${fmtNodeVal(node.heroLightGainPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Light Gain`);
  if (node.heroDefPenPerRank) heroParts.push(`+${fmtNodeVal(node.heroDefPenPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% DEF Pen`);
  if (node.heroSkillDmgPerRank) heroParts.push(`+${fmtNodeVal(node.heroSkillDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Skill DMG`);
  if (node.heroDmgRedPerRank) heroParts.push(`+${fmtNodeVal(node.heroDmgRedPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% DMG Red`);
  if (node.heroLifestealPerRank) heroParts.push(`+${fmtNodeVal(node.heroLifestealPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Lifesteal`);
  if (node.heroStatusResistPerRank) heroParts.push(`+${fmtNodeVal(node.heroStatusResistPerRank * FAMILIAR_TREE_HERO_STAT_SCALE)}% Status Res`);

  if (node.famCooldownReduceAtMax) maxParts.push(`-${node.famCooldownReduceAtMax}T Assist CD`);
  if (node.famBonusDebuffTurnsAtMax) maxParts.push(`+${node.famBonusDebuffTurnsAtMax}T Debuff`);
  if (node.rosterResonanceBonusAtMax) {
    maxParts.push(`+${fmtNodeVal(node.rosterResonanceBonusAtMax * FAMILIAR_TREE_RESONANCE_BONUS_SCALE * 100)}% Roster Resonance`);
  }

  const chunks: string[] = [];
  if (famParts.length > 0) chunks.push(`Familiar ${famParts.join(' & ')} / rank`);
  if (heroParts.length > 0) chunks.push(`Hero ${heroParts.join(' & ')} / rank`);
  if (maxParts.length > 0) chunks.push(`Max rank: ${maxParts.join(' & ')}`);
  return chunks.length > 0 ? chunks.join(' · ') : node.summary;
}

export interface ComputedFamiliarHeroBonuses {
  heroAtkPct: number;
  heroDefPct: number;
  heroHpPct: number;
  heroSpdPct: number;
  heroCritRate: number;
  heroCritDmg: number;
  heroLightGain: number;
  heroDefPen: number;
  heroSkillDmg: number;
  heroDmgRed: number;
  heroLifesteal: number;
  heroStatusResist: number;
  resonanceCount: number;
  resonanceSharePct: number;
  activeTree: FamiliarTreeSummary;
}

export function computeFamiliarHeroBonuses(
  state: Pick<
    GameState,
    'familiarUnlocked' | 'activeFamiliarId' | 'ownedFamiliars' | 'familiarSkillTrees' | 'familiarStars'
  >,
  familiars: FamiliarDef[]
): ComputedFamiliarHeroBonuses {
  const emptyTree = summarizeFamiliarTree('lumihorn', undefined);
  if (!state.familiarUnlocked) {
    return {
      heroAtkPct: 0,
      heroDefPct: 0,
      heroHpPct: 0,
      heroSpdPct: 0,
      heroCritRate: 0,
      heroCritDmg: 0,
      heroLightGain: 0,
      heroDefPen: 0,
      heroSkillDmg: 0,
      heroDmgRed: 0,
      heroLifesteal: 0,
      heroStatusResist: 0,
      resonanceCount: 0,
      resonanceSharePct: Math.round(FAMILIAR_TREE_RESONANCE_BASE * 100),
      activeTree: emptyTree,
    };
  }

  const activeFam = state.activeFamiliarId
    ? familiars.find((f) => f.id === state.activeFamiliarId) ?? null
    : null;
  const activeLv = activeFam ? Math.max(1, state.ownedFamiliars[activeFam.id] ?? 1) : 0;
  const activeStars = activeFam ? Math.max(1, Math.min(5, state.familiarStars?.[activeFam.id] ?? 1)) : 1;
  const starMult = 1 + (activeStars - 1) * 0.04;
  const activeScale = activeFam ? getFamiliarLevelScale(activeLv) * starMult : 0;
  const activeTree = activeFam
    ? summarizeFamiliarTree(activeFam.id, state.familiarSkillTrees)
    : emptyTree;

  let heroAtkPct = activeFam ? activeFam.atkBonusPct * activeScale + activeTree.heroAtkPct : 0;
  let heroDefPct = activeFam ? activeFam.defBonusPct * activeScale + activeTree.heroDefPct : 0;
  let heroHpPct = activeFam ? activeFam.hpBonusPct * activeScale + activeTree.heroHpPct : 0;
  let heroSpdPct = activeFam ? activeFam.spdBonusPct * activeScale + activeTree.heroSpdPct : 0;
  let heroCritRate = activeFam
    ? activeFam.critBonusPct * activeScale * 0.4 + activeTree.heroCritRate
    : 0;
  let heroCritDmg = activeFam ? activeTree.heroCritDmg : 0;
  let heroLightGain = activeFam ? activeTree.heroLightGain : 0;
  let heroDefPen = activeFam ? activeTree.heroDefPen : 0;
  let heroSkillDmg = activeFam ? activeTree.heroSkillDmg : 0;
  let heroDmgRed = activeFam ? activeTree.heroDmgRed : 0;
  let heroLifesteal = activeFam ? activeTree.heroLifesteal : 0;
  let heroStatusResist = activeFam ? activeTree.heroStatusResist : 0;

  const resonanceShare = Math.min(
    FAMILIAR_TREE_RESONANCE_CAP,
    FAMILIAR_TREE_RESONANCE_BASE + activeTree.rosterResonanceBonus
  );

  // Passive Roster Resonance: benched hatched familiars share 25%–35% of their Skill & Stat Tree bonuses
  let resonanceCount = 0;
  familiars.forEach((fam) => {
    if (fam.id === activeFam?.id) return;
    if ((state.ownedFamiliars[fam.id] ?? 0) <= 0) return;
    resonanceCount += 1;
    const t = summarizeFamiliarTree(fam.id, state.familiarSkillTrees);
    heroAtkPct += t.heroAtkPct * resonanceShare;
    heroDefPct += t.heroDefPct * resonanceShare;
    heroHpPct += t.heroHpPct * resonanceShare;
    heroSpdPct += t.heroSpdPct * resonanceShare;
    heroCritRate += t.heroCritRate * resonanceShare;
    heroCritDmg += t.heroCritDmg * resonanceShare;
    heroLightGain += t.heroLightGain * resonanceShare;
    heroDefPen += t.heroDefPen * resonanceShare;
    heroSkillDmg += t.heroSkillDmg * resonanceShare;
    heroDmgRed += t.heroDmgRed * resonanceShare;
    heroLifesteal += t.heroLifesteal * resonanceShare;
    heroStatusResist += t.heroStatusResist * resonanceShare;
  });

  return {
    heroAtkPct: Number(heroAtkPct.toFixed(1)),
    heroDefPct: Number(heroDefPct.toFixed(1)),
    heroHpPct: Number(heroHpPct.toFixed(1)),
    heroSpdPct: Number(heroSpdPct.toFixed(1)),
    heroCritRate: Number(heroCritRate.toFixed(1)),
    heroCritDmg: Math.round(heroCritDmg),
    heroLightGain: Math.round(heroLightGain),
    heroDefPen: Number(heroDefPen.toFixed(1)),
    heroSkillDmg: Number(heroSkillDmg.toFixed(1)),
    heroDmgRed: Number(heroDmgRed.toFixed(1)),
    heroLifesteal: Number(heroLifesteal.toFixed(1)),
    heroStatusResist: Number(heroStatusResist.toFixed(1)),
    resonanceCount,
    resonanceSharePct: Math.round(resonanceShare * 100),
    activeTree,
  };
}

export interface EvolvedFamiliarAssist {
  stage: 1 | 2 | 3 | 4;
  stageLabel: string;
  name: string;
  desc: string;
  isNewSkill: boolean;
  isAoe: boolean;
  atkPctMult: number;
  bonusLightGain: number;
  bonusHealPct: number;
  debuff?: FamiliarDef['assistApplyDebuff'];
  selfBuff?: FamiliarDef['assistSelfBuff'];
}

const EVOLVED_SKILL_TITLES: Record<string, { s3: string; s4: string }> = {
  lumihorn: { s3: 'Starlight Prism', s4: 'Astral Eclipse Nova' },
  emberkit: { s3: 'Wildfire Rend', s4: 'Solar Cataclysm Fang' },
  mossbear: { s3: 'Heartwood Slam', s4: 'Worldtree Bastion' },
  zephyrowl: { s3: 'Cyclone Pinion', s4: 'Tempest Sovereign Gale' },
  zephryn: { s3: 'Cloud-Wing Tempest', s4: 'Sky-Wyvern Zenith' },
  astraling: { s3: 'Orrery Convergence', s4: 'Celestial Eternity' },
  stormroc: { s3: 'Thundercrest Dive', s4: 'Skybreaker Apex' },
  chimera_chime: { s3: 'Jade Belfry Chorus', s4: 'Eternal Sanctum Toll' },
  skymanta: { s3: 'Aether Tide Sweep', s4: 'Limitless Sky-Current' },
  solarisfox: { s3: 'Twin-Tail Flare', s4: 'Sunwind Sovereign' },
  ironbeak: { s3: 'Crimson Sky-Breath', s4: 'Fallen Throne Roar' },
  nyx_wisp: { s3: 'Umbral Moon Dust', s4: 'Sovereign Eclipse Requiem' },
};

/**
 * Returns the familiar's active assist skill evolved for its current Age:
 * - Stage 1 (Hatchling, Lv.1–40): Base assist skill
 * - Stage 2 (Fledgling, Lv.41–80): Upgraded skill (II, stronger multiplier/utility)
 * - Stage 3 (Juvenile, Lv.81–100): New evolved skill (unique name, extra turn, bonus utility)
 * - Stage 4 (Adult, Lv.101–200): New Adult Sovereign skill (AoE unlocked + peak power)
 */
export function getFamiliarEvolvedAssist(
  fam: FamiliarDef,
  level: number
): EvolvedFamiliarAssist {
  const evo = getFamiliarEvolutionStage(level);
  const titles = EVOLVED_SKILL_TITLES[fam.id] ?? {
    s3: `${fam.assistName} III`,
    s4: `Sovereign ${fam.assistName}`,
  };

  if (evo.stage === 1) {
    return {
      stage: 1,
      stageLabel: evo.label,
      name: fam.assistName,
      desc: fam.assistDesc,
      isNewSkill: false,
      isAoe: Boolean(fam.assistIsAoe),
      atkPctMult: 1,
      bonusLightGain: 0,
      bonusHealPct: 0,
      debuff: fam.assistApplyDebuff,
      selfBuff: fam.assistSelfBuff,
    };
  }

  if (evo.stage === 2) {
    return {
      stage: 2,
      stageLabel: evo.label,
      name: `${fam.assistName} II`,
      desc: `Upgraded Fledgling strike (+18% DMG, +2% Light${
        fam.assistHealPct ? ', +1.5% Heal' : ''
      }). ${fam.assistDesc}`,
      isNewSkill: false,
      isAoe: Boolean(fam.assistIsAoe),
      atkPctMult: 1.18,
      bonusLightGain: 2,
      bonusHealPct: fam.assistHealPct ? 1.5 : 0,
      debuff: fam.assistApplyDebuff
        ? {
            ...fam.assistApplyDebuff,
            value: Math.round(fam.assistApplyDebuff.value * 1.25),
          }
        : undefined,
      selfBuff: fam.assistSelfBuff
        ? {
            ...fam.assistSelfBuff,
            value: Math.round(fam.assistSelfBuff.value * 1.25),
          }
        : undefined,
    };
  }

  if (evo.stage === 3) {
    const newDebuff: FamiliarDef['assistApplyDebuff'] = fam.assistApplyDebuff
      ? {
          ...fam.assistApplyDebuff,
          name: `${fam.assistApplyDebuff.name} II`,
          turns: fam.assistApplyDebuff.turns + 1,
          value: Math.round(fam.assistApplyDebuff.value * 1.55),
        }
      : fam.element === 'Ember'
      ? {
          id: 'burn',
          name: 'Juvenile Ignition',
          turns: 2,
          value: 5,
          color: fam.primaryColor,
          desc: 'Scorches enemy HP each turn',
        }
      : fam.element === 'Verdant'
      ? {
          id: 'weaken',
          name: 'Briar Suppress',
          turns: 2,
          value: 14,
          color: fam.primaryColor,
          desc: '-14% enemy ATK for 2 turns',
        }
      : {
          id: 'marked',
          name: 'Evolved Mark',
          turns: 2,
          value: 12,
          color: fam.primaryColor,
          desc: 'Target takes +12% DMG for 2 turns',
        };
    const newSelfBuff: FamiliarDef['assistSelfBuff'] = fam.assistSelfBuff
      ? {
          ...fam.assistSelfBuff,
          name: `${fam.assistSelfBuff.name} II`,
          turns: fam.assistSelfBuff.turns + 1,
          value: Math.round(fam.assistSelfBuff.value * 1.5),
        }
      : {
          id: fam.element === 'Verdant' ? 'aegis' : 'frenzy',
          name: `${fam.name} Resonance`,
          turns: 2,
          value: 10,
          color: fam.primaryColor,
          desc:
            fam.element === 'Verdant'
              ? '+10% Hero DEF & Ward for 2 turns'
              : '+10% Hero ATK for 2 turns',
        };
    return {
      stage: 3,
      stageLabel: evo.label,
      name: titles.s3,
      desc: `New Juvenile Skill (+38% DMG, +4% Light, +${
        fam.assistHealPct ? '3' : '2'
      }% Heal, +1T effects, unlocks ${newDebuff.name} & ${newSelfBuff.name}).`,
      isNewSkill: true,
      isAoe: Boolean(fam.assistIsAoe),
      atkPctMult: 1.38,
      bonusLightGain: 4,
      bonusHealPct: fam.assistHealPct ? 3 : 2,
      debuff: newDebuff,
      selfBuff: newSelfBuff,
    };
  }

  // Stage 4: Adult (Lv. 101–200) — Sovereign AoE skill unlocked!
  const adultDebuff: FamiliarDef['assistApplyDebuff'] = fam.assistApplyDebuff
    ? {
        ...fam.assistApplyDebuff,
        name: `Sovereign ${fam.assistApplyDebuff.name}`,
        turns: fam.assistApplyDebuff.turns + 1,
        value: Math.round(fam.assistApplyDebuff.value * 1.9),
      }
    : {
        id: fam.element === 'Ember' ? 'armor_break' : 'marked',
        name: `${fam.name} Break`,
        turns: 3,
        value: 18,
        color: fam.primaryColor,
        desc:
          fam.element === 'Ember'
            ? '-18% enemy DEF for 3 turns'
            : 'Foes take +18% DMG for 3 turns',
      };
  const adultSelfBuff: FamiliarDef['assistSelfBuff'] = fam.assistSelfBuff
    ? {
        ...fam.assistSelfBuff,
        name: `Sovereign ${fam.assistSelfBuff.name}`,
        turns: fam.assistSelfBuff.turns + 1,
        value: Math.round(fam.assistSelfBuff.value * 1.85),
      }
    : {
        id: fam.element === 'Verdant' ? 'aegis' : 'frenzy',
        name: `${fam.name} Crown`,
        turns: 3,
        value: 16,
        color: fam.accentColor,
        desc:
          fam.element === 'Verdant'
            ? '+16% Hero DEF & Ward for 3 turns'
            : '+16% Hero ATK for 3 turns',
      };
  return {
    stage: 4,
    stageLabel: evo.label,
    name: titles.s4,
    desc: `New Adult Sovereign AoE Skill (+68% DMG, +6% Light, +${
      fam.assistHealPct ? '5' : '3.5'
    }% Heal, hits ALL foes with ${adultDebuff.name} & grants ${adultSelfBuff.name}).`,
    isNewSkill: true,
    isAoe: true,
    atkPctMult: 1.68,
    bonusLightGain: 6,
    bonusHealPct: fam.assistHealPct ? 5 : 3.5,
    debuff: adultDebuff,
    selfBuff: adultSelfBuff,
  };
}

export interface FamiliarCombatProfile {
  familiar: FamiliarDef;
  level: number;
  evolutionStage: 1 | 2 | 3 | 4;
  evolutionLabel: string;
  evolvedAssist: EvolvedFamiliarAssist;
  powerMult: number;
  cooldownTurns: number;
  cooldownSec: number;
  effectiveAtkPct: number;
  effectiveAtk: number;
  critRate: number;
  critDmg: number;
  lightGain: number;
  healPct: number;
  armorBreakPct: number;
  bonusDebuffTurns: number;
  bonusLifestealPct: number;
  tree: FamiliarTreeSummary;
}

export function getFamiliarCombatProfile(
  fam: FamiliarDef,
  level: number,
  trees: GameState['familiarSkillTrees'] | undefined,
  heroStats: Pick<ComputedStats, 'atk' | 'critRate' | 'critDmg'>,
  stars = 1
): FamiliarCombatProfile {
  const safeLv = Math.max(1, Math.min(200, level));
  const safeStars = Math.max(1, Math.min(5, stars));
  const starMult = 1 + (safeStars - 1) * 0.04;
  const evo = getFamiliarEvolutionStage(safeLv);
  const evolvedAssist = getFamiliarEvolvedAssist(fam, safeLv);
  const tree = summarizeFamiliarTree(fam.id, trees);
  const levelScale = getFamiliarLevelScale(safeLv);
  const powerMult = Number(
    ((levelScale + (starMult - 1) + tree.famPowerPct / 100) * evolvedAssist.atkPctMult).toFixed(3)
  );
  const cooldownTurns = Math.max(2, fam.assistCooldownTurns - tree.famCooldownReduce);
  const cooldownSec = Number((cooldownTurns * 3.0).toFixed(1));
  const effectiveAtkPct = Math.round(fam.assistAtkPct * powerMult);
  const effectiveAtk = Math.max(8, Math.round((heroStats.atk * effectiveAtkPct) / 100));
  const critRate = Math.min(70, Math.round(10 + fam.critBonusPct + tree.famCritRate));
  const critDmg = Math.round(140 + tree.famCritDmg);
  const lightGain = Math.round(
    (fam.assistLightGain ?? 0) + evolvedAssist.bonusLightGain + tree.famBonusLight
  );
  const healPct = Number(
    ((fam.assistHealPct ?? 0) + evolvedAssist.bonusHealPct + tree.famBonusHealPct).toFixed(1)
  );

  return {
    familiar: fam,
    level: safeLv,
    evolutionStage: evo.stage,
    evolutionLabel: evo.label,
    evolvedAssist,
    powerMult,
    cooldownTurns,
    cooldownSec,
    effectiveAtkPct,
    effectiveAtk,
    critRate,
    critDmg,
    lightGain,
    healPct,
    armorBreakPct: Math.min(45, Number(tree.famArmorBreakPct.toFixed(1))),
    bonusDebuffTurns: tree.famBonusDebuffTurns,
    bonusLifestealPct: Number(tree.famBonusLifestealPct.toFixed(1)),
    tree,
  };
}

// Register full 16-node base trees for all 8 unique Act III Aetheris familiars
function buildAct3FamiliarTree(
  theme: {
    core: string;
    fam1: string;
    tac1: string;
    hero1: string;
    fam2: string;
    tac2: string;
    hero2: string;
    cap: string;
    p2Core: string;
    p2Cap: string;
  },
  bias: { atk: number; def: number; hp: number; crit: number; light: number; skill: number }
): FamiliarSkillNodeDef[] {
  return [
    { id: 'root', page: 1, name: theme.core, branch: 'core', maxRank: 3, costDewBase: 3, costDewStep: 1, summary: `Familiar +12% Assist DMG · Hero +${bias.atk}% ATK & +${bias.def}% DEF per rank`, famPowerPctPerRank: 12, heroAtkPctPerRank: bias.atk, heroDefPctPerRank: bias.def },
    { id: 'fam_1', page: 1, name: theme.fam1, branch: 'familiar', maxRank: 3, requires: [{ nodeId: 'root', minRank: 1 }], costDewBase: 4, costDewStep: 1, summary: `Familiar +15% Assist DMG & +${bias.crit}% Crit Rate per rank`, famPowerPctPerRank: 15, famCritRatePerRank: bias.crit },
    { id: 'tac_1', page: 1, name: theme.tac1, branch: 'tactical', maxRank: 3, requires: [{ nodeId: 'root', minRank: 1 }], costDewBase: 4, costDewStep: 2, summary: `Hero +${bias.skill}% Skill DMG & +2% DEF Pen per rank`, heroSkillDmgPerRank: bias.skill, heroDefPenPerRank: 2, famArmorBreakPctPerRank: 4 },
    { id: 'hero_1', page: 1, name: theme.hero1, branch: 'hero', maxRank: 3, requires: [{ nodeId: 'root', minRank: 1 }], costDewBase: 4, costDewStep: 1, summary: `Hero +${bias.hp}% HP & +${bias.light}% Light Gain per rank`, heroHpPctPerRank: bias.hp, heroLightGainPerRank: bias.light },
    { id: 'fam_2', page: 1, name: theme.fam2, branch: 'familiar', maxRank: 2, requires: [{ nodeId: 'fam_1', minRank: 2 }], costDewBase: 5, costDewStep: 3, costFruitBase: 1, costFruitStep: 1, summary: '+22% Familiar Crit DMG & +3 Assist Light (Max: -1 Assist Turn)', famCritDmgPerRank: 22, famBonusLightPerRank: 3, famCooldownReduceAtMax: 1 },
    { id: 'tac_2', page: 1, name: theme.tac2, branch: 'tactical', maxRank: 2, requires: [{ nodeId: 'tac_1', minRank: 2 }], costDewBase: 5, costDewStep: 2, costFruitBase: 1, costFruitStep: 1, summary: 'Hero +3% Status Resist · Familiar heals Hero 6% of DMG dealt', heroStatusResistPerRank: 3, famBonusLifestealPctPerRank: 6 },
    { id: 'hero_2', page: 1, name: theme.hero2, branch: 'hero', maxRank: 3, requires: [{ nodeId: 'hero_1', minRank: 2 }], costDewBase: 5, costDewStep: 2, costFruitBase: 1, costFruitStep: 1, summary: `Hero +${bias.crit}% Crit Rate & +8% Crit DMG per rank`, heroCritRatePerRank: Math.max(1, Math.round(bias.crit / 2)), heroCritDmgPerRank: 8 },
    { id: 'capstone', page: 1, name: theme.cap, branch: 'capstone', maxRank: 2, requires: [{ nodeId: 'fam_2', minRank: 2 }, { nodeId: 'tac_2', minRank: 2 }, { nodeId: 'hero_2', minRank: 2 }], costDewBase: 7, costDewStep: 3, costFruitBase: 2, costFruitStep: 1, costShardsBase: 5, summary: 'Familiar +22% Assist DMG · Hero +3% All Stats & +3% Skill DMG per rank', famPowerPctPerRank: 22, heroAtkPctPerRank: 3, heroDefPctPerRank: 3, heroHpPctPerRank: 3, heroSpdPctPerRank: 3, heroSkillDmgPerRank: 3 },
    { id: 'p2_root', page: 2, minFamiliarLevel: 41, name: theme.p2Core, branch: 'core', maxRank: 3, costDewBase: 8, costDewStep: 2, costFruitBase: 2, costFruitStep: 1, summary: 'Familiar +16% Assist DMG · Hero +4% ATK & +3% Skill DMG per rank', famPowerPctPerRank: 16, heroAtkPctPerRank: 4, heroSkillDmgPerRank: 3 },
    { id: 'p2_fam_1', page: 2, minFamiliarLevel: 41, name: `${theme.fam1} II`, branch: 'familiar', maxRank: 3, requires: [{ nodeId: 'p2_root', minRank: 1 }], costDewBase: 9, costDewStep: 3, costFruitBase: 2, costFruitStep: 1, summary: 'Familiar +20% Assist DMG & +6% Crit Rate per rank', famPowerPctPerRank: 20, famCritRatePerRank: 6 },
    { id: 'p2_tac_1', page: 2, minFamiliarLevel: 41, name: `${theme.tac1} II`, branch: 'tactical', maxRank: 3, requires: [{ nodeId: 'p2_root', minRank: 1 }], costDewBase: 9, costDewStep: 3, costFruitBase: 2, costFruitStep: 1, summary: 'Hero +2.5% DEF Pen & +3% Skill DMG · Familiar ignores +6% DEF', heroDefPenPerRank: 2.5, heroSkillDmgPerRank: 3, famArmorBreakPctPerRank: 6 },
    { id: 'p2_hero_1', page: 2, minFamiliarLevel: 41, name: `${theme.hero1} II`, branch: 'hero', maxRank: 3, requires: [{ nodeId: 'p2_root', minRank: 1 }], costDewBase: 9, costDewStep: 3, costFruitBase: 2, costFruitStep: 1, summary: 'Hero +4% HP, +4% DEF & +5% Light Gain per rank', heroHpPctPerRank: 4, heroDefPctPerRank: 4, heroLightGainPerRank: 5 },
    { id: 'p2_fam_2', page: 2, minFamiliarLevel: 41, name: `${theme.fam2} II`, branch: 'familiar', maxRank: 2, requires: [{ nodeId: 'p2_fam_1', minRank: 2 }], costDewBase: 11, costDewStep: 4, costFruitBase: 3, costFruitStep: 2, costShardsBase: 6, summary: '+26% Familiar Crit DMG, +4 Light & +2% Hero Heal per rank', famCritDmgPerRank: 26, famBonusLightPerRank: 4, famBonusHealPctPerRank: 2 },
    { id: 'p2_tac_2', page: 2, minFamiliarLevel: 41, name: `${theme.tac2} II`, branch: 'tactical', maxRank: 2, requires: [{ nodeId: 'p2_tac_1', minRank: 2 }], costDewBase: 11, costDewStep: 4, costFruitBase: 3, costFruitStep: 2, costShardsBase: 6, summary: 'Hero +4% DMG Red · +1 Assist Debuff Turn (Max)', heroDmgRedPerRank: 4, famBonusDebuffTurnsAtMax: 1 },
    { id: 'p2_hero_2', page: 2, minFamiliarLevel: 41, name: `${theme.hero2} II`, branch: 'hero', maxRank: 3, requires: [{ nodeId: 'p2_hero_1', minRank: 2 }], costDewBase: 11, costDewStep: 3, costFruitBase: 3, costFruitStep: 1, summary: 'Hero +3% Crit Rate & +10% Crit DMG per rank', heroCritRatePerRank: 3, heroCritDmgPerRank: 10 },
    { id: 'p2_capstone', page: 2, minFamiliarLevel: 41, name: theme.p2Cap, branch: 'capstone', maxRank: 2, requires: [{ nodeId: 'p2_fam_2', minRank: 2 }, { nodeId: 'p2_tac_2', minRank: 2 }, { nodeId: 'p2_hero_2', minRank: 2 }], costDewBase: 14, costDewStep: 4, costFruitBase: 4, costFruitStep: 2, costShardsBase: 8, summary: 'Familiar +30% Assist DMG · Hero +5% All Stats & +5% Skill DMG per rank', famPowerPctPerRank: 30, heroAtkPctPerRank: 5, heroDefPctPerRank: 5, heroHpPctPerRank: 5, heroSpdPctPerRank: 5, heroSkillDmgPerRank: 5 },
  ];
}

FAMILIAR_SKILL_TREES.zephryn = buildAct3FamiliarTree({ core: 'Slipstream Bond', fam1: 'Cloud-Wing Slash', tac1: 'Cyclone Shear', hero1: 'Updraft Cadence', fam2: 'Tempest Volley', tac2: 'Tailwind Mend', hero2: 'Wyvern Precision', cap: 'Sovereign Slipstream', p2Core: 'Gale Ascension', p2Cap: 'Sky-Wyvern Zenith' }, { atk: 3, def: 2, hp: 2, crit: 6, light: 5, skill: 2.5 });
FAMILIAR_SKILL_TREES.astraling = buildAct3FamiliarTree({ core: 'Orrery Harmony', fam1: 'Brass Resonance', tac1: 'Prism Alignment', hero1: 'Sapphire Ward', fam2: 'Star-Ring Pulse', tac2: 'Aether Siphon', hero2: 'Astrolabe Focus', cap: 'Celestial Sync', p2Core: 'Grand Astrolabe', p2Cap: 'Harmonic Eternity' }, { atk: 2, def: 4, hp: 4, crit: 4, light: 7, skill: 2.5 });
FAMILIAR_SKILL_TREES.stormroc = buildAct3FamiliarTree({ core: 'Thundercrest Pact', fam1: 'Lightning Dive', tac1: 'Spark Sunder', hero1: 'Gale Momentum', fam2: 'Tempest Pinion', tac2: 'Arc Leech', hero2: 'Raptor Sight', cap: 'Stormlord Descent', p2Core: 'Skybreaker Crest', p2Cap: 'Apex Thunderroc' }, { atk: 4, def: 1, hp: 2, crit: 8, light: 4, skill: 3 });
FAMILIAR_SKILL_TREES.chimera_chime = buildAct3FamiliarTree({ core: 'Sanctum Toll', fam1: 'Bronze Echo', tac1: 'Talisman Seal', hero1: 'Pagoda Bastion', fam2: 'Resonant Wave', tac2: 'Prayer Hum', hero2: 'Chime Calm', cap: 'Grand Bell Chorus', p2Core: 'Jade Belfry', p2Cap: 'Eternal Resonance' }, { atk: 2, def: 5, hp: 5, crit: 3, light: 6, skill: 2 });
FAMILIAR_SKILL_TREES.skymanta = buildAct3FamiliarTree({ core: 'Cloud-Tide Bond', fam1: 'Dew-Mist Wing', tac1: 'Current Break', hero1: 'Sky-Sea Vitality', fam2: 'Tidal Glide', tac2: 'Mist Renewal', hero2: 'Horizon Grace', cap: 'Serene Sky-Current', p2Core: 'Aether Ocean', p2Cap: 'Limitless Glide' }, { atk: 2, def: 3, hp: 5, crit: 4, light: 5, skill: 2.5 });
FAMILIAR_SKILL_TREES.solarisfox = buildAct3FamiliarTree({ core: 'Sun-Tail Covenant', fam1: 'Solaris Spark', tac1: 'Radiant Sear', hero1: 'Dawn Vitality', fam2: 'Twin-Tail Nova', tac2: 'Warmth Drain', hero2: 'Kitsune Glint', cap: 'Solaris Zenith', p2Core: 'Sunwind Crown', p2Cap: 'Blazing Twin-Star' }, { atk: 4, def: 1, hp: 2, crit: 9, light: 5, skill: 3 });
FAMILIAR_SKILL_TREES.ironbeak = buildAct3FamiliarTree({ core: 'Ancient Blood-Pact', fam1: 'Crimson Fang', tac1: 'Dragon Sunder', hero1: 'Ruby Scales', fam2: 'Rending Breath', tac2: 'Blood Tithe', hero2: 'Drake Fury', cap: 'Ancient Sovereign', p2Core: 'Fallen Throne Roar', p2Cap: 'Crimson Sky-Wyrm' }, { atk: 5, def: 3, hp: 3, crit: 8, light: 4, skill: 3.5 });
FAMILIAR_SKILL_TREES.nyx_wisp = buildAct3FamiliarTree({ core: 'Lunar Eclipse Bond', fam1: 'Void Dust', tac1: 'Veil Fracture', hero1: 'Crescent Aegis', fam2: 'Starlight Shroud', tac2: 'Night Siphon', hero2: 'Moth-Wing Gaze', cap: 'Eclipse Requiem', p2Core: 'Umbral Moon', p2Cap: 'Sovereign Eclipse' }, { atk: 3, def: 2, hp: 3, crit: 7, light: 7, skill: 3 });

// Expand ALL 12 familiars with hard Page 3 (Juvenile · Lv.81–100) & Page 4 (Adult · Lv.101–200) trees (32 nodes total each)
function appendHigherAgePages() {
  const PAGE_MULT: Record<3 | 4, number> = { 3: 1.4, 4: 1.95 };
  const PAGE_TAG: Record<3 | 4, string> = { 3: 'III', 4: 'IV' };
  const PAGE_LABEL: Record<3 | 4, string> = { 3: 'Juvenile', 4: 'Adult' };
  const PAGE_MIN_LV: Record<3 | 4, number> = { 3: 81, 4: 101 };
  const SLOT_IDS: Array<{ base: string; reqBase?: string; minReq?: number }> = [
    { base: 'root' },
    { base: 'fam_1', reqBase: 'root', minReq: 2 },
    { base: 'tac_1', reqBase: 'root', minReq: 2 },
    { base: 'hero_1', reqBase: 'root', minReq: 2 },
    { base: 'fam_2', reqBase: 'fam_1', minReq: 2 },
    { base: 'tac_2', reqBase: 'tac_1', minReq: 2 },
    { base: 'hero_2', reqBase: 'hero_1', minReq: 2 },
    { base: 'capstone' },
  ];

  const scaleVal = (v: number | undefined, mult: number) =>
    v === undefined ? undefined : Number((v * mult).toFixed(1));

  Object.keys(FAMILIAR_SKILL_TREES).forEach((famId) => {
    const existing = FAMILIAR_SKILL_TREES[famId];
    if (existing.some((n) => n.page === 3 || n.page === 4)) return;

    // Tighten Page 2 prerequisites and remove hard Part 1 completion block (Page 2 unlocks at Lv. 41 Fledgling)
    const normalizedBase = existing.map((n) => {
      if (n.page === 2) {
        return {
          ...n,
          requiresPart1Complete: false,
          minFamiliarLevel: 41,
          maxRank: Math.max(n.maxRank, n.branch === 'capstone' ? 3 : 3),
          requires: n.requires?.map((r) => ({ ...r, minRank: Math.max(r.minRank, n.id === 'p2_capstone' ? 2 : r.nodeId === 'p2_root' ? 1 : 2) })),
        };
      }
      return {
        ...n,
        minFamiliarLevel: 1,
      };
    });

    const p2Nodes = normalizedBase.filter((n) => n.page === 2);
    const added: FamiliarSkillNodeDef[] = [];

    ([3, 4] as const).forEach((page) => {
      const mult = PAGE_MULT[page];
      const prefix = `p${page}_`;
      const minLv = PAGE_MIN_LV[page];
      const suffix = PAGE_TAG[page];
      const ageLabel = PAGE_LABEL[page];

      SLOT_IDS.forEach((slot) => {
        const src =
          p2Nodes.find((n) => n.id === `p2_${slot.base}`) ??
          normalizedBase.find((n) => n.id === slot.base);
        if (!src) return;

        const cleanName = src.name.replace(/\s+(II|III|IV)$/i, '');
        const nodeId = `${prefix}${slot.base}`;
        const maxRank = page === 4 ? (slot.base === 'capstone' ? 5 : 4) : slot.base === 'capstone' ? 4 : 3;

        let requires: Array<{ nodeId: FamiliarSkillNodeId; minRank: number }> | undefined;
        if (slot.base === 'capstone') {
          requires = [
            { nodeId: `${prefix}fam_2`, minRank: page === 4 ? 3 : 2 },
            { nodeId: `${prefix}tac_2`, minRank: page === 4 ? 3 : 2 },
            { nodeId: `${prefix}hero_2`, minRank: page === 4 ? 3 : 2 },
          ];
        } else if (slot.reqBase) {
          requires = [{ nodeId: `${prefix}${slot.reqBase}`, minRank: slot.minReq ?? 2 }];
        }

        added.push({
          ...src,
          id: nodeId,
          page,
          minFamiliarLevel: minLv,
          requiresPart1Complete: false,
          name: slot.base === 'capstone' ? `${cleanName} · ${ageLabel}` : `${cleanName} ${suffix}`,
          maxRank,
          requires,
          costDewBase: Math.round(src.costDewBase * (page === 4 ? 1.5 : 1.25)),
          costDewStep: Math.round(src.costDewStep * (page === 4 ? 1.6 : 1.3)),
          costFruitBase: Math.max(3, Math.round((src.costFruitBase ?? 3) * (page === 4 ? 1.5 : 1.25))),
          costFruitStep: Math.max(1, Math.round((src.costFruitStep ?? 1) * (page === 4 ? 1.5 : 1.25))),
          costShardsBase: Math.max(6, Math.round((src.costShardsBase ?? 6) * (page === 4 ? 1.6 : 1.25))),
          famPowerPctPerRank: scaleVal(src.famPowerPctPerRank, mult),
          famCritRatePerRank: scaleVal(src.famCritRatePerRank, mult),
          famCritDmgPerRank: scaleVal(src.famCritDmgPerRank, mult),
          famBonusLightPerRank: scaleVal(src.famBonusLightPerRank, mult),
          famBonusHealPctPerRank: scaleVal(src.famBonusHealPctPerRank, mult),
          famArmorBreakPctPerRank: scaleVal(src.famArmorBreakPctPerRank, mult),
          famBonusLifestealPctPerRank: scaleVal(src.famBonusLifestealPctPerRank, mult),
          heroAtkPctPerRank: scaleVal(src.heroAtkPctPerRank, mult),
          heroDefPctPerRank: scaleVal(src.heroDefPctPerRank, mult),
          heroHpPctPerRank: scaleVal(src.heroHpPctPerRank, mult),
          heroSpdPctPerRank: scaleVal(src.heroSpdPctPerRank, mult),
          heroCritRatePerRank: scaleVal(src.heroCritRatePerRank, mult),
          heroCritDmgPerRank: scaleVal(src.heroCritDmgPerRank, mult),
          heroLightGainPerRank: scaleVal(src.heroLightGainPerRank, mult),
          heroDefPenPerRank: scaleVal(src.heroDefPenPerRank, mult),
          heroSkillDmgPerRank: scaleVal(src.heroSkillDmgPerRank, mult),
          heroDmgRedPerRank: scaleVal(src.heroDmgRedPerRank, mult),
          heroLifestealPerRank: scaleVal(src.heroLifestealPerRank, mult),
          heroStatusResistPerRank: scaleVal(src.heroStatusResistPerRank, mult),
          summary: `${ageLabel} Tier (${page === 4 ? 'Lv.101–200' : 'Lv.81–100'}) · ${src.summary}`,
        });
      });
    });

    FAMILIAR_SKILL_TREES[famId] = [...normalizedBase, ...added];
  });
}

appendHigherAgePages();

