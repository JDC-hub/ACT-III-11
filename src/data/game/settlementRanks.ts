import type { SettlementRank } from '../../types/game';

export type UpgradeableHubTier = 'capital' | 'city' | 'settlement';

/**
 * Uniform settlement classification across ALL continents / Acts.
 * Rewards are fixed per tier and never scaled by Act or upgrade level
 * so conquered hubs never overinflate economy.
 */
export const SETTLEMENT_RANK_BY_ID: Record<string, SettlementRank> = {
  // Act I · Pelagos
  valenport: 'capital',
  reef_trade_city: 'city',
  solstice_harbor: 'city',
  lumenbrook: 'town',
  saltwind_reach: 'town',
  amberfin_pier: 'town',
  mistwatch: 'village',
  tidehollow: 'village',
  reedford: 'village',
  shellcove: 'village',
  frostveil_outpost: 'hamlet',

  // Act II · Terravora
  ironroot_bastion: 'capital',
  canyon_ward: 'city',
  cragspire_city: 'city',
  sunforge_citadel: 'city',
  coppervein_hold: 'town',
  granite_spire: 'town',
  basalt_reach: 'town',
  sandstone_crossing: 'village',
  terracotta_landing: 'village',
  ochre_terrace: 'village',
  redrock_crossing: 'village',
  mossforge_hollow: 'village',
  amber_quarry: 'village',
  terra_ii_2a: 'hamlet',
  terra_ii_2b: 'hamlet',
  terra_ii_7a: 'hamlet',
  terra_ii_15a: 'hamlet',

  // Act III+ & world hubs (Aetheris)
  cloudspire_citadel: 'capital',
  halcyon_crown: 'city',
  zephyr_haven: 'city',
  aetherion_bastion: 'city',
  solaris_citadel: 'city',
  nimbo_port: 'city',
  azure_quay_city: 'city',
  cerulean_atoll_city: 'city',
  pelagic_spire_city: 'city',
  mist_harbor_isle: 'town',
  pearl_arch_isle: 'town',
  tradewind_cay: 'town',
  cloudrest_isle: 'town',
  cirrus_terrace: 'village',
  sunwind_atoll: 'village',
  windsong_ridge: 'village',
  featherfall_perch: 'hamlet',
  skydrift_vale: 'hamlet',
  starcrest_hamlet: 'hamlet',
  vaelor_free_citadel: 'capital',
  pyrothar_caldera: 'capital',
  solis_sanctum: 'capital',
};

export interface SettlementRankMeta {
  rank: SettlementRank;
  label: string;
  badgeClass: string;
  goldPerMin: number;
  expPerMin: number;
  woodPerMin: number;
  stonePerMin: number;
  orePerMin: number;
  wallPower: number;
}

export const SETTLEMENT_RANK_META: Record<SettlementRank, SettlementRankMeta> = {
  hamlet: {
    rank: 'hamlet',
    label: 'Hamlet',
    badgeClass: 'bg-slate-800/90 border-slate-600/80 text-slate-200',
    goldPerMin: 1,
    expPerMin: 1,
    woodPerMin: 0.1,
    stonePerMin: 0.1,
    orePerMin: 0,
    wallPower: 25,
  },
  village: {
    rank: 'village',
    label: 'Village',
    badgeClass: 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200',
    goldPerMin: 2,
    expPerMin: 2,
    woodPerMin: 0.2,
    stonePerMin: 0.15,
    orePerMin: 0,
    wallPower: 40,
  },
  town: {
    rank: 'town',
    label: 'Town',
    badgeClass: 'bg-sky-950/90 border-sky-400/65 text-sky-200',
    goldPerMin: 3,
    expPerMin: 3,
    woodPerMin: 0.25,
    stonePerMin: 0.25,
    orePerMin: 0.1,
    wallPower: 60,
  },
  city: {
    rank: 'city',
    label: 'City',
    badgeClass: 'bg-amber-950/90 border-amber-400/70 text-amber-200',
    goldPerMin: 5,
    expPerMin: 5,
    woodPerMin: 0.4,
    stonePerMin: 0.4,
    orePerMin: 0.2,
    wallPower: 90,
  },
  capital: {
    rank: 'capital',
    label: 'Capital',
    badgeClass: 'bg-rose-950/90 border-rose-400/75 text-rose-200',
    goldPerMin: 8,
    expPerMin: 8,
    woodPerMin: 0.6,
    stonePerMin: 0.6,
    orePerMin: 0.35,
    wallPower: 130,
  },
};

export function getSettlementRank(settlementId: string, tier?: string): SettlementRank {
  const mapped = SETTLEMENT_RANK_BY_ID[settlementId];
  if (mapped) return mapped;
  if (tier === 'capital') return 'capital';
  if (tier === 'city') return 'city';
  return 'village';
}

/**
 * Only Cities and Capitals can be directly garrisoned and raided.
 * Towns, villages, and hamlets fall under the protection of their nearest City or Capital.
 */
export function isDefendableSettlementRank(rank: SettlementRank): boolean {
  return rank === 'city' || rank === 'capital';
}

export function isDefendableSettlement(settlementId: string, tier?: string): boolean {
  return isDefendableSettlementRank(getSettlementRank(settlementId, tier));
}

export function getProtectingCityForSettlement(
  settlementId: string,
  settlements: Array<{ id: string; name: string; tier: string; position: [number, number] }>
): { id: string; name: string; rank: SettlementRank } | null {
  const target = settlements.find((s) => s.id === settlementId);
  if (!target) return null;
  if (isDefendableSettlement(target.id, target.tier)) return null;
  let best: { id: string; name: string; rank: SettlementRank; distSq: number } | null = null;
  for (const s of settlements) {
    if (s.id === settlementId) continue;
    const rank = getSettlementRank(s.id, s.tier);
    if (!isDefendableSettlementRank(rank)) continue;
    const dx = s.position[0] - target.position[0];
    const dz = s.position[1] - target.position[1];
    const distSq = dx * dx + dz * dz;
    if (!best || distSq < best.distSq) {
      best = { id: s.id, name: s.name, rank, distSq };
    }
  }
  return best ? { id: best.id, name: best.name, rank: best.rank } : null;
}

/**
 * Fixed uniform Wagon rates per conquered hub across ALL acts.
 * Accepts optional legacy settlementId/level signature cleanly.
 */
export function getHubWagonRates(
  tierOrId: UpgradeableHubTier | string,
  _levelOrSettlementId: number | string = 1
): {
  goldPerMin: number;
  expPerMin: number;
  woodPerMin: number;
  stonePerMin: number;
  orePerMin: number;
  rank: SettlementRank;
} {
  const rank =
    typeof _levelOrSettlementId === 'string'
      ? getSettlementRank(_levelOrSettlementId, tierOrId)
      : getSettlementRank(tierOrId, tierOrId);
  const meta = SETTLEMENT_RANK_META[rank];
  return {
    goldPerMin: meta.goldPerMin,
    expPerMin: meta.expPerMin,
    woodPerMin: meta.woodPerMin,
    stonePerMin: meta.stonePerMin,
    orePerMin: meta.orePerMin,
    rank,
  };
}

export function getHubUpgradeCost(
  _tier: UpgradeableHubTier,
  _currentLevel: number
): { gold: number; wood: number; stone: number } {
  return { gold: 0, wood: 0, stone: 0 };
}
