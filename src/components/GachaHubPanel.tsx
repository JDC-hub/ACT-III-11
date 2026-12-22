import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import { GameState } from '../types/game';
import {
  PixelAutoRepeat,
  PixelChestIcon,
  PixelCrownRelic,
  PixelFastBolt,
  PixelLimitedBannerFlame,
  PixelLockIcon,
  PixelOddsScroll,
  PixelSecretStar,
  PixelTimerHourglass,
  PixelTraitDice,
} from './PixelGachaLogos';
import {
  FORTUNE_CHEST_XP_PER_LEVEL,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  isPrologueCleared,
} from '../data/gameData';
import {
  FORTUNE_CHEST_TIERS,
  FortuneChestTierId,
  LIMITED_BANNER_PITY_CAP,
  formatCountdownShort,
  getActiveLimitedBanner,
} from '../data/gachaOverhaulData';
import { formatCompact } from '../utils/format';
import { PixelSanctuaryStage } from '../pixel/PixelSanctuaryStage';
import { ResourceSprite } from './ResourceArt';
import { GearIcon } from './GameArt';
import { RelicSprite } from './RelicLogo';
import type { FortuneChestResult } from './SanctuaryView';

interface GachaHubPanelProps {
  state: GameState;
  onOpenFortuneChest?: (
    count: 1 | 10,
    tierId?: FortuneChestTierId,
    payMode?: 'gold' | 'keys'
  ) => FortuneChestResult[] | null;
  onPullLimitedBanner?: (count: 1 | 10, payMode?: 'gold' | 'keys') => FortuneChestResult[] | null;
  onOpenRelicsTab: () => void;
  onOpenOddsModal: () => void;
}

const CHEST_ORDER: FortuneChestTierId[] = ['pelagos', 'terravora', 'aetheris'];

/** Dedicated, uncluttered Chests & Limited Banner hub — strictly hides locked future Acts. */
export const GachaHubPanel: React.FC<GachaHubPanelProps> = ({
  state,
  onOpenFortuneChest,
  onPullLimitedBanner,
  onOpenRelicsTab,
  onOpenOddsModal,
}) => {
  const prologueCleared = isPrologueCleared(state);
  const act2Unlocked = hasTerravoraUnlocked(state);
  const act3Unlocked = hasAetherisUnlocked(state);
  const actLevel: 1 | 2 | 3 = act3Unlocked ? 3 : act2Unlocked ? 2 : 1;

  // STRICT SPOILER-FREE: Only include chests unlocked in the player's current Act.
  const unlockedChestIds = useMemo(
    () =>
      CHEST_ORDER.filter((tid) => {
        const act = FORTUNE_CHEST_TIERS[tid].act;
        if (act === 2) return act2Unlocked;
        if (act === 3) return act3Unlocked;
        return true;
      }),
    [act2Unlocked, act3Unlocked]
  );

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [selectedChest, setSelectedChest] = useState<FortuneChestTierId>(() =>
    act3Unlocked ? 'aetheris' : act2Unlocked ? 'terravora' : 'pelagos'
  );
  const [chestResults, setChestResults] = useState<FortuneChestResult[] | null>(null);
  const [chestResultLabel, setChestResultLabel] = useState('Chest Spoils');
  const [chestBurst, setChestBurst] = useState(0);
  const [autoRollChest, setAutoRollChest] = useState(false);
  const [autoChestStop, setAutoChestStop] = useState<'none' | 'epic' | 'legendary' | 'mythic'>('legendary');
  const [fastSkip, setFastSkip] = useState(false);
  const [payMode, setPayMode] = useState<'gold' | 'keys'>('gold');
  const [dramaBanner, setDramaBanner] = useState<{
    tier: 'legendary' | 'mythic' | 'secret';
    title: string;
    subLabel: string;
  } | null>(null);

  const openChestRef = useRef(onOpenFortuneChest);
  openChestRef.current = onOpenFortuneChest;

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!unlockedChestIds.includes(selectedChest)) {
      setSelectedChest(unlockedChestIds[unlockedChestIds.length - 1] ?? 'pelagos');
    }
  }, [unlockedChestIds, selectedChest]);

  const activeBanner = useMemo(
    () => getActiveLimitedBanner(nowMs, actLevel),
    [nowMs, actLevel]
  );
  const bannerRemainingMs = Math.max(0, activeBanner.endsAtMs - nowMs);
  const limitedPity = state.limitedBannerPity ?? 0;

  const chestCfg = FORTUNE_CHEST_TIERS[selectedChest];
  const fortuneKeys = state.fortuneKeys ?? 0;
  const chestPulls = state.fortuneChestPulls ?? 0;
  const chestLevel = state.fortuneChestLevel ?? 1;
  const chestXp = state.fortuneChestXp ?? 0;
  const xpForNextChestLv = chestLevel * FORTUNE_CHEST_XP_PER_LEVEL;
  const jackpotProgress = chestPulls % chestCfg.jackpotInterval;

  const useKeysMode = payMode === 'keys';
  const canSingleChest =
    prologueCleared &&
    (useKeysMode ? fortuneKeys >= chestCfg.keyCostSingle : state.gold >= chestCfg.singleGold);
  const canTenChest =
    prologueCleared &&
    (useKeysMode ? fortuneKeys >= chestCfg.keyCostTen : state.gold >= chestCfg.tenGold);

  const canSingleBanner =
    prologueCleared &&
    (useKeysMode ? fortuneKeys >= activeBanner.singleKeys : state.gold >= activeBanner.singleGold);
  const canTenBanner =
    prologueCleared &&
    (useKeysMode ? fortuneKeys >= activeBanner.tenKeys : state.gold >= activeBanner.tenGold);

  const triggerPullDrama = (results: FortuneChestResult[]) => {
    if (fastSkip) return;
    const secretHit = results.find((it) => it.isSecret || it.rarity === 'secret');
    if (secretHit) {
      setDramaBanner({ tier: 'secret', title: secretHit.title, subLabel: secretHit.subLabel });
      return;
    }
    const mythicHit = results.find((it) => it.rarity === 'mythic');
    if (mythicHit) {
      setDramaBanner({ tier: 'mythic', title: mythicHit.title, subLabel: mythicHit.subLabel });
      return;
    }
    const legHit = results.find((it) => it.rarity === 'legendary');
    if (legHit) {
      setDramaBanner({ tier: 'legendary', title: legHit.title, subLabel: legHit.subLabel });
    }
  };

  useEffect(() => {
    if (!dramaBanner) return;
    const ms = dramaBanner.tier === 'secret' ? 3600 : dramaBanner.tier === 'mythic' ? 2100 : 1300;
    const id = window.setTimeout(() => setDramaBanner(null), ms);
    return () => window.clearTimeout(id);
  }, [dramaBanner]);

  useEffect(() => {
    if (!autoRollChest || !prologueCleared) {
      if (autoRollChest) setAutoRollChest(false);
      return;
    }
    const timer = window.setInterval(() => {
      const fn = openChestRef.current;
      if (!fn) {
        setAutoRollChest(false);
        return;
      }
      const res = fn(10, selectedChest, payMode);
      if (!res) {
        setAutoRollChest(false);
        return;
      }
      setChestResults(res);
      setChestResultLabel(`${chestCfg.name} Spoils`);
      setChestBurst((c) => c + 1);
      triggerPullDrama(res);
      if (autoChestStop !== 'none') {
        const hitTarget = res.some((it) => {
          if (it.isSecret) return true;
          if (autoChestStop === 'mythic') return it.rarity === 'mythic';
          if (autoChestStop === 'legendary')
            return it.rarity === 'legendary' || it.rarity === 'mythic';
          return it.rarity === 'epic' || it.rarity === 'legendary' || it.rarity === 'mythic';
        });
        if (hitTarget) setAutoRollChest(false);
      }
    }, 520);
    return () => window.clearInterval(timer);
  }, [autoRollChest, prologueCleared, selectedChest, autoChestStop, chestCfg.name, fastSkip, payMode]);

  const handleChestClick = (count: 1 | 10) => {
    if (!onOpenFortuneChest) return;
    const pulled = onOpenFortuneChest(count, selectedChest, payMode);
    if (pulled) {
      setChestResults(pulled);
      setChestResultLabel(`${chestCfg.name} Spoils`);
      setChestBurst((c) => c + 1);
      triggerPullDrama(pulled);
    }
  };

  const handleBannerClick = (count: 1 | 10) => {
    if (!onPullLimitedBanner) return;
    const pulled = onPullLimitedBanner(count, payMode);
    if (pulled) {
      setChestResults(pulled);
      setChestResultLabel(`LIMITED: ${activeBanner.title}`);
      setChestBurst((c) => c + 1);
      triggerPullDrama(pulled);
    }
  };

  const renderResultCard = (item: FortuneChestResult) => {
    const isSecret = Boolean(item.isSecret || item.rarity === 'secret');
    const isMythic = item.rarity === 'mythic';
    const isLeg = item.rarity === 'legendary';
    const isEpic = item.rarity === 'epic' || item.rarity === 'relic';
    const frameClass = isSecret
      ? 'bg-gradient-to-r from-rose-950/90 via-fuchsia-950/90 to-amber-950/90 border-rose-300 shadow-[0_0_16px_rgba(244,114,182,0.5)] animate-pulse'
      : isMythic
      ? 'bg-gradient-to-br from-rose-950/75 to-fuchsia-950/60 border-rose-400'
      : isLeg || item.isJackpot
      ? 'bg-amber-950/55 border-amber-400'
      : isEpic
      ? 'bg-purple-950/45 border-purple-400/75'
      : item.rarity === 'rare'
      ? 'bg-sky-950/40 border-sky-500/50'
      : 'bg-[#151C2B] border-slate-700';

    return (
      <div
        key={item.id}
        className={`flex items-center justify-between gap-2 p-2 rounded-xl border ${frameClass}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {item.relicId ? (
            <RelicSprite relicId={item.relicId} size={28} />
          ) : item.gearItem ? (
            <GearIcon
              slot={item.gearItem.slot}
              variant={item.gearItem.styleVariant}
              tier={item.gearItem.tier ?? 1}
              name={item.gearItem.name}
              size={28}
            />
          ) : item.resourceKind ? (
            <ResourceSprite kind={item.resourceKind} size={20} />
          ) : (
            <PixelTraitDice size={18} />
          )}
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">{item.title}</div>
            <div className="text-[10px] text-slate-300 truncate">{item.subLabel}</div>
          </div>
        </div>
        {isSecret ? (
          <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-white text-[9px] font-extrabold shrink-0">
            SECRET
          </span>
        ) : item.isFeatured ? (
          <span className="px-1.5 py-0.5 rounded bg-fuchsia-500 text-white text-[9px] font-extrabold shrink-0">
            RATE-UP
          </span>
        ) : item.isJackpot ? (
          <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#0B0E14] text-[9px] font-extrabold shrink-0">
            JACKPOT
          </span>
        ) : null}
      </div>
    );
  };

  const stopFilterOptions = act2Unlocked
    ? [
        { value: 'none', label: 'No Stop' },
        { value: 'epic', label: 'Stop Epic+' },
        { value: 'legendary', label: 'Stop Leg+' },
        { value: 'mythic', label: 'Stop Mythic+' },
      ]
    : [
        { value: 'none', label: 'No Stop' },
        { value: 'epic', label: 'Stop Epic+' },
        { value: 'legendary', label: 'Stop Leg+' },
      ];

  return (
    <div className="flex flex-col gap-3.5 relative">
      {/* Tiered Pull Drama Overlay */}
      {dramaBanner && (
        <button
          type="button"
          onClick={() => setDramaBanner(null)}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-4 cursor-pointer ${
            dramaBanner.tier === 'secret'
              ? 'bg-gradient-to-b from-fuchsia-950/90 via-[#0B0E14]/92 to-amber-950/90'
              : dramaBanner.tier === 'mythic'
              ? 'bg-gradient-to-b from-rose-950/80 via-[#0B0E14]/82 to-purple-950/80'
              : 'bg-amber-950/55'
          }`}
        >
          {dramaBanner.tier === 'secret' && (
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-40 sm:w-64 bg-gradient-to-r from-transparent via-amber-200/45 to-transparent pointer-events-none animate-pulse" />
          )}
          <div
            className={`relative rounded-2xl border-4 px-6 py-5 max-w-md w-full text-center pixel-panel flex flex-col items-center gap-2.5 ${
              dramaBanner.tier === 'secret'
                ? 'bg-[#170E24] border-amber-300 shadow-[0_0_48px_rgba(251,191,36,0.7)]'
                : dramaBanner.tier === 'mythic'
                ? 'bg-[#1E0F21] border-rose-400 shadow-[0_0_36px_rgba(251,113,133,0.6)]'
                : 'bg-[#1F170B] border-amber-400 shadow-[0_0_28px_rgba(251,191,36,0.45)]'
            }`}
          >
            {dramaBanner.tier === 'secret' ? (
              <PixelSecretStar size={44} className="animate-bounce" />
            ) : dramaBanner.tier === 'mythic' ? (
              <PixelCrownRelic size={36} />
            ) : (
              <PixelChestIcon tier={selectedChest} size={36} />
            )}
            <span
              className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider ${
                dramaBanner.tier === 'secret'
                  ? 'bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400 text-white'
                  : dramaBanner.tier === 'mythic'
                  ? 'bg-rose-500 text-white'
                  : 'bg-amber-400 text-[#0B0E14]'
              }`}
            >
              {dramaBanner.tier === 'secret'
                ? 'SECRET HIT!'
                : dramaBanner.tier === 'mythic'
                ? 'MYTHIC PULL'
                : 'LEGENDARY PULL'}
            </span>
            <div className="text-base sm:text-lg font-extrabold font-pixel text-white">
              {dramaBanner.title}
            </div>
            <div className="text-xs text-slate-200">{dramaBanner.subLabel}</div>
            <div className="text-[10px] text-slate-400 pt-1">Tap anywhere to dismiss</div>
          </div>
        </button>
      )}

      {/* Explicit Payment Toggle — prevents accidental Fortune Key spend */}
      {prologueCleared && (
        <div className="rounded-xl bg-[#101521] border border-slate-700/80 px-3 py-2 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-slate-300">Payment:</span>
            <div className="inline-flex rounded-lg border border-slate-700 overflow-hidden bg-[#0B0E14]">
              <button
                type="button"
                onClick={() => setPayMode('gold')}
                className={`px-2.5 py-1 text-[11px] font-extrabold inline-flex items-center gap-1 transition ${
                  payMode === 'gold'
                    ? 'bg-amber-400 text-[#0B0E14]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ResourceSprite kind="gold" size={11} interactive={false} />
                <span>Gold</span>
              </button>
              <button
                type="button"
                onClick={() => setPayMode('keys')}
                className={`px-2.5 py-1 text-[11px] font-extrabold inline-flex items-center gap-1 transition ${
                  payMode === 'keys'
                    ? 'bg-sky-400 text-[#0B0E14]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <ResourceSprite kind="fortuneKeys" size={11} interactive={false} />
                <span>Keys ({fortuneKeys})</span>
              </button>
            </div>
          </div>
          <span className="text-[10px] text-slate-400">
            {useKeysMode && selectedChest === 'pelagos' && act2Unlocked
              ? 'Tip: Saving Keys for higher-tier chests or Limited Banners gets more Gold value per Key.'
              : useKeysMode
              ? 'Spending Fortune Keys only — Gold is protected.'
              : 'Spending Gold only — Fortune Keys stay saved.'}
          </span>
        </div>
      )}

      {/* ROTATING 6-HOUR LIMITED FEATURED BANNER */}
      <div
        className={`rounded-2xl bg-gradient-to-r ${activeBanner.gradientClass} border-2 border-[#0B0E14] pixel-panel p-4 flex flex-col gap-3`}
      >
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <PixelLimitedBannerFlame size={18} />
              <span className="px-1.5 py-0.5 rounded bg-rose-500 text-white text-[9px] font-extrabold uppercase">
                Limited Banner
              </span>
              <h3 className="text-sm font-extrabold font-pixel text-white">
                {activeBanner.title}
              </h3>
              <PixelGuideButton guideId="chests" size="xs" />
            </div>
            <p className="text-xs text-slate-200 mt-1">
              {activeBanner.tagline} ·{' '}
              <span className="font-bold text-amber-300">Featured: {activeBanner.featuredLabel}</span>
            </p>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-[#0B0E14]/80 border border-amber-400/50 text-amber-200 text-[11px] font-mono-num font-bold inline-flex items-center gap-1.5 shrink-0">
            <PixelTimerHourglass size={14} />
            <span>{formatCountdownShort(bannerRemainingMs)}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 h-2.5 rounded-full bg-[#0B0E14] overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-rose-400 transition-all"
              style={{ width: `${Math.min(100, (limitedPity / LIMITED_BANNER_PITY_CAP) * 100)}%` }}
            />
          </div>
          <span className="text-[11px] font-mono-num text-amber-200 font-bold whitespace-nowrap">
            Pity {limitedPity}/{LIMITED_BANNER_PITY_CAP} · {activeBanner.featuredChancePct}% Rate-Up
          </span>
        </div>

        {prologueCleared && onPullLimitedBanner ? (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!canSingleBanner}
              onClick={() => handleBannerClick(1)}
              className="pixel-btn py-2.5 px-3 rounded-xl bg-slate-100 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <span>Summon ×1</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num inline-flex items-center gap-0.5">
                {useKeysMode ? (
                  `${activeBanner.singleKeys} Key`
                ) : (
                  <>
                    <ResourceSprite kind="gold" size={10} interactive={false} />
                    <span>{formatCompact(activeBanner.singleGold)}</span>
                  </>
                )}
              </span>
            </button>
            <button
              type="button"
              disabled={!canTenBanner}
              onClick={() => handleBannerClick(10)}
              className="pixel-btn py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <span>Summon ×10</span>
              <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num inline-flex items-center gap-0.5">
                {useKeysMode ? (
                  `${activeBanner.tenKeys} Keys`
                ) : (
                  <>
                    <ResourceSprite kind="gold" size={10} interactive={false} />
                    <span>{formatCompact(activeBanner.tenGold)}</span>
                  </>
                )}
              </span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-300 flex items-center gap-1.5">
            <PixelLockIcon size={14} />
            <span>Break the Siege of Valenport to unlock Limited Banners</span>
          </div>
        )}
      </div>

      {/* FORTUNE CHESTS (SPOILER-FREE: ONLY UNLOCKED CHESTS ARE SHOWN) */}
      <div className={`rounded-2xl bg-gradient-to-b ${chestCfg.gradientClass} border-2 border-[#0B0E14] pixel-panel p-4 flex flex-col gap-3.5`}>
        {unlockedChestIds.length > 1 && (
          <div
            className={`grid gap-2 ${
              unlockedChestIds.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
            }`}
          >
            {unlockedChestIds.map((tid) => {
              const c = FORTUNE_CHEST_TIERS[tid];
              const active = selectedChest === tid;
              return (
                <button
                  key={tid}
                  type="button"
                  onClick={() => setSelectedChest(tid)}
                  className={`py-2 px-2.5 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                    active
                      ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                      : 'bg-[#1B2230] border-slate-700 text-slate-200 hover:border-amber-400/60'
                  }`}
                >
                  <PixelChestIcon tier={tid} size={16} />
                  <span className="truncate">{c.name.replace(' Chest', '')}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <PixelChestIcon tier={selectedChest} size={22} />
              <h3 className="text-sm sm:text-base font-extrabold font-pixel text-amber-200">
                {chestCfg.name}
              </h3>
              {prologueCleared && (
                <span className="px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/50 text-[10px] font-mono-num font-bold text-amber-300">
                  Patronage Lv.{chestLevel} ({chestXp}/{xpForNextChestLv})
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {prologueCleared
                ? `${chestCfg.subtitle} · ${chestCfg.jackpotInterval - jackpotProgress} pulls to Jackpot`
                : 'Break the Siege of Valenport to open the Fortune Chest!'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setFastSkip((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1 transition ${
                fastSkip
                  ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                  : 'bg-[#0B0E14]/85 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <PixelFastBolt size={12} />
              <span>{fastSkip ? 'Skip ON' : 'Fast Skip'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenOddsModal}
              className="px-2.5 py-1.5 rounded-xl bg-[#0B0E14]/85 border border-sky-400/50 hover:border-sky-300 text-sky-200 text-[11px] font-extrabold inline-flex items-center gap-1.5 transition"
            >
              <PixelOddsScroll size={14} />
              <span>Odds</span>
            </button>
          </div>
        </div>

        <div className="w-full max-w-[440px] mx-auto aspect-[280/128] rounded-xl overflow-hidden border-2 border-[#0B0E14] shadow-inner bg-[#1A110B]">
          <PixelSanctuaryStage mode="chest" burstSignal={chestBurst} />
        </div>

        {prologueCleared && onOpenFortuneChest ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                disabled={!canSingleChest}
                onClick={() => handleChestClick(1)}
                className="pixel-btn py-2.5 px-2 rounded-xl bg-slate-100 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <span>Open ×1</span>
                <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num inline-flex items-center gap-0.5">
                  {useKeysMode ? (
                    `${chestCfg.keyCostSingle}K`
                  ) : (
                    <>
                      <ResourceSprite kind="gold" size={10} interactive={false} />
                      <span>{formatCompact(chestCfg.singleGold)}</span>
                    </>
                  )}
                </span>
              </button>

              <button
                type="button"
                disabled={!canTenChest}
                onClick={() => handleChestClick(10)}
                className="pixel-btn py-2.5 px-2 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 disabled:opacity-40"
              >
                <span>Open ×10</span>
                <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] text-amber-300 text-[10px] font-mono-num inline-flex items-center gap-0.5">
                  {useKeysMode ? (
                    `${chestCfg.keyCostTen}K`
                  ) : (
                    <>
                      <ResourceSprite kind="gold" size={10} interactive={false} />
                      <span>{formatCompact(chestCfg.tenGold)}</span>
                    </>
                  )}
                </span>
              </button>

              <select
                value={autoChestStop}
                onChange={(e) =>
                  setAutoChestStop(e.target.value as 'none' | 'epic' | 'legendary' | 'mythic')
                }
                aria-label="Auto chest stop filter"
                className="px-2 py-2.5 rounded-xl bg-[#0D111A] border border-slate-700 text-[11px] font-bold text-slate-200"
              >
                {stopFilterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={!canTenChest && !autoRollChest}
                onClick={() => setAutoRollChest((v) => !v)}
                className={`pixel-btn py-2.5 px-2 rounded-xl border-2 border-[#0B0E14] text-xs font-extrabold flex items-center justify-center gap-1.5 ${
                  autoRollChest
                    ? 'bg-rose-500 text-white'
                    : 'bg-[#B9D86A] text-[#0B0E14] disabled:opacity-40'
                }`}
              >
                <PixelAutoRepeat size={14} spinning={autoRollChest} />
                <span>{autoRollChest ? 'Stop' : 'Auto ×10'}</span>
              </button>
            </div>

            {chestResults && (
              <div className="rounded-xl bg-[#0D111A] border-2 border-amber-400/60 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-extrabold font-pixel text-amber-300">
                    {chestResultLabel} ({chestResults.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setChestResults(null)}
                    className="text-xs font-bold text-slate-400 hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {chestResults.map(renderResultCard)}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5 flex items-center justify-between gap-2.5 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <PixelCrownRelic size={18} />
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold font-pixel text-amber-200">
                    Continent Relic Vault
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono-num flex items-center gap-1 flex-wrap">
                    <span>Unlocked {Object.values(state.relics ?? {}).filter((v) => v > 0).length} Relics ·</span>
                    <span className="inline-flex items-center gap-1 text-amber-200 font-bold">
                      <ResourceSprite kind="relicDust" size={11} interactive={false} />
                      <span>{state.relicDust ?? 0} Dust</span>
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenRelicsTab}
                className="pixel-btn px-3 py-1.5 rounded-xl bg-rose-500 border border-[#0B0E14] text-white text-[11px] font-extrabold whitespace-nowrap"
              >
                Open Relics →
              </button>
            </div>
          </>
        ) : (
          <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 flex items-center justify-center gap-2 text-xs text-slate-400">
            <PixelLockIcon size={14} />
            <span>Break the Siege of Valenport to access</span>
          </div>
        )}
      </div>
    </div>
  );
};
