import React, { useEffect, useRef, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import { ActiveGatherSource, GATHER_REFILL_ENERGY_COST, GATHER_REFILL_USES_GAIN, MAX_GATHER_TOOL_USES } from '../data/gameData';
import {
  ActiveGatherNode,
  getGatherNodeVariant,
  getNodeGuaranteedLootLabels,
} from '../data/gatherNodeData';
import { formatCompact } from '../utils/format';
import { ResourceSprite } from './ResourceArt';
import {
  PixelAxeIcon,
  PixelPickaxeIcon,
  PixelStoneNode,
  PixelTreeNode,
  getStoneThemePalette,
  getWoodThemePalette,
} from './PixelGatherArt';

export { getWoodThemePalette, getStoneThemePalette };

export interface GatherSwingOutcome {
  swings: number;
  woodGain: number;
  stoneGain: number;
  goldGain: number;
  oreGain: number;
  refinedOreGain: number;
  astralOreGain: number;
  relicDustGain: number;
  skillEssenceGain: number;
  bonusTriggers: number;
  nodesBroken: number;
  destroyedLabels: string[];
  nextNode: ActiveGatherNode;
  isNewClear?: boolean;
}

interface FloatingDrop {
  id: number;
  text: string;
  color: string;
  x: number;
  y: number;
  isBonus?: boolean;
  isRare?: boolean;
}

interface PixelChip {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  dx: number;
  dy: number;
  active: boolean;
}

interface MaterialGatherModalProps {
  source: ActiveGatherSource;
  node: ActiveGatherNode;
  usesLeft: number;
  maxUses?: number;
  energy: number;
  onSwing: (count: 1 | 5) => GatherSwingOutcome | null;
  onRefillTool: () => boolean;
  onClose: () => void;
}

const PixelCloseIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 7 7" shapeRendering="crispEdges" style={{ imageRendering: 'pixelated' }}>
    <rect x="0" y="0" width="1" height="1" fill="currentColor" />
    <rect x="1" y="1" width="1" height="1" fill="currentColor" />
    <rect x="2" y="2" width="1" height="1" fill="currentColor" />
    <rect x="3" y="3" width="1" height="1" fill="currentColor" />
    <rect x="4" y="4" width="1" height="1" fill="currentColor" />
    <rect x="5" y="5" width="1" height="1" fill="currentColor" />
    <rect x="6" y="6" width="1" height="1" fill="currentColor" />
    <rect x="6" y="0" width="1" height="1" fill="currentColor" />
    <rect x="5" y="1" width="1" height="1" fill="currentColor" />
    <rect x="4" y="2" width="1" height="1" fill="currentColor" />
    <rect x="2" y="4" width="1" height="1" fill="currentColor" />
    <rect x="1" y="5" width="1" height="1" fill="currentColor" />
    <rect x="0" y="6" width="1" height="1" fill="currentColor" />
  </svg>
);

const PixelBoltIcon: React.FC = () => (
  <svg width="12" height="14" viewBox="0 0 6 7" shapeRendering="crispEdges" style={{ imageRendering: 'pixelated' }}>
    <rect x="3" y="0" width="2" height="1" fill="#FDE047" />
    <rect x="2" y="1" width="2" height="2" fill="#FACC15" />
    <rect x="1" y="2" width="4" height="1" fill="#FEF08A" />
    <rect x="2" y="3" width="3" height="1" fill="#FACC15" />
    <rect x="1" y="4" width="2" height="2" fill="#EAB308" />
    <rect x="0" y="6" width="2" height="1" fill="#FDE047" />
  </svg>
);

const PixelImpactBurst: React.FC<{ color: string }> = ({ color }) => (
  <svg
    width="56"
    height="56"
    viewBox="0 0 14 14"
    shapeRendering="crispEdges"
    style={{ imageRendering: 'pixelated' }}
    className="animate-pixel-impact"
  >
    <rect x="6" y="0" width="2" height="4" fill={color} />
    <rect x="6" y="10" width="2" height="4" fill={color} />
    <rect x="0" y="6" width="4" height="2" fill={color} />
    <rect x="10" y="6" width="4" height="2" fill={color} />
    <rect x="2" y="2" width="2" height="2" fill="#FFFFFF" />
    <rect x="10" y="2" width="2" height="2" fill="#FFFFFF" />
    <rect x="2" y="10" width="2" height="2" fill="#FFFFFF" />
    <rect x="10" y="10" width="2" height="2" fill="#FFFFFF" />
    <rect x="5" y="5" width="4" height="4" fill="#FFFFFF" />
  </svg>
);

export const MaterialGatherModal: React.FC<MaterialGatherModalProps> = ({
  source,
  node,
  usesLeft,
  maxUses = MAX_GATHER_TOOL_USES,
  energy,
  onSwing,
  onRefillTool,
  onClose,
}) => {
  const isWood = source.kind === 'wood';
  const [swingKey, setSwingKey] = useState(0);
  const [swinging, setSwinging] = useState(false);
  const [impactKey, setImpactKey] = useState(0);
  const [showImpact, setShowImpact] = useState(false);
  const [nodePhase, setNodePhase] = useState<'idle' | 'hit' | 'breaking' | 'spawning'>('idle');
  const [displayNode, setDisplayNode] = useState<ActiveGatherNode>(node);
  const [spawnBanner, setSpawnBanner] = useState<string | null>(null);
  const [floats, setFloats] = useState<FloatingDrop[]>([]);
  const [chips, setChips] = useState<PixelChip[]>([]);
  const [sessionSwings, setSessionSwings] = useState(0);
  const [sessionBroken, setSessionBroken] = useState(0);
  const [sessionMat, setSessionMat] = useState(0);
  const [sessionGold, setSessionGold] = useState(0);
  const [sessionOre, setSessionOre] = useState(0);
  const [sessionRefinedOre, setSessionRefinedOre] = useState(0);
  const [sessionAstralOre, setSessionAstralOre] = useState(0);
  const [sessionRelicDust, setSessionRelicDust] = useState(0);
  const [sessionEssence, setSessionEssence] = useState(0);
  const nextIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Keep displayNode synced when switching nodes outside breaking animation
  useEffect(() => {
    if (nodePhase !== 'breaking') {
      setDisplayNode(node);
    }
  }, [node, nodePhase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const woodPal = getWoodThemePalette(source.paletteKey);
  const stonePal = getStoneThemePalette(source.paletteKey);
  const activePal = isWood ? woodPal : stonePal;

  const currentVariant = getGatherNodeVariant(displayNode.type);
  const guaranteedLoot = getNodeGuaranteedLootLabels(currentVariant, source.act);
  const hpPct = Math.max(0, Math.min(100, (displayNode.hp / Math.max(1, displayNode.maxHp)) * 100));
  const damageStage =
    displayNode.maxHp <= displayNode.hp
      ? 0
      : Math.min(
          3,
          Math.ceil(((displayNode.maxHp - displayNode.hp) / Math.max(1, displayNode.maxHp)) * 3)
        );

  const triggerGather = (requested: 1 | 5) => {
    if (usesLeft <= 0 || nodePhase === 'breaking') return;
    const outcome = onSwing(requested);
    if (!outcome) return;

    // Trigger BIG Axe / Pickaxe swing animation!
    setSwingKey((k) => k + 1);
    setSwinging(true);
    schedule(() => setSwinging(false), 350);

    // Impact starburst
    schedule(() => {
      setImpactKey((k) => k + 1);
      setShowImpact(true);
      schedule(() => setShowImpact(false), 260);
    }, 150);

    // Update session tally
    setSessionSwings((v) => v + outcome.swings);
    setSessionBroken((v) => v + outcome.nodesBroken);
    setSessionMat((v) => v + (isWood ? outcome.woodGain : outcome.stoneGain));
    setSessionGold((v) => v + outcome.goldGain);
    setSessionOre((v) => v + outcome.oreGain);
    setSessionRefinedOre((v) => v + outcome.refinedOreGain);
    setSessionAstralOre((v) => v + outcome.astralOreGain);
    setSessionRelicDust((v) => v + outcome.relicDustGain);
    setSessionEssence((v) => v + outcome.skillEssenceGain);

    const idBase = nextIdRef.current;
    nextIdRef.current += 32;

    const broken = outcome.nodesBroken > 0;
    const nextVariant = getGatherNodeVariant(outcome.nextNode.type);

    // Node Hit or Destruction → Respawn sequence
    if (broken) {
      setNodePhase('breaking');
      schedule(() => {
        setDisplayNode(outcome.nextNode);
        setNodePhase('spawning');
        setSpawnBanner(`NEW: ${nextVariant.label.toUpperCase()}!`);
        schedule(() => setNodePhase('idle'), 320);
        schedule(() => setSpawnBanner(null), 1500);
      }, 480);
    } else {
      // Update HP immediately and flash/shake
      setDisplayNode(outcome.nextNode);
      setNodePhase('hit');
      schedule(() => setNodePhase('idle'), 260);
    }

    // Floating loot text
    const mainVal = isWood ? outcome.woodGain : outcome.stoneGain;
    const newFloats: FloatingDrop[] = [
      {
        id: idBase,
        text: `+${mainVal} ${isWood ? 'WOOD' : 'STONE'}`,
        color: isWood ? '#FBBF24' : '#E2E8F0',
        x: 38,
        y: 38,
      },
      {
        id: idBase + 1,
        text: `+${formatCompact(outcome.goldGain)}G`,
        color: '#FDE68A',
        x: 62,
        y: 44,
      },
    ];
    let slot = 2;
    if (broken) {
      newFloats.push({
        id: idBase + slot++,
        text: isWood
          ? outcome.nodesBroken > 1
            ? `FELLED ×${outcome.nodesBroken}! BIG LOOT!`
            : 'TIMBER FELLED! BIG LOOT!'
          : outcome.nodesBroken > 1
          ? `SHATTERED ×${outcome.nodesBroken}! BIG LOOT!`
          : 'VEIN SHATTERED! BIG LOOT!',
        color: '#6EE7B7',
        x: 50,
        y: 16,
        isBonus: true,
      });
    }
    if (outcome.oreGain > 0) {
      newFloats.push({
        id: idBase + slot++,
        text: `+${outcome.oreGain} ORE`,
        color: '#FDBA74',
        x: 36,
        y: 54,
      });
    }
    if (outcome.refinedOreGain > 0) {
      newFloats.push({
        id: idBase + slot++,
        text: `+${outcome.refinedOreGain} REFINED`,
        color: '#67E8F9',
        x: 64,
        y: 56,
        isRare: true,
      });
    }
    if (outcome.astralOreGain > 0) {
      newFloats.push({
        id: idBase + slot++,
        text: `★ +${outcome.astralOreGain} ASTRAL ORE!`,
        color: '#F0ABFC',
        x: 50,
        y: 26,
        isBonus: true,
        isRare: true,
      });
    }
    if (outcome.relicDustGain > 0) {
      newFloats.push({
        id: idBase + slot++,
        text: `+${outcome.relicDustGain} RELIC DUST`,
        color: '#FEF08A',
        x: 34,
        y: 56,
        isRare: true,
      });
    }
    if (outcome.skillEssenceGain > 0) {
      newFloats.push({
        id: idBase + slot++,
        text: `+${outcome.skillEssenceGain} ESSENCE SAP`,
        color: '#D8B4FE',
        x: 64,
        y: 58,
        isRare: true,
      });
    }

    // Pixel flying chips / logs / ore shards!
    const chipPalette: string[] = [isWood ? woodPal.chip : stonePal.chip];
    if (isWood) {
      chipPalette.push(woodPal.leafLight, woodPal.trunk);
      if (currentVariant.hasEssenceSap) chipPalette.push('#C084FC', '#F0ABFC');
      if (currentVariant.hasRelicDust) chipPalette.push('#FACC15', '#FEF08A');
    } else {
      chipPalette.push(stonePal.rockLight, stonePal.rockDark);
      if (currentVariant.hasOre) chipPalette.push('#FB923C', '#EA580C');
      if (currentVariant.hasRefinedOre) chipPalette.push('#22D3EE', '#CFFAFE');
      if (currentVariant.hasAstralOre) chipPalette.push('#E879F9', '#FFFFFF');
    }

    const chipCount = broken ? 14 : 7;
    const spawnedChips: PixelChip[] = Array.from({ length: chipCount }, (_, idx) => {
      const ang = (idx / chipCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const dist = broken ? 46 + Math.random() * 44 : 26 + Math.random() * 28;
      return {
        id: idBase + 10 + idx,
        x: 47,
        y: 52,
        size: broken ? (idx % 3 === 0 ? 10 : 8) : 6,
        color: chipPalette[idx % chipPalette.length],
        dx: Math.round(Math.cos(ang) * dist),
        dy: Math.round(Math.sin(ang) * dist - (broken ? 22 : 12)),
        active: false,
      };
    });

    setFloats((prev) => [...prev.slice(-12), ...newFloats]);
    setChips((prev) => [...prev.slice(-18), ...spawnedChips]);

    // Trigger burst motion on next frame
    window.requestAnimationFrame(() => {
      setChips((prev) =>
        prev.map((c) => (c.id >= idBase + 10 && c.id < idBase + 10 + chipCount ? { ...c, active: true } : c))
      );
    });

    schedule(() => {
      setFloats((prev) => prev.filter((f) => f.id < idBase || f.id >= idBase + 10));
      setChips((prev) => prev.filter((c) => c.id < idBase + 10 || c.id >= idBase + 10 + chipCount));
    }, 1050);
  };

  const usesPct = Math.max(0, Math.min(100, (usesLeft / maxUses) * 100));
  const toolName = isWood ? "WOODCUTTER'S AXE" : "MINER'S PICKAXE";
  const canRefill = usesLeft < maxUses && energy >= GATHER_REFILL_ENERGY_COST;
  const nodeAnimClass =
    nodePhase === 'breaking'
      ? isWood
        ? 'animate-pixel-tree-fell'
        : 'animate-pixel-rock-shatter'
      : nodePhase === 'spawning'
      ? 'animate-pixel-node-spawn'
      : nodePhase === 'hit'
      ? 'animate-pixel-node-hit'
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${source.name} Pixel Gathering`}
    >
      <div
        className={`w-full max-w-lg rounded-none border-4 bg-[#10141C] text-white overflow-hidden shadow-[0_8px_0_#000000] ${activePal.accentBorder}`}
      >
        {/* Pixelated Header */}
        <div
          className={`px-3.5 py-2.5 border-b-4 border-[#0B0E14] flex items-center justify-between gap-2 ${activePal.headerBg}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-none border-2 flex items-center justify-center shrink-0 bg-[#0B0E14] ${activePal.badgeCls}`}
            >
              {isWood ? <PixelAxeIcon size={28} /> : <PixelPickaxeIcon size={28} />}
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-bold uppercase tracking-wider text-slate-300 font-arcade">
                {source.actName} · {source.subtitle}
              </div>
              <h3 className="text-sm font-extrabold font-pixel truncate text-white">
                {source.name}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <PixelGuideButton guideId="resources" size="sm" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gathering screen"
              className="w-8 h-8 rounded-none bg-[#1E2536] hover:bg-[#2C354D] border-2 border-[#0B0E14] flex items-center justify-center text-slate-200 shadow-[0_2px_0_#0B0E14]"
            >
            <PixelCloseIcon />
          </button>
          </div>
        </div>

        <div className="p-3.5 flex flex-col gap-3">
          {/* Interactive 100% Pixelated Gathering Scene */}
          <button
            type="button"
            disabled={usesLeft <= 0 || nodePhase === 'breaking'}
            onClick={() => triggerGather(1)}
            aria-label={isWood ? 'Chop tree with pixelated axe' : 'Mine rock with pixelated pickaxe'}
            className={`group relative w-full h-[238px] rounded-none border-4 border-[#0B0E14] overflow-hidden select-none cursor-pointer disabled:cursor-not-allowed shadow-[inset_0_0_0_2px_rgba(255,255,255,0.08)]`}
            style={{ backgroundColor: activePal.skyTop, imageRendering: 'pixelated' }}
          >
            {/* Layered Pixel Sky Bands + Pixel Clouds + Pixel Ground */}
            <svg
              viewBox="0 0 120 68"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              shapeRendering="crispEdges"
            >
              {/* Sky tiers */}
              <rect x="0" y="0" width="120" height="22" fill={activePal.skyTop} />
              <rect x="0" y="22" width="120" height="18" fill={activePal.skyMid} />
              <rect x="0" y="40" width="120" height="10" fill={activePal.skyBottom} />
              {/* Pixel stars / motes */}
              <rect x="12" y="6" width="2" height="2" fill="#FFFFFF" opacity="0.5" />
              <rect x="96" y="8" width="2" height="2" fill="#FEF08A" opacity="0.55" />
              <rect x="74" y="5" width="1" height="1" fill="#FFFFFF" opacity="0.6" />
              <rect x="34" y="12" width="1" height="1" fill="#BAE6FD" opacity="0.5" />
              {/* Blocky Pixel Clouds */}
              <rect x="14" y="13" width="16" height="3" fill="#FFFFFF" opacity="0.12" />
              <rect x="18" y="10" width="8" height="3" fill="#FFFFFF" opacity="0.12" />
              <rect x="86" y="17" width="20" height="3" fill="#FFFFFF" opacity="0.1" />
              <rect x="91" y="14" width="10" height="3" fill="#FFFFFF" opacity="0.1" />
              {/* Distant pixel ridge */}
              <rect x="0" y="42" width="26" height="8" fill="#0B0E14" opacity="0.32" />
              <rect x="18" y="38" width="14" height="12" fill="#0B0E14" opacity="0.32" />
              <rect x="82" y="40" width="38" height="10" fill="#0B0E14" opacity="0.32" />
              <rect x="96" y="36" width="16" height="14" fill="#0B0E14" opacity="0.32" />
              {/* Pixel Ground Plane */}
              <rect x="0" y="48" width="120" height="4" fill={activePal.tuft} opacity="0.65" />
              <rect x="0" y="50" width="120" height="7" fill={activePal.groundTop} />
              <rect x="0" y="57" width="120" height="11" fill={activePal.groundDark} />
              {/* Pixel grass tufts / pebbles */}
              <rect x="10" y="47" width="2" height="2" fill={activePal.tuft} />
              <rect x="28" y="48" width="3" height="2" fill={activePal.tuft} />
              <rect x="92" y="47" width="2" height="2" fill={activePal.tuft} />
              <rect x="106" y="48" width="3" height="2" fill={activePal.tuft} />
              <rect x="18" y="59" width="4" height="2" fill="#0B0E14" opacity="0.3" />
              <rect x="64" y="61" width="5" height="2" fill="#0B0E14" opacity="0.3" />
              <rect x="98" y="58" width="3" height="2" fill="#0B0E14" opacity="0.3" />
            </svg>

            {/* Top-left Node Type & Size Pixel Badge */}
            <div className="absolute top-2 left-2 z-20 flex flex-col items-start gap-1">
              <div
                className={`px-2 py-0.5 rounded-none border-2 text-[10px] font-extrabold font-arcade ${currentVariant.badgeBg} ${currentVariant.tagColor}`}
              >
                {currentVariant.sizeLabel.toUpperCase()} · {currentVariant.label.toUpperCase()}
              </div>
              {guaranteedLoot.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {guaranteedLoot.map((chip) => (
                    <span
                      key={chip.kind}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-none border text-[9px] font-bold font-mono-num ${chip.colorCls}`}
                    >
                      <ResourceSprite kind={chip.kind} size={10} interactive={false} />
                      <span>{chip.label}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Spawn announcement banner */}
            {spawnBanner && (
              <div className="absolute top-2 right-2 z-30 px-2 py-1 rounded-none bg-[#0B0E14] border-2 border-emerald-400 text-[9px] font-extrabold font-arcade text-emerald-300 animate-pixel-node-spawn">
                {spawnBanner}
              </div>
            )}

            {/* Center Node Stage (different sizes & types!) */}
            <div className="absolute inset-0 flex items-end justify-center pb-11 pr-6 pointer-events-none">
              <div
                key={displayNode.instanceId}
                className={`relative transition-transform ${nodeAnimClass}`}
                style={{
                  transform: `scale(${currentVariant.scale})`,
                  transformOrigin: 'bottom center',
                }}
              >
                {isWood ? (
                  <PixelTreeNode
                    type={displayNode.type}
                    paletteKey={source.paletteKey}
                    damageStage={damageStage}
                    size={136}
                  />
                ) : (
                  <PixelStoneNode
                    type={displayNode.type}
                    paletteKey={source.paletteKey}
                    damageStage={damageStage}
                    size={136}
                  />
                )}
              </div>
            </div>

            {/* Impact Pixel Starburst */}
            {showImpact && (
              <div
                key={impactKey}
                className="absolute left-[46%] top-[44%] -translate-x-1/2 -translate-y-1/2 z-20 pointer-events-none"
              >
                <PixelImpactBurst color={isWood ? '#FEF08A' : '#67E8F9'} />
              </div>
            )}

            {/* BIG Animated Swinging Pixel Axe / Pickaxe (no player needed!) */}
            <div
              key={swingKey}
              className={`absolute right-[13%] sm:right-[17%] bottom-[25%] z-20 pointer-events-none ${
                swinging
                  ? isWood
                    ? 'animate-pixel-axe-swing'
                    : 'animate-pixel-pick-swing'
                  : 'animate-pixel-tool-idle'
              }`}
            >
              {isWood ? (
                <PixelAxeIcon
                  size={84}
                  bladeColor={
                    source.act === 3 ? '#7DD3FC' : source.act === 2 ? '#FDBA74' : '#CBD5E1'
                  }
                  className="drop-shadow-[4px_4px_0_rgba(11,14,20,0.85)]"
                />
              ) : (
                <PixelPickaxeIcon
                  size={84}
                  headColor={
                    source.act === 3 ? '#C084FC' : source.act === 2 ? '#FB923C' : '#38BDF8'
                  }
                  className="drop-shadow-[4px_4px_0_rgba(11,14,20,0.85)]"
                />
              )}
            </div>

            {/* Pixel Flying Chips / Logs / Ore Shards */}
            {chips.map((c) => (
              <span
                key={c.id}
                className="pointer-events-none absolute z-25 border border-[#0B0E14] transition-all duration-500"
                style={{
                  left: `${c.x}%`,
                  top: `${c.y}%`,
                  width: `${c.size}px`,
                  height: `${c.size}px`,
                  backgroundColor: c.color,
                  opacity: c.active ? 0 : 1,
                  transform: c.active
                    ? `translate(${c.dx}px, ${c.dy}px)`
                    : 'translate(0px, 0px)',
                }}
              />
            ))}

            {/* Floating Pixel Reward Numbers */}
            {floats.map((f) => (
              <span
                key={f.id}
                className={`pointer-events-none absolute z-30 font-extrabold font-arcade pixel-dmg-text whitespace-nowrap animate-pixel-float ${
                  f.isBonus ? 'text-xs sm:text-sm' : f.isRare ? 'text-[11px]' : 'text-[10px]'
                }`}
                style={{ left: `${f.x}%`, top: `${f.y}%`, color: f.color }}
              >
                {f.text}
              </span>
            ))}

            {/* Bottom Pixel Node HP Bar */}
            <div className="absolute bottom-2 inset-x-3 z-20 flex flex-col gap-1 pointer-events-none">
              {usesLeft > 0 ? (
                <div className="flex items-center gap-2 bg-[#0B0E14]/90 border-2 border-slate-700 px-2 py-1">
                  <span className="text-[9px] font-arcade font-bold text-slate-300 shrink-0">
                    HP {displayNode.hp}/{displayNode.maxHp}
                  </span>
                  <div className="flex-1 h-2.5 bg-[#1E2536] border border-[#0B0E14] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        isWood ? 'bg-emerald-400' : 'bg-sky-400'
                      }`}
                      style={{ width: `${hpPct}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-arcade font-bold text-amber-300 shrink-0">
                    BREAK = BIG LOOT
                  </span>
                </div>
              ) : (
                <div className="px-2 py-1 bg-rose-950 border-2 border-rose-500 text-[10px] font-arcade font-bold text-rose-200 text-center">
                  {toolName} BROKEN! REFILL BELOW OR RETURN TOMORROW.
                </div>
              )}
            </div>
          </button>

          {/* Tool Durability Bar + Bonus Info */}
          <div className="rounded-none bg-[#161B26] border-2 border-[#0B0E14] p-2.5 space-y-2 shadow-[0_3px_0_#0A0D12]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-extrabold font-arcade text-[10px] text-white">
                {isWood ? <PixelAxeIcon size={18} /> : <PixelPickaxeIcon size={18} />}
                <span>{toolName}</span>
              </span>
              <span
                className={`font-mono-num font-extrabold text-xs ${
                  usesLeft <= 0 ? 'text-rose-400' : usesLeft <= 6 ? 'text-amber-300' : 'text-emerald-300'
                }`}
              >
                {usesLeft}/{maxUses} USES
              </span>
            </div>
            <div className="h-3 rounded-none bg-[#0B0E14] border-2 border-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  usesLeft <= 0
                    ? 'bg-rose-500'
                    : isWood
                    ? 'bg-amber-400'
                    : 'bg-sky-400'
                }`}
                style={{ width: `${usesPct}%` }}
              />
            </div>

            <div className="text-[10px] text-slate-300 flex items-center justify-between flex-wrap gap-1">
              <span>
                {isWood
                  ? 'Visible purple sap = Essence · Gold runes = Relic Dust'
                  : 'Visible orange = Ore · Cyan = Refined · Magenta = Astral!'}
              </span>
              <span className="text-emerald-300 font-bold font-mono-num">
                Break: {currentVariant.breakWoodStoneMult}× Loot
              </span>
            </div>
          </div>

          {/* Pixelated Action Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={usesLeft <= 0 || nodePhase === 'breaking'}
              onClick={() => triggerGather(1)}
              className={`pixel-btn min-h-[44px] px-3 py-2 rounded-none border-2 border-[#0B0E14] text-xs font-extrabold font-arcade flex items-center justify-center gap-1.5 disabled:opacity-35 ${
                isWood ? 'bg-amber-400 text-[#0B0E14]' : 'bg-sky-300 text-[#0B0E14]'
              }`}
            >
              {isWood ? <PixelAxeIcon size={20} /> : <PixelPickaxeIcon size={20} />}
              <span>{isWood ? 'CHOP ×1' : 'MINE ×1'}</span>
            </button>

            <button
              type="button"
              disabled={usesLeft <= 0 || nodePhase === 'breaking'}
              onClick={() => triggerGather(5)}
              className="pixel-btn min-h-[44px] px-3 py-2 rounded-none bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold font-arcade flex items-center justify-center gap-1.5 disabled:opacity-35"
            >
              {isWood ? <PixelAxeIcon size={20} /> : <PixelPickaxeIcon size={20} />}
              <span>{isWood ? 'CHOP ×5' : 'MINE ×5'}</span>
            </button>

            <button
              type="button"
              disabled={!canRefill}
              onClick={onRefillTool}
              className="pixel-btn col-span-2 sm:col-span-1 min-h-[44px] px-3 py-2 rounded-none bg-[#1E293B] border-2 border-amber-400 text-amber-200 text-[10px] font-extrabold font-arcade flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <PixelBoltIcon />
              <span>
                +{GATHER_REFILL_USES_GAIN} ({GATHER_REFILL_ENERGY_COST})
              </span>
            </button>
          </div>

          {/* Pixel Session Haul */}
          <div className="rounded-none bg-[#0B0E14] border-2 border-slate-800 px-3 py-2 flex items-center justify-between gap-2 flex-wrap text-[11px]">
            <span className="text-slate-400 font-bold font-arcade text-[9px]">
              HAUL ({sessionSwings} hits · {sessionBroken} broke)
            </span>
            <div className="flex items-center gap-2 font-mono-num font-bold flex-wrap">
              <span className={`inline-flex items-center gap-1 ${isWood ? 'text-amber-300' : 'text-slate-200'}`}>
                <ResourceSprite kind={isWood ? 'wood' : 'stone'} size={13} interactive={false} />
                <span>+{formatCompact(sessionMat)}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-amber-200">
                <ResourceSprite kind="gold" size={13} interactive={false} />
                <span>+{formatCompact(sessionGold)}</span>
              </span>
              {sessionRelicDust > 0 && (
                <span className="inline-flex items-center gap-1 text-yellow-300">
                  <ResourceSprite kind="relicDust" size={13} interactive={false} />
                  <span>+{formatCompact(sessionRelicDust)}</span>
                </span>
              )}
              {sessionEssence > 0 && (
                <span className="inline-flex items-center gap-1 text-purple-300">
                  <ResourceSprite kind="skillEssence" size={13} interactive={false} />
                  <span>+{formatCompact(sessionEssence)}</span>
                </span>
              )}
              {sessionOre > 0 && (
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <ResourceSprite kind="ore" size={13} interactive={false} />
                  <span>+{formatCompact(sessionOre)}</span>
                </span>
              )}
              {sessionRefinedOre > 0 && (
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <ResourceSprite kind="refinedOre" size={13} interactive={false} />
                  <span>+{formatCompact(sessionRefinedOre)}</span>
                </span>
              )}
              {sessionAstralOre > 0 && (
                <span className="inline-flex items-center gap-1 text-fuchsia-300">
                  <ResourceSprite kind="astralOre" size={13} interactive={false} />
                  <span>+{formatCompact(sessionAstralOre)}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
