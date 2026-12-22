import React from 'react';
import {
  ArmyCorpsEmblemShape,
  ArmyCorpsRole,
  RaidFactionId,
  RegimentRole,
  SettlementRank,
  TroopUnitId,
} from '../types/game';
import { TROOP_UNITS } from '../data/troopData';
import { FactionLogo, raidFactionToGameFaction } from './FactionLogo';

export const UnitLogo: React.FC<{
  unitId: TroopUnitId;
  size?: number;
  count?: number;
  showTier?: boolean;
}> = ({ unitId, size = 34, count, showTier = true }) => {
  const def = TROOP_UNITS[unitId];

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-xl border-2 shrink-0 select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: def.badgeBg,
        borderColor: def.accentHex,
      }}
      title={`T${def.tier} ${def.name} (${def.power} PWR)`}
    >
      <svg
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="pixelated"
      >
        {unitId === 'swordsman' && (
          <>
            <rect x="3" y="4" width="6" height="8" fill="#B91C1C" />
            <rect x="4" y="5" width="4" height="6" fill="#EF4444" />
            <rect x="5" y="6" width="2" height="4" fill="#FDE047" />
            <rect x="11" y="2" width="2" height="8" fill="#E2E8F0" />
            <rect x="9" y="9" width="5" height="2" fill="#F59E0B" />
            <rect x="11" y="11" width="2" height="3" fill="#78350F" />
          </>
        )}
        {unitId === 'ranger' && (
          <>
            <rect x="4" y="2" width="2" height="12" fill="#92400E" />
            <rect x="6" y="2" width="3" height="2" fill="#B45309" />
            <rect x="6" y="12" width="3" height="2" fill="#B45309" />
            <rect x="8" y="4" width="1" height="8" fill="#CBD5E1" />
            <rect x="4" y="7" width="9" height="2" fill="#22C55E" />
            <rect x="12" y="6" width="2" height="4" fill="#E2E8F0" />
          </>
        )}
        {unitId === 'mage' && (
          <>
            <rect x="7" y="5" width="2" height="9" fill="#92400E" />
            <rect x="5" y="2" width="6" height="5" fill="#0EA5E9" />
            <rect x="6" y="3" width="4" height="3" fill="#7DD3FC" />
            <rect x="7" y="1" width="2" height="2" fill="#E0F2FE" />
            <rect x="3" y="5" width="2" height="2" fill="#38BDF8" />
            <rect x="11" y="5" width="2" height="2" fill="#38BDF8" />
          </>
        )}
        {unitId === 'cavalry' && (
          <>
            <rect x="3" y="6" width="8" height="5" fill="#D97706" />
            <rect x="10" y="3" width="3" height="5" fill="#F59E0B" />
            <rect x="12" y="4" width="2" height="2" fill="#FEF08A" />
            <rect x="4" y="11" width="2" height="3" fill="#92400E" />
            <rect x="9" y="11" width="2" height="3" fill="#92400E" />
            <rect x="2" y="3" width="12" height="1" fill="#E2E8F0" />
          </>
        )}
        {unitId === 'assassin' && (
          <>
            <rect x="3" y="10" width="3" height="3" fill="#7E22CE" />
            <rect x="5" y="8" width="3" height="3" fill="#A855F7" />
            <rect x="7" y="5" width="3" height="4" fill="#E2E8F0" />
            <rect x="10" y="3" width="3" height="3" fill="#F8FAFC" />
            <rect x="4" y="3" width="4" height="3" fill="#581C87" />
            <rect x="10" y="10" width="3" height="3" fill="#C084FC" />
          </>
        )}
      </svg>

      {showTier && (
        <span
          className="absolute -top-1.5 -left-1.5 px-1 py-0 rounded bg-[#0B0E14] border text-[8px] font-extrabold font-mono-num leading-tight"
          style={{ borderColor: def.accentHex, color: def.accentHex }}
        >
          T{def.tier}
        </span>
      )}

      {typeof count === 'number' && (
        <span className="absolute -bottom-1.5 -right-1.5 px-1 rounded bg-[#0B0E14] border border-slate-600 text-[9px] font-extrabold font-mono-num text-white leading-tight">
          {count}
        </span>
      )}
    </div>
  );
};

export const FactionThreatLogo: React.FC<{
  factionId: RaidFactionId;
  size?: number;
}> = ({ factionId, size = 30 }) => {
  return <FactionLogo factionId={raidFactionToGameFaction(factionId)} size={size} />;
};

export const RegimentRoleLogo: React.FC<{
  role: RegimentRole;
  size?: number;
  color?: string;
}> = ({ role, size = 14, color = '#FDE68A' }) => {
  const renderPixels = () => {
    switch (role) {
      case 'patrol':
        return (
          <g fill={color}>
            {/* Pixel pennant / scouting flag */}
            <rect x="3" y="2" width="2" height="12" />
            <rect x="5" y="2" width="6" height="2" />
            <rect x="5" y="4" width="8" height="2" />
            <rect x="5" y="6" width="6" height="2" />
            <rect x="2" y="13" width="4" height="1" />
          </g>
        );
      case 'garrison':
        return (
          <g fill={color}>
            {/* Pixel watchtower / castle keep */}
            <rect x="2" y="2" width="3" height="3" />
            <rect x="7" y="2" width="2" height="3" />
            <rect x="11" y="2" width="3" height="3" />
            <rect x="2" y="5" width="12" height="9" />
            <rect x="6" y="9" width="4" height="5" fill="#0B0E14" fillOpacity="0.55" />
            <rect x="4" y="6" width="2" height="2" fill="#0B0E14" fillOpacity="0.45" />
            <rect x="10" y="6" width="2" height="2" fill="#0B0E14" fillOpacity="0.45" />
          </g>
        );
      case 'expedition':
        return (
          <g fill={color}>
            {/* Pixel compass rose */}
            <rect x="5" y="1" width="6" height="2" />
            <rect x="5" y="13" width="6" height="2" />
            <rect x="1" y="5" width="2" height="6" />
            <rect x="13" y="5" width="2" height="6" />
            <rect x="3" y="3" width="2" height="2" />
            <rect x="11" y="3" width="2" height="2" />
            <rect x="3" y="11" width="2" height="2" />
            <rect x="11" y="11" width="2" height="2" />
            <rect x="7" y="4" width="2" height="4" />
            <rect x="6" y="7" width="4" height="2" />
            <rect x="7" y="9" width="2" height="3" />
          </g>
        );
      case 'reserve':
      default:
        return (
          <g fill={color}>
            {/* Pixel kite shield */}
            <rect x="3" y="2" width="10" height="2" />
            <rect x="2" y="4" width="12" height="5" />
            <rect x="3" y="9" width="10" height="2" />
            <rect x="5" y="11" width="6" height="2" />
            <rect x="7" y="13" width="2" height="1" />
            <rect x="7" y="4" width="2" height="6" fill="#0B0E14" fillOpacity="0.35" />
            <rect x="5" y="6" width="6" height="2" fill="#0B0E14" fillOpacity="0.35" />
          </g>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
    >
      {renderPixels()}
    </svg>
  );
};

export const ArmyCorpsRoleLogo: React.FC<{
  role: ArmyCorpsRole;
  size?: number;
  color?: string;
}> = ({ role, size = 13, color = '#FDE68A' }) => {
  const renderPixels = () => {
    switch (role) {
      case 'garrison':
        return (
          <g fill={color}>
            <rect x="2" y="2" width="3" height="3" />
            <rect x="7" y="2" width="2" height="3" />
            <rect x="11" y="2" width="3" height="3" />
            <rect x="2" y="5" width="12" height="9" />
            <rect x="6" y="9" width="4" height="5" fill="#0B0E14" fillOpacity="0.55" />
          </g>
        );
      case 'patrol':
        return (
          <g fill={color}>
            <rect x="3" y="2" width="2" height="12" />
            <rect x="5" y="2" width="6" height="2" />
            <rect x="5" y="4" width="8" height="2" />
            <rect x="5" y="6" width="6" height="2" />
            <rect x="2" y="13" width="4" height="1" />
          </g>
        );
      case 'scavenge':
        return (
          <g fill={color}>
            {/* Pixel pickaxe */}
            <rect x="4" y="2" width="8" height="2" />
            <rect x="3" y="4" width="3" height="2" />
            <rect x="10" y="4" width="3" height="2" />
            <rect x="7" y="4" width="2" height="10" />
            <rect x="6" y="13" width="4" height="1" />
          </g>
        );
      case 'idle':
      default:
        return (
          <g fill={color}>
            {/* Pixel tent / camp */}
            <rect x="7" y="2" width="2" height="2" />
            <rect x="5" y="4" width="6" height="2" />
            <rect x="3" y="6" width="10" height="3" />
            <rect x="2" y="9" width="12" height="5" />
            <rect x="6" y="10" width="4" height="4" fill="#0B0E14" fillOpacity="0.55" />
          </g>
        );
    }
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className="pixelated shrink-0"
    >
      {renderPixels()}
    </svg>
  );
};

export const ArmyCorpsLogo: React.FC<{
  emblemColor: string;
  emblemShape: ArmyCorpsEmblemShape;
  tier?: 1 | 2;
  role?: ArmyCorpsRole;
  size?: number;
  showTier?: boolean;
}> = ({ emblemColor, emblemShape, tier = 1, role, size = 32, showTier = false }) => {
  const renderEmblem = () => {
    switch (emblemShape) {
      case 'crown':
        return (
          <g>
            <rect x="2" y="4" width="2" height="6" fill={emblemColor} />
            <rect x="7" y="2" width="2" height="8" fill={emblemColor} />
            <rect x="12" y="4" width="2" height="6" fill={emblemColor} />
            <rect x="2" y="8" width="12" height="4" fill={emblemColor} />
            <rect x="3" y="12" width="10" height="2" fill="#FEF3C7" />
            <rect x="7" y="9" width="2" height="2" fill="#FFFFFF" />
          </g>
        );
      case 'wing':
        return (
          <g>
            <rect x="2" y="3" width="5" height="3" fill={emblemColor} />
            <rect x="9" y="3" width="5" height="3" fill={emblemColor} />
            <rect x="3" y="6" width="10" height="3" fill={emblemColor} />
            <rect x="5" y="9" width="6" height="3" fill={emblemColor} />
            <rect x="7" y="12" width="2" height="2" fill="#E0F2FE" />
            <rect x="7" y="4" width="2" height="6" fill="#FFFFFF" />
          </g>
        );
      case 'anvil':
        return (
          <g>
            <rect x="3" y="3" width="10" height="4" fill={emblemColor} />
            <rect x="1" y="4" width="2" height="2" fill={emblemColor} />
            <rect x="13" y="4" width="2" height="2" fill="#FECDD3" />
            <rect x="5" y="7" width="6" height="3" fill={emblemColor} />
            <rect x="3" y="10" width="10" height="3" fill="#FDA4AF" />
            <rect x="2" y="12" width="12" height="2" fill="#4C0519" />
          </g>
        );
      case 'fang':
        return (
          <g>
            <rect x="2" y="2" width="4" height="5" fill={emblemColor} />
            <rect x="10" y="2" width="4" height="5" fill={emblemColor} />
            <rect x="4" y="5" width="8" height="5" fill={emblemColor} />
            <rect x="5" y="10" width="2" height="4" fill="#F3E8FF" />
            <rect x="9" y="10" width="2" height="4" fill="#F3E8FF" />
            <rect x="6" y="7" width="4" height="2" fill="#0B0E14" />
          </g>
        );
      case 'shield':
      default:
        return (
          <g>
            <rect x="3" y="2" width="10" height="2" fill="#FEF08A" />
            <rect x="2" y="4" width="12" height="5" fill={emblemColor} />
            <rect x="3" y="9" width="10" height="2" fill={emblemColor} />
            <rect x="5" y="11" width="6" height="2" fill={emblemColor} />
            <rect x="7" y="13" width="2" height="1" fill="#78350F" />
            <rect x="7" y="4" width="2" height="7" fill="#FFFFFF" />
            <rect x="5" y="6" width="6" height="2" fill="#FFFFFF" />
          </g>
        );
    }
  };

  const roleRingColor =
    role === 'garrison'
      ? '#FBBF24'
      : role === 'patrol'
      ? '#34D399'
      : role === 'scavenge'
      ? '#38BDF8'
      : emblemColor;

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-lg border-2 shrink-0 select-none bg-[#0D121D] shadow-md"
      style={{
        width: size,
        height: size,
        borderColor: roleRingColor,
      }}
    >
      <svg
        width={Math.round(size * 0.72)}
        height={Math.round(size * 0.72)}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className="pixelated"
      >
        {renderEmblem()}
      </svg>
      {showTier && (
        <span
          className="absolute -top-1.5 -left-1.5 px-1 rounded bg-[#0B0E14] border text-[8px] font-extrabold font-mono-num leading-tight"
          style={{ borderColor: emblemColor, color: emblemColor }}
        >
          T{tier}
        </span>
      )}
    </div>
  );
};

export const SETTLEMENT_RANK_COLORS: Record<SettlementRank, { primary: string; trim: string; bg: string }> = {
  hamlet: { primary: '#94A3B8', trim: '#CBD5E1', bg: '#111827' },
  village: { primary: '#34D399', trim: '#6EE7B7', bg: '#052E16' },
  town: { primary: '#38BDF8', trim: '#BAE6FD', bg: '#082F49' },
  city: { primary: '#FBBF24', trim: '#FEF08A', bg: '#451A03' },
  capital: { primary: '#FB7185', trim: '#FDE047', bg: '#4C0519' },
};

/**
 * Crisp 16x16 integer-grid pixel SVG icons distinguishing every settlement tier.
 */
export const SettlementRankLogo: React.FC<{
  rank: SettlementRank;
  size?: number;
  className?: string;
  withFrame?: boolean;
}> = ({ rank, size = 16, className = '', withFrame = false }) => {
  const palette = SETTLEMENT_RANK_COLORS[rank];

  const renderGlyph = () => {
    switch (rank) {
      case 'hamlet':
        // Small timber cottage with pitched thatch roof & warm window
        return (
          <g>
            <rect x="6" y="4" width="4" height="1" fill="#FDE68A" />
            <rect x="5" y="5" width="6" height="1" fill="#D97706" />
            <rect x="4" y="6" width="8" height="2" fill="#B45309" />
            <rect x="10" y="3" width="2" height="3" fill="#64748B" />
            <rect x="11" y="1" width="1" height="1" fill="#CBD5E1" />
            <rect x="5" y="8" width="6" height="5" fill="#94A3B8" />
            <rect x="6" y="8" width="4" height="4" fill="#CBD5E1" />
            <rect x="7" y="10" width="2" height="3" fill="#78350F" />
            <rect x="6" y="9" width="1" height="1" fill="#FEF08A" />
            <rect x="3" y="13" width="10" height="1" fill="#475569" />
          </g>
        );
      case 'village':
        // Twin gabled village houses + green tree + timber trim
        return (
          <g>
            {/* Back house */}
            <rect x="2" y="5" width="4" height="1" fill="#10B981" />
            <rect x="1" y="6" width="6" height="2" fill="#059669" />
            <rect x="2" y="8" width="4" height="5" fill="#D6D3D1" />
            <rect x="3" y="10" width="2" height="3" fill="#78350F" />
            {/* Front bigger house */}
            <rect x="8" y="3" width="4" height="1" fill="#6EE7B7" />
            <rect x="7" y="4" width="6" height="2" fill="#10B981" />
            <rect x="6" y="6" width="8" height="1" fill="#047857" />
            <rect x="7" y="7" width="6" height="6" fill="#E2E8F0" />
            <rect x="8" y="8" width="2" height="2" fill="#FEF08A" />
            <rect x="11" y="8" width="1" height="2" fill="#FEF08A" />
            <rect x="9" y="10" width="2" height="3" fill="#92400E" />
            {/* Base */}
            <rect x="1" y="13" width="14" height="1" fill="#34D399" />
          </g>
        );
      case 'town':
        // Walled stone gatehouse + crenellations + central bell-tower & pennant
        return (
          <g>
            {/* Bell-tower pennant */}
            <rect x="7" y="1" width="1" height="3" fill="#E2E8F0" />
            <rect x="8" y="1" width="3" height="2" fill="#38BDF8" />
            {/* Spire roof */}
            <rect x="6" y="4" width="4" height="1" fill="#0284C7" />
            <rect x="5" y="5" width="6" height="1" fill="#0EA5E9" />
            {/* Tower body */}
            <rect x="6" y="6" width="4" height="3" fill="#E2E8F0" />
            <rect x="7" y="7" width="2" height="1" fill="#0F172A" />
            {/* Outer walls + merlons */}
            <rect x="2" y="7" width="2" height="2" fill="#CBD5E1" />
            <rect x="12" y="7" width="2" height="2" fill="#CBD5E1" />
            <rect x="2" y="9" width="12" height="4" fill="#94A3B8" />
            <rect x="3" y="9" width="10" height="3" fill="#CBD5E1" />
            {/* Gate arch */}
            <rect x="6" y="10" width="4" height="3" fill="#1E293B" />
            <rect x="7" y="9" width="2" height="1" fill="#1E293B" />
            <rect x="1" y="13" width="14" height="1" fill="#38BDF8" />
          </g>
        );
      case 'city':
        // Fortified twin watchtowers + vaulted keep + golden banners
        return (
          <g>
            {/* Left & Right Tower Banners */}
            <rect x="2" y="1" width="1" height="3" fill="#FDE047" />
            <rect x="3" y="1" width="2" height="2" fill="#F59E0B" />
            <rect x="12" y="1" width="1" height="3" fill="#FDE047" />
            <rect x="13" y="1" width="2" height="2" fill="#F59E0B" />
            {/* Twin Tower Tops */}
            <rect x="1" y="4" width="4" height="2" fill="#D97706" />
            <rect x="11" y="4" width="4" height="2" fill="#D97706" />
            {/* Center Keep */}
            <rect x="6" y="3" width="4" height="2" fill="#FEF08A" />
            <rect x="5" y="5" width="6" height="8" fill="#E2E8F0" />
            {/* Twin Towers */}
            <rect x="2" y="6" width="3" height="7" fill="#CBD5E1" />
            <rect x="11" y="6" width="3" height="7" fill="#CBD5E1" />
            {/* Windows & Gate */}
            <rect x="3" y="7" width="1" height="2" fill="#0F172A" />
            <rect x="12" y="7" width="1" height="2" fill="#0F172A" />
            <rect x="7" y="6" width="2" height="2" fill="#FBBF24" />
            <rect x="6" y="10" width="4" height="3" fill="#0F172A" />
            <rect x="7" y="9" width="2" height="1" fill="#F59E0B" />
            {/* Foundation */}
            <rect x="1" y="13" width="14" height="2" fill="#F59E0B" />
            <rect x="1" y="13" width="14" height="1" fill="#FEF08A" />
          </g>
        );
      case 'capital':
      default:
        // Grand Crowned Citadel with golden crown spire, crimson dome & bastions
        return (
          <g>
            {/* Golden Crown atop Citadel */}
            <rect x="6" y="0" width="1" height="2" fill="#FDE047" />
            <rect x="8" y="0" width="1" height="2" fill="#FDE047" />
            <rect x="10" y="0" width="1" height="2" fill="#FDE047" />
            <rect x="6" y="2" width="5" height="1" fill="#F59E0B" />
            {/* Royal Spire & Dome */}
            <rect x="5" y="3" width="6" height="2" fill="#E11D48" />
            <rect x="4" y="5" width="8" height="2" fill="#FB7185" />
            {/* Side Imperial Turrets */}
            <rect x="1" y="4" width="2" height="2" fill="#FDE047" />
            <rect x="1" y="6" width="2" height="7" fill="#CBD5E1" />
            <rect x="13" y="4" width="2" height="2" fill="#FDE047" />
            <rect x="13" y="6" width="2" height="7" fill="#CBD5E1" />
            {/* Central Keep Body */}
            <rect x="3" y="7" width="10" height="6" fill="#F8FAFC" />
            <rect x="4" y="7" width="8" height="5" fill="#E2E8F0" />
            {/* Crimson Banners */}
            <rect x="4" y="8" width="1" height="3" fill="#E11D48" />
            <rect x="11" y="8" width="1" height="3" fill="#E11D48" />
            {/* Grand Gate */}
            <rect x="6" y="9" width="4" height="4" fill="#1E1B4B" />
            <rect x="7" y="8" width="2" height="1" fill="#FDE047" />
            <rect x="6" y="9" width="1" height="1" fill="#F59E0B" />
            <rect x="9" y="9" width="1" height="1" fill="#F59E0B" />
            {/* Royal Gold Base */}
            <rect x="0" y="13" width="16" height="2" fill="#B45309" />
            <rect x="0" y="13" width="16" height="1" fill="#FDE047" />
          </g>
        );
    }
  };

  const svgEl = (
    <svg
      width={withFrame ? Math.round(size * 0.78) : size}
      height={withFrame ? Math.round(size * 0.78) : size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated shrink-0 ${className}`}
      aria-label={rank}
    >
      {renderGlyph()}
    </svg>
  );

  if (!withFrame) return svgEl;

  return (
    <span
      className="inline-flex items-center justify-center rounded border shrink-0 select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: palette.bg,
        borderColor: palette.primary,
      }}
      title={rank.toUpperCase()}
    >
      {svgEl}
    </span>
  );
};




