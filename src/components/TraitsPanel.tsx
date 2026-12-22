import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GameState } from '../types/game';
import { PixelGuideButton } from './PixelGuideButton';
import {
  FAMILIARS,
  HERO_CLASSES,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  isPrologueCleared,
} from '../data/gameData';
import {
  FAMILIAR_TRAITS,
  FAMILIAR_TRAIT_MAP,
  FAMILIAR_TRAIT_PITY_LEGENDARY,
  FAMILIAR_TRAIT_PITY_MYTHIC,
  GachaTraitTier,
  HERO_TRAITS,
  HERO_TRAIT_MAP,
  HERO_TRAIT_PITY_LEGENDARY,
  HERO_TRAIT_PITY_MYTHIC,
  RollableTraitDef,
  TRAIT_TIER_RANK,
  TRAIT_TIER_STYLES,
  formatOneInOdds,
  formatTraitBonusChips,
  getFamiliarTraitRollCost,
  getHeroTraitRollCost,
  getTraitTierWeights,
  getVisibleTraitTiers,
  sumTraitIndexBonus,
} from '../data/gachaOverhaulData';
import { formatCompact } from '../utils/format';
import { FamiliarSprite } from './GameArt';
import { ResourceSprite } from './ResourceArt';
import {
  PixelAutoRepeat,
  PixelFamiliarTraitStar,
  PixelHeroTraitCrest,
  PixelIndexTome,
  PixelOddsScroll,
  PixelSecretStar,
  PixelSparkleBadge,
  PixelTraitDice,
} from './PixelGachaLogos';

interface TraitsPanelProps {
  state: GameState;
  onRollHeroTrait?: () => RollableTraitDef | null;
  onRollFamiliarTrait?: (familiarId: string) => RollableTraitDef | null;
  onSelectFamiliar?: (id: string) => void;
}

export const TraitsPanel: React.FC<TraitsPanelProps> = ({
  state,
  onRollHeroTrait,
  onRollFamiliarTrait,
  onSelectFamiliar,
}) => {
  const prologueCleared = isPrologueCleared(state);
  const act2Unlocked = hasTerravoraUnlocked(state);
  const act3Unlocked = hasAetherisUnlocked(state);
  const actLevel: 1 | 2 | 3 = act3Unlocked ? 3 : act2Unlocked ? 2 : 1;

  const [mode, setMode] = useState<'hero' | 'familiar'>('hero');
  const [selectedFamId, setSelectedFamId] = useState<string>(
    state.activeFamiliarId ?? FAMILIARS[0].id
  );
  const [heroTraitStop, setHeroTraitStop] = useState<GachaTraitTier>('legendary');
  const [famTraitStop, setFamTraitStop] = useState<GachaTraitTier>('legendary');
  const [autoHeroTrait, setAutoHeroTrait] = useState(false);
  const [autoFamTrait, setAutoFamTrait] = useState(false);
  const [rollFlash, setRollFlash] = useState<{
    tier: GachaTraitTier;
    name: string;
    nonce: number;
  } | null>(null);
  const [indexOpen, setIndexOpen] = useState(true);

  const rollHeroRef = useRef(onRollHeroTrait);
  rollHeroRef.current = onRollHeroTrait;
  const rollFamRef = useRef(onRollFamiliarTrait);
  rollFamRef.current = onRollFamiliarTrait;

  useEffect(() => {
    if (!rollFlash) return;
    const ms = rollFlash.tier === 'mythic' ? 2800 : rollFlash.tier === 'legendary' ? 1800 : 700;
    const id = window.setTimeout(() => setRollFlash(null), ms);
    return () => window.clearTimeout(id);
  }, [rollFlash]);

  const ownedFamiliars = useMemo(
    () => FAMILIARS.filter((f) => (state.ownedFamiliars[f.id] ?? 0) > 0),
    [state.ownedFamiliars]
  );

  useEffect(() => {
    if (ownedFamiliars.length > 0 && !ownedFamiliars.some((f) => f.id === selectedFamId)) {
      setSelectedFamId(ownedFamiliars[0].id);
    }
  }, [ownedFamiliars, selectedFamId]);

  const activeFam =
    ownedFamiliars.find((f) => f.id === selectedFamId) ??
    ownedFamiliars[0] ??
    FAMILIARS[0];
  const activeFamOwned = (state.ownedFamiliars[activeFam.id] ?? 0) > 0;

  const traitTokens = state.traitTokens ?? 0;
  const spiritDew = state.materials.spiritDew ?? 0;
  const heroRollCost = getHeroTraitRollCost(actLevel);
  const famRollCost = getFamiliarTraitRollCost(actLevel);

  const visibleTiers = useMemo(() => getVisibleTraitTiers(actLevel), [actLevel]);
  const traitWeights = useMemo(() => getTraitTierWeights(actLevel), [actLevel]);
  const traitIdx = useMemo(
    () => sumTraitIndexBonus(state.discoveredHeroTraits, state.discoveredFamiliarTraits, actLevel),
    [state.discoveredHeroTraits, state.discoveredFamiliarTraits, actLevel]
  );

  const allowedHeroTraits = useMemo(
    () => HERO_TRAITS.filter((t) => t.minAct <= actLevel),
    [actLevel]
  );
  const allowedFamTraits = useMemo(
    () => FAMILIAR_TRAITS.filter((t) => t.minAct <= actLevel),
    [actLevel]
  );

  const discoveredHeroSet = useMemo(
    () => new Set(state.discoveredHeroTraits ?? []),
    [state.discoveredHeroTraits]
  );
  const discoveredFamSet = useMemo(
    () => new Set(state.discoveredFamiliarTraits ?? []),
    [state.discoveredFamiliarTraits]
  );

  const heroTrait = state.heroTraitId ? HERO_TRAIT_MAP[state.heroTraitId] : null;
  const famTraitId = state.familiarTraits?.[activeFam.id];
  const famTrait = famTraitId ? FAMILIAR_TRAIT_MAP[famTraitId] : null;

  const canRollHero =
    prologueCleared && (traitTokens >= heroRollCost.tokenCost || state.gold >= heroRollCost.gold);
  const canRollFam =
    prologueCleared &&
    activeFamOwned &&
    (traitTokens >= famRollCost.tokenCost || spiritDew >= famRollCost.dew);

  const triggerRollFlash = (trait: RollableTraitDef) => {
    setRollFlash({ tier: trait.tier, name: trait.name, nonce: Date.now() });
  };

  useEffect(() => {
    if (!autoHeroTrait || !prologueCleared) {
      if (autoHeroTrait) setAutoHeroTrait(false);
      return;
    }
    const timer = window.setInterval(() => {
      const fn = rollHeroRef.current;
      if (!fn) {
        setAutoHeroTrait(false);
        return;
      }
      const rolled = fn();
      if (!rolled) {
        setAutoHeroTrait(false);
        return;
      }
      if (rolled.tier === 'legendary' || rolled.tier === 'mythic') {
        triggerRollFlash(rolled);
      }
      if (TRAIT_TIER_RANK[rolled.tier] >= TRAIT_TIER_RANK[heroTraitStop]) {
        setAutoHeroTrait(false);
      }
    }, 240);
    return () => window.clearInterval(timer);
  }, [autoHeroTrait, prologueCleared, heroTraitStop]);

  useEffect(() => {
    if (!autoFamTrait || !prologueCleared || !activeFamOwned) {
      if (autoFamTrait) setAutoFamTrait(false);
      return;
    }
    const famId = activeFam.id;
    const timer = window.setInterval(() => {
      const fn = rollFamRef.current;
      if (!fn) {
        setAutoFamTrait(false);
        return;
      }
      const rolled = fn(famId);
      if (!rolled) {
        setAutoFamTrait(false);
        return;
      }
      if (rolled.tier === 'legendary' || rolled.tier === 'mythic') {
        triggerRollFlash(rolled);
      }
      if (TRAIT_TIER_RANK[rolled.tier] >= TRAIT_TIER_RANK[famTraitStop]) {
        setAutoFamTrait(false);
      }
    }, 240);
    return () => window.clearInterval(timer);
  }, [autoFamTrait, prologueCleared, activeFamOwned, activeFam.id, famTraitStop]);

  const stopOptions: GachaTraitTier[] = act2Unlocked
    ? ['rare', 'epic', 'legendary', 'mythic']
    : ['rare', 'epic', 'legendary'];

  const activeTrait = mode === 'hero' ? heroTrait : famTrait;
  const activeTraitStyle = activeTrait ? TRAIT_TIER_STYLES[activeTrait.tier] : null;
  const activeChips = activeTrait ? formatTraitBonusChips(activeTrait.bonuses) : [];
  const activePityLeg =
    mode === 'hero' ? (state.heroTraitPityLeg ?? 0) : (state.familiarTraitPityLeg ?? 0);
  const activePityLegCap =
    mode === 'hero' ? HERO_TRAIT_PITY_LEGENDARY : FAMILIAR_TRAIT_PITY_LEGENDARY;
  const activePityMythic =
    mode === 'hero' ? (state.heroTraitPityMythic ?? 0) : (state.familiarTraitPityMythic ?? 0);
  const activePityMythicCap =
    mode === 'hero' ? HERO_TRAIT_PITY_MYTHIC : FAMILIAR_TRAIT_PITY_MYTHIC;

  const activeIndexPool = mode === 'hero' ? allowedHeroTraits : allowedFamTraits;
  const activeDiscoveredSet = mode === 'hero' ? discoveredHeroSet : discoveredFamSet;
  const activeDiscoveredCount = activeIndexPool.filter((t) => activeDiscoveredSet.has(t.id)).length;

  const handleManualRoll = () => {
    if (mode === 'hero') {
      const rolled = onRollHeroTrait?.();
      if (rolled) triggerRollFlash(rolled);
    } else {
      const rolled = onRollFamiliarTrait?.(activeFam.id);
      if (rolled) triggerRollFlash(rolled);
    }
  };

  if (!prologueCleared) {
    return (
      <div className="rounded-2xl bg-[#161B29] border-2 border-[#0B0E14] pixel-panel p-8 text-center flex flex-col items-center gap-3">
        <PixelHeroTraitCrest size={40} />
        <h3 className="text-base font-extrabold font-pixel text-amber-200">
          Trait Altar Sealed
        </h3>
        <p className="text-xs text-slate-300 max-w-sm">
          Break the Siege of Valenport to awaken Hero Traits and Familiar Traits.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5 relative">
      {/* Dramatic Full-Screen Flash for Legendary / Mythic Trait Rolls */}
      {rollFlash && (rollFlash.tier === 'legendary' || rollFlash.tier === 'mythic') && (
        <button
          type="button"
          onClick={() => setRollFlash(null)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-4 cursor-pointer ${
            rollFlash.tier === 'mythic'
              ? 'bg-gradient-to-b from-rose-950/88 via-[#0B0E14]/90 to-fuchsia-950/88'
              : 'bg-amber-950/65'
          }`}
        >
          <div
            className={`rounded-2xl border-4 px-8 py-6 max-w-md w-full text-center pixel-panel flex flex-col items-center gap-3 ${
              rollFlash.tier === 'mythic'
                ? 'bg-[#1F0F24] border-rose-400 shadow-[0_0_48px_rgba(244,114,182,0.65)]'
                : 'bg-[#1F170A] border-amber-400 shadow-[0_0_36px_rgba(251,191,36,0.55)]'
            }`}
          >
            {rollFlash.tier === 'mythic' ? (
              <PixelSecretStar size={44} className="animate-bounce" />
            ) : (
              <PixelSparkleBadge size={38} />
            )}
            <span
              className={`px-3 py-0.5 rounded text-[11px] font-extrabold uppercase tracking-wider ${
                TRAIT_TIER_STYLES[rollFlash.tier].badgeClass
              }`}
            >
              {rollFlash.tier === 'mythic' ? 'MYTHIC TRAIT AWAKENED!' : 'LEGENDARY TRAIT!'}
            </span>
            <div className="text-xl font-extrabold font-pixel text-white">{rollFlash.name}</div>
            <div className="text-[11px] text-slate-300">Tap anywhere to continue</div>
          </div>
        </button>
      )}

      {/* Top Mode Switcher + Index Bonus Summary */}
      <div className="rounded-2xl bg-[#121723] border-2 border-[#0B0E14] pixel-panel p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="grid grid-cols-2 gap-2 flex-1 max-w-md">
          <button
            type="button"
            onClick={() => {
              setAutoFamTrait(false);
              setMode('hero');
            }}
            className={`pixel-btn py-2.5 px-3 rounded-xl border-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition ${
              mode === 'hero'
                ? 'bg-fuchsia-500 border-[#0B0E14] text-white'
                : 'bg-[#1B2232] border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <PixelHeroTraitCrest size={18} />
            <span>Hero Trait</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoHeroTrait(false);
              setMode('familiar');
            }}
            className={`pixel-btn py-2.5 px-3 rounded-xl border-2 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition ${
              mode === 'familiar'
                ? 'bg-emerald-400 border-[#0B0E14] text-[#0B0E14]'
                : 'bg-[#1B2232] border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <PixelFamiliarTraitStar size={18} />
            <span>Familiar Traits</span>
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 px-1 text-xs font-mono-num">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-fuchsia-300">
            <ResourceSprite kind="traitTokens" size={16} />
            <span>{traitTokens} Tokens</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-emerald-300">
            <PixelSparkleBadge size={14} />
            <span>
              Index {traitIdx.count}/{traitIdx.total} (+{traitIdx.atkPct}% ATK/HP)
            </span>
          </span>
          <PixelGuideButton guideId="traits" size="xs" />
        </div>
      </div>

      {/* Familiar Picker Strip (only in Familiar mode) */}
      {mode === 'familiar' && (
        <div className="rounded-2xl bg-[#121824] border-2 border-[#0B0E14] p-3">
          <div className="text-[11px] font-extrabold font-pixel text-emerald-300 mb-2">
            Choose Familiar to Roll
          </div>
          {ownedFamiliars.length === 0 ? (
            <div className="text-xs text-slate-300 py-2">
              Hatch a Spirit Egg in the Familiars tab first — every hatched companion automatically rolls a trait!
            </div>
          ) : (
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {ownedFamiliars.map((fam) => {
                const selected = fam.id === activeFam.id;
                const ftId = state.familiarTraits?.[fam.id];
                const ft = ftId ? FAMILIAR_TRAIT_MAP[ftId] : null;
                return (
                  <button
                    key={fam.id}
                    type="button"
                    onClick={() => {
                      setAutoFamTrait(false);
                      setSelectedFamId(fam.id);
                      onSelectFamiliar?.(fam.id);
                    }}
                    className={`shrink-0 px-3 py-2 rounded-xl border-2 flex items-center gap-2 transition ${
                      selected
                        ? 'bg-emerald-950/80 border-emerald-400 text-white'
                        : 'bg-[#1A2131] border-slate-700 text-slate-300 hover:border-emerald-400/50'
                    }`}
                  >
                    <FamiliarSprite familiarId={fam.id} size={28} />
                    <div className="text-left">
                      <div className="text-xs font-extrabold leading-tight">{fam.name}</div>
                      <div
                        className={`text-[10px] font-bold leading-tight ${
                          ft ? TRAIT_TIER_STYLES[ft.tier].textClass : 'text-slate-400'
                        }`}
                      >
                        {ft ? `${ft.name}` : 'No trait'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* BIG PRIMARY TRAIT SHOWCASE CARD */}
      <div
        className={`rounded-2xl border-2 pixel-panel p-4 sm:p-6 flex flex-col gap-4 transition-all ${
          activeTraitStyle
            ? `${activeTraitStyle.bgClass} ${activeTraitStyle.borderClass}`
            : 'bg-[#161B29] border-[#0B0E14]'
        }`}
      >
        {/* Showcase Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 flex items-center justify-center shrink-0 bg-[#0B0E14]/75 ${
                activeTraitStyle ? activeTraitStyle.borderClass : 'border-slate-700'
              }`}
            >
              {mode === 'hero' ? (
                <PixelHeroTraitCrest size={42} />
              ) : (
                <FamiliarSprite familiarId={activeFam.id} size={56} />
              )}
            </div>

            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                {mode === 'hero'
                  ? `${HERO_CLASSES[state.heroClass].name} · Current Hero Trait`
                  : `${activeFam.name} · Current Familiar Trait`}
              </div>
              {activeTrait && activeTraitStyle ? (
                <div className="flex items-center gap-2.5 flex-wrap mt-1">
                  <h3
                    className={`text-xl sm:text-3xl font-extrabold font-pixel tracking-tight ${activeTraitStyle.textClass}`}
                  >
                    {activeTrait.name}
                  </h3>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase ${activeTraitStyle.badgeClass}`}
                  >
                    {activeTraitStyle.label}
                  </span>
                </div>
              ) : (
                <h3 className="text-xl sm:text-2xl font-extrabold font-pixel text-slate-400 mt-1">
                  No Trait Rolled Yet
                </h3>
              )}
            </div>
          </div>

          {/* Roll Cost Badge */}
          <div className="shrink-0 px-3.5 py-2 rounded-xl bg-[#0B0E14]/80 border border-slate-700 flex items-center gap-2 self-start sm:self-center">
            <span className="text-[10px] font-bold uppercase text-slate-400">Cost</span>
            {mode === 'hero' ? (
              traitTokens >= heroRollCost.tokenCost ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold font-mono-num text-fuchsia-300">
                  <ResourceSprite kind="traitTokens" size={16} />
                  <span>1 Token</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold font-mono-num text-amber-300">
                  <ResourceSprite kind="gold" size={15} />
                  <span>{formatCompact(heroRollCost.gold)}</span>
                </span>
              )
            ) : traitTokens >= famRollCost.tokenCost ? (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold font-mono-num text-fuchsia-300">
                <ResourceSprite kind="traitTokens" size={16} />
                <span>1 Token</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold font-mono-num text-cyan-300">
                <ResourceSprite kind="spiritDew" size={15} />
                <span>{famRollCost.dew} Dew</span>
              </span>
            )}
          </div>
        </div>

        {/* Big Individual Stat Chips */}
        {activeChips.length > 0 ? (
          <div className="flex items-center gap-2 flex-wrap">
            {activeChips.map((chip) => (
              <span
                key={chip}
                className={`px-3 py-1.5 rounded-xl bg-[#0B0E14]/80 border text-xs sm:text-sm font-extrabold font-mono-num ${
                  activeTraitStyle ? `${activeTraitStyle.borderClass} text-white` : 'border-slate-700 text-white'
                }`}
              >
                {chip}
              </span>
            ))}
          </div>
        ) : (
          <div className="rounded-xl bg-[#0B0E14]/60 border border-slate-700/80 px-4 py-3 text-xs sm:text-sm text-slate-300">
            Roll below to awaken a permanent stat bonus for your{' '}
            {mode === 'hero' ? 'Hero' : activeFam.name}. Rolling a new trait replaces the current one!
          </div>
        )}

        {/* Clear Visual Pity Bars */}
        <div className={`grid grid-cols-1 ${act2Unlocked ? 'sm:grid-cols-2' : ''} gap-2.5`}>
          <div className="rounded-xl bg-[#0B0E14]/75 border border-amber-500/40 px-3 py-2">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
              <span className="text-amber-300">Legendary Guarantee</span>
              <span className="font-mono-num text-amber-200">
                {activePityLeg} / {activePityLegCap}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#191E2B] overflow-hidden border border-slate-700">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all"
                style={{ width: `${Math.min(100, (activePityLeg / activePityLegCap) * 100)}%` }}
              />
            </div>
          </div>

          {act2Unlocked && (
            <div className="rounded-xl bg-[#0B0E14]/75 border border-rose-500/45 px-3 py-2">
              <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                <span className="text-rose-300">Mythic Guarantee</span>
                <span className="font-mono-num text-rose-200">
                  {activePityMythic} / {activePityMythicCap}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#191E2B] overflow-hidden border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-300 transition-all"
                  style={{ width: `${Math.min(100, (activePityMythic / activePityMythicCap) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Big Action Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <button
            type="button"
            disabled={mode === 'hero' ? !canRollHero : !canRollFam}
            onClick={handleManualRoll}
            className={`sm:col-span-6 pixel-btn py-3.5 px-4 rounded-xl border-2 border-[#0B0E14] text-sm sm:text-base font-extrabold font-pixel flex items-center justify-center gap-2 disabled:opacity-40 ${
              mode === 'hero'
                ? 'bg-fuchsia-500 text-white'
                : 'bg-emerald-400 text-[#0B0E14]'
            }`}
          >
            <PixelTraitDice size={20} />
            <span>Roll {mode === 'hero' ? 'Hero' : 'Familiar'} Trait</span>
          </button>

          <select
            value={mode === 'hero' ? heroTraitStop : famTraitStop}
            onChange={(e) => {
              const next = e.target.value as GachaTraitTier;
              if (mode === 'hero') setHeroTraitStop(next);
              else setFamTraitStop(next);
            }}
            aria-label="Auto roll stop rarity"
            className="sm:col-span-3 px-3 py-3 rounded-xl bg-[#0D111A] border-2 border-slate-700 text-xs font-extrabold text-white"
          >
            {stopOptions.map((t) => (
              <option key={t} value={t}>
                Stop at {TRAIT_TIER_STYLES[t].label}+
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={
              mode === 'hero'
                ? !canRollHero && !autoHeroTrait
                : !canRollFam && !autoFamTrait
            }
            onClick={() => {
              if (mode === 'hero') setAutoHeroTrait((v) => !v);
              else setAutoFamTrait((v) => !v);
            }}
            className={`sm:col-span-3 pixel-btn py-3 px-3 rounded-xl border-2 border-[#0B0E14] text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 ${
              (mode === 'hero' ? autoHeroTrait : autoFamTrait)
                ? 'bg-rose-500 text-white'
                : 'bg-[#B9D86A] text-[#0B0E14] disabled:opacity-40'
            }`}
          >
            <PixelAutoRepeat
              size={15}
              spinning={mode === 'hero' ? autoHeroTrait : autoFamTrait}
            />
            <span>{(mode === 'hero' ? autoHeroTrait : autoFamTrait) ? 'Stop' : 'Auto-Roll'}</span>
          </button>
        </div>
      </div>

      {/* ALWAYS-VISIBLE LIVE DROP ODDS TABLE (Spoiler-free!) */}
      <div className="rounded-2xl bg-[#121723] border-2 border-[#0B0E14] pixel-panel p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <div className="flex items-center gap-2">
            <PixelOddsScroll size={16} />
            <h4 className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200">
              Live Trait Roll Odds
            </h4>
          </div>
          <span className="text-[11px] text-slate-400">
            Exact chance per roll · Equal split inside each tier
          </span>
        </div>

        <div
          className={`grid gap-2 ${
            visibleTiers.length === 6
              ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-6'
              : 'grid-cols-2 sm:grid-cols-5'
          }`}
        >
          {visibleTiers.map((tier) => {
            const st = TRAIT_TIER_STYLES[tier];
            const pct = traitWeights[tier];
            return (
              <div
                key={tier}
                className={`rounded-xl border-2 p-2.5 text-center ${st.bgClass} ${st.borderClass}`}
              >
                <div className={`text-[11px] font-extrabold uppercase ${st.textClass}`}>
                  {st.label}
                </div>
                <div className="text-base sm:text-lg font-extrabold font-mono-num text-white mt-0.5">
                  {pct.toFixed(pct < 1 ? 2 : pct % 1 === 0 ? 0 : 1)}%
                </div>
                <div className="text-[10px] font-mono-num text-slate-300">
                  {formatOneInOdds(pct)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SPOILER-FREE TRAIT INDEX */}
      <div className="rounded-2xl bg-[#121723] border-2 border-[#0B0E14] pixel-panel p-3.5 sm:p-4">
        <button
          type="button"
          onClick={() => setIndexOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left"
        >
          <div className="flex items-center gap-2">
            <PixelIndexTome size={18} />
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold font-pixel text-white">
                {mode === 'hero' ? 'Hero Trait Index' : 'Familiar Trait Index'} ({activeDiscoveredCount}/{activeIndexPool.length})
              </h4>
              <p className="text-[10px] text-slate-400">
                Permanent collection bonus: +{traitIdx.atkPct}% ATK/HP · +{traitIdx.goldPct}% Gold
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#1C2436] border border-slate-700 text-[11px] font-extrabold text-slate-200 shrink-0">
            {indexOpen ? 'Hide' : 'Show'}
          </span>
        </button>

        {indexOpen && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-3">
            {activeIndexPool.map((t) => {
              const found = activeDiscoveredSet.has(t.id);
              const style = TRAIT_TIER_STYLES[t.tier];
              const chips = formatTraitBonusChips(t.bonuses);
              const sameTierCount = activeIndexPool.filter((x) => x.tier === t.tier).length;
              const perTraitPct = sameTierCount > 0 ? traitWeights[t.tier] / sameTierCount : 0;
              return (
                <div
                  key={t.id}
                  className={`rounded-xl border-2 p-3 flex flex-col gap-1.5 ${style.bgClass} ${style.borderClass} ${
                    found ? 'opacity-100' : 'opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-extrabold font-pixel ${style.textClass}`}>
                      {t.name}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${style.badgeClass}`}>
                      {style.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap">
                    {chips.map((c) => (
                      <span
                        key={c}
                        className="px-1.5 py-0.5 rounded bg-[#0B0E14]/75 text-[10px] font-mono-num font-bold text-slate-100"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono-num text-slate-300 pt-0.5">
                    <span>{found ? 'Discovered' : 'Undiscovered'}</span>
                    <span>
                      {perTraitPct < 0.1 ? perTraitPct.toFixed(3) : perTraitPct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
