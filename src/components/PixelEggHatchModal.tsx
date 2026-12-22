import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { FAMILIARS } from '../data/gameData';
import { FAMILIAR_TRAIT_MAP, TRAIT_TIER_STYLES } from '../data/gachaOverhaulData';
import { FamiliarSprite } from './GameArt';
import { ResourceKind, ResourceSprite } from './ResourceArt';
import { PixelTraitDice } from './PixelGachaLogos';
import { sound } from '../utils/sound';
import type { FamiliarEggResult } from './SanctuaryView';

type HatchPhase = 'drop' | 'wobble' | 'crack1' | 'crack2' | 'burst' | 'reveal';

interface EggPalette {
  base: string;
  shade: string;
  hi: string;
  spot: string;
  glow: string;
  shellInner: string;
}

const ELEMENT_PALETTES: Record<string, EggPalette> = {
  Astral: {
    base: '#818CF8',
    shade: '#4338CA',
    hi: '#E0E7FF',
    spot: '#FDE047',
    glow: '#A5B4FC',
    shellInner: '#FEF3C7',
  },
  Ember: {
    base: '#FB923C',
    shade: '#C2410C',
    hi: '#FFEDD5',
    spot: '#FEF08A',
    glow: '#FDBA74',
    shellInner: '#FEF9C3',
  },
  Verdant: {
    base: '#34D399',
    shade: '#047857',
    hi: '#D1FAE5',
    spot: '#FDE68A',
    glow: '#6EE7B7',
    shellInner: '#ECFDF5',
  },
  Gale: {
    base: '#38BDF8',
    shade: '#0369A1',
    hi: '#E0F2FE',
    spot: '#BAE6FD',
    glow: '#7DD3FC',
    shellInner: '#F0F9FF',
  },
  Void: {
    base: '#C084FC',
    shade: '#6B21A8',
    hi: '#F3E8FF',
    spot: '#F472B6',
    glow: '#D8B4FE',
    shellInner: '#FAE8FF',
  },
};

function getEggPalette(result: FamiliarEggResult): EggPalette {
  if (result.kind === 'familiar' && result.familiarId) {
    const fam = FAMILIARS.find((f) => f.id === result.familiarId);
    if (fam) {
      if (fam.combatElement === 'Void') return ELEMENT_PALETTES.Void;
      if (fam.element === 'Ember') return ELEMENT_PALETTES.Ember;
      if (fam.element === 'Verdant') return ELEMENT_PALETTES.Verdant;
      if (fam.element === 'Gale') return ELEMENT_PALETTES.Gale;
      return ELEMENT_PALETTES.Astral;
    }
    return ELEMENT_PALETTES.Astral;
  }
  if (result.kind === 'spiritDew') {
    return {
      base: '#22D3EE',
      shade: '#0E7490',
      hi: '#CFFAFE',
      spot: '#FFFFFF',
      glow: '#67E8F9',
      shellInner: '#ECFEFF',
    };
  }
  if (result.kind === 'soulFruit') {
    return {
      base: '#F472B6',
      shade: '#BE185D',
      hi: '#FCE7F3',
      spot: '#FDE047',
      glow: '#F9A8D4',
      shellInner: '#FDF2F8',
    };
  }
  if (result.kind === 'starShards') {
    return {
      base: '#FBBF24',
      shade: '#B45309',
      hi: '#FEF9C3',
      spot: '#FFFBEB',
      glow: '#FDE047',
      shellInner: '#FEF3C7',
    };
  }
  return {
    base: '#F59E0B',
    shade: '#92400E',
    hi: '#FEF3C7',
    spot: '#FDE047',
    glow: '#FBBF24',
    shellInner: '#FFFBEB',
  };
}

/**
 * Crisp 24x28 pixel-art egg SVG with stepped cracks, highlight, spots,
 * and split top/bottom halves for hatching bursts.
 */
const PixelEggArt: React.FC<{
  palette: EggPalette;
  phase: HatchPhase;
  size?: number;
  isSpecial?: boolean;
  frame?: number;
}> = ({ palette, phase, size = 84, isSpecial = false, frame = 0 }) => {
  const INK = '#0B0E14';
  const showCrack1 = phase === 'crack1' || phase === 'crack2';
  const showCrack2 = phase === 'crack2';
  const isBurst = phase === 'burst';
  const isReveal = phase === 'reveal';

  const rot =
    phase === 'wobble'
      ? frame % 4 === 0
        ? -8
        : frame % 4 === 2
        ? 8
        : 0
      : phase === 'crack1'
      ? frame % 2 === 0
        ? -11
        : 11
      : phase === 'crack2'
      ? frame % 2 === 0
        ? -14
        : 14
      : 0;

  const yOffset =
    phase === 'drop'
      ? frame === 0
        ? -26
        : frame === 1
        ? 4
        : 0
      : phase === 'wobble' || phase === 'crack1'
      ? frame % 2 === 0
        ? -2
        : 0
      : phase === 'crack2'
      ? frame % 2 === 0
        ? -4
        : 0
      : 0;

  const scaleX = phase === 'drop' && frame === 1 ? 1.12 : 1;
  const scaleY = phase === 'drop' && frame === 1 ? 0.88 : 1;

  if (isReveal) {
    // Broken bottom shell nest resting beneath hatched sprite
    return (
      <svg
        viewBox="0 0 24 12"
        width={size}
        height={Math.round(size * 0.5)}
        shapeRendering="crispEdges"
        className="pixelated select-none pointer-events-none"
      >
        <rect x="4" y="10" width="16" height="2" fill="rgba(0,0,0,0.45)" />
        {/* Inner shadow rim */}
        <rect x="4" y="2" width="16" height="3" fill={palette.shellInner} />
        {/* Jagged top teeth */}
        <rect x="3" y="1" width="2" height="2" fill={INK} />
        <rect x="5" y="2" width="2" height="2" fill={INK} />
        <rect x="7" y="1" width="2" height="2" fill={INK} />
        <rect x="9" y="2" width="2" height="2" fill={INK} />
        <rect x="11" y="1" width="2" height="2" fill={INK} />
        <rect x="13" y="2" width="2" height="2" fill={INK} />
        <rect x="15" y="1" width="2" height="2" fill={INK} />
        <rect x="17" y="2" width="2" height="2" fill={INK} />
        <rect x="19" y="1" width="2" height="2" fill={INK} />
        {/* Outer bowl */}
        <rect x="3" y="3" width="18" height="6" fill={INK} />
        <rect x="5" y="8" width="14" height="3" fill={INK} />
        <rect x="4" y="3" width="16" height="5" fill={palette.base} />
        <rect x="6" y="7" width="12" height="3" fill={palette.shade} />
        <rect x="12" y="3" width="8" height="5" fill={palette.shade} />
        <rect x="5" y="3" width="3" height="2" fill={palette.hi} />
        <rect x="8" y="5" width="2" height="2" fill={palette.spot} />
      </svg>
    );
  }

  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: size,
        height: Math.round(size * 1.17),
        transform: `translateY(${yOffset}px) rotate(${rot}deg) scale(${scaleX}, ${scaleY})`,
        transition: phase === 'drop' ? 'transform 120ms steps(3, end)' : 'transform 70ms steps(2, end)',
      }}
    >
      {/* Split flying shell halves during burst */}
      {isBurst ? (
        <svg
          viewBox="0 0 36 32"
          width={Math.round(size * 1.45)}
          height={Math.round(size * 1.3)}
          shapeRendering="crispEdges"
          className="pixelated overflow-visible"
        >
          {/* Bright core flash */}
          <rect x="12" y="8" width="12" height="12" fill="#FFFFFF" />
          <rect x="16" y="2" width="4" height="24" fill={palette.glow} />
          <rect x="6" y="12" width="24" height="4" fill={palette.glow} />
          {/* Flying top-left shell half */}
          <g transform="translate(-7, -9) rotate(-28 10 10)">
            <rect x="6" y="3" width="12" height="10" fill={INK} />
            <rect x="8" y="1" width="8" height="3" fill={INK} />
            <rect x="7" y="4" width="10" height="8" fill={palette.base} />
            <rect x="9" y="2" width="6" height="2" fill={palette.base} />
            <rect x="8" y="4" width="3" height="4" fill={palette.hi} />
            <rect x="7" y="11" width="10" height="2" fill={palette.shellInner} />
          </g>
          {/* Flying bottom-right shell half */}
          <g transform="translate(15, 7) rotate(24 10 10)">
            <rect x="4" y="6" width="14" height="9" fill={INK} />
            <rect x="6" y="14" width="10" height="3" fill={INK} />
            <rect x="5" y="7" width="12" height="7" fill={palette.shade} />
            <rect x="5" y="7" width="6" height="5" fill={palette.base} />
            <rect x="5" y="6" width="12" height="2" fill={palette.shellInner} />
          </g>
          {/* Pixel shell crumbs */}
          <rect x="2" y="6" width="3" height="3" fill={palette.base} />
          <rect x="30" y="5" width="3" height="3" fill={palette.hi} />
          <rect x="4" y="22" width="2" height="2" fill={palette.spot} />
          <rect x="31" y="21" width="3" height="3" fill={palette.spot} />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 28"
          width={size}
          height={Math.round(size * 1.17)}
          shapeRendering="crispEdges"
          className="pixelated"
        >
          {/* Ground shadow */}
          <rect x="5" y="25" width="14" height="3" fill="rgba(0,0,0,0.42)" />
          {/* Golden outer aura for special/familiar eggs */}
          {isSpecial && (phase === 'wobble' || showCrack1) && (
            <>
              <rect x="7" y="0" width="10" height="1" fill={palette.glow} opacity="0.85" />
              <rect x="2" y="10" width="1" height="10" fill={palette.glow} opacity="0.85" />
              <rect x="21" y="10" width="1" height="10" fill={palette.glow} opacity="0.85" />
            </>
          )}
          {/* Crisp stepped egg silhouette outline */}
          <rect x="9" y="1" width="6" height="2" fill={INK} />
          <rect x="7" y="3" width="10" height="2" fill={INK} />
          <rect x="5" y="5" width="14" height="4" fill={INK} />
          <rect x="4" y="9" width="16" height="5" fill={INK} />
          <rect x="3" y="14" width="18" height="7" fill={INK} />
          <rect x="4" y="21" width="16" height="3" fill={INK} />
          <rect x="6" y="24" width="12" height="2" fill={INK} />

          {/* Main shell fill */}
          <rect x="9" y="3" width="6" height="2" fill={palette.base} />
          <rect x="7" y="5" width="10" height="4" fill={palette.base} />
          <rect x="6" y="9" width="12" height="5" fill={palette.base} />
          <rect x="5" y="14" width="14" height="7" fill={palette.base} />
          <rect x="6" y="21" width="12" height="2" fill={palette.base} />
          <rect x="8" y="23" width="8" height="1" fill={palette.base} />

          {/* Right/bottom shading */}
          <rect x="14" y="7" width="3" height="2" fill={palette.shade} />
          <rect x="14" y="9" width="4" height="5" fill={palette.shade} />
          <rect x="14" y="14" width="5" height="7" fill={palette.shade} />
          <rect x="6" y="21" width="12" height="2" fill={palette.shade} />
          <rect x="8" y="23" width="8" height="1" fill={palette.shade} />
          <rect x="12" y="19" width="3" height="2" fill={palette.shade} />

          {/* Speckle spots */}
          <rect x="13" y="11" width="3" height="3" fill={palette.spot} />
          <rect x="7" y="16" width="3" height="3" fill={palette.spot} />
          <rect x="15" y="17" width="2" height="2" fill={palette.spot} />
          <rect x="10" y="6" width="2" height="2" fill={palette.spot} />

          {/* Specular pixel highlight */}
          <rect x="7" y="6" width="2" height="4" fill={palette.hi} />
          <rect x="6" y="9" width="2" height="3" fill={palette.hi} />
          <rect x="9" y="4" width="2" height="2" fill="#FFFFFF" />

          {/* Crack phase 1: jagged dark hairline */}
          {showCrack1 && (
            <>
              <rect x="10" y="10" width="2" height="2" fill={INK} />
              <rect x="12" y="12" width="2" height="2" fill={INK} />
              <rect x="10" y="14" width="2" height="2" fill={INK} />
              <rect x="12" y="16" width="2" height="2" fill={INK} />
            </>
          )}

          {/* Crack phase 2: wide glowing energy fissure */}
          {showCrack2 && (
            <>
              <rect x="5" y="12" width="3" height="2" fill={INK} />
              <rect x="7" y="13" width="3" height="2" fill="#FFFFFF" />
              <rect x="9" y="11" width="3" height="2" fill={INK} />
              <rect x="10" y="12" width="3" height="2" fill="#FFFFFF" />
              <rect x="12" y="13" width="4" height="2" fill={palette.glow} />
              <rect x="13" y="12" width="2" height="2" fill="#FFFFFF" />
              <rect x="15" y="13" width="4" height="2" fill={INK} />
              <rect x="14" y="14" width="3" height="2" fill="#FFFFFF" />
              <rect x="8" y="15" width="3" height="2" fill={INK} />
              <rect x="11" y="15" width="3" height="2" fill="#FEF08A" />
              <rect x="10" y="17" width="3" height="2" fill={INK} />
            </>
          )}
        </svg>
      )}
    </div>
  );
};

interface PixelEggHatchModalProps {
  results: FamiliarEggResult[];
  title?: string;
  onClose: () => void;
}

export const PixelEggHatchModal: React.FC<PixelEggHatchModalProps> = ({
  results,
  title,
  onClose,
}) => {
  const isMulti = results.length > 1;
  const [phase, setPhase] = useState<HatchPhase>('drop');
  const [frame, setFrame] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [revealedCount, setRevealedCount] = useState(0);
  const timersRef = useRef<number[]>([]);

  const hasBigReward = useMemo(
    () => results.some((r) => r.kind === 'familiar' || r.isGuaranteedPity || r.isNewFamiliar),
    [results]
  );

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const skipToReveal = () => {
    clearTimers();
    setPhase('reveal');
    setRevealedCount(results.length);
  };

  const replay = () => {
    clearTimers();
    setPhase('drop');
    setFrame(0);
    setRevealedCount(0);
    setRunKey((k) => k + 1);
  };

  // Stepped pixel animation clock (~11fps feel)
  useEffect(() => {
    if (phase === 'reveal') return;
    const id = window.setInterval(() => setFrame((f) => f + 1), 95);
    return () => window.clearInterval(id);
  }, [phase]);

  // Orchestrate drop -> wobble -> crack1 -> crack2 -> burst -> reveal
  useEffect(() => {
    clearTimers();
    const t = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    t(420, () => {
      setPhase('wobble');
      sound.playEggCrack(0.4);
    });
    t(1080, () => {
      setPhase('crack1');
      sound.playEggCrack(0.9);
    });
    t(1640, () => {
      setPhase('crack2');
      sound.playEggCrack(1.4);
    });
    t(2140, () => {
      setPhase('burst');
      sound.playEggHatch(hasBigReward);
    });
    if (isMulti) {
      t(2440, () => {
        setPhase('reveal');
        setRevealedCount(1);
      });
      results.forEach((_, idx) => {
        if (idx === 0) return;
        t(2440 + idx * 90, () => {
          setRevealedCount(idx + 1);
        });
      });
    } else {
      t(2480, () => {
        setPhase('reveal');
        setRevealedCount(1);
      });
    }

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runKey, results]);

  const single = results[0];
  const singlePalette = single ? getEggPalette(single) : ELEMENT_PALETTES.Astral;
  const singleTrait =
    single?.traitId && FAMILIAR_TRAIT_MAP[single.traitId]
      ? FAMILIAR_TRAIT_MAP[single.traitId]
      : null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (phase !== 'reveal') skipToReveal();
          else onClose();
        }
      }}
    >
      <div
        className={`relative w-full ${
          isMulti ? 'max-w-2xl' : 'max-w-md'
        } rounded-2xl border-4 border-[#0B0E14] bg-gradient-to-b from-[#0E221F] via-[#131D28] to-[#0E131D] shadow-2xl overflow-hidden pixel-panel`}
        onClick={() => {
          if (phase !== 'reveal') skipToReveal();
        }}
      >
        {/* Pixelated Forest Starry Header Band */}
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#0B1618] border-b-2 border-[#0B0E14]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span className="text-xs sm:text-sm font-extrabold font-pixel text-emerald-300 tracking-wide">
              {title ??
                (phase === 'reveal'
                  ? isMulti
                    ? `Spirit Eggs Hatched (${results.length})`
                    : 'Egg Hatched!'
                  : isMulti
                  ? `Hatching ${results.length} Spirit Eggs...`
                  : 'Spirit Egg Hatching...')}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {phase === 'reveal' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  replay();
                }}
                className="px-2 py-1 rounded-lg bg-[#162231] border border-slate-700 hover:border-emerald-400 text-[10px] font-bold text-slate-300 hover:text-emerald-200 inline-flex items-center gap-1 transition"
                title="Replay hatch animation"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Replay</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="w-7 h-7 rounded-lg bg-[#162231] border border-slate-700 hover:border-rose-400 text-slate-300 hover:text-white flex items-center justify-center transition"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Crisp burst white flash overlay */}
        {phase === 'burst' && (
          <div className="pointer-events-none absolute inset-0 z-20 bg-white/45 animate-pulse" />
        )}

        {/* Stage Content */}
        {!isMulti && single ? (
          <div className="relative px-5 py-7 flex flex-col items-center justify-center min-h-[300px] gap-4">
            {/* Pixelated background diamond sparkles */}
            <svg
              viewBox="0 0 120 80"
              className="absolute inset-0 w-full h-full pointer-events-none pixelated opacity-55"
              shapeRendering="crispEdges"
            >
              <rect x="14" y="14" width="2" height="2" fill="#6EE7B7" />
              <rect x="102" y="18" width="2" height="2" fill="#FDE047" />
              <rect x="28" y="62" width="2" height="2" fill="#7DD3FC" />
              <rect x="94" y="58" width="2" height="2" fill="#6EE7B7" />
              <rect x="59" y="8" width="2" height="2" fill="#FFFFFF" />
              {phase === 'reveal' && (
                <>
                  <rect x="44" y="16" width="3" height="3" fill={singlePalette.glow} />
                  <rect x="74" y="18" width="3" height="3" fill="#FEF08A" />
                  <rect x="34" y="34" width="2" height="2" fill={singlePalette.base} />
                  <rect x="86" y="36" width="2" height="2" fill={singlePalette.hi} />
                </>
              )}
              {/* Stone pedestal dais */}
              <rect x="30" y="68" width="60" height="6" fill="#0B0E14" />
              <rect x="32" y="69" width="56" height="4" fill="#334155" />
              <rect x="36" y="67" width="48" height="3" fill="#3F7D4C" />
            </svg>

            {/* Radial pixel glow */}
            <div
              className="absolute w-44 h-44 rounded-full pointer-events-none transition-all duration-300"
              style={{
                background: `radial-gradient(circle, ${singlePalette.glow}${
                  phase === 'crack2' || phase === 'burst' || phase === 'reveal' ? '55' : '28'
                } 0%, transparent 70%)`,
                transform:
                  phase === 'crack2' || phase === 'burst'
                    ? 'scale(1.3)'
                    : phase === 'reveal'
                    ? 'scale(1.15)'
                    : 'scale(0.95)',
              }}
            />

            {/* Single egg or revealed sprite inside cracked shell nest */}
            <div className="relative z-10 flex flex-col items-center justify-center min-h-[146px]">
              {phase === 'reveal' ? (
                <div className="relative flex flex-col items-center">
                  <div
                    className="relative z-10 -mb-5 transition-transform duration-300"
                    style={{ transform: 'translateY(-4px) scale(1.04)' }}
                  >
                    {single.familiarId ? (
                      <FamiliarSprite familiarId={single.familiarId} size={96} />
                    ) : (
                      <div className="w-20 h-20 rounded-2xl bg-[#0D1A24] border-2 border-[#0B0E14] flex items-center justify-center shadow-lg">
                        <ResourceSprite
                          kind={
                            single.kind === 'familiar'
                              ? 'spiritDew'
                              : (single.kind as ResourceKind)
                          }
                          size={48}
                        />
                      </div>
                    )}
                  </div>
                  <PixelEggArt palette={singlePalette} phase="reveal" size={88} />
                </div>
              ) : (
                <PixelEggArt
                  palette={singlePalette}
                  phase={phase}
                  size={96}
                  isSpecial={single.kind === 'familiar' || Boolean(single.isGuaranteedPity)}
                  frame={frame}
                />
              )}
            </div>

            {/* Info Card */}
            {phase === 'reveal' ? (
              <div className="relative z-10 flex flex-col items-center text-center gap-1.5 w-full max-w-xs">
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  {single.isNewFamiliar && (
                    <span className="px-2 py-0.5 rounded bg-emerald-400 text-[#0B0E14] text-[10px] font-extrabold font-pixel border border-[#0B0E14]">
                      NEW!
                    </span>
                  )}
                  {single.isGuaranteedPity && (
                    <span className="px-2 py-0.5 rounded bg-amber-400 text-[#0B0E14] text-[10px] font-extrabold font-pixel border border-[#0B0E14]">
                      PITY!
                    </span>
                  )}
                  {single.newStar && (
                    <span className="px-2 py-0.5 rounded bg-amber-300 text-[#0B0E14] text-[10px] font-extrabold font-mono-num border border-[#0B0E14]">
                      {single.newStar}★
                    </span>
                  )}
                </div>

                <div className="text-lg font-extrabold font-pixel text-white drop-shadow">
                  {single.label}
                </div>
                <div className="text-xs text-slate-300">{single.subLabel}</div>

                {singleTrait && (
                  <div
                    className={`mt-1 px-2.5 py-1 rounded-xl border text-[11px] font-extrabold inline-flex items-center gap-1.5 ${TRAIT_TIER_STYLES[singleTrait.tier].bgClass} ${TRAIT_TIER_STYLES[singleTrait.tier].borderClass} ${TRAIT_TIER_STYLES[singleTrait.tier].textClass}`}
                  >
                    <PixelTraitDice size={12} />
                    <span>
                      {singleTrait.name} · {singleTrait.summary}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="pixel-btn mt-3 w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                >
                  Collect &amp; Close
                </button>
              </div>
            ) : (
              <div className="relative z-10 text-center">
                <div className="text-xs font-extrabold font-pixel text-emerald-200 tracking-wide">
                  {phase === 'drop'
                    ? 'A Spirit Egg descends...'
                    : phase === 'wobble'
                    ? 'Something stirs inside!'
                    : phase === 'crack1'
                    ? 'Crack!'
                    : phase === 'crack2'
                    ? 'CRAAACK!'
                    : 'POP!'}
                </div>
                <div className="text-[10px] text-slate-400 mt-1">Click anywhere to skip</div>
              </div>
            )}
          </div>
        ) : (
          /* 10-Pull Grid Hatching Ceremony */
          <div className="relative p-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {results.map((res, idx) => {
                const pal = getEggPalette(res);
                const isFam = res.kind === 'familiar';
                const cardRevealed = phase === 'reveal' && idx < revealedCount;
                const trait =
                  res.traitId && FAMILIAR_TRAIT_MAP[res.traitId]
                    ? FAMILIAR_TRAIT_MAP[res.traitId]
                    : null;

                return (
                  <div
                    key={res.id}
                    className={`relative rounded-xl border-2 p-2 min-h-[118px] flex flex-col items-center justify-center text-center transition-all ${
                      cardRevealed && isFam
                        ? 'bg-emerald-950/75 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.35)]'
                        : cardRevealed
                        ? 'bg-[#161E2D] border-slate-700'
                        : isFam && (phase === 'crack1' || phase === 'crack2' || phase === 'burst')
                        ? 'bg-[#132924] border-emerald-400/70'
                        : 'bg-[#101824] border-[#0B0E14]'
                    }`}
                  >
                    {cardRevealed ? (
                      <>
                        <div className="relative flex flex-col items-center mb-1">
                          <div className="relative z-10 -mb-2.5">
                            {res.familiarId ? (
                              <FamiliarSprite familiarId={res.familiarId} size={46} />
                            ) : (
                              <ResourceSprite
                                kind={
                                  res.kind === 'familiar'
                                    ? 'spiritDew'
                                    : (res.kind as ResourceKind)
                                }
                                size={30}
                              />
                            )}
                          </div>
                          <PixelEggArt palette={pal} phase="reveal" size={40} />
                        </div>
                        <div className="text-[10px] font-extrabold text-white leading-tight line-clamp-1">
                          {res.label}
                        </div>
                        <div className="text-[9px] text-slate-300 leading-tight line-clamp-1">
                          {res.subLabel}
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-1 flex-wrap">
                          {res.isNewFamiliar && (
                            <span className="px-1 py-0.5 rounded bg-emerald-400 text-[#0B0E14] text-[8px] font-extrabold">
                              NEW
                            </span>
                          )}
                          {res.newStar && (
                            <span className="px-1 py-0.5 rounded bg-amber-400 text-[#0B0E14] text-[8px] font-extrabold font-mono-num">
                              {res.newStar}★
                            </span>
                          )}
                          {trait && (
                            <span
                              className={`px-1 py-0.5 rounded text-[8px] font-extrabold ${TRAIT_TIER_STYLES[trait.tier].badgeClass}`}
                            >
                              {trait.name}
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1">
                        <PixelEggArt
                          palette={pal}
                          phase={phase === 'reveal' ? 'burst' : phase}
                          size={48}
                          isSpecial={isFam}
                          frame={frame + idx}
                        />
                        <span className="text-[9px] font-bold text-slate-400">
                          {phase === 'crack2' || phase === 'burst'
                            ? isFam
                              ? '✦'
                              : '...'
                            : `Egg #${idx + 1}`}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-[11px] font-bold text-slate-400">
                {phase === 'reveal'
                  ? `Hatched ${results.filter((r) => r.kind === 'familiar').length} familiar${
                      results.filter((r) => r.kind === 'familiar').length === 1 ? '' : 's'
                    } in this batch`
                  : phase === 'drop'
                  ? 'Placing Spirit Eggs on the pedestal...'
                  : phase === 'wobble'
                  ? 'The eggs are wobbling!'
                  : phase === 'crack1' || phase === 'crack2'
                  ? 'Shells are cracking open!'
                  : 'Bursting open!'}
              </span>
              {phase === 'reveal' ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                  }}
                  className="pixel-btn px-5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold"
                >
                  Collect &amp; Close
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    skipToReveal();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#162231] border border-slate-700 hover:border-emerald-400 text-[11px] font-bold text-slate-200 transition"
                >
                  Skip
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
