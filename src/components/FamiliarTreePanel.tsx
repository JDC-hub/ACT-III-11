import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Check,
  Crown,
  Heart,
  Layers,
  List,
  Lock,
  Orbit,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { FamiliarSkillNodeDef, FamiliarSkillNodeId, GameState } from '../types/game';
import {
  FAMILIARS,
  MAX_FAMILIAR_LEVEL,
  computeHeroStats,
  getAvailableFamiliars,
} from '../data/gameData';
import {
  FAMILIAR_PAGE_AGE_LABELS,
  FAMILIAR_PAGE_UNLOCK_LEVELS,
  FAMILIAR_TREE_ASSIST_POWER_SCALE,
  FAMILIAR_TREE_HERO_STAT_SCALE,
  FAMILIAR_TREE_RESONANCE_BONUS_SCALE,
  computeFamiliarHeroBonuses,
  getFamiliarCombatProfile,
  getFamiliarEvolvedAssist,
  getFamiliarNodeEffectiveSummary,
  getFamiliarNodeRank,
  getFamiliarPageProgress,
  getFamiliarPageUnlockLevel,
  getFamiliarSkillCost,
  getFamiliarSkillNodesForPage,
  getFamiliarTrainCost,
  isFamiliarMilestoneUnlocked,
  isFamiliarNodeUnlocked,
  isFamiliarPageUnlocked,
  summarizeFamiliarTree,
} from '../data/familiarData';
import {
  FAMILIAR_EVOLUTION_STAGES,
  getFamiliarEvolutionStage,
} from '../data/phase3Systems';
import { formatCompact } from '../utils/format';
import { FamiliarSprite } from './GameArt';
import { PixelEggIcon, PixelSparkleBadge } from './PixelGachaLogos';
import { PixelGuideButton } from './PixelGuideButton';
import { ResourceSprite } from './ResourceArt';

interface FamiliarTreePanelProps {
  state: GameState;
  onSelectFamiliar: (id: string) => void;
  onHatchFamiliar?: (id: string) => void;
  onTrainFamiliar: (id: string) => void;
  onQuickTrainFamiliar?: (id: string) => void;
  onUpgradeFamiliarSkill?: (familiarId: string, nodeId: FamiliarSkillNodeId) => void;
}

type TreePage = 1 | 2 | 3 | 4;
type TreeViewMode = 'astrolabe' | 'list';
type OverviewTab = 'stats' | 'assist';
type BranchId = FamiliarSkillNodeDef['branch'];

const ALL_PAGES: TreePage[] = [1, 2, 3, 4];

// Horizontal Celestial Astrolabe layout — Origin (Familiar Sprite) → 3 Orbital Wings → Sovereign Nexus
const BASE_COORDS: Array<{ key: string; x: number; y: number }> = [
  { key: 'root', x: 13, y: 48 },
  { key: 'fam_1', x: 37, y: 19 },
  { key: 'fam_2', x: 63, y: 19 },
  { key: 'tac_1', x: 37, y: 48 },
  { key: 'tac_2', x: 63, y: 48 },
  { key: 'hero_1', x: 37, y: 78 },
  { key: 'hero_2', x: 63, y: 78 },
  { key: 'capstone', x: 87, y: 48 },
];

const BASE_EDGES: Array<[string, string]> = [
  ['root', 'fam_1'],
  ['root', 'tac_1'],
  ['root', 'hero_1'],
  ['fam_1', 'fam_2'],
  ['tac_1', 'tac_2'],
  ['hero_1', 'hero_2'],
  ['fam_2', 'capstone'],
  ['tac_2', 'capstone'],
  ['hero_2', 'capstone'],
];

const STAR_FIELD: Array<{ x: number; y: number; r: number; o: number; dur: string }> = [
  { x: 6, y: 14, r: 0.35, o: 0.65, dur: '3.4s' },
  { x: 18, y: 26, r: 0.25, o: 0.45, dur: '4.2s' },
  { x: 24, y: 84, r: 0.35, o: 0.55, dur: '3.8s' },
  { x: 31, y: 9, r: 0.3, o: 0.5, dur: '5.1s' },
  { x: 48, y: 11, r: 0.4, o: 0.7, dur: '2.9s' },
  { x: 52, y: 31, r: 0.22, o: 0.4, dur: '4.5s' },
  { x: 50, y: 65, r: 0.26, o: 0.48, dur: '3.6s' },
  { x: 49, y: 91, r: 0.36, o: 0.62, dur: '4.8s' },
  { x: 74, y: 11, r: 0.32, o: 0.52, dur: '3.9s' },
  { x: 78, y: 86, r: 0.34, o: 0.58, dur: '4.1s' },
  { x: 92, y: 18, r: 0.28, o: 0.5, dur: '3.3s' },
  { x: 94, y: 76, r: 0.36, o: 0.66, dur: '4.6s' },
  { x: 9, y: 74, r: 0.3, o: 0.45, dur: '5.0s' },
  { x: 27, y: 62, r: 0.22, o: 0.35, dur: '3.7s' },
  { x: 72, y: 36, r: 0.24, o: 0.42, dur: '4.4s' },
  { x: 71, y: 61, r: 0.24, o: 0.4, dur: '3.2s' },
];

const ASTROLABE_TICKS = Array.from({ length: 36 }).map((_, i) => i * 10);

const PAGE_THEME: Record<
  TreePage,
  { accent: string; softBg: string; border: string; bar: string; nebula: string }
> = {
  1: { accent: '#CBD5E1', softBg: 'bg-slate-500/20', border: 'border-slate-400/70', bar: '#94A3B8', nebula: '#38BDF8' },
  2: { accent: '#38BDF8', softBg: 'bg-sky-500/20', border: 'border-sky-400/80', bar: '#38BDF8', nebula: '#0EA5E9' },
  3: { accent: '#C084FC', softBg: 'bg-purple-500/20', border: 'border-purple-400/80', bar: '#C084FC', nebula: '#A855F7' },
  4: { accent: '#FBBF24', softBg: 'bg-amber-500/20', border: 'border-amber-400/80', bar: '#FBBF24', nebula: '#F59E0B' },
};

const BRANCH_META: Record<
  BranchId,
  { label: string; shortLabel: string; color: string; glow: string; desc: string }
> = {
  core: {
    label: 'Origin Core',
    shortLabel: 'Origin',
    color: '#38BDF8',
    glow: 'rgba(56,189,248,0.45)',
    desc: 'Awakens this Age and ignites all three orbital paths.',
  },
  familiar: {
    label: 'Assist Wing',
    shortLabel: 'Assist',
    color: '#F59E0B',
    glow: 'rgba(245,158,11,0.42)',
    desc: 'Amplifies the familiar’s active combat strike, crits, and sustain.',
  },
  tactical: {
    label: 'Tactical Meridian',
    shortLabel: 'Tactical',
    color: '#22D3EE',
    glow: 'rgba(34,211,238,0.42)',
    desc: 'Adds armor break, cooldown control, resist, and resonance.',
  },
  hero: {
    label: 'Hero Bond Wing',
    shortLabel: 'Bond',
    color: '#10B981',
    glow: 'rgba(16,185,129,0.42)',
    desc: 'Directly boosts your Hero’s core stats and passive resonance share.',
  },
  capstone: {
    label: 'Sovereign Nexus',
    shortLabel: 'Nexus',
    color: '#E879F9',
    glow: 'rgba(232,121,249,0.48)',
    desc: 'Converges all three wings into this Age’s crowning mastery.',
  },
};

function getNodeIdForPage(page: TreePage, baseKey: string): string {
  return page === 1 ? baseKey : `p${page}_${baseKey}`;
}

function getCoordsForPage(page: TreePage): Record<string, { x: number; y: number }> {
  const out: Record<string, { x: number; y: number }> = {};
  BASE_COORDS.forEach((c) => {
    out[getNodeIdForPage(page, c.key)] = { x: c.x, y: c.y };
  });
  return out;
}

function getEdgesForPage(page: TreePage): Array<[string, string]> {
  return BASE_EDGES.map(([a, b]) => [getNodeIdForPage(page, a), getNodeIdForPage(page, b)]);
}

function fmtStatValue(val: number): string {
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function buildOrbitalEdgePath(
  a: { x: number; y: number },
  b: { x: number; y: number }
): string {
  // Middle Tactical meridian — crisp horizontal beam
  if (Math.abs(a.y - b.y) < 1 && Math.abs(a.y - 48) < 2) {
    return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  }
  // Upper Assist wing horizontal arc — gentle solar curve upward
  if (Math.abs(a.y - b.y) < 1 && a.y < 30) {
    const midX = (a.x + b.x) / 2;
    return `M ${a.x} ${a.y} Q ${midX} ${a.y - 9} ${b.x} ${b.y}`;
  }
  // Lower Hero Bond wing horizontal arc — gentle crescent curve downward
  if (Math.abs(a.y - b.y) < 1 && a.y > 65) {
    const midX = (a.x + b.x) / 2;
    return `M ${a.x} ${a.y} Q ${midX} ${a.y + 9} ${b.x} ${b.y}`;
  }
  // Origin fanning into upper/lower wings OR wings converging into Capstone
  if (a.x < 20) {
    return `M ${a.x} ${a.y} C ${a.x + 11} ${a.y}, ${b.x - 15} ${b.y}, ${b.x} ${b.y}`;
  }
  return `M ${a.x} ${a.y} C ${a.x + 15} ${a.y}, ${b.x - 11} ${b.y}, ${b.x} ${b.y}`;
}

interface NodeStatDelta {
  scope: 'Familiar' | 'Hero';
  label: string;
  perRank: number;
  suffix: string;
}

function getNodeStatDeltas(node: FamiliarSkillNodeDef): NodeStatDelta[] {
  const rows: NodeStatDelta[] = [];
  if (node.famPowerPctPerRank)
    rows.push({ scope: 'Familiar', label: 'Assist DMG', perRank: node.famPowerPctPerRank * FAMILIAR_TREE_ASSIST_POWER_SCALE, suffix: '%' });
  if (node.famCritRatePerRank)
    rows.push({ scope: 'Familiar', label: 'Crit Rate', perRank: node.famCritRatePerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.famCritDmgPerRank)
    rows.push({ scope: 'Familiar', label: 'Crit DMG', perRank: node.famCritDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.famBonusLightPerRank)
    rows.push({ scope: 'Familiar', label: 'Light Gain', perRank: node.famBonusLightPerRank * 0.5, suffix: '' });
  if (node.famBonusHealPctPerRank)
    rows.push({ scope: 'Familiar', label: 'Assist Heal', perRank: node.famBonusHealPctPerRank * 0.5, suffix: '%' });
  if (node.famArmorBreakPctPerRank)
    rows.push({ scope: 'Familiar', label: 'DEF Ignore', perRank: node.famArmorBreakPctPerRank * 0.4, suffix: '%' });
  if (node.famBonusLifestealPctPerRank)
    rows.push({ scope: 'Familiar', label: 'Assist Leech', perRank: node.famBonusLifestealPctPerRank * 0.5, suffix: '%' });

  if (node.heroAtkPctPerRank)
    rows.push({ scope: 'Hero', label: 'ATK', perRank: node.heroAtkPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroDefPctPerRank)
    rows.push({ scope: 'Hero', label: 'DEF', perRank: node.heroDefPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroHpPctPerRank)
    rows.push({ scope: 'Hero', label: 'HP', perRank: node.heroHpPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroSpdPctPerRank)
    rows.push({ scope: 'Hero', label: 'SPD', perRank: node.heroSpdPctPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroCritRatePerRank)
    rows.push({ scope: 'Hero', label: 'Crit Rate', perRank: node.heroCritRatePerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroCritDmgPerRank)
    rows.push({ scope: 'Hero', label: 'Crit DMG', perRank: node.heroCritDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroLightGainPerRank)
    rows.push({ scope: 'Hero', label: 'Light Gain', perRank: node.heroLightGainPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroDefPenPerRank)
    rows.push({ scope: 'Hero', label: 'DEF Pen', perRank: node.heroDefPenPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroSkillDmgPerRank)
    rows.push({ scope: 'Hero', label: 'Skill DMG', perRank: node.heroSkillDmgPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroDmgRedPerRank)
    rows.push({ scope: 'Hero', label: 'DMG Red', perRank: node.heroDmgRedPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroLifestealPerRank)
    rows.push({ scope: 'Hero', label: 'Lifesteal', perRank: node.heroLifestealPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  if (node.heroStatusResistPerRank)
    rows.push({ scope: 'Hero', label: 'Status Res', perRank: node.heroStatusResistPerRank * FAMILIAR_TREE_HERO_STAT_SCALE, suffix: '%' });
  return rows;
}

function getNodeMaxBonusLabels(node: FamiliarSkillNodeDef): string[] {
  const bonuses: string[] = [];
  if (node.famCooldownReduceAtMax) bonuses.push(`-${node.famCooldownReduceAtMax}T Assist Cooldown`);
  if (node.famBonusDebuffTurnsAtMax) bonuses.push(`+${node.famBonusDebuffTurnsAtMax}T Debuff / Buff Duration`);
  if (node.rosterResonanceBonusAtMax) {
    bonuses.push(
      `+${fmtStatValue(node.rosterResonanceBonusAtMax * FAMILIAR_TREE_RESONANCE_BONUS_SCALE * 100)}% Roster Resonance`
    );
  }
  return bonuses;
}

function BranchGlyph({ branch, className }: { branch: BranchId; className?: string }) {
  switch (branch) {
    case 'core':
      return <Sparkles className={className} />;
    case 'familiar':
      return <Swords className={className} />;
    case 'tactical':
      return <Shield className={className} />;
    case 'hero':
      return <Heart className={className} />;
    case 'capstone':
      return <Crown className={className} />;
  }
}

/** True circular SVG progress ring surrounding each Rune Medallion */
function RadialRankRing({
  rank,
  maxRank,
  color,
  trackColor = 'rgba(148,163,184,0.2)',
  size,
  strokeWidth = 3.5,
}: {
  rank: number;
  maxRank: number;
  color: string;
  trackColor?: string;
  size: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = maxRank > 0 ? Math.min(1, Math.max(0, rank / maxRank)) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="absolute inset-0 -rotate-90 pointer-events-none"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth={strokeWidth}
      />
      {ratio > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-300"
        />
      )}
    </svg>
  );
}

/** Hexagonal ring path for Tactical Meridian runes */
const HEX_CLIP = 'polygon(50% 2%, 94% 25%, 94% 75%, 50% 98%, 6% 75%, 6% 25%)';

function RankPips({
  rank,
  maxRank,
  accent,
}: {
  rank: number;
  maxRank: number;
  accent: string;
}) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`Rank ${rank} of ${maxRank}`}>
      {Array.from({ length: maxRank }).map((_, idx) => (
        <span
          key={idx}
          className="h-1.5 w-3.5 rounded-[2px] transition-colors duration-150"
          style={{
            backgroundColor: idx < rank ? accent : 'rgba(148,163,184,0.2)',
          }}
        />
      ))}
    </div>
  );
}

export const FamiliarTreePanel: React.FC<FamiliarTreePanelProps> = ({
  state,
  onSelectFamiliar,
  onHatchFamiliar,
  onTrainFamiliar,
  onQuickTrainFamiliar,
  onUpgradeFamiliarSkill,
}) => {
  const [selectedFamId, setSelectedFamId] = useState<string>(
    state.activeFamiliarId ?? FAMILIARS[0].id
  );
  const [treePage, setTreePage] = useState<TreePage>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<FamiliarSkillNodeId>('root');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<TreeViewMode>('astrolabe');
  const [overviewTab, setOverviewTab] = useState<OverviewTab>('stats');
  const [pulseNodeId, setPulseNodeId] = useState<string | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (state.activeFamiliarId && !selectedFamId) {
      setSelectedFamId(state.activeFamiliarId);
    }
  }, [selectedFamId, state.activeFamiliarId]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const spiritDew = state.materials.spiritDew ?? 0;
  const soulFruit = state.materials.soulFruit ?? 0;
  const maxFamiliarLv = MAX_FAMILIAR_LEVEL;
  const visibleFamiliars = getAvailableFamiliars(state);
  const selectedFam =
    visibleFamiliars.find((f) => f.id === selectedFamId) ?? visibleFamiliars[0] ?? FAMILIARS[0];
  const famLv = Math.min(maxFamiliarLv, state.ownedFamiliars[selectedFam.id] ?? 0);
  const isOwned = state.familiarUnlocked && famLv > 0;
  const isActive = state.activeFamiliarId === selectedFam.id;
  const milestoneReady = state.familiarUnlocked && isFamiliarMilestoneUnlocked(selectedFam, state);
  const isFamMax = famLv >= maxFamiliarLv;
  const evoStage = getFamiliarEvolutionStage(Math.max(1, famLv));
  const nextEvoStage =
    FAMILIAR_EVOLUTION_STAGES.find((s) => s.stage === evoStage.stage + 1) ?? null;
  const nextEvoAssist = nextEvoStage
    ? getFamiliarEvolvedAssist(selectedFam, nextEvoStage.minLevel)
    : null;

  const canAffordCost = (c: { spiritDew: number; soulFruit: number; starShards: number }) =>
    spiritDew >= c.spiritDew && soulFruit >= c.soulFruit && state.starShards >= c.starShards;

  const quickTrainLevels = useMemo(() => {
    if (!isOwned || isFamMax) return 0;
    let simGold = state.gold;
    let simDew = spiritDew;
    let simFruit = soulFruit;
    let simShards = state.starShards;
    let simLv = famLv;
    let gained = 0;
    while (simLv < maxFamiliarLv) {
      const c = getFamiliarTrainCost(simLv);
      if (
        simGold < c.gold ||
        simDew < c.spiritDew ||
        simFruit < c.soulFruit ||
        simShards < c.starShards
      ) {
        break;
      }
      simGold -= c.gold;
      simDew -= c.spiritDew;
      simFruit -= c.soulFruit;
      simShards -= c.starShards;
      simLv += 1;
      gained += 1;
    }
    return gained;
  }, [famLv, isFamMax, isOwned, maxFamiliarLv, soulFruit, spiritDew, state.gold, state.starShards]);

  const heroStats = useMemo(() => computeHeroStats(state), [state]);
  const selectedTreeSummary = useMemo(
    () => summarizeFamiliarTree(selectedFam.id, state.familiarSkillTrees),
    [selectedFam.id, state.familiarSkillTrees]
  );

  const activePageUnlocked = isOwned && isFamiliarPageUnlocked(treePage, famLv);
  const activePageReqLv = getFamiliarPageUnlockLevel(treePage);
  const visibleNodes = getFamiliarSkillNodesForPage(selectedFam.id, treePage);

  const pageAffordableNodes = useMemo(() => {
    if (!isOwned || !activePageUnlocked) return [];
    return visibleNodes.filter((n) => {
      const rank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, n.id);
      if (rank >= n.maxRank) return false;
      if (!isFamiliarNodeUnlocked(selectedFam.id, n, state.familiarSkillTrees, famLv)) return false;
      const c = getFamiliarSkillCost(n, rank);
      return spiritDew >= c.spiritDew && soulFruit >= c.soulFruit && state.starShards >= c.starShards;
    });
  }, [activePageUnlocked, famLv, isOwned, selectedFam.id, state.familiarSkillTrees, state.starShards, spiritDew, soulFruit, visibleNodes]);

  const branchProgress = useMemo(() => {
    const out: Record<'familiar' | 'tactical' | 'hero', { cur: number; max: number }> = {
      familiar: { cur: 0, max: 0 },
      tactical: { cur: 0, max: 0 },
      hero: { cur: 0, max: 0 },
    };
    visibleNodes.forEach((n) => {
      if (n.branch === 'familiar' || n.branch === 'tactical' || n.branch === 'hero') {
        out[n.branch].max += n.maxRank;
        out[n.branch].cur += Math.min(
          n.maxRank,
          getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, n.id)
        );
      }
    });
    return out;
  }, [selectedFam.id, state.familiarSkillTrees, visibleNodes]);

  const visibleEdges = getEdgesForPage(treePage);
  const focusNodeId = hoveredNodeId ?? selectedNodeId;
  const focusConnectedEdges = useMemo(() => {
    const set = new Set<string>();
    if (!focusNodeId) return set;
    // Upstream + downstream neighbors connected to the focused node
    visibleEdges.forEach(([a, b]) => {
      if (a === focusNodeId || b === focusNodeId) {
        set.add(`${a}-${b}`);
      }
    });
    return set;
  }, [focusNodeId, visibleEdges]);

  if (!state.familiarUnlocked) {
    return (
      <div className="rounded-2xl bg-[#131722] border-2 border-[#0B0E14] p-6 text-center flex flex-col items-center gap-3">
        <div className="w-14 h-14 rounded-2xl bg-[#1B202C] border border-slate-700 flex items-center justify-center text-slate-400">
          <Lock className="w-6 h-6" />
        </div>
        <div>
          <div className="text-sm font-extrabold font-pixel text-emerald-300">
            Break the Siege of Valenport
          </div>
          <p className="text-xs text-slate-400 mt-1.5 max-w-xs leading-relaxed">
            <span className="text-white font-bold">Lift the Siege of Valenport</span> to open the
            Spirit Egg Gacha, hatch your first companion, unlock Spirit Dew &amp; Soul Fruit drops,
            and awaken Familiar Skill Trees.
          </p>
        </div>
      </div>
    );
  }

  const getMasteryTotals = (famId: string) => {
    let cur = 0;
    let max = 0;
    for (const p of ALL_PAGES) {
      const prog = getFamiliarPageProgress(famId, p, state.familiarSkillTrees);
      cur += prog.currentRanks;
      max += prog.maxRanks;
    }
    return { cur, max, pct: max > 0 ? Math.round((cur / max) * 100) : 0 };
  };

  const hasAffordableNodeForFam = (famId: string, lv: number) => {
    if (lv <= 0) return false;
    for (const p of ALL_PAGES) {
      if (!isFamiliarPageUnlocked(p, lv)) continue;
      for (const n of getFamiliarSkillNodesForPage(famId, p)) {
        const rank = getFamiliarNodeRank(state.familiarSkillTrees, famId, n.id);
        if (rank >= n.maxRank) continue;
        if (!isFamiliarNodeUnlocked(famId, n, state.familiarSkillTrees, lv)) continue;
        if (canAffordCost(getFamiliarSkillCost(n, rank))) return true;
      }
    }
    return false;
  };

  const trainCost = getFamiliarTrainCost(Math.max(1, famLv));
  const canTrain =
    isOwned &&
    !isFamMax &&
    state.gold >= trainCost.gold &&
    spiritDew >= trainCost.spiritDew &&
    soulFruit >= trainCost.soulFruit &&
    state.starShards >= trainCost.starShards;

  const canHatch =
    !isOwned &&
    milestoneReady &&
    spiritDew >= selectedFam.hatchCost.spiritDew &&
    soulFruit >= selectedFam.hatchCost.soulFruit &&
    state.gold >= selectedFam.hatchCost.gold;

  const famStars = Math.max(1, Math.min(5, state.familiarStars?.[selectedFam.id] ?? 1));
  const famProfile = getFamiliarCombatProfile(
    selectedFam,
    Math.max(1, famLv || 1),
    state.familiarSkillTrees,
    heroStats,
    famStars
  );
  const heroBonds = computeFamiliarHeroBonuses(
    {
      familiarUnlocked: state.familiarUnlocked,
      activeFamiliarId: selectedFam.id,
      ownedFamiliars: {
        ...state.ownedFamiliars,
        [selectedFam.id]: Math.max(1, famLv),
      },
      familiarSkillTrees: state.familiarSkillTrees,
      familiarStars: state.familiarStars,
    },
    FAMILIARS
  );

  const selectedMastery = getMasteryTotals(selectedFam.id);
  const visibleCoords = getCoordsForPage(treePage);
  const selectedNode =
    visibleNodes.find((n) => n.id === selectedNodeId) ?? visibleNodes[0];
  const nodeRank = getFamiliarNodeRank(
    state.familiarSkillTrees,
    selectedFam.id,
    selectedNode.id
  );
  const nodeUnlocked =
    isOwned &&
    isFamiliarNodeUnlocked(selectedFam.id, selectedNode, state.familiarSkillTrees, famLv);
  const nodeMaxed = nodeRank >= selectedNode.maxRank;
  const nodeCost = getFamiliarSkillCost(selectedNode, nodeRank);
  const canUpgradeNode =
    Boolean(onUpgradeFamiliarSkill) &&
    isOwned &&
    nodeUnlocked &&
    !nodeMaxed &&
    canAffordCost(nodeCost);

  const nodeDeltas = getNodeStatDeltas(selectedNode);
  const nodeMaxBonuses = getNodeMaxBonusLabels(selectedNode);
  const selBranchMeta = BRANCH_META[selectedNode.branch];

  const nextAgeLvTarget = nextEvoStage ? nextEvoStage.minLevel : maxFamiliarLv;
  const ageSpanStart = evoStage.minLevel;
  const ageProgressPct = isFamMax
    ? 100
    : Math.max(
        4,
        Math.min(
          100,
          Math.round(
            ((Math.max(ageSpanStart, famLv) - ageSpanStart) /
              Math.max(1, nextAgeLvTarget - ageSpanStart)) *
              100
          )
        )
      );

  const switchTreePage = (nextPage: TreePage) => {
    setTreePage(nextPage);
    setHoveredNodeId(null);
    setSelectedNodeId(getNodeIdForPage(nextPage, 'root'));
  };

  const handleSelectCompanion = (famId: string) => {
    setSelectedFamId(famId);
    setHoveredNodeId(null);
    const lv = Math.min(maxFamiliarLv, state.ownedFamiliars[famId] ?? 0);
    let bestPage: TreePage = 1;
    if (lv > 0) {
      bestPage = getFamiliarEvolutionStage(lv).stage as TreePage;
      for (const p of ALL_PAGES) {
        if (!isFamiliarPageUnlocked(p, lv)) continue;
        const prog = getFamiliarPageProgress(famId, p, state.familiarSkillTrees);
        if (!prog.completed) {
          bestPage = p;
          break;
        }
      }
    }
    setTreePage(bestPage);
    setSelectedNodeId(getNodeIdForPage(bestPage, 'root'));
  };

  const handleUpgradeWithPulse = () => {
    if (!onUpgradeFamiliarSkill || !canUpgradeNode) return;
    onUpgradeFamiliarSkill(selectedFam.id, selectedNode.id);
    setPulseNodeId(selectedNode.id);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => setPulseNodeId(null), 320);
  };

  const pageTheme = PAGE_THEME[treePage];

  const primaryBondRows = [
    { label: 'ATK', value: `+${heroBonds.heroAtkPct}%`, tone: 'text-amber-300' },
    { label: 'DEF', value: `+${heroBonds.heroDefPct}%`, tone: 'text-sky-300' },
    { label: 'HP', value: `+${heroBonds.heroHpPct}%`, tone: 'text-emerald-300' },
    { label: 'SPD', value: `+${heroBonds.heroSpdPct}%`, tone: 'text-cyan-300' },
  ];

  const secondaryBondRows = [
    heroBonds.heroCritRate > 0 ? { label: 'Crit Rate', value: `+${heroBonds.heroCritRate}%` } : null,
    heroBonds.heroCritDmg > 0 ? { label: 'Crit DMG', value: `+${heroBonds.heroCritDmg}%` } : null,
    heroBonds.heroLightGain > 0 ? { label: 'Light Gain', value: `+${heroBonds.heroLightGain}%` } : null,
    heroBonds.heroDefPen > 0 ? { label: 'DEF Pen', value: `+${heroBonds.heroDefPen}%` } : null,
    heroBonds.heroSkillDmg > 0 ? { label: 'Skill DMG', value: `+${heroBonds.heroSkillDmg}%` } : null,
    heroBonds.heroDmgRed > 0 ? { label: 'DMG Red', value: `+${heroBonds.heroDmgRed}%` } : null,
    heroBonds.heroLifesteal > 0 ? { label: 'Lifesteal', value: `+${heroBonds.heroLifesteal}%` } : null,
    heroBonds.heroStatusResist > 0 ? { label: 'Status Res', value: `+${heroBonds.heroStatusResist}%` } : null,
  ].filter((x): x is { label: string; value: string } => x !== null);

  return (
    <div className="flex flex-col gap-3">
      {/* 1. Material Ledger */}
      <div className="rounded-xl bg-[#090C14] border border-slate-800/90 px-3.5 py-2 flex items-center justify-between gap-3 flex-wrap text-xs font-mono-num tabular-nums">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-cyan-200 font-bold">
            <ResourceSprite kind="spiritDew" size={16} />
            <span>{formatCompact(spiritDew)}</span>
            <span className="text-[10px] font-normal text-slate-400">Spirit Dew</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-fuchsia-200 font-bold">
            <ResourceSprite kind="soulFruit" size={16} />
            <span>{formatCompact(soulFruit)}</span>
            <span className="text-[10px] font-normal text-slate-400">Soul Fruit</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-orange-200 font-bold">
            <ResourceSprite kind="starShards" size={14} />
            <span>{formatCompact(state.starShards)}</span>
            <span className="text-[10px] font-normal text-slate-400">Shards</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-200 font-bold">
            <ResourceSprite kind="gold" size={14} />
            <span>{formatCompact(state.gold)}</span>
            <span className="text-[10px] font-normal text-slate-400">Gold</span>
          </span>
        </div>
      </div>

      {/* 2. Companion Roster Deck */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {visibleFamiliars.map((fam) => {
          const lv = Math.min(maxFamiliarLv, state.ownedFamiliars[fam.id] ?? 0);
          const owned = lv > 0;
          const active = state.activeFamiliarId === fam.id;
          const selected = selectedFam.id === fam.id;
          const unlocked = isFamiliarMilestoneUnlocked(fam, state);
          const cardEvo = getFamiliarEvolutionStage(Math.max(1, lv));
          const mastery = getMasteryTotals(fam.id);
          const canUpgradeAny = owned && hasAffordableNodeForFam(fam.id, lv);
          const stars = Math.max(1, Math.min(5, state.familiarStars?.[fam.id] ?? 1));

          return (
            <button
              key={fam.id}
              type="button"
              onClick={() => handleSelectCompanion(fam.id)}
              className={`group rounded-xl border p-2.5 text-left transition-all duration-150 flex flex-col gap-1.5 ${
                selected
                  ? 'bg-[#1D2434] border-amber-400 shadow-[0_0_0_1px_rgba(251,191,36,0.25)]'
                  : active
                  ? 'bg-[#161E2B] border-emerald-500/55 hover:border-emerald-400'
                  : 'bg-[#101521] border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full bg-[#090C14] border flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.05] ${
                    owned ? '' : unlocked ? 'opacity-85' : 'grayscale opacity-45'
                  }`}
                  style={{ borderColor: owned ? cardEvo.badgeColor : '#334155' }}
                >
                  <FamiliarSprite
                    familiarId={fam.id}
                    size={32}
                    evolutionStage={owned ? cardEvo.stage : 1}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-extrabold font-pixel text-white truncate">
                      {fam.name}
                    </span>
                    {canUpgradeAny && (
                      <ArrowUp
                        className="w-3.5 h-3.5 text-cyan-300 shrink-0"
                        aria-label="Upgrade available"
                      />
                    )}
                  </div>
                  <div className="text-[10px] font-mono-num tabular-nums truncate mt-0.5">
                    {owned ? (
                      <span style={{ color: active ? '#B9D86A' : cardEvo.badgeColor }}>
                        {active ? 'Active' : cardEvo.label} · Lv.{lv}
                      </span>
                    ) : unlocked ? (
                      <span className="text-amber-300 font-bold">Ready to Hatch</span>
                    ) : (
                      <span className="text-slate-500">Locked</span>
                    )}
                  </div>
                </div>
              </div>

              {owned ? (
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${mastery.pct}%`,
                        backgroundColor: mastery.pct >= 100 ? '#34D399' : fam.primaryColor,
                      }}
                    />
                  </div>
                  <span className="text-[9px] font-mono-num tabular-nums text-slate-400 shrink-0">
                    {stars}★ · {mastery.cur}/{mastery.max}
                  </span>
                </div>
              ) : (
                <div className="text-[9px] text-slate-500 truncate">
                  {fam.element} · {fam.combatElement}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Familiar Command Banner + Stats/Evolution Deck */}
      <div className="rounded-2xl bg-[#111622] border border-slate-700/80 p-3.5 sm:p-4 flex flex-col gap-3.5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <div
              className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-[#090C14] border-2 flex items-center justify-center shrink-0 overflow-hidden"
              style={{
                borderColor: isOwned ? evoStage.badgeColor : selectedFam.primaryColor,
                backgroundImage: `radial-gradient(circle at 50% 55%, ${selectedFam.primaryColor}30 0%, transparent 72%)`,
                boxShadow: `0 0 24px ${selectedFam.primaryColor}22`,
              }}
            >
              <FamiliarSprite
                familiarId={selectedFam.id}
                size={58}
                evolutionStage={isOwned ? evoStage.stage : 1}
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold font-pixel text-white leading-none">
                  {selectedFam.name}
                </h3>
                <PixelGuideButton guideId="familiars" size="xs" />
              </div>

              <div className="text-[11px] text-slate-300 mt-1 flex items-center gap-1.5 flex-wrap">
                <span style={{ color: selectedFam.accentColor }} className="font-semibold">
                  {selectedFam.element}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span>{selectedFam.combatElement}</span>
                {isOwned && (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span style={{ color: evoStage.badgeColor }} className="font-semibold">
                      Age {evoStage.stage}: {evoStage.label}
                    </span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="font-mono-num tabular-nums text-amber-300 font-semibold">
                      {famStars}★ (+{(famStars - 1) * 4}%)
                    </span>
                  </>
                )}
              </div>

              <p className="text-[11px] text-slate-400 mt-0.5">{selectedFam.title}</p>

              {isOwned && (
                <div className="mt-2 flex items-center gap-4 flex-wrap max-w-md">
                  <div className="flex-1 min-w-[140px]">
                    <div className="flex items-center justify-between text-[10px] font-mono-num tabular-nums mb-1">
                      <span className="text-slate-300 font-semibold">
                        Lv.{famLv}/{maxFamiliarLv}
                      </span>
                      <span className="text-slate-400">
                        {nextEvoStage ? `Next Age: Lv.${nextEvoStage.minLevel}` : 'Max Evolution'}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#090C14] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-200"
                        style={{
                          width: `${ageProgressPct}%`,
                          backgroundColor: evoStage.badgeColor,
                        }}
                      />
                    </div>
                  </div>
                  <div className="text-[10px] font-mono-num tabular-nums text-slate-300">
                    <span className="text-slate-400">Mastery </span>
                    <span className="font-bold text-white">
                      {selectedMastery.cur}/{selectedMastery.max}
                    </span>
                    <span className="text-slate-500"> ({selectedMastery.pct}%)</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {isOwned ? (
              <>
                {!isFamMax ? (
                  <>
                    <button
                      type="button"
                      disabled={!canTrain}
                      onClick={() => onTrainFamiliar(selectedFam.id)}
                      className="pixel-btn px-3.5 py-2 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold font-mono-num tabular-nums inline-flex items-center gap-1.5 flex-wrap disabled:opacity-40 whitespace-nowrap"
                    >
                      <span>Train</span>
                      <span className={`inline-flex items-center gap-0.5 ${spiritDew >= trainCost.spiritDew ? '' : 'text-rose-800'}`}>
                        <ResourceSprite kind="spiritDew" size={12} />
                        {formatCompact(trainCost.spiritDew)}
                      </span>
                      {trainCost.soulFruit > 0 && (
                        <span className={`inline-flex items-center gap-0.5 ${soulFruit >= trainCost.soulFruit ? '' : 'text-rose-800'}`}>
                          <ResourceSprite kind="soulFruit" size={12} />
                          {formatCompact(trainCost.soulFruit)}
                        </span>
                      )}
                      {trainCost.starShards > 0 && (
                        <span className={`inline-flex items-center gap-0.5 ${state.starShards >= trainCost.starShards ? '' : 'text-rose-800'}`}>
                          <ResourceSprite kind="starShards" size={12} />
                          {formatCompact(trainCost.starShards)}
                        </span>
                      )}
                      <span className={`inline-flex items-center gap-0.5 ${state.gold >= trainCost.gold ? '' : 'text-rose-800'}`}>
                        <ResourceSprite kind="gold" size={12} />
                        {formatCompact(trainCost.gold)}
                      </span>
                    </button>
                    {onQuickTrainFamiliar && (
                      <button
                        type="button"
                        disabled={quickTrainLevels <= 0}
                        onClick={() => onQuickTrainFamiliar(selectedFam.id)}
                        title="Quick Train up to max affordable levels"
                        className="pixel-btn px-3 py-2 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold font-mono-num tabular-nums inline-flex items-center gap-1 disabled:opacity-40 whitespace-nowrap"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{quickTrainLevels > 1 ? `Quick +${quickTrainLevels}` : 'Quick'}</span>
                      </button>
                    )}
                  </>
                ) : (
                  <span className="text-[11px] font-extrabold font-mono-num text-amber-300 px-2">
                    Max Lv.{maxFamiliarLv} · Adult Sovereign
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onSelectFamiliar(selectedFam.id)}
                  className={`px-3.5 py-2 rounded-xl text-[11px] font-extrabold border-2 border-[#0B0E14] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-sky-500 text-white'
                      : 'bg-[#1D2436] text-slate-200 hover:border-sky-400'
                  }`}
                >
                  {isActive && <Check className="w-3.5 h-3.5" />}
                  <span>{isActive ? 'Deployed' : 'Deploy'}</span>
                </button>
              </>
            ) : milestoneReady && onHatchFamiliar ? (
              <button
                type="button"
                disabled={!canHatch}
                onClick={() => onHatchFamiliar(selectedFam.id)}
                className="pixel-btn px-3.5 py-2 rounded-xl bg-amber-400 border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold font-mono-num tabular-nums inline-flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap"
              >
                <PixelEggIcon size={14} />
                <span>Hatch</span>
                {selectedFam.hatchCost.spiritDew > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="spiritDew" size={12} />
                    {selectedFam.hatchCost.spiritDew}
                  </span>
                )}
                {selectedFam.hatchCost.soulFruit > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="soulFruit" size={12} />
                    {selectedFam.hatchCost.soulFruit}
                  </span>
                )}
                {selectedFam.hatchCost.gold > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <ResourceSprite kind="gold" size={12} />
                    {selectedFam.hatchCost.gold}
                  </span>
                )}
              </button>
            ) : (
              <span className="text-[11px] font-bold text-slate-400 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>{selectedFam.unlockLabel}</span>
              </span>
            )}
          </div>
        </div>

        {/* Hairline Switcher: Stats & Synergy | Assist Evolution */}
        <div className="pt-3 border-t border-slate-800/90 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#090C14]">
              <button
                type="button"
                onClick={() => setOverviewTab('stats')}
                className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                  overviewTab === 'stats'
                    ? 'bg-[#1D2537] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Stats &amp; Synergy
              </button>
              <button
                type="button"
                onClick={() => setOverviewTab('assist')}
                className={`px-3 py-1.5 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                  overviewTab === 'assist'
                    ? 'bg-[#1D2537] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Assist Evolution
              </button>
            </div>

            <div className="text-[10px] font-mono-num tabular-nums text-slate-400 flex items-center gap-2 flex-wrap">
              <span>
                Roster Resonance:{' '}
                <strong className="text-emerald-300">{heroBonds.resonanceSharePct}%</strong> share
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>{heroBonds.resonanceCount} benched hatched</span>
            </div>
          </div>

          {overviewTab === 'stats' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px]">
              <div className="flex flex-col gap-2 md:pr-3 md:border-r md:border-slate-800/80">
                <div className="text-[10px] font-bold text-slate-400">
                  Total Hero Bond (Active + Resonance)
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono-num tabular-nums">
                  {primaryBondRows.map((row) => (
                    <div key={row.label} className="flex items-center justify-between">
                      <span className="text-slate-400">{row.label}</span>
                      <span className={`font-extrabold ${row.tone}`}>{row.value}</span>
                    </div>
                  ))}
                </div>
                {secondaryBondRows.length > 0 && (
                  <div className="pt-1.5 border-t border-slate-800/60 flex flex-wrap gap-x-2.5 gap-y-1 text-[10px] font-mono-num tabular-nums text-cyan-200">
                    {secondaryBondRows.map((r) => (
                      <span key={r.label}>
                        {r.label} <strong>{r.value}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 md:pr-3 md:border-r md:border-slate-800/80">
                <div className="text-[10px] font-bold text-slate-400">
                  {selectedFam.name} Tree Stats Only
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono-num tabular-nums text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Assist DMG</span>
                    <span className="text-amber-300 font-bold">
                      +{fmtStatValue(selectedTreeSummary.famPowerPct)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Hero ATK</span>
                    <span className="text-emerald-300 font-bold">
                      +{fmtStatValue(selectedTreeSummary.heroAtkPct)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Hero DEF</span>
                    <span className="text-sky-300 font-bold">
                      +{fmtStatValue(selectedTreeSummary.heroDefPct)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Hero HP</span>
                    <span className="text-emerald-300 font-bold">
                      +{fmtStatValue(selectedTreeSummary.heroHpPct)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Hero SPD</span>
                    <span className="text-cyan-300 font-bold">
                      +{fmtStatValue(selectedTreeSummary.heroSpdPct)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Resonance</span>
                    <span className="text-fuchsia-300 font-bold">
                      +{fmtStatValue(selectedTreeSummary.rosterResonanceBonus * 100)}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="text-[10px] font-bold text-slate-400">
                  Battle Assist Output
                </div>
                <div className="flex items-baseline justify-between font-mono-num tabular-nums">
                  <span className="text-slate-300 font-semibold truncate">
                    {famProfile.evolvedAssist.name}
                  </span>
                  <span className="text-cyan-300 font-extrabold shrink-0">
                    {famProfile.effectiveAtkPct}% ATK
                  </span>
                </div>
                <div className="text-[10px] font-mono-num tabular-nums text-slate-300 flex flex-wrap gap-x-2.5 gap-y-0.5">
                  <span>DMG {formatCompact(famProfile.effectiveAtk)}</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>CD {famProfile.cooldownSec}s</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span>Crit {famProfile.critRate}% / {famProfile.critDmg}%</span>
                  {famProfile.healPct > 0 && <span>· +{famProfile.healPct}% Heal</span>}
                  {famProfile.armorBreakPct > 0 && <span>· {famProfile.armorBreakPct}% Pen</span>}
                  {famProfile.bonusLifestealPct > 0 && <span>· {famProfile.bonusLifestealPct}% Leech</span>}
                </div>
                <div className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                  Benched hatched familiars lend{' '}
                  <span className="text-emerald-300 font-semibold">
                    {heroBonds.resonanceSharePct}%
                  </span>{' '}
                  of their Hero &amp; Tactical tree stats automatically.
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <div className="flex flex-col gap-1.5 md:pr-4 md:border-r md:border-slate-800/80">
                <div className="flex items-center gap-2 flex-wrap">
                  <Swords className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="text-xs font-extrabold text-amber-200">
                    {famProfile.evolvedAssist.name}
                    {famProfile.evolvedAssist.isAoe ? ' (AoE)' : ''}
                  </span>
                  <span className="text-[10px] font-mono-num text-slate-400">
                    Every {famProfile.cooldownSec}s
                  </span>
                  {famProfile.evolvedAssist.isNewSkill && (
                    <span className="text-[10px] font-bold text-fuchsia-300">· Evolved</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {famProfile.evolvedAssist.desc}
                </p>
              </div>
              <div className="flex flex-col gap-1.5 justify-center">
                {nextEvoStage && nextEvoAssist ? (
                  <>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Age {nextEvoStage.stage}:{' '}
                        <span style={{ color: nextEvoStage.badgeColor }}>
                          {nextEvoStage.label}
                        </span>{' '}
                        (Lv.{nextEvoStage.minLevel})
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white">
                      {nextEvoAssist.name}{' '}
                      <span className="text-[10px] font-normal text-slate-400">
                        {nextEvoAssist.isNewSkill ? '· New Evolved Skill' : '· Upgraded Multiplier'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {nextEvoAssist.desc}
                    </p>
                  </>
                ) : (
                  <div className="text-[11px] text-amber-300 font-semibold">
                    Final evolution unlocked — {selectedFam.name} fights at Sovereign mastery.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Celestial Astrolabe Skill & Stat Constellation */}
      <div className="rounded-2xl bg-[#111622] border border-slate-700/80 p-3.5 sm:p-4 flex flex-col gap-3.5">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <PixelSparkleBadge size={16} />
            <h4 className="text-xs sm:text-sm font-extrabold font-pixel text-white">
              {selectedFam.name} Star Astrolabe
            </h4>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {pageAffordableNodes.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedNodeId(pageAffordableNodes[0].id)}
                className="px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/60 text-cyan-200 text-[10px] font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <ArrowUp className="w-3 h-3" />
                <span>{pageAffordableNodes.length} Ready to Upgrade</span>
              </button>
            )}

            <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-[#090C14]">
              <button
                type="button"
                onClick={() => setViewMode('astrolabe')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  viewMode === 'astrolabe'
                    ? 'bg-[#1D2537] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Orbit className="w-3 h-3" />
                <span>Astrolabe</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'bg-[#1D2537] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <List className="w-3 h-3" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4-Age Evolution & Page Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {ALL_PAGES.map((p) => {
            const stageMeta = FAMILIAR_EVOLUTION_STAGES[p - 1];
            const prog = getFamiliarPageProgress(selectedFam.id, p, state.familiarSkillTrees);
            const unlocked = isOwned && isFamiliarPageUnlocked(p, famLv);
            const reqLv = FAMILIAR_PAGE_UNLOCK_LEVELS[p];
            const theme = PAGE_THEME[p];
            const pct = prog.maxRanks > 0 ? Math.round((prog.currentRanks / prog.maxRanks) * 100) : 0;
            const isSelected = treePage === p;

            return (
              <button
                key={p}
                type="button"
                onClick={() => switchTreePage(p)}
                className={`rounded-xl px-2.5 py-2 border text-left transition-all duration-150 flex flex-col gap-1.5 ${
                  isSelected
                    ? `${theme.softBg} ${theme.border}`
                    : unlocked
                    ? 'bg-[#0C111B] border-slate-700/80 hover:border-slate-500'
                    : 'bg-[#090C14] border-slate-800/80 opacity-65 hover:opacity-95'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#090C14] flex items-center justify-center shrink-0">
                    <FamiliarSprite familiarId={selectedFam.id} size={22} evolutionStage={p} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[10px] font-extrabold truncate"
                        style={{ color: unlocked ? stageMeta.badgeColor : '#94A3B8' }}
                      >
                        P{p} · {FAMILIAR_PAGE_AGE_LABELS[p]}
                      </span>
                      {!unlocked ? (
                        <Lock className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                      ) : prog.completed ? (
                        <Check className="w-3 h-3 text-emerald-300 shrink-0" />
                      ) : null}
                    </div>
                    <div className="text-[9px] font-mono-num tabular-nums text-slate-400">
                      {unlocked ? `${prog.currentRanks}/${prog.maxRanks} ranks` : `Unlocks Lv.${reqLv}`}
                    </div>
                  </div>
                </div>
                <div className="h-1 rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${unlocked ? pct : 0}%`,
                      backgroundColor: prog.completed ? '#34D399' : theme.bar,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Locked Page Notice */}
        {!activePageUnlocked && (
          <div className="rounded-xl bg-amber-950/25 border border-amber-500/35 px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] flex-wrap">
            <span className="text-amber-100">
              Train {selectedFam.name} to{' '}
              <strong className="text-white">
                Lv.{activePageReqLv} ({FAMILIAR_PAGE_AGE_LABELS[treePage]})
              </strong>{' '}
              to unlock Page {treePage}. Preview any rune below.
            </span>
            <span className="text-[10px] font-mono-num tabular-nums text-amber-300 font-bold">
              Lv.{famLv}/{activePageReqLv}
            </span>
          </div>
        )}

        {/* Main Split: Astrolabe / List + Altar Pedestal Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          {/* LEFT: Celestial Astrolabe Canvas */}
          <div className="lg:col-span-8 flex flex-col gap-2">
            {viewMode === 'astrolabe' ? (
              <div
                className="relative h-[370px] sm:h-[420px] rounded-2xl border border-slate-800/90 overflow-hidden select-none"
                style={{
                  background: `radial-gradient(ellipse 75% 75% at 50% 48%, ${selectedFam.primaryColor}24 0%, ${pageTheme.nebula}10 38%, #070A12 78%), linear-gradient(180deg, #060911 0%, #090D18 100%)`,
                }}
                onMouseLeave={() => setHoveredNodeId(null)}
              >
                {/* Layer 1: True-Circle Engraved Astrolabe Compass Dial */}
                <svg
                  viewBox="0 0 100 100"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {/* Twinkling Starfield */}
                  {STAR_FIELD.map((s, idx) => (
                    <circle
                      key={idx}
                      cx={s.x}
                      cy={s.y}
                      r={s.r}
                      fill="#E2E8F0"
                      opacity={s.o}
                    >
                      {!reduceMotion && (
                        <animate
                          attributeName="opacity"
                          values={`${s.o * 0.3};${s.o};${s.o * 0.3}`}
                          dur={s.dur}
                          repeatCount="indefinite"
                        />
                      )}
                    </circle>
                  ))}

                  {/* Slowly rotating outer brass/elemental dial */}
                  <g
                    className={reduceMotion ? '' : 'motion-safe:animate-[spin_110s_linear_infinite]'}
                    style={{ transformOrigin: '50px 48px' }}
                  >
                    <circle
                      cx="50"
                      cy="48"
                      r="43"
                      fill="none"
                      stroke={selectedFam.primaryColor}
                      strokeOpacity="0.16"
                      strokeWidth="0.3"
                      strokeDasharray="1.5 2.5"
                    />
                    {ASTROLABE_TICKS.map((deg) => {
                      const rad = (deg * Math.PI) / 180;
                      const isMajor = deg % 90 === 0;
                      const r1 = isMajor ? 40 : 41.5;
                      const r2 = 43.2;
                      return (
                        <line
                          key={deg}
                          x1={50 + Math.cos(rad) * r1}
                          y1={48 + Math.sin(rad) * r1}
                          x2={50 + Math.cos(rad) * r2}
                          y2={48 + Math.sin(rad) * r2}
                          stroke={isMajor ? selectedFam.accentColor : '#94A3B8'}
                          strokeOpacity={isMajor ? 0.35 : 0.14}
                          strokeWidth={isMajor ? '0.45' : '0.25'}
                        />
                      );
                    })}
                  </g>

                  {/* Counter-rotating inner celestial ring */}
                  <g
                    className={reduceMotion ? '' : 'motion-safe:animate-[spin_140s_linear_infinite_reverse]'}
                    style={{ transformOrigin: '50px 48px' }}
                  >
                    <circle
                      cx="50"
                      cy="48"
                      r="27"
                      fill="none"
                      stroke={pageTheme.accent}
                      strokeOpacity="0.14"
                      strokeWidth="0.3"
                      strokeDasharray="0.9 2.2"
                    />
                    <polygon
                      points="50,21 77,48 50,75 23,48"
                      fill="none"
                      stroke={selectedFam.accentColor}
                      strokeOpacity="0.09"
                      strokeWidth="0.3"
                    />
                  </g>

                  {/* Subtle horizontal & vertical observatory hairlines */}
                  <line x1="6" y1="48" x2="94" y2="48" stroke="#94A3B8" strokeOpacity="0.08" strokeWidth="0.25" />
                  <line x1="50" y1="5" x2="50" y2="91" stroke="#94A3B8" strokeOpacity="0.08" strokeWidth="0.25" />
                </svg>

                {/* Subtle Floating Wing Labels along the top/bottom arcs */}
                <div
                  className="absolute left-1/2 top-[3.5%] -translate-x-1/2 pointer-events-none text-[9px] font-extrabold tracking-widest whitespace-nowrap"
                  style={{ color: BRANCH_META.familiar.color, opacity: 0.85 }}
                >
                  Assist · {branchProgress.familiar.cur}/{branchProgress.familiar.max}
                </div>
                <div
                  className="absolute left-1/2 top-[36.5%] -translate-x-1/2 pointer-events-none text-[9px] font-extrabold tracking-widest whitespace-nowrap hidden sm:block"
                  style={{ color: BRANCH_META.tactical.color, opacity: 0.8 }}
                >
                  Tactical · {branchProgress.tactical.cur}/{branchProgress.tactical.max}
                </div>
                <div
                  className="absolute left-1/2 bottom-[2.5%] -translate-x-1/2 pointer-events-none text-[9px] font-extrabold tracking-widest whitespace-nowrap"
                  style={{ color: BRANCH_META.hero.color, opacity: 0.85 }}
                >
                  Hero Bond · {branchProgress.hero.cur}/{branchProgress.hero.max}
                </div>

                {/* Layer 2: Orbital Energy Conduits SVG (exact node-center alignment) */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  {visibleEdges.map(([fromId, toId], edgeIdx) => {
                    const a = visibleCoords[fromId];
                    const b = visibleCoords[toId];
                    if (!a || !b) return null;
                    const fromNode = visibleNodes.find((n) => n.id === fromId);
                    const toNode = visibleNodes.find((n) => n.id === toId);
                    const fromRank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, fromId);
                    const toRank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, toId);
                    const bothMastered =
                      fromNode && toNode && fromRank >= fromNode.maxRank && toRank >= toNode.maxRank;
                    const lit = fromRank > 0 && toRank > 0;
                    const avail = fromRank > 0;
                    const isFocused = focusConnectedEdges.has(`${fromId}-${toId}`);
                    const branchColor = toNode && toNode.branch !== 'capstone'
                      ? BRANCH_META[toNode.branch].color
                      : fromNode
                      ? BRANCH_META[fromNode.branch].color
                      : selectedFam.primaryColor;
                    const strokeColor = bothMastered
                      ? '#34D399'
                      : lit
                      ? branchColor
                      : isFocused
                      ? '#94A3B8'
                      : avail
                      ? '#475569'
                      : '#1E293B';
                    const d = buildOrbitalEdgePath(a, b);
                    const opacity = isFocused ? 1 : hoveredNodeId ? 0.25 : 0.92;

                    return (
                      <g key={`${fromId}-${toId}`} style={{ opacity, transition: 'opacity 160ms ease' }}>
                        {/* Soft elemental bloom on active beams */}
                        {(lit || isFocused) && (
                          <path
                            d={d}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={lit ? '2.4' : '1.4'}
                            strokeOpacity={lit ? '0.24' : '0.16'}
                          />
                        )}
                        {/* Crisp core conduit */}
                        <path
                          d={d}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={lit ? '1.15' : isFocused ? '0.95' : '0.7'}
                          strokeDasharray={lit ? undefined : '1.8 1.6'}
                        />
                        {/* Animated flowing spark traveling along active conduits */}
                        {lit && !reduceMotion && (
                          <circle r="0.95" fill={bothMastered ? '#A7F3D0' : '#FFFFFF'} opacity="0.9">
                            <animateMotion
                              dur={`${2.6 + (edgeIdx % 3) * 0.45}s`}
                              repeatCount="indefinite"
                              path={d}
                            />
                          </circle>
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Layer 3: Sculpted Geometric Rune Medallions */}
                {visibleNodes.map((node) => {
                  const pos = visibleCoords[node.id] ?? { x: 50, y: 50 };
                  const rank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, node.id);
                  const maxed = rank >= node.maxRank;
                  const unlocked =
                    isOwned &&
                    isFamiliarNodeUnlocked(selectedFam.id, node, state.familiarSkillTrees, famLv);
                  const affordable = unlocked && !maxed && canAffordCost(getFamiliarSkillCost(node, rank));
                  const isSelected = selectedNode.id === node.id;
                  const isHovered = hoveredNodeId === node.id;
                  const isPulsing = pulseNodeId === node.id;
                  const bm = BRANCH_META[node.branch];

                  const isOrigin = node.branch === 'core';
                  const isCapstone = node.branch === 'capstone';
                  const isTactical = node.branch === 'tactical';
                  const sizePx = isOrigin || isCapstone ? 68 : 54;

                  const ringColor = maxed
                    ? '#34D399'
                    : affordable
                    ? '#22D3EE'
                    : rank > 0
                    ? bm.color
                    : unlocked
                    ? '#64748B'
                    : '#1E293B';

                  const glowShadow = isPulsing
                    ? `0 0 0 6px ${bm.color}55, 0 0 32px ${bm.glow}`
                    : isSelected
                    ? `0 0 0 2px #FFFFFF, 0 0 26px ${bm.glow}`
                    : isHovered
                    ? `0 0 22px ${bm.glow}`
                    : affordable
                    ? '0 0 18px rgba(34,211,238,0.34)'
                    : maxed
                    ? '0 0 18px rgba(52,211,153,0.28)'
                    : '0 6px 18px rgba(0,0,0,0.55)';

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onFocus={() => setHoveredNodeId(node.id)}
                      onBlur={() => setHoveredNodeId(null)}
                      style={{
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        transform: `translate(-50%, -50%) scale(${isPulsing ? 1.12 : isSelected || isHovered ? 1.06 : 1})`,
                      }}
                      className="group absolute flex flex-col items-center justify-center transition-transform duration-150 focus:outline-none z-10"
                      aria-label={`${node.name}, rank ${rank} of ${node.maxRank}`}
                    >
                      {/* Medallion Frame */}
                      <div
                        className="relative flex items-center justify-center"
                        style={{ width: sizePx, height: sizePx }}
                      >
                        {/* Capstone radiant outer starburst */}
                        {isCapstone && (
                          <div
                            className={`absolute -inset-2 rounded-full pointer-events-none ${
                              reduceMotion ? '' : 'motion-safe:animate-[spin_45s_linear_infinite]'
                            }`}
                            style={{
                              background:
                                maxed || rank > 0 || isSelected
                                  ? `conic-gradient(from 0deg, transparent 0deg, ${bm.color}55 20deg, transparent 40deg, transparent 90deg, ${bm.color}55 110deg, transparent 130deg, transparent 180deg, ${bm.color}55 200deg, transparent 220deg, transparent 270deg, ${bm.color}55 290deg, transparent 310deg)`
                                  : 'none',
                              opacity: maxed ? 0.9 : rank > 0 ? 0.65 : 0.35,
                            }}
                          />
                        )}

                        {/* Inner Sculpted Rune Surface */}
                        <div
                          className={`relative w-full h-full flex items-center justify-center transition-colors duration-150 ${
                            isTactical ? '' : 'rounded-full'
                          }`}
                          style={{
                            clipPath: isTactical ? HEX_CLIP : undefined,
                            background: maxed
                              ? 'radial-gradient(circle at 35% 30%, #163E34 0%, #091B17 75%)'
                              : rank > 0
                              ? `radial-gradient(circle at 35% 30%, ${bm.color}38 0%, #0E1526 78%)`
                              : unlocked
                              ? 'radial-gradient(circle at 35% 30%, #1B253A 0%, #0B101C 80%)'
                              : 'radial-gradient(circle at 50% 50%, #0F1420 0%, #070A11 90%)',
                            boxShadow: glowShadow,
                            border: isTactical ? 'none' : `2px solid ${isSelected ? '#FFFFFF' : ringColor}`,
                          }}
                        >
                          {/* Hex border sheen for Tactical runes */}
                          {isTactical && (
                            <div
                              className="absolute inset-[2px] pointer-events-none"
                              style={{
                                clipPath: HEX_CLIP,
                                boxShadow: `inset 0 0 0 2px ${isSelected ? '#FFFFFF' : ringColor}`,
                              }}
                            />
                          )}

                          {/* Live Familiar Sprite inside Origin Core! */}
                          {isOrigin ? (
                            <div className={unlocked || isOwned ? '' : 'grayscale opacity-50'}>
                              <FamiliarSprite
                                familiarId={selectedFam.id}
                                size={48}
                                evolutionStage={treePage}
                              />
                            </div>
                          ) : (
                            <BranchGlyph
                              branch={node.branch}
                              className={`${isCapstone ? 'w-7 h-7' : 'w-5 h-5'} transition-transform duration-150 group-hover:scale-110`}
                            />
                          )}
                        </div>

                        {/* Live Circular SVG Progress Arc (for circular nodes) */}
                        {!isTactical && (
                          <RadialRankRing
                            rank={rank}
                            maxRank={node.maxRank}
                            color={maxed ? '#34D399' : rank > 0 ? bm.color : ringColor}
                            trackColor="rgba(255,255,255,0.08)"
                            size={sizePx + 10}
                            strokeWidth={isOrigin || isCapstone ? 3.5 : 2.8}
                          />
                        )}

                        {/* Corner State Glyph (Upgrade Ready / Mastered / Locked) */}
                        {(maxed || affordable || !unlocked) && (
                          <span
                            className={`absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full border border-[#070A12] flex items-center justify-center ${
                              maxed
                                ? 'bg-emerald-400 text-[#071A14]'
                                : affordable
                                ? 'bg-cyan-300 text-[#061A21]'
                                : 'bg-[#141A28] text-slate-400'
                            }`}
                          >
                            {maxed ? (
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            ) : affordable ? (
                              <ArrowUp className="w-2.5 h-2.5 stroke-[3]" />
                            ) : (
                              <Lock className="w-2.5 h-2.5" />
                            )}
                          </span>
                        )}

                        {/* Compact Rank Pill Nestled at Bottom Rim */}
                        <span
                          className="absolute -bottom-2 px-1.5 py-0.2 rounded-full text-[8.5px] font-mono-num tabular-nums font-extrabold border border-[#070A12]"
                          style={{
                            backgroundColor: maxed ? '#064E3B' : '#0D1322',
                            color: maxed ? '#6EE7B7' : rank > 0 ? '#FFFFFF' : '#94A3B8',
                          }}
                        >
                          {rank}/{node.maxRank}
                        </span>
                      </div>

                      {/* Clean Unboxed Floating Label */}
                      <span
                        className={`mt-2.5 max-w-[96px] sm:max-w-[112px] text-[9.5px] font-bold leading-tight text-center transition-colors ${
                          isSelected
                            ? 'text-white'
                            : rank > 0
                            ? 'text-slate-100'
                            : unlocked
                            ? 'text-slate-300'
                            : 'text-slate-500'
                        }`}
                        style={{
                          textShadow: '0 1px 6px rgba(0,0,0,0.95)',
                        }}
                      >
                        {node.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* LIST MATRIX VIEW */
              <div className="rounded-2xl bg-[#090C14] border border-slate-800 divide-y divide-slate-800/80 overflow-hidden max-h-[420px] overflow-y-auto">
                {visibleNodes.map((node) => {
                  const rank = getFamiliarNodeRank(state.familiarSkillTrees, selectedFam.id, node.id);
                  const maxed = rank >= node.maxRank;
                  const unlocked =
                    isOwned &&
                    isFamiliarNodeUnlocked(selectedFam.id, node, state.familiarSkillTrees, famLv);
                  const cost = getFamiliarSkillCost(node, rank);
                  const affordable = unlocked && !maxed && canAffordCost(cost);
                  const isSelected = selectedNode.id === node.id;
                  const bm = BRANCH_META[node.branch];

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`w-full px-3.5 py-3 text-left flex items-center justify-between gap-3 transition-colors ${
                        isSelected ? 'bg-[#1A2233]' : 'hover:bg-[#101624]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center border"
                          style={{
                            borderColor: maxed ? '#34D399' : rank > 0 ? bm.color : '#334155',
                            backgroundColor: '#0C111E',
                            color: maxed ? '#34D399' : bm.color,
                          }}
                        >
                          <BranchGlyph branch={node.branch} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-white truncate">{node.name}</span>
                            <span className="text-[10px] font-semibold" style={{ color: bm.color }}>
                              · {bm.shortLabel}
                            </span>
                            {maxed ? (
                              <span className="text-[9px] font-bold text-emerald-300">· Mastered</span>
                            ) : affordable ? (
                              <span className="text-[9px] font-bold text-cyan-300">· Ready</span>
                            ) : !unlocked ? (
                              <Lock className="w-3 h-3 text-slate-500" />
                            ) : null}
                          </div>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {getFamiliarNodeEffectiveSummary(node)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-0.5 shrink-0">
                        <RankPips
                          rank={rank}
                          maxRank={node.maxRank}
                          accent={maxed ? '#34D399' : rank > 0 ? bm.color : '#64748B'}
                        />
                        <span className="text-[9px] font-mono-num tabular-nums text-slate-400">
                          {rank}/{node.maxRank}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Quiet Legend */}
            <div className="flex items-center justify-between gap-2 flex-wrap text-[10px] text-slate-400 px-1">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <Check className="w-3 h-3" /> Mastered
                </span>
                <span className="inline-flex items-center gap-1 text-cyan-300">
                  <ArrowUp className="w-3 h-3" /> Ready
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              </div>
              <span className="text-slate-500 hidden sm:inline">
                Hover any rune to trace its celestial links
              </span>
            </div>
          </div>

          {/* RIGHT: Altar Pedestal Inspector */}
          <div className="lg:col-span-4 rounded-2xl bg-[#090C14] border border-slate-800/90 p-4 flex flex-col justify-between gap-3.5">
            <div className="flex flex-col gap-3">
              {/* Showcase Medallion Header */}
              <div className="flex items-center gap-3">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <div
                    className={`w-13 h-13 flex items-center justify-center ${
                      selectedNode.branch === 'tactical' ? '' : 'rounded-full border-2'
                    }`}
                    style={{
                      clipPath: selectedNode.branch === 'tactical' ? HEX_CLIP : undefined,
                      borderColor: nodeMaxed ? '#34D399' : selBranchMeta.color,
                      background: `radial-gradient(circle at 35% 30%, ${selBranchMeta.color}38 0%, #0E1526 80%)`,
                      boxShadow: `0 0 20px ${selBranchMeta.glow}`,
                      color: nodeMaxed ? '#6EE7B7' : selBranchMeta.color,
                    }}
                  >
                    {selectedNode.branch === 'core' ? (
                      <FamiliarSprite
                        familiarId={selectedFam.id}
                        size={40}
                        evolutionStage={treePage}
                      />
                    ) : (
                      <BranchGlyph branch={selectedNode.branch} className="w-6 h-6" />
                    )}
                  </div>
                  {selectedNode.branch !== 'tactical' && (
                    <RadialRankRing
                      rank={nodeRank}
                      maxRank={selectedNode.maxRank}
                      color={nodeMaxed ? '#34D399' : selBranchMeta.color}
                      size={64}
                      strokeWidth={3}
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-bold" style={{ color: selBranchMeta.color }}>
                    Page {selectedNode.page} · {selBranchMeta.label}
                  </div>
                  <h5 className="text-sm font-extrabold font-pixel text-white leading-snug">
                    {selectedNode.name}
                  </h5>
                  <div className="mt-1 flex items-center gap-2">
                    <RankPips
                      rank={nodeRank}
                      maxRank={selectedNode.maxRank}
                      accent={nodeMaxed ? '#34D399' : selBranchMeta.color}
                    />
                    <span className="text-[10px] font-mono-num tabular-nums text-slate-300 font-bold">
                      {nodeRank}/{selectedNode.maxRank}
                    </span>
                  </div>
                </div>
              </div>

              {/* Current → Next Stat Delta Bars */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2">
                <div className="text-[10px] font-bold text-slate-400">
                  {nodeMaxed ? 'Active Mastery Bonuses' : 'Upgrade Delta (Current → Next)'}
                </div>
                {nodeDeltas.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {nodeDeltas.map((d) => {
                      const curVal = d.perRank * nodeRank;
                      const nextVal = d.perRank * Math.min(selectedNode.maxRank, nodeRank + 1);
                      const maxVal = d.perRank * selectedNode.maxRank;
                      const curPct = maxVal > 0 ? (curVal / maxVal) * 100 : 0;
                      const nextPct = maxVal > 0 ? (nextVal / maxVal) * 100 : 0;
                      return (
                        <div key={`${d.scope}-${d.label}`} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num tabular-nums">
                            <span className="text-slate-300 truncate">
                              <span
                                className={
                                  d.scope === 'Familiar' ? 'text-amber-300' : 'text-emerald-300'
                                }
                              >
                                {d.scope}
                              </span>{' '}
                              {d.label}
                            </span>
                            <span className="shrink-0 flex items-center gap-1">
                              <span className="text-slate-400">
                                +{fmtStatValue(curVal)}{d.suffix}
                              </span>
                              {!nodeMaxed && (
                                <>
                                  <ArrowRight className="w-2.5 h-2.5 text-slate-600" />
                                  <span className="text-white font-bold">
                                    +{fmtStatValue(nextVal)}{d.suffix}
                                  </span>
                                </>
                              )}
                            </span>
                          </div>
                          <div className="relative h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                            {!nodeMaxed && (
                              <div
                                className="absolute inset-y-0 left-0 rounded-full bg-cyan-400/35 transition-all duration-200"
                                style={{ width: `${nextPct}%` }}
                              />
                            )}
                            <div
                              className="absolute inset-y-0 left-0 rounded-full transition-all duration-200"
                              style={{
                                width: `${curPct}%`,
                                backgroundColor: nodeMaxed ? '#34D399' : selBranchMeta.color,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {getFamiliarNodeEffectiveSummary(selectedNode)}
                  </p>
                )}

                {nodeMaxBonuses.length > 0 && (
                  <div className="mt-1 pt-2 border-t border-slate-800/70 flex flex-col gap-0.5 text-[10px]">
                    <span className="text-fuchsia-300 font-bold">
                      Max-Rank Bonus {nodeMaxed ? '(Active)' : `(At Rank ${selectedNode.maxRank})`}
                    </span>
                    {nodeMaxBonuses.map((b) => (
                      <span key={b} className="text-slate-200 font-mono-num">
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Clickable Prerequisites */}
              {selectedNode.requires && selectedNode.requires.length > 0 && (
                <div className="pt-2.5 border-t border-slate-800/80 flex flex-col gap-1">
                  <div className="text-[10px] font-bold text-slate-400">Prerequisites</div>
                  <div className="flex flex-col gap-1">
                    {selectedNode.requires.map((req) => {
                      const reqNode = visibleNodes.find((n) => n.id === req.nodeId);
                      const curReq = getFamiliarNodeRank(
                        state.familiarSkillTrees,
                        selectedFam.id,
                        req.nodeId
                      );
                      const met = curReq >= req.minRank;
                      return (
                        <button
                          key={req.nodeId}
                          type="button"
                          onClick={() => setSelectedNodeId(req.nodeId)}
                          className="flex items-center justify-between gap-2 text-[11px] text-left rounded-lg px-2.5 py-1.5 bg-[#121723] hover:bg-[#192131] transition-colors"
                        >
                          <span className={`inline-flex items-center gap-1.5 ${met ? 'text-emerald-300' : 'text-amber-300'}`}>
                            {met ? (
                              <Check className="w-3 h-3 shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 shrink-0" />
                            )}
                            <span className="truncate font-semibold">
                              {reqNode?.name ?? req.nodeId}
                            </span>
                          </span>
                          <span className="font-mono-num tabular-nums text-[10px] text-slate-400 shrink-0">
                            {curReq}/{req.minRank}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Upgrade Action Footer */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-col gap-2.5">
              {!isOwned ? (
                <div className="px-3 py-2.5 rounded-lg bg-[#121722] text-[11px] text-slate-400 text-center font-semibold">
                  Hatch {selectedFam.name} to upgrade runes
                </div>
              ) : nodeMaxed ? (
                <div className="px-3 py-2.5 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-[11px] text-emerald-300 text-center font-extrabold inline-flex items-center justify-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>Rune Mastered</span>
                </div>
              ) : (
                <>
                  <div className="flex flex-col gap-1 text-[11px] font-mono-num tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <ResourceSprite kind="spiritDew" size={14} />
                        <span>Spirit Dew</span>
                      </span>
                      <span className={spiritDew >= nodeCost.spiritDew ? 'text-cyan-300 font-bold' : 'text-rose-400 font-bold'}>
                        {formatCompact(spiritDew)} / {formatCompact(nodeCost.spiritDew)}
                      </span>
                    </div>
                    {nodeCost.soulFruit > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-slate-300">
                          <ResourceSprite kind="soulFruit" size={14} />
                          <span>Soul Fruit</span>
                        </span>
                        <span className={soulFruit >= nodeCost.soulFruit ? 'text-fuchsia-300 font-bold' : 'text-rose-400 font-bold'}>
                          {formatCompact(soulFruit)} / {formatCompact(nodeCost.soulFruit)}
                        </span>
                      </div>
                    )}
                    {nodeCost.starShards > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-slate-300">
                          <ResourceSprite kind="starShards" size={14} />
                          <span>Star Shards</span>
                        </span>
                        <span className={state.starShards >= nodeCost.starShards ? 'text-orange-300 font-bold' : 'text-rose-400 font-bold'}>
                          {formatCompact(state.starShards)} / {formatCompact(nodeCost.starShards)}
                        </span>
                      </div>
                    )}
                  </div>

                  {onUpgradeFamiliarSkill && (
                    <button
                      type="button"
                      disabled={!canUpgradeNode}
                      onClick={handleUpgradeWithPulse}
                      className="pixel-btn w-full py-2.5 px-4 rounded-xl bg-cyan-400 hover:bg-cyan-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-35 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {!activePageUnlocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Reach Lv.{activePageReqLv} ({FAMILIAR_PAGE_AGE_LABELS[treePage]})</span>
                        </>
                      ) : !nodeUnlocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Unlock Prerequisites</span>
                        </>
                      ) : !canAffordCost(nodeCost) ? (
                        <>
                          <Layers className="w-3.5 h-3.5" />
                          <span>Not Enough Materials</span>
                        </>
                      ) : (
                        <>
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span>Upgrade to Rank {nodeRank + 1}</span>
                        </>
                      )}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
