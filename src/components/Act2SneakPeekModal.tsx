import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Act2UnlockStatus } from '../data/gameData';
import { COMPANION_NAME } from '../data/storyData';
import { formatCompact } from '../utils/format';
import { FactionLogo } from './FactionLogo';
import { CompanionSprite } from './GameArt';
import {
  ContinentCrestLogo,
  GuideFeatureLogo,
  PixelBrochureCompass,
  PixelCheckCrest,
  PixelLockCrest,
  PixelRankCrest,
  PixelWaxSeal,
} from './PixelGuideLogos';
import { ResourceLogo } from './ResourceArt';
import { UnitLogo } from './TroopArt';

interface Act2SneakPeekModalProps {
  onClose: () => void;
  unlockStatus?: Act2UnlockStatus;
}

interface Act2FeatureCard {
  id: string;
  stopNo: string;
  badge: string;
  title: string;
  desc: string;
  accentBorder: string;
  accentText: string;
  stampBg: string;
  icon: React.ReactNode;
}

const ACT2_FEATURE_CARDS: Act2FeatureCard[] = [
  {
    id: 'terravora_continent',
    stopNo: '01',
    badge: 'ACT II · FRONTIER',
    title: 'Terravora Canyons',
    desc: 'Cross the eastern storm-wall into sun-baked red-rock mesas, fortified war camps, and the Sunforge frontier.',
    accentBorder: 'border-[#B45309]/60',
    accentText: 'text-[#9A3412]',
    stampBg: 'bg-[#D97706]/12',
    icon: <FactionLogo factionId="terravora" size={26} />,
  },
  {
    id: 'class_ascension',
    stopNo: '02',
    badge: 'HERO · ASCENSION',
    title: 'Class Ascension',
    desc: 'Advance your calling into specialized Ascended Classes with unique combat passives and skills.',
    accentBorder: 'border-[#0E7490]/55',
    accentText: 'text-[#0E5A6F]',
    stampBg: 'bg-[#0E7490]/10',
    icon: <GuideFeatureLogo featureId="class_ascension" size={24} />,
  },
  {
    id: 'three_dungeons',
    stopNo: '03',
    badge: 'TRIALS · VAULTS',
    title: 'Ancient Strongholds',
    desc: 'Clear Terravora dungeons (Sun-Stone Pyramid, Jade Fault Sanctum, Obsidian Sunforge Core) to earn Mythic Lv.60–75 gear drops and Sunforge Relics.',
    accentBorder: 'border-[#047857]/55',
    accentText: 'text-[#065F46]',
    stampBg: 'bg-[#047857]/10',
    icon: <ResourceLogo kind="sunforgeRelic" size={26} />,
  },
  {
    id: 'mythic_gear',
    stopNo: '04',
    badge: 'GEAR · MYTHIC',
    title: 'Mythic Gear & Sets',
    desc: 'Earn Mythic Lv.60 (Astral-Geode / Slag-Monarch) & Lv.75 (Helion Eclipse / Solkar Colossus) drops from clearing dungeons, with 2pc/4pc set bonuses and Lockstones.',
    accentBorder: 'border-[#7E22CE]/55',
    accentText: 'text-[#6B21A8]',
    stampBg: 'bg-[#7E22CE]/10',
    icon: <ResourceLogo kind="lockstone" size={26} />,
  },
  {
    id: 'deep_mines',
    stopNo: '05',
    badge: 'ENDURANCE · MINES',
    title: 'The Deep Mines',
    desc: 'Descend floor by floor beneath Terravora for rare ores, Floor Blessings, and deep-earth bosses.',
    accentBorder: 'border-[#C2410C]/60',
    accentText: 'text-[#9A3412]',
    stampBg: 'bg-[#EA580C]/10',
    icon: <GuideFeatureLogo featureId="deep_mines" size={24} />,
  },
  {
    id: 'tier2_troops',
    stopNo: '06',
    badge: 'ARMY · WARBAND',
    title: 'Tier 2 Promotions',
    desc: 'Promote veteran T2 units to hold larger Faction Wars and multiply your real Allied Troop Power.',
    accentBorder: 'border-[#0369A1]/55',
    accentText: 'text-[#075985]',
    stampBg: 'bg-[#0369A1]/10',
    icon: <UnitLogo unitId="cavalry" size={26} />,
  },
];

export const Act2SneakPeekModal: React.FC<Act2SneakPeekModalProps> = ({
  onClose,
  unlockStatus,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sealsMet = unlockStatus
    ? [
        unlockStatus.finaleCleared,
        unlockStatus.levelMet && unlockStatus.rankMet,
        unlockStatus.powerMet,
      ].filter(Boolean).length
    : 0;

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/80 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl bg-[#EFE0BE] border-2 border-[#0B0E14] pixel-panel text-[#1E130B] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brochure Top Cartography Ribbon */}
        <div className="px-3 sm:px-4 py-1.5 bg-[#312E81] text-[#E0E7FF] border-b-2 border-[#0B0E14] flex items-center justify-between gap-2 text-[9px] sm:text-[10px] font-extrabold font-pixel tracking-wider uppercase shrink-0">
          <span className="inline-flex items-center gap-1.5 truncate">
            <PixelBrochureCompass size={14} />
            <span className="truncate">
              Eastern Horizon Expedition Gazette · Travel Preview
            </span>
          </span>
          <span className="shrink-0 opacity-90">BEYOND THE STORM-WALL</span>
        </div>

        {/* Brochure Masthead Header */}
        <div className="px-4 py-3 bg-gradient-to-r from-[#E6CFA5] via-[#F4E6C8] to-[#DDD5E8] border-b-2 border-[#2B1D12] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <ContinentCrestLogo continent="horizon" size={44} />
            <div className="min-w-0">
              <div className="text-[9px] sm:text-[10px] font-extrabold font-pixel text-[#9A3412] uppercase tracking-wider">
                Advance Expedition Pamphlet · Act II Preview
              </div>
              <h2 className="text-sm sm:text-lg font-extrabold font-pixel text-[#1B110A] leading-tight">
                Eastern Horizon · Travel Guide
              </h2>
              <p className="text-[10px] sm:text-[11px] text-[#543924] font-semibold">
                Charting Terravora’s red-rock mesas, Deep Mines &amp; Sunforged strongholds
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex flex-col items-center">
              <PixelWaxSeal
                tone={sealsMet === 3 ? 'emerald' : 'indigo'}
                status={sealsMet === 3 ? 'stamped' : 'locked'}
                size={30}
              />
              <span className="text-[7px] font-extrabold font-pixel uppercase tracking-wider text-[#4338CA] mt-0.5">
                {sealsMet === 3 ? 'PASS CLEARED' : 'SEALED ROUTE'}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Eastern Horizon Guide"
              className="w-8 h-8 rounded-lg bg-[#2B1D12] border border-[#0B0E14] flex items-center justify-center text-[#FDE68A] hover:bg-[#3E2A1A] shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Companion Postcard Note */}
        <div className="px-4 py-2.5 bg-[#E8D5AF] border-b-2 border-dashed border-[#8C6D46]/65 flex items-center gap-3 shrink-0">
          <div className="w-11 h-11 rounded-lg bg-[#161B26] border-2 border-[#2B1D12] flex items-center justify-center shrink-0">
            <CompanionSprite size={38} lanternTone="amber" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[9px] font-extrabold font-pixel uppercase tracking-wider text-[#6B4423]">
              SCOUT’S POSTCARD · FROM {COMPANION_NAME}
            </div>
            <p className="text-xs text-[#2B1D12] leading-relaxed font-medium">
              “Beyond the eastern storm-wall wait red-rock canyons, fortified mesas, and ancient forges
              buried beneath the stone. Break all three Passage Seals to cross the strait!”
            </p>
          </div>
        </div>

        {/* Scrollable Travel Brochure Spread + Passport Visa Stamps */}
        <div className="p-3.5 overflow-y-auto space-y-3 bg-[#EFE0BE]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-3">
            {ACT2_FEATURE_CARDS.map((feat, idx) => (
              <div
                key={feat.id}
                className={`rounded-xl bg-[#FAF1DA] border-2 ${feat.accentBorder} p-2.5 sm:p-3 flex flex-col gap-1.5 shadow-[0_2px_0_rgba(43,29,18,0.18)] ${
                  idx % 2 === 0 ? 'sm:mr-0.5' : 'sm:ml-0.5'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 pb-1.5 border-b border-dashed border-[#8C6D46]/40">
                  <div className="w-9 h-9 rounded-lg bg-[#161B26] border-2 border-[#2B1D12] flex items-center justify-center shrink-0">
                    {feat.icon}
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`inline-block text-[8px] font-extrabold font-pixel px-1.5 py-0.5 rounded border border-current/25 ${feat.stampBg} ${feat.accentText}`}
                    >
                      STOP {feat.stopNo} · {feat.badge}
                    </span>
                    <h3 className="text-xs font-extrabold text-[#1E130B] leading-snug break-words mt-0.5">
                      {feat.title}
                    </h3>
                  </div>
                </div>
                <p className="text-[11px] text-[#3F2A1A] leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>

          {unlockStatus && (
            <div className="rounded-xl bg-[#E6D1A7] border-2 border-[#5C3D24] p-3 space-y-2 shadow-inner">
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold font-pixel uppercase tracking-wider text-[#7C2D12]">
                <span className="inline-flex items-center gap-1.5">
                  <PixelBrochureCompass size={15} />
                  <span>Passage Seals · Strait Visa Checklist</span>
                </span>
                <span className="font-mono-num px-2 py-0.5 rounded bg-[#2B1D12] text-[#FDE68A]">
                  {sealsMet}/3 STAMPED
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                <div
                  className={`rounded-lg p-2.5 border-2 flex items-center justify-between gap-2 ${
                    unlockStatus.finaleCleared
                      ? 'bg-[#DCFCE7] border-[#059669] text-[#064E3B]'
                      : 'bg-[#FAF1DA] border-[#8C6D46]/60 text-[#3F2A1A]'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-extrabold font-pixel">Pelagos Finale</div>
                    <div className="text-[10px] opacity-80">Conquer Pelagos</div>
                  </div>
                  {unlockStatus.finaleCleared ? (
                    <PixelCheckCrest size={18} />
                  ) : (
                    <GuideFeatureLogo featureId="directory" size={18} />
                  )}
                </div>

                <div
                  className={`rounded-lg p-2.5 border-2 flex items-center justify-between gap-2 ${
                    unlockStatus.levelMet && unlockStatus.rankMet
                      ? 'bg-[#DCFCE7] border-[#059669] text-[#064E3B]'
                      : 'bg-[#FAF1DA] border-[#8C6D46]/60 text-[#3F2A1A]'
                  }`}
                >
                  <div>
                    <div className="text-[10px] font-extrabold font-pixel">
                      Lv.{unlockStatus.heroLevel}/{unlockStatus.requiredLevel}
                    </div>
                    <div className="text-[10px] opacity-80">{unlockStatus.requiredRankName}</div>
                  </div>
                  {unlockStatus.levelMet && unlockStatus.rankMet ? (
                    <PixelCheckCrest size={18} />
                  ) : (
                    <PixelRankCrest size={18} />
                  )}
                </div>

                <div
                  className={`rounded-lg p-2.5 border-2 space-y-1 ${
                    unlockStatus.powerMet
                      ? 'bg-[#DCFCE7] border-[#059669] text-[#064E3B]'
                      : 'bg-[#FAF1DA] border-[#8C6D46]/60 text-[#3F2A1A]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold font-pixel font-mono-num">
                      {formatCompact(unlockStatus.heroPower)}/{formatCompact(unlockStatus.requiredPower)}
                    </span>
                    {unlockStatus.powerMet ? (
                      <PixelCheckCrest size={18} />
                    ) : (
                      <ContinentCrestLogo continent="terravora" size={18} framed={false} />
                    )}
                  </div>
                  <div className="h-1.5 rounded bg-[#2B1D12]/20 overflow-hidden">
                    <div
                      className="h-full bg-[#D97706] transition-all"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.round(
                            (unlockStatus.heroPower / Math.max(1, unlockStatus.requiredPower)) * 100
                          )
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Brochure Back-Cover Footer */}
        <div className="px-4 py-2.5 bg-[#E2CCA2] border-t-2 border-[#2B1D12] flex items-center justify-between gap-3 shrink-0 flex-wrap">
          <div className="flex items-center gap-2 text-[11px] text-[#3F2A1A] font-bold">
            {sealsMet === 3 ? (
              <PixelCheckCrest size={16} />
            ) : (
              <PixelLockCrest size={16} />
            )}
            <span>
              {sealsMet === 3
                ? 'All passage stamps verified. Ready to cross!'
                : 'Stamp all three Passage Seals to pierce the Eastern Storm-Wall.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn px-4 py-2 rounded-xl bg-amber-400 hover:brightness-105 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-pixel whitespace-nowrap inline-flex items-center gap-1.5"
          >
            <ContinentCrestLogo continent="horizon" size={16} framed={false} />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};
