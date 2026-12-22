import React, { useEffect, useState } from 'react';
import {
  PixelCloseGlyph,
  PixelIcon,
  PixelQuestionGlyph,
} from './PixelGuideButton';
import {
  WORLD_LEVEL_ORDER,
  getWorldLevelDisplay,
  getWorldLevelTierMeta,
  type WorldLevelTier,
} from '../data/worldLevelData';
import { sound } from '../utils/sound';

interface WorldLevelCrestProps {
  tier: WorldLevelTier;
  roman: string;
  size?: number;
}

const TIER_PALETTE: Record<
  WorldLevelTier,
  { outer: string; inner: string; core: string; glow: string; rim: string; text: string }
> = {
  1: {
    outer: '#0ea5e9',
    inner: '#0c4a6e',
    core: '#38bdf8',
    glow: 'rgba(56,189,248,0.45)',
    rim: '#bae6fd',
    text: '#f0f9ff',
  },
  2: {
    outer: '#06b6d4',
    inner: '#164e63',
    core: '#22d3ee',
    glow: 'rgba(34,211,238,0.5)',
    rim: '#a5f3fc',
    text: '#ecfeff',
  },
  3: {
    outer: '#f59e0b',
    inner: '#78350f',
    core: '#fbbf24',
    glow: 'rgba(245,158,11,0.5)',
    rim: '#fde68a',
    text: '#fffbeb',
  },
  4: {
    outer: '#f97316',
    inner: '#7c2d12',
    core: '#fb923c',
    glow: 'rgba(249,115,22,0.55)',
    rim: '#fed7aa',
    text: '#fff7ed',
  },
  5: {
    outer: '#8b5cf6',
    inner: '#4c1d95',
    core: '#a78bfa',
    glow: 'rgba(167,139,250,0.55)',
    rim: '#ddd6fe',
    text: '#f5f3ff',
  },
  6: {
    outer: '#e11d48',
    inner: '#881337',
    core: '#fb7185',
    glow: 'rgba(244,63,94,0.6)',
    rim: '#fecdd3',
    text: '#fff1f2',
  },
};

/**
 * Grand layered heraldic SVG crest for World Level Tiers I–VI.
 * Distinct silhouette flourishes escalate from Tier I up to Tier VI.
 */
export const WorldLevelCrest: React.FC<WorldLevelCrestProps> = ({
  tier,
  roman,
  size = 44,
}) => {
  const pal = TIER_PALETTE[tier];
  const gradId = `wl-crest-grad-${tier}-${size}`;
  const rimId = `wl-crest-rim-${tier}-${size}`;
  const glowStyle = { filter: `drop-shadow(0 0 8px ${pal.glow})` };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      style={glowStyle}
      className="shrink-0 select-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gradId} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={pal.core} />
          <stop offset="55%" stopColor={pal.outer} />
          <stop offset="100%" stopColor={pal.inner} />
        </radialGradient>
        <linearGradient id={rimId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={pal.rim} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="100%" stopColor={pal.outer} />
        </linearGradient>
      </defs>

      {/* Outer radiant halo / wings escalating with tier */}
      {tier >= 5 && (
        <path
          d="M6 26 L18 18 L14 34 L22 44 L8 38 Z M58 26 L46 18 L50 34 L42 44 L56 38 Z"
          fill={pal.outer}
          stroke={pal.rim}
          strokeWidth="1.2"
          opacity="0.92"
        />
      )}
      {tier >= 3 && (
        <polygon
          points="32,2 38,14 50,12 46,24 58,32 46,40 50,52 38,50 32,62 26,50 14,52 18,40 6,32 18,24 14,12 26,14"
          fill={pal.inner}
          stroke={pal.rim}
          strokeWidth="1.3"
          opacity="0.9"
        />
      )}
      {tier >= 2 && tier < 5 && (
        <path
          d="M32 4 L36 12 L28 12 Z M32 60 L36 52 L28 52 Z M4 32 L12 28 L12 36 Z M60 32 L52 28 L52 36 Z"
          fill={pal.rim}
          opacity="0.9"
        />
      )}

      {/* Crown spikes for Tier IV–VI */}
      {tier >= 4 && (
        <path
          d="M20 14 L24 4 L32 11 L40 4 L44 14 Z"
          fill={tier === 6 ? '#fde047' : pal.rim}
          stroke="#0B0E14"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      )}

      {/* Main heraldic octagon shield */}
      <polygon
        points="32,10 49,17 54,32 47,48 32,56 17,48 10,32 15,17"
        fill={`url(#${gradId})`}
        stroke="#0B0E14"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Metallic inner bevel */}
      <polygon
        points="32,13.5 46,19.5 50.5,32 44.5,45.5 32,52.5 19.5,45.5 13.5,32 18,19.5"
        fill="none"
        stroke={`url(#${rimId})`}
        strokeWidth="1.8"
        strokeLinejoin="round"
        opacity="0.95"
      />

      {/* Inner jewel recess */}
      <circle
        cx="32"
        cy="32.5"
        r="14"
        fill={pal.inner}
        fillOpacity="0.65"
        stroke={pal.rim}
        strokeWidth="1.1"
        strokeOpacity="0.7"
      />

      {/* Subtle corner gems for Tier VI */}
      {tier === 6 && (
        <>
          <circle cx="32" cy="14" r="2.2" fill="#fde047" stroke="#0B0E14" strokeWidth="1" />
          <circle cx="15.5" cy="32" r="2" fill="#fde047" stroke="#0B0E14" strokeWidth="1" />
          <circle cx="48.5" cy="32" r="2" fill="#fde047" stroke="#0B0E14" strokeWidth="1" />
        </>
      )}

      {/* Roman numeral */}
      <text
        x="32"
        y="38.5"
        textAnchor="middle"
        fill={pal.text}
        fontSize={roman.length >= 3 ? '15' : roman.length === 2 ? '17' : '19'}
        fontWeight="900"
        fontFamily="Georgia, serif"
        stroke="#0B0E14"
        strokeWidth="3"
        paintOrder="stroke fill"
        letterSpacing="0.5"
      >
        {roman}
      </text>
    </svg>
  );
};

interface WorldLevelBadgeProps {
  heroLevel: number;
  worldLevelOffset?: number;
  onToggleWorldLevel?: () => void;
}

export const WorldLevelBadge: React.FC<WorldLevelBadgeProps> = ({
  heroLevel,
  worldLevelOffset = 0,
  onToggleWorldLevel,
}) => {
  const [infoOpen, setInfoOpen] = useState(false);
  const info = getWorldLevelDisplay(heroLevel, worldLevelOffset);
  const pal = TIER_PALETTE[info.tier];

  useEffect(() => {
    if (!infoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInfoOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [infoOpen]);

  return (
    <>
      <div
        className="px-2.5 py-1.5 rounded-none bg-[#0D121B]/95 border-[3px] text-white flex items-center gap-2"
        style={{
          borderColor: pal.outer,
          boxShadow: `4px 4px 0 #000000, inset 0 0 0 1px rgba(255,255,255,0.14)`,
        }}
      >
        <WorldLevelCrest tier={info.tier} roman={info.roman} size={42} />

        <div className="min-w-0 leading-tight flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] sm:text-xs font-extrabold font-pixel tracking-wide text-slate-50 whitespace-nowrap">
              World Level {info.tier}
            </span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setInfoOpen(true);
              }}
              aria-label="About World Level System"
              title="About World Level"
              className="w-5 h-5 rounded-none bg-[#1B2436] hover:bg-[#27344E] border-2 border-[#0B0E14] text-slate-100 inline-flex items-center justify-center shrink-0 shadow-[2px_2px_0_#0B0E14,inset_1px_1px_0_rgba(255,255,255,0.22)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_#0B0E14] transition-colors cursor-pointer"
            >
              <PixelQuestionGlyph size={9} color={pal.rim} />
            </button>
          </div>
          <div className="text-[10px] text-slate-400 font-mono-num whitespace-nowrap mt-0.5">
            {info.levelRange}
            {info.isLowered ? ' · Lowered' : ''}
          </div>
          {info.canLower && onToggleWorldLevel && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onToggleWorldLevel();
              }}
              className="mt-1 px-1.5 py-0.5 rounded-none bg-[#1B2436] hover:bg-[#27344E] border-2 border-[#0B0E14] shadow-[2px_2px_0_#000,inset_1px_1px_0_rgba(255,255,255,0.16)] text-[9px] font-bold font-pixel text-slate-100 transition-colors inline-flex items-center gap-1 cursor-pointer"
              title={
                info.isLowered
                  ? `Restore World Level ${info.maxTier}`
                  : `Lower World Level to ${info.maxTier - 1}`
              }
            >
              {info.isLowered ? `↑ WL ${info.maxTier}` : `↓ WL ${info.maxTier - 1}`}
            </button>
          )}
        </div>
      </div>

      {infoOpen && (
        <div
          className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setInfoOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="World Level System Guide"
        >
          <div
            className="w-full max-w-md rounded-none bg-[#101622] border-[3px] border-[#0B0E14] shadow-[6px_6px_0_#000000,inset_0_0_0_2px_rgba(255,255,255,0.08)] overflow-hidden text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="px-4 py-3 bg-[#0B0F18] border-b-[3px] border-[#0B0E14] flex items-center justify-between gap-3"
              style={{ boxShadow: `inset 0 -2px 0 ${pal.outer}88` }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <WorldLevelCrest tier={info.tier} roman={info.roman} size={38} />
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold font-pixel text-white tracking-wide">
                    World Level System
                  </h2>
                  <p className="text-[10px] font-pixel text-slate-400">
                    Current: World Level {info.tier} ({info.levelRange})
                    {info.isLowered ? ' · Lowered' : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="w-7 h-7 rounded-none bg-[#1E2738] hover:bg-[#2C3952] border-2 border-[#0B0E14] inline-flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000] cursor-pointer"
                aria-label="Close World Level guide"
              >
                <PixelCloseGlyph size={10} color="#e2e8f0" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto">
              <p className="text-xs font-pixel text-slate-200 leading-relaxed">
                Your <strong className="text-white">World Level</strong> rises automatically as
                your hero grows stronger, keeping battles, raids, and earlier continents like
                Pelagos engaging instead of trivial.
              </p>

              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="flex items-start gap-2.5 p-2.5 rounded-none bg-[#0B101A] border-2 border-[#253147] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
                  <div className="w-6 h-6 rounded-none bg-[#151D2D] border-2 border-[#0B0E14] flex items-center justify-center shrink-0 mt-0.5">
                    <PixelIcon kind="sword" color="#fb7185" size={14} />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold font-pixel text-white tracking-wide">
                      Dynamic Challenge
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                      Enemies across Story Mode, older regions, Mercenaries, and Faction Wars adapt
                      to your World Level tier. Higher Mercenary Seals remain even fiercer than lower
                      ones. Solo Towers, Gear Dungeons, and Chaos Ascent use their own fixed or
                      selected difficulties instead.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-none bg-[#0B101A] border-2 border-[#253147] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
                  <div className="w-6 h-6 rounded-none bg-[#151D2D] border-2 border-[#0B0E14] flex items-center justify-center shrink-0 mt-0.5">
                    <PixelIcon kind="star" color="#fcd34d" size={14} />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold font-pixel text-white tracking-wide">
                      Greater Spoils
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                      Higher World Levels yield richer Gold, Experience, and Star Shards across
                      victories so revisiting past lands stays worthwhile.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-none bg-[#0B101A] border-2 border-[#253147] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
                  <div className="w-6 h-6 rounded-none bg-[#151D2D] border-2 border-[#0B0E14] flex items-center justify-center shrink-0 mt-0.5">
                    <PixelIcon kind="shield" color="#38bdf8" size={14} />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold font-pixel text-white tracking-wide">
                      Optional Tier Step-Down
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                      Once you reach World Level 2 or higher, you may lower your active World Level
                      by one tier at any time using the <span className="text-white font-bold font-pixel">↓ WL</span> button, and restore it whenever you are ready.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 rounded-none bg-[#0B101A] border-2 border-[#253147] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]">
                  <div className="w-6 h-6 rounded-none bg-[#151D2D] border-2 border-[#0B0E14] flex items-center justify-center shrink-0 mt-0.5">
                    <PixelIcon kind="users" color="#34d399" size={14} />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold font-pixel text-white tracking-wide">
                      Solo &amp; Squad Play
                    </div>
                    <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                      Towers are pure solo trials, while Gear Dungeons, Chaos Ascent, and Faction
                      Wars can be tackled solo or with 2–4 allies in Co-op.
                    </p>
                  </div>
                </div>
              </div>

              {/* Tier Ladder (strictly no multipliers or titles) */}
              <div className="pt-1">
                <div className="text-[10px] font-extrabold font-pixel uppercase tracking-wider text-slate-400 mb-2">
                  World Level Tiers
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {WORLD_LEVEL_ORDER.map((t) => {
                    const meta = getWorldLevelTierMeta(t);
                    const isCurrent = meta.tier === info.tier;
                    const isUnlocked = meta.tier <= info.maxTier;
                    return (
                      <div
                        key={meta.tier}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-none border-2 ${
                          isCurrent
                            ? 'bg-[#1A2438] border-white/80 shadow-[2px_2px_0_#000]'
                            : isUnlocked
                            ? 'bg-[#0B101A] border-[#2C3A52]'
                            : 'bg-[#070A10] border-[#1A2233] opacity-60'
                        }`}
                      >
                        <WorldLevelCrest tier={meta.tier} roman={meta.roman} size={30} />
                        <div className="min-w-0 leading-tight">
                          <div className="text-[11px] font-extrabold font-pixel text-slate-100">
                            World Level {meta.tier}
                          </div>
                          <div className="text-[9px] text-slate-400 font-mono-num truncate">
                            {meta.levelRange}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-4 py-2.5 bg-[#0B0F18] border-t-[3px] border-[#0B0E14] flex justify-end">
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="pixel-btn px-4 py-1.5 rounded-none bg-[#23304A] hover:bg-[#314264] border-2 border-[#0B0E14] text-xs font-extrabold font-pixel text-white shadow-[2px_2px_0_#000,inset_1px_1px_0_rgba(255,255,255,0.2)] cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
