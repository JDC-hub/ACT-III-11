import React, { useMemo, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import {
  Ban,
  CheckCircle2,
  Coins,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Handshake,
  Lock,
  MapPin,
  ShieldAlert,
  Swords,
} from 'lucide-react';
import { ComputedStats, ContractSealId, GameState } from '../types/game';
import {
  CONTRACT_SEALS,
  MERCENARIES,
  MERCENARY_TROOP_TYPES,
  MercenaryDef,
  getBountyPayoffCost,
  getMercenaryBribeCost,
  getMercenaryScaledRewards,
  isMercenaryBribed,
  isMercenaryRevealed,
  isSealUnlocked,
  syncActiveMercenaries,
} from '../data/mercenaryData';
import { formatCompact } from '../utils/format';
import { FactionLogo } from './FactionLogo';
import { MercenaryLogo, MercenarySprite } from './MercenaryLogo';
import { PowerBadge, getLevelReadinessClass } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';
import { useGameAct } from '../contexts/GameActContext';

interface MercenariesViewProps {
  state: GameState;
  stats: ComputedStats;
  onHuntMercenary: (merc: MercenaryDef) => void;
  onTrackOnMap: (mercId: string) => void;
  onPayOffBounty: () => void;
  onProvokeBounty: () => void;
  onBribeMercenary: (merc: MercenaryDef) => void;
}

const HELMET_NUMS = [1, 2, 3, 4, 5];

type SealTierFilter = 'copper' | 'iron' | 'bronze';

const SEAL_TIER_META: {
  id: SealTierFilter;
  label: string;
  accentHex: string;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    id: 'copper',
    label: 'Copper',
    accentHex: '#F59E0B',
    activeClass: 'bg-amber-950/90 border-amber-400 text-amber-200',
    idleClass: 'bg-[#141924] border-slate-800 text-slate-300 hover:border-amber-500/50',
  },
  {
    id: 'iron',
    label: 'Iron',
    accentHex: '#38BDF8',
    activeClass: 'bg-slate-800/95 border-sky-400 text-sky-200',
    idleClass: 'bg-[#141924] border-slate-800 text-slate-300 hover:border-sky-500/50',
  },
  {
    id: 'bronze',
    label: 'Bronze',
    accentHex: '#D99559',
    activeClass: 'bg-orange-950/90 border-orange-400 text-orange-200',
    idleClass: 'bg-[#141924] border-slate-800 text-slate-300 hover:border-orange-500/50',
  },
];

function getSealTier(sealId: ContractSealId): SealTierFilter {
  if (sealId.startsWith('bronze_')) return 'bronze';
  if (sealId.startsWith('iron_')) return 'iron';
  return 'copper';
}

export const MercenariesView: React.FC<MercenariesViewProps> = ({
  state,
  stats,
  onHuntMercenary,
  onTrackOnMap,
  onPayOffBounty,
  onProvokeBounty,
  onBribeMercenary,
}) => {
  const { act2Unlocked, act3Unlocked } = useGameAct();
  const visibleSealTiers = useMemo(
    () =>
      SEAL_TIER_META.filter((tier) => {
        if (tier.id === 'iron') return act2Unlocked;
        if (tier.id === 'bronze') return act3Unlocked;
        return true;
      }),
    [act2Unlocked, act3Unlocked]
  );
  const defeatedIds = state.defeatedMercenaries ?? [];
  const sealCompletionStats = useMemo(() => {
    return CONTRACT_SEALS.map((seal) => {
      const mercs = MERCENARIES.filter((m) => m.sealId === seal.id);
      const cleared = mercs.filter((m) => defeatedIds.includes(m.id)).length;
      const completed = mercs.length > 0 && cleared >= mercs.length;
      const unlocked = isSealUnlocked(seal.id, state);
      return { seal, count: mercs.length, cleared, completed, unlocked };
    });
  }, [defeatedIds, state]);
  const completedSealCount = sealCompletionStats.filter((s) => s.completed).length;

  const [showCompletedSeals, setShowCompletedSeals] = useState(true);
  const [selectedSeal, setSelectedSeal] = useState<ContractSealId>(() => {
    const firstActiveUnlocked = CONTRACT_SEALS.find((seal) => {
      const mercs = MERCENARIES.filter((m) => m.sealId === seal.id);
      const cleared = mercs.filter((m) => (state.defeatedMercenaries ?? []).includes(m.id)).length;
      return isSealUnlocked(seal.id, state) && cleared < mercs.length;
    });
    return firstActiveUnlocked?.id ?? CONTRACT_SEALS[0].id;
  });
  const [selectedTier, setSelectedTier] = useState<SealTierFilter>(() => {
    const firstActiveUnlocked = CONTRACT_SEALS.find((seal) => {
      const mercs = MERCENARIES.filter((m) => m.sealId === seal.id);
      const cleared = mercs.filter((m) => (state.defeatedMercenaries ?? []).includes(m.id)).length;
      return isSealUnlocked(seal.id, state) && cleared < mercs.length;
    });
    return getSealTier(firstActiveUnlocked?.id ?? CONTRACT_SEALS[0].id);
  });
  const [selectedMercId, setSelectedMercId] = useState<string>(() => {
    const initialSeal =
      CONTRACT_SEALS.find((seal) => {
        const mercs = MERCENARIES.filter((m) => m.sealId === seal.id);
        const cleared = mercs.filter((m) => (state.defeatedMercenaries ?? []).includes(m.id)).length;
        return isSealUnlocked(seal.id, state) && cleared < mercs.length;
      })?.id ?? CONTRACT_SEALS[0].id;
    const firstUndefeated = MERCENARIES.find(
      (m) => m.sealId === initialSeal && !(state.defeatedMercenaries ?? []).includes(m.id)
    );
    return firstUndefeated?.id ?? MERCENARIES.find((m) => m.sealId === initialSeal)?.id ?? MERCENARIES[0].id;
  });

  const now = Date.now();
  const heat = Math.max(0, Math.min(5, Math.round(state.bountyHeat ?? 1)));
  const activeList = useMemo(() => syncActiveMercenaries(state, now), [state, now]);
  const huntingCount = activeList.filter((t) => t.mode === 'hunting').length;

  const tierSealStats = useMemo(
    () => sealCompletionStats.filter((s) => getSealTier(s.seal.id) === selectedTier),
    [sealCompletionStats, selectedTier]
  );
  const tierCompletedCount = tierSealStats.filter((s) => s.completed).length;
  const visibleSealStats = useMemo(
    () => (showCompletedSeals ? tierSealStats : tierSealStats.filter((s) => !s.completed)),
    [showCompletedSeals, tierSealStats]
  );
  const effectiveSelectedSeal = visibleSealStats.some((s) => s.seal.id === selectedSeal)
    ? selectedSeal
    : tierSealStats.some((s) => s.seal.id === selectedSeal)
    ? selectedSeal
    : visibleSealStats[0]?.seal.id ?? tierSealStats[0]?.seal.id ?? CONTRACT_SEALS[0].id;

  const sealMeta = CONTRACT_SEALS.find((s) => s.id === effectiveSelectedSeal) ?? CONTRACT_SEALS[0];
  const sealMercs = useMemo(
    () => MERCENARIES.filter((m) => m.sealId === effectiveSelectedSeal),
    [effectiveSelectedSeal]
  );

  const selectTierAndBestSeal = (tier: SealTierFilter) => {
    setSelectedTier(tier);
    const inTier = sealCompletionStats.filter((s) => getSealTier(s.seal.id) === tier);
    const candidate =
      inTier.find((s) => !s.completed && s.unlocked) ??
      inTier.find((s) => !s.completed) ??
      inTier.find((s) => s.unlocked) ??
      inTier[0];
    if (!candidate) return;
    setSelectedSeal(candidate.seal.id);
    const firstMerc =
      MERCENARIES.find(
        (m) => m.sealId === candidate.seal.id && !defeatedIds.includes(m.id)
      ) ?? MERCENARIES.find((m) => m.sealId === candidate.seal.id);
    if (firstMerc) setSelectedMercId(firstMerc.id);
  };

  const selectedMerc =
    sealMercs.find((m) => m.id === selectedMercId) ?? sealMercs[0];
  const isSelDiscovered = isMercenaryRevealed(selectedMerc, state);
  const isSelDefeated = defeatedIds.includes(selectedMerc.id);
  const selTracker = activeList.find((a) => a.id === selectedMerc.id);
  const isSelActive = Boolean(selTracker);
  const isSelBribed = isMercenaryBribed(selectedMerc.id, state, now);
  const selBribeRemainingMin = isSelBribed
    ? Math.max(1, Math.ceil(((state.bribedMercenaries?.[selectedMerc.id] ?? now) - now) / 60000))
    : 0;
  const selBribeCost = getMercenaryBribeCost(selectedMerc, heat, state.level);
  const selTroopType = MERCENARY_TROOP_TYPES.find(
    (t) => t.id === selectedMerc.troopTypeId
  );
  const selTroopClassLabel = selectedMerc.troopClass
    ? selectedMerc.troopClass.charAt(0).toUpperCase() + selectedMerc.troopClass.slice(1)
    : selTroopType?.troopTierLabel ?? 'Tier 1';
  const scaledRewards = getMercenaryScaledRewards(selectedMerc, heat, huntingCount);

  const payoffCost = getBountyPayoffCost(heat, state.level);

  const isIronSealSelected = effectiveSelectedSeal.startsWith('iron_');
  const isBronzeSealSelected = effectiveSelectedSeal.startsWith('bronze_');

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2">
      {/* Compact Header & Bounty Heat */}
      <div className="shrink-0 rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel px-3.5 py-2 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2">
            <FactionLogo factionId="mercenaries" size={22} />
            <h2 className="text-sm sm:text-base font-extrabold font-pixel text-amber-300">
              Mercenaries
            </h2>
            <PixelGuideButton guideId="mercenaries" size="xs" />
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                isBronzeSealSelected
                  ? 'bg-orange-950/80 border-amber-500/60 text-amber-200'
                  : isIronSealSelected
                  ? 'bg-slate-800/80 border-slate-500/50 text-slate-200'
                  : 'bg-amber-950/80 border-amber-500/40 text-amber-200'
              }`}
            >
              {isBronzeSealSelected
                ? 'Bronze Seals · Act III (T3)'
                : isIronSealSelected
                ? 'Iron Seals · T1/T2 Classes'
                : 'Copper Seals · T1 Classes'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {HELMET_NUMS.map((lv) => (
              <ShieldAlert
                key={lv}
                className={`w-4 h-4 ${lv <= heat ? 'text-rose-400' : 'text-slate-700'}`}
              />
            ))}
            <span className="ml-1 text-[11px] font-mono-num font-extrabold text-rose-300">
              {activeList.length}/5
            </span>
          </div>
          {scaledRewards.multiplier > 1 && (
            <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10px] font-mono-num font-extrabold">
              ×{scaledRewards.multiplier.toFixed(2)} Bounty
            </span>
          )}
          {heat < 5 && (
            <button
              type="button"
              onClick={onProvokeBounty}
              className="pixel-btn px-2 py-1 rounded-lg bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
            >
              <Flame className="w-3 h-3" />
              <span>+1 Heat</span>
            </button>
          )}
          {heat > 0 && (
            <button
              type="button"
              disabled={state.gold < payoffCost}
              onClick={onPayOffBounty}
              className="pixel-btn px-2 py-1 rounded-lg bg-[#182032] hover:bg-[#24304B] border border-amber-500/50 text-amber-200 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap disabled:opacity-40"
            >
              <ResourceSprite kind="gold" size={12} />
              <span>Clear All ({payoffCost})</span>
            </button>
          )}
        </div>

        {/* Active Map Logos */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {activeList.length === 0 ? (
            <span className="text-[10px] text-emerald-300 font-bold">
              No active hunters targeting you
            </span>
          ) : (
            activeList.map((tracker) => {
              const m = MERCENARIES.find((item) => item.id === tracker.id);
              if (!m) return null;
              const isDisc = isMercenaryRevealed(m, state);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const isDoneSeal =
                      sealCompletionStats.find((s) => s.seal.id === m.sealId)?.completed ?? false;
                    setSelectedTier(getSealTier(m.sealId));
                    if (isDoneSeal) setShowCompletedSeals(true);
                    setSelectedSeal(m.sealId);
                    setSelectedMercId(m.id);
                  }}
                  title={isDisc ? m.name : '? Hunter'}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-colors ${
                    selectedMerc.id === m.id
                      ? 'bg-[#1D2538] border-rose-400 text-white'
                      : tracker.mode === 'truce'
                      ? 'bg-[#12221D] border-emerald-600/60 text-emerald-200'
                      : 'bg-[#141A26] border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <MercenaryLogo
                    sealId={m.sealId}
                    weaponStyle={m.weaponStyle}
                    crestPrimary={m.crestPrimary}
                    crestAccent={m.crestAccent}
                    discovered={isDisc}
                    isHunting={tracker.mode === 'hunting'}
                    size={16}
                  />
                  <span>{isDisc ? m.name.split(' ')[0] : '?'}</span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Compact Seal Tier Filter (Copper / Iron / Bronze) + Hide/Show Completed Toggle */}
      <div className="shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {visibleSealTiers.map((tier) => {
              const tierList = sealCompletionStats.filter((s) => getSealTier(s.seal.id) === tier.id);
              const doneInTier = tierList.filter((s) => s.completed).length;
              const totalInTier = tierList.length;
              const allDoneInTier = totalInTier > 0 && doneInTier >= totalInTier;
              const isTierActive = selectedTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => selectTierAndBestSeal(tier.id)}
                  className={`px-2.5 py-1 rounded-xl border-2 text-[11px] font-extrabold font-pixel flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    isTierActive ? tier.activeClass : tier.idleClass
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-sm shrink-0"
                    style={{ backgroundColor: tier.accentHex }}
                  />
                  <span>{tier.label}</span>
                  <span
                    className={`text-[10px] font-mono-num ${
                      allDoneInTier ? 'text-emerald-300' : 'text-slate-400'
                    }`}
                  >
                    {doneInTier}/{totalInTier}
                  </span>
                </button>
              );
            })}
          </div>

          {completedSealCount > 0 && (
            <button
              type="button"
              onClick={() => setShowCompletedSeals((prev) => !prev)}
              className={`px-2.5 py-1 rounded-xl border text-[10px] font-extrabold whitespace-nowrap transition shrink-0 flex items-center gap-1.5 ${
                showCompletedSeals
                  ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-200 hover:bg-emerald-900/70'
                  : 'bg-[#151A25] border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {showCompletedSeals ? (
                <>
                  <EyeOff className="w-3 h-3" />
                  <span>Hide Done ({completedSealCount})</span>
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3" />
                  <span>Show Done ({completedSealCount})</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Up to 3 Seals for Selected Tier */}
        {visibleSealStats.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {visibleSealStats.map(
              ({ seal, count: sealCount, cleared: sealCleared, completed, unlocked }) => {
                const isSelected = effectiveSelectedSeal === seal.id;
                return (
                  <button
                    key={seal.id}
                    type="button"
                    onClick={() => {
                      setSelectedSeal(seal.id);
                      const firstInSeal =
                        MERCENARIES.find(
                          (m) => m.sealId === seal.id && !defeatedIds.includes(m.id)
                        ) ?? MERCENARIES.find((m) => m.sealId === seal.id);
                      if (firstInSeal) setSelectedMercId(firstInSeal.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl border-2 text-left transition-colors flex items-center justify-between gap-2 min-w-0 ${
                      isSelected
                        ? 'bg-[#211A14] border-amber-400 text-white'
                        : completed
                        ? 'bg-[#101815] border-emerald-700/60 text-emerald-200 hover:border-emerald-500/80'
                        : 'bg-[#151A25] border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <FactionLogo factionId="mercenaries" sealId={seal.id} size={18} />
                      <div className="min-w-0 flex items-center gap-2">
                        <span
                          className="text-[11px] font-extrabold font-pixel truncate"
                          style={{ color: seal.accentHex }}
                        >
                          {seal.label}
                        </span>
                        <span
                          className={`text-[10px] font-mono-num shrink-0 ${
                            completed ? 'text-emerald-300 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {completed ? 'DONE' : `${sealCleared}/${sealCount}`}
                        </span>
                      </div>
                    </div>
                    {!unlocked && <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
                  </button>
                );
              }
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-[#0F1715] border border-emerald-800/60 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] flex-wrap">
            <div className="flex items-center gap-2 text-emerald-300 font-bold min-w-0">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                All {SEAL_TIER_META.find((t) => t.id === selectedTier)?.label} Seals completed (
                {tierCompletedCount}/{tierSealStats.length})
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {tierSealStats.map(({ seal }, idx) => {
                const isSelected = effectiveSelectedSeal === seal.id;
                const roman = idx === 0 ? 'I' : idx === 1 ? 'II' : 'III';
                return (
                  <button
                    key={seal.id}
                    type="button"
                    onClick={() => {
                      setSelectedSeal(seal.id);
                      const firstInSeal = MERCENARIES.find((m) => m.sealId === seal.id);
                      if (firstInSeal) setSelectedMercId(firstInSeal.id);
                    }}
                    className={`px-2 py-0.5 rounded-lg border text-[10px] font-extrabold font-pixel transition-colors ${
                      isSelected
                        ? 'bg-[#211A14] border-amber-400 text-amber-200'
                        : 'bg-[#12201C] border-emerald-700/60 text-emerald-200 hover:border-emerald-400'
                    }`}
                  >
                    {roman}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowCompletedSeals(true)}
                className="px-2 py-0.5 rounded-lg bg-emerald-900/70 hover:bg-emerald-800/80 border border-emerald-500/50 text-emerald-100 text-[10px] font-extrabold whitespace-nowrap"
              >
                Show Seals
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5 Human Mercenary Sprites */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 grid grid-cols-2 sm:grid-cols-5 gap-2">
        {sealMercs.map((merc) => {
          const isDisc = isMercenaryRevealed(merc, state);
          const isDefeated = defeatedIds.includes(merc.id);
          const isBribed = isMercenaryBribed(merc.id, state, now);
          const tracker = activeList.find((a) => a.id === merc.id);
          const isSelected = selectedMerc.id === merc.id;

          return (
            <button
              key={merc.id}
              type="button"
              onClick={() => setSelectedMercId(merc.id)}
              className={`relative overflow-hidden rounded-2xl border-2 p-1.5 flex flex-col items-center justify-between gap-1 transition-all pixel-panel ${
                isSelected
                  ? 'bg-[#1E2638] border-amber-400 scale-[1.02]'
                  : isDefeated
                  ? 'bg-[#171217] border-rose-800/70 opacity-85'
                  : isBribed
                  ? 'bg-[#101E1A] border-emerald-500/60'
                  : tracker
                  ? 'bg-[#20141C] border-rose-500/70 hover:border-rose-400'
                  : 'bg-[#141923] border-[#0B0E14] hover:border-slate-600'
              }`}
            >
              {/* Top Corner Status Dot */}
              <div className="w-full flex items-center justify-between text-[10px] font-mono-num">
                <span className="text-slate-500 font-bold">#{merc.rankOrder}</span>
                {isDefeated ? (
                  <Ban className="w-3.5 h-3.5 text-rose-400" strokeWidth={2.8} />
                ) : isBribed ? (
                  <Handshake className="w-3.5 h-3.5 text-emerald-400" />
                ) : tracker ? (
                  <Crosshair className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <span className="w-2 h-2" />
                )}
              </div>

              {/* Human Sprite (? silhouette until revealed, then actual human sprite + X if defeated) */}
              <div className="relative py-0.5 flex items-center justify-center">
                <MercenarySprite
                  merc={merc}
                  discovered={isDisc}
                  isHunting={tracker?.mode === 'hunting'}
                  defeated={isDefeated}
                  size={64}
                />
                {isDefeated && (
                  <span className="absolute -bottom-0.5 px-2 py-0.5 rounded bg-rose-950/95 border border-rose-500 text-rose-200 text-[9px] font-extrabold font-pixel tracking-wider -rotate-3 shadow">
                    ELIMINATED
                  </span>
                )}
              </div>

              {/* Minimal Label */}
              <div className="w-full text-center">
                <div className="text-xs font-extrabold font-pixel text-white truncate">
                  {isDisc ? merc.name.split(' ')[0] : '?'}
                </div>
                <div className="text-[9px] font-bold text-indigo-300/90 truncate">
                  T{merc.troopTier ?? 1} · {merc.troopClass ? merc.troopClass.charAt(0).toUpperCase() + merc.troopClass.slice(1) : 'Troop'}
                </div>
                <div className="mt-0.5 flex items-center justify-center gap-1 text-[10px] font-mono-num">
                  <span
                    className={`px-1 py-0.2 rounded border text-[9px] font-extrabold leading-tight ${getLevelReadinessClass(
                      state.level,
                      merc.enemyLevel
                    )}`}
                  >
                    Lv.{merc.enemyLevel}
                  </span>
                  <PowerBadge
                    power={merc.recommendedCp}
                    heroPower={stats.combatPower}
                    iconSize={11}
                    label="Recommended Power"
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Mercenary Bar */}
      <div className="shrink-0 rounded-2xl bg-[#161C28] border-2 border-[#0B0E14] pixel-panel px-4 py-2.5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="relative w-16 h-16 rounded-xl bg-[#0B0E14] border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
            <MercenarySprite
              merc={selectedMerc}
              discovered={isSelDiscovered}
              isHunting={selTracker?.mode === 'hunting'}
              defeated={isSelDefeated}
              size={58}
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-extrabold font-pixel text-white">
                {isSelDiscovered ? selectedMerc.name : '???'}
              </span>
              <span className="text-[11px] font-bold" style={{ color: sealMeta.accentHex }}>
                {isSelDiscovered ? selectedMerc.title : sealMeta.label}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold font-mono-num ${getLevelReadinessClass(
                  state.level,
                  selectedMerc.enemyLevel
                )}`}
              >
                Lv.{selectedMerc.enemyLevel}
              </span>
              <PowerBadge
                power={selectedMerc.recommendedCp}
                heroPower={stats.combatPower}
                iconSize={12}
                className="text-[11px]"
                label="Recommended Power"
              />
              {isSelDefeated && (
                <span className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/80 text-rose-200 text-[9px] font-extrabold font-pixel">
                  ELIMINATED
                </span>
              )}
              {isSelBribed && (
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/70 text-emerald-200 text-[9px] font-extrabold">
                  Truce ({selBribeRemainingMin}m)
                </span>
              )}
            </div>

            <div className="text-[11px] text-slate-300 truncate mt-0.5">
              <span className="inline-block mr-1.5 px-1.5 py-0.2 rounded bg-indigo-950/90 border border-indigo-400/50 text-indigo-200 text-[10px] font-extrabold">
                T{selectedMerc.troopTier ?? 1} {selTroopClassLabel}
              </span>
              {selTroopType ? (
                <span className="text-indigo-300 font-bold">{selTroopType.name} · </span>
              ) : null}
              {isSelDiscovered
                ? `${selectedMerc.element} · ${selectedMerc.weakness}`
                : selectedMerc.clueHint}
            </div>

            <div className="flex items-center gap-3 mt-1 text-[11px] font-mono-num flex-wrap">
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <ResourceSprite kind="gold" size={13} />
                {scaledRewards.gold}
              </span>
              <span className="inline-flex items-center gap-1 text-orange-300 font-bold">
                <ResourceSprite kind="starShards" size={13} />
                {scaledRewards.shards}
              </span>
              <span className="inline-flex items-center gap-1 text-yellow-300 font-bold">
                <ResourceSprite kind="prayerSeals" size={13} />
                {scaledRewards.seals}
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
                <ResourceSprite kind="skillEssence" size={13} />
                {scaledRewards.essence}
              </span>
              <span className="inline-flex items-center gap-1 text-sky-300 font-bold">
                <ResourceSprite kind="ore" size={13} />
                {scaledRewards.ore}
              </span>
              {scaledRewards.refinedOre > 0 && (
                <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                  <ResourceSprite kind="refinedOre" size={13} />
                  {scaledRewards.refinedOre}
                </span>
              )}
              {scaledRewards.astralOre > 0 && (
                <span className="inline-flex items-center gap-1 text-indigo-300 font-bold">
                  <ResourceSprite kind="astralOre" size={13} />
                  {scaledRewards.astralOre}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {!isSelDefeated && (isSelDiscovered || isSelActive) && !isSelBribed && (
            <button
              type="button"
              disabled={state.gold < selBribeCost}
              onClick={() => onBribeMercenary(selectedMerc)}
              className="pixel-btn px-3 py-1.5 rounded-xl bg-[#192334] hover:bg-[#23324B] border border-emerald-500/60 text-emerald-200 text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-35 whitespace-nowrap"
            >
              <Handshake className="w-3.5 h-3.5" />
              <span>Pay Off</span>
              <ResourceSprite kind="gold" size={12} />
              <span>{selBribeCost}</span>
            </button>
          )}

          {isSelDiscovered && !isSelDefeated && (
            <button
              type="button"
              onClick={() => onTrackOnMap(selectedMerc.id)}
              className="pixel-btn px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Show on Map</span>
            </button>
          )}

          <button
            type="button"
            disabled={!isSealUnlocked(selectedMerc.sealId, state) || (!isSelDiscovered && !isSelActive)}
            onClick={() => onHuntMercenary(selectedMerc)}
            className="pixel-btn px-4 py-1.5 rounded-xl bg-[#B9D86A] hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5 disabled:opacity-35 whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>{isSelDefeated ? 'Rematch' : 'Hunt'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
