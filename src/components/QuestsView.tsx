import React, { useEffect, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import {
  CheckCircle2,
  Clock,
  RotateCcw,
  Sparkles,
  Timer,
} from 'lucide-react';
import { DailyBountyDifficulty, DailyBountyMetric, GameState } from '../types/game';
import {
  getActiveDailyBounties,
  getActiveQuests,
  getDailyBonusChestReward,
  getEffectiveDailyKey,
  getMsUntilNextDailyReset,
  getQuestActLabel,
  getQuestActPhase,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
} from '../data/gameData';
import { formatCompact } from '../utils/format';
import { ResourceSprite } from './ResourceArt';

interface QuestsViewProps {
  state: GameState;
  onClaimQuest: (questId: string) => void;
  onClaimDailyBounty?: (bountyId: string) => void;
  onClaimAllDaily?: () => void;
  claimableDailyCount?: number;
  onTestResetDaily?: () => void;
  onSetDailyTestTimer?: (seconds: number | null) => void;
  onClaimDailyBonusChest?: () => void;
}

const PixelSunLogo: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
    <rect x="7" y="0" width="2" height="2" fill="#FDE047" />
    <rect x="7" y="14" width="2" height="2" fill="#F59E0B" />
    <rect x="0" y="7" width="2" height="2" fill="#FDE047" />
    <rect x="14" y="7" width="2" height="2" fill="#F59E0B" />
    <rect x="2" y="2" width="2" height="2" fill="#FACC15" />
    <rect x="12" y="2" width="2" height="2" fill="#FACC15" />
    <rect x="2" y="12" width="2" height="2" fill="#F59E0B" />
    <rect x="12" y="12" width="2" height="2" fill="#D97706" />
    <rect x="5" y="4" width="6" height="8" fill="#F59E0B" />
    <rect x="4" y="5" width="8" height="6" fill="#FACC15" />
    <rect x="5" y="5" width="4" height="4" fill="#FEF08A" />
  </svg>
);

const PixelChestLogo: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
    <rect x="2" y="4" width="12" height="3" fill="#B45309" />
    <rect x="1" y="6" width="14" height="8" fill="#92400E" />
    <rect x="2" y="7" width="12" height="6" fill="#B45309" />
    <rect x="1" y="6" width="14" height="2" fill="#F59E0B" />
    <rect x="2" y="3" width="12" height="1" fill="#FDE047" />
    <rect x="1" y="6" width="2" height="8" fill="#FACC15" />
    <rect x="13" y="6" width="2" height="8" fill="#D97706" />
    <rect x="7" y="7" width="2" height="3" fill="#FEF08A" />
    <rect x="7" y="8" width="2" height="1" fill="#78350F" />
    <rect x="1" y="13" width="14" height="1" fill="#451A03" />
  </svg>
);

const PixelCrystalLogo: React.FC<{ size?: number }> = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
    <rect x="7" y="1" width="2" height="2" fill="#ECFEFF" />
    <rect x="5" y="3" width="6" height="3" fill="#67E8F9" />
    <rect x="4" y="6" width="8" height="4" fill="#22D3EE" />
    <rect x="5" y="10" width="6" height="3" fill="#06B6D4" />
    <rect x="7" y="13" width="2" height="2" fill="#0E7490" />
    <rect x="6" y="4" width="2" height="4" fill="#FFFFFF" />
  </svg>
);

const PixelTomeLogo: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated shrink-0">
    <rect x="2" y="2" width="12" height="12" fill="#4D7C0F" />
    <rect x="3" y="1" width="11" height="1" fill="#84CC16" />
    <rect x="2" y="2" width="2" height="12" fill="#365314" />
    <rect x="4" y="3" width="9" height="10" fill="#A3E635" />
    <rect x="5" y="4" width="7" height="8" fill="#65A30D" />
    <rect x="4" y="12" width="9" height="2" fill="#FEF3C7" />
    <rect x="7" y="5" width="3" height="5" fill="#FEF08A" />
    <rect x="8" y="6" width="1" height="3" fill="#65A30D" />
  </svg>
);

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const DIFFICULTY_META: Record<
  DailyBountyDifficulty,
  { label: string; className: string }
> = {
  standard: {
    label: 'Standard',
    className: 'bg-slate-800/90 border-slate-600/70 text-slate-200',
  },
  elite: {
    label: 'Elite',
    className: 'bg-sky-950/90 border-sky-400/60 text-sky-200',
  },
  urgent: {
    label: 'Urgent',
    className: 'bg-amber-950/90 border-amber-400/70 text-amber-200',
  },
};

export const QuestsView: React.FC<QuestsViewProps> = ({
  state,
  onClaimQuest,
  onClaimDailyBounty,
  onClaimAllDaily,
  claimableDailyCount = 0,
  onTestResetDaily,
  onSetDailyTestTimer,
  onClaimDailyBonusChest,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const actPhase = getQuestActPhase(state);
  const actLabel = getQuestActLabel(actPhase);
  const activeBounties = getActiveDailyBounties(state);
  const activeQuests = getActiveQuests(state);
  const effectiveDailyKey = getEffectiveDailyKey(state);
  const msRemaining = getMsUntilNextDailyReset(state, nowMs);
  const hasCustomTimer = Boolean(state.dailyCustomResetAt && state.dailyCustomResetAt > 0);
  const chestReward = getDailyBonusChestReward(state);

  const getProgress = (metric: string): number => {
    if (metric === 'kills') return state.statsTracker.kills;
    if (metric === 'enhances') return state.statsTracker.enhances;
    if (metric === 'prayers') return state.statsTracker.prayers;
    if (metric === 'bosses') return state.statsTracker.bosses;
    if (metric === 'stage') return state.highestStage;
    return 0;
  };

  const getDailyProgress = (metric: DailyBountyMetric): number =>
    state.dailyBountyProgress?.[metric] ?? 0;

  const readyBountyCount = activeBounties.filter((b) => {
    const claimed = (state.claimedDailyBounties ?? []).includes(b.id);
    return !claimed && getDailyProgress(b.metric) >= b.target;
  }).length;

  const claimedBountyCount = activeBounties.filter((b) =>
    (state.claimedDailyBounties ?? []).includes(b.id)
  ).length;
  const allBountiesClaimed =
    activeBounties.length > 0 && claimedBountyCount >= activeBounties.length;
  const chestClaimed = state.dailyBonusClaimedKey === effectiveDailyKey;
  const chestReady = allBountiesClaimed && !chestClaimed;

  const readyQuestCount = activeQuests.filter((q) => {
    const claimed = state.claimedQuests.includes(q.id);
    return !claimed && getProgress(q.metric) >= q.target;
  }).length;

  return (
    <div className="h-full min-h-0 overflow-y-auto pr-0.5 flex flex-col gap-2 sm:gap-2.5 pb-1">
      {/* Daily Bounties Header */}
      <div className="rounded-xl sm:rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white p-2.5 sm:p-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xs sm:text-base font-extrabold font-pixel text-amber-300 flex items-center gap-1.5 sm:gap-2">
              <PixelSunLogo size={16} />
              <span>Daily Bounties</span>
            </h2>
            <PixelGuideButton guideId="tome" size="xs" />
            <span className="px-1.5 py-0.5 rounded bg-[#182032] border border-amber-500/40 text-[9px] sm:text-[10px] font-pixel font-bold text-amber-200">
              {actLabel}
            </span>
            <span
              className={`px-2 py-0.5 rounded-lg border text-[10px] font-mono-num font-bold inline-flex items-center gap-1 ${
                hasCustomTimer
                  ? 'bg-sky-950/90 border-sky-400/70 text-sky-200'
                  : 'bg-[#151C2B] border-slate-700 text-slate-300'
              }`}
            >
              <Clock className="w-3 h-3" />
              <span>Next Reset: {formatCountdown(msRemaining)}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {onClaimAllDaily && claimableDailyCount > 0 && (
              <button
                type="button"
                onClick={onClaimAllDaily}
                className="pixel-btn px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[10px] sm:text-[11px] font-extrabold inline-flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Daily Sweep ({claimableDailyCount})</span>
              </button>
            )}
            <span className="text-[10px] sm:text-[11px] font-mono-num font-bold text-cyan-300">
              Crystals: {state.rerollTokens ?? 0}
            </span>
          </div>
        </div>

        {/* Manual Daily Refresh & Countdown Test Controls */}
        {(onTestResetDaily || onSetDailyTestTimer) && (
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold text-slate-400 inline-flex items-center gap-1">
                <Timer className="w-3 h-3 text-sky-300" />
                <span>Test Reset Timer:</span>
              </span>
              {onSetDailyTestTimer &&
                ([
                  { label: '10s', sec: 10 },
                  { label: '30s', sec: 30 },
                  { label: '1m', sec: 60 },
                  { label: 'Off', sec: null },
                ] as Array<{ label: string; sec: number | null }>).map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onSetDailyTestTimer(preset.sec)}
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-mono-num font-extrabold transition ${
                      preset.sec === null && !hasCustomTimer
                        ? 'bg-slate-700 border-slate-500 text-white'
                        : 'bg-[#171F30] hover:bg-[#22304C] border-slate-700 text-sky-200'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
            </div>
            {onTestResetDaily && (
              <button
                type="button"
                onClick={onTestResetDaily}
                className="px-2.5 py-1 rounded-lg bg-rose-950/90 hover:bg-rose-900 border border-rose-500/60 text-rose-200 text-[10px] font-extrabold inline-flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Test Reset Daily</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Active Daily Bounties List */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        {activeBounties.map((b) => {
          const claimed = (state.claimedDailyBounties ?? []).includes(b.id);
          const current = Math.min(b.target, getDailyProgress(b.metric));
          const ready = current >= b.target && !claimed;
          const pct = Math.round((current / b.target) * 100);
          const diff = DIFFICULTY_META[b.difficulty ?? 'standard'];

          return (
            <div
              key={b.id}
              className={`rounded-xl sm:rounded-2xl border-2 p-2.5 sm:p-3.5 transition-colors pixel-panel ${
                claimed
                  ? 'bg-[#161A24] border-[#0B0E14] opacity-60'
                  : ready
                  ? 'bg-[#1D2528] border-amber-400/70'
                  : 'bg-[#181D29] border-[#0B0E14]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 sm:gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="text-xs sm:text-sm font-extrabold font-pixel text-white">
                      {b.title}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase ${diff.className}`}
                    >
                      {diff.label}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-400">{b.desc}</span>
                  </div>

                  <div className="mt-1.5 sm:mt-2 flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-xs bg-[#0B0E14] border border-slate-700 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          claimed || ready ? 'bg-amber-400' : 'bg-cyan-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-slate-300 font-mono-num whitespace-nowrap">
                      {current}/{b.target}
                    </span>
                  </div>

                  <div className="mt-1.5 sm:mt-2 flex items-center flex-wrap gap-x-2.5 sm:gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-bold font-mono-num">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <ResourceSprite kind="gold" size={13} />
                      <span>{formatCompact(b.rewardGold)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <ResourceSprite kind="skillEssence" size={13} />
                      <span>{b.rewardEssence}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-orange-300">
                      <ResourceSprite kind="starShards" size={13} />
                      <span>{b.rewardShards}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-cyan-300">
                      <PixelCrystalLogo size={13} />
                      <span>+{b.rewardRerollTokens} Crystal</span>
                    </span>
                  </div>
                </div>

                {claimed ? (
                  <div className="flex items-center gap-1 text-emerald-400 text-[11px] sm:text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Done</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!ready || !onClaimDailyBounty}
                    onClick={() => onClaimDailyBounty?.(b.id)}
                    title={
                      ready && readyBountyCount > 1
                        ? `Claim all ${readyBountyCount} ready Daily Bounties`
                        : undefined
                    }
                    className={`pixel-btn px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-extrabold shrink-0 transition ${
                      ready
                        ? 'bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#252B3B] border-2 border-[#0B0E14] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {ready && readyBountyCount > 1 ? `Claim All (${readyBountyCount})` : 'Claim'}
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Daily Bonus Chest */}
        <div
          className={`rounded-xl sm:rounded-2xl border-2 p-2.5 sm:p-3.5 pixel-panel transition-colors ${
            chestClaimed
              ? 'bg-[#161A24] border-[#0B0E14] opacity-65'
              : chestReady
              ? 'bg-[#231E12] border-amber-400'
              : 'bg-[#141926] border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <PixelChestLogo size={18} />
                <span className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200">
                  Daily Completion Chest
                </span>
                <span className="text-[10px] font-mono-num text-slate-300">
                  ({claimedBountyCount}/{activeBounties.length} Claimed)
                </span>
              </div>
              <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-[10px] sm:text-[11px] font-bold font-mono-num">
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <ResourceSprite kind="gold" size={13} />
                  <span>{formatCompact(chestReward.gold)}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <ResourceSprite kind="skillEssence" size={13} />
                  <span>{chestReward.essence}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <ResourceSprite kind="starShards" size={13} />
                  <span>{chestReward.shards}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <PixelCrystalLogo size={13} />
                  <span>+{chestReward.rerollTokens} Crystal</span>
                </span>
                {chestReward.lockTokens > 0 && (
                  <span className="text-fuchsia-300">+{chestReward.lockTokens} Lockstone</span>
                )}
              </div>
            </div>
            {chestClaimed ? (
              <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>Opened</span>
              </div>
            ) : (
              <button
                type="button"
                disabled={!chestReady || !onClaimDailyBonusChest}
                onClick={() => onClaimDailyBonusChest?.()}
                className={`pixel-btn px-3 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 border-2 border-[#0B0E14] ${
                  chestReady
                    ? 'bg-amber-400 hover:bg-amber-300 text-[#0B0E14]'
                    : 'bg-[#252B3B] text-slate-500 cursor-not-allowed'
                }`}
              >
                {chestReady ? 'Open Chest' : 'Complete All'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Milestone Quests */}
      <div className="rounded-xl sm:rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white p-2.5 sm:p-4 flex items-center justify-between gap-2 mt-0.5 sm:mt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-xs sm:text-base font-extrabold font-pixel text-[#B9D86A]">
            Milestones
          </h2>
          <span className="px-1.5 py-0.5 rounded bg-[#182032] border border-[#B9D86A]/40 text-[9px] sm:text-[10px] font-pixel font-bold text-[#B9D86A]">
            {actLabel}
          </span>
        </div>
        <PixelTomeLogo size={18} />
      </div>

      <div className="flex flex-col gap-1.5 sm:gap-2.5">
        {activeQuests.map((q) => {
          const claimed = state.claimedQuests.includes(q.id);
          const current = Math.min(q.target, getProgress(q.metric));
          const ready = current >= q.target && !claimed;
          const pct = Math.round((current / q.target) * 100);

          return (
            <div
              key={q.id}
              className={`rounded-xl sm:rounded-2xl border-2 p-2.5 sm:p-4 transition-colors pixel-panel ${
                claimed
                  ? 'bg-[#161A24] border-[#0B0E14] opacity-60'
                  : ready
                  ? 'bg-[#1D2528] border-emerald-500/70'
                  : 'bg-[#1B202C] border-[#0B0E14]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 sm:gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs sm:text-sm font-extrabold font-pixel text-white">
                    {q.title}
                  </div>

                  <div className="mt-1.5 sm:mt-2 flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-xs bg-[#0B0E14] border border-slate-700 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          claimed || ready ? 'bg-emerald-400' : 'bg-sky-400'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] sm:text-xs font-bold text-slate-300 font-mono-num whitespace-nowrap">
                      {current}/{q.target}
                    </span>
                  </div>

                  <div className="mt-1.5 sm:mt-2 flex items-center flex-wrap gap-x-2.5 sm:gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-bold font-mono-num">
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <ResourceSprite kind="gold" size={13} />
                      <span>{formatCompact(q.rewardGold)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-orange-300">
                      <ResourceSprite kind="starShards" size={13} />
                      <span>{q.rewardShards}</span>
                    </span>
                    {q.rewardEssence ? (
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <ResourceSprite kind="skillEssence" size={13} />
                        <span>{q.rewardEssence}</span>
                      </span>
                    ) : null}
                    {q.rewardOre ? (
                      <span className="inline-flex items-center gap-1 text-amber-200">
                        <ResourceSprite kind="ore" size={13} />
                        <span>{q.rewardOre}</span>
                      </span>
                    ) : null}
                    {q.rewardSeals ? (
                      <span className="inline-flex items-center gap-1 text-sky-300">
                        <ResourceSprite kind="prayerSeals" size={13} />
                        <span>{q.rewardSeals}</span>
                      </span>
                    ) : null}
                  </div>
                </div>

                {claimed ? (
                  <div className="flex items-center gap-1 text-emerald-400 text-[11px] sm:text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Claimed</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => onClaimQuest(q.id)}
                    title={
                      ready && readyQuestCount > 1
                        ? `Claim all ${readyQuestCount} ready Quests`
                        : undefined
                    }
                    className={`pixel-btn px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-extrabold shrink-0 transition ${
                      ready
                        ? 'bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#252B3B] border-2 border-[#0B0E14] text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {ready && readyQuestCount > 1 ? `Claim All (${readyQuestCount})` : 'Claim'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Realm & Tower Progression Checklist */}
      {(() => {
        const terraOpen = hasTerravoraUnlocked(state);
        const aetherOpen = hasAetherisUnlocked(state);
        const waterDone = state.reclaimedContinents.includes('water');
        const earthDone = state.reclaimedContinents.includes('earth');
        const airDone = state.reclaimedContinents.includes('air');
        const catFloor = state.cathedralHighestFloor ?? 0;
        const minesFloor = state.minesHighestSubFloor ?? 0;
        const pagodaTier = state.skyPagodaHighestTier ?? 0;
        const airLiberated = [
          'cloudspire_citadel',
          'halcyon_crown',
          'zephyr_haven',
          'aetherion_bastion',
          'solaris_citadel',
          'nimbo_port',
          'tempest_eyrie',
        ].filter((id) => state.liberatedNodes.includes(id)).length;

        const entries = [
          {
            id: 'prog_pelagos',
            act: 'Act I',
            title: 'Pelagos Isles Campaign',
            progress: waterDone ? 'Reclaimed' : `Stage ${Math.min(state.highestStage, 60)}/60`,
            pct: waterDone ? 100 : Math.min(100, Math.round((state.highestStage / 60) * 100)),
            done: waterDone,
            barClass: 'bg-sky-400',
            badgeClass: 'text-sky-300 border-sky-500/40 bg-sky-950/60',
          },
          {
            id: 'prog_cathedral',
            act: 'Act I Tower',
            title: 'Glass-Tide Cathedral',
            progress: `${Math.min(100, catFloor)}/100 Floors`,
            pct: Math.min(100, catFloor),
            done: catFloor >= 100,
            barClass: 'bg-cyan-400',
            badgeClass: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/60',
          },
          ...(terraOpen
            ? [
                {
                  id: 'prog_terravora',
                  act: 'Act II',
                  title: 'Terravora Canyons Campaign',
                  progress: earthDone
                    ? 'Reclaimed'
                    : `${state.liberatedNodes.includes('ironroot_bastion_8') ? 'Iron Bastion Cleared' : 'Advancing II-1..II-25'}`,
                  pct: earthDone
                    ? 100
                    : Math.min(95, Math.round((state.liberatedNodes.length / 28) * 100)),
                  done: earthDone,
                  barClass: 'bg-amber-400',
                  badgeClass: 'text-amber-300 border-amber-500/40 bg-amber-950/60',
                },
                {
                  id: 'prog_mines',
                  act: 'Act II Tower',
                  title: 'The Deep Mines',
                  progress: `${Math.min(100, minesFloor)}/100 Sub-Floors`,
                  pct: Math.min(100, minesFloor),
                  done: minesFloor >= 100,
                  barClass: 'bg-orange-400',
                  badgeClass: 'text-orange-300 border-orange-500/40 bg-orange-950/60',
                },
              ]
            : []),
          ...(aetherOpen
            ? [
                {
                  id: 'prog_aetheris',
                  act: 'Act III',
                  title: 'Aetheris Sky Archipelago (Lv.76–105)',
                  progress: airDone ? 'Reclaimed' : `${airLiberated}/7 Major Citadels`,
                  pct: airDone ? 100 : Math.min(95, Math.round((airLiberated / 7) * 100)),
                  done: airDone,
                  barClass: 'bg-sky-300',
                  badgeClass: 'text-cyan-200 border-cyan-400/50 bg-cyan-950/70',
                },
                {
                  id: 'prog_pagoda',
                  act: 'Act III Tower',
                  title: 'Sky Pagoda',
                  progress: `${Math.min(100, pagodaTier)}/100 Tiers`,
                  pct: Math.min(100, pagodaTier),
                  done: pagodaTier >= 100,
                  barClass: 'bg-indigo-400',
                  badgeClass: 'text-indigo-200 border-indigo-400/50 bg-indigo-950/70',
                },
              ]
            : []),
        ];

        return (
          <div className="rounded-xl sm:rounded-2xl bg-[#10141C] border-2 border-[#0B0E14] pixel-panel text-white p-2.5 sm:p-4 space-y-2 mt-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="text-xs sm:text-base font-extrabold font-pixel text-cyan-300">
                Realm &amp; Tower Progression
              </h2>
              <span className="text-[10px] font-mono-num font-bold text-slate-400">
                Lv. {state.level} · Cap {aetherOpen ? 105 : terraOpen ? 75 : 30}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className={`rounded-xl border p-2.5 space-y-1.5 ${
                    entry.done
                      ? 'bg-[#13221F] border-emerald-500/50'
                      : 'bg-[#161B26] border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold font-pixel text-white truncate">
                      {entry.title}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold shrink-0 ${entry.badgeClass}`}>
                      {entry.act}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 rounded-xs bg-[#0B0E14] border border-slate-700 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          entry.done ? 'bg-emerald-400' : entry.barClass
                        }`}
                        style={{ width: `${entry.pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono-num font-bold text-slate-300 whitespace-nowrap">
                      {entry.progress}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
