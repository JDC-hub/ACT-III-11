import React, { useEffect, useState } from 'react';
import {
  getPixelGuide,
  type PixelGuideId,
  type PixelIconKind,
} from '../data/pixelGuideData';
import { useGameAct } from '../contexts/GameActContext';
import { sound } from '../utils/sound';

/**
 * Crisp 100% pixel-art SVG glyph icons (no smooth strokes or anti-aliased curves).
 */
export const PixelIcon: React.FC<{
  kind: PixelIconKind;
  color?: string;
  size?: number;
  className?: string;
}> = ({ kind, color = '#f8fafc', size = 16, className = '' }) => {
  const style = { imageRendering: 'pixelated' as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      style={style}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {kind === 'sword' && (
        <>
          <rect x="9" y="1" width="2" height="2" fill={color} />
          <rect x="7" y="3" width="2" height="2" fill={color} />
          <rect x="5" y="5" width="2" height="2" fill={color} />
          <rect x="2" y="6" width="2" height="1" fill="#fde047" />
          <rect x="5" y="8" width="1" height="2" fill="#fde047" />
          <rect x="3" y="7" width="2" height="2" fill="#fbbf24" />
          <rect x="1" y="9" width="2" height="2" fill="#b45309" />
        </>
      )}
      {kind === 'shield' && (
        <>
          <rect x="2" y="1" width="8" height="2" fill={color} />
          <rect x="1" y="3" width="10" height="3" fill={color} />
          <rect x="2" y="6" width="8" height="2" fill={color} />
          <rect x="3" y="8" width="6" height="2" fill={color} />
          <rect x="5" y="10" width="2" height="1" fill={color} />
          <rect x="5" y="3" width="2" height="5" fill="#0B0E14" opacity="0.45" />
          <rect x="3" y="4" width="6" height="2" fill="#0B0E14" opacity="0.45" />
        </>
      )}
      {kind === 'star' && (
        <>
          <rect x="5" y="1" width="2" height="2" fill={color} />
          <rect x="4" y="3" width="4" height="2" fill={color} />
          <rect x="1" y="4" width="10" height="2" fill={color} />
          <rect x="3" y="6" width="6" height="2" fill={color} />
          <rect x="2" y="8" width="3" height="2" fill={color} />
          <rect x="7" y="8" width="3" height="2" fill={color} />
          <rect x="2" y="10" width="2" height="1" fill={color} />
          <rect x="8" y="10" width="2" height="1" fill={color} />
        </>
      )}
      {kind === 'users' && (
        <>
          <rect x="3" y="2" width="3" height="3" fill={color} />
          <rect x="2" y="6" width="5" height="4" fill={color} />
          <rect x="7" y="3" width="3" height="2" fill={color} opacity="0.8" />
          <rect x="7" y="6" width="4" height="4" fill={color} opacity="0.8" />
        </>
      )}
      {kind === 'scroll' && (
        <>
          <rect x="2" y="1" width="8" height="2" fill="#fbbf24" />
          <rect x="3" y="3" width="6" height="6" fill={color} />
          <rect x="4" y="4" width="4" height="1" fill="#0B0E14" opacity="0.55" />
          <rect x="4" y="6" width="3" height="1" fill="#0B0E14" opacity="0.55" />
          <rect x="2" y="9" width="8" height="2" fill="#fbbf24" />
        </>
      )}
      {kind === 'coin' && (
        <>
          <rect x="3" y="1" width="6" height="2" fill={color} />
          <rect x="1" y="3" width="10" height="6" fill={color} />
          <rect x="3" y="9" width="6" height="2" fill={color} />
          <rect x="5" y="3" width="2" height="6" fill="#92400e" />
        </>
      )}
      {kind === 'skull' && (
        <>
          <rect x="2" y="1" width="8" height="2" fill={color} />
          <rect x="1" y="3" width="10" height="5" fill={color} />
          <rect x="3" y="8" width="6" height="2" fill={color} />
          <rect x="3" y="4" width="2" height="2" fill="#0B0E14" />
          <rect x="7" y="4" width="2" height="2" fill="#0B0E14" />
          <rect x="5" y="6" width="2" height="1" fill="#0B0E14" />
          <rect x="4" y="9" width="1" height="2" fill="#0B0E14" />
          <rect x="7" y="9" width="1" height="2" fill="#0B0E14" />
        </>
      )}
      {kind === 'crown' && (
        <>
          <rect x="1" y="3" width="2" height="5" fill={color} />
          <rect x="5" y="1" width="2" height="7" fill={color} />
          <rect x="9" y="3" width="2" height="5" fill={color} />
          <rect x="1" y="7" width="10" height="3" fill={color} />
          <rect x="1" y="10" width="10" height="1" fill="#92400e" />
          <rect x="5" y="7" width="2" height="1" fill="#f43f5e" />
        </>
      )}
      {kind === 'gem' && (
        <>
          <rect x="3" y="1" width="6" height="2" fill={color} />
          <rect x="1" y="3" width="10" height="3" fill={color} />
          <rect x="2" y="6" width="8" height="2" fill={color} />
          <rect x="4" y="8" width="4" height="2" fill={color} />
          <rect x="5" y="10" width="2" height="1" fill={color} />
          <rect x="3" y="3" width="2" height="2" fill="#ffffff" opacity="0.7" />
        </>
      )}
      {kind === 'clock' && (
        <>
          <rect x="3" y="1" width="6" height="1" fill={color} />
          <rect x="3" y="10" width="6" height="1" fill={color} />
          <rect x="1" y="3" width="1" height="6" fill={color} />
          <rect x="10" y="3" width="1" height="6" fill={color} />
          <rect x="2" y="2" width="1" height="1" fill={color} />
          <rect x="9" y="2" width="1" height="1" fill={color} />
          <rect x="2" y="9" width="1" height="1" fill={color} />
          <rect x="9" y="9" width="1" height="1" fill={color} />
          <rect x="5" y="3" width="2" height="4" fill={color} />
          <rect x="7" y="5" width="2" height="2" fill={color} />
        </>
      )}
      {kind === 'book' && (
        <>
          <rect x="1" y="2" width="10" height="8" fill={color} />
          <rect x="2" y="3" width="3" height="6" fill="#0B0E14" opacity="0.3" />
          <rect x="7" y="3" width="3" height="6" fill="#0B0E14" opacity="0.3" />
          <rect x="5" y="1" width="2" height="10" fill="#0B0E14" opacity="0.55" />
        </>
      )}
      {kind === 'flag' && (
        <>
          <rect x="2" y="1" width="2" height="10" fill="#cbd5e1" />
          <rect x="4" y="1" width="7" height="5" fill={color} />
          <rect x="4" y="3" width="5" height="2" fill="#0B0E14" opacity="0.2" />
        </>
      )}
      {kind === 'paw' && (
        <>
          <rect x="2" y="2" width="2" height="2" fill={color} />
          <rect x="5" y="1" width="2" height="2" fill={color} />
          <rect x="8" y="2" width="2" height="2" fill={color} />
          <rect x="3" y="5" width="6" height="5" fill={color} />
          <rect x="2" y="6" width="8" height="3" fill={color} />
        </>
      )}
    </svg>
  );
};

/**
 * Chunky pixelated '?' glyph drawn on an exact integer grid.
 */
export const PixelQuestionGlyph: React.FC<{ color?: string; size?: number }> = ({
  color = '#f8fafc',
  size = 12,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 9 11"
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated' }}
    className="shrink-0"
    aria-hidden="true"
  >
    <rect x="2" y="0" width="5" height="2" fill={color} />
    <rect x="0" y="1" width="2" height="2" fill={color} />
    <rect x="7" y="1" width="2" height="3" fill={color} />
    <rect x="5" y="4" width="2" height="2" fill={color} />
    <rect x="3" y="5" width="2" height="2" fill={color} />
    <rect x="3" y="9" width="2" height="2" fill={color} />
  </svg>
);

/**
 * Chunky pixelated 'X' close glyph.
 */
export const PixelCloseGlyph: React.FC<{ color?: string; size?: number }> = ({
  color = '#f8fafc',
  size = 12,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 9 9"
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated' }}
    className="shrink-0"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="2" height="2" fill={color} />
    <rect x="7" y="0" width="2" height="2" fill={color} />
    <rect x="2" y="2" width="2" height="2" fill={color} />
    <rect x="5" y="2" width="2" height="2" fill={color} />
    <rect x="3" y="3" width="3" height="3" fill={color} />
    <rect x="2" y="5" width="2" height="2" fill={color} />
    <rect x="5" y="5" width="2" height="2" fill={color} />
    <rect x="0" y="7" width="2" height="2" fill={color} />
    <rect x="7" y="7" width="2" height="2" fill={color} />
  </svg>
);

interface PixelGuideButtonProps {
  guideId: PixelGuideId;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const PixelGuideButton: React.FC<PixelGuideButtonProps> = ({
  guideId,
  size = 'sm',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const { actTier } = useGameAct();
  const guide = getPixelGuide(guideId, actTier);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const btnSize =
    size === 'xs' ? 'w-5 h-5' : size === 'md' ? 'w-7 h-7' : 'w-6 h-6';
  const glyphSize = size === 'xs' ? 9 : size === 'md' ? 12 : 10;

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          sound.playClick();
          setOpen(true);
        }}
        title={`${guide.title} Guide`}
        aria-label={`${guide.title} Guide`}
        className={`${btnSize} inline-flex items-center justify-center shrink-0 rounded-none bg-[#1B2436] hover:bg-[#27344E] border-2 border-[#0B0E14] text-slate-100 shadow-[2px_2px_0_#0B0E14,inset_1px_1px_0_rgba(255,255,255,0.22)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0_#0B0E14] transition-colors cursor-pointer ${className}`}
      >
        <PixelQuestionGlyph size={glyphSize} color={guide.accent} />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[120] bg-black/80 flex items-center justify-center p-4"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`${guide.title} Guide`}
        >
          <div
            className="w-full max-w-md rounded-none bg-[#101622] border-[3px] border-[#0B0E14] shadow-[6px_6px_0_#000000,inset_0_0_0_2px_rgba(255,255,255,0.08)] overflow-hidden text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="px-4 py-3 bg-[#0B0F18] border-b-[3px] border-[#0B0E14] flex items-center justify-between gap-3"
              style={{ boxShadow: `inset 0 -2px 0 ${guide.accent}66` }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-none bg-[#141B29] border-2 border-[#0B0E14] flex items-center justify-center shrink-0"
                  style={{
                    boxShadow: `inset 0 0 0 2px ${guide.accent}55, 2px 2px 0 #000`,
                  }}
                >
                  <PixelIcon kind={guide.icon} color={guide.accent} size={20} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold font-pixel text-white tracking-wide truncate">
                    {guide.title}
                  </h2>
                  <p className="text-[10px] font-pixel text-slate-400 truncate">
                    {guide.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-none bg-[#1E2738] hover:bg-[#2C3952] border-2 border-[#0B0E14] inline-flex items-center justify-center shrink-0 shadow-[2px_2px_0_#000] cursor-pointer"
                aria-label="Close guide"
              >
                <PixelCloseGlyph size={10} color="#e2e8f0" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3 max-h-[72vh] overflow-y-auto">
              <p className="text-xs font-pixel text-slate-200 leading-relaxed">
                {guide.summary}
              </p>

              <div className="space-y-2">
                {guide.points.map((pt, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded-none bg-[#0B101A] border-2 border-[#253147] shadow-[inset_1px_1px_0_rgba(255,255,255,0.05)]"
                  >
                    <div className="w-6 h-6 rounded-none bg-[#151D2D] border-2 border-[#0B0E14] flex items-center justify-center shrink-0 mt-0.5">
                      <PixelIcon kind={pt.icon} color={pt.color} size={14} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-extrabold font-pixel text-white tracking-wide">
                        {pt.heading}
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug mt-0.5">
                        {pt.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="p-2.5 rounded-none bg-[#141B2A] border-2 text-[11px] font-pixel text-amber-200 leading-snug flex items-start gap-2"
                style={{ borderColor: `${guide.accent}88` }}
              >
                <PixelIcon kind="star" color="#fde047" size={14} className="mt-0.5" />
                <span>
                  <strong className="text-white">Tip:</strong> {guide.tip}
                </span>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-[#0B0F18] border-t-[3px] border-[#0B0E14] flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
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
