import React from 'react';
import { GatherNodeType } from '../data/gatherNodeData';
import type { ActiveGatherSource } from '../data/gameData';

export function getWoodThemePalette(paletteKey: ActiveGatherSource['paletteKey']) {
  if (paletteKey === 'terravora') {
    return {
      skyTop: '#2D1A12',
      skyMid: '#432517',
      skyBottom: '#1C110C',
      groundTop: '#5A3A24',
      groundDark: '#3A2316',
      tuft: '#B45309',
      trunk: '#6E3A24',
      trunkMid: '#552B19',
      trunkDark: '#34180D',
      leafMain: '#B45309',
      leafLight: '#F59E0B',
      leafDark: '#78350F',
      chip: '#FB923C',
      accentBorder: 'border-orange-500/80',
      headerBg: 'bg-gradient-to-r from-[#2D1A10] to-[#131822]',
      badgeCls: 'bg-orange-500/20 border-orange-400/70 text-orange-300',
    };
  }
  if (paletteKey === 'aetheris') {
    return {
      skyTop: '#13314D',
      skyMid: '#1C466D',
      skyBottom: '#0E2034',
      groundTop: '#4B6B78',
      groundDark: '#2E4752',
      tuft: '#7DD3FC',
      trunk: '#8A7868',
      trunkMid: '#6E5E50',
      trunkDark: '#473B31',
      leafMain: '#0EA5E9',
      leafLight: '#BAE6FD',
      leafDark: '#0369A1',
      chip: '#7DD3FC',
      accentBorder: 'border-cyan-400/80',
      headerBg: 'bg-gradient-to-r from-[#132B3D] to-[#131822]',
      badgeCls: 'bg-cyan-500/20 border-cyan-300/70 text-cyan-200',
    };
  }
  return {
    skyTop: '#1A3530',
    skyMid: '#244A42',
    skyBottom: '#10201C',
    groundTop: '#3E6334',
    groundDark: '#264020',
    tuft: '#73C96E',
    trunk: '#7C4D2D',
    trunkMid: '#613A20',
    trunkDark: '#3B2111',
    leafMain: '#3A8B45',
    leafLight: '#73C96E',
    leafDark: '#22592B',
    chip: '#D99B66',
    accentBorder: 'border-amber-500/80',
    headerBg: 'bg-gradient-to-r from-[#281E12] to-[#131822]',
    badgeCls: 'bg-amber-500/20 border-amber-400/70 text-amber-300',
  };
}

export function getStoneThemePalette(paletteKey: ActiveGatherSource['paletteKey']) {
  if (paletteKey === 'terravora') {
    return {
      skyTop: '#2E1816',
      skyMid: '#442320',
      skyBottom: '#1A0F0E',
      groundTop: '#4E3732',
      groundDark: '#2E1F1C',
      tuft: '#92400E',
      rockMain: '#5E5354',
      rockLight: '#8F7E7B',
      rockDark: '#342C2D',
      rockOutline: '#171213',
      vein: '#F97316',
      chip: '#FB923C',
      accentBorder: 'border-amber-500/80',
      headerBg: 'bg-gradient-to-r from-[#2A1916] to-[#131822]',
      badgeCls: 'bg-amber-500/20 border-amber-400/70 text-amber-300',
    };
  }
  if (paletteKey === 'aetheris') {
    return {
      skyTop: '#132B45',
      skyMid: '#1C3F63',
      skyBottom: '#0D1C2E',
      groundTop: '#455B73',
      groundDark: '#29394A',
      tuft: '#93C5FD',
      rockMain: '#6E859A',
      rockLight: '#B4CBE0',
      rockDark: '#3D5062',
      rockOutline: '#111A24',
      vein: '#A78BFA',
      chip: '#C4B5FD',
      accentBorder: 'border-violet-400/80',
      headerBg: 'bg-gradient-to-r from-[#1A2138] to-[#131822]',
      badgeCls: 'bg-violet-500/20 border-violet-300/70 text-violet-200',
    };
  }
  return {
    skyTop: '#162533',
    skyMid: '#21364A',
    skyBottom: '#0D161E',
    groundTop: '#3E4E5A',
    groundDark: '#253038',
    tuft: '#94A3B8',
    rockMain: '#6C7A86',
    rockLight: '#A8B7C4',
    rockDark: '#3E4852',
    rockOutline: '#11161B',
    vein: '#FBBF24',
    chip: '#CBD5E1',
    accentBorder: 'border-sky-400/80',
    headerBg: 'bg-gradient-to-r from-[#17212C] to-[#131822]',
    badgeCls: 'bg-sky-500/20 border-sky-400/70 text-sky-300',
  };
}

/**
 * Pure 16x16 integer-grid pixelated Woodcutter's Axe logo / big animated tool.
 */
export const PixelAxeIcon: React.FC<{ size?: number; className?: string; bladeColor?: string }> = ({
  size = 16,
  className = '',
  bladeColor = '#CBD5E1',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    className={className}
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated' }}
    aria-hidden="true"
  >
    {/* Handle (diagonal pixel blocks from bottom-left to top-right) */}
    <rect x="2" y="13" width="2" height="2" fill="#4B2E1A" />
    <rect x="3" y="12" width="2" height="2" fill="#7C4D2D" />
    <rect x="4" y="11" width="2" height="2" fill="#925A34" />
    <rect x="5" y="10" width="2" height="2" fill="#7C4D2D" />
    <rect x="6" y="9" width="2" height="2" fill="#925A34" />
    <rect x="7" y="8" width="2" height="2" fill="#7C4D2D" />
    <rect x="8" y="7" width="2" height="2" fill="#925A34" />
    <rect x="9" y="6" width="2" height="2" fill="#7C4D2D" />
    <rect x="10" y="5" width="2" height="2" fill="#4B2E1A" />
    {/* Grip wrap */}
    <rect x="3" y="12" width="1" height="1" fill="#F59E0B" />
    <rect x="2" y="14" width="1" height="1" fill="#2A170D" />
    {/* Axe Head Outline */}
    <rect x="6" y="2" width="5" height="1" fill="#0B0E14" />
    <rect x="5" y="3" width="1" height="4" fill="#0B0E14" />
    <rect x="11" y="2" width="1" height="2" fill="#0B0E14" />
    <rect x="6" y="7" width="2" height="1" fill="#0B0E14" />
    <rect x="12" y="3" width="1" height="3" fill="#0B0E14" />
    <rect x="10" y="1" width="2" height="1" fill="#0B0E14" />
    {/* Axe Blade Fill (facing left-down for chopping!) */}
    <rect x="6" y="3" width="5" height="3" fill={bladeColor} />
    <rect x="6" y="6" width="3" height="1" fill={bladeColor} />
    <rect x="10" y="2" width="1" height="2" fill={bladeColor} />
    {/* Bright Cutting Edge */}
    <rect x="6" y="3" width="1" height="4" fill="#F8FAFC" />
    <rect x="7" y="3" width="2" height="1" fill="#F8FAFC" />
    {/* Dark Steel Shadow */}
    <rect x="9" y="4" width="2" height="2" fill="#64748B" />
    <rect x="10" y="4" width="2" height="2" fill="#475569" />
    {/* Gold Collar */}
    <rect x="9" y="5" width="2" height="2" fill="#FBBF24" />
  </svg>
);

/**
 * Pure 16x16 integer-grid pixelated Miner's Pickaxe logo / big animated tool.
 */
export const PixelPickaxeIcon: React.FC<{
  size?: number;
  className?: string;
  headColor?: string;
}> = ({ size = 16, className = '', headColor = '#38BDF8' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    className={className}
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated' }}
    aria-hidden="true"
  >
    {/* Handle */}
    <rect x="2" y="13" width="2" height="2" fill="#4B2E1A" />
    <rect x="3" y="12" width="2" height="2" fill="#7C4D2D" />
    <rect x="4" y="11" width="2" height="2" fill="#925A34" />
    <rect x="5" y="10" width="2" height="2" fill="#7C4D2D" />
    <rect x="6" y="9" width="2" height="2" fill="#925A34" />
    <rect x="7" y="8" width="2" height="2" fill="#7C4D2D" />
    <rect x="8" y="7" width="2" height="2" fill="#925A34" />
    <rect x="9" y="6" width="2" height="2" fill="#7C4D2D" />
    <rect x="10" y="5" width="2" height="2" fill="#4B2E1A" />
    <rect x="3" y="12" width="1" height="1" fill="#FBBF24" />
    {/* Pickaxe Head Outline */}
    <rect x="5" y="1" width="6" height="1" fill="#0B0E14" />
    <rect x="3" y="2" width="2" height="1" fill="#0B0E14" />
    <rect x="11" y="2" width="2" height="1" fill="#0B0E14" />
    <rect x="13" y="3" width="1" height="3" fill="#0B0E14" />
    <rect x="12" y="6" width="1" height="2" fill="#0B0E14" />
    <rect x="11" y="8" width="2" height="1" fill="#0B0E14" />
    {/* Left horn (back spike) */}
    <rect x="4" y="2" width="4" height="2" fill={headColor} />
    <rect x="2" y="3" width="3" height="1" fill="#0B0E14" />
    <rect x="3" y="3" width="3" height="1" fill="#BAE6FD" />
    {/* Crown & Right curved striking spike */}
    <rect x="8" y="2" width="3" height="2" fill={headColor} />
    <rect x="9" y="3" width="3" height="2" fill={headColor} />
    <rect x="11" y="4" width="2" height="3" fill="#0284C7" />
    <rect x="11" y="7" width="1" height="2" fill="#E0F2FE" />
    {/* Bright pixel edge highlights */}
    <rect x="6" y="2" width="4" height="1" fill="#E0F2FE" />
    <rect x="12" y="4" width="1" height="2" fill="#E0F2FE" />
    {/* Socket collar */}
    <rect x="9" y="4" width="2" height="3" fill="#64748B" />
    <rect x="10" y="5" width="1" height="1" fill="#FBBF24" />
  </svg>
);

/**
 * Pure pixelated tree renderer for all 5 sizes & types.
 * Explicitly renders Skill Essence sap drips and Relic Dust runes when present!
 */
export const PixelTreeNode: React.FC<{
  type: GatherNodeType;
  paletteKey: ActiveGatherSource['paletteKey'];
  damageStage: number; // 0 = fresh, 1 = notched, 2 = deep notch, 3+ = nearly felled
  size?: number;
  className?: string;
}> = ({ type, paletteKey, damageStage, size = 148, className = '' }) => {
  const p = getWoodThemePalette(paletteKey);
  const isSapling = type === 'sapling';
  const isEssence = type === 'essence_tree' || type === 'giant_elder';
  const isRelic = type === 'relic_tree' || type === 'giant_elder';
  const isGiant = type === 'giant_elder';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      shapeRendering="crispEdges"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    >
      {/* Pixel Ground Shadow */}
      <rect
        x={isSapling ? 11 : isGiant ? 4 : 8}
        y={28}
        width={isSapling ? 10 : isGiant ? 24 : 16}
        height={2}
        fill="#0B0E14"
        opacity="0.45"
      />

      {isSapling ? (
        <>
          {/* Young Sapling (Small) */}
          <rect x="15" y="19" width="2" height="9" fill={p.trunk} />
          <rect x="15" y="19" width="1" height="9" fill={p.trunkDark} />
          <rect x="14" y="27" width="4" height="1" fill={p.trunkDark} />
          {damageStage >= 1 && <rect x="16" y="22" width="1" height="2" fill="#1C0E07" />}
          {/* Outline */}
          <rect x="12" y="12" width="8" height="1" fill="#0B0E14" />
          <rect x="10" y="14" width="1" height="5" fill="#0B0E14" />
          <rect x="21" y="14" width="1" height="5" fill="#0B0E14" />
          {/* Canopy */}
          <rect x="11" y="14" width="10" height="5" fill={p.leafDark} />
          <rect x="12" y="13" width="8" height="5" fill={p.leafMain} />
          <rect x="13" y="11" width="6" height="3" fill={p.leafLight} />
          <rect x="14" y="10" width="4" height="1" fill={p.leafLight} />
        </>
      ) : isGiant ? (
        <>
          {/* Elder Great-Tree (Huge!) */}
          {/* Wide gnarled trunk + roots */}
          <rect x="9" y="16" width="14" height="12" fill={p.trunk} />
          <rect x="9" y="16" width="3" height="12" fill={p.trunkDark} />
          <rect x="20" y="16" width="3" height="12" fill={p.trunkMid} />
          <rect x="6" y="25" width="4" height="3" fill={p.trunkDark} />
          <rect x="22" y="25" width="4" height="3" fill={p.trunkMid} />
          <rect x="13" y="26" width="6" height="2" fill={p.trunkDark} />
          <rect x="8" y="16" width="1" height="12" fill="#0B0E14" />
          <rect x="23" y="16" width="1" height="12" fill="#0B0E14" />
          {/* Huge tiered canopy */}
          <rect x="3" y="9" width="26" height="9" fill="#0B0E14" />
          <rect x="4" y="10" width="24" height="7" fill={p.leafDark} />
          <rect x="5" y="6" width="22" height="9" fill={p.leafMain} />
          <rect x="7" y="3" width="18" height="6" fill={p.leafMain} />
          <rect x="9" y="2" width="14" height="3" fill={p.leafLight} />
          <rect x="6" y="9" width="8" height="3" fill={p.leafLight} />
          <rect x="19" y="7" width="6" height="3" fill={p.leafLight} />
          <rect x="4" y="14" width="6" height="3" fill={p.leafDark} />
          <rect x="22" y="13" width="6" height="4" fill={p.leafDark} />
          {/* Damage notches */}
          {damageStage >= 1 && <rect x="18" y="21" width="5" height="2" fill="#1C0E07" />}
          {damageStage >= 2 && <rect x="15" y="20" width="8" height="4" fill="#120804" />}
          {damageStage >= 3 && <rect x="12" y="20" width="11" height="5" fill="#0B0E14" />}
        </>
      ) : (
        <>
          {/* Medium / Large Tree */}
          <rect x="13" y="16" width="6" height="12" fill={p.trunk} />
          <rect x="13" y="16" width="2" height="12" fill={p.trunkDark} />
          <rect x="11" y="26" width="3" height="2" fill={p.trunkDark} />
          <rect x="18" y="26" width="3" height="2" fill={p.trunkMid} />
          <rect x="12" y="16" width="1" height="12" fill="#0B0E14" />
          <rect x="19" y="16" width="1" height="12" fill="#0B0E14" />
          {/* Damage axe notches */}
          {damageStage >= 1 && <rect x="16" y="21" width="3" height="2" fill="#1C0E07" />}
          {damageStage >= 2 && <rect x="14" y="20" width="5" height="4" fill="#120804" />}
          {damageStage >= 3 && <rect x="13" y="19" width="6" height="5" fill="#0B0E14" />}
          {/* Canopy outline + layers */}
          <rect x="6" y="9" width="20" height="8" fill="#0B0E14" />
          <rect x="7" y="10" width="18" height="6" fill={p.leafDark} />
          <rect x="8" y="6" width="16" height="8" fill={p.leafMain} />
          <rect x="10" y="3" width="12" height="5" fill={p.leafMain} />
          <rect x="11" y="3" width="10" height="2" fill={p.leafLight} />
          <rect x="8" y="8" width="6" height="3" fill={p.leafLight} />
          <rect x="18" y="11" width="6" height="4" fill={p.leafDark} />
        </>
      )}

      {/* VISIBLE SKILL ESSENCE SAP (glowing purple dripping sap + bark veins!) */}
      {isEssence && (
        <g>
          {/* Glowing bark vein */}
          <rect x={isGiant ? 11 : 14} y="17" width="1" height="5" fill="#C084FC" />
          <rect x={isGiant ? 12 : 14} y="19" width="2" height="1" fill="#E879F9" />
          <rect x={isGiant ? 11 : 13} y="22" width="2" height="2" fill="#A855F7" />
          {/* Dripping glowing sap beads from canopy */}
          <rect x={isGiant ? 6 : 9} y="16" width="2" height="3" fill="#A855F7" />
          <rect x={isGiant ? 6 : 9} y="18" width="1" height="1" fill="#F0ABFC" />
          <rect x={isGiant ? 6 : 9} y="20" width="1" height="2" fill="#C084FC" />
          <rect x={isGiant ? 24 : 21} y="15" width="2" height="2" fill="#C084FC" />
          <rect x={isGiant ? 25 : 22} y="18" width="1" height="2" fill="#F0ABFC" />
          {/* Canopy essence glow specks */}
          <rect x="10" y="8" width="2" height="2" fill="#E879F9" />
          <rect x="20" y="10" width="2" height="1" fill="#C084FC" />
          <rect x="15" y="6" width="1" height="1" fill="#FFFFFF" />
        </g>
      )}

      {/* VISIBLE RELIC DUST (golden runes + floating shimmering pixel dust!) */}
      {isRelic && (
        <g>
          {/* Golden rune carved on trunk */}
          <rect x={isGiant ? 16 : 15} y="18" width="2" height="1" fill="#FEF08A" />
          <rect x={isGiant ? 15 : 15} y="19" width="1" height="3" fill="#FACC15" />
          <rect x={isGiant ? 18 : 16} y="19" width="1" height="3" fill="#FACC15" />
          <rect x={isGiant ? 16 : 15} y="22" width="2" height="1" fill="#EAB308" />
          {/* Shimmering golden relic dust motes around canopy */}
          <rect x={isGiant ? 3 : 6} y="5" width="2" height="2" fill="#FEF08A" />
          <rect x={isGiant ? 27 : 24} y="6" width="2" height="2" fill="#FACC15" />
          <rect x={isGiant ? 26 : 23} y="19" width="1" height="1" fill="#FEF08A" />
          <rect x={isGiant ? 5 : 7} y="21" width="1" height="1" fill="#FDE047" />
          <rect x="14" y="12" width="2" height="2" fill="#FDE047" />
          <rect x="15" y="12" width="1" height="1" fill="#FFFFFF" />
        </g>
      )}
    </svg>
  );
};

/**
 * Pure pixelated stone/ore boulder renderer for all 5 sizes & types.
 * Explicitly displays protruding Ore chunks, Refined crystal clusters, or Astral star-geode spires!
 */
export const PixelStoneNode: React.FC<{
  type: GatherNodeType;
  paletteKey: ActiveGatherSource['paletteKey'];
  damageStage: number; // 0..3+
  size?: number;
  className?: string;
}> = ({ type, paletteKey, damageStage, size = 148, className = '' }) => {
  const p = getStoneThemePalette(paletteKey);
  const isSmall = type === 'pebble_rock';
  const hasOre = type === 'ore_vein' || type === 'refined_vein' || type === 'astral_geode';
  const hasRefined = type === 'refined_vein' || type === 'astral_geode';
  const hasAstral = type === 'astral_geode';
  const isHuge = type === 'astral_geode';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      shapeRendering="crispEdges"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    >
      {/* Pixel Ground Shadow */}
      <rect
        x={isSmall ? 9 : isHuge ? 3 : 6}
        y={28}
        width={isSmall ? 14 : isHuge ? 26 : 20}
        height={2}
        fill="#0B0E14"
        opacity="0.5"
      />

      {isSmall ? (
        <>
          {/* Loose Boulder (Small) */}
          <rect x="9" y="19" width="14" height="9" fill={p.rockOutline} />
          <rect x="11" y="17" width="10" height="3" fill={p.rockOutline} />
          <rect x="10" y="20" width="12" height="7" fill={p.rockDark} />
          <rect x="11" y="18" width="10" height="7" fill={p.rockMain} />
          <rect x="12" y="18" width="5" height="3" fill={p.rockLight} />
          <rect x="11" y="21" width="2" height="2" fill={p.rockLight} />
          {damageStage >= 1 && (
            <>
              <rect x="15" y="19" width="1" height="4" fill="#0B0E14" />
              <rect x="16" y="22" width="1" height="3" fill="#0B0E14" />
            </>
          )}
        </>
      ) : isHuge ? (
        <>
          {/* Astral Star-Geode (Huge!) */}
          <rect x="3" y="14" width="26" height="14" fill={p.rockOutline} />
          <rect x="5" y="10" width="22" height="6" fill={p.rockOutline} />
          <rect x="8" y="7" width="16" height="5" fill={p.rockOutline} />
          <rect x="4" y="15" width="24" height="12" fill={p.rockDark} />
          <rect x="6" y="11" width="20" height="14" fill={p.rockMain} />
          <rect x="9" y="8" width="14" height="10" fill={p.rockMain} />
          <rect x="9" y="9" width="8" height="4" fill={p.rockLight} />
          <rect x="6" y="13" width="5" height="4" fill={p.rockLight} />
          {/* Dark geode hollow center */}
          <rect x="10" y="14" width="12" height="9" fill="#1A0F2E" />
          <rect x="12" y="13" width="8" height="11" fill="#110920" />
        </>
      ) : (
        <>
          {/* Medium / Large Boulder */}
          <rect x="5" y="15" width="22" height="13" fill={p.rockOutline} />
          <rect x="7" y="11" width="18" height="5" fill={p.rockOutline} />
          <rect x="10" y="9" width="12" height="3" fill={p.rockOutline} />
          <rect x="6" y="16" width="20" height="11" fill={p.rockDark} />
          <rect x="8" y="12" width="16" height="13" fill={p.rockMain} />
          <rect x="11" y="10" width="10" height="6" fill={p.rockMain} />
          <rect x="10" y="11" width="6" height="4" fill={p.rockLight} />
          <rect x="8" y="15" width="4" height="3" fill={p.rockLight} />
        </>
      )}

      {/* VISIBLE ORE CHUNKS (orange/amber metallic seams sticking out!) */}
      {hasOre && (
        <g>
          <rect x="9" y="17" width="4" height="3" fill="#EA580C" />
          <rect x="9" y="17" width="2" height="2" fill="#FDBA74" />
          <rect x="19" y="19" width="4" height="4" fill="#C2410C" />
          <rect x="20" y="19" width="2" height="2" fill="#FB923C" />
          <rect x="20" y="20" width="1" height="1" fill="#FEF08A" />
          <rect x="14" y="23" width="3" height="2" fill="#FB923C" />
        </g>
      )}

      {/* VISIBLE REFINED ORE CRYSTALS (bright cyan protruding crystal spikes!) */}
      {hasRefined && (
        <g>
          <rect x="10" y="7" width="3" height="6" fill="#0891B2" />
          <rect x="11" y="5" width="2" height="4" fill="#22D3EE" />
          <rect x="11" y="5" width="1" height="2" fill="#CFFAFE" />
          <rect x="21" y="11" width="3" height="5" fill="#06B6D4" />
          <rect x="22" y="9" width="2" height="3" fill="#67E8F9" />
          <rect x="6" y="17" width="2" height="4" fill="#22D3EE" />
        </g>
      )}

      {/* VISIBLE ASTRAL ORE STAR-GEODE (glowing magenta/violet crystal spires & sparkles!) */}
      {hasAstral && (
        <g>
          {/* Geode interior astral cluster */}
          <rect x="14" y="11" width="4" height="10" fill="#A21CAF" />
          <rect x="15" y="9" width="2" height="9" fill="#E879F9" />
          <rect x="15" y="9" width="1" height="4" fill="#FFFFFF" />
          <rect x="11" y="16" width="3" height="5" fill="#C026D3" />
          <rect x="12" y="15" width="1" height="3" fill="#F5D0FE" />
          <rect x="18" y="16" width="3" height="5" fill="#9333EA" />
          <rect x="19" y="15" width="1" height="3" fill="#E9D5FF" />
          {/* Orbiting pixel starlight motes */}
          <rect x="4" y="6" width="2" height="2" fill="#F0ABFC" />
          <rect x="26" y="7" width="2" height="2" fill="#C4B5FD" />
          <rect x="16" y="3" width="2" height="2" fill="#FFFFFF" />
          <rect x="3" y="18" width="1" height="1" fill="#E879F9" />
          <rect x="28" y="19" width="1" height="1" fill="#67E8F9" />
        </g>
      )}

      {/* Damage Crack Lines */}
      {!isSmall && damageStage >= 1 && (
        <g>
          <rect x="15" y="11" width="1" height="5" fill="#0B0E14" />
          <rect x="14" y="16" width="1" height="4" fill="#0B0E14" />
          <rect x="15" y="20" width="1" height="4" fill="#0B0E14" />
        </g>
      )}
      {!isSmall && damageStage >= 2 && (
        <g>
          <rect x="16" y="15" width="4" height="1" fill="#0B0E14" />
          <rect x="20" y="16" width="2" height="2" fill="#0B0E14" />
          <rect x="11" y="18" width="3" height="1" fill="#0B0E14" />
          <rect x="9" y="19" width="2" height="2" fill="#0B0E14" />
        </g>
      )}
      {!isSmall && damageStage >= 3 && (
        <g>
          <rect x="12" y="12" width="1" height="3" fill="#0B0E14" />
          <rect x="18" y="21" width="3" height="2" fill="#0B0E14" />
          <rect x="10" y="23" width="4" height="2" fill="#0B0E14" />
        </g>
      )}
    </svg>
  );
};
