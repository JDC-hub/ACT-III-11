import React, { useMemo, useState } from 'react';
import {
  Backpack,
  Hammer,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { PixelGuideButton } from './PixelGuideButton';
import { EquipSlot, GameState, HeroClassId } from '../types/game';
import {
  GEAR_SET_CATALOG,
  GEAR_SHARD_CRAFT_COST,
  RARITY_CONFIG,
  findCatalogEntryForSet,
  getGearSetDef,
  getGearSetDisplayName,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
} from '../data/gameData';
import { sound } from '../utils/sound';
import { GearIcon } from './GameArt';
import { RESOURCE_META, ResourceKind, ResourceLogo } from './ResourceArt';
import {
  dismissFeatureHint,
  isFeatureHintDismissed,
} from '../utils/tutorial';

export type InventoryTab = 'resources' | 'forge';

type ResourceCategory =
  | 'all'
  | 'currency'
  | 'crafting'
  | 'materials'
  | 'growth'
  | 'rare'
  | 'shards';

interface InventoryModalProps {
  open: boolean;
  onClose: () => void;
  state: GameState;
  initialTab?: InventoryTab;
  onForgeSetGearFromShards?: (
    setId: string,
    slot: EquipSlot,
    classVariant: HeroClassId
  ) => void;
}

interface ResourceRow {
  id: string;
  label: string;
  amount: number;
  maxLabel?: string;
  category: Exclude<ResourceCategory, 'all'>;
  kind?: ResourceKind;
  setId?: string;
  accentClass: string;
  subLabel: string;
  rarityHex?: string;
}

const RESOURCE_CATEGORIES: Array<{ id: ResourceCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'currency', label: 'Currency' },
  { id: 'crafting', label: 'Crafting' },
  { id: 'materials', label: 'Materials' },
  { id: 'growth', label: 'Growth' },
  { id: 'rare', label: 'Rare & Raid' },
  { id: 'shards', label: 'Set Shards' },
];

export const InventoryModal: React.FC<InventoryModalProps> = ({
  open,
  onClose,
  state,
  initialTab = 'resources',
  onForgeSetGearFromShards,
}) => {
  const [tab, setTab] = useState<InventoryTab>(initialTab);
  const [category, setCategory] = useState<ResourceCategory>('all');
  const [search, setSearch] = useState('');
  const [hideZero, setHideZero] = useState(false);
  const [forgeSetId, setForgeSetId] = useState<string | null>(null);
  const [forgeClassChoice, setForgeClassChoice] = useState<HeroClassId>(state.heroClass);
  const [showHint, setShowHint] = useState(() => !isFeatureHintDismissed('inventory_forge'));

  const terravoraUnlocked = hasTerravoraUnlocked(state);
  const aetherisUnlocked = hasAetherisUnlocked(state);

  const allRows = useMemo<ResourceRow[]>(() => {
    const resDefs: Array<{
      kind: Exclude<ResourceKind, 'prayerSeals'>;
      amount: number;
      category: Exclude<ResourceCategory, 'all' | 'shards'>;
      subLabel: string;
      maxLabel?: string;
    }> = [
      { kind: 'gold', amount: state.gold, category: 'currency', subLabel: 'Primary currency' },
      { kind: 'starShards', amount: state.starShards, category: 'currency', subLabel: 'Salvage & progression' },
      { kind: 'energy', amount: state.energy, category: 'currency', subLabel: 'Sweeps & gather stamina', maxLabel: '/300' },
      { kind: 'wood', amount: state.materials.wood ?? 0, category: 'crafting', subLabel: 'Settlement & construction' },
      { kind: 'stone', amount: state.materials.stone ?? 0, category: 'crafting', subLabel: 'Fortress & upgrades' },
      { kind: 'ore', amount: state.materials.ore ?? 0, category: 'crafting', subLabel: 'Basic forge ore' },
      { kind: 'refinedOre', amount: state.materials.refinedOre ?? 0, category: 'crafting', subLabel: 'Refined forge ingot' },
      ...(terravoraUnlocked || (state.materials.astralOre ?? 0) > 0
        ? [{ kind: 'astralOre' as const, amount: state.materials.astralOre ?? 0, category: 'crafting' as const, subLabel: 'Act II+ high-tier ore' }]
        : []),
      { kind: 'seaGlass', amount: state.materials.seaGlass ?? 0, category: 'materials', subLabel: 'Pelagos Isles drop' },
      { kind: 'coralAmber', amount: state.materials.coralAmber ?? 0, category: 'materials', subLabel: 'Pelagos Isles drop' },
      { kind: 'abyssalPearl', amount: state.materials.abyssalPearl ?? 0, category: 'materials', subLabel: 'Pelagos rare pearl' },
      { kind: 'emberRoot', amount: state.materials.emberRoot ?? 0, category: 'materials', subLabel: 'Alchemy & potion herb' },
      { kind: 'tideKelp', amount: state.materials.tideKelp ?? 0, category: 'materials', subLabel: 'Alchemy & potion herb' },
      { kind: 'iceDew', amount: state.materials.iceDew ?? 0, category: 'materials', subLabel: 'Frostspire alchemy dew' },
      ...(terravoraUnlocked || (state.materials.ochreShard ?? 0) > 0
        ? [{ kind: 'ochreShard' as const, amount: state.materials.ochreShard ?? 0, category: 'materials' as const, subLabel: 'Terravora material' }]
        : []),
      ...(terravoraUnlocked || (state.materials.ironrootAmber ?? 0) > 0
        ? [{ kind: 'ironrootAmber' as const, amount: state.materials.ironrootAmber ?? 0, category: 'materials' as const, subLabel: 'Terravora material' }]
        : []),
      ...(terravoraUnlocked || (state.materials.slagQuartz ?? 0) > 0
        ? [{ kind: 'slagQuartz' as const, amount: state.materials.slagQuartz ?? 0, category: 'materials' as const, subLabel: 'Terravora forge crystal' }]
        : []),
      ...(terravoraUnlocked || (state.materials.basaltCore ?? 0) > 0
        ? [{ kind: 'basaltCore' as const, amount: state.materials.basaltCore ?? 0, category: 'materials' as const, subLabel: 'Terravora core' }]
        : []),
      ...(terravoraUnlocked || (state.materials.sunforgeRelic ?? 0) > 0
        ? [{ kind: 'sunforgeRelic' as const, amount: state.materials.sunforgeRelic ?? 0, category: 'materials' as const, subLabel: 'Terravora relic material' }]
        : []),
      { kind: 'skillEssence', amount: state.skillEssence, category: 'growth', subLabel: 'Skill level upgrades' },
      { kind: 'spiritDew', amount: state.materials.spiritDew ?? 0, category: 'growth', subLabel: 'Familiar growth' },
      { kind: 'soulFruit', amount: state.materials.soulFruit ?? 0, category: 'growth', subLabel: 'Familiar ascension' },
      { kind: 'relicDust', amount: state.relicDust ?? 0, category: 'growth', subLabel: 'Relic enhancement' },
      { kind: 'fortuneKeys', amount: state.fortuneKeys ?? 0, category: 'rare', subLabel: 'Treasure & fortune chests' },
      { kind: 'rerollCrystal', amount: state.rerollTokens ?? 0, category: 'rare', subLabel: 'Gear substat reroll' },
      { kind: 'lockstone', amount: state.lockTokens ?? 0, category: 'rare', subLabel: 'Lock substat during reroll' },
      { kind: 'specialPrayerSeals', amount: state.specialPrayerSeals ?? 0, category: 'rare', subLabel: 'Special shrine prayers' },
      ...(terravoraUnlocked || (state.materials.abyssalPrism ?? 0) > 0
        ? [{ kind: 'abyssalPrism' as const, amount: state.materials.abyssalPrism ?? 0, category: 'rare' as const, subLabel: 'Chaos Descent / Raid drop' }]
        : []),
    ];

    const rows: ResourceRow[] = resDefs.map((r) => {
      const meta = RESOURCE_META[r.kind];
      return {
        id: `res_${r.kind}`,
        label: meta.label,
        amount: r.amount,
        maxLabel: r.maxLabel,
        category: r.category,
        kind: r.kind,
        accentClass: meta.accentClass,
        subLabel: r.subLabel,
      };
    });

    // Append ALL Gear Set Shards so every resource in the game is visible here
    GEAR_SET_CATALOG.forEach((setDef) => {
      const owned = state.gearSetShards?.[setDef.setId] ?? 0;
      const isAct3Set = setDef.rarity === 'ancient' || /act\s*iii/i.test(setDef.actLabel);
      const isAct2Set = !isAct3Set && (setDef.tier >= 2 || setDef.rarity === 'mythic' || /act\s*ii/i.test(setDef.actLabel));
      const setUnlocked = isAct3Set ? aetherisUnlocked : isAct2Set ? terravoraUnlocked : true;
      if ((setDef.isBestDungeonSet && setUnlocked) || owned > 0) {
        const rar = RARITY_CONFIG[setDef.rarity];
        rows.push({
          id: `shard_${setDef.setId}`,
          label: `${getGearSetDisplayName(setDef.setId, state.heroClass)} Shards`,
          amount: owned,
          maxLabel: `/${GEAR_SHARD_CRAFT_COST}`,
          category: 'shards',
          setId: setDef.setId,
          accentClass: 'text-amber-300',
          subLabel: `${rar.label} · ${setDef.sourceLabel}`,
          rarityHex: rar.hex,
        });
      }
    });

    return rows;
  }, [state]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRows.filter((row) => {
      if (category !== 'all' && row.category !== category) return false;
      if (hideZero && row.amount <= 0) return false;
      if (q && !row.label.toLowerCase().includes(q) && !row.subLabel.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allRows, category, hideZero, search]);

  const forgeSets = useMemo(
    () =>
      GEAR_SET_CATALOG.filter(
        (setDef) =>
          (Boolean(setDef.isBestDungeonSet) &&
            (setDef.tier === 1 ||
              (setDef.tier === 2 && terravoraUnlocked) ||
              (setDef.tier === 3 && aetherisUnlocked))) ||
          (state.gearSetShards?.[setDef.setId] ?? 0) > 0
      ),
    [state.gearSetShards, terravoraUnlocked, aetherisUnlocked]
  );

  const readyForgeCount = useMemo(
    () =>
      forgeSets.filter((s) => (state.gearSetShards?.[s.setId] ?? 0) >= GEAR_SHARD_CRAFT_COST)
        .length,
    [forgeSets, state.gearSetShards]
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] rounded-2xl bg-[#101521] border-2 border-amber-400/60 pixel-panel shadow-2xl overflow-hidden flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 py-3 bg-[#0B0F18] border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-center shrink-0">
              <Backpack className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <h2 className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200 truncate">
                  Inventory &amp; Shard Forge
                </h2>
                <PixelGuideButton guideId="forge" size="xs" />
              </div>
              <p className="text-[10px] text-slate-400 truncate">
                All currencies, materials, rare relics &amp; Set Gear Shard crafting
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Close Inventory"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* One-time micro-hint */}
        {showHint && (
          <div className="px-3.5 py-2 bg-amber-950/40 border-b border-amber-500/35 flex items-center justify-between gap-2 text-[10px] text-amber-100 shrink-0">
            <span className="truncate">
              <strong className="text-amber-300">Tip:</strong> Shard gear forging now lives in{' '}
              <strong className="text-white">Forge from Shards</strong> — pick any slot once a set reaches 100 Shards!
            </span>
            <button
              type="button"
              onClick={() => {
                dismissFeatureHint('inventory_forge');
                setShowHint(false);
              }}
              className="px-2 py-0.5 rounded bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 font-bold shrink-0"
            >
              Got it
            </button>
          </div>
        )}

        {/* Primary Tab Switch */}
        <div className="px-3 py-2 bg-[#0D121D] border-b border-slate-800 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('resources');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold border inline-flex items-center gap-1.5 transition ${
              tab === 'resources'
                ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                : 'bg-[#141A28] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Backpack className="w-3.5 h-3.5" />
            <span>Resources ({allRows.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setTab('forge');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold border inline-flex items-center gap-1.5 transition ${
              tab === 'forge'
                ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                : 'bg-[#141A28] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Hammer className="w-3.5 h-3.5" />
            <span>Forge from Shards</span>
            {readyForgeCount > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-emerald-500 text-[#0B0E14] text-[9px] font-mono-num font-black">
                {readyForgeCount}
              </span>
            )}
          </button>
        </div>

        {/* Tab 1: ALL RESOURCES WITH FILTERS */}
        {tab === 'resources' ? (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="p-3 bg-[#0E131E] border-b border-slate-800 space-y-2 shrink-0">
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative flex-1 min-w-[160px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search resources or shard sets..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#090D16] border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setHideZero((v) => !v)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border whitespace-nowrap transition ${
                    hideZero
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-[#141A28] border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {hideZero ? 'Showing Owned Only' : 'Hide 0 Qty'}
                </button>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {RESOURCE_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setCategory(c.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap border transition ${
                      category === c.id
                        ? 'bg-sky-400 text-[#0B0E14] border-[#0B0E14]'
                        : 'bg-[#141A28] text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 overflow-y-auto flex-1">
              {filteredRows.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  No resources match your current filter.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {filteredRows.map((row) => {
                    const shardReady =
                      row.category === 'shards' && row.amount >= GEAR_SHARD_CRAFT_COST;
                    const entry = row.setId
                      ? findCatalogEntryForSet(row.setId, 'weapon', state.heroClass)
                      : null;
                    return (
                      <div
                        key={row.id}
                        className={`rounded-xl bg-[#0D111A] border p-2.5 flex items-center justify-between gap-2.5 ${
                          shardReady
                            ? 'border-emerald-400/70'
                            : row.amount === 0
                            ? 'border-slate-800/70 opacity-65'
                            : 'border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {row.kind ? (
                            <ResourceLogo kind={row.kind} size={34} interactive={false} />
                          ) : (
                            <div
                              className="w-9 h-9 rounded-lg bg-[#090D16] border flex items-center justify-center shrink-0"
                              style={{ borderColor: row.rarityHex ?? '#64748B' }}
                            >
                              {entry ? (
                                <GearIcon
                                  slot={entry.slot}
                                  variant={entry.styleVariant}
                                  tier={entry.tier}
                                  name={entry.name}
                                  size={26}
                                />
                              ) : (
                                <Sparkles className="w-4 h-4 text-amber-300" />
                              )}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-[11px] font-extrabold text-white truncate">
                              {row.label}
                            </div>
                            <div className="text-[9px] text-slate-400 truncate">
                              {row.subLabel}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div
                            className={`text-xs font-extrabold font-mono-num ${
                              shardReady ? 'text-emerald-300' : row.accentClass
                            }`}
                          >
                            {row.amount.toLocaleString()}
                            {row.maxLabel && (
                              <span className="text-[9px] text-slate-500 font-normal">
                                {row.maxLabel}
                              </span>
                            )}
                          </div>
                          {row.setId && shardReady && (
                            <button
                              type="button"
                              onClick={() => {
                                setTab('forge');
                                setForgeClassChoice(state.heroClass);
                                setForgeSetId(row.setId ?? null);
                              }}
                              className="mt-0.5 text-[9px] font-extrabold text-amber-300 hover:underline"
                            >
                              Forge →
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Tab 2: SHARD GEAR FORGE (moved from Gear Dungeons) */
          <div className="p-3.5 overflow-y-auto flex-1 space-y-3">
            <div className="rounded-xl bg-[#141925] border border-amber-400/45 p-3 flex items-center justify-between gap-2 flex-wrap">
              <div className="min-w-0">
                <div className="text-xs font-extrabold font-pixel text-amber-200 flex items-center gap-2 flex-wrap">
                  <span>Set Gear Shard Forge</span>
                  <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] border border-amber-500/40 text-amber-300">
                    {GEAR_SHARD_CRAFT_COST} Shards / Piece
                  </span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5">
                  Craft any exact piece (Weapon, Offhand, Helm, Armor, or Boots) and class branch from the Set Shards you&apos;ve earned in Gear Dungeons.
                </p>
              </div>
              {readyForgeCount > 0 && (
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/60 text-[10px] font-extrabold text-emerald-300 font-mono-num">
                  {readyForgeCount} Ready
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {forgeSets.map((setDef) => {
                const owned = state.gearSetShards?.[setDef.setId] ?? 0;
                const pct = Math.min(100, Math.round((owned / GEAR_SHARD_CRAFT_COST) * 100));
                const canForge = owned >= GEAR_SHARD_CRAFT_COST;
                const rar = RARITY_CONFIG[setDef.rarity];
                const entry = findCatalogEntryForSet(setDef.setId, 'weapon', state.heroClass);
                return (
                  <div
                    key={setDef.setId}
                    className={`rounded-xl p-2.5 border bg-[#0E131D] flex flex-col justify-between gap-2 ${
                      canForge
                        ? 'border-amber-400/80 shadow-[0_0_12px_rgba(251,191,36,0.18)]'
                        : 'border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg bg-[#090D16] border flex items-center justify-center shrink-0 ${rar.ring}`}
                      >
                        {entry ? (
                          <GearIcon
                            slot={entry.slot}
                            variant={entry.styleVariant}
                            tier={entry.tier}
                            name={entry.name}
                            size={28}
                          />
                        ) : (
                          <Sparkles className="w-4 h-4 text-amber-300" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-extrabold text-white truncate">
                          {getGearSetDisplayName(setDef.setId, state.heroClass)}
                        </div>
                        <div className="text-[9px] font-mono-num flex items-center gap-1.5 flex-wrap">
                          <span style={{ color: rar.hex }} className="font-bold">
                            {rar.label}
                          </span>
                          <span className="text-slate-500">·</span>
                          <span className="text-slate-400">{setDef.levelRangeLabel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono-num">
                        <span className="text-slate-400 truncate">{setDef.sourceLabel}</span>
                        <span
                          className={
                            canForge
                              ? 'text-emerald-300 font-bold'
                              : 'text-amber-200 font-bold'
                          }
                        >
                          {owned}/{GEAR_SHARD_CRAFT_COST}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#090C12] border border-slate-800 overflow-hidden">
                        <div
                          className="h-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: canForge ? '#34D399' : rar.hex,
                          }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canForge || !onForgeSetGearFromShards}
                      onClick={() => {
                        sound.playClick();
                        setForgeClassChoice(state.heroClass);
                        setForgeSetId(setDef.setId);
                      }}
                      className={`w-full py-1.5 px-2 rounded-lg text-[10px] font-extrabold border transition flex items-center justify-center gap-1 ${
                        canForge
                          ? 'bg-amber-400 hover:bg-amber-300 text-[#0B0E14] border-[#0B0E14]'
                          : 'bg-[#151B28] text-slate-500 border-slate-800 cursor-not-allowed'
                      }`}
                    >
                      <Hammer className="w-3 h-3" />
                      <span>
                        {canForge
                          ? 'Choose Piece to Forge'
                          : `Need ${GEAR_SHARD_CRAFT_COST - owned} more`}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Piece Picker Sub-Modal */}
      {forgeSetId && (() => {
        const setDef = getGearSetDef(forgeSetId);
        if (!setDef) return null;
        const rar = RARITY_CONFIG[setDef.rarity];
        const ownedShards = state.gearSetShards?.[setDef.setId] ?? 0;
        const canCraft = ownedShards >= GEAR_SHARD_CRAFT_COST;
        const activeVariant = setDef.hasClassVariants ? forgeClassChoice : 'neutral';
        const slots: EquipSlot[] = ['weapon', 'offhand', 'helm', 'armor', 'boots'];
        return (
          <div
            className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
            onClick={(e) => {
              e.stopPropagation();
              setForgeSetId(null);
            }}
          >
            <div
              className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-2xl bg-[#101521] border-2 border-amber-400/75 pixel-panel p-4 text-white shadow-2xl flex flex-col gap-3.5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-slate-800">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono-num font-bold flex items-center gap-2">
                    <span style={{ color: rar.hex }}>{rar.label.toUpperCase()}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-amber-300">{ownedShards} Shards Owned</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-300">Cost: {GEAR_SHARD_CRAFT_COST}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold font-pixel text-white mt-0.5">
                    Forge Piece ·{' '}
                    {getGearSetDisplayName(
                      setDef.setId,
                      setDef.hasClassVariants ? forgeClassChoice : state.heroClass
                    )}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setForgeSetId(null)}
                  className="w-8 h-8 rounded-xl bg-[#1B2335] hover:bg-[#27324B] border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {setDef.hasClassVariants && (
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-slate-300">
                    Choose Set Class Branch:
                  </span>
                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0B0E14] border border-slate-800">
                    <button
                      type="button"
                      onClick={() => setForgeClassChoice('swordsman')}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                        forgeClassChoice === 'swordsman'
                          ? 'bg-amber-400 text-[#0B0E14]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Swordsman ({setDef.swordsmanName ?? setDef.name})
                    </button>
                    <button
                      type="button"
                      onClick={() => setForgeClassChoice('mage')}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                        forgeClassChoice === 'mage'
                          ? 'bg-cyan-400 text-[#0B0E14]'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Mage ({setDef.mageName ?? setDef.name})
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {slots.map((slot) => {
                  const entry = findCatalogEntryForSet(setDef.setId, slot, activeVariant);
                  if (!entry) return null;
                  return (
                    <div
                      key={slot}
                      className={`rounded-xl border-2 bg-[#141A28] p-3 flex items-center justify-between gap-3 ${rar.ring}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-xl bg-[#090D16] border flex items-center justify-center shrink-0 ${rar.ring}`}
                        >
                          <GearIcon
                            slot={entry.slot}
                            variant={entry.styleVariant}
                            tier={entry.tier}
                            name={entry.name}
                            size={36}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono-num uppercase text-slate-400 font-bold">
                            {slot} · Lv.{setDef.targetLevel}
                          </div>
                          <div className="text-xs font-extrabold font-pixel text-white truncate">
                            {entry.name}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-300 mt-0.5 flex flex-wrap gap-x-2">
                            {entry.baseAtk > 0 && <span>ATK {entry.baseAtk}</span>}
                            {entry.baseDef > 0 && <span>DEF {entry.baseDef}</span>}
                            {entry.baseHp > 0 && <span>HP {entry.baseHp}</span>}
                            {entry.baseSpd > 0 && <span>SPD {entry.baseSpd}</span>}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={!canCraft || !onForgeSetGearFromShards}
                        onClick={() => {
                          sound.playForge();
                          onForgeSetGearFromShards?.(
                            setDef.setId,
                            slot,
                            setDef.hasClassVariants ? forgeClassChoice : state.heroClass
                          );
                          if (ownedShards - GEAR_SHARD_CRAFT_COST < GEAR_SHARD_CRAFT_COST) {
                            setForgeSetId(null);
                          }
                        }}
                        className="pixel-btn px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold shrink-0 disabled:opacity-40"
                      >
                        Forge ({GEAR_SHARD_CRAFT_COST})
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
