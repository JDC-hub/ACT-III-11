import type { GameState, TroopFormation, TroopUnitId } from '../types/game';

// ============================================================
// Troop Counter Roles & Formation (Front / Mid / Back)
// ============================================================
export type FormationRole = 'front' | 'mid' | 'back';

export interface FormationSlotMeta {
  slot: FormationRole;
  title: string;
  roleLabel: string;
  bonusLabel: string;
  color: string;
  recommended: TroopUnitId[];
}

export const FORMATION_SLOTS: FormationSlotMeta[] = [
  {
    slot: 'front',
    title: 'Front · Vanguard',
    roleLabel: 'Absorbs Cleave',
    bonusLabel: '+6% DMG Red',
    color: '#60A5FA',
    recommended: ['swordsman', 'cavalry'],
  },
  {
    slot: 'mid',
    title: 'Mid · Siege',
    roleLabel: 'Breaks Boss Stagger',
    bonusLabel: '+10% Boss DMG',
    color: '#F59E0B',
    recommended: ['ranger', 'cavalry'],
  },
  {
    slot: 'back',
    title: 'Back · Arcane',
    roleLabel: 'Amplifies Skills',
    bonusLabel: '+8% Skill DMG',
    color: '#C084FC',
    recommended: ['mage', 'assassin'],
  },
];

export const DEFAULT_TROOP_FORMATION: TroopFormation = {
  front: 'swordsman',
  mid: 'ranger',
  back: 'mage',
};

export function computeFormationBonuses(formation?: TroopFormation) {
  const f = formation ?? DEFAULT_TROOP_FORMATION;
  return {
    dmgRed: f.front ? (f.front === 'swordsman' || f.front === 'cavalry' ? 6 : 3) : 0,
    bossDmgPct: f.mid ? (f.mid === 'ranger' || f.mid === 'cavalry' ? 10 : 5) : 0,
    skillDmgBonus: f.back ? (f.back === 'mage' || f.back === 'assassin' ? 8 : 4) : 0,
  };
}

// ============================================================
// Familiar Specific-Level Evolutions + Collection Bond Passives
// ============================================================
export interface FamiliarEvolutionStage {
  stage: 1 | 2 | 3 | 4;
  minLevel: number;
  maxLevel: number;
  label: string;
  rangeLabel: string;
  badgeColor: string;
  scale: number;
  powerMult: number;
  skillTierDesc: string;
}

export const FAMILIAR_EVOLUTION_STAGES: FamiliarEvolutionStage[] = [
  {
    stage: 1,
    minLevel: 1,
    maxLevel: 40,
    label: 'Hatchling',
    rangeLabel: 'Lv.1–40',
    badgeColor: '#94A3B8',
    scale: 0.9,
    powerMult: 1.0,
    skillTierDesc: 'Base Assist Skill · Tree Page 1',
  },
  {
    stage: 2,
    minLevel: 41,
    maxLevel: 80,
    label: 'Fledgling',
    rangeLabel: 'Lv.41–80',
    badgeColor: '#38BDF8',
    scale: 1.0,
    powerMult: 1.2,
    skillTierDesc: 'Upgraded Assist II · Tree Page 2',
  },
  {
    stage: 3,
    minLevel: 81,
    maxLevel: 100,
    label: 'Juvenile',
    rangeLabel: 'Lv.81–100',
    badgeColor: '#C084FC',
    scale: 1.1,
    powerMult: 1.45,
    skillTierDesc: 'New Evolved Skill III · Tree Page 3',
  },
  {
    stage: 4,
    minLevel: 101,
    maxLevel: 200,
    label: 'Adult',
    rangeLabel: 'Lv.101–200',
    badgeColor: '#FACC15',
    scale: 1.2,
    powerMult: 1.8,
    skillTierDesc: 'Adult Sovereign Skill · Tree Page 4',
  },
];

export function getFamiliarEvolutionStage(level: number): FamiliarEvolutionStage {
  for (let i = FAMILIAR_EVOLUTION_STAGES.length - 1; i >= 0; i--) {
    if (level >= FAMILIAR_EVOLUTION_STAGES[i].minLevel) {
      return FAMILIAR_EVOLUTION_STAGES[i];
    }
  }
  return FAMILIAR_EVOLUTION_STAGES[0];
}

export interface FamiliarBondSummary {
  ownedCount: number;
  evolvedCount: number;
  atkPct: number;
  hpPct: number;
  defPct: number;
  tierLabel: string;
}

export function computeFamiliarBondPassives(
  ownedFamiliars: GameState['ownedFamiliars']
): FamiliarBondSummary {
  const levels = Object.values(ownedFamiliars ?? {}).filter((lv) => lv > 0);
  const ownedCount = levels.length;
  const fledglingCount = levels.filter((lv) => lv >= 41).length;
  const juvenileCount = levels.filter((lv) => lv >= 81).length;
  const adultCount = levels.filter((lv) => lv >= 101).length;

  const atkPct = Number((ownedCount * 0.5 + fledglingCount * 0.7 + juvenileCount * 1.1 + adultCount * 1.8).toFixed(1));
  const hpPct = Number((ownedCount * 0.5 + fledglingCount * 0.7 + juvenileCount * 1.1 + adultCount * 1.8).toFixed(1));
  const defPct = Number((ownedCount * 0.5 + fledglingCount * 0.6 + juvenileCount * 1.0 + adultCount * 1.6).toFixed(1));
  const tierLabel =
    adultCount > 0
      ? 'Adult Bond'
      : juvenileCount > 0
      ? 'Juvenile Bond'
      : fledglingCount > 0
      ? 'Fledgling Bond'
      : ownedCount > 0
      ? 'Hatchling Bond'
      : 'None';

  return { ownedCount, evolvedCount: fledglingCount, atkPct, hpPct, defPct, tierLabel };
}

// ============================================================
// Relic Vault Wishlist (2x Pull Weight for 1 Epic + 1 Legendary)
// ============================================================
export function getWishlistWeightMultiplier(
  relicId: string,
  tier: 'epic' | 'legendary' | string,
  wishlist?: { epic: string | null; legendary: string | null }
): number {
  if (!wishlist) return 1;
  if (tier === 'epic' && wishlist.epic === relicId) return 2;
  if (tier === 'legendary' && wishlist.legendary === relicId) return 2;
  return 1;
}
