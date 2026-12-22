export type GatherNodeKind = 'wood' | 'stone';

export type WoodNodeType =
  | 'sapling'
  | 'timber_tree'
  | 'essence_tree'
  | 'relic_tree'
  | 'giant_elder';

export type StoneNodeType =
  | 'pebble_rock'
  | 'crag_stone'
  | 'ore_vein'
  | 'refined_vein'
  | 'astral_geode';

export type GatherNodeType = WoodNodeType | StoneNodeType;

export interface GatherNodeVariantDef {
  type: GatherNodeType;
  kind: GatherNodeKind;
  label: string;
  sizeLabel: 'Small' | 'Medium' | 'Large' | 'Huge';
  scale: number;
  baseHp: number;
  yieldMult: number; // Applied to per-hit yield
  breakWoodStoneMult: number; // Multiplier on baseYield when destroyed
  breakGoldMult: number; // Multiplier on baseGold when destroyed
  tagColor: string;
  badgeBg: string;
  // Explicit visual indicators (what you see is what you get!)
  hasEssenceSap?: boolean;
  hasRelicDust?: boolean;
  hasOre?: boolean;
  hasRefinedOre?: boolean;
  hasAstralOre?: boolean;
  // Bonus guaranteed quantities when destroyed (scaled by Act)
  breakEssenceBase?: number;
  breakRelicDustBase?: number;
  breakOreBase?: number;
  breakRefinedBase?: number;
  breakAstralBase?: number;
  // Per-swing extra hints
  hitOreBonus?: number;
}

export interface ActiveGatherNode {
  instanceId: number;
  type: GatherNodeType;
  kind: GatherNodeKind;
  hp: number;
  maxHp: number;
}

export const GATHER_NODE_VARIANTS: Record<GatherNodeType, GatherNodeVariantDef> = {
  // ===== WOOD (TIMBER GROVE) =====
  sapling: {
    type: 'sapling',
    kind: 'wood',
    label: 'Young Sapling',
    sizeLabel: 'Small',
    scale: 0.78,
    baseHp: 2,
    yieldMult: 0.9,
    breakWoodStoneMult: 2.2,
    breakGoldMult: 2.0,
    tagColor: 'text-emerald-300',
    badgeBg: 'bg-emerald-950/80 border-emerald-500/60',
  },
  timber_tree: {
    type: 'timber_tree',
    kind: 'wood',
    label: 'Broad Timber',
    sizeLabel: 'Medium',
    scale: 1.0,
    baseHp: 3,
    yieldMult: 1.0,
    breakWoodStoneMult: 3.0,
    breakGoldMult: 2.8,
    tagColor: 'text-amber-300',
    badgeBg: 'bg-amber-950/80 border-amber-500/60',
  },
  essence_tree: {
    type: 'essence_tree',
    kind: 'wood',
    label: 'Essence-Sap Tree',
    sizeLabel: 'Large',
    scale: 1.12,
    baseHp: 4,
    yieldMult: 1.1,
    breakWoodStoneMult: 3.4,
    breakGoldMult: 3.2,
    tagColor: 'text-purple-300',
    badgeBg: 'bg-purple-950/85 border-purple-400/70',
    hasEssenceSap: true,
    breakEssenceBase: 2,
  },
  relic_tree: {
    type: 'relic_tree',
    kind: 'wood',
    label: 'Relic-Heart Tree',
    sizeLabel: 'Large',
    scale: 1.15,
    baseHp: 4,
    yieldMult: 1.1,
    breakWoodStoneMult: 3.6,
    breakGoldMult: 3.4,
    tagColor: 'text-yellow-300',
    badgeBg: 'bg-yellow-950/85 border-yellow-400/70',
    hasRelicDust: true,
    breakRelicDustBase: 2,
  },
  giant_elder: {
    type: 'giant_elder',
    kind: 'wood',
    label: 'Elder Great-Tree',
    sizeLabel: 'Huge',
    scale: 1.26,
    baseHp: 6,
    yieldMult: 1.25,
    breakWoodStoneMult: 5.0,
    breakGoldMult: 4.6,
    tagColor: 'text-lime-300',
    badgeBg: 'bg-emerald-950/90 border-yellow-300/80',
    hasEssenceSap: true,
    hasRelicDust: true,
    breakEssenceBase: 3,
    breakRelicDustBase: 3,
  },

  // ===== STONE (STONE VEIN) =====
  pebble_rock: {
    type: 'pebble_rock',
    kind: 'stone',
    label: 'Loose Boulder',
    sizeLabel: 'Small',
    scale: 0.76,
    baseHp: 2,
    yieldMult: 0.9,
    breakWoodStoneMult: 2.2,
    breakGoldMult: 2.0,
    tagColor: 'text-slate-300',
    badgeBg: 'bg-slate-900/85 border-slate-500/60',
  },
  crag_stone: {
    type: 'crag_stone',
    kind: 'stone',
    label: 'Quarry Crag',
    sizeLabel: 'Medium',
    scale: 1.0,
    baseHp: 3,
    yieldMult: 1.0,
    breakWoodStoneMult: 3.0,
    breakGoldMult: 2.8,
    tagColor: 'text-sky-200',
    badgeBg: 'bg-slate-900/85 border-sky-400/60',
  },
  ore_vein: {
    type: 'ore_vein',
    kind: 'stone',
    label: 'Ore-Rich Vein',
    sizeLabel: 'Large',
    scale: 1.12,
    baseHp: 4,
    yieldMult: 1.1,
    breakWoodStoneMult: 3.4,
    breakGoldMult: 3.2,
    tagColor: 'text-orange-300',
    badgeBg: 'bg-orange-950/85 border-orange-400/70',
    hasOre: true,
    hitOreBonus: 1,
    breakOreBase: 3,
  },
  refined_vein: {
    type: 'refined_vein',
    kind: 'stone',
    label: 'Refined Crystal Rock',
    sizeLabel: 'Large',
    scale: 1.16,
    baseHp: 5,
    yieldMult: 1.15,
    breakWoodStoneMult: 3.8,
    breakGoldMult: 3.6,
    tagColor: 'text-cyan-300',
    badgeBg: 'bg-cyan-950/85 border-cyan-400/70',
    hasOre: true,
    hasRefinedOre: true,
    hitOreBonus: 1,
    breakOreBase: 3,
    breakRefinedBase: 2,
  },
  astral_geode: {
    type: 'astral_geode',
    kind: 'stone',
    label: 'Astral Star-Geode',
    sizeLabel: 'Huge',
    scale: 1.24,
    baseHp: 6,
    yieldMult: 1.3,
    breakWoodStoneMult: 5.0,
    breakGoldMult: 4.8,
    tagColor: 'text-fuchsia-300',
    badgeBg: 'bg-fuchsia-950/90 border-fuchsia-300/80',
    hasOre: true,
    hasRefinedOre: true,
    hasAstralOre: true,
    hitOreBonus: 2,
    breakOreBase: 4,
    breakRefinedBase: 2,
    breakAstralBase: 1,
  },
};

let nextNodeInstanceSeq = 1;

export function getGatherNodeVariant(type: GatherNodeType): GatherNodeVariantDef {
  return GATHER_NODE_VARIANTS[type];
}

export function getNodeGuaranteedLootLabels(
  variant: GatherNodeVariantDef,
  act: 1 | 2 | 3
): Array<{
  kind: 'wood' | 'stone' | 'ore' | 'refinedOre' | 'astralOre' | 'relicDust' | 'skillEssence';
  label: string;
  colorCls: string;
}> {
  const chips: Array<{
    kind: 'wood' | 'stone' | 'ore' | 'refinedOre' | 'astralOre' | 'relicDust' | 'skillEssence';
    label: string;
    colorCls: string;
  }> = [];
  if (variant.hasRelicDust) {
    const qty = (variant.breakRelicDustBase ?? 1) + (act - 1);
    chips.push({
      kind: 'relicDust',
      label: `+${qty} Relic Dust`,
      colorCls: 'text-yellow-300 border-yellow-400/60 bg-yellow-950/80',
    });
  }
  if (variant.hasEssenceSap) {
    const qty = (variant.breakEssenceBase ?? 1) + (act - 1);
    chips.push({
      kind: 'skillEssence',
      label: `+${qty} Essence Sap`,
      colorCls: 'text-purple-300 border-purple-400/60 bg-purple-950/80',
    });
  }
  if (variant.hasOre) {
    const qty = (variant.breakOreBase ?? 2) + (act - 1) * 2;
    chips.push({
      kind: 'ore',
      label: `+${qty} Ore Vein`,
      colorCls: 'text-orange-300 border-orange-400/60 bg-orange-950/80',
    });
  }
  if (variant.hasRefinedOre) {
    const qty = (variant.breakRefinedBase ?? 1) + (act === 3 ? 1 : 0);
    chips.push({
      kind: 'refinedOre',
      label: `+${qty} Refined`,
      colorCls: 'text-cyan-300 border-cyan-400/60 bg-cyan-950/80',
    });
  }
  if (variant.hasAstralOre) {
    const qty = (variant.breakAstralBase ?? 1) + (act === 3 ? 1 : 0);
    chips.push({
      kind: 'astralOre',
      label: `+${qty} Astral Ore!`,
      colorCls: 'text-fuchsia-200 border-fuchsia-300/80 bg-fuchsia-950/90',
    });
  }
  return chips;
}

export function rollNextGatherNode(
  kind: GatherNodeKind,
  act: 1 | 2 | 3,
  prevType?: GatherNodeType
): ActiveGatherNode {
  const pool: Array<{ type: GatherNodeType; weight: number }> =
    kind === 'wood'
      ? [
          { type: 'sapling', weight: 22 },
          { type: 'timber_tree', weight: 32 },
          { type: 'essence_tree', weight: act === 3 ? 21 : 19 },
          { type: 'relic_tree', weight: act === 3 ? 20 : 18 },
          { type: 'giant_elder', weight: act === 1 ? 7 : act === 2 ? 9 : 11 },
        ]
      : [
          { type: 'pebble_rock', weight: 20 },
          { type: 'crag_stone', weight: 26 },
          { type: 'ore_vein', weight: 28 },
          { type: 'refined_vein', weight: act === 1 ? 14 : act === 2 ? 17 : 19 },
          // Astral Star-Geode is intentionally very rare!
          { type: 'astral_geode', weight: act === 1 ? 4 : act === 2 ? 6 : 8 },
        ];

  // Slightly nudge away from repeating the exact same type back-to-back if possible
  const adjusted = pool.map((entry) => ({
    ...entry,
    weight: entry.type === prevType ? Math.max(2, Math.round(entry.weight * 0.45)) : entry.weight,
  }));
  const total = adjusted.reduce((sum, p) => sum + p.weight, 0);
  let r = Math.random() * total;
  let chosen: GatherNodeType = adjusted[0].type;
  for (const item of adjusted) {
    r -= item.weight;
    if (r <= 0) {
      chosen = item.type;
      break;
    }
  }
  const variant = GATHER_NODE_VARIANTS[chosen];
  return {
    instanceId: nextNodeInstanceSeq++,
    type: chosen,
    kind,
    hp: variant.baseHp,
    maxHp: variant.baseHp,
  };
}
