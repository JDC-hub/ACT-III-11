import {
  FAMILIARS,
  getAvailableFamiliars,
  FAMILIAR_EGG_PITY_CAP,
  HERO_CLASSES,
  ACT2_ASCENSIONS,
  ACT3_ASCENSIONS,
  SKILLS,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
} from '../data/gameData';
import {
  ALL_RELICS,
  MAX_RELIC_STARS,
  RELIC_GACHA_RATES,
  RELIC_PITY_EPIC,
  RELIC_PITY_LEGENDARY,
  RELIC_PITY_MYTHIC,
  RELIC_PULL_SHARD_PCT,
  RELIC_SHARD_ASSEMBLY_COST,
  RELIC_SHARD_WEIGHTS,
  RELIC_VAULTS,
  RELIC_VISIBLE_RARITIES,
  RelicDef,
  RelicRarity,
  VisibleRelicRarity,
  getRelicStarUpgradeShardCost,
} from '../data/relicData';
import {
  FORTUNE_CHEST_TIERS,
  FortuneChestTierId,
} from '../data/gachaOverhaulData';
import { GameState, SkillDef, SpecialPrayerTargetClass } from '../types/game';
import { ResourceKind } from '../components/ResourceArt';

/**
 * ============================================================================
 * GACHA ODDS & PRIZE POOL SINGLE SOURCE OF TRUTH
 * ============================================================================
 * NOTE FOR MAINTAINERS:
 * Every Gacha UI "Odds List" modal reads directly from these helpers and data
 * registries. Whenever new prizes are added:
 *   1. New Light Skills added to `SKILLS` (src/data/gameData.ts) automatically
 *      enter `getStandardPrayerPool` / `getSpecialPrayerPool` and update
 *      Standard & Special Prayer odds live.
 *   2. New Familiars added to `FAMILIARS` (src/data/gameData.ts) automatically
 *      update Familiar Spirit Egg drop rates live.
 *   3. New Relics added to `ALL_RELICS` (src/data/relicData.ts) automatically
 *      update Relic Vault & Fortune Chest drop rates live.
 *   4. Update `FAMILIAR_EGG_RATES` or `FORTUNE_CHEST_RATES` below if you add
 *      new non-unit drop buckets or adjust drop probabilities — both App.tsx
 *      pulls and the Odds List popup share these exact constants.
 * ============================================================================
 */

export type GachaBannerId = 'standard_prayer' | 'special_prayer' | 'familiar' | 'chest' | 'relics';

export interface PrayerPoolConfig {
  pityCap: number;
  act2Weight: number;
  act3Weight: number;
  newSkillChanceAct1: number;
  newSkillChanceAct2: number;
  newSkillChanceAct3: number;
}

export const PRAYER_CONFIG: {
  standard: PrayerPoolConfig;
  special: Omit<PrayerPoolConfig, 'newSkillChanceAct1' | 'newSkillChanceAct2' | 'newSkillChanceAct3'> & {
    newSkillChance: number;
  };
} = {
  standard: {
    pityCap: 50,
    act2Weight: 0.72,
    act3Weight: 0.48,
    newSkillChanceAct1: 0.22,
    newSkillChanceAct2: 0.25,
    newSkillChanceAct3: 0.3,
  },
  special: {
    pityCap: 25,
    act2Weight: 0.7,
    act3Weight: 0.55,
    newSkillChance: 0.35,
  },
};

/**
 * NOTE: Standard Prayer only pulls Light skills matching the hero's active
 * base class (`state.heroClass`). Act II skills unlock in Terravora, Act III skills in Aetheris.
 */
export function getStandardPrayerPool(
  state: GameState,
  act2Unlocked: boolean,
  act3Unlocked = hasAetherisUnlocked(state)
): SkillDef[] {
  return SKILLS.filter((s) => {
    if (s.origin !== 'Light') return false;
    if (s.requiresAct3 && !act3Unlocked) return false;
    if (!act2Unlocked && (s.requiresAct2 || s.ascensionId)) return false;
    // Cross-class Act III Neutral Ultimates (Air) are available to both base classes
    if (s.isCrossClass) return true;
    return s.classType === state.heroClass;
  });
}

/**
 * NOTE: Special Prayer (Act II+) pulls strictly from the selected Act-specific
 * base class, Act II sub-class, or Act III class pool (plus Act III Neutral Air Ultimates).
 */
export function getSpecialPrayerPool(
  target: SpecialPrayerTargetClass,
  act3Unlocked = false
): SkillDef[] {
  return SKILLS.filter((s) => {
    if (s.origin !== 'Light') return false;
    if (target === 'swordsman' || target === 'mage') {
      return s.classType === target && !s.ascensionId && !s.requiresAct3;
    }
    if (
      target === 'paladin' ||
      target === 'slayer' ||
      target === 'priest' ||
      target === 'archmage'
    ) {
      if (!act3Unlocked) return false;
      if (s.requiresAct3 && s.isCrossClass) return true;
      return Boolean(s.requiresAct3 && s.act3AscensionId === target);
    }
    return s.ascensionId === target && !s.requiresAct3;
  });
}

/**
 * NOTE: Shared Spirit Egg Gacha rates used by `handlePullFamiliarEgg` in App.tsx
 * and `computeFamiliarEggOdds` below. Adding new Familiars to `FAMILIARS` or new
 * entries to `nonFamiliarDrops` automatically updates the Odds List popup.
 */
export const FAMILIAR_EGG_RATES = {
  familiarChance: 0.2,
  upgradableBias: 0.72,
  pityCap: FAMILIAR_EGG_PITY_CAP,
  nonFamiliarDrops: [
    {
      id: 'egg_drop_soulFruit',
      kind: 'soulFruit' as const,
      resourceKind: 'soulFruit' as ResourceKind,
      label: '+1 Soul Fruit',
      subLabel: 'Skill Tree Catalyst',
      weightWithinNonFamiliar: 0.28,
    },
    {
      id: 'egg_drop_starShards',
      kind: 'starShards' as const,
      resourceKind: 'starShards' as ResourceKind,
      label: '+8–14 Star Shards',
      subLabel: 'Grove Blessing',
      weightWithinNonFamiliar: 0.28,
    },
    {
      id: 'egg_drop_gold',
      kind: 'gold' as const,
      resourceKind: 'gold' as ResourceKind,
      label: '+180–340 Gold',
      subLabel: 'Fey Treasure',
      weightWithinNonFamiliar: 0.28,
    },
    {
      id: 'egg_drop_spiritDew',
      kind: 'spiritDew' as const,
      resourceKind: 'spiritDew' as ResourceKind,
      label: '+2–3 Spirit Dew',
      subLabel: 'Dew Spring Echo (Refund)',
      weightWithinNonFamiliar: 0.16,
    },
  ],
};

/**
 * NOTE: Shared Fortune Chest Gacha rates used by `handleOpenFortuneChest` in App.tsx
 * and `computeFortuneChestOdds` below. Adjust weights or add new drop entries here
 * to keep chest rewards and the Odds List 100% synchronized.
 */
export const FORTUNE_CHEST_RATES = {
  jackpotInterval: 25,
  jackpotUnownedRelicChance: 0.45,
  secretChanceAct3: 0.0003,
  chaseChanceByTier: {
    pelagos: 0.008,
    terravora: 0.0035,
    aetheris: 0.0015,
  } as Record<FortuneChestTierId, number>,
  relicChance: 0.14,
  gearChance: 0.14,
  traitTokenChance: 0.16,
  oreChance: 0.18,
  refinedOreSplitChance: 0.45,
  dewChance: 0.14,
  shardsChance: 0.12,
  essenceChance: 0.07,
  tokenChance: 0.05,
  prayerSealSplitChance: 0.55,
};

export interface GachaOddsPrizeItem {
  id: string;
  name: string;
  subLabel: string;
  tierLabel: string;
  tierColorClass: string;
  probabilityPct: number;
  owned?: boolean;
  isMaxed?: boolean;
  badgeText?: string;
  skill?: SkillDef;
  familiarId?: string;
  relic?: RelicDef;
  resourceKind?: ResourceKind;
  isJackpotOnly?: boolean;
}

export interface GachaOddsSummaryTier {
  label: string;
  probabilityPct: number;
  colorClass: string;
  detail?: string;
}

export interface GachaOddsSnapshot {
  bannerId: GachaBannerId;
  title: string;
  subtitle: string;
  pityText: string;
  totalPoolCount: number;
  notes: string[];
  tierSummary: GachaOddsSummaryTier[];
  prizes: GachaOddsPrizeItem[];
}

function computeBucketProbability(
  skill: SkillDef,
  bucket: SkillDef[],
  act2Weight: number,
  act3Weight = 0
): number {
  if (bucket.length === 0) return 0;
  const act3 = bucket.filter((s) => Boolean(s.requiresAct3));
  const act2 = bucket.filter((s) => !s.requiresAct3 && Boolean(s.requiresAct2 || s.ascensionId));
  const act1 = bucket.filter((s) => !s.requiresAct3 && !s.requiresAct2 && !s.ascensionId);

  const activeTiers: Array<{ list: SkillDef[]; weight: number }> = [];
  if (act3.length > 0) activeTiers.push({ list: act3, weight: act3Weight > 0 ? act3Weight : 0.36 });
  const remaining = act3.length > 0 ? 1 - (act3Weight > 0 ? act3Weight : 0.36) : 1;
  if (act2.length > 0 && act1.length > 0) {
    activeTiers.push({ list: act2, weight: remaining * act2Weight });
    activeTiers.push({ list: act1, weight: remaining * (1 - act2Weight) });
  } else if (act2.length > 0) {
    activeTiers.push({ list: act2, weight: remaining });
  } else if (act1.length > 0) {
    activeTiers.push({ list: act1, weight: remaining });
  }

  for (const tier of activeTiers) {
    if (tier.list.some((s) => s.id === skill.id)) {
      return tier.weight / tier.list.length;
    }
  }
  return 1 / bucket.length;
}

export function computePrayerOdds(
  state: GameState,
  mode: 'standard_prayer' | 'special_prayer',
  explicitTarget?: SpecialPrayerTargetClass
): GachaOddsSnapshot {
  const act2Unlocked = hasTerravoraUnlocked(state);
  const act3Unlocked = hasAetherisUnlocked(state);
  const isSpecial = mode === 'special_prayer';
  const target: SpecialPrayerTargetClass =
    explicitTarget ?? state.specialPrayerTargetClass ?? state.heroClass;

  const pool = isSpecial
    ? getSpecialPrayerPool(target, act3Unlocked)
    : getStandardPrayerPool(state, act2Unlocked, act3Unlocked);

  const act2Weight = isSpecial
    ? PRAYER_CONFIG.special.act2Weight
    : PRAYER_CONFIG.standard.act2Weight;
  const act3Weight = isSpecial
    ? PRAYER_CONFIG.special.act3Weight
    : PRAYER_CONFIG.standard.act3Weight;
  const newChance = isSpecial
    ? PRAYER_CONFIG.special.newSkillChance
    : act3Unlocked
    ? PRAYER_CONFIG.standard.newSkillChanceAct3
    : act2Unlocked
    ? PRAYER_CONFIG.standard.newSkillChanceAct2
    : PRAYER_CONFIG.standard.newSkillChanceAct1;

  const pityCap = isSpecial ? PRAYER_CONFIG.special.pityCap : PRAYER_CONFIG.standard.pityCap;
  const pityCur = isSpecial ? state.specialPrayerPity ?? 0 : state.prayerPity ?? 0;

  const unlockedSet = new Set(state.unlockedSkills);
  const lockedPool = pool.filter((s) => !unlockedSet.has(s.id));

  const prizes: GachaOddsPrizeItem[] = pool.map((sk) => {
    const owned = unlockedSet.has(sk.id);
    const inLocked = lockedPool.some((ls) => ls.id === sk.id);
    const pFromLocked = inLocked ? computeBucketProbability(sk, lockedPool, act2Weight, act3Weight) : 0;
    const pFromAll = computeBucketProbability(sk, pool, act2Weight, act3Weight);
    const exactProb =
      lockedPool.length > 0
        ? newChance * pFromLocked + (1 - newChance) * pFromAll
        : pFromAll;

    const act3Meta = sk.act3AscensionId ? ACT3_ASCENSIONS[sk.act3AscensionId] : null;
    const ascMeta = sk.ascensionId ? ACT2_ASCENSIONS[sk.ascensionId] : null;
    const classTitle = sk.isCrossClass
      ? 'All Classes'
      : act3Meta
      ? act3Meta.name
      : ascMeta
      ? ascMeta.name
      : HERO_CLASSES[sk.classType].name;
    const isAct3 = Boolean(sk.requiresAct3);
    const isAct2 = !isAct3 && Boolean(sk.requiresAct2 || sk.ascensionId);
    const ultTag = sk.isUltimate
      ? sk.ultimateRole === 'neutral'
        ? ' · Neutral Ult'
        : sk.isPrayerUltimate
        ? ' · Prayer Ult'
        : sk.isAct3Starter
        ? ' · Starter Ult'
        : ' · Ultimate'
      : '';

    return {
      id: sk.id,
      name: sk.name,
      subLabel: `${classTitle} · ${sk.element}${ultTag}`,
      tierLabel: isAct3 ? 'Act III (Epic 0★)' : isAct2 ? 'Act II (Rare 0★)' : 'Act I (Common 0★)',
      tierColorClass: isAct3 ? 'text-fuchsia-300' : isAct2 ? 'text-sky-300' : 'text-emerald-300',
      probabilityPct: exactProb * 100,
      owned,
      badgeText: owned ? 'Owned (Shards on Dupe)' : 'New Unlock',
      skill: sk,
    };
  });

  prizes.sort((a, b) => {
    if (b.probabilityPct !== a.probabilityPct) return b.probabilityPct - a.probabilityPct;
    return a.name.localeCompare(b.name);
  });

  const act3Sum = prizes
    .filter((p) => Boolean(p.skill?.requiresAct3))
    .reduce((acc, p) => acc + p.probabilityPct, 0);
  const act2Sum = prizes
    .filter((p) => !p.skill?.requiresAct3 && Boolean(p.skill?.requiresAct2 || p.skill?.ascensionId))
    .reduce((acc, p) => acc + p.probabilityPct, 0);
  const act1Sum = Math.max(0, 100 - act2Sum - act3Sum);

  const newSkillEffectivePct = prizes
    .filter((p) => !p.owned)
    .reduce((acc, p) => acc + p.probabilityPct, 0);

  const tierSummary: GachaOddsSummaryTier[] = [];
  if (act3Sum > 0.01) {
    tierSummary.push({
      label: 'Act III Skills',
      probabilityPct: act3Sum,
      colorClass: 'text-fuchsia-300',
      detail: 'Start Epic 0★',
    });
  }
  if (act2Sum > 0.01) {
    tierSummary.push({
      label: 'Act II Skills',
      probabilityPct: act2Sum,
      colorClass: 'text-sky-300',
      detail: 'Start Rare 0★',
    });
  }
  if (act1Sum > 0.01) {
    tierSummary.push({
      label: 'Act I Skills',
      probabilityPct: act1Sum,
      colorClass: 'text-emerald-300',
      detail: 'Start Common 0★',
    });
  }
  tierSummary.push({
    label: lockedPool.length > 0 ? 'Unowned Skill Hit' : 'Duplicate Shards',
    probabilityPct: lockedPool.length > 0 ? newSkillEffectivePct : 100,
    colorClass: 'text-amber-300',
    detail: lockedPool.length > 0 ? `${lockedPool.length} missing` : 'All skills unlocked',
  });

  const isAct3Target =
    target === 'paladin' ||
    target === 'slayer' ||
    target === 'priest' ||
    target === 'archmage';
  const targetTitle = isSpecial
    ? target === 'swordsman' || target === 'mage'
      ? HERO_CLASSES[target].name
      : isAct3Target
      ? ACT3_ASCENSIONS[target].name
      : ACT2_ASCENSIONS[target].name
    : HERO_CLASSES[state.heroClass].name;

  return {
    bannerId: mode,
    title: isSpecial ? `Special Prayer · ${targetTitle}` : `Standard Prayer · ${targetTitle}`,
    subtitle: isSpecial
      ? isAct3Target
        ? `Strictly pulls ${targetTitle} Act III Ascension skills using Special Seals`
        : target === 'swordsman' || target === 'mage'
        ? `Strictly pulls ${targetTitle} base Act I skills using Special Seals`
        : `Strictly pulls ${targetTitle} Act II sub-class skills using Special Seals`
      : act3Unlocked
      ? `Pulls ${targetTitle} Act I, II & III skills (Act II & III prioritized)`
      : act2Unlocked
      ? `Pulls ${targetTitle} Act I & Act II skills (Act II prioritized)`
      : `Pulls ${targetTitle} Act I skills only`,
    pityText: `Pity ${pityCur}/${pityCap} (${Math.max(0, pityCap - pityCur)} pulls to guaranteed skill)`,
    totalPoolCount: prizes.length,
    notes: [
      `Active Pool Size: ${prizes.length} skills (${prizes.length - lockedPool.length} owned, ${lockedPool.length} unowned).`,
      'Probabilities reflect your live collection: missing skills receive an unowned boost until collected.',
      isSpecial
        ? 'Duplicate pulls award 3× Shards (65%) or 4× Shards (35%), and 5× Shards on pity (Act III dupes +1).'
        : act3Unlocked
        ? 'Act III duplicates award 3×–5× Shards; Act II award 2×–4×; Act I award 1×–3×.'
        : act2Unlocked
        ? 'Act II duplicates award 2×–3× Shards (4× on pity); Act I duplicates award 1×–2× Shards (3× on pity).'
        : 'Duplicate Act I skills award 1×–2× Shards (3× on pity).',
    ],
    tierSummary,
    prizes,
  };
}

export function computeFamiliarEggOdds(state: GameState): GachaOddsSnapshot {
  const { familiarChance, upgradableBias, pityCap, nonFamiliarDrops } = FAMILIAR_EGG_RATES;
  const eggPity = state.familiarHatchPity ?? 0;
  const ownedMap = state.ownedFamiliars ?? {};
  const starMap = state.familiarStars ?? {};

  const pool = getAvailableFamiliars(state);
  const upgradable = pool.filter(
    (f) => (ownedMap[f.id] ?? 0) <= 0 || (starMap[f.id] ?? 1) < 5
  );

  const familiarPrizes: GachaOddsPrizeItem[] = pool.map((fam) => {
    const curLv = ownedMap[fam.id] ?? 0;
    const curStar = curLv > 0 ? starMap[fam.id] ?? 1 : 0;
    const isUpgradable = curLv <= 0 || curStar < 5;

    let probWithinFam = 1 / Math.max(1, pool.length);
    if (upgradable.length > 0) {
      probWithinFam =
        (isUpgradable ? upgradableBias / upgradable.length : 0) +
        (1 - upgradableBias) / pool.length;
    }

    return {
      id: `fam_${fam.id}`,
      name: fam.name,
      subLabel: `${fam.title} · ${fam.element} · ${fam.assistName}`,
      tierLabel: curLv <= 0 ? 'Familiar (New 1★)' : curStar < 5 ? `Familiar (${curStar}★ → ${curStar + 1}★)` : 'Familiar (5★ Max → +12 Shards)',
      tierColorClass: 'text-emerald-300',
      probabilityPct: familiarChance * probWithinFam * 100,
      owned: curLv > 0,
      isMaxed: curStar >= 5,
      badgeText: curLv <= 0 ? 'Unowned' : `${curStar}★`,
      familiarId: fam.id,
    };
  });

  const nonFamChance = 1 - familiarChance;
  const resourcePrizes: GachaOddsPrizeItem[] = nonFamiliarDrops.map((d) => ({
    id: d.id,
    name: d.label,
    subLabel: d.subLabel,
    tierLabel: 'Sanctuary Supply',
    tierColorClass: 'text-sky-300',
    probabilityPct: nonFamChance * d.weightWithinNonFamiliar * 100,
    resourceKind: d.resourceKind,
  }));

  const prizes = [...familiarPrizes, ...resourcePrizes].sort(
    (a, b) => b.probabilityPct - a.probabilityPct
  );

  return {
    bannerId: 'familiar',
    title: 'Spirit Egg Hatchery',
    subtitle: 'Hatch Familiars up to 5★ or gather Grove & Skill Tree resources',
    pityText: `Egg Pity ${eggPity}/${pityCap} (${Math.max(0, pityCap - eggPity)} pulls to guaranteed Familiar)`,
    totalPoolCount: prizes.length,
    notes: [
      `Guaranteed Familiar every ${pityCap} pulls (${Math.round(upgradableBias * 100)}% weighted toward familiars below 5★).`,
      'Duplicate pulls for 5★ Max Familiars automatically grant +12 Star Shards.',
    ],
    tierSummary: [
      {
        label: 'All Familiars',
        probabilityPct: familiarChance * 100,
        colorClass: 'text-emerald-300',
        detail: `${pool.length} companions`,
      },
      {
        label: 'Soul Fruit',
        probabilityPct: nonFamChance * nonFamiliarDrops[0].weightWithinNonFamiliar * 100,
        colorClass: 'text-lime-300',
      },
      {
        label: 'Star Shards / Gold',
        probabilityPct:
          nonFamChance *
          (nonFamiliarDrops[1].weightWithinNonFamiliar + nonFamiliarDrops[2].weightWithinNonFamiliar) *
          100,
        colorClass: 'text-amber-300',
      },
      {
        label: 'Dew Refund',
        probabilityPct: nonFamChance * nonFamiliarDrops[3].weightWithinNonFamiliar * 100,
        colorClass: 'text-cyan-300',
      },
    ],
    prizes,
  };
}

export function computeFortuneChestOdds(
  state: GameState,
  requestedTierId?: FortuneChestTierId
): GachaOddsSnapshot {
  const terraOpen = hasTerravoraUnlocked(state);
  const airOpen = hasAetherisUnlocked(state);
  const tierId: FortuneChestTierId =
    requestedTierId === 'aetheris' && airOpen
      ? 'aetheris'
      : requestedTierId === 'terravora' && terraOpen
      ? 'terravora'
      : requestedTierId === 'pelagos'
      ? 'pelagos'
      : airOpen
      ? 'aetheris'
      : terraOpen
      ? 'terravora'
      : 'pelagos';

  const tierCfg = FORTUNE_CHEST_TIERS[tierId];
  const tierContinent = tierId === 'aetheris' ? 'air' : tierId === 'terravora' ? 'earth' : 'water';
  const tierRegionLabel = tierId === 'aetheris' ? 'Aetheris' : tierId === 'terravora' ? 'Terravora' : 'Pelagos';
  const ownedRelics = state.relics ?? {};
  const pulls = state.fortuneChestPulls ?? 0;
  const jackpotIn = tierCfg.jackpotInterval - (pulls % tierCfg.jackpotInterval);
  const chasePct = FORTUNE_CHEST_RATES.chaseChanceByTier[tierId] * 100;
  const secretPct = tierId === 'aetheris' ? FORTUNE_CHEST_RATES.secretChanceAct3 * 100 : 0;
  const standardWeight = 1 - FORTUNE_CHEST_RATES.chaseChanceByTier[tierId] - (tierId === 'aetheris' ? FORTUNE_CHEST_RATES.secretChanceAct3 : 0);

  const chestRelicPool = ALL_RELICS.filter((r) => r.continentId === tierContinent);
  const shardRangeLabel =
    tierId === 'aetheris' ? '+6–10' : tierId === 'terravora' ? '+4–7' : '+3–5';
  const tokenRangeLabel =
    tierId === 'aetheris' ? '+2–4' : tierId === 'terravora' ? '+1–2' : '+1';
  const dewRangeLabel =
    tierId === 'aetheris' ? '+8–13' : tierId === 'terravora' ? '+5–8' : '+3–5';
  const starShardRangeLabel =
    tierId === 'aetheris' ? '+120–239' : tierId === 'terravora' ? '+35–64' : '+12–21';
  const essenceRangeLabel =
    tierId === 'aetheris' ? '+35–69' : tierId === 'terravora' ? '+10–19' : '+3–6';

  const relicPrizes: GachaOddsPrizeItem[] = chestRelicPool.map((rel) => {
    const owned = (ownedRelics[rel.id] ?? 0) > 0;
    const stars = state.relicStars?.[rel.id] ?? 0;
    const isMaxed = owned && stars >= MAX_RELIC_STARS;
    return {
      id: `chest_rel_${tierId}_${rel.id}`,
      name: `${rel.name} Shards`,
      subLabel: `${tierRegionLabel} · ${shardRangeLabel} Relic Shards`,
      tierLabel: `${rel.rarity.toUpperCase()} Relic Shards`,
      tierColorClass:
        rel.rarity === 'mythic'
          ? 'text-rose-300'
          : rel.rarity === 'legendary'
          ? 'text-amber-300'
          : 'text-fuchsia-300',
      probabilityPct: (FORTUNE_CHEST_RATES.relicChance * standardWeight / Math.max(1, chestRelicPool.length)) * 100,
      owned,
      isMaxed,
      badgeText: isMaxed ? '5★ Max → Dust' : owned ? `★${stars} Shards` : 'Shards',
      relic: rel,
    };
  });

  const jackpotPool = chestRelicPool.filter((r) =>
    tierId === 'pelagos'
      ? r.rarity === 'epic' || r.rarity === 'legendary'
      : r.rarity === 'legendary' || r.rarity === 'mythic'
  );
  const jackpotPrizes: GachaOddsPrizeItem[] = jackpotPool.map((rel) => {
    const owned = (ownedRelics[rel.id] ?? 0) > 0;
    const jpAmt = tierId === 'aetheris' ? '10 (18 Chase)' : tierId === 'terravora' ? '10 (16 Chase)' : '8 (14 Chase)';
    return {
      id: `chest_jp_rel_${tierId}_${rel.id}`,
      name: `${rel.name} (+${jpAmt} Shards)`,
      subLabel: `Every ${tierCfg.jackpotInterval}th Pull Jackpot / Chase · ${rel.desc}`,
      tierLabel: `${rel.rarity.toUpperCase()} Jackpot`,
      tierColorClass:
        rel.rarity === 'mythic'
          ? 'text-rose-300'
          : rel.rarity === 'legendary'
          ? 'text-amber-300'
          : 'text-fuchsia-300',
      probabilityPct: 0,
      isJackpotOnly: true,
      owned,
      badgeText: `${tierCfg.jackpotInterval}th Jackpot`,
      relic: rel,
    };
  });

  const materialPrizes: GachaOddsPrizeItem[] = [
    ...(tierId === 'aetheris'
      ? [
          {
            id: 'chest_secret_ancient',
            name: 'SECRET Sovereign Cache',
            subLabel: '+35 Mythic Relic Shards · +12 Abyssal Prisms · +10 Trait Tokens · +2 Weapon Gems',
            tierLabel: 'SECRET (1 in 3,333)',
            tierColorClass: 'text-rose-300',
            probabilityPct: secretPct,
            badgeText: 'Act III Exclusive',
          } satisfies GachaOddsPrizeItem,
        ]
      : []),
    {
      id: `chest_chase_${tierId}`,
      name:
        tierId === 'aetheris'
          ? 'Mythic Chase Hit (Shards / Weapon Gem)'
          : tierId === 'terravora'
          ? 'Terravora Chase Hit (Relic Shards / T2 Mythic Gear)'
          : 'Pelagos Chase Hit (Relic Shards / T1 Legendary Gear)',
      subLabel: `Direct rare hit outside the ${tierCfg.jackpotInterval}-pull pity counter`,
      tierLabel: 'Rare Chase',
      tierColorClass: 'text-amber-300',
      probabilityPct: chasePct,
    },
    {
      id: `chest_trait_tokens_${tierId}`,
      name: `${tokenRangeLabel} Trait Token${tierId === 'pelagos' ? '' : 's'}`,
      subLabel: 'Hero & Familiar Trait Roller Fuel',
      tierLabel: 'Trait Fuel',
      tierColorClass: 'text-fuchsia-300',
      probabilityPct: FORTUNE_CHEST_RATES.traitTokenChance * standardWeight * 100,
    },
    tierId === 'aetheris'
      ? {
          id: 'chest_aether_gem_or_prism',
          name: 'Weapon Gem (+0) or Abyssal Prism Cache',
          subLabel: '28% Weapon Gem (+0) · 72% +1 Abyssal Prism & +75–150 Star Shards',
          tierLabel: 'Aetheris Forging',
          tierColorClass: 'text-rose-300',
          probabilityPct: FORTUNE_CHEST_RATES.gearChance * standardWeight * 100,
          resourceKind: 'abyssalPrism',
        }
      : {
          id: `chest_gear_${tierId}`,
          name:
            tierId === 'terravora'
              ? 'T2 Gear (Rare / Epic / Legendary)'
              : 'T1 Gear (Uncommon / Rare / Epic)',
          subLabel:
            tierId === 'terravora'
              ? '14% Legendary · 34% Epic · 52% Rare'
              : '12% Epic · 36% Rare · 52% Uncommon',
          tierLabel: 'Equipment',
          tierColorClass: 'text-emerald-300',
          probabilityPct: FORTUNE_CHEST_RATES.gearChance * standardWeight * 100,
        },
    {
      id: `chest_ore_${tierId}`,
      name:
        tierId === 'aetheris'
          ? '+6–11 Astral Ore'
          : tierId === 'terravora'
          ? 'Astral / Refined / Iron Ore Cache'
          : 'Iron Ore (+10–19) or Refined Ore (+2–4)',
      subLabel: 'Smithy & Slot Forging Material',
      tierLabel: 'Ore Cache',
      tierColorClass: 'text-sky-300',
      probabilityPct: FORTUNE_CHEST_RATES.oreChance * standardWeight * 100,
      resourceKind: tierId === 'aetheris' ? 'astralOre' : 'ore',
    },
    {
      id: `chest_dew_${tierId}`,
      name: `${dewRangeLabel} Spirit Dew`,
      subLabel: 'Spirit Egg Hatching & Familiar Traits',
      tierLabel: 'Material',
      tierColorClass: 'text-cyan-300',
      probabilityPct: FORTUNE_CHEST_RATES.dewChance * standardWeight * 100,
      resourceKind: 'spiritDew',
    },
    {
      id: `chest_shards_${tierId}`,
      name: `${starShardRangeLabel} Star Shards`,
      subLabel: 'Seal & Tree Catalyst',
      tierLabel: 'Material',
      tierColorClass: 'text-amber-200',
      probabilityPct: FORTUNE_CHEST_RATES.shardsChance * standardWeight * 100,
      resourceKind: 'starShards',
    },
    {
      id: `chest_essence_${tierId}`,
      name: `${essenceRangeLabel} Skill Essence`,
      subLabel: 'Skill Training Material',
      tierLabel: 'Material',
      tierColorClass: 'text-lime-300',
      probabilityPct: FORTUNE_CHEST_RATES.essenceChance * standardWeight * 100,
      resourceKind: 'skillEssence',
    },
    {
      id: `chest_seal_${tierId}`,
      name: '+1 Prayer Seal',
      subLabel: 'Altar Summon Seal',
      tierLabel: 'Special',
      tierColorClass: 'text-sky-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.tokenChance * FORTUNE_CHEST_RATES.prayerSealSplitChance * standardWeight * 100,
      resourceKind: 'prayerSeals',
    },
    {
      id: `chest_key_${tierId}`,
      name: tierId === 'aetheris' ? '+2 Fortune Keys' : '+1 Fortune Key',
      subLabel: 'Bonus Chest / Banner Key',
      tierLabel: 'Special',
      tierColorClass: 'text-amber-300',
      probabilityPct:
        FORTUNE_CHEST_RATES.tokenChance * (1 - FORTUNE_CHEST_RATES.prayerSealSplitChance) * standardWeight * 100,
      resourceKind: 'fortuneKeys',
    },
  ];

  const prizes = [...materialPrizes, ...relicPrizes, ...jackpotPrizes].sort((a, b) => {
    if (Boolean(a.isJackpotOnly) !== Boolean(b.isJackpotOnly)) {
      return a.isJackpotOnly ? 1 : -1;
    }
    return b.probabilityPct - a.probabilityPct;
  });

  return {
    bannerId: 'chest',
    title: tierCfg.name,
    subtitle: `${tierCfg.subtitle} · ${tierCfg.singleGold.toLocaleString()}G or ${tierCfg.keyCostSingle} Key${tierCfg.keyCostSingle > 1 ? 's' : ''}/pull`,
    pityText: `${jackpotIn} pull${jackpotIn === 1 ? '' : 's'} until Guaranteed Jackpot (every ${tierCfg.jackpotInterval}th pull) · ${tierCfg.chaseLabel}`,
    totalPoolCount: prizes.length,
    notes: [
      `Active cost matches live chest: ${tierCfg.singleGold.toLocaleString()}G (×1) / ${tierCfg.tenGold.toLocaleString()}G (×10) or ${tierCfg.keyCostSingle} / ${tierCfg.keyCostTen} Keys (use the Pay Gold/Keys toggle so Keys are never spent by accident).`,
      'Live standard weights: 18% Ores · 16% Trait Tokens · 14% Relic Shards · 14% Gear/Gems · 14% Spirit Dew · 12% Star Shards · 7% Skill Essence · 5% Seals/Keys.',
      tierId === 'aetheris'
        ? 'Act III Sovereign Chest adds a 0.03% (1 in 3,333) SECRET Sovereign Cache with +35 Mythic Relic Shards, +12 Prisms, +10 Trait Tokens, and +2 Weapon Gems.'
        : `Relic Shards scale strictly with this chest’s Act pool (${tierRegionLabel}).`,
    ],
    tierSummary: [
      { label: 'Ores', probabilityPct: FORTUNE_CHEST_RATES.oreChance * standardWeight * 100, colorClass: 'text-sky-300' },
      { label: 'Trait Tokens', probabilityPct: FORTUNE_CHEST_RATES.traitTokenChance * standardWeight * 100, colorClass: 'text-fuchsia-300', detail: tokenRangeLabel },
      { label: 'Relic Shards', probabilityPct: FORTUNE_CHEST_RATES.relicChance * standardWeight * 100, colorClass: 'text-amber-300', detail: `${chestRelicPool.length} relics` },
      { label: tierId === 'aetheris' ? 'Gems / Prisms' : 'Equipment', probabilityPct: FORTUNE_CHEST_RATES.gearChance * standardWeight * 100, colorClass: 'text-emerald-300' },
      { label: 'Dew / Shards / Ess', probabilityPct: (FORTUNE_CHEST_RATES.dewChance + FORTUNE_CHEST_RATES.shardsChance + FORTUNE_CHEST_RATES.essenceChance) * standardWeight * 100, colorClass: 'text-cyan-300' },
      { label: 'Seals / Keys', probabilityPct: FORTUNE_CHEST_RATES.tokenChance * standardWeight * 100, colorClass: 'text-amber-200' },
    ],
    prizes,
  };
}

const RELIC_RARITY_LABEL: Record<RelicRarity, { label: string; color: string }> = {
  epic: { label: 'Epic', color: 'text-fuchsia-300' },
  legendary: { label: 'Legendary', color: 'text-amber-300' },
  mythic: { label: 'Mythic', color: 'text-yellow-300' },
};

export function computeRelicVaultOdds(
  state: GameState,
  vaultId: 'water' | 'earth' | 'air'
): GachaOddsSnapshot {
  const vaultMeta = RELIC_VAULTS.find((v) => v.continentId === vaultId);
  const vaultPool = ALL_RELICS.filter((r) => r.continentId === vaultId);
  const ownedRelics = state.relics ?? {};
  const relicStars = state.relicStars ?? {};
  const relicShards = state.relicShards ?? {};

  const countByRarity: Record<VisibleRelicRarity, number> = {
    epic: 0,
    legendary: 0,
    mythic: 0,
  };
  for (const r of vaultPool) {
    countByRarity[r.rarity] += 1;
  }

  const rarityIdx = (rar: RelicRarity) => {
    const idx = RELIC_VISIBLE_RARITIES.indexOf(rar as VisibleRelicRarity);
    return idx >= 0 ? idx : 99;
  };

  const wholePrizes: GachaOddsPrizeItem[] = [...vaultPool]
    .sort((a, b) => {
      const diff = rarityIdx(a.rarity) - rarityIdx(b.rarity);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    })
    .map((rel) => {
      const visibleRar = rel.rarity as VisibleRelicRarity;
      const owned = (ownedRelics[rel.id] ?? 0) > 0;
      const curStars = owned ? relicStars[rel.id] ?? 0 : 0;
      const isMaxed = owned && curStars >= MAX_RELIC_STARS;
      const curShards = relicShards[rel.id] ?? 0;
      const cost = owned
        ? getRelicStarUpgradeShardCost(rel.rarity, curStars, rel.act) ?? RELIC_SHARD_ASSEMBLY_COST[rel.rarity]
        : RELIC_SHARD_ASSEMBLY_COST[rel.rarity];
      const tierPct = RELIC_GACHA_RATES[visibleRar] ?? 0;
      const countInTier = Math.max(1, countByRarity[visibleRar]);
      const shardRateForRelic =
        (RELIC_PULL_SHARD_PCT * (RELIC_SHARD_WEIGHTS[visibleRar] / 100)) / countInTier;
      return {
        id: rel.id,
        name: rel.name,
        subLabel: `${rel.desc} · Shard drop ${shardRateForRelic.toFixed(2)}%`,
        tierLabel: `${RELIC_RARITY_LABEL[rel.rarity].label} (Whole)`,
        tierColorClass: RELIC_RARITY_LABEL[rel.rarity].color,
        probabilityPct: tierPct / countInTier,
        owned,
        isMaxed,
        badgeText: isMaxed
          ? '5★ Max → Dust'
          : owned
          ? `★${curStars} · ${curShards}/${cost} Sh`
          : `${curShards}/${cost} Shards`,
        relic: rel,
      };
    });

  const shardBucketPrize: GachaOddsPrizeItem = {
    id: 'vault_relic_shards',
    name: 'Relic Shards (1–3×)',
    subLabel: `Epic ${RELIC_SHARD_WEIGHTS.epic}% · Legendary ${RELIC_SHARD_WEIGHTS.legendary}% · Mythic ${RELIC_SHARD_WEIGHTS.mythic}% · Assemble at ${RELIC_SHARD_ASSEMBLY_COST.epic}/${RELIC_SHARD_ASSEMBLY_COST.legendary}/${RELIC_SHARD_ASSEMBLY_COST.mythic}`,
    tierLabel: 'Primary Drop',
    tierColorClass: 'text-cyan-300',
    probabilityPct: RELIC_PULL_SHARD_PCT,
    badgeText: 'Unlock / ★ Ascend',
  };

  const prizes = [shardBucketPrize, ...wholePrizes];

  const pityEpic = state.relicPityEpic ?? 0;
  const pityLegendary = state.relicPityLegendary ?? 0;
  const pityMythic = state.relicPityMythic ?? 0;

  return {
    bannerId: 'relics',
    title: vaultMeta?.name ?? 'Relic Vault',
    subtitle: `${vaultPool.length} collectible Relics (${vaultPool.filter((r) => (ownedRelics[r.id] ?? 0) > 0).length} owned)`,
    pityText: `Whole Pity: Epic+ ${pityEpic}/${RELIC_PITY_EPIC} · Legendary+ ${pityLegendary}/${RELIC_PITY_LEGENDARY} · Mythic ${pityMythic}/${RELIC_PITY_MYTHIC}`,
    totalPoolCount: vaultPool.length,
    notes: [
      `Whole Relics are ultra-rare (5.75% combined: Epic ${RELIC_GACHA_RATES.epic}%, Legendary ${RELIC_GACHA_RATES.legendary}%, Mythic ${RELIC_GACHA_RATES.mythic}%).`,
      `Whole Relic duplicates below 5★ award their full base shard equivalent (${RELIC_SHARD_ASSEMBLY_COST.epic} Epic / ${RELIC_SHARD_ASSEMBLY_COST.legendary} Leg / ${RELIC_SHARD_ASSEMBLY_COST.mythic} Mythic) to ascend up to 5★; only 5★ Max dupes convert to Relic Dust.`,
      `94.25% of pulls award 1–3 Relic Shards for assembling Relics or ascending Stars (1×→4× base cost per star).`,
      `Guaranteed whole Relic pity every ${RELIC_PITY_EPIC} (Epic+), ${RELIC_PITY_LEGENDARY} (Legendary+), and ${RELIC_PITY_MYTHIC} (Mythic) summons.`,
    ],
    tierSummary: [
      {
        label: 'Relic Shards',
        probabilityPct: RELIC_PULL_SHARD_PCT,
        colorClass: 'text-cyan-300',
        detail: '1–3× per pull',
      },
      ...RELIC_VISIBLE_RARITIES.filter((r) => countByRarity[r] > 0).map((r) => ({
        label: `${RELIC_RARITY_LABEL[r].label} (${countByRarity[r]})`,
        probabilityPct: RELIC_GACHA_RATES[r],
        colorClass: RELIC_RARITY_LABEL[r].color,
        detail: `${(RELIC_GACHA_RATES[r] / countByRarity[r]).toFixed(
          RELIC_GACHA_RATES[r] < 0.2 ? 3 : 2
        )}% ea`,
      })),
    ],
    prizes,
  };
}

export function formatOddsPercent(pct: number): string {
  if (pct <= 0) return 'Jackpot';
  if (pct >= 10) return `${pct.toFixed(1)}%`;
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(3)}%`;
}
