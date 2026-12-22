import React from 'react';

const INK = '#0B0E14';

export type GuideContinentId = 'pelagos' | 'terravora' | 'aetheris' | 'horizon';

export const ContinentCrestLogo: React.FC<{
  continent: GuideContinentId;
  size?: number;
  framed?: boolean;
  className?: string;
}> = ({ continent, size = 36, framed = true, className = '' }) => {
  const innerSize = framed ? Math.round(size * 0.78) : size;
  const bg =
    continent === 'terravora'
      ? '#26140A'
      : continent === 'aetheris'
      ? '#0A1E34'
      : continent === 'horizon'
      ? '#1B142C'
      : '#0B1E30';
  const border =
    continent === 'terravora'
      ? '#D97706'
      : continent === 'aetheris'
      ? '#7DD3FC'
      : continent === 'horizon'
      ? '#F59E0B'
      : '#38BDF8';

  const glyph = (
    <svg
      width={innerSize}
      height={innerSize}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${!framed ? className : ''}`}
      aria-hidden="true"
    >
      {continent === 'pelagos' && (
        <>
          {/* Sky & Golden Sun Spark */}
          <rect x="1" y="1" width="14" height="8" fill="#0C4A6E" />
          <rect x="11" y="2" width="3" height="3" fill="#FDE047" />
          <rect x="12" y="1" width="1" height="1" fill="#FEF08A" />
          <rect x="2" y="2" width="2" height="1" fill="#BAE6FD" />
          {/* Island Cliff & Lighthouse Spire */}
          <rect x="3" y="8" width="10" height="3" fill="#15803D" />
          <rect x="4" y="7" width="8" height="2" fill="#22C55E" />
          <rect x="6" y="3" width="4" height="6" fill="#E2E8F0" />
          <rect x="7" y="4" width="2" height="2" fill="#FBBF24" />
          <rect x="6" y="2" width="4" height="1" fill="#EF4444" />
          <rect x="7" y="1" width="2" height="1" fill="#F87171" />
          {/* Azure Sea Waves */}
          <rect x="1" y="10" width="14" height="5" fill="#0284C7" />
          <rect x="2" y="11" width="3" height="1" fill="#7DD3FC" />
          <rect x="7" y="12" width="4" height="1" fill="#BAE6FD" />
          <rect x="11" y="11" width="3" height="1" fill="#7DD3FC" />
          <rect x="3" y="13" width="5" height="1" fill="#38BDF8" />
        </>
      )}

      {continent === 'terravora' && (
        <>
          {/* Canyon Sky & Twin Suns */}
          <rect x="1" y="1" width="14" height="7" fill="#7C2D12" />
          <rect x="6" y="2" width="4" height="4" fill="#FBBF24" />
          <rect x="7" y="3" width="2" height="2" fill="#FEF08A" />
          {/* Terracotta Mesa Peaks */}
          <rect x="1" y="7" width="5" height="5" fill="#B45309" />
          <rect x="2" y="6" width="3" height="2" fill="#D97706" />
          <rect x="10" y="6" width="5" height="6" fill="#9A3412" />
          <rect x="11" y="5" width="3" height="2" fill="#EA580C" />
          {/* Central Sunforge Monolith */}
          <rect x="5" y="6" width="6" height="9" fill="#451A03" />
          <rect x="6" y="7" width="4" height="7" fill="#D97706" />
          <rect x="7" y="8" width="2" height="5" fill="#FDE047" />
          <rect x="6" y="10" width="4" height="1" fill="#FEF08A" />
          {/* Canyon Floor */}
          <rect x="1" y="12" width="14" height="3" fill="#78350F" />
          <rect x="2" y="13" width="4" height="1" fill="#F59E0B" />
          <rect x="10" y="13" width="4" height="1" fill="#F59E0B" />
        </>
      )}

      {continent === 'aetheris' && (
        <>
          {/* High Azure Sky */}
          <rect x="1" y="1" width="14" height="14" fill="#0C4A6E" />
          <rect x="2" y="2" width="12" height="6" fill="#0284C7" />
          <rect x="3" y="2" width="3" height="1" fill="#E0F2FE" />
          <rect x="10" y="3" width="3" height="1" fill="#BAE6FD" />
          {/* Sky Pagoda Spire & Rotating Brass Halo */}
          <rect x="6" y="2" width="4" height="1" fill="#FDE047" />
          <rect x="7" y="1" width="2" height="1" fill="#FEF08A" />
          <rect x="5" y="4" width="6" height="1" fill="#E0F2FE" />
          <rect x="6" y="5" width="4" height="4" fill="#F8FAFC" />
          <rect x="7" y="6" width="2" height="2" fill="#38BDF8" />
          {/* Floating Cloud Isle Base */}
          <rect x="3" y="9" width="10" height="2" fill="#E0F2FE" />
          <rect x="4" y="11" width="8" height="2" fill="#7DD3FC" />
          <rect x="6" y="13" width="4" height="1" fill="#38BDF8" />
          <rect x="2" y="10" width="2" height="1" fill="#FFFFFF" />
          <rect x="12" y="10" width="2" height="1" fill="#FFFFFF" />
        </>
      )}

      {continent === 'horizon' && (
        <>
          {/* Parted Storm Clouds */}
          <rect x="1" y="1" width="14" height="10" fill="#1E1B4B" />
          <rect x="1" y="2" width="4" height="3" fill="#4338CA" />
          <rect x="11" y="2" width="4" height="3" fill="#4338CA" />
          <rect x="2" y="4" width="3" height="2" fill="#6366F1" />
          <rect x="11" y="4" width="3" height="2" fill="#6366F1" />
          {/* Rising Eastern Sun */}
          <rect x="5" y="5" width="6" height="5" fill="#F59E0B" />
          <rect x="6" y="4" width="4" height="5" fill="#FDE047" />
          <rect x="7" y="6" width="2" height="3" fill="#FEF9C3" />
          {/* Sea Horizon & Gold Reflection */}
          <rect x="1" y="10" width="14" height="5" fill="#0F172A" />
          <rect x="4" y="11" width="8" height="1" fill="#FBBF24" />
          <rect x="6" y="12" width="4" height="1" fill="#FDE047" />
          <rect x="7" y="13" width="2" height="1" fill="#F59E0B" />
        </>
      )}
    </svg>
  );

  if (!framed) return glyph;

  return (
    <div
      className={`inline-flex items-center justify-center rounded-lg border-2 shrink-0 select-none ${className}`}
      style={{ width: size, height: size, backgroundColor: bg, borderColor: border }}
    >
      {glyph}
    </div>
  );
};

export const GuideFeatureLogo: React.FC<{
  featureId: string;
  size?: number;
  className?: string;
}> = ({ featureId, size = 24, className = '' }) => {
  const c = {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    shapeRendering: 'crispEdges' as const,
    className: `pixelated shrink-0 ${className}`,
    'aria-hidden': true as const,
  };

  switch (featureId) {
    case 'world_map':
    case 'terra_world_map':
      return (
        <svg {...c}>
          {/* Fantasy Rolled Travel Chart & Compass Pin */}
          <rect x="2" y="2" width="12" height="12" fill="#78350F" />
          <rect x="3" y="3" width="10" height="10" fill="#FDE68A" />
          <rect x="4" y="4" width="8" height="8" fill="#FEF3C7" />
          {featureId === 'terra_world_map' ? (
            <>
              <rect x="4" y="5" width="4" height="4" fill="#EA580C" />
              <rect x="8" y="7" width="4" height="4" fill="#B45309" />
              <rect x="6" y="8" width="2" height="2" fill="#FBBF24" />
            </>
          ) : (
            <>
              <rect x="4" y="4" width="8" height="8" fill="#0284C7" />
              <rect x="5" y="5" width="3" height="3" fill="#22C55E" />
              <rect x="9" y="8" width="3" height="3" fill="#4ADE80" />
            </>
          )}
          {/* Red Cartographer Pin / Compass */}
          <rect x="9" y="4" width="2" height="2" fill="#EF4444" />
          <rect x="5" y="10" width="4" height="1" fill="#F59E0B" />
        </svg>
      );

    case 'directory':
    case 'terra_coop_dungeons':
      return (
        <svg {...c}>
          {/* Dungeon Archway & Crossed Blades */}
          <rect x="2" y="2" width="12" height="12" fill="#334155" />
          <rect x="4" y="4" width="8" height="10" fill="#0F172A" />
          <rect x="5" y="5" width="6" height="9" fill={featureId === 'terra_coop_dungeons' ? '#7C2D12' : '#1E293B'} />
          <rect x="7" y="6" width="2" height="6" fill={featureId === 'terra_coop_dungeons' ? '#F97316' : '#38BDF8'} />
          <rect x="5" y="8" width="6" height="2" fill={featureId === 'terra_coop_dungeons' ? '#FDE047' : '#BAE6FD'} />
          <rect x="3" y="13" width="10" height="2" fill="#64748B" />
        </svg>
      );

    case 'familiars':
      return (
        <svg {...c}>
          {/* Spirit Egg on Mossy Grove Pedestal */}
          <rect x="5" y="2" width="6" height="2" fill="#A7F3D0" />
          <rect x="4" y="4" width="8" height="6" fill="#34D399" />
          <rect x="5" y="10" width="6" height="2" fill="#059669" />
          <rect x="6" y="4" width="2" height="2" fill="#ECFDF5" />
          <rect x="9" y="7" width="2" height="2" fill="#FDE047" />
          <rect x="5" y="7" width="2" height="2" fill="#10B981" />
          <rect x="3" y="12" width="10" height="3" fill="#4D7C0F" />
          <rect x="4" y="12" width="8" height="1" fill="#84CC16" />
        </svg>
      );

    case 'fortune_chest':
      return (
        <svg {...c}>
          {/* Valenport Golden Treasure Chest */}
          <rect x="2" y="4" width="12" height="9" fill="#92400E" />
          <rect x="3" y="3" width="10" height="2" fill="#B45309" />
          <rect x="2" y="7" width="12" height="2" fill="#FBBF24" />
          <rect x="4" y="4" width="2" height="9" fill="#F59E0B" />
          <rect x="10" y="4" width="2" height="9" fill="#F59E0B" />
          <rect x="7" y="6" width="2" height="4" fill="#FEF08A" />
          <rect x="7" y="8" width="2" height="1" fill={INK} />
        </svg>
      );

    case 'order':
    case 'terra_bounties_order':
      return (
        <svg {...c}>
          {/* Abyssal Order Hooded Rift Eye */}
          <rect x="3" y="2" width="10" height="12" fill="#4C1D95" />
          <rect x="4" y="3" width="8" height="10" fill="#2E1065" />
          <rect x="3" y="6" width="10" height="4" fill="#C026D3" />
          <rect x="5" y="6" width="6" height="4" fill="#F472B6" />
          <rect x="7" y="6" width="2" height="4" fill={INK} />
          <rect x="7" y="7" width="1" height="2" fill="#FDE047" />
          <rect x="6" y="1" width="4" height="1" fill="#E879F9" />
        </svg>
      );

    case 'faction_wars':
      return (
        <svg {...c}>
          {/* Crimson War Standard & Crossed Blades */}
          <rect x="3" y="2" width="2" height="12" fill="#CBD5E1" />
          <rect x="5" y="2" width="9" height="8" fill="#DC2626" />
          <rect x="6" y="3" width="7" height="6" fill="#EF4444" />
          <rect x="8" y="4" width="3" height="4" fill="#FDE047" />
          <rect x="5" y="10" width="3" height="2" fill="#991B1B" />
          <rect x="11" y="10" width="3" height="2" fill="#991B1B" />
          <rect x="2" y="14" width="4" height="1" fill="#94A3B8" />
        </svg>
      );

    case 'reputation_harbour':
    case 'terra_rep_trade':
      return (
        <svg {...c}>
          {/* Pixel Auction Gavel & Crystal Coin */}
          <rect x="3" y="2" width="6" height="4" fill="#F59E0B" />
          <rect x="4" y="3" width="4" height="2" fill="#FDE047" />
          <rect x="5" y="6" width="2" height="6" fill="#B45309" />
          <rect x="4" y="12" width="4" height="2" fill="#78350F" />
          <rect x="11" y="4" width="2" height="1" fill="#BAE6FD" />
          <rect x="10" y="5" width="4" height="4" fill="#38BDF8" />
          <rect x="11" y="6" width="2" height="2" fill="#E0F2FE" />
          <rect x="11" y="9" width="2" height="1" fill="#0284C7" />
          <rect x="9" y="12" width="6" height="2" fill="#475569" />
        </svg>
      );

    case 'outposts_dispatches':
      return (
        <svg {...c}>
          {/* Watchtower Beacon & Signal Lantern */}
          <rect x="6" y="1" width="4" height="2" fill="#FDE047" />
          <rect x="5" y="3" width="6" height="3" fill="#F59E0B" />
          <rect x="6" y="4" width="4" height="2" fill="#FEF9C3" />
          <rect x="5" y="6" width="6" height="8" fill="#475569" />
          <rect x="6" y="7" width="4" height="6" fill="#64748B" />
          <rect x="7" y="10" width="2" height="4" fill="#1E293B" />
          <rect x="3" y="14" width="10" height="1" fill="#334155" />
        </svg>
      );

    case 'combat_and_sanctuary':
    case 'terra_sanctuary':
      return (
        <svg {...c}>
          {/* Sanctuary Altar & Radiant Star */}
          <rect x="7" y="1" width="2" height="4" fill="#FEF08A" />
          <rect x="5" y="2" width="6" height="2" fill="#86EFAC" />
          <rect x="6" y="5" width="4" height="3" fill="#34D399" />
          <rect x="4" y="8" width="8" height="2" fill="#E2E8F0" />
          <rect x="5" y="10" width="6" height="3" fill="#94A3B8" />
          <rect x="3" y="13" width="10" height="2" fill="#64748B" />
        </svg>
      );

    case 'terra_ascension':
    case 'class_ascension':
      return (
        <svg {...c}>
          {/* Ascended Sovereign Crown */}
          <rect x="2" y="5" width="2" height="6" fill="#F59E0B" />
          <rect x="7" y="3" width="2" height="8" fill="#FDE047" />
          <rect x="12" y="5" width="2" height="6" fill="#F59E0B" />
          <rect x="4" y="8" width="8" height="4" fill="#FBBF24" />
          <rect x="3" y="11" width="10" height="2" fill="#D97706" />
          <rect x="7" y="9" width="2" height="2" fill="#38BDF8" />
          <rect x="4" y="9" width="1" height="1" fill="#F43F5E" />
          <rect x="11" y="9" width="1" height="1" fill="#F43F5E" />
        </svg>
      );

    case 'terra_ranks':
      return (
        <svg {...c}>
          {/* Vanguard Rank Ribbon & Medallion */}
          <rect x="4" y="1" width="3" height="5" fill="#EF4444" />
          <rect x="9" y="1" width="3" height="5" fill="#3B82F6" />
          <rect x="4" y="5" width="8" height="8" fill="#F59E0B" />
          <rect x="5" y="6" width="6" height="6" fill="#FDE047" />
          <rect x="7" y="7" width="2" height="4" fill="#B45309" />
          <rect x="6" y="8" width="4" height="2" fill="#B45309" />
          <rect x="7" y="8" width="2" height="2" fill="#FEF9C3" />
        </svg>
      );

    case 'terra_deep_mines':
    case 'deep_mines':
      return (
        <svg {...c}>
          {/* Mine Shaft & Glowing Amber Ore */}
          <rect x="2" y="2" width="12" height="3" fill="#78350F" />
          <rect x="3" y="5" width="2" height="9" fill="#92400E" />
          <rect x="11" y="5" width="2" height="9" fill="#92400E" />
          <rect x="5" y="5" width="6" height="9" fill="#1C1917" />
          <rect x="7" y="6" width="2" height="3" fill="#FDE047" />
          <rect x="6" y="10" width="4" height="3" fill="#F59E0B" />
          <rect x="7" y="11" width="2" height="2" fill="#FEF08A" />
        </svg>
      );

    case 'terra_gear_gems':
      return (
        <svg {...c}>
          {/* Sunforge Faceted Ruby Gem & Anvil */}
          <rect x="5" y="2" width="6" height="2" fill="#FDA4AF" />
          <rect x="3" y="4" width="10" height="4" fill="#F43F5E" />
          <rect x="5" y="8" width="6" height="2" fill="#E11D48" />
          <rect x="7" y="10" width="2" height="2" fill="#9F1239" />
          <rect x="6" y="4" width="3" height="2" fill="#FFE4E6" />
          <rect x="3" y="12" width="10" height="3" fill="#475569" />
          <rect x="4" y="12" width="8" height="1" fill="#94A3B8" />
        </svg>
      );

    case 'terra_cauldron_troops':
      return (
        <svg {...c}>
          {/* Bubbling Earthhearth Cauldron */}
          <rect x="6" y="1" width="2" height="2" fill="#4ADE80" />
          <rect x="9" y="2" width="2" height="2" fill="#86EFAC" />
          <rect x="4" y="4" width="8" height="2" fill="#10B981" />
          <rect x="3" y="6" width="10" height="6" fill="#334155" />
          <rect x="4" y="7" width="8" height="4" fill="#1E293B" />
          <rect x="5" y="12" width="2" height="2" fill="#F97316" />
          <rect x="9" y="12" width="2" height="2" fill="#FBBF24" />
          <rect x="7" y="12" width="2" height="2" fill="#EF4444" />
        </svg>
      );

    case 'terra_combat_mastery':
    default:
      return (
        <svg {...c}>
          {/* Crossed Blade & Elemental Guard Spark */}
          <rect x="2" y="11" width="3" height="3" fill="#92400E" />
          <rect x="4" y="9" width="3" height="3" fill="#FBBF24" />
          <rect x="6" y="7" width="3" height="3" fill="#F8FAFC" />
          <rect x="8" y="5" width="3" height="3" fill="#E2E8F0" />
          <rect x="10" y="3" width="4" height="3" fill="#38BDF8" />
          <rect x="10" y="10" width="4" height="4" fill="#F97316" />
          <rect x="11" y="11" width="2" height="2" fill="#FEF08A" />
        </svg>
      );
  }
};

export const PixelBrochureCompass: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 22, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="14" fill="#B45309" />
    <rect x="1" y="7" width="14" height="2" fill="#B45309" />
    <rect x="4" y="4" width="8" height="8" fill="#78350F" />
    <rect x="5" y="5" width="6" height="6" fill="#FDE68A" />
    <rect x="7" y="2" width="2" height="5" fill="#DC2626" />
    <rect x="7" y="9" width="2" height="5" fill="#0284C7" />
    <rect x="7" y="7" width="2" height="2" fill="#0B0E14" />
  </svg>
);

export const PixelWaxSeal: React.FC<{
  tone?: 'crimson' | 'emerald' | 'amber' | 'indigo' | 'sky';
  status?: 'stamped' | 'locked' | 'open';
  size?: number;
  className?: string;
}> = ({ tone = 'crimson', status = 'open', size = 28, className = '' }) => {
  const outer =
    tone === 'emerald'
      ? '#059669'
      : tone === 'amber'
      ? '#D97706'
      : tone === 'indigo'
      ? '#4338CA'
      : tone === 'sky'
      ? '#0284C7'
      : '#BE123C';
  const inner =
    tone === 'emerald'
      ? '#34D399'
      : tone === 'amber'
      ? '#FBBF24'
      : tone === 'indigo'
      ? '#818CF8'
      : tone === 'sky'
      ? '#38BDF8'
      : '#F43F5E';
  const core =
    tone === 'emerald'
      ? '#ECFDF5'
      : tone === 'amber'
      ? '#FEF9C3'
      : tone === 'indigo'
      ? '#E0E7FF'
      : tone === 'sky'
      ? '#E0F2FE'
      : '#FFE4E6';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
      aria-hidden="true"
    >
      {/* Scalloped Pixel Wax Seal */}
      <rect x="4" y="1" width="8" height="14" fill={outer} />
      <rect x="1" y="4" width="14" height="8" fill={outer} />
      <rect x="2" y="2" width="12" height="12" fill={outer} />
      <rect x="3" y="3" width="10" height="10" fill={inner} />
      <rect x="4" y="4" width="8" height="8" fill={outer} />
      {status === 'stamped' ? (
        <>
          <rect x="5" y="8" width="2" height="2" fill={core} />
          <rect x="7" y="9" width="2" height="2" fill={core} />
          <rect x="9" y="6" width="2" height="3" fill={core} />
        </>
      ) : status === 'locked' ? (
        <>
          <rect x="6" y="4" width="4" height="3" fill={core} />
          <rect x="7" y="5" width="2" height="2" fill={outer} />
          <rect x="5" y="7" width="6" height="4" fill={core} />
        </>
      ) : (
        <>
          <rect x="7" y="4" width="2" height="8" fill={core} />
          <rect x="4" y="7" width="8" height="2" fill={core} />
          <rect x="6" y="6" width="4" height="4" fill={inner} />
          <rect x="7" y="7" width="2" height="2" fill={core} />
        </>
      )}
    </svg>
  );
};

export const PixelLockCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 22,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="5" y="2" width="6" height="2" fill="#94A3B8" />
    <rect x="4" y="4" width="2" height="3" fill="#CBD5E1" />
    <rect x="10" y="4" width="2" height="3" fill="#CBD5E1" />
    <rect x="3" y="7" width="10" height="7" fill="#475569" />
    <rect x="4" y="8" width="8" height="5" fill="#64748B" />
    <rect x="7" y="9" width="2" height="3" fill="#0B0E14" />
  </svg>
);

export const PixelCheckCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="12" height="12" fill="#065F46" />
    <rect x="3" y="3" width="10" height="10" fill="#10B981" />
    <rect x="4" y="8" width="2" height="2" fill="#ECFDF5" />
    <rect x="6" y="10" width="2" height="2" fill="#ECFDF5" />
    <rect x="8" y="8" width="2" height="2" fill="#ECFDF5" />
    <rect x="10" y="6" width="2" height="2" fill="#ECFDF5" />
  </svg>
);

export const PixelRankCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 18,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    {/* Crossed Swords & Sovereign Shield */}
    <rect x="2" y="2" width="2" height="2" fill="#F8FAFC" />
    <rect x="4" y="4" width="2" height="2" fill="#E2E8F0" />
    <rect x="12" y="2" width="2" height="2" fill="#F8FAFC" />
    <rect x="10" y="4" width="2" height="2" fill="#E2E8F0" />
    <rect x="5" y="5" width="6" height="6" fill="#F59E0B" />
    <rect x="6" y="6" width="4" height="4" fill="#FDE047" />
    <rect x="3" y="11" width="3" height="3" fill="#CBD5E1" />
    <rect x="10" y="11" width="3" height="3" fill="#CBD5E1" />
    <rect x="7" y="11" width="2" height="3" fill="#B45309" />
  </svg>
);

export const PixelHearthCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 24,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="7" y="1" width="2" height="3" fill="#FEF08A" />
    <rect x="5" y="4" width="6" height="4" fill="#F97316" />
    <rect x="6" y="5" width="4" height="4" fill="#FBBF24" />
    <rect x="4" y="7" width="8" height="4" fill="#EA580C" />
    <rect x="7" y="7" width="2" height="3" fill="#FEF9C3" />
    <rect x="2" y="11" width="12" height="2" fill="#78350F" />
    <rect x="3" y="13" width="10" height="2" fill="#451A03" />
  </svg>
);

export const PixelOddsCrest: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="3" y="2" width="10" height="12" fill="#92400E" />
    <rect x="4" y="3" width="8" height="10" fill="#FEF3C7" />
    <rect x="5" y="5" width="2" height="2" fill="#D97706" />
    <rect x="8" y="5" width="3" height="2" fill="#1E293B" />
    <rect x="5" y="8" width="2" height="2" fill="#0EA5E9" />
    <rect x="8" y="8" width="3" height="2" fill="#1E293B" />
    <rect x="5" y="11" width="6" height="1" fill="#64748B" />
  </svg>
);

export const PixelArrowRight: React.FC<{
  color?: string;
  size?: number;
  className?: string;
}> = ({ color = '#FBBF24', size = 10, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 8 8"
    shapeRendering="crispEdges"
    className={`pixelated shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="1" y="1" width="2" height="6" fill={color} />
    <rect x="3" y="2" width="2" height="4" fill={color} />
    <rect x="5" y="3" width="2" height="2" fill={color} />
  </svg>
);
