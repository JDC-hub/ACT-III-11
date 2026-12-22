import type { GearItem, Rarity } from '../types/game.ts';

/**
 * Self-contained Act II auction tradeability rules shared between the client
 * and Node.js (`node server.ts` / `tsx server.ts`). Kept free of extensionless
 * runtime imports and enums so Node 22's native type-stripping can execute it.
 */
const LEGENDARY_PLUS_RARITY_SET = new Set<Rarity>([
  'legendary',
  'mythic',
  'ancient',
  'divine',
  'immortal',
]);

const LATE_ACT2_TRADEABLE_SET_IDS = new Set([
  't2_leg_2',
  't2_mythic_1',
  't2_mythic_2',
]);

const T2_GEAR_SET_BY_TEMPLATE_ID: Record<string, string> = {
  t2_wpn_sandstone: 't2_rare',
  t2_off_sandstone: 't2_rare',
  t2_hlm_sandstone: 't2_rare',
  t2_arm_sandstone: 't2_rare',
  t2_bts_sandstone: 't2_rare',
  t2_wpn_ironvein: 't2_epic',
  t2_off_ironvein: 't2_epic',
  t2_hlm_ironvein: 't2_epic',
  t2_arm_ironvein: 't2_epic',
  t2_bts_ironvein: 't2_epic',
  t2_wpn_sunstone_mage: 't2_leg_1',
  t2_off_sunstone_mage: 't2_leg_1',
  t2_hlm_sunstone_mage: 't2_leg_1',
  t2_arm_sunstone_mage: 't2_leg_1',
  t2_bts_sunstone_mage: 't2_leg_1',
  t2_wpn_sunstone_war: 't2_leg_1',
  t2_off_sunstone_war: 't2_leg_1',
  t2_hlm_sunstone_war: 't2_leg_1',
  t2_arm_sunstone_war: 't2_leg_1',
  t2_bts_sunstone_war: 't2_leg_1',
  t2_wpn_jade_mage: 't2_leg_2',
  t2_off_jade_mage: 't2_leg_2',
  t2_hlm_jade_mage: 't2_leg_2',
  t2_arm_jade_mage: 't2_leg_2',
  t2_bts_jade_mage: 't2_leg_2',
  t2_wpn_bastion_war: 't2_leg_2',
  t2_off_bastion_war: 't2_leg_2',
  t2_hlm_bastion_war: 't2_leg_2',
  t2_arm_bastion_war: 't2_leg_2',
  t2_bts_bastion_war: 't2_leg_2',
  t2_wpn_geode_mage: 't2_mythic_1',
  t2_off_geode_mage: 't2_mythic_1',
  t2_hlm_geode_mage: 't2_mythic_1',
  t2_arm_geode_mage: 't2_mythic_1',
  t2_bts_geode_mage: 't2_mythic_1',
  t2_wpn_slag_war: 't2_mythic_1',
  t2_off_slag_war: 't2_mythic_1',
  t2_hlm_slag_war: 't2_mythic_1',
  t2_arm_slag_war: 't2_mythic_1',
  t2_bts_slag_war: 't2_mythic_1',
  t2_wpn_eclipse_mage: 't2_mythic_2',
  t2_off_eclipse_mage: 't2_mythic_2',
  t2_hlm_eclipse_mage: 't2_mythic_2',
  t2_arm_eclipse_mage: 't2_mythic_2',
  t2_bts_eclipse_mage: 't2_mythic_2',
  t2_wpn_titan_war: 't2_mythic_2',
  t2_off_titan_war: 't2_mythic_2',
  t2_hlm_titan_war: 't2_mythic_2',
  t2_arm_titan_war: 't2_mythic_2',
  t2_bts_titan_war: 't2_mythic_2',
};

export function isAuctionTradeableGear(item: GearItem): { ok: boolean; reason?: string } {
  if (!item) return { ok: false, reason: 'Invalid gear item' };
  if (item.locked) {
    return { ok: false, reason: 'Unlock gear before listing' };
  }
  if (!LEGENDARY_PLUS_RARITY_SET.has(item.rarity)) {
    return { ok: false, reason: 'Minimum rarity: Legendary' };
  }
  if (item.tier !== 2) {
    return { ok: false, reason: 'Only Act II Late gear is tradeable' };
  }
  const resolvedSetId = item.setId ?? T2_GEAR_SET_BY_TEMPLATE_ID[item.templateId];
  if (resolvedSetId === 't2_leg_1' || resolvedSetId === 't2_epic' || resolvedSetId === 't2_rare') {
    return { ok: false, reason: 'Early Act II gear cannot be traded' };
  }
  const isLateSet = Boolean(resolvedSetId && LATE_ACT2_TRADEABLE_SET_IDS.has(resolvedSetId));
  const isLateLevel = (item.gearLevel ?? 0) >= 54;
  if (!isLateSet && !isLateLevel) {
    return { ok: false, reason: 'Only Act II Late gear (Lv.54+ / Sanctum / Sunforge) is tradeable' };
  }
  return { ok: true };
}
