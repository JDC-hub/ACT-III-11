import type { Rarity } from '../../types/game';

export const MAX_PROLOGUE_LEVEL = 15;
export const MAX_PROLOGUE_RANK_INDEX = 2; // Novice III
export const MAX_PROLOGUE_SLOT_LEVEL = 15;

export const MAX_FAMILIAR_LEVEL = 200;

export const MAX_CH1_LEVEL = 30;
export const MAX_CH1_RANK_INDEX = 5;
export const MAX_CH1_SLOT_LEVEL = 30;
export const MAX_CH1_SKILL_LEVEL = 20;
export const MAX_CH1_SKILL_RARITY: Rarity = 'legendary';
export const MAX_CH1_FAMILIAR_LEVEL = MAX_FAMILIAR_LEVEL;
export const MAX_CH1_GEAR_TIER = 1;
export const ACT1_MAX_ACHIEVABLE_POWER = 48000;
export const ACT2_UNLOCK_REQUIRED_POWER = 36000; // 3/4 (75%) of Act I Max Achievable Power
export const ACT2_UNLOCK_REQUIRED_LEVEL = 30;
export const ACT2_UNLOCK_REQUIRED_RANK = 5; // Adept III

export const MAX_CH2_LEVEL = 75;
export const MAX_CH2_RANK_INDEX = 14;
export const MAX_CH2_SLOT_LEVEL = 75;
export const MAX_CH2_SKILL_LEVEL = 40;
export const MAX_CH2_SKILL_RARITY: Rarity = 'mythic';
export const MAX_CH2_FAMILIAR_LEVEL = MAX_FAMILIAR_LEVEL;
export const MAX_CH2_MAX_GAINABLE_CP = 750000;
export const MAX_CH2_MAX_ENEMY_CP = 350000;

export const MAX_CH3_LEVEL = 105;
export const MAX_CH3_RANK_INDEX = 20;
export const MAX_CH3_SLOT_LEVEL = 105;
export const MAX_CH3_SKILL_LEVEL = 55;
export const MAX_CH3_SKILL_RARITY: Rarity = 'ancient';
export const MAX_CH3_FAMILIAR_LEVEL = MAX_FAMILIAR_LEVEL;
export const MAX_CH3_GEAR_LEVEL = 105;
export const MAX_CH3_MAX_GAINABLE_CP = 9500000;
export const MAX_CH3_MAX_ENEMY_CP = 7500000;

export const MAX_HERO_LEVEL = MAX_CH3_LEVEL;

export const ACT_LEVEL_CAPS: Record<string, number> = {
  water: MAX_CH1_LEVEL, // Act I · Pelagos (Lv. 1–30)
  earth: MAX_CH2_LEVEL, // Act II · Terravora (Lv. 31–75)
  air: 105, // Act III · Aetheris (Lv. 76–105)
  chaos: 120,
};

export function getActCapForContinent(continentId?: string): number {
  if (!continentId) return MAX_CH1_LEVEL;
  return ACT_LEVEL_CAPS[continentId] ?? 105;
}
