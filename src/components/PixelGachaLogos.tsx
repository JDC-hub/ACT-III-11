import React from 'react';
import type { FortuneChestTierId } from '../data/gachaOverhaulData';

const INK = '#0B0E14';

interface PxIconProps {
  size?: number;
  className?: string;
}

/** Pixelated fiery crimson/gold banner emblem for Limited Rate-Up Banners. */
export const PixelLimitedBannerFlame: React.FC<PxIconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="2" fill={INK} />
    <rect x="5" y="3" width="6" height="2" fill={INK} />
    <rect x="3" y="5" width="10" height="6" fill={INK} />
    <rect x="4" y="11" width="8" height="3" fill={INK} />
    <rect x="5" y="14" width="6" height="1" fill={INK} />
    {/* Outer crimson-orange flame */}
    <rect x="7" y="2" width="2" height="2" fill="#FB923C" />
    <rect x="6" y="4" width="4" height="2" fill="#F97316" />
    <rect x="4" y="6" width="8" height="5" fill="#EF4444" />
    <rect x="5" y="11" width="6" height="2" fill="#DC2626" />
    {/* Mid amber tongue */}
    <rect x="6" y="6" width="4" height="5" fill="#F59E0B" />
    <rect x="5" y="8" width="2" height="3" fill="#FBBF24" />
    <rect x="9" y="8" width="2" height="3" fill="#F97316" />
    {/* Bright golden core */}
    <rect x="7" y="8" width="2" height="4" fill="#FEF08A" />
    <rect x="7" y="11" width="2" height="1" fill="#FFFFFF" />
    {/* Side spark pixels */}
    <rect x="2" y="4" width="1" height="1" fill="#FDE047" />
    <rect x="13" y="3" width="1" height="1" fill="#FB7185" />
  </svg>
);

/** Pixelated hourglass for Limited Banner countdown timers. */
export const PixelTimerHourglass: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="3" y="1" width="10" height="2" fill={INK} />
    <rect x="3" y="13" width="10" height="2" fill={INK} />
    <rect x="4" y="3" width="8" height="3" fill={INK} />
    <rect x="5" y="6" width="6" height="4" fill={INK} />
    <rect x="4" y="10" width="8" height="3" fill={INK} />
    {/* Brass top/bottom caps */}
    <rect x="4" y="2" width="8" height="1" fill="#FBBF24" />
    <rect x="4" y="13" width="8" height="1" fill="#D97706" />
    <rect x="4" y="2" width="3" height="1" fill="#FEF08A" />
    {/* Glass bulbs */}
    <rect x="5" y="3" width="6" height="3" fill="#0C4A6E" />
    <rect x="6" y="6" width="4" height="4" fill="#0C4A6E" />
    <rect x="5" y="10" width="6" height="3" fill="#0C4A6E" />
    {/* Golden sand */}
    <rect x="6" y="4" width="4" height="2" fill="#FDE047" />
    <rect x="7" y="6" width="2" height="2" fill="#FBBF24" />
    <rect x="7" y="8" width="1" height="2" fill="#FDE047" />
    <rect x="6" y="11" width="4" height="2" fill="#F59E0B" />
    <rect x="7" y="10" width="2" height="1" fill="#FEF08A" />
    {/* Glass shine */}
    <rect x="5" y="3" width="1" height="2" fill="#BAE6FD" />
    <rect x="5" y="10" width="1" height="2" fill="#7DD3FC" />
  </svg>
);

/** Pixelated fate die icon for Trait Tokens and Trait Roll buttons. */
export const PixelTraitDice: React.FC<PxIconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="12" height="12" fill={INK} />
    <rect x="3" y="1" width="10" height="1" fill={INK} />
    <rect x="3" y="14" width="10" height="1" fill={INK} />
    <rect x="1" y="3" width="1" height="10" fill={INK} />
    <rect x="14" y="3" width="1" height="10" fill={INK} />
    {/* Fuchsia-violet beveled die face */}
    <rect x="3" y="2" width="10" height="12" fill="#A21CAF" />
    <rect x="2" y="3" width="12" height="10" fill="#C026D3" />
    <rect x="3" y="3" width="9" height="4" fill="#E879F9" />
    <rect x="11" y="10" width="3" height="3" fill="#86198F" />
    <rect x="3" y="12" width="10" height="2" fill="#701A75" />
    {/* 5 crisp glowing pips */}
    <rect x="4" y="4" width="2" height="2" fill="#FEF08A" />
    <rect x="10" y="4" width="2" height="2" fill="#FFFFFF" />
    <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
    <rect x="4" y="10" width="2" height="2" fill="#FFFFFF" />
    <rect x="10" y="10" width="2" height="2" fill="#FEF08A" />
  </svg>
);

/** Pixelated hero shield-crest for the Hero Trait Roller. */
export const PixelHeroTraitCrest: React.FC<PxIconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="1" width="12" height="9" fill={INK} />
    <rect x="3" y="10" width="10" height="2" fill={INK} />
    <rect x="5" y="12" width="6" height="2" fill={INK} />
    <rect x="7" y="14" width="2" height="1" fill={INK} />
    {/* Gold trim */}
    <rect x="3" y="2" width="10" height="8" fill="#FBBF24" />
    <rect x="4" y="10" width="8" height="2" fill="#D97706" />
    <rect x="6" y="12" width="4" height="1" fill="#B45309" />
    {/* Royal violet core */}
    <rect x="4" y="3" width="8" height="7" fill="#7E22CE" />
    <rect x="5" y="10" width="6" height="1" fill="#581C87" />
    <rect x="4" y="3" width="4" height="4" fill="#A855F7" />
    {/* Crisp star sigil */}
    <rect x="7" y="4" width="2" height="5" fill="#FEF08A" />
    <rect x="6" y="6" width="4" height="1" fill="#FFFFFF" />
    <rect x="7" y="5" width="2" height="2" fill="#FFFFFF" />
  </svg>
);

/** Pixelated emerald-gold star badge for the Familiar Trait Roller. */
export const PixelFamiliarTraitStar: React.FC<PxIconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="3" fill={INK} />
    <rect x="5" y="4" width="6" height="2" fill={INK} />
    <rect x="1" y="6" width="14" height="3" fill={INK} />
    <rect x="3" y="9" width="10" height="3" fill={INK} />
    <rect x="2" y="12" width="4" height="3" fill={INK} />
    <rect x="10" y="12" width="4" height="3" fill={INK} />
    {/* Emerald/Gold star fill */}
    <rect x="7" y="2" width="2" height="3" fill="#6EE7B7" />
    <rect x="6" y="5" width="4" height="2" fill="#34D399" />
    <rect x="2" y="7" width="12" height="1" fill="#10B981" />
    <rect x="4" y="8" width="8" height="3" fill="#059669" />
    <rect x="3" y="11" width="3" height="2" fill="#047857" />
    <rect x="10" y="11" width="3" height="2" fill="#047857" />
    {/* Center bright facet */}
    <rect x="6" y="6" width="4" height="3" fill="#D1FAE5" />
    <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
  </svg>
);

/** Pixelated Act-themed Fortune Chest sprite (Pelagos, Terravora, Aetheris). */
export const PixelChestIcon: React.FC<{
  tier?: FortuneChestTierId;
  size?: number;
  className?: string;
}> = ({ tier = 'pelagos', size = 18, className = '' }) => {
  const palette =
    tier === 'aetheris'
      ? { wood: '#581C87', woodHi: '#9333EA', trim: '#F472B6', trimHi: '#FBCFE8', gem: '#38BDF8', clasp: '#FEF08A' }
      : tier === 'terravora'
      ? { wood: '#7C2D12', woodHi: '#B45309', trim: '#FBBF24', trimHi: '#FEF08A', gem: '#FB7185', clasp: '#FFFFFF' }
      : { wood: '#1E3A5F', woodHi: '#0284C7', trim: '#F59E0B', trimHi: '#FDE047', gem: '#7DD3FC', clasp: '#FEF08A' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Chest outline */}
      <rect x="2" y="3" width="12" height="2" fill={INK} />
      <rect x="1" y="5" width="14" height="9" fill={INK} />
      <rect x="2" y="14" width="12" height="1" fill={INK} />
      {/* Lid */}
      <rect x="3" y="4" width="10" height="2" fill={palette.woodHi} />
      <rect x="2" y="6" width="12" height="2" fill={palette.wood} />
      {/* Lower body */}
      <rect x="2" y="9" width="12" height="4" fill={palette.wood} />
      <rect x="3" y="9" width="10" height="2" fill={palette.woodHi} />
      {/* Metal bands */}
      <rect x="2" y="5" width="2" height="8" fill={palette.trim} />
      <rect x="12" y="5" width="2" height="8" fill={palette.trim} />
      <rect x="2" y="8" width="12" height="1" fill={palette.trimHi} />
      <rect x="2" y="13" width="12" height="1" fill={palette.trim} />
      {/* Center lock & gem */}
      <rect x="6" y="7" width="4" height="4" fill={INK} />
      <rect x="7" y="8" width="2" height="2" fill={palette.clasp} />
      <rect x="7" y="5" width="2" height="1" fill={palette.gem} />
      {/* Shine */}
      <rect x="4" y="4" width="2" height="1" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
};

/** Pixelated padlock icon for Act-locked content. */
export const PixelLockIcon: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="5" y="1" width="6" height="2" fill={INK} />
    <rect x="4" y="3" width="2" height="4" fill={INK} />
    <rect x="10" y="3" width="2" height="4" fill={INK} />
    <rect x="5" y="2" width="6" height="1" fill="#CBD5E1" />
    <rect x="5" y="3" width="1" height="4" fill="#94A3B8" />
    <rect x="10" y="3" width="1" height="4" fill="#64748B" />
    {/* Brass body */}
    <rect x="2" y="7" width="12" height="8" fill={INK} />
    <rect x="3" y="8" width="10" height="6" fill="#D97706" />
    <rect x="3" y="8" width="8" height="2" fill="#FBBF24" />
    <rect x="4" y="8" width="3" height="1" fill="#FEF08A" />
    {/* Keyhole */}
    <rect x="7" y="10" width="2" height="2" fill={INK} />
    <rect x="7" y="12" width="2" height="1" fill="#451A03" />
  </svg>
);

/** Pixelated dual-arrow loop icon for Auto-Roll controls. */
export const PixelAutoRepeat: React.FC<PxIconProps & { spinning?: boolean }> = ({
  size = 14,
  className = '',
  spinning = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${spinning ? 'animate-spin' : ''} ${className}`}
    aria-hidden="true"
  >
    {/* Top arrow right */}
    <rect x="2" y="3" width="10" height="2" fill="#0B0E14" />
    <rect x="10" y="1" width="2" height="6" fill="#0B0E14" />
    <rect x="12" y="2" width="2" height="4" fill="#0B0E14" />
    <rect x="3" y="3" width="8" height="2" fill="currentColor" />
    <rect x="11" y="2" width="1" height="4" fill="currentColor" />
    <rect x="12" y="3" width="1" height="2" fill="currentColor" />
    {/* Side connector */}
    <rect x="2" y="5" width="2" height="3" fill="currentColor" />
    <rect x="12" y="8" width="2" height="3" fill="currentColor" />
    {/* Bottom arrow left */}
    <rect x="4" y="11" width="10" height="2" fill="#0B0E14" />
    <rect x="4" y="9" width="2" height="6" fill="#0B0E14" />
    <rect x="2" y="10" width="2" height="4" fill="#0B0E14" />
    <rect x="5" y="11" width="8" height="2" fill="currentColor" />
    <rect x="4" y="10" width="1" height="4" fill="currentColor" />
    <rect x="3" y="11" width="1" height="2" fill="currentColor" />
  </svg>
);

/** Pixelated glowing grimoire icon for the Trait Index button & bonus readout. */
export const PixelIndexTome: React.FC<PxIconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="12" height="12" fill={INK} />
    <rect x="3" y="3" width="10" height="10" fill="#4C1D95" />
    <rect x="3" y="3" width="2" height="10" fill="#2E1065" />
    <rect x="5" y="3" width="7" height="9" fill="#7C3AED" />
    <rect x="6" y="4" width="5" height="2" fill="#C4B5FD" />
    {/* Pages strip bottom */}
    <rect x="4" y="12" width="9" height="1" fill="#FEF3C7" />
    {/* Gold rune diamond */}
    <rect x="8" y="6" width="2" height="4" fill="#FBBF24" />
    <rect x="7" y="7" width="4" height="2" fill="#FEF08A" />
    <rect x="8" y="7" width="2" height="2" fill="#FFFFFF" />
  </svg>
);

/** Pixelated crown icon for Relic Vault link cards. */
export const PixelCrownRelic: React.FC<PxIconProps> = ({ size = 16, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="1" y="5" width="3" height="8" fill={INK} />
    <rect x="6" y="2" width="4" height="11" fill={INK} />
    <rect x="12" y="5" width="3" height="8" fill={INK} />
    <rect x="2" y="7" width="12" height="6" fill={INK} />
    {/* Gold crown fill */}
    <rect x="2" y="6" width="2" height="6" fill="#FBBF24" />
    <rect x="7" y="3" width="2" height="9" fill="#FDE047" />
    <rect x="12" y="6" width="2" height="6" fill="#D97706" />
    <rect x="3" y="8" width="10" height="4" fill="#F59E0B" />
    <rect x="2" y="11" width="12" height="1" fill="#B45309" />
    {/* Ruby / Sapphire jewels */}
    <rect x="7" y="8" width="2" height="2" fill="#FB7185" />
    <rect x="4" y="9" width="1" height="1" fill="#38BDF8" />
    <rect x="11" y="9" width="1" height="1" fill="#38BDF8" />
  </svg>
);

/** Pixelated 4-point sparkle burst for Index & Rate-Up badges. */
export const PixelSparkleBadge: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="14" fill={INK} />
    <rect x="1" y="7" width="14" height="2" fill={INK} />
    <rect x="5" y="5" width="6" height="6" fill={INK} />
    {/* Bright prismatic 4-point star */}
    <rect x="7" y="2" width="2" height="12" fill="#34D399" />
    <rect x="2" y="7" width="12" height="2" fill="#6EE7B7" />
    <rect x="6" y="6" width="4" height="4" fill="#FEF08A" />
    <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
  </svg>
);

/** Pixelated prismatic star for ≤0.1% SECRET Ancient pulls. */
export const PixelSecretStar: React.FC<PxIconProps> = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="0" width="2" height="16" fill={INK} />
    <rect x="0" y="7" width="16" height="2" fill={INK} />
    <rect x="4" y="4" width="8" height="8" fill={INK} />
    {/* Prismatic cross */}
    <rect x="7" y="1" width="2" height="14" fill="#F472B6" />
    <rect x="1" y="7" width="14" height="2" fill="#38BDF8" />
    <rect x="5" y="5" width="6" height="6" fill="#C084FC" />
    <rect x="6" y="6" width="4" height="4" fill="#FDE047" />
    <rect x="7" y="7" width="2" height="2" fill="#FFFFFF" />
    {/* Diagonal sparks */}
    <rect x="3" y="3" width="1" height="1" fill="#FEF08A" />
    <rect x="12" y="3" width="1" height="1" fill="#7DD3FC" />
    <rect x="3" y="12" width="1" height="1" fill="#F9A8D4" />
    <rect x="12" y="12" width="1" height="1" fill="#A7F3D0" />
  </svg>
);

/** Pixelated parchment scroll for the Odds button. */
export const PixelOddsScroll: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="1" width="12" height="14" fill={INK} />
    <rect x="3" y="2" width="10" height="2" fill="#D97706" />
    <rect x="3" y="12" width="10" height="2" fill="#B45309" />
    <rect x="3" y="4" width="10" height="8" fill="#FEF3C7" />
    {/* Crisp list lines */}
    <rect x="5" y="5" width="1" height="1" fill="#0284C7" />
    <rect x="7" y="5" width="4" height="1" fill="#475569" />
    <rect x="5" y="7" width="1" height="1" fill="#7C3AED" />
    <rect x="7" y="7" width="4" height="1" fill="#475569" />
    <rect x="5" y="9" width="1" height="1" fill="#D97706" />
    <rect x="7" y="9" width="3" height="1" fill="#475569" />
  </svg>
);

/** Pixelated lightning bolt for Fast Skip toggle. */
export const PixelFastBolt: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="5" height="2" fill={INK} />
    <rect x="5" y="3" width="6" height="3" fill={INK} />
    <rect x="3" y="6" width="10" height="3" fill={INK} />
    <rect x="6" y="9" width="6" height="3" fill={INK} />
    <rect x="4" y="12" width="5" height="3" fill={INK} />
    {/* Bright yellow bolt */}
    <rect x="8" y="2" width="3" height="2" fill="#FEF08A" />
    <rect x="6" y="4" width="4" height="2" fill="#FDE047" />
    <rect x="4" y="7" width="8" height="1" fill="#FACC15" />
    <rect x="7" y="8" width="4" height="3" fill="#F59E0B" />
    <rect x="5" y="11" width="3" height="3" fill="#D97706" />
    <rect x="8" y="3" width="1" height="3" fill="#FFFFFF" />
  </svg>
);

/** Crisp pixelated Spirit Egg icon for Familiars tab and Hatch buttons. */
export const PixelEggIcon: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="6" y="1" width="4" height="1" fill={INK} />
    <rect x="4" y="2" width="2" height="2" fill={INK} />
    <rect x="10" y="2" width="2" height="2" fill={INK} />
    <rect x="3" y="4" width="1" height="3" fill={INK} />
    <rect x="12" y="4" width="1" height="3" fill={INK} />
    <rect x="2" y="7" width="1" height="5" fill={INK} />
    <rect x="13" y="7" width="1" height="5" fill={INK} />
    <rect x="3" y="12" width="2" height="2" fill={INK} />
    <rect x="11" y="12" width="2" height="2" fill={INK} />
    <rect x="5" y="14" width="6" height="1" fill={INK} />
    {/* Shell fill */}
    <rect x="6" y="2" width="4" height="2" fill="#ECFDF5" />
    <rect x="4" y="4" width="8" height="3" fill="#D1FAE5" />
    <rect x="3" y="7" width="10" height="5" fill="#A7F3D0" />
    <rect x="5" y="12" width="6" height="2" fill="#6EE7B7" />
    {/* Specular highlight & emerald spots */}
    <rect x="6" y="3" width="2" height="2" fill="#FFFFFF" />
    <rect x="5" y="5" width="1" height="2" fill="#FFFFFF" />
    <rect x="8" y="6" width="2" height="2" fill="#10B981" />
    <rect x="5" y="9" width="2" height="2" fill="#059669" />
    <rect x="10" y="10" width="2" height="1" fill="#10B981" />
    <rect x="4" y="12" width="1" height="1" fill="#047857" />
    <rect x="11" y="12" width="1" height="1" fill="#047857" />
  </svg>
);

/** Crisp pixelated dual-hero party icon for Co-op Battles buttons. */
export const PixelPartyUsersIcon: React.FC<PxIconProps & { color?: string }> = ({
  size = 14,
  className = '',
  color,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Back ally */}
    <rect x="9" y="3" width="4" height="4" fill={color ?? '#38BDF8'} />
    <rect x="8" y="8" width="6" height="5" fill={color ?? '#0284C7'} />
    {/* Outline around lead hero */}
    <rect x="3" y="2" width="6" height="1" fill={INK} />
    <rect x="2" y="3" width="1" height="4" fill={INK} />
    <rect x="9" y="3" width="1" height="4" fill={INK} />
    <rect x="3" y="7" width="6" height="1" fill={INK} />
    <rect x="1" y="8" width="10" height="6" fill={INK} />
    {/* Lead hero */}
    <rect x="3" y="3" width="6" height="4" fill={color ?? '#1E293B'} />
    <rect x="4" y="4" width="4" height="2" fill={color ? '#FFFFFF' : '#E2E8F0'} opacity={color ? 0.3 : 1} />
    <rect x="2" y="9" width="8" height="4" fill={color ?? '#334155'} />
  </svg>
);

/** Crisp pixelated heart icon for familiar petting. */
export const PixelHeartIcon: React.FC<PxIconProps> = ({ size = 14, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="3" y="2" width="4" height="1" fill={INK} />
    <rect x="9" y="2" width="4" height="1" fill={INK} />
    <rect x="2" y="3" width="1" height="1" fill={INK} />
    <rect x="7" y="3" width="2" height="1" fill={INK} />
    <rect x="13" y="3" width="1" height="1" fill={INK} />
    <rect x="1" y="4" width="1" height="4" fill={INK} />
    <rect x="14" y="4" width="1" height="4" fill={INK} />
    <rect x="2" y="8" width="1" height="2" fill={INK} />
    <rect x="13" y="8" width="1" height="2" fill={INK} />
    <rect x="3" y="10" width="2" height="1" fill={INK} />
    <rect x="11" y="10" width="2" height="1" fill={INK} />
    <rect x="5" y="11" width="2" height="1" fill={INK} />
    <rect x="9" y="11" width="2" height="1" fill={INK} />
    <rect x="7" y="12" width="2" height="2" fill={INK} />
    {/* Heart fill */}
    <rect x="3" y="3" width="4" height="5" fill="#F43F5E" />
    <rect x="9" y="3" width="4" height="5" fill="#F43F5E" />
    <rect x="2" y="4" width="12" height="4" fill="#FB7185" />
    <rect x="3" y="8" width="10" height="2" fill="#E11D48" />
    <rect x="5" y="10" width="6" height="1" fill="#E11D48" />
    <rect x="7" y="11" width="2" height="1" fill="#BE123C" />
    {/* Shine */}
    <rect x="3" y="4" width="2" height="2" fill="#FFE4E6" />
  </svg>
);

/** Crisp pixelated ? glyph for compact help buttons. */
export const PixelQuestionIcon: React.FC<PxIconProps & { color?: string }> = ({
  size = 14,
  className = '',
  color = '#7DD3FC',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 12 12"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="3" y="1" width="6" height="2" fill={color} />
    <rect x="2" y="2" width="2" height="2" fill={color} />
    <rect x="8" y="2" width="2" height="3" fill={color} />
    <rect x="6" y="5" width="3" height="2" fill={color} />
    <rect x="5" y="6" width="2" height="2" fill={color} />
    <rect x="5" y="9" width="2" height="2" fill={color} />
  </svg>
);
