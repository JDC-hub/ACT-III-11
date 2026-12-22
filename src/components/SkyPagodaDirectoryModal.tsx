import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import {
  Check,
  ChevronLeft,
  FastForward,
  Infinity as InfinityIcon,
  Lock,
  Trophy,
  X,
} from 'lucide-react';
import { GameState, Rarity } from '../types/game';
import {
  SKY_PAGODA_GOALS,
  SKY_PAGODA_TOTAL_TIERS,
  SkyPagodaOrbKind,
  SkyPagodaTierDef,
  getSkyPagodaTierDef,
} from '../data/skyPagodaData';
import { RARITY_CONFIG } from '../data/gameData';
import { HeroSprite, MonsterSprite } from './GameArt';
import { PowerBadge } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';

interface SkyPagodaDirectoryModalProps {
  state: GameState;
  heroCp: number;
  onClose: () => void;
  onChallengeTier: (tier: number) => void;
  onClaimGoal: (tier: number) => void;
  onToggleAutoClimb: () => void;
}

type DirectoryTab = 'ascent' | 'goals';

function orbRingColor(rarity: Rarity): string {
  return RARITY_CONFIG[rarity]?.hex ?? '#94A3B8';
}

function renderOrbIcon(kind: SkyPagodaOrbKind) {
  switch (kind) {
    case 'gold':
      return <ResourceSprite kind="gold" size={26} />;
    case 'shards':
      return <ResourceSprite kind="starShards" size={26} />;
    case 'dust':
      return <ResourceSprite kind="relicDust" size={26} />;
    case 'dew':
      return <ResourceSprite kind="spiritDew" size={26} />;
    case 'seals':
      return <ResourceSprite kind="specialPrayerSeals" size={26} />;
    case 'rerollCrystal':
      return <ResourceSprite kind="rerollCrystal" size={26} />;
    case 'lockstone':
      return <ResourceSprite kind="lockstone" size={26} />;
    case 'abyssalPrism':
      return <ResourceSprite kind="abyssalPrism" size={26} />;
  }
}

export const SkyPagodaDirectoryModal: React.FC<SkyPagodaDirectoryModalProps> = ({
  state,
  heroCp,
  onClose,
  onChallengeTier,
  onClaimGoal,
  onToggleAutoClimb,
}) => {
  const [tab, setTab] = useState<DirectoryTab>('ascent');
  const highestCleared = Math.max(
    0,
    Math.min(SKY_PAGODA_TOTAL_TIERS, state.skyPagodaHighestTier ?? 0)
  );
  const activeTier = Math.min(SKY_PAGODA_TOTAL_TIERS, highestCleared + 1);
  const autoClimb = Boolean(state.skyPagodaAutoClimb);
  const claimedGoals = state.skyPagodaClaimedGoals ?? [];

  const tiersDesc: SkyPagodaTierDef[] = useMemo(() => {
    return Array.from({ length: SKY_PAGODA_TOTAL_TIERS }, (_, idx) =>
      getSkyPagodaTierDef(SKY_PAGODA_TOTAL_TIERS - idx)
    );
  }, []);

  const readyGoalCount = useMemo(
    () =>
      SKY_PAGODA_GOALS.filter(
        (g) => highestCleared >= g.tier && !claimedGoals.includes(g.tier)
      ).length,
    [highestCleared, claimedGoals]
  );
  const hasUnclaimedGoal = readyGoalCount > 0;

  const activeRowRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (tab !== 'ascent') return;
    const t = setTimeout(() => {
      activeRowRef.current?.scrollIntoView({ behavior: 'auto', block: 'center' });
    }, 40);
    return () => clearTimeout(t);
  }, [tab, activeTier]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4">
      <div className="relative w-full max-w-[480px] h-[92vh] max-h-[820px] flex flex-col rounded-xl bg-[#0B0F17] border-2 border-[#0B0E14] pixel-panel overflow-hidden text-slate-100">
        {/* Top Directory Header — matches Cathedral & Mines */}
        <div className="px-4 pt-3.5 pb-2.5 bg-[#0E131D] border-b-2 border-[#0B0E14] shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base sm:text-lg font-extrabold font-pixel tracking-tight text-white border-b-2 border-sky-300/80 inline-block pb-0.5">
                  Sky Pagoda
                </h2>
                <PixelGuideButton guideId="towers" size="xs" />
              </div>
              <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-300">
                <span className="font-mono-num text-sky-300 font-bold">
                  Cleared: {highestCleared}/{SKY_PAGODA_TOTAL_TIERS}T
                </span>
                <span className="text-slate-500">·</span>
                <span className="font-mono-num text-emerald-300 flex items-center gap-1 font-bold">
                  <InfinityIcon className="w-3.5 h-3.5 text-emerald-300" />
                  Unlimited Tries
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={onToggleAutoClimb}
                title="Automatically ascend to the next Sky Pagoda tier after each win"
                className={`pixel-btn px-2.5 py-1 rounded-lg text-[10px] font-extrabold font-pixel border-2 transition flex items-center gap-1 ${
                  autoClimb
                    ? 'bg-[#D8F274] text-[#141A0C] border-[#0B0E14]'
                    : 'bg-slate-800/90 text-slate-300 border-[#0B0E14] hover:border-sky-400/50'
                }`}
              >
                <FastForward className="w-3 h-3" />
                {autoClimb ? 'AUTO ON' : 'AUTO OFF'}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-300 border-2 border-[#0B0E14]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        {tab === 'ascent' && (
          <div className="flex-1 overflow-y-auto px-2 py-2 space-y-2 bg-[#080B12]">
            {tiersDesc.map((f) => {
              const isCleared = f.tier <= highestCleared;
              const isCurrent =
                f.tier === activeTier && highestCleared < SKY_PAGODA_TOTAL_TIERS;
              const isLocked = f.tier > activeTier;
              const isMilestone =
                f.tier === 30 || f.tier === 50 || f.tier === 70 || f.tier === 100;
              const milestoneTitle =
                f.tier === 100
                  ? 'T100 APEX'
                  : f.tier === 70
                  ? 'SUNWIND 70T'
                  : f.tier === 50
                  ? 'BELFRY 50T'
                  : 'TERRACE 30T';
              const pal = f.wing.palette;

              return (
                <div
                  key={f.tier}
                  ref={isCurrent ? activeRowRef : undefined}
                  className={`relative h-[126px] rounded-lg overflow-hidden transition-all ${
                    isCurrent
                      ? 'border-2 border-[#C8EB6B] shadow-[0_0_20px_rgba(200,235,107,0.28)]'
                      : isMilestone
                      ? 'border-2 border-amber-400/80 shadow-[0_0_14px_rgba(251,191,36,0.2)]'
                      : 'border-2 border-[#0B0E14]'
                  }`}
                  style={{
                    backgroundColor: pal.skyMid,
                    backgroundImage: `linear-gradient(180deg, ${pal.skyTop} 0%, ${pal.skyMid} 58%, ${pal.archDark} 100%)`,
                  }}
                >
                  {/* Pixelated Floating Sky-Pagoda Architectural Backdrop */}
                  <svg
                    viewBox="0 0 140 42"
                    preserveAspectRatio="none"
                    shapeRendering="crispEdges"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-90 pixelated"
                  >
                    {/* Distant cloud-sea banks */}
                    <rect x="0" y="30" width="140" height="12" fill={pal.cloudTint} opacity="0.12" />
                    <rect x="6" y="27" width="24" height="4" fill={pal.cloudTint} opacity="0.22" />
                    <rect x="108" y="26" width="28" height="4" fill={pal.cloudTint} opacity="0.2" />
                    <rect x="38" y="31" width="64" height="3" fill={pal.cloudTint} opacity="0.16" />
                    {/* Sky-terrace stone floor */}
                    <rect x="0" y="33" width="140" height="9" fill={pal.archDark} opacity="0.82" />
                    <rect x="0" y="33" width="140" height="1" fill={pal.cloudTint} opacity="0.35" />
                    {/* Stepped pagoda upper eave & spire silhouette */}
                    <rect x="69" y="1" width="2" height="5" fill={pal.lanternGlow} opacity="0.7" />
                    <rect x="54" y="6" width="32" height="3" fill={pal.eaveColor} opacity="0.55" />
                    <rect x="58" y="9" width="24" height="6" fill={pal.pillarColor} opacity="0.75" />
                    <rect x="46" y="15" width="48" height="3" fill={pal.eaveColor} opacity="0.52" />
                    <rect x="52" y="18" width="36" height="15" fill={pal.pillarColor} opacity="0.65" />
                    {/* Central sky-door glow */}
                    <rect x="64" y="19" width="12" height="14" fill={pal.lanternGlow} opacity="0.18" />
                    <rect x="67" y="21" width="6" height="10" fill={pal.lanternGlow} opacity="0.28" />
                    {/* Flanking timber columns & upturned eaves */}
                    <rect x="18" y="0" width="6" height="35" fill={pal.archDark} opacity="0.9" />
                    <rect x="14" y="10" width="14" height="2" fill={pal.eaveColor} opacity="0.65" />
                    <rect x="116" y="0" width="6" height="35" fill={pal.archDark} opacity="0.9" />
                    <rect x="112" y="10" width="14" height="2" fill={pal.eaveColor} opacity="0.65" />
                    {/* Hanging sky lanterns */}
                    <rect x="26" y="12" width="1" height="5" fill={pal.archDark} />
                    <rect x="25" y="17" width="3" height="4" fill={pal.lanternGlow} opacity="0.8" />
                    <rect x="113" y="12" width="1" height="5" fill={pal.archDark} />
                    <rect x="112" y="17" width="3" height="4" fill={pal.lanternGlow} opacity="0.8" />
                    <rect x="48" y="18" width="1" height="4" fill={pal.archDark} />
                    <rect x="47" y="22" width="3" height="3" fill={pal.lanternGlow} opacity="0.65" />
                    <rect x="91" y="18" width="1" height="4" fill={pal.archDark} />
                    <rect x="90" y="22" width="3" height="3" fill={pal.lanternGlow} opacity="0.65" />
                    {/* Floating wind motes */}
                    <rect x="35" y="8" width="2" height="1" fill={pal.cloudTint} opacity="0.6" />
                    <rect x="99" y="6" width="2" height="1" fill={pal.cloudTint} opacity="0.55" />
                    <rect x="104" y="21" width="3" height="1" fill={pal.cloudTint} opacity="0.45" />
                  </svg>

                  {isCleared && (
                    <div className="absolute inset-0 bg-slate-950/60 pointer-events-none" />
                  )}
                  {isLocked && (
                    <div className="absolute inset-0 bg-slate-950/40 pointer-events-none" />
                  )}

                  {/* Row Contents */}
                  <div className="relative z-10 h-full flex items-center justify-between px-3 py-2">
                    {/* Left Column: T# Badge + 3 Pixel-Framed Reward Orbs */}
                    <div className="h-full flex flex-col justify-between items-start">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 bg-[#E7EFE4] border border-[#0B0E14] text-slate-900 font-extrabold font-pixel text-[11px] font-mono-num">
                          T{f.tier}
                        </span>
                        {isMilestone && (
                          <span className="px-1.5 py-0.5 bg-amber-400 border border-[#0B0E14] text-[#0B0E14] text-[9px] font-extrabold font-pixel uppercase inline-flex items-center gap-1">
                            <Trophy className="w-2.5 h-2.5" />
                            {milestoneTitle}
                          </span>
                        )}
                        {f.isBoss && (
                          <span className="px-1.5 py-0.5 bg-rose-950/90 border border-rose-400/70 text-rose-200 text-[9px] font-extrabold font-pixel uppercase">
                            Boss
                          </span>
                        )}
                        {f.isElite && (
                          <span className="px-1.5 py-0.5 bg-amber-950/90 border border-amber-400/70 text-amber-200 text-[9px] font-extrabold font-pixel uppercase">
                            Elite
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {f.displayOrbs.map((orb, idx) => (
                          <div
                            key={idx}
                            title={`${orb.label} ×${orb.count}`}
                            className="relative w-11 h-11 rounded-md bg-[#090D15]/95 flex items-center justify-center"
                            style={{
                              border: `2px solid ${orbRingColor(orb.rarityHint)}`,
                              boxShadow: '2px 2px 0 #05070B',
                            }}
                          >
                            {renderOrbIcon(orb.kind)}
                            <span className="absolute -bottom-1 -right-1 px-1 bg-black/95 text-white text-[10px] font-extrabold font-mono-num leading-tight border border-slate-600">
                              {orb.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Center Status / Sprite */}
                    {isCurrent && (
                      <div className="flex flex-col items-center justify-center pointer-events-none -mx-2">
                        <div className="text-[10px] font-bold font-pixel text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] whitespace-nowrap mb-0.5">
                          Ahead of {f.aheadPercent}%
                        </div>
                        <div className="flex items-end gap-1">
                          <HeroSprite
                            heroClass={state.heroClass}
                            gender={state.heroGender}
                            ascendedClass={state.ascendedClass}
                            outfitId={state.outfitId}
                            equipped={state.equipped}
                            size={72}
                          />
                        </div>
                      </div>
                    )}

                    {isCleared && (
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-sm font-extrabold font-pixel text-white/90 tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                          Cleared
                        </span>
                        <span className="text-[10px] text-slate-300/80 mt-0.5">
                          {f.wing.name}
                        </span>
                      </div>
                    )}

                    {isLocked && (
                      <div className="flex flex-col items-center justify-center opacity-80">
                        <div className="scale-90 opacity-85">
                          <MonsterSprite
                            biome="spire"
                            isBoss={f.isBoss}
                            tier={f.isBoss ? 'boss' : f.isElite ? 'miniboss' : 'regular'}
                            archetype={
                              f.isBoss ? f.wing.bossArchetype : f.wing.regularArchetype
                            }
                            element={f.wing.element}
                            size={58}
                          />
                        </div>
                      </div>
                    )}

                    {/* Right Column: Recommended Power + Action Button */}
                    <div className="h-full flex flex-col justify-end items-end gap-1.5 min-w-[104px]">
                      {isCurrent && (
                        <>
                          <div className="flex items-center gap-1 text-xs font-extrabold drop-shadow">
                            <PowerBadge
                              power={f.recommendedCp}
                              heroPower={heroCp}
                              iconSize={14}
                              label="Recommended Power"
                            />
                          </div>
                          <button
                            onClick={() => onChallengeTier(f.tier)}
                            className="pixel-btn px-4 py-1.5 rounded-lg bg-[#D8F274] hover:bg-[#E5FC8B] border-2 border-[#0B0E14] text-[#13180B] font-extrabold font-pixel text-xs transition"
                          >
                            Challenge
                          </button>
                        </>
                      )}

                      {isCleared && (
                        <>
                          <PowerBadge
                            power={f.recommendedCp}
                            heroPower={heroCp}
                            iconSize={11}
                            className="text-[10px] opacity-85"
                            label="Recommended Power"
                          />
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-extrabold font-pixel">
                            <Check className="w-3 h-3" />
                            Cleared
                          </span>
                        </>
                      )}

                      {isLocked && (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[10px] text-slate-300/90 font-semibold text-right leading-tight max-w-[115px] truncate">
                            {f.isBoss ? f.bossName : f.wing.name}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-900/90 border border-slate-600/80 text-[10px] font-mono-num text-slate-300">
                            <Lock className="w-3 h-3 text-slate-400" />
                            <PowerBadge
                              power={f.recommendedCp}
                              heroPower={heroCp}
                              iconSize={11}
                              className="text-[10px]"
                              label="Recommended Power"
                            />
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* GOALS / MILESTONES TAB */}
        {tab === 'goals' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-2 bg-[#080B12]">
            {SKY_PAGODA_GOALS.map((goal) => {
              const reached = highestCleared >= goal.tier;
              const claimed = claimedGoals.includes(goal.tier);
              return (
                <div
                  key={goal.tier}
                  className={`rounded-lg border-2 p-3 flex items-center justify-between gap-3 ${
                    claimed
                      ? 'bg-slate-900/40 border-[#0B0E14] opacity-70'
                      : reached
                      ? 'bg-emerald-950/35 border-[#C8EB6B]/70'
                      : 'bg-[#101522] border-[#0B0E14]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#E7EFE4] border border-[#0B0E14] text-slate-950 font-extrabold font-pixel text-[10px] font-mono-num">
                        T{goal.tier}
                      </span>
                      <span className="text-xs font-extrabold font-pixel text-white truncate">
                        {goal.title}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] font-mono-num text-slate-200">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-amber-500/35 text-amber-300 font-bold">
                        <ResourceSprite kind="gold" size={13} />
                        <span>+{goal.gold.toLocaleString()}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-orange-500/35 text-orange-300 font-bold">
                        <ResourceSprite kind="starShards" size={13} />
                        <span>+{goal.shards}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-amber-400/35 text-amber-200 font-bold">
                        <ResourceSprite kind="relicDust" size={13} />
                        <span>+{goal.relicDust}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-teal-500/35 text-teal-300 font-bold">
                        <ResourceSprite kind="spiritDew" size={13} />
                        <span>+{goal.spiritDew}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-rose-400/35 text-rose-200 font-bold">
                        <ResourceSprite kind="specialPrayerSeals" size={13} />
                        <span>+{goal.specialSeals}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-purple-400/35 text-purple-200 font-bold">
                        <ResourceSprite kind="rerollCrystal" size={13} />
                        <span>+{goal.rerollCrystals}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900/90 border border-amber-400/35 text-amber-200 font-bold">
                        <ResourceSprite kind="lockstone" size={13} />
                        <span>+{goal.lockstones}</span>
                      </span>
                      {goal.abyssalPrisms > 0 && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1D0B28] border border-fuchsia-400/50 text-fuchsia-200 font-bold">
                          <ResourceSprite kind="abyssalPrism" size={13} />
                          <span>+{goal.abyssalPrisms}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {claimed ? (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-800 border-2 border-[#0B0E14] text-slate-400 text-[10px] font-bold font-pixel flex items-center gap-1 shrink-0">
                      <Check className="w-3.5 h-3.5" />
                      Claimed
                    </span>
                  ) : reached ? (
                    <button
                      onClick={() => onClaimGoal(goal.tier)}
                      title={
                        readyGoalCount > 1
                          ? `Claim all ${readyGoalCount} ready Sky Pagoda Goals`
                          : undefined
                      }
                      className="pixel-btn px-4 py-1.5 rounded-lg bg-[#D8F274] hover:bg-[#E7FC90] border-2 border-[#0B0E14] text-[#13180B] text-xs font-extrabold font-pixel shrink-0 flex items-center gap-1"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      {readyGoalCount > 1 ? `Claim All (${readyGoalCount})` : 'Claim'}
                    </button>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-400 text-[11px] font-mono-num shrink-0">
                      {highestCleared}/{goal.tier}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Pixel Navigation Bar — matches Cathedral & Mines */}
        <div className="px-3 py-2.5 bg-[#0A0E16] border-t-2 border-[#0B0E14] flex items-center gap-2.5 shrink-0">
          <button
            onClick={onClose}
            aria-label="Back"
            className="pixel-btn w-11 h-11 rounded-lg bg-[#242832] hover:bg-[#313744] text-white flex items-center justify-center border-2 border-[#0B0E14] shrink-0 transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 rounded-lg bg-[#1C2029] border-2 border-[#0B0E14] p-1 grid grid-cols-2 gap-1">
            <button
              onClick={() => setTab('ascent')}
              className={`py-2 px-2 rounded-md text-[11px] sm:text-xs font-extrabold font-pixel transition truncate ${
                tab === 'ascent'
                  ? 'bg-[#D8F274] text-[#141A0C] border border-[#0B0E14]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Pagoda Ascent
            </button>
            <button
              onClick={() => setTab('goals')}
              className={`relative py-2 px-2 rounded-md text-[11px] sm:text-xs font-extrabold font-pixel transition truncate ${
                tab === 'goals'
                  ? 'bg-[#D8F274] text-[#141A0C] border border-[#0B0E14]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Goals
              {hasUnclaimedGoal && (
                <span className="absolute -top-1 right-1 w-4 h-4 bg-rose-500 border border-[#0B0E14] text-white text-[10px] font-extrabold flex items-center justify-center">
                  !
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
