import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import {
  Anchor,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Crosshair,
  Crown,
  Eye,
  EyeOff,
  Flame,
  Gem,
  Hammer,
  Home,
  Layers,
  ListTree,
  Lock,
  Maximize2,
  Minimize2,
  Mountain,
  Moon,
  Navigation,
  PawPrint,
  Pickaxe,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Shield,
  ShieldAlert,
  Ship,
  Skull,
  Snowflake,
  Sparkles,
  Sun,
  Swords,
  Users,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { BossPortrait } from './GameArt';
import { FactionLogo } from './FactionLogo';
import { PowerBadge, SwordStaffCrestIcon, getLevelReadinessClass } from './PowerBadge';
import { ResourceSprite } from './ResourceArt';
import { ArmyCorpsLogo, ArmyCorpsRoleLogo, FactionThreatLogo, UnitLogo } from './TroopArt';
import { MercenaryLogo } from './MercenaryLogo';
import { ContinentCrestLogo, PixelLockCrest } from './PixelGuideLogos';
import { resolveEnemyFaction } from '../data/codexData';
import { TownViewerModal } from './TownViewerModal';
import { BarracksModal } from './BarracksModal';
import { PixelMiniMap } from './PixelMiniMap';
import { buildSurfaceAtlasLabels } from '../three/surfaceLabels';
import {
  MercenaryDef,
  getMercenaryBribeCost,
  getMercenaryById,
  getMercenaryScaledRewards,
  getSettlementCoords,
  isMercenaryBribed,
  isMercenaryRevealed,
  syncActiveMercenaries,
} from '../data/mercenaryData';
import {
  MAX_HUB_UPGRADE_LEVEL,
  SETTLEMENT_RANK_META,
  getEncounterRecommendedPower,
  getEffectiveDailyKey,
  getHubWagonRates,
  getMsUntilNextDailyReset,
  getSettlementRank,
  getSmugglerStockWindow,
  getTownStoryGate,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  inferEnemyLevelFromPower,
  isHubConquered,
  isPrologueCleared,
  isUpgradeableHubTier,
} from '../data/gameData';
import {
  ARMY_CORPS_ROLE_META,
  CORPS_MAX_TROOPS,
  RAID_FACTIONS,
  TROOP_UNIT_IDS,
  deriveCorpsFromState,
  getCampDisplayName,
  getCampSweepRequirement,
  getCombinedReservePower,
  getCorpsGarrisonedAt,
  getCorpsPower,
  getCorpsTroopCount,
  getRecaptureRequiredTroops,
  getSourceCampForTown,
  getTotalTroopCount,
  isAct1FullyLiberated,
  isCampCleared,
  isMegaCampPermanentlyCleared,
  isNearingEndOfAct1,
  normalizeTroops,
} from '../data/troopData';
import {
  ArmyCorpsId,
  ArmyCorpsRole,
  CorpsDeployPlacement,
  ContinentDef,
  DungeonDifficulty,
  DungeonId,
  EquipSlot,
  GameState,
  GearItem,
  HeroClassId,
  SettlementDef,
  TroopUnitId,
} from '../types/game';
import { DUNGEON_CONFIGS } from '../data/dungeonData';
import { CoopBossId, CoopDifficulty, CoopLaunchIntent } from '../data/coopData';
import {
  AETHERIS_CAMPAIGN,
  AETHERIS_CONTRACTS,
  CONTINENTS,
  HIDDEN_CHAOS_CONTINENT,
  OCEAN_PORTAL_INFO,
  OCEAN_PORTAL_POS,
  PELAGOS_CAMPAIGN,
  PELAGOS_CONTRACTS,
  TERRAVO_CAMPAIGN,
  TERRAVO_CONTRACTS,
  PelagosCampaignStep,
  PelagosContractDef,
  WORLD_CONTINENT_COUNT,
  WORLD_NAME,
  WORLD_STORY_CANON,
  getPoiAccessGate,
  getRotatingDailyContracts,
  getScaledContractEnemyLevel,
} from '../data/worldMapData';
import { WorldLevelBadge } from './WorldLevelBadge';
import {
  ABYSSAL_ASCENT_SURGES,
  AbyssalAscentTier,
  getAbyssalAscentSurgeDef,
  isAbyssalMawErratic,
} from '../data/actProgressionData';
import {
  BuiltLandmark,
  StoryAdvanceHandle,
  buildBiomeProps,
  buildCentralOceanPortal,
  buildContinentLandmark,
  buildContinuousTerrainMesh,
  buildHeroPawn,
  buildRoadAndBridgeNetwork,
  buildStoryAdvanceLine,
  buildUpsideDownDarknessRealm,
  createOceanShaderMaterial,
  createRouteCurve,
  disposeHeroPawn,
  getTerrainHeight,
} from '../three/worldTerrain';
import { formatCompact } from '../utils/format';
import { sound } from '../utils/sound';
import { useDeviceProfile } from '../hooks/useDeviceProfile';

const PixelGalaxyIcon: React.FC<{ size?: number; className?: string }> = ({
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
    {/* Deep space stars */}
    <rect x="2" y="1" width="1" height="1" fill="#FEF08A" />
    <rect x="13" y="2" width="1" height="1" fill="#7DD3FC" />
    <rect x="1" y="12" width="1" height="1" fill="#F0ABFC" />
    <rect x="13" y="13" width="1" height="1" fill="#FFFFFF" />
    {/* Outer indigo/cyan spiral arms */}
    <rect x="5" y="1" width="4" height="1" fill="#6366F1" />
    <rect x="9" y="2" width="3" height="1" fill="#38BDF8" />
    <rect x="12" y="3" width="2" height="2" fill="#7C3AED" />
    <rect x="13" y="5" width="2" height="3" fill="#4C1D95" />
    <rect x="1" y="7" width="2" height="3" fill="#4C1D95" />
    <rect x="2" y="10" width="2" height="2" fill="#7C3AED" />
    <rect x="4" y="12" width="3" height="1" fill="#38BDF8" />
    <rect x="7" y="13" width="4" height="1" fill="#6366F1" />
    {/* Inner amethyst & magenta galaxy arms */}
    <rect x="4" y="3" width="3" height="1" fill="#A855F7" />
    <rect x="7" y="3" width="3" height="1" fill="#E879F9" />
    <rect x="10" y="4" width="2" height="2" fill="#C026D3" />
    <rect x="3" y="5" width="2" height="2" fill="#C026D3" />
    <rect x="11" y="7" width="2" height="3" fill="#A855F7" />
    <rect x="4" y="9" width="2" height="2" fill="#E879F9" />
    <rect x="6" y="11" width="4" height="1" fill="#A855F7" />
    {/* Photon ring & glowing bulge */}
    <rect x="6" y="5" width="4" height="1" fill="#F5D0FE" />
    <rect x="5" y="6" width="1" height="4" fill="#F5D0FE" />
    <rect x="10" y="6" width="1" height="4" fill="#FEF08A" />
    <rect x="6" y="10" width="4" height="1" fill="#E879F9" />
    {/* Black-hole singularity core */}
    <rect x="6" y="6" width="4" height="4" fill="#090314" />
    <rect x="7" y="7" width="2" height="2" fill="#020106" />
    {/* Bright core glints */}
    <rect x="6" y="6" width="1" height="1" fill="#FEF08A" />
    <rect x="9" y="9" width="1" height="1" fill="#7DD3FC" />
  </svg>
);

const DailyResetChip: React.FC<{ gameState: GameState }> = ({ gameState }) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const totalSec = Math.max(0, Math.ceil(getMsUntilNextDailyReset(gameState, nowMs) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return (
    <span className="px-1.5 py-0.5 rounded bg-[#0B0E14] border border-sky-500/40 text-[9px] font-mono-num font-bold text-sky-300">
      {String(hrs).padStart(2, '0')}:{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
    </span>
  );
};

interface WorldMap3DProps {
  gameState: GameState;
  currentContinentId: string;
  reclaimedContinents: string[];
  activatedShrines: string[];
  salvagedNodes: Record<string, number>;
  completedContracts: string[];
  clearedOutposts: string[];
  liberatedNodes: string[];
  discoveredLore: string[];
  smugglerUnlocked: boolean;
  heroClass: HeroClassId;
  outfitId?: string;
  equipped?: Record<EquipSlot, GearItem | null>;
  combatPower: number;
  gold: number;
  wood?: number;
  stone?: number;
  settlementLevels?: Record<string, number>;
  focusedTownId?: string | null;
  onClearFocusedTown?: () => void;
  isExpanded?: boolean;
  isPaused?: boolean;
  onToggleExpand?: () => void;
  onTravelToContinent: (continentId: string) => void;
  onBattleContinent: (continent: ContinentDef) => void;
  onEnterDungeon: (settlement: SettlementDef) => void;
  onEnterDungeonDifficulty?: (settlement: SettlementDef, difficulty: DungeonDifficulty) => void;
  onOpenCathedral?: () => void;
  onOpenMines?: () => void;
  onOpenSkyPagoda?: () => void;
  onToggleWorldLevel?: () => void;
  onRepairGorgeBridge?: (settlement: SettlementDef) => void;
  onUseEarthForgeAltar?: (settlement: SettlementDef) => void;
  onUseAetherForgeAltar?: (settlement: SettlementDef) => void;
  onStartEscort: (settlement: SettlementDef) => void;
  onUseHubMarket: (settlement: SettlementDef) => void;
  onActivateShrine: (settlement: SettlementDef) => void;
  onSalvageWreck: (settlement: SettlementDef) => void;
  onGatherPoi?: (settlement: SettlementDef) => void;
  onInteractSmuggler: (action: 'unlock' | 'raid' | 'buy') => void;
  onBuySmugglerOffer?: (offerId: string) => void;
  onRunContract: (contract: PelagosContractDef) => void;
  onRaidOutpost: (settlement: SettlementDef) => void;
  onLiberateNode: (settlement: SettlementDef) => void;
  onDefendPrologue: () => void;
  onGoToStory?: (stageId: number) => void;
  onReadLore: (settlement: SettlementDef) => void;
  onUpgradeSettlement?: (settlementId: string) => void;
  onDistributeTroop: (townId: string, unitId: TroopUnitId, delta: number) => void;
  onBulkDistribute: (mode: 'auto_fill' | 'split' | 'recall_all') => void;
  onDefendOrRecaptureTown: (townId: string) => void;
  onAssaultCapturedTown?: (townId: string) => void;
  onToggleAutoGarrison?: () => void;
  onSweepCampWithTroops?: (settlement: SettlementDef) => void;
  onActivateVanguardSiege?: () => void;
  onRecruitCorpsTroop?: (corpsId: ArmyCorpsId, unitId: TroopUnitId, delta: number) => void;
  onPromoteCorps?: (corpsId: ArmyCorpsId) => void;
  onDeployCorps?: (
    corpsId: ArmyCorpsId,
    role: ArmyCorpsRole,
    continentId: 'water' | 'earth' | 'air',
    targetSettlementId?: string | null,
    placement?: CorpsDeployPlacement
  ) => void;
  onCollectCorpsSpoils?: (corpsId?: ArmyCorpsId) => void;
  onAutoDeployCorps?: () => void;
  onOpenOutposts?: () => void;
  trackedMercenaryId?: string | null;
  onClearTrackedMercenary?: () => void;
  onHuntMercenary?: (merc: MercenaryDef) => void;
  onBribeMercenary?: (merc: MercenaryDef) => void;
  onDiscoverMercenary?: (mercId: string) => void;
  onOpenMercenaries?: () => void;
  onOpenOrder?: () => void;
  onOpenAct2SneakPeek?: () => void;
  onChallengeAbyssalAscent?: (tier: AbyssalAscentTier) => void;
  onOpenCoopLaunch?: (intent: CoopLaunchIntent) => void;
  onPreviewRegionChange?: (regionId: string | null) => void;
}

type DirectoryFilter = 'all' | 'main' | 'camps' | 'towns' | 'sites';
type MapPinFilter = 'all' | 'threats' | 'bosses' | 'dungeons';

const WRECK_COOLDOWN_MS = 90_000;
const _projVec = new THREE.Vector3();
const _curvePos = new THREE.Vector3();
const _dirVec = new THREE.Vector3();

function getBossShortName(bossName?: string): string {
  if (!bossName) return '';
  return bossName.split(',')[0].replace('Captain ', 'Capt. ').trim();
}

function getContinentAnchorY(c: ContinentDef, chaosUnlocked: boolean): number {
  if (c.id === 'air') return c.settlements?.[0]?.elevationY ?? 24;
  return getTerrainHeight(c.position[0], c.position[1], chaosUnlocked);
}

function getSettlementAnchorY(s: SettlementDef, chaosUnlocked: boolean): number {
  if (s.elevationY !== undefined) return s.elevationY;
  return getTerrainHeight(s.position[0], s.position[1], chaosUnlocked);
}

const PELAGOS_NODE_FRONTIER_STEP: Record<string, number> = {
  valenport: 0,
  mistwatch: 1,
  shellcove: 2,
  wreck_galleon: 2,
  smugglers_cove: 2,
  tidehollow: 3,
  reef_trade_city: 4,
  tide_shrine_west: 4,
  glass_tide_cathedral: 4,
  outpost_dreadreef: 4,
  reedford: 5,
  outpost_ashen_fang: 5,
  wreck_barge: 5,
  frostveil_outpost: 6,
  tide_shrine_north: 6,
  megacamp_redhand: 6,
  lumenbrook: 7,
  outpost_rimeblight: 7,
  amberfin_pier: 8,
  outpost_gloomwake: 8,
  megacamp_eclipse: 8,
  saltwind_reach: 9,
  wreck_schooner: 9,
  solstice_harbor: 10,
  tide_shrine_east: 10,
  frostcrown_spire: 11,
};

const EARTH_NODE_FRONTIER_STEP: Record<string, number> = {
  sandstone_crossing: 0,
  terracotta_landing: 1,
  terra_ii_2a: 2,
  terra_ii_2b: 2,
  canyon_ward: 2,
  geode_stratum_west: 2,
  earth_shrine_west: 2,
  terrav_mines: 2,
  outpost_gorgewatch: 3,
  sun_pyramid: 3,
  quarry_gorge_span: 3,
  redrock_crossing: 4,
  earth_shrine_mid: 4,
  terra_ii_7a: 5,
  outpost_slaghammer: 5,
  ochre_terrace: 6,
  ironroot_bastion: 7,
  obsidian_roots_temple: 10,
  geode_gorge_rift: 12,
  mossforge_hollow: 15,
  terra_ii_15a: 16,
  jade_fault_sanctum: 15,
  outpost_mudjaw: 16,
  coppervein_hold: 17,
  amber_quarry: 18,
  geode_quarry_east: 18,
  granite_spire: 19,
  cragspire_city: 20,
  outpost_ironmaw: 21,
  obsidian_sunforge_core: 21,
  basalt_reach: 22,
  earth_shrine_east: 22,
  geode_basalt_shelf: 22,
  earthforge_altar: 23,
  sunforge_citadel: 23,
  split_mesa_crag: 24,
};

function isContinentUnlocked(
  continentId: string,
  reclaimed: string[],
  terravoraUnlocked = false
): boolean {
  if (continentId === 'water') return true;
  if (continentId === 'earth') return terravoraUnlocked || reclaimed.includes('earth');
  if (continentId === 'air') return reclaimed.includes('earth') || reclaimed.includes('air');
  if (continentId === 'free_city') return false;
  if (continentId === 'fire') return reclaimed.includes('free_city');
  if (continentId === 'light_center') return reclaimed.includes('fire');
  if (continentId === 'chaos') return reclaimed.includes('light_center');
  return true;
}

function getContinentPrereqName(continentId: string): string {
  if (continentId === 'earth') return 'Pelagos';
  if (continentId === 'air') return 'Terravora';
  if (continentId === 'free_city') return 'Act IV (Future Update)';
  if (continentId === 'fire') return 'Vaelor';
  if (continentId === 'light_center') return 'Pyrothar';
  if (continentId === 'chaos') return 'Solis-Aurelia';
  return 'Previous Horizon';
}

function getPelagosNextIndex(progress: {
  reclaimedContinents: string[];
  liberatedNodes: string[];
  clearedOutposts: string[];
}): number {
  if (progress.reclaimedContinents.includes('water')) return PELAGOS_CAMPAIGN.length - 1;
  const idx = PELAGOS_CAMPAIGN.findIndex(
    (st) => !progress.liberatedNodes.includes(st.id) && !progress.clearedOutposts.includes(st.id)
  );
  return idx === -1 ? PELAGOS_CAMPAIGN.length - 1 : idx;
}

function isPelagosNodeInFrontierFog(
  settlementId: string,
  pelNextIdx: number,
  progress: {
    reclaimedContinents: string[];
    liberatedNodes: string[];
    clearedOutposts: string[];
  }
): boolean {
  if (progress.reclaimedContinents.includes('water')) return false;
  const prologueDone = progress.liberatedNodes.includes('valenport_prologue');
  if (!prologueDone) {
    return settlementId !== 'valenport';
  }
  if (progress.liberatedNodes.includes(settlementId) || progress.clearedOutposts.includes(settlementId)) {
    return false;
  }
  if (
    settlementId.startsWith('wreck_') ||
    settlementId.startsWith('tide_shrine_') ||
    settlementId === 'smugglers_cove' ||
    settlementId === 'glass_tide_cathedral'
  ) {
    const gate = getPoiAccessGate(settlementId, progress);
    if (gate.unlocked) return false;
  }
  const stepIdx = PELAGOS_NODE_FRONTIER_STEP[settlementId] ?? 5;
  return stepIdx > pelNextIdx + 1;
}

function getTerraNextIndex(progress: {
  reclaimedContinents: string[];
  liberatedNodes: string[];
  clearedOutposts: string[];
  minesHighestSubFloor?: number;
}): number {
  if (progress.reclaimedContinents.includes('earth')) return TERRAVO_CAMPAIGN.length - 1;
  const idx = TERRAVO_CAMPAIGN.findIndex((st) => {
    if (st.id === 'earth_harbinger') {
      return !progress.liberatedNodes.includes('split_mesa_crag') && !progress.liberatedNodes.includes('earth_harbinger');
    }
    return !progress.liberatedNodes.includes(st.id) && !progress.clearedOutposts.includes(st.id);
  });
  return idx === -1 ? TERRAVO_CAMPAIGN.length - 1 : idx;
}

function getAetherisNextIndex(progress: {
  reclaimedContinents: string[];
  liberatedNodes: string[];
  clearedOutposts: string[];
}): number {
  if (progress.reclaimedContinents.includes('air')) return AETHERIS_CAMPAIGN.length - 1;
  const idx = AETHERIS_CAMPAIGN.findIndex((st) => {
    if (st.id === 'fallen_aether_crown') {
      return (
        !progress.liberatedNodes.includes('fallen_aether_crown') &&
        !progress.liberatedNodes.includes('air_harbinger')
      );
    }
    return (
      !progress.liberatedNodes.includes(st.id) &&
      !progress.liberatedNodes.includes(st.settlementId) &&
      !progress.clearedOutposts.includes(st.id)
    );
  });
  return idx === -1 ? AETHERIS_CAMPAIGN.length - 1 : idx;
}

function isEarthNodeInFrontierFog(
  settlementId: string,
  terraNextIdx: number,
  progress: {
    reclaimedContinents: string[];
    liberatedNodes: string[];
    clearedOutposts: string[];
    minesHighestSubFloor?: number;
  }
): boolean {
  if (progress.reclaimedContinents.includes('earth')) return false;
  if (settlementId === 'ironroot_bastion') return false;
  if (progress.liberatedNodes.includes(settlementId) || progress.clearedOutposts.includes(settlementId)) {
    return false;
  }
  if (settlementId === 'terrav_mines') {
    const minesGate = getPoiAccessGate('terrav_mines', progress);
    if (minesGate.unlocked) return false;
  }
  if (
    settlementId === 'sun_pyramid' ||
    settlementId === 'jade_fault_sanctum' ||
    settlementId === 'obsidian_sunforge_core'
  ) {
    const pyrGate = getPoiAccessGate(settlementId, progress);
    if (pyrGate.unlocked) return false;
  }
  const stepIdx = EARTH_NODE_FRONTIER_STEP[settlementId] ?? 8;
  return stepIdx > terraNextIdx + 1;
}

function isSettlementShrouded(
  continentId: string,
  settlementId: string,
  pelNextIdx: number,
  terraNextIdx: number,
  progress: {
    reclaimedContinents: string[];
    liberatedNodes: string[];
    clearedOutposts: string[];
    minesHighestSubFloor?: number;
    terravoraUnlocked?: boolean;
  }
): boolean {
  if (!isContinentUnlocked(continentId, progress.reclaimedContinents, Boolean(progress.terravoraUnlocked))) {
    return true;
  }
  if (continentId === 'water') return isPelagosNodeInFrontierFog(settlementId, pelNextIdx, progress);
  if (continentId === 'earth') return isEarthNodeInFrontierFog(settlementId, terraNextIdx, progress);
  return false;
}

function fillWorldRevealCircles(
  continents: ContinentDef[],
  progress: {
    reclaimedContinents: string[];
    liberatedNodes: string[];
    clearedOutposts: string[];
    minesHighestSubFloor?: number;
  },
  pelNextIdx: number,
  terraNextIdx: number,
  out: THREE.Vector3[]
): void {
  let count = 0;
  const pushCircle = (x: number, z: number, r: number) => {
    if (count < out.length) {
      out[count].set(x, z, r);
      count++;
    }
  };

  const waterRecl = progress.reclaimedContinents.includes('water');
  const prologueDone = waterRecl || progress.liberatedNodes.includes('valenport_prologue');

  // 1. Pelagos Reveal Pocket(s)
  if (waterRecl) {
    pushCircle(-22, 12, 168);
  } else if (!prologueDone) {
    pushCircle(-58, 48, 30);
    pushCircle(-76, 56, 20);
  } else {
    pushCircle(-58, 48, 32);
    const pel = continents.find((c) => c.id === 'water');
    // Reveal active & succeeding campaign targets first, then remaining cleared nodes
    const sorted = [...(pel?.settlements ?? [])].sort((a, b) => {
      const sa = PELAGOS_NODE_FRONTIER_STEP[a.id] ?? 99;
      const sb = PELAGOS_NODE_FRONTIER_STEP[b.id] ?? 99;
      return sb - sa;
    });
    for (const s of sorted) {
      if (s.id === 'valenport') continue;
      if (!isPelagosNodeInFrontierFog(s.id, pelNextIdx, progress)) {
        const r =
          s.tier === 'city' || s.tier === 'dungeon'
            ? 32
            : s.tier === 'megacamp'
            ? 26
            : 24;
        pushCircle(s.position[0], s.position[1], r);
      }
    }
  }

  // 2. Terravora Reveal Pocket(s) — completely shrouded until Pelagos is reclaimed
  if (waterRecl) {
    const earthRecl = progress.reclaimedContinents.includes('earth');
    if (earthRecl) {
      pushCircle(332, 145, 225);
    } else {
      pushCircle(154, 102, 28);
      pushCircle(242, 232, 60); // Keep grand 3-walled Iron Bastion visible & selectable
      const terra = continents.find((c) => c.id === 'earth');
      const sorted = [...(terra?.settlements ?? [])].sort((a, b) => {
        const sa = EARTH_NODE_FRONTIER_STEP[a.id] ?? 99;
        const sb = EARTH_NODE_FRONTIER_STEP[b.id] ?? 99;
        return sb - sa;
      });
      for (const s of sorted) {
        if (!isEarthNodeInFrontierFog(s.id, terraNextIdx, progress)) {
          const r =
            s.id === 'ironroot_bastion'
              ? 60
              : s.tier === 'city' || s.tier === 'dungeon' || s.tier === 'monolith'
              ? 32
              : 25;
          pushCircle(s.position[0], s.position[1], r);
        }
      }
    }
  }

  // 3. Aetheris — shrouded until Terravora falls, then opens chapter-by-chapter across the archipelago
  if (progress.reclaimedContinents.includes('earth') || progress.reclaimedContinents.includes('air')) {
    const airCleared = progress.reclaimedContinents.includes('air');
    const airHas = (id: string) =>
      airCleared || progress.liberatedNodes.includes(id) || progress.clearedOutposts.includes(id);
    if (airCleared) {
      pushCircle(390, -320, 320);
      pushCircle(230, -290, 180);
      pushCircle(540, -330, 180);
      pushCircle(390, -470, 160);
    } else {
      // Western sky-docks & Sky Pagoda revealed on arrival
      pushCircle(215, -280, 130);
      pushCircle(265, -180, 110);
      pushCircle(455, -355, 58); // Sky Pagoda landmark
      if (airHas('cloudrest_isle') || airHas('zephyr_haven') || airHas('azure_quay_city')) {
        pushCircle(355, -305, 135);
        pushCircle(285, -380, 110);
      }
      if (airHas('zephyr_haven') || airHas('cloudspire_citadel')) {
        pushCircle(495, -300, 135);
        pushCircle(435, -425, 105);
      }
      if (airHas('halcyon_crown') || airHas('cloudspire_citadel')) {
        pushCircle(575, -345, 130);
        pushCircle(385, -460, 110);
      }
    }
  }
  // Freeport of Vaelor (free_city) stays shrouded as future Act IV content
  if (progress.reclaimedContinents.includes('free_city')) {
    pushCircle(-355, 8, 225);
  }
  if (progress.reclaimedContinents.includes('fire')) {
    pushCircle(595, -24, 118);
  }
  if (progress.reclaimedContinents.includes('light_center')) {
    pushCircle(705, -490, 96);
  }

  // 4. Giant Central Ocean Portal [132, -74] MUST ALWAYS remain visible through all shrouds!
  pushCircle(OCEAN_PORTAL_POS[0], OCEAN_PORTAL_POS[1], 44);

  for (let i = count; i < out.length; i++) {
    out[i].set(0, 0, 0);
  }
}

function getTierShortLabel(tier: SettlementDef['tier']): string {
  switch (tier) {
    case 'capital':
      return 'Capital';
    case 'city':
      return 'City';
    case 'dungeon':
      return 'Dungeon';
    case 'tower':
      return 'Mines';
    case 'lore':
      return 'Lore';
    case 'outpost':
      return 'Camp';
    case 'megacamp':
      return 'Faction HQ';
    case 'settlement':
      return 'Town';
    case 'shrine':
      return 'Shrine';
    case 'wreck':
      return 'Vein';
    case 'cove':
      return 'Site';
    case 'monolith':
      return 'Rock Crag';
  }
}

function isCompletedActLocationHidden(
  continentId: string,
  s: SettlementDef,
  showCompletedActs: boolean,
  reclaimedContinents: string[],
  townThreats: GameState['townThreats'] | undefined,
  gameState: GameState
): boolean {
  if (showCompletedActs) return false;
  if (!reclaimedContinents.includes(continentId)) return false;
  if (townThreats && townThreats[s.id]) return false;
  if (s.tier === 'megacamp' && !isMegaCampPermanentlyCleared(s.id, gameState)) return false;
  return true;
}

function getPixelRenderSize(
  w: number,
  h: number,
  isSoftwareGl = false
): { pw: number; ph: number } {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 1024;
  const targetScale = isSoftwareGl
    ? 0.78
    : isMobileViewport
    ? Math.min(0.95, Math.max(0.72, dpr * 0.55))
    : Math.min(1.15, Math.max(1.0, dpr * 0.75));
  const maxW = isSoftwareGl ? 960 : isMobileViewport ? 820 : 1280;
  const maxH = isSoftwareGl ? 600 : isMobileViewport ? 560 : 800;
  return {
    pw: Math.min(maxW, Math.max(420, Math.round(w * targetScale))),
    ph: Math.min(maxH, Math.max(280, Math.round(h * targetScale))),
  };
}

const ContinentPixelSprite: React.FC<{
  continentId: string;
  locked?: boolean;
}> = ({ continentId, locked = false }) => {
  const cls = `w-full h-full pixelated ${locked ? 'grayscale brightness-50 opacity-80' : ''}`;
  if (continentId === 'air') {
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={cls}>
        {/* Sky-Sea Backdrop */}
        <rect width="24" height="24" fill="#082F49" />
        <rect x="2" y="2" width="20" height="20" fill="#0284C7" opacity="0.55" />
        <rect x="3" y="4" width="18" height="16" fill="#38BDF8" opacity="0.35" />
        {/* Clouds & Slipstream */}
        <rect x="2" y="15" width="7" height="2" fill="#E0F2FE" />
        <rect x="15" y="16" width="7" height="2" fill="#E0F2FE" />
        <rect x="4" y="6" width="5" height="2" fill="#F0F9FF" opacity="0.85" />
        {/* Floating Sky-Islands */}
        <rect x="3" y="11" width="5" height="2" fill="#64748B" />
        <rect x="3" y="10" width="5" height="1" fill="#4ADE80" />
        <rect x="16" y="11" width="5" height="2" fill="#64748B" />
        <rect x="16" y="10" width="5" height="1" fill="#4ADE80" />
        {/* Central Cloudspire Citadel */}
        <rect x="7" y="12" width="10" height="3" fill="#475569" />
        <rect x="9" y="15" width="6" height="3" fill="#334155" />
        <rect x="11" y="18" width="2" height="2" fill="#38BDF8" />
        <rect x="7" y="10" width="10" height="2" fill="#E2E8F0" />
        <rect x="8" y="8" width="8" height="2" fill="#F8FAFC" />
        <rect x="9" y="6" width="6" height="2" fill="#FBBF24" />
        <rect x="11" y="4" width="2" height="2" fill="#FDE68A" />
        <rect x="11" y="9" width="2" height="2" fill="#38BDF8" />
      </svg>
    );
  }
  if (continentId === 'earth') {
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={cls}>
        {/* Strait / Basin Backdrop */}
        <rect width="24" height="24" fill="#1E1410" />
        <rect x="0" y="0" width="3" height="24" fill="#0F3A56" />
        <rect x="3" y="4" width="1" height="16" fill="#0EA5E9" opacity="0.5" />
        {/* Terravora Outer Sandstone Massif */}
        <rect x="5" y="4" width="15" height="16" fill="#92400E" />
        <rect x="4" y="6" width="17" height="12" fill="#B45309" />
        <rect x="6" y="5" width="13" height="13" fill="#D97706" />
        {/* Canyon Gorge & Terraces */}
        <rect x="7" y="10" width="9" height="2" fill="#78350F" />
        <rect x="8" y="13" width="6" height="4" fill="#F59E0B" />
        {/* Iron Bastion Jade Citadel & Sun-Stone Pyramid */}
        <rect x="11" y="6" width="5" height="5" fill="#10B981" />
        <rect x="12" y="7" width="3" height="3" fill="#6EE7B7" />
        <rect x="7" y="6" width="3" height="3" fill="#FBBF24" />
        {/* Eastern Sunforge & Split Mesa Crag */}
        <rect x="17" y="9" width="3" height="5" fill="#7C2D12" />
        <rect x="18" y="10" width="2" height="2" fill="#FB923C" />
        <rect x="14" y="16" width="4" height="2" fill="#EF4444" />
      </svg>
    );
  }
  // Pelagos (water)
  return (
    <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={cls}>
      {/* Deep Sea & Turquoise Shallows */}
      <rect width="24" height="24" fill="#0B2A45" />
      <rect x="3" y="3" width="18" height="18" fill="#0369A1" />
      <rect x="4" y="5" width="15" height="14" fill="#0EA5E9" opacity="0.55" />
      {/* Northern Frozen Frontier */}
      <rect x="6" y="4" width="11" height="4" fill="#CBD5E1" />
      <rect x="8" y="3" width="7" height="2" fill="#F8FAFC" />
      <rect x="10" y="5" width="3" height="2" fill="#7DD3FC" />
      {/* Central Pelagos Archipelago & Meadow Mainland */}
      <rect x="5" y="8" width="12" height="9" fill="#15803D" />
      <rect x="6" y="9" width="10" height="7" fill="#22C55E" />
      <rect x="8" y="10" width="5" height="4" fill="#4ADE80" />
      {/* Grand Pelagos River & Reedmere Lake */}
      <rect x="11" y="7" width="2" height="10" fill="#38BDF8" />
      <rect x="10" y="11" width="4" height="3" fill="#7DD3FC" />
      {/* Southern Delta & Reef Islets */}
      <rect x="7" y="17" width="6" height="2" fill="#FDE68A" />
      <rect x="16" y="13" width="3" height="3" fill="#34D399" />
      <rect x="17" y="7" width="3" height="3" fill="#93C5FD" />
    </svg>
  );
};

function renderTierIcon(
  tier: SettlementDef['tier'],
  className: string,
  isUnlocked = true
): React.ReactNode {
  switch (tier) {
    case 'capital':
      return <Crown className={className} />;
    case 'city':
      return <Anchor className={className} />;
    case 'dungeon':
      return <Mountain className={className} />;
    case 'tower':
      return <Pickaxe className={className} />;
    case 'lore':
      return <Snowflake className={className} />;
    case 'outpost':
    case 'megacamp':
      return <Skull className={className} />;
    case 'settlement':
      return <Home className={className} />;
    case 'shrine':
      return <Sparkles className={className} />;
    case 'wreck':
      return <Ship className={className} />;
    case 'cove':
      return isUnlocked ? <Anchor className={className} /> : <Lock className={className} />;
  }
}

export const WorldMap3D: React.FC<WorldMap3DProps> = React.memo(({
  gameState,
  currentContinentId,
  reclaimedContinents,
  activatedShrines,
  salvagedNodes,
  completedContracts,
  clearedOutposts,
  liberatedNodes,
  discoveredLore,
  smugglerUnlocked,
  heroClass,
  outfitId = 'blossom_noble',
  equipped,
  combatPower,
  gold,
  wood = 0,
  stone = 0,
  settlementLevels = {},
  focusedTownId = null,
  onClearFocusedTown,
  isExpanded = false,
  isPaused = false,
  onToggleExpand,
  onTravelToContinent,
  onBattleContinent,
  onEnterDungeon,
  onEnterDungeonDifficulty,
  onOpenCathedral,
  onOpenMines,
  onOpenSkyPagoda,
  onToggleWorldLevel,
  onRepairGorgeBridge,
  onUseEarthForgeAltar,
  onUseAetherForgeAltar,
  onStartEscort,
  onUseHubMarket,
  onActivateShrine,
  onSalvageWreck,
  onGatherPoi,
  onInteractSmuggler,
  onBuySmugglerOffer,
  onRunContract,
  onRaidOutpost,
  onLiberateNode,
  onDefendPrologue,
  onGoToStory,
  onReadLore,
  onUpgradeSettlement,
  onDistributeTroop,
  onBulkDistribute,
  onDefendOrRecaptureTown,
  onToggleAutoGarrison,
  onSweepCampWithTroops,
  onActivateVanguardSiege,
  onRecruitCorpsTroop,
  onPromoteCorps,
  onDeployCorps,
  onCollectCorpsSpoils,
  onAutoDeployCorps,
  onOpenOutposts,
  trackedMercenaryId = null,
  onClearTrackedMercenary,
  onHuntMercenary,
  onBribeMercenary,
  onDiscoverMercenary,
  onOpenMercenaries,
  onOpenOrder,
  onOpenAct2SneakPeek,
  onChallengeAbyssalAscent,
  onOpenCoopLaunch,
  onPreviewRegionChange,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const settlementLabelsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const mercenaryLabelsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const corpsLabelsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const portalLabelRef = useRef<HTMLDivElement | null>(null);
  const miniMapCamMarkerRef = useRef<HTMLDivElement | null>(null);

  // Chaos Spire stays shrouded until Act VI Center of the Light falls
  const chaosUnlocked = reclaimedContinents.includes('light_center');
  const visibleContinents = useMemo(
    () => [...CONTINENTS, HIDDEN_CHAOS_CONTINENT],
    []
  );

  const initialValidId = visibleContinents.some((c) => c.id === currentContinentId)
    ? currentContinentId
    : visibleContinents[0].id;
  const [selectedId, setSelectedId] = useState<string>(initialValidId);
  const [selectedSettlementId, setSelectedSettlementId] = useState<string | null>(
    reclaimedContinents.includes(initialValidId)
      ? null
      : initialValidId === 'water'
      ? 'valenport'
      : initialValidId === 'earth'
      ? 'ironroot_bastion'
      : null
  );
  const [selectedMercId, setSelectedMercId] = useState<string | null>(null);
  const [selectedCorpsId, setSelectedCorpsId] = useState<ArmyCorpsId | null>(null);
  const [showMercenaries, setShowMercenaries] = useState<boolean>(true);
  const [showArmies, setShowArmies] = useState<boolean>(true);
  const [selectedPortal, setSelectedPortal] = useState<boolean>(false);
  const [worldSide, setWorldSide] = useState<'light' | 'dark'>('light');
  const [miniMapOpen, setMiniMapOpen] = useState<boolean>(false);
  const [commandMenuOpen, setCommandMenuOpen] = useState<boolean>(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [mobileRegionOpen, setMobileRegionOpen] = useState<boolean>(false);
  const [overlayPanel, setOverlayPanel] = useState<'none' | 'directory' | 'contracts'>('none');
  const deviceProfile = useDeviceProfile();
  const [dirFilter, setDirFilter] = useState<DirectoryFilter>('all');
  const [mapFilter, setMapFilter] = useState<MapPinFilter>('all');
  const [loreModal, setLoreModal] = useState<SettlementDef | null>(null);
  const [viewerSettlementId, setViewerSettlementId] = useState<string | null>(null);
  const [garrisonModalOpen, setGarrisonModalOpen] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [travelingTo, setTravelingTo] = useState<string | null>(null);
  const [showCompletedActs, setShowCompletedActs] = useState<boolean>(false);
  const [selectedAbyssalTier, setSelectedAbyssalTier] = useState<AbyssalAscentTier>(() => {
    const cleared = gameState.abyssalAscentTierCleared ?? 0;
    return (cleared >= 3 ? 3 : Math.min(3, Math.max(1, cleared + 1))) as AbyssalAscentTier;
  });
  const [worldCoopDiff, setWorldCoopDiff] = useState<CoopDifficulty>('normal');
  const [worldCoopCode, setWorldCoopCode] = useState<string>('');

  const activeMercTrackers = useMemo(() => syncActiveMercenaries(gameState), [gameState]);
  const activeMercsRef = useRef(activeMercTrackers);
  activeMercsRef.current = activeMercTrackers;

  const armyCorpsList = useMemo(() => deriveCorpsFromState(gameState), [gameState]);
  const armyCorpsRef = useRef(armyCorpsList);
  armyCorpsRef.current = armyCorpsList;
  const deployedCorpsCount = useMemo(
    () => armyCorpsList.filter((c) => c.role !== 'idle').length,
    [armyCorpsList]
  );

  const abyssalMawErratic = useMemo(() => isAbyssalMawErratic(gameState), [gameState]);
  const terravoraUnlocked = hasTerravoraUnlocked(gameState);
  const aetherisUnlocked = hasAetherisUnlocked(gameState);
  const selectedContinent =
    visibleContinents.find((c) => c.id === selectedId) ?? visibleContinents[0];
  const selectedContinentUnlocked = isContinentUnlocked(
    selectedContinent.id,
    reclaimedContinents,
    terravoraUnlocked
  );
  const selectedSettlement = selectedContinentUnlocked
    ? selectedContinent.settlements?.find((s) => s.id === selectedSettlementId) ?? null
    : null;
  const isAtSelected = currentContinentId === selectedContinent.id;
  const isReclaimed = reclaimedContinents.includes(selectedContinent.id);

  useEffect(() => {
    if (
      selectedSettlement &&
      isCompletedActLocationHidden(
        selectedContinent.id,
        selectedSettlement,
        showCompletedActs,
        reclaimedContinents,
        gameState.townThreats,
        gameState
      )
    ) {
      setSelectedSettlementId(null);
    }
  }, [
    selectedContinent.id,
    selectedSettlement,
    showCompletedActs,
    reclaimedContinents,
    gameState,
  ]);

  useEffect(() => {
    if (
      (selectedContinent.id !== 'water' && selectedContinent.id !== 'earth') ||
      !selectedContinentUnlocked
    ) {
      if (overlayPanel !== 'none') setOverlayPanel('none');
    }
  }, [selectedContinent.id, selectedContinentUnlocked, overlayPanel]);

  useEffect(() => {
    const hasCooldown = Object.values(salvagedNodes).some(
      (ts) => Date.now() - ts < 180_000
    );
    if (!hasCooldown) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [salvagedNodes]);

  const connectedContinents = useMemo(
    () =>
      selectedContinent.links
        .map((id) => visibleContinents.find((c) => c.id === id))
        .filter((c): c is ContinentDef => Boolean(c)),
    [selectedContinent, visibleContinents]
  );

  const isPausedRef = useRef<boolean>(isPaused);
  isPausedRef.current = isPaused;
  const resumeTickRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!isPaused && resumeTickRef.current) {
      resumeTickRef.current();
    }
  }, [isPaused]);

  const extraClearedIds = useMemo(
    () => [...activatedShrines, ...discoveredLore],
    [activatedShrines, discoveredLore]
  );

  const townThreats = gameState.townThreats ?? {};
  const capturedNodeIds = useMemo(
    () =>
      Object.values(townThreats)
        .filter((t) => t.status === 'captured')
        .map((t) => t.townId),
    [townThreats]
  );
  const capturedLinks = useMemo(
    () =>
      Object.values(townThreats)
        .filter((t) => t.status === 'captured')
        .map((t) => ({
          townId: t.townId,
          campId: t.sourceCampId ?? getSourceCampForTown(t.townId),
        })),
    [townThreats]
  );

  const act1FullyLiberated = useMemo(() => isAct1FullyLiberated(gameState), [gameState]);
  const redhandPermCleared = isMegaCampPermanentlyCleared('megacamp_redhand', gameState);
  const eclipsePermCleared = isMegaCampPermanentlyCleared('megacamp_eclipse', gameState);
  const banditsSuppressed =
    redhandPermCleared || (gameState.raidSuppressionUntil?.bandits ?? 0) > nowMs;
  const darknessSuppressed =
    eclipsePermCleared || (gameState.raidSuppressionUntil?.darkness ?? 0) > nowMs;
  const suppressedCampIds = useMemo(() => {
    const ids: string[] = [];
    if (banditsSuppressed) ids.push('megacamp_redhand');
    if (darknessSuppressed) ids.push('megacamp_eclipse');
    return ids;
  }, [banditsSuppressed, darknessSuppressed]);

  useEffect(() => {
    const hasSuppress =
      (gameState.raidSuppressionUntil?.bandits ?? 0) > Date.now() ||
      (gameState.raidSuppressionUntil?.darkness ?? 0) > Date.now() ||
      (smugglerUnlocked && selectedSettlementId === 'smugglers_cove');
    if (!hasSuppress) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [gameState.raidSuppressionUntil, smugglerUnlocked, selectedSettlementId]);

  const stateRef = useRef({
    currentContinentId,
    selectedId,
    reclaimedContinents,
    activatedShrines,
    clearedOutposts,
    liberatedNodes,
    extraClearedIds,
    capturedNodeIds,
    capturedLinks,
    suppressedCampIds,
    act1FullyLiberated,
    settlementLevels,
    heroClass,
    outfitId,
    equipped,
    chaosUnlocked,
    terravoraUnlocked,
    visibleContinents,
    minesHighestSubFloor: gameState.minesHighestSubFloor ?? 0,
    showCompletedActs,
    showMercenaries,
    showArmies,
    townThreats,
    gameState,
    discoveredLore,
    abyssalMawErratic,
  });
  stateRef.current = {
    currentContinentId,
    selectedId,
    reclaimedContinents,
    activatedShrines,
    clearedOutposts,
    liberatedNodes,
    extraClearedIds,
    capturedNodeIds,
    capturedLinks,
    suppressedCampIds,
    act1FullyLiberated,
    settlementLevels,
    heroClass,
    outfitId,
    equipped,
    chaosUnlocked,
    terravoraUnlocked,
    visibleContinents,
    minesHighestSubFloor: gameState.minesHighestSubFloor ?? 0,
    showCompletedActs,
    showMercenaries,
    showArmies,
    townThreats,
    gameState,
    discoveredLore,
    abyssalMawErratic,
  };
  const syncWorldHeroRef = useRef<(() => void) | null>(null);

  const storyLineRef = useRef<StoryAdvanceHandle | null>(null);
  const cameraTargetGoalRef = useRef<THREE.Vector3 | null>(null);
  const cameraDistGoalRef = useRef<number | null>(null);
  const zoomDeltaRef = useRef<number>(0);
  const resetCamFlagRef = useRef<boolean>(false);
  const worldSideRef = useRef<'light' | 'dark'>(worldSide);
  worldSideRef.current = worldSide;
  const flipTriggerRef = useRef<'light' | 'dark' | null>(null);
  const travelAnimRef = useRef<{
    active: boolean;
    curve: THREE.CatmullRomCurve3 | null;
    from: THREE.Vector3;
    to: THREE.Vector3;
    progress: number;
    targetId: string;
  } | null>(null);

  const prevContinentRef = useRef<string>(currentContinentId);
  useEffect(() => {
    if (prevContinentRef.current !== currentContinentId) {
      const list = stateRef.current.visibleContinents;
      const unlocked = stateRef.current.chaosUnlocked;
      const fromDef = list.find((c) => c.id === prevContinentRef.current) ?? list[0];
      const toDef = list.find((c) => c.id === currentContinentId) ?? list[0];

      const isDirectLink = fromDef.links.includes(toDef.id) || toDef.links.includes(fromDef.id);
      const curve = isDirectLink ? createRouteCurve(fromDef, toDef, unlocked) : null;

      const fromY = getContinentAnchorY(fromDef, unlocked) + 0.2;
      const toY = getContinentAnchorY(toDef, unlocked) + 0.2;

      travelAnimRef.current = {
        active: true,
        curve,
        from: new THREE.Vector3(fromDef.position[0], fromY, fromDef.position[1]),
        to: new THREE.Vector3(toDef.position[0], toY, toDef.position[1]),
        progress: 0,
        targetId: toDef.id,
      };
      setTravelingTo(toDef.name);
      cameraTargetGoalRef.current = new THREE.Vector3(
        toDef.position[0],
        toDef.id === 'air' ? getContinentAnchorY(toDef, unlocked) * 0.65 : 0,
        toDef.position[1]
      );
      cameraDistGoalRef.current = toDef.id === 'air' ? 115 : toDef.id === 'earth' ? 125 : 85;
      prevContinentRef.current = currentContinentId;
    }
  }, [currentContinentId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const unlocked = stateRef.current.chaosUnlocked;
    const activeContinents = stateRef.current.visibleContinents;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let containerW = Math.max(300, container.clientWidth);
    let containerH = Math.max(320, container.clientHeight);
    const { pw, ph } = getPixelRenderSize(containerW, containerH, isSoftwareGl);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1324);
    scene.fog = new THREE.FogExp2(0x0b1324, 0.00032);

    const camera = new THREE.PerspectiveCamera(45, containerW / containerH, 0.5, 2400);
    const startContinent =
      activeContinents.find((c) => c.id === stateRef.current.currentContinentId) ??
      activeContinents[0];
    camera.position.set(-10, 146, 168);

    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(pw, ph, false);
    renderer.domElement.className = 'w-full h-full block';
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0x90bbff, 0x1a2030, 1.22);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6ba, 1.7);
    keyLight.position.set(-95, 145, 95);
    keyLight.castShadow = false;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9333ea, 0.52);
    rimLight.position.set(115, 65, -95);
    scene.add(rimLight);

    const underLight = new THREE.DirectionalLight(0xa855f7, 1.15);
    underLight.position.set(80, -140, 60);
    scene.add(underLight);

    const controls = new MapControls(camera, renderer.domElement);
    controls.target.set(-10, 0, 4);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = false;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.minDistance = 16;
    controls.maxDistance = 860;
    controls.minPolarAngle = 0.34;
    controls.maxPolarAngle = 1.15;
    controls.panSpeed = 1.3;
    controls.zoomSpeed = 1.25;
    controls.touches = {
      ONE: THREE.TOUCH.PAN,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };

    const onControlsStart = () => {
      cameraTargetGoalRef.current = null;
      cameraDistGoalRef.current = null;
    };
    controls.addEventListener('start', onControlsStart);

    // 1. 16-Bit Pixel-Art Animated Ocean Shader with Stepped Coastal Surf & Wave Dashes
    const oceanShader = createOceanShaderMaterial(unlocked);
    const seaGeo = new THREE.PlaneGeometry(2800, 2100, 24, 18);
    const seaMesh = new THREE.Mesh(seaGeo, oceanShader.material);
    seaMesh.rotation.x = -Math.PI / 2;
    seaMesh.position.set(130, 0.04, -70);
    scene.add(seaMesh);

    // 2. Expanded Continuous 16-Bit Pixel-Art World Terrain + Frontline Territory Shader
    const terrainHandle = buildContinuousTerrainMesh(
      stateRef.current.reclaimedContinents,
      unlocked,
      oceanShader.depthTexture
    );
    scene.add(terrainHandle.mesh);

    // 2b. Continuously Moving COD-Style Tactical Story Advance Line
    const storyLine = buildStoryAdvanceLine(unlocked);
    scene.add(storyLine.group);
    storyLineRef.current = storyLine;

    const computeAndApplyStoryRoute = () => {
      const pel = stateRef.current.visibleContinents.find((c) => c.id === 'water');
      const terra = stateRef.current.visibleContinents.find((c) => c.id === 'earth');
      const air = stateRef.current.visibleContinents.find((c) => c.id === 'air');
      const libs = stateRef.current.liberatedNodes;
      const ops = stateRef.current.clearedOutposts;
      const waterRecl = stateRef.current.reclaimedContinents.includes('water');
      const earthRecl = stateRef.current.reclaimedContinents.includes('earth');
      const airRecl = stateRef.current.reclaimedContinents.includes('air');
      const prologueDone = waterRecl || libs.includes('valenport_prologue');

      if (!prologueDone) {
        storyLine.setRoute(
          [
            [-84, 62],
            [-70, 56],
            [-58, 48],
          ],
          true,
          false,
          0x38bdf8
        );
        return;
      }

      if (!waterRecl || !stateRef.current.terravoraUnlocked) {
        const nextIdx = PELAGOS_CAMPAIGN.findIndex(
          (st) => !libs.includes(st.id) && !ops.includes(st.id)
        );
        const isComplete = nextIdx === -1;
        const endIdx = isComplete ? PELAGOS_CAMPAIGN.length - 1 : nextIdx;
        const wps: Array<[number, number]> = [];
        for (let i = 0; i <= endIdx; i++) {
          const st = PELAGOS_CAMPAIGN[i];
          const found = pel?.settlements?.find((s) => s.id === st.settlementId);
          if (found) wps.push(found.position);
        }
        storyLine.setRoute(wps, false, isComplete, 0x38bdf8);
        return;
      }

      // Terravora Act II Campaign Line
      const terraNext = getTerraNextIndex({
        reclaimedContinents: stateRef.current.reclaimedContinents,
        liberatedNodes: libs,
        clearedOutposts: ops,
        minesHighestSubFloor: stateRef.current.minesHighestSubFloor,
      });
      const isComplete = earthRecl || terraNext >= TERRAVO_CAMPAIGN.length - 1 && (libs.includes('earth_harbinger') || earthRecl);
      const wps: Array<[number, number]> = [[138, 92]]; // Amberfin Strait landing approach
      for (let i = 0; i <= terraNext; i++) {
        const st = TERRAVO_CAMPAIGN[i];
        const found = terra?.settlements?.find((s) => s.id === st.settlementId);
        if (found) {
          const prev = wps[wps.length - 1];
          if (!prev || prev[0] !== found.position[0] || prev[1] !== found.position[1]) {
            wps.push(found.position);
          }
        }
      }
      if (earthRecl && air) {
        const airNext = getAetherisNextIndex({
          reclaimedContinents: stateRef.current.reclaimedContinents,
          liberatedNodes: libs,
          clearedOutposts: ops,
        });
        const airDone =
          airRecl ||
          (airNext >= AETHERIS_CAMPAIGN.length - 1 &&
            (libs.includes('air_harbinger') || libs.includes('fallen_aether_crown')));
        const airWps: Array<[number, number]> = [];
        for (let i = 0; i <= airNext; i++) {
          const st = AETHERIS_CAMPAIGN[i];
          const found = air.settlements?.find((s) => s.id === st.settlementId);
          if (found) {
            const prev = airWps[airWps.length - 1];
            if (!prev || prev[0] !== found.position[0] || prev[1] !== found.position[1]) {
              airWps.push(found.position);
            }
          }
        }
        storyLine.setRoute(airWps, false, airDone, 0x38bdf8);
        return;
      }

      storyLine.setRoute(wps, false, isComplete, 0xf59e0b);
    };
    computeAndApplyStoryRoute();

    // 3. Roads & Arched Bridges
    const roadNetwork = buildRoadAndBridgeNetwork(unlocked);
    scene.add(roadNetwork);

    // 4. Instanced Wild Flora & Rocks
    const propsGroup = buildBiomeProps(unlocked);
    scene.add(propsGroup);

    // 5. Cultural Districts & Landmarks (Locked continents hidden inside thick storm shrouds)
    const builtLandmarks: BuiltLandmark[] = [];
    const hitProxies: THREE.Mesh[] = [];

    activeContinents.forEach((c) => {
      const built = buildContinentLandmark(
        c,
        stateRef.current.reclaimedContinents.includes(c.id),
        unlocked
      );
      scene.add(built.group);
      builtLandmarks.push(built);
      hitProxies.push(built.hitProxy);
      if (built.extraHitProxies.length > 0) {
        hitProxies.push(...built.extraHitProxies);
      }
    });

    // 5a. Giant Central Ocean Breach Portal + Upside-Down Darkness Continent Realm underneath
    const oceanPortal = buildCentralOceanPortal(OCEAN_PORTAL_POS);
    scene.add(oceanPortal.group);
    hitProxies.push(oceanPortal.hitProxy);

    const upsideDownRealm = buildUpsideDownDarknessRealm();
    upsideDownRealm.group.visible = false; // Upside-Down realm disabled for Act I-II
    scene.add(upsideDownRealm.group);

    const surfaceAtlas = buildSurfaceAtlasLabels(
      unlocked,
      renderer.capabilities.getMaxAnisotropy()
    );
    scene.add(surfaceAtlas.group);

    // 5b. Smooth Painterly Cumulus & Horizon Storm Shroud System:
    //   - Continent Shroud: Soft sculpted storm canopies over locked continents (and Pelagos outside Valenport during Prologue)
    //   - Chapter Frontier Fog: Organic layered mist banks over unreached Pelagos & Terravora chapters
    const revealCirclesBuf = Array.from({ length: 36 }, () => new THREE.Vector3(0, 0, 0));

    const shroudCloudMat = new THREE.MeshStandardMaterial({
      color: 0x1e2b42,
      emissive: 0x0b1322,
      emissiveIntensity: 0.45,
      roughness: 0.96,
      metalness: 0.02,
      flatShading: false,
      transparent: true,
      opacity: 0.92,
    });
    const shroudSwirlMat = new THREE.MeshStandardMaterial({
      color: 0x334766,
      emissive: 0x162238,
      emissiveIntensity: 0.36,
      roughness: 0.92,
      flatShading: false,
      transparent: true,
      opacity: 0.82,
    });
    const frontierMistMat = new THREE.MeshStandardMaterial({
      color: 0x9fb3cc,
      emissive: 0x2c3f59,
      emissiveIntensity: 0.32,
      roughness: 0.95,
      flatShading: false,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });

    const smoothCloudGeo = new THREE.IcosahedronGeometry(1, 0);

    type CloudPuffEntry = {
      matKind: 0 | 1 | 2;
      idx: number;
      kind: 'shroud' | 'pelagosMist' | 'terraMist';
      key: string;
      cx: number;
      cy: number;
      cz: number;
      ox: number;
      oy: number;
      oz: number;
      rotY: number;
      sx: number;
      sy: number;
      sz: number;
      phase: number;
      visible: boolean;
    };

    const cloudEntries: CloudPuffEntry[] = [];
    const countByMat = [0, 0, 0];

    const shroudSpecs: Array<{
      id: string;
      continentId?: string;
      cx: number;
      cy: number;
      cz: number;
      rx: number;
      rz: number;
      count: number;
      excludeValenport?: boolean;
    }> = [
      { id: 'water_prologue', cx: -14, cy: 9.0, cz: 6, rx: 132, rz: 88, count: 36, excludeValenport: true },
      { id: 'earth', cx: 336, cy: 11.5, cz: 148, rx: 206, rz: 162, count: 40 },
      { id: 'free_city', cx: 25, cy: 10.5, cz: 196, rx: 64, rz: 48, count: 18 },
      // Giant C-shaped Fire Crescent shroud (3 overlapping storm banks wrapping west of Pelagos)
      { id: 'fire_nw', continentId: 'fire', cx: -245, cy: 12.0, cz: -146, rx: 105, rz: 54, count: 16 },
      { id: 'fire_mid', continentId: 'fire', cx: -365, cy: 13.0, cz: 8, rx: 95, rz: 115, count: 22 },
      { id: 'fire_sw', continentId: 'fire', cx: -245, cy: 12.0, cz: 156, rx: 105, rz: 54, count: 16 },
      // Act VI Center of the Light shroud
      { id: 'light_center', cx: 595, cy: 12.0, cz: -24, rx: 92, rz: 82, count: 22 },
      { id: 'chaos', cx: 705, cy: 12.5, cz: -490, rx: 72, rz: 64, count: 16 },
    ];

    shroudSpecs.forEach((spec) => {
      const key = spec.id.startsWith('fire_') ? 'fire' : spec.id;
      for (let i = 0; i < spec.count; i++) {
        const angle = (i / spec.count) * Math.PI * 2 * 3.17 + i * 0.42;
        const ringT = Math.sqrt((i + 0.5) / spec.count);
        const px = spec.cx + Math.cos(angle) * spec.rx * ringT;
        const pz = spec.cz + Math.sin(angle) * spec.rz * ringT;
        if (spec.excludeValenport) {
          const dVal = Math.hypot(px + 58, pz - 48);
          const dApproach = Math.hypot(px + 76, pz - 56);
          if (dVal < 36 || dApproach < 25) continue;
        }
        const py = spec.cy + Math.sin(i * 1.7) * 2.1;
        const matKind: 0 | 1 | 2 = i % 4 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
        const tierMult = spec.id === 'chaos' ? 0.72 : 1.0;
        const w = (15.5 + (i % 4) * 5.0) * tierMult;
        const h = (3.6 + (i % 3) * 1.4) * tierMult;
        const d = (13.0 + ((i + 2) % 4) * 4.5) * tierMult;
        cloudEntries.push({
          matKind,
          idx: countByMat[matKind]++,
          kind: 'shroud',
          key,
          cx: 0,
          cy: 0,
          cz: 0,
          ox: px,
          oy: py,
          oz: pz,
          rotY: (i * 0.73) % (Math.PI * 2),
          sx: w,
          sy: h,
          sz: d,
          phase: i * 0.65,
          visible: true,
        });
      }
    });

    const pelDef = activeContinents.find((c) => c.id === 'water');
    pelDef?.settlements?.forEach((s, idx) => {
      if (s.id === 'valenport') return;
      const gy = getSettlementAnchorY(s, unlocked);
      for (let p = 0; p < 3; p++) {
        const matKind: 0 | 1 | 2 = p % 2 === 0 ? 1 : 2;
        const a = (p / 3) * Math.PI * 2 + (idx % 3) * 0.45;
        const dist = p === 0 ? 0.8 : 4.4 + (p % 2) * 1.4;
        cloudEntries.push({
          matKind,
          idx: countByMat[matKind]++,
          kind: 'pelagosMist',
          key: s.id,
          cx: s.position[0],
          cy: gy + 3.0,
          cz: s.position[1],
          ox: Math.cos(a) * dist,
          oy: (p % 2) * 1.6,
          oz: Math.sin(a) * dist * 0.9,
          rotY: a,
          sx: 9.2 + (p % 3) * 2.2,
          sy: 2.7 + (p % 2) * 0.8,
          sz: 8.2 + ((p + 1) % 3) * 2.0,
          phase: idx * 0.5 + p,
          visible: true,
        });
      }
    });

    const terraDef = activeContinents.find((c) => c.id === 'earth');
    terraDef?.settlements?.forEach((s, idx) => {
      const gy = getSettlementAnchorY(s, unlocked);
      for (let p = 0; p < 3; p++) {
        const matKind: 0 | 1 | 2 = p % 2 === 0 ? 1 : 2;
        const a = (p / 3) * Math.PI * 2 + (idx % 3) * 0.45;
        const dist = p === 0 ? 0.8 : 4.7 + (p % 2) * 1.5;
        cloudEntries.push({
          matKind,
          idx: countByMat[matKind]++,
          kind: 'terraMist',
          key: s.id,
          cx: s.position[0],
          cy: gy + 3.2,
          cz: s.position[1],
          ox: Math.cos(a) * dist,
          oy: (p % 2) * 1.7,
          oz: Math.sin(a) * dist * 0.9,
          rotY: a,
          sx: 10.0 + (p % 3) * 2.4,
          sy: 2.9 + (p % 2) * 0.9,
          sz: 9.0 + ((p + 1) % 3) * 2.2,
          phase: idx * 0.5 + p,
          visible: true,
        });
      }
    });

    const cloudInstMeshes: [THREE.InstancedMesh, THREE.InstancedMesh, THREE.InstancedMesh] = [
      new THREE.InstancedMesh(smoothCloudGeo, shroudCloudMat, Math.max(1, countByMat[0])),
      new THREE.InstancedMesh(smoothCloudGeo, shroudSwirlMat, Math.max(1, countByMat[1])),
      new THREE.InstancedMesh(smoothCloudGeo, frontierMistMat, Math.max(1, countByMat[2])),
    ];
    const cloudDummy = new THREE.Object3D();
    cloudInstMeshes.forEach((im) => {
      im.frustumCulled = false;
      scene.add(im);
    });
    for (let i = 0; i < cloudEntries.length; i++) {
      const ce = cloudEntries[i];
      cloudDummy.position.set(ce.cx + ce.ox, ce.cy + ce.oy, ce.cz + ce.oz);
      cloudDummy.rotation.set(0, ce.rotY, 0);
      cloudDummy.scale.set(ce.sx, ce.sy, ce.sz);
      cloudDummy.updateMatrix();
      cloudInstMeshes[ce.matKind].setMatrixAt(ce.idx, cloudDummy.matrix);
    }
    cloudInstMeshes.forEach((im) => {
      im.instanceMatrix.needsUpdate = true;
    });

    // 6. Atmospheric Drifting Motes (Southern/Central Warmth) + Northern Frost Snowfall (z < -8)
    const particleCount = 110;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const colGold = new THREE.Color(0xb9d86a);
    const colSky = new THREE.Color(0x60a5fa);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 340;
      pPositions[i * 3 + 1] = 3.5 + Math.random() * 24;
      pPositions[i * 3 + 2] = -6 + Math.random() * 140;
      const c = i % 2 === 0 ? colGold : colSky;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.48,
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const snowCount = 110;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowColors = new Float32Array(snowCount * 3);
    const colSnowWhite = new THREE.Color(0xeef6ff);
    const colFrostSparkle = new THREE.Color(0x7dd3fc);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 280;
      snowPositions[i * 3 + 1] = 1.5 + Math.random() * 26;
      snowPositions[i * 3 + 2] = -8 - Math.random() * 92;
      const sc = i % 4 === 0 ? colFrostSparkle : colSnowWhite;
      snowColors[i * 3] = sc.r;
      snowColors[i * 3 + 1] = sc.g;
      snowColors[i * 3 + 2] = sc.b;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    snowGeo.setAttribute('color', new THREE.BufferAttribute(snowColors, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.58,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
    });
    const snowParticles = new THREE.Points(snowGeo, snowMat);
    scene.add(snowParticles);

    // 7. 3D Hero Pawn
    let heroPawn = buildHeroPawn(
      stateRef.current.heroClass,
      stateRef.current.outfitId,
      stateRef.current.equipped,
      renderer.capabilities.getMaxAnisotropy(),
      stateRef.current.gameState.heroGender ?? 'boy'
    );
    const startY = getContinentAnchorY(startContinent, unlocked) + 0.2;
    heroPawn.position.set(
      startContinent.position[0] + 1.8,
      startY,
      startContinent.position[1] + 1.6
    );
    scene.add(heroPawn);

    syncWorldHeroRef.current = () => {
      const prevPos = heroPawn.position.clone();
      const prevRotY = heroPawn.rotation.y;
      scene.remove(heroPawn);
      disposeHeroPawn(heroPawn);
      heroPawn = buildHeroPawn(
        stateRef.current.heroClass,
        stateRef.current.outfitId,
        stateRef.current.equipped,
        renderer.capabilities.getMaxAnisotropy(),
        stateRef.current.gameState.heroGender ?? 'boy'
      );
      heroPawn.position.copy(prevPos);
      heroPawn.rotation.y = prevRotY;
      scene.add(heroPawn);
    };

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 7) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const pelNextNow = getPelagosNextIndex(stateRef.current);
        const terraNextNow = getTerraNextIndex(stateRef.current);
        const specificHit = hits.find((h) => {
          const cid = h.object.userData.continentId as string;
          const sid = h.object.userData.settlementId as string | undefined;
          return (
            Boolean(sid) &&
            isContinentUnlocked(
              cid,
              stateRef.current.reclaimedContinents,
              stateRef.current.terravoraUnlocked
            ) &&
            !isSettlementShrouded(cid, sid!, pelNextNow, terraNextNow, stateRef.current)
          );
        });
        const chosenHit = specificHit ?? hits[0];
        const continentId = chosenHit.object.userData.continentId as string;
        if (continentId === 'central_ocean_portal') {
          sound.playClick();
          setSelectedMercId(null);
          setSelectedPortal(true);
          setOverlayPanel('none');
          setHudCollapsed(false);
          cameraTargetGoalRef.current = new THREE.Vector3(
            OCEAN_PORTAL_POS[0],
            worldSideRef.current === 'dark' ? -22 : 4,
            OCEAN_PORTAL_POS[1]
          );
          cameraDistGoalRef.current = 82;
          return;
        }
        const rawSettlementId = chosenHit.object.userData.settlementId as string | undefined;
        const settlementId =
          rawSettlementId &&
          !isSettlementShrouded(continentId, rawSettlementId, pelNextNow, terraNextNow, stateRef.current)
            ? rawSettlementId
            : undefined;
        const found = activeContinents.find((c) => c.id === continentId);
        if (found) {
          sound.playClick();
          setSelectedPortal(false);
          setSelectedId(found.id);
          setSelectedMercId(null);
          const unlockedCont = isContinentUnlocked(
            found.id,
            stateRef.current.reclaimedContinents,
            stateRef.current.terravoraUnlocked
          );
          if (settlementId && unlockedCont) {
            const foundS = found.settlements?.find((s) => s.id === settlementId);
            setSelectedSettlementId(settlementId);
            setOverlayPanel('none');
            setHudCollapsed(false);
            if (foundS) {
              cameraTargetGoalRef.current = new THREE.Vector3(
                foundS.position[0],
                foundS.elevationY ?? 0,
                foundS.position[1]
              );
              cameraDistGoalRef.current =
                foundS.tier === 'dungeon' || foundS.tier === 'tower' || foundS.tier === 'lore' || foundS.tier === 'megacamp'
                  ? 52
                  : foundS.tier === 'settlement' ||
                    foundS.tier === 'outpost' ||
                    foundS.tier === 'shrine' ||
                    foundS.tier === 'wreck'
                  ? 40
                  : 50;
            }
          } else {
            const fallbackId =
              found.id === 'water'
                ? 'valenport'
                : unlockedCont
                ? found.settlements?.find(
                    (s) => !isSettlementShrouded(found.id, s.id, pelNextNow, terraNextNow, stateRef.current)
                  )?.id ?? null
                : null;
            setSelectedSettlementId(fallbackId);
            setOverlayPanel('none');
            cameraTargetGoalRef.current = new THREE.Vector3(
              found.position[0],
              found.id === 'air' ? getContinentAnchorY(found, unlocked) * 0.7 : 0,
              found.position[1]
            );
            cameraDistGoalRef.current = found.id === 'air' || found.id === 'earth' ? 115 : 64;
          }
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      containerW = Math.max(300, container.clientWidth);
      containerH = Math.max(220, container.clientHeight);
      camera.aspect = containerW / containerH;
      camera.updateProjectionMatrix();
      const { pw: nextW, ph: nextH } = getPixelRenderSize(containerW, containerH, isSoftwareGl);
      renderer.setSize(nextW, nextH, false);
    });
    resizeObserver.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const landmarkEntries = builtLandmarks.map((bl) => ({
      bl,
      shrineEntries: Object.entries(bl.shrineBeacons),
      outpostEntries: Object.entries(bl.outpostBeacons),
      borderEntries: Object.entries(bl.occupiedBorders),
      effectEntries: Object.entries(bl.occupiedEffects),
    }));

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let running = false;
    let lastTerritorySig = '';
    let lastSigCheckTime = -1;
    let cachedPelNext = 0;
    let cachedTerraNext = 0;
    let lastCloudAnimTime = -1;
    let lastLabelProjSig = '';
    let lastMercProjTime = -1;
    let snowFrameFlip = false;
    let cachedPrologueDone = false;
    let cachedEarthUnlocked = false;
    let cachedDefeatedMercSet = new Set<string>();
    const cachedBorderMats: THREE.MeshStandardMaterial[] = [];
    const cachedVisibleShrines: THREE.Mesh[] = [];
    const cachedVisibleOutposts: Array<{ mesh: THREE.Mesh; speed: number }> = [];
    const cachedLandmarkState: Array<{
      isContUnlocked: boolean;
      isRecl: boolean;
      hideCompletedMarkers: boolean;
      allZonesFree: boolean;
      isNodeFree: (id: string) => boolean;
      isNodeVeiled: (id: string) => boolean;
    }> = [];
    const labelCache = new Map<string, { x: number; y: number; v: boolean }>();

    const applyProjectedStyle = (
      cacheKey: string,
      el: HTMLDivElement,
      visible: boolean,
      sx: number,
      sy: number
    ) => {
      const prev = labelCache.get(cacheKey);
      if (!visible) {
        if (!prev || prev.v) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          labelCache.set(cacheKey, { x: 0, y: 0, v: false });
        }
        return;
      }
      if (
        !prev ||
        !prev.v ||
        Math.abs(sx - prev.x) > 0.65 ||
        Math.abs(sy - prev.y) > 0.65
      ) {
        if (!prev || !prev.v) {
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        }
        el.style.transform = `translate(-50%, -100%) translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        labelCache.set(cacheKey, { x: sx, y: sy, v: true });
      }
    };

    const projectLabels = (w: number, h: number) => {
      const camDist = camera.position.distanceTo(controls.target);
      const pelNextIdx = getPelagosNextIndex(stateRef.current);
      const terraNextIdx = getTerraNextIndex(stateRef.current);
      const isDarkView = worldSideRef.current === 'dark';

      builtLandmarks.forEach((bl, bIdx) => {
        const lState = cachedLandmarkState[bIdx];
        const isContUnlocked = lState
          ? lState.isContUnlocked
          : isContinentUnlocked(
              bl.def.id,
              stateRef.current.reclaimedContinents,
              stateRef.current.terravoraUnlocked
            );
        const el = labelsRef.current[bl.def.id];
        if (el) {
          if (isDarkView) {
            applyProjectedStyle(`c_${bl.def.id}`, el, false, 0, 0);
          } else {
            const lx = bl.def.id === 'water' ? -14 : bl.def.position[0];
            const lz = bl.def.id === 'water' ? 6 : bl.def.position[1];
            const labelOffset =
              bl.def.id === 'fire'
                ? 14.5
                : bl.def.id === 'air'
                ? 17.5
                : bl.def.id === 'earth'
                ? 16.5
                : bl.def.id === 'free_city'
                ? 13.5
                : bl.def.id === 'light_center'
                ? 16.5
                : bl.def.id === 'chaos'
                ? 18.0
                : 15.5;
            _projVec.set(lx, bl.groundY + labelOffset, lz);
            _projVec.project(camera);
            const visible =
              _projVec.z < 1 &&
              _projVec.x >= -1.04 &&
              _projVec.x <= 1.04 &&
              _projVec.y >= -1.04 &&
              _projVec.y <= 1.04;
            const sx = ((_projVec.x + 1) / 2) * w;
            const sy = ((-_projVec.y + 1) / 2) * h;
            applyProjectedStyle(`c_${bl.def.id}`, el, visible, sx, sy);
          }
        }

        bl.def.settlements?.forEach((s) => {
          const selEl = settlementLabelsRef.current[s.id];
          if (!selEl) return;

          if (
            isDarkView ||
            !isContUnlocked ||
            isCompletedActLocationHidden(
              bl.def.id,
              s,
              stateRef.current.showCompletedActs,
              stateRef.current.reclaimedContinents,
              stateRef.current.townThreats,
              stateRef.current.gameState
            ) ||
            isSettlementShrouded(bl.def.id, s.id, pelNextIdx, terraNextIdx, stateRef.current)
          ) {
            applyProjectedStyle(`s_${s.id}`, selEl, false, 0, 0);
            return;
          }

          const isMidTier = s.tier === 'settlement' || s.tier === 'outpost';
          const isFineTier = s.tier === 'shrine' || s.tier === 'wreck' || s.tier === 'cove';
          if ((isMidTier && camDist > 175) || (isFineTier && camDist > 130)) {
            applyProjectedStyle(`s_${s.id}`, selEl, false, 0, 0);
            return;
          }

          const syGround = getSettlementAnchorY(s, unlocked);
          const yOff =
            s.id === 'ironroot_bastion'
              ? 25.5
              : s.tier === 'dungeon' || s.tier === 'tower'
              ? 8.8
              : s.tier === 'lore'
              ? 8.8
              : s.tier === 'capital'
              ? 14.0
              : s.tier === 'megacamp'
              ? 8.2
              : s.tier === 'outpost'
              ? 4.8
              : s.tier === 'city'
              ? 8.6
              : s.tier === 'cove'
              ? 3.8
              : s.tier === 'shrine'
              ? 3.6
              : s.tier === 'wreck'
              ? 2.4
              : 3.4;
          _projVec.set(s.position[0], syGround + yOff, s.position[1]);
          _projVec.project(camera);
          const visible =
            _projVec.z < 1 &&
            _projVec.x >= -1.04 &&
            _projVec.x <= 1.04 &&
            _projVec.y >= -1.04 &&
            _projVec.y <= 1.04;
          const sx = ((_projVec.x + 1) / 2) * w;
          const sy = ((-_projVec.y + 1) / 2) * h;
          applyProjectedStyle(`s_${s.id}`, selEl, visible, sx, sy);
        });
      });

      activeMercsRef.current.forEach((tracker) => {
        const mEl = mercenaryLabelsRef.current[tracker.id];
        if (!mEl) return;
        const mercInRevealed =
          stateRef.current.showMercenaries &&
          !isDarkView &&
          !cachedDefeatedMercSet.has(tracker.id) &&
          isContinentUnlocked(
            tracker.continentId,
            stateRef.current.reclaimedContinents,
            stateRef.current.terravoraUnlocked
          ) &&
          revealCirclesBuf.some(
            (rc) => rc.z > 0.5 && Math.hypot(tracker.x - rc.x, tracker.z - rc.y) <= rc.z
          );
        if (!mercInRevealed) {
          applyProjectedStyle(`merc_${tracker.id}`, mEl, false, 0, 0);
          return;
        }
        const myGround = Math.max(
          0.35,
          getTerrainHeight(tracker.x, tracker.z, unlocked)
        );
        _projVec.set(tracker.x, myGround + 4.4, tracker.z);
        _projVec.project(camera);
        const visible =
          _projVec.z < 1 &&
          _projVec.x >= -1.04 &&
          _projVec.x <= 1.04 &&
          _projVec.y >= -1.04 &&
          _projVec.y <= 1.04;
        const sx = ((_projVec.x + 1) / 2) * w;
        const sy = ((-_projVec.y + 1) / 2) * h;
        applyProjectedStyle(`merc_${tracker.id}`, mEl, visible, sx, sy);
      });

      const corpsOrbitNow = performance.now() * 0.00016;
      armyCorpsRef.current.forEach((corps, cIdx) => {
        const cEl = corpsLabelsRef.current[corps.id];
        if (!cEl) return;
        if (!stateRef.current.showArmies || isDarkView || corps.role === 'idle') {
          applyProjectedStyle(`corps_${corps.id}`, cEl, false, 0, 0);
          return;
        }
        const targetContId = corps.continentId === 'earth' ? 'earth' : 'water';
        if (
          !isContinentUnlocked(
            targetContId,
            stateRef.current.reclaimedContinents,
            stateRef.current.terravoraUnlocked
          )
        ) {
          applyProjectedStyle(`corps_${corps.id}`, cEl, false, 0, 0);
          return;
        }

        let cx = 0;
        let cz = 0;
        let foundPos = false;

        if (corps.role === 'garrison' && corps.targetSettlementId) {
          for (const cont of stateRef.current.visibleContinents) {
            const st = cont.settlements?.find((x) => x.id === corps.targetSettlementId);
            if (st) {
              cx = st.position[0] + 4.2;
              cz = st.position[1] - 3.6;
              foundPos = true;
              break;
            }
          }
        }
        if (!foundPos) {
          const cont = stateRef.current.visibleContinents.find((c) => c.id === targetContId);
          if (cont) {
            const angle = corpsOrbitNow + cIdx * 1.38;
            const rx = corps.role === 'scavenge' ? 40 : 28;
            const rz = corps.role === 'scavenge' ? 28 : 20;
            cx = cont.position[0] + Math.cos(angle) * rx;
            cz = cont.position[1] + Math.sin(angle * 0.9) * rz;
            foundPos = true;
          }
        }
        if (!foundPos) {
          applyProjectedStyle(`corps_${corps.id}`, cEl, false, 0, 0);
          return;
        }

        const cGround = Math.max(0.45, getTerrainHeight(cx, cz, unlocked));
        _projVec.set(cx, cGround + 5.1, cz);
        _projVec.project(camera);
        const visible =
          _projVec.z < 1 &&
          _projVec.x >= -1.04 &&
          _projVec.x <= 1.04 &&
          _projVec.y >= -1.04 &&
          _projVec.y <= 1.04;
        const sx = ((_projVec.x + 1) / 2) * w;
        const sy = ((-_projVec.y + 1) / 2) * h;
        applyProjectedStyle(`corps_${corps.id}`, cEl, visible, sx, sy);
      });

      if (portalLabelRef.current) {
        const portalY = worldSideRef.current === 'dark' ? -25 : 4.5;
        _projVec.set(OCEAN_PORTAL_POS[0], portalY, OCEAN_PORTAL_POS[1]);
        _projVec.project(camera);
        const visible =
          _projVec.z < 1 &&
          _projVec.x >= -1.04 &&
          _projVec.x <= 1.04 &&
          _projVec.y >= -1.04 &&
          _projVec.y <= 1.04;
        const sx = ((_projVec.x + 1) / 2) * w;
        const sy = ((-_projVec.y + 1) / 2) * h;
        applyProjectedStyle('central_ocean_portal', portalLabelRef.current, visible, sx, sy);
      }

      if (miniMapCamMarkerRef.current) {
        const mx = THREE.MathUtils.clamp(((controls.target.x + 490) / 1185) * 100, 2, 98);
        const my = THREE.MathUtils.clamp(((controls.target.z + 250) / 545) * 100, 2, 98);
        miniMapCamMarkerRef.current.style.left = `${mx.toFixed(1)}%`;
        miniMapCamMarkerRef.current.style.top = `${my.toFixed(1)}%`;
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      if (isPausedRef.current || document.hidden) {
        running = false;
        return;
      }
      running = true;
      const delta = Math.min(0.1, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      const st = stateRef.current;
      let territoryChanged = false;
      let curPelNext = cachedPelNext;
      let curTerraNext = cachedTerraNext;
      if (lastSigCheckTime < 0 || elapsed - lastSigCheckTime >= 0.25) {
        lastSigCheckTime = elapsed;
        curPelNext = getPelagosNextIndex(st);
        curTerraNext = getTerraNextIndex(st);
        cachedPelNext = curPelNext;
        cachedTerraNext = curTerraNext;
        const defeatedMercsKey = (st.gameState.defeatedMercenaries ?? []).join(',');
        const corpsSig = armyCorpsRef.current
          .map((c) => `${c.id}:${c.role}:${c.continentId}:${c.targetSettlementId ?? ''}:${c.tier}`)
          .join(',');
        const territorySig = [
          st.reclaimedContinents.join(','),
          st.liberatedNodes.join(','),
          st.clearedOutposts.join(','),
          st.capturedNodeIds.join(','),
          st.suppressedCampIds.join(','),
          st.activatedShrines.join(','),
          st.discoveredLore.join(','),
          defeatedMercsKey,
          corpsSig,
          st.minesHighestSubFloor,
          st.terravoraUnlocked ? 1 : 0,
          st.showCompletedActs ? 1 : 0,
          st.showMercenaries ? 1 : 0,
          st.showArmies ? 1 : 0,
          worldSideRef.current,
          curPelNext,
          curTerraNext,
        ].join('|');

        territoryChanged = territorySig !== lastTerritorySig;
        if (territoryChanged) {
          lastTerritorySig = territorySig;
        }
      }
      if (territoryChanged) {
        cachedPrologueDone =
          st.reclaimedContinents.includes('water') ||
          st.liberatedNodes.includes('valenport_prologue');
        cachedEarthUnlocked = isContinentUnlocked(
          'earth',
          st.reclaimedContinents,
          st.terravoraUnlocked
        );
        cachedDefeatedMercSet = new Set(st.gameState.defeatedMercenaries ?? []);

        fillWorldRevealCircles(
          st.visibleContinents,
          st,
          curPelNext,
          curTerraNext,
          revealCirclesBuf
        );
        oceanShader.update(elapsed, revealCirclesBuf, st.abyssalMawErratic);
        terrainHandle.updateTerritory(
          st.liberatedNodes,
          st.clearedOutposts,
          st.reclaimedContinents,
          elapsed,
          st.settlementLevels,
          st.extraClearedIds,
          st.capturedNodeIds,
          st.capturedLinks,
          st.suppressedCampIds,
          revealCirclesBuf
        );
        surfaceAtlas.updateVisibility(
          worldSideRef.current,
          (cid) =>
            isContinentUnlocked(
              cid,
              st.reclaimedContinents,
              st.terravoraUnlocked
            ),
          (cid) => !st.showCompletedActs && st.reclaimedContinents.includes(cid)
        );

        // Rebuild cached visibility & border/beacon/patrol states only on territory change
        cachedBorderMats.length = 0;
        cachedVisibleShrines.length = 0;
        cachedVisibleOutposts.length = 0;
        cachedLandmarkState.length = 0;

        landmarkEntries.forEach(({ bl, shrineEntries, outpostEntries, borderEntries, effectEntries }) => {
          const isContUnlocked = isContinentUnlocked(
            bl.def.id,
            st.reclaimedContinents,
            st.terravoraUnlocked
          );
          bl.group.visible = isContUnlocked;
          const isRecl = st.reclaimedContinents.includes(bl.def.id);
          const hideCompletedMarkers = isRecl && !st.showCompletedActs;

          const veiledCache = new Map<string, boolean>();
          const freeCache = new Map<string, boolean>();
          const isNodeVeiled = (nodeId: string) => {
            let v = veiledCache.get(nodeId);
            if (v === undefined) {
              v = isSettlementShrouded(bl.def.id, nodeId, curPelNext, curTerraNext, st);
              veiledCache.set(nodeId, v);
            }
            return v;
          };
          const isNodeFree = (nodeId: string) => {
            let v = freeCache.get(nodeId);
            if (v === undefined) {
              v = nodeId.startsWith('megacamp_')
                ? isMegaCampPermanentlyCleared(nodeId, st.gameState) ||
                  st.suppressedCampIds.includes(nodeId)
                : !st.capturedNodeIds.includes(nodeId) &&
                  (isRecl ||
                    st.liberatedNodes.includes(nodeId) ||
                    st.clearedOutposts.includes(nodeId));
              freeCache.set(nodeId, v);
            }
            return v;
          };

          const totalPelagosZones =
            bl.def.settlements?.filter((s) => s.occupiedByDarkness && s.tier !== 'megacamp').length ?? 15;
          const liberatedPelagosCount = bl.def.settlements
            ? bl.def.settlements.filter(
                (s) => s.occupiedByDarkness && s.tier !== 'megacamp' && isNodeFree(s.id)
              ).length
            : 0;
          const allZonesFree = isRecl || liberatedPelagosCount >= totalPelagosZones;

          cachedLandmarkState.push({
            isContUnlocked,
            isRecl,
            hideCompletedMarkers,
            allZonesFree,
            isNodeFree,
            isNodeVeiled,
          });

          if (!isContUnlocked) return;

          const beaconMat = bl.beaconMesh.material as THREE.MeshStandardMaterial;
          const targetBeaconHex = isRecl ? 0xb9d86a : bl.def.glowColor;
          if (beaconMat.color.getHex() !== targetBeaconHex) {
            beaconMat.color.setHex(targetBeaconHex);
            beaconMat.emissive.setHex(targetBeaconHex);
          }

          for (let i = 0; i < shrineEntries.length; i++) {
            const [shrineId, mesh] = shrineEntries[i];
            const veiled = hideCompletedMarkers || isNodeVeiled(shrineId);
            mesh.visible = !veiled;
            if (veiled) continue;
            const isAwakened = st.activatedShrines.includes(shrineId);
            const mat = mesh.material as THREE.MeshStandardMaterial;
            const hex = isAwakened ? 0x34d399 : 0x38bdf8;
            if (mat.color.getHex() !== hex) {
              mat.color.setHex(hex);
              mat.emissive.setHex(hex);
              mat.emissiveIntensity = isAwakened ? 1.45 : 0.72;
            }
            cachedVisibleShrines.push(mesh);
          }

          for (let i = 0; i < outpostEntries.length; i++) {
            const [opId, mesh] = outpostEntries[i];
            const isMega = opId.startsWith('megacamp_');
            const isMegaCleared =
              isMega &&
              (isMegaCampPermanentlyCleared(opId, st.gameState) ||
                st.suppressedCampIds.includes(opId));
            const veiled =
              (hideCompletedMarkers && (!isMega || isMegaCleared)) || isNodeVeiled(opId);
            mesh.visible = !veiled;
            if (veiled) continue;
            const isCleared = isMega
              ? isMegaCleared
              : st.clearedOutposts.includes(opId) ||
                st.liberatedNodes.includes(opId) ||
                isRecl;
            const mat = mesh.material as THREE.MeshStandardMaterial;
            const activeHex = opId === 'megacamp_redhand' ? 0xf97316 : 0xc026d3;
            const activeEm = opId === 'megacamp_redhand' ? 0xdc2626 : 0x9333ea;
            const hex = isCleared ? 0x34d399 : activeHex;
            const emHex = isCleared ? 0x059669 : activeEm;
            if (mat.color.getHex() !== hex) {
              mat.color.setHex(hex);
              mat.emissive.setHex(emHex);
              mat.emissiveIntensity = isCleared ? 0.95 : 1.45;
            }
            cachedVisibleOutposts.push({ mesh, speed: isCleared ? 0.45 : 1.75 });
          }

          for (let i = 0; i < borderEntries.length; i++) {
            const [nodeId, segs] = borderEntries[i];
            const first = segs[0];
            if (!first) continue;
            const showBorder = !isNodeVeiled(nodeId) && !isNodeFree(nodeId);
            for (let k = 0; k < segs.length; k++) {
              segs[k].visible = showBorder;
            }
            if (!showBorder) continue;
            const mat = first.material as THREE.MeshStandardMaterial;
            const isOutpost = nodeId.startsWith('outpost_');
            const hex =
              nodeId === 'megacamp_redhand'
                ? 0xf97316
                : nodeId === 'megacamp_eclipse'
                ? 0xa855f7
                : isOutpost
                ? 0xc026d3
                : 0xf43f5e;
            if (mat.color.getHex() !== hex) {
              mat.color.setHex(hex);
              mat.emissive.setHex(hex);
            }
            mat.opacity = 0.86;
            cachedBorderMats.push(mat);
          }

          for (let i = 0; i < effectEntries.length; i++) {
            const [nodeId, objs] = effectEntries[i];
            const show = !isNodeVeiled(nodeId) && !isNodeFree(nodeId);
            for (let k = 0; k < objs.length; k++) {
              objs[k].visible = show;
            }
          }

          for (let i = 0; i < bl.patrolAgents.length; i++) {
            const pa = bl.patrolAgents[i];
            const veiled = pa.nodeId ? isNodeVeiled(pa.nodeId) : !cachedPrologueDone;
            pa.obj.visible = !veiled && (pa.nodeId ? !isNodeFree(pa.nodeId) : !allZonesFree);
          }
        });
      } else {
        oceanShader.updateTime(elapsed, st.abyssalMawErratic);
        terrainHandle.updateTime(elapsed);
      }

      storyLine.update(elapsed);
      oceanPortal.update(elapsed, st.abyssalMawErratic);
      upsideDownRealm.update(elapsed);

      if (flipTriggerRef.current) {
        const targetSide = flipTriggerRef.current;
        flipTriggerRef.current = null;
        if (targetSide === 'dark') {
          controls.minPolarAngle = 1.85;
          controls.maxPolarAngle = Math.PI - 0.16;
          controls.target.y = -22;
          camera.position.set(controls.target.x, -158, controls.target.z + 115);
          scene.background = new THREE.Color(0x12061c);
          (scene.fog as THREE.FogExp2).color.setHex(0x12061c);
          oceanShader.material.uniforms.uFogColor.value.setHex(0x12061c);
        } else {
          controls.minPolarAngle = 0.34;
          controls.maxPolarAngle = 1.15;
          controls.target.y = 0;
          camera.position.set(controls.target.x, 146, controls.target.z + 150);
          scene.background = new THREE.Color(0x0b1324);
          (scene.fog as THREE.FogExp2).color.setHex(0x0b1324);
          oceanShader.material.uniforms.uFogColor.value.setHex(0x0b1324);
        }
        cameraTargetGoalRef.current = null;
        cameraDistGoalRef.current = null;
      }

      // Update Instanced Storm Shrouds & Frontier Mist (3 draw calls total, stepped at ~15fps)
      const shouldStepClouds = lastCloudAnimTime < 0 || elapsed - lastCloudAnimTime >= 0.065;
      if (shouldStepClouds || territoryChanged) {
        lastCloudAnimTime = elapsed;
        let dirty0 = false;
        let dirty1 = false;
        let dirty2 = false;
        const isLightView = worldSideRef.current === 'light';
        const waterReclNow = st.reclaimedContinents.includes('water');
        const earthReclNow = st.reclaimedContinents.includes('earth');

        for (let i = 0; i < cloudEntries.length; i++) {
          const ce = cloudEntries[i];
          let vis = false;
          if (isLightView) {
            if (ce.kind === 'shroud') {
              vis =
                ce.key === 'water_prologue'
                  ? !cachedPrologueDone
                  : !isContinentUnlocked(
                      ce.key,
                      st.reclaimedContinents,
                      st.terravoraUnlocked
                    );
            } else if (ce.kind === 'pelagosMist') {
              vis =
                cachedPrologueDone &&
                !waterReclNow &&
                isPelagosNodeInFrontierFog(ce.key, curPelNext, st);
            } else {
              vis =
                cachedEarthUnlocked &&
                !earthReclNow &&
                isEarthNodeInFrontierFog(ce.key, curTerraNext, st);
            }
          }

          if (!vis) {
            if (ce.visible) {
              ce.visible = false;
              cloudDummy.position.set(0, -500, 0);
              cloudDummy.rotation.set(0, 0, 0);
              cloudDummy.scale.set(0, 0, 0);
              cloudDummy.updateMatrix();
              cloudInstMeshes[ce.matKind].setMatrixAt(ce.idx, cloudDummy.matrix);
              if (ce.matKind === 0) dirty0 = true;
              else if (ce.matKind === 1) dirty1 = true;
              else dirty2 = true;
            }
            continue;
          }

          ce.visible = true;
          if (ce.kind === 'shroud') {
            cloudDummy.position.set(
              ce.ox + Math.sin(elapsed * 0.28 + ce.phase) * 2.4,
              ce.oy + Math.cos(elapsed * 0.42 + ce.phase) * 0.75,
              ce.oz + Math.cos(elapsed * 0.24 + ce.phase) * 1.7
            );
            cloudDummy.rotation.set(0, ce.rotY, 0);
          } else {
            const rot = elapsed * 0.08;
            const cRot = Math.cos(rot);
            const sRot = Math.sin(rot);
            cloudDummy.position.set(
              ce.cx + ce.ox * cRot + ce.oz * sRot,
              ce.cy + ce.oy,
              ce.cz - ce.ox * sRot + ce.oz * cRot
            );
            cloudDummy.rotation.set(0, ce.rotY + rot, 0);
          }
          cloudDummy.scale.set(ce.sx, ce.sy, ce.sz);
          cloudDummy.updateMatrix();
          cloudInstMeshes[ce.matKind].setMatrixAt(ce.idx, cloudDummy.matrix);
          if (ce.matKind === 0) dirty0 = true;
          else if (ce.matKind === 1) dirty1 = true;
          else dirty2 = true;
        }

        if (dirty0) cloudInstMeshes[0].instanceMatrix.needsUpdate = true;
        if (dirty1) cloudInstMeshes[1].instanceMatrix.needsUpdate = true;
        if (dirty2) cloudInstMeshes[2].instanceMatrix.needsUpdate = true;
      }

      const borderPulse = 0.95 + Math.sin(elapsed * 3.2) * 0.25;
      for (let i = 0; i < cachedBorderMats.length; i++) {
        cachedBorderMats[i].emissiveIntensity = borderPulse;
      }
      for (let i = 0; i < cachedVisibleShrines.length; i++) {
        const mesh = cachedVisibleShrines[i];
        mesh.rotation.y += delta * 0.95;
      }
      for (let i = 0; i < cachedVisibleOutposts.length; i++) {
        const item = cachedVisibleOutposts[i];
        item.mesh.rotation.y += delta * item.speed;
      }

      builtLandmarks.forEach((bl, idx) => {
        const lState = cachedLandmarkState[idx];
        if (!lState || !lState.isContUnlocked) return;

        bl.floatingParts.forEach((part, pIdx) => {
          if (part === bl.beaconMesh) {
            part.visible = (bl.def.id !== 'water' || cachedPrologueDone) && !lState.hideCompletedMarkers;
            if (!part.visible) return;
            part.rotation.y += delta * 1.1;
            const baseH =
              bl.def.id === 'fire'
                ? 6.2
                : bl.def.id === 'air'
                ? 12.2
                : bl.def.id === 'earth'
                ? 11.4
                : bl.def.id === 'water'
                ? 10.6
                : 3.2;
            part.position.y = baseH + Math.sin(elapsed * 2.1 + idx) * 0.22;
          } else {
            part.rotation.y += delta * (pIdx % 2 === 0 ? 0.5 : -0.4);
          }
        });

        bl.rotatingParts.forEach((rp) => {
          rp.obj.rotation.y += delta * rp.speed;
        });

        bl.bobbingShips.forEach((ship) => {
          ship.obj.position.y = ship.baseY + Math.sin(elapsed * 1.45 + ship.phase) * (bl.def.id === 'air' ? 0.42 : 0.1);
          if (bl.def.id !== 'air') {
            ship.obj.rotation.z = Math.sin(elapsed * 1.3 + ship.phase) * 0.045;
          }
        });

        for (let i = 0; i < bl.patrolAgents.length; i++) {
          const pa = bl.patrolAgents[i];
          if (!pa.obj.visible) continue;
          const angle = pa.phase + elapsed * pa.speed;
          const wx = pa.centerX + Math.cos(angle) * pa.radius;
          const wz = pa.centerZ + Math.sin(angle) * pa.radius;
          const wy =
            pa.skyY !== undefined
              ? pa.skyY
              : Math.max(0.25, getTerrainHeight(wx, wz, stateRef.current.chaosUnlocked));
          pa.obj.position.set(
            wx - bl.def.position[0],
            wy -
              bl.groundY +
              0.1 +
              (pa.skyY !== undefined
                ? Math.sin(elapsed * 2.2 + pa.phase) * 0.45
                : Math.abs(Math.sin(elapsed * 4.5 + pa.phase)) * 0.14),
            wz - bl.def.position[1]
          );
          pa.obj.rotation.y = Math.atan2(
            -Math.sin(angle) * pa.speed,
            Math.cos(angle) * pa.speed
          );
        }

        const prologueDone = lState.isRecl || cachedPrologueDone;
        bl.updateBattleEffects?.(
          elapsed,
          prologueDone,
          lState.allZonesFree,
          lState.isNodeFree,
          stateRef.current.act1FullyLiberated
        );
      });

      const travel = travelAnimRef.current;
      if (travel && travel.active) {
        travel.progress = Math.min(1, travel.progress + delta * 0.85);
        const t = travel.progress;
        const smoothT = t * t * (3 - 2 * t);

        if (travel.curve) {
          travel.curve.getPointAt(smoothT, _curvePos);
          heroPawn.position.copy(_curvePos);
          heroPawn.position.y += 0.16;
          travel.curve.getTangentAt(smoothT, _projVec);
          heroPawn.rotation.y = Math.atan2(_projVec.x, _projVec.z);
        } else {
          heroPawn.position.lerpVectors(travel.from, travel.to, smoothT);
          const groundH = getTerrainHeight(
            heroPawn.position.x,
            heroPawn.position.z,
            stateRef.current.chaosUnlocked
          );
          const skyArc =
            Math.abs(travel.to.y - travel.from.y) > 4
              ? THREE.MathUtils.lerp(travel.from.y, travel.to.y, smoothT) + Math.sin(smoothT * Math.PI) * 5.0
              : Math.max(0.5, groundH) + 0.2 + Math.sin(smoothT * Math.PI) * 1.8;
          heroPawn.position.y = skyArc;
          heroPawn.rotation.y = Math.atan2(
            travel.to.x - travel.from.x,
            travel.to.z - travel.from.z
          );
        }

        if (t >= 1) {
          travel.active = false;
          setTravelingTo(null);
        }
      } else {
        const cur =
          stateRef.current.visibleContinents.find(
            (c) => c.id === stateRef.current.currentContinentId
          ) ?? stateRef.current.visibleContinents[0];
        const px = cur.position[0] + 1.8;
        const pz = cur.position[1] + 1.6;
        const py =
          cur.id === 'air'
            ? getContinentAnchorY(cur, stateRef.current.chaosUnlocked) + 0.2
            : Math.max(0.5, getTerrainHeight(px, pz, stateRef.current.chaosUnlocked)) + 0.2;
        heroPawn.position.set(px, py + Math.sin(elapsed * 2.4) * 0.09, pz);
        heroPawn.rotation.y = Math.sin(elapsed * 0.7) * 0.35;
      }

      if (cameraTargetGoalRef.current) {
        const goal = cameraTargetGoalRef.current;
        const prevX = controls.target.x;
        const prevY = controls.target.y;
        const prevZ = controls.target.z;
        controls.target.x = THREE.MathUtils.damp(prevX, goal.x, 5.5, delta);
        controls.target.y = THREE.MathUtils.damp(prevY, goal.y, 5.5, delta);
        controls.target.z = THREE.MathUtils.damp(prevZ, goal.z, 5.5, delta);
        camera.position.x += controls.target.x - prevX;
        camera.position.y += controls.target.y - prevY;
        camera.position.z += controls.target.z - prevZ;
        if (Math.hypot(controls.target.x - goal.x, controls.target.z - goal.z) < 0.08) {
          cameraTargetGoalRef.current = null;
        }
      }

      if (cameraDistGoalRef.current !== null) {
        _dirVec.copy(camera.position).sub(controls.target);
        const curDist = _dirVec.length();
        const nextDist = THREE.MathUtils.damp(curDist, cameraDistGoalRef.current, 4.5, delta);
        _dirVec.setLength(nextDist);
        camera.position.copy(controls.target).add(_dirVec);
        if (Math.abs(nextDist - cameraDistGoalRef.current) < 0.3) {
          cameraDistGoalRef.current = null;
        }
      }

      if (zoomDeltaRef.current !== 0) {
        _dirVec.copy(camera.position).sub(controls.target);
        const dist = _dirVec.length();
        const nextDist = THREE.MathUtils.clamp(
          dist + zoomDeltaRef.current,
          controls.minDistance,
          controls.maxDistance
        );
        _dirVec.setLength(nextDist);
        camera.position.copy(controls.target).add(_dirVec);
        zoomDeltaRef.current = 0;
      }

      if (resetCamFlagRef.current) {
        if (worldSideRef.current === 'dark') {
          controls.target.set(80, -22, 10);
          camera.position.set(80, -165, 145);
        } else {
          controls.target.set(-10, 0, 4);
          camera.position.set(-10, 146, 168);
        }
        cameraDistGoalRef.current = null;
        resetCamFlagRef.current = false;
      }

      const clampedX = THREE.MathUtils.clamp(controls.target.x, -540, 780);
      const clampedY = THREE.MathUtils.clamp(
        controls.target.y,
        worldSideRef.current === 'dark' ? -30 : 0,
        worldSideRef.current === 'dark' ? -10 : 36
      );
      const clampedZ = THREE.MathUtils.clamp(controls.target.z, -560, 340);
      if (
        clampedX !== controls.target.x ||
        clampedY !== controls.target.y ||
        clampedZ !== controls.target.z
      ) {
        camera.position.x += clampedX - controls.target.x;
        camera.position.y += clampedY - controls.target.y;
        camera.position.z += clampedZ - controls.target.z;
        controls.target.x = clampedX;
        controls.target.y = clampedY;
        controls.target.z = clampedZ;
      }
      const isCompactViewport = window.innerWidth < 1024;
      const showAtmos = worldSideRef.current === 'light' && !isSoftwareGl;
      particles.visible = showAtmos;
      snowParticles.visible = showAtmos && !isCompactViewport;
      if (showAtmos) {
        particles.rotation.y = elapsed * 0.012;
        if (!isCompactViewport) {
          snowFrameFlip = !snowFrameFlip;
          if (snowFrameFlip) {
            const snowAttr = snowGeo.attributes.position as THREE.BufferAttribute;
            const stepDt = delta * 2;
            for (let i = 0; i < snowCount; i++) {
              let sx = snowAttr.getX(i) + Math.sin(elapsed * 0.7 + i) * stepDt * 0.6;
              let sy = snowAttr.getY(i) - stepDt * (1.8 + (i % 4) * 0.45);
              if (sy < 0.4) {
                sy = 26 + (i % 5);
                sx = Math.sin(i * 19.3 + elapsed) * 0.5 * 280;
              }
              snowAttr.setXY(i, sx, sy);
            }
            snowAttr.needsUpdate = true;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      const projSig = `${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)},${controls.target.x.toFixed(2)},${controls.target.z.toFixed(2)},${containerW}x${containerH}`;
      const hasMovingCorps =
        stateRef.current.showArmies &&
        armyCorpsRef.current.some((c) => c.role === 'patrol' || c.role === 'scavenge');
      const mercProjInterval = isCompactViewport ? 0.34 : 0.22;
      const needMercProj =
        (activeMercsRef.current.length > 0 || hasMovingCorps) &&
        (lastMercProjTime < 0 || elapsed - lastMercProjTime >= mercProjInterval);
      if (territoryChanged || projSig !== lastLabelProjSig || needMercProj) {
        lastLabelProjSig = projSig;
        lastMercProjTime = elapsed;
        projectLabels(containerW, containerH);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const resumeIfNeeded = () => {
      if (!disposed && !running && !isPausedRef.current && !document.hidden) {
        clock.getDelta();
        tick();
      }
    };
    resumeTickRef.current = resumeIfNeeded;

    const onVisChange = () => {
      if (!document.hidden) resumeIfNeeded();
    };
    document.addEventListener('visibilitychange', onVisChange);

    tick();

    return () => {
      disposed = true;
      running = false;
      resumeTickRef.current = null;
      document.removeEventListener('visibilitychange', onVisChange);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      syncWorldHeroRef.current = null;
      disposeHeroPawn(heroPawn);
      oceanShader.dispose();
      storyLine.dispose();
      storyLineRef.current = null;
      surfaceAtlas.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      snowGeo.dispose();
      snowMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [chaosUnlocked]);

  const heroVisualSig = useMemo(
    () =>
      [
        heroClass,
        outfitId,
        gameState.heroGender ?? 'boy',
        equipped?.weapon ? `${equipped.weapon.uid}:${equipped.weapon.templateId}:${equipped.weapon.rarity}` : '',
        equipped?.offhand ? `${equipped.offhand.uid}:${equipped.offhand.templateId}:${equipped.offhand.rarity}` : '',
        equipped?.helm ? `${equipped.helm.uid}:${equipped.helm.templateId}:${equipped.helm.rarity}` : '',
        equipped?.armor ? `${equipped.armor.uid}:${equipped.armor.templateId}:${equipped.armor.rarity}` : '',
        equipped?.boots ? `${equipped.boots.uid}:${equipped.boots.templateId}:${equipped.boots.rarity}` : '',
      ].join('|'),
    [heroClass, outfitId, gameState.heroGender, equipped]
  );

  useEffect(() => {
    syncWorldHeroRef.current?.();
  }, [heroVisualSig]);

  useEffect(() => {
    const sl = storyLineRef.current;
    if (!sl) return;
    const pel = visibleContinents.find((c) => c.id === 'water');
    const terra = visibleContinents.find((c) => c.id === 'earth');
    const air = visibleContinents.find((c) => c.id === 'air');
    const waterRecl = reclaimedContinents.includes('water');
    const earthRecl = reclaimedContinents.includes('earth');
    const airRecl = reclaimedContinents.includes('air');
    const prologueDone = waterRecl || liberatedNodes.includes('valenport_prologue');

    if (!prologueDone) {
      sl.setRoute(
        [
          [-84, 62],
          [-70, 56],
          [-58, 48],
        ],
        true,
        false,
        0x38bdf8
      );
      return;
    }

    if (!waterRecl || !terravoraUnlocked) {
      const nextIdx = PELAGOS_CAMPAIGN.findIndex(
        (st) => !liberatedNodes.includes(st.id) && !clearedOutposts.includes(st.id)
      );
      const isComplete = nextIdx === -1;
      const endIdx = isComplete ? PELAGOS_CAMPAIGN.length - 1 : nextIdx;
      const wps: Array<[number, number]> = [];
      for (let i = 0; i <= endIdx; i++) {
        const st = PELAGOS_CAMPAIGN[i];
        const found = pel?.settlements?.find((s) => s.id === st.settlementId);
        if (found) wps.push(found.position);
      }
      sl.setRoute(wps, false, isComplete, 0x38bdf8);
      return;
    }

    const terraNext = getTerraNextIndex({
      reclaimedContinents,
      liberatedNodes,
      clearedOutposts,
      minesHighestSubFloor: gameState.minesHighestSubFloor ?? 0,
    });
    const isComplete =
      earthRecl || (terraNext >= TERRAVO_CAMPAIGN.length - 1 && liberatedNodes.includes('earth_harbinger'));
    const wps: Array<[number, number]> = [[138, 92]];
    for (let i = 0; i <= terraNext; i++) {
      const st = TERRAVO_CAMPAIGN[i];
      const found = terra?.settlements?.find((s) => s.id === st.settlementId);
      if (found) {
        const prev = wps[wps.length - 1];
        if (!prev || prev[0] !== found.position[0] || prev[1] !== found.position[1]) {
          wps.push(found.position);
        }
      }
    }
    if (earthRecl && air) {
      const airNext = getAetherisNextIndex({
        reclaimedContinents,
        liberatedNodes,
        clearedOutposts,
      });
      const airDone =
        airRecl ||
        (airNext >= AETHERIS_CAMPAIGN.length - 1 &&
          (liberatedNodes.includes('air_harbinger') ||
            liberatedNodes.includes('fallen_aether_crown')));
      const airWps: Array<[number, number]> = [];
      for (let i = 0; i <= airNext; i++) {
        const st = AETHERIS_CAMPAIGN[i];
        const found = air.settlements?.find((s) => s.id === st.settlementId);
        if (found) {
          const prev = airWps[airWps.length - 1];
          if (!prev || prev[0] !== found.position[0] || prev[1] !== found.position[1]) {
            airWps.push(found.position);
          }
        }
      }
      sl.setRoute(airWps, false, airDone, 0x38bdf8);
      return;
    }

    sl.setRoute(wps, false, isComplete, 0xf59e0b);
  }, [
    liberatedNodes,
    clearedOutposts,
    reclaimedContinents,
    visibleContinents,
    gameState.minesHighestSubFloor,
  ]);

  const handleToggleWorldSide = (_nextSide?: 'light' | 'dark') => {
    // Upside-Down / Map Flip is disabled for Act I-II
    return;
  };

  const handleFocusPortal = () => {
    sound.playClick();
    setSelectedMercId(null);
    setSelectedPortal(true);
    setHudCollapsed(false);
    cameraTargetGoalRef.current = new THREE.Vector3(
      OCEAN_PORTAL_POS[0],
      worldSideRef.current === 'dark' ? -22 : 4,
      OCEAN_PORTAL_POS[1]
    );
    cameraDistGoalRef.current = 82;
    onPreviewRegionChange?.('chaos');
  };

  const handleSelectContinent = (c: ContinentDef) => {
    sound.playClick();
    setSelectedPortal(false);
    setSelectedMercId(null);
    setSelectedId(c.id);
    onPreviewRegionChange?.(c.id);
    const unlockedCont = isContinentUnlocked(c.id, reclaimedContinents, terravoraUnlocked);
    const hideActNodes = reclaimedContinents.includes(c.id) && !showCompletedActs;
    setSelectedSettlementId(
      unlockedCont && !hideActNodes ? c.settlements?.[0]?.id ?? null : null
    );
    cameraTargetGoalRef.current = new THREE.Vector3(
      c.position[0],
      worldSideRef.current === 'dark'
        ? -22
        : c.id === 'air'
        ? getContinentAnchorY(c, chaosUnlocked) * 0.7
        : 0,
      c.position[1]
    );
    cameraDistGoalRef.current =
      c.id === 'fire' ? 195 : c.id === 'air' || c.id === 'earth' ? 120 : c.id === 'light_center' ? 130 : 72;
  };

  const handleSelectSettlement = (c: ContinentDef, s: SettlementDef) => {
    if (!isContinentUnlocked(c.id, reclaimedContinents, terravoraUnlocked)) {
      handleSelectContinent(c);
      return;
    }
    sound.playClick();
    setSelectedPortal(false);
    setSelectedMercId(null);
    setSelectedId(c.id);
    onPreviewRegionChange?.(c.id);
    setSelectedSettlementId(s.id);
    setOverlayPanel('none');
    setHudCollapsed(false);
    cameraTargetGoalRef.current = new THREE.Vector3(
      s.position[0],
      s.elevationY ?? 0,
      s.position[1]
    );
    cameraDistGoalRef.current =
      s.tier === 'dungeon' || s.tier === 'tower' || s.tier === 'lore' || s.tier === 'megacamp'
        ? 52
        : s.tier === 'settlement' ||
          s.tier === 'outpost' ||
          s.tier === 'shrine' ||
          s.tier === 'wreck'
        ? 40
        : 50;
  };

  const handleTravel = () => {
    if (isAtSelected || !selectedContinentUnlocked) return;
    sound.playSkill('light');
    onTravelToContinent(selectedContinent.id);
  };

  const isWaterReclaimed = reclaimedContinents.includes('water');
  const isEarthReclaimed = reclaimedContinents.includes('earth');
  const isAirReclaimed = reclaimedContinents.includes('air');
  const prologueCleared = isWaterReclaimed || liberatedNodes.includes('valenport_prologue');

  const pelNextIdx = useMemo(
    () =>
      getPelagosNextIndex({
        reclaimedContinents,
        liberatedNodes,
        clearedOutposts,
      }),
    [reclaimedContinents, liberatedNodes, clearedOutposts]
  );

  const terraNextIdx = useMemo(
    () =>
      getTerraNextIndex({
        reclaimedContinents,
        liberatedNodes,
        clearedOutposts,
        minesHighestSubFloor: gameState.minesHighestSubFloor ?? 0,
      }),
    [reclaimedContinents, liberatedNodes, clearedOutposts, gameState.minesHighestSubFloor]
  );

  const groupedSettlements = useMemo(() => {
    const raw = selectedContinent.settlements ?? [];
    const progress = {
      reclaimedContinents,
      liberatedNodes,
      clearedOutposts,
      minesHighestSubFloor: gameState.minesHighestSubFloor ?? 0,
      terravoraUnlocked,
    };
    const visible = raw.filter(
      (s) => !isSettlementShrouded(selectedContinent.id, s.id, pelNextIdx, terraNextIdx, progress)
    );
    return {
      main: visible.filter(
        (s) =>
          s.tier === 'capital' ||
          s.tier === 'city' ||
          s.tier === 'dungeon' ||
          s.tier === 'tower' ||
          s.tier === 'lore'
      ),
      camps: visible.filter((s) => s.tier === 'outpost' || s.tier === 'megacamp'),
      towns: visible.filter((s) => s.tier === 'settlement'),
      sites: visible.filter((s) => s.tier === 'shrine' || s.tier === 'wreck' || s.tier === 'cove'),
      shroudedCount: raw.length - visible.length,
    };
  }, [
    selectedContinent,
    reclaimedContinents,
    liberatedNodes,
    clearedOutposts,
    gameState.minesHighestSubFloor,
    pelNextIdx,
    terraNextIdx,
  ]);

  const isSettlementLiberated = (s: SettlementDef, ownerContinentId = selectedContinent.id) => {
    if (s.tier === 'megacamp') {
      return isMegaCampPermanentlyCleared(s.id, gameState);
    }
    const ownerReclaimed = reclaimedContinents.includes(ownerContinentId);
    return (
      !capturedNodeIds.includes(s.id) &&
      (!s.occupiedByDarkness ||
        ownerReclaimed ||
        liberatedNodes.includes(s.id) ||
        clearedOutposts.includes(s.id))
    );
  };

  const isCampaignStepDone = (step: PelagosCampaignStep) =>
    !capturedNodeIds.includes(step.settlementId) &&
    (isWaterReclaimed ||
      liberatedNodes.includes(step.id) ||
      clearedOutposts.includes(step.id));

  const activeCampaignStep = useMemo(() => {
    return PELAGOS_CAMPAIGN.find((st) => !isCampaignStepDone(st)) ?? null;
  }, [isWaterReclaimed, liberatedNodes, clearedOutposts, capturedNodeIds]);

  const isTerraStepDone = (step: PelagosCampaignStep) => {
    if (isEarthReclaimed) return true;
    if (step.id === 'earth_harbinger') {
      return liberatedNodes.includes('split_mesa_crag') || liberatedNodes.includes('earth_harbinger');
    }
    return liberatedNodes.includes(step.id) || clearedOutposts.includes(step.id);
  };

  const activeTerraStep = useMemo(() => {
    return TERRAVO_CAMPAIGN.find((st) => !isTerraStepDone(st)) ?? null;
  }, [isEarthReclaimed, liberatedNodes, clearedOutposts, gameState.minesHighestSubFloor]);

  const isAetherisStepDone = (step: PelagosCampaignStep) => {
    if (isAirReclaimed) return true;
    if (step.id === 'fallen_aether_crown') {
      return (
        liberatedNodes.includes('fallen_aether_crown') ||
        liberatedNodes.includes('air_harbinger')
      );
    }
    return (
      liberatedNodes.includes(step.id) ||
      liberatedNodes.includes(step.settlementId) ||
      clearedOutposts.includes(step.id)
    );
  };

  const activeAetherisStep = useMemo(() => {
    return AETHERIS_CAMPAIGN.find((st) => !isAetherisStepDone(st)) ?? null;
  }, [isAirReclaimed, liberatedNodes, clearedOutposts]);

  useEffect(() => {
    if (!focusedTownId) return;
    if (focusedTownId === 'central_ocean_portal') {
      setSelectedMercId(null);
      setSelectedPortal(true);
      setOverlayPanel('none');
      setHudCollapsed(false);
      cameraTargetGoalRef.current = new THREE.Vector3(
        OCEAN_PORTAL_POS[0],
        worldSideRef.current === 'dark' ? -22 : 6,
        OCEAN_PORTAL_POS[1]
      );
      cameraDistGoalRef.current = 82;
      onClearFocusedTown?.();
      return;
    }
    let matched = false;
    for (const c of visibleContinents) {
      const found = c.settlements?.find((s) => s.id === focusedTownId);
      if (found) {
        setSelectedMercId(null);
        setSelectedId(c.id);
        setSelectedSettlementId(found.id);
        setViewerSettlementId(found.id);
        setOverlayPanel('none');
        setHudCollapsed(false);
        cameraTargetGoalRef.current = new THREE.Vector3(
          found.position[0],
          getSettlementAnchorY(found, stateRef.current.chaosUnlocked),
          found.position[1]
        );
        cameraDistGoalRef.current = 44;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const cont = visibleContinents.find((c) => c.id === focusedTownId);
      if (cont) {
        setSelectedMercId(null);
        setSelectedId(cont.id);
        setSelectedSettlementId(null);
        setViewerSettlementId(null);
        setOverlayPanel('none');
        setHudCollapsed(false);
        cameraTargetGoalRef.current = new THREE.Vector3(
          cont.position[0],
          cont.id === 'air' ? getContinentAnchorY(cont, stateRef.current.chaosUnlocked) * 0.7 : 0,
          cont.position[1]
        );
        cameraDistGoalRef.current = cont.id === 'air' || cont.id === 'earth' ? 110 : 58;
      }
    }
    onClearFocusedTown?.();
  }, [focusedTownId, visibleContinents, onClearFocusedTown]);

  useEffect(() => {
    if (!trackedMercenaryId) return;
    if ((gameState.defeatedMercenaries ?? []).includes(trackedMercenaryId)) {
      onClearTrackedMercenary?.();
      return;
    }
    const tracker = activeMercsRef.current.find((t) => t.id === trackedMercenaryId);
    const def = getMercenaryById(trackedMercenaryId);
    const coords = tracker
      ? [tracker.x, tracker.z]
      : def
      ? getSettlementCoords(def.patrolNodes[0] ?? 'valenport', 'water')
      : null;
    if (coords) {
      setSelectedId(tracker?.continentId ?? 'water');
      setSelectedMercId(trackedMercenaryId);
      setOverlayPanel('none');
      setHudCollapsed(false);
      cameraTargetGoalRef.current = new THREE.Vector3(coords[0], 0, coords[1]);
      cameraDistGoalRef.current = 42;
      onDiscoverMercenary?.(trackedMercenaryId);
    }
    onClearTrackedMercenary?.();
  }, [trackedMercenaryId, gameState.defeatedMercenaries, onClearTrackedMercenary, onDiscoverMercenary]);

  useEffect(() => {
    if (selectedMercId && (gameState.defeatedMercenaries ?? []).includes(selectedMercId)) {
      setSelectedMercId(null);
    }
  }, [selectedMercId, gameState.defeatedMercenaries]);

  const selectedMercDef = selectedMercId ? getMercenaryById(selectedMercId) ?? null : null;
  const selectedMercTracker = selectedMercId
    ? activeMercTrackers.find((t) => t.id === selectedMercId) ?? null
    : null;
  const selectedCorps = selectedCorpsId
    ? armyCorpsList.find((c) => c.id === selectedCorpsId) ?? null
    : null;

  const activeThreats = Object.values(townThreats);
  const viewerTarget = useMemo(() => {
    if (!viewerSettlementId) return null;
    for (const c of visibleContinents) {
      const s = c.settlements?.find((x) => x.id === viewerSettlementId);
      if (s) return { continent: c, settlement: s };
    }
    return null;
  }, [viewerSettlementId, visibleContinents]);

  const targetContinentDef =
    selectedContinent.id === 'earth'
      ? visibleContinents.find((c) => c.id === 'earth')
      : visibleContinents.find((c) => c.id === 'water');
  const targetContinentId = selectedContinent.id === 'earth' ? 'earth' : 'water';
  const liberatableZones =
    targetContinentDef?.settlements?.filter((s) => s.occupiedByDarkness && s.tier !== 'megacamp') ??
    [];
  const liberatedCount = liberatableZones.filter((s) =>
    isSettlementLiberated(s, targetContinentId)
  ).length;
  const totalLiberatable = liberatableZones.length || (targetContinentId === 'earth' ? 14 : 15);
  const liberationPct = Math.round((liberatedCount / totalLiberatable) * 100);

  // Resolve boss visual info for the selected spot (portrait + icon + short name)
  const activeBossInfo = useMemo(() => {
    if (!selectedContinentUnlocked) {
      return null;
    }
    if (selectedSettlement?.id === 'valenport' && !prologueCleared) {
      return {
        bossId: 'valenport_prologue',
        name: 'The Siegebreaker',
        cp: 2800,
        level: 10,
      };
    }
    if (selectedSettlement?.bossName) {
      const free =
        selectedSettlement.tier !== 'megacamp' &&
        (!selectedSettlement.occupiedByDarkness ||
          reclaimedContinents.includes(selectedContinent.id) ||
          liberatedNodes.includes(selectedSettlement.id) ||
          clearedOutposts.includes(selectedSettlement.id));
      if (free && selectedSettlement.tier !== 'capital' && selectedSettlement.tier !== 'cove') {
        return null;
      }
      const cp = selectedSettlement.recommendedCp ?? 5000;
      return {
        bossId: selectedSettlement.id,
        name: getBossShortName(selectedSettlement.bossName),
        cp,
        level: selectedSettlement.enemyLevel ?? inferEnemyLevelFromPower(cp),
      };
    }
    if (!selectedSettlement || selectedSettlement.id === 'valenport') {
      return {
        bossId: selectedContinent.id,
        name: getBossShortName(selectedContinent.harbingerName),
        cp: selectedContinent.recommendedCp,
        level:
          selectedContinent.enemyLevel ??
          inferEnemyLevelFromPower(selectedContinent.recommendedCp),
      };
    }
    return null;
  }, [
    selectedContinent,
    selectedContinentUnlocked,
    selectedSettlement,
    prologueCleared,
    reclaimedContinents,
    liberatedNodes,
    clearedOutposts,
  ]);

  return (
    <div
      className={`relative bg-[#0B1324] border-2 border-[#0B0E14] overflow-hidden select-none ${
        isExpanded
          ? 'fixed inset-0 z-50 rounded-none'
          : 'rounded-2xl pixel-panel flex-1 min-h-[260px] h-full'
      }`}
    >
      <div
        ref={mountRef}
        className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Floating Continent Name + Minimal Icon-First 3D Map Pins */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {visibleContinents.map((c) => {
          const isSel = selectedId === c.id;
          const isHere = currentContinentId === c.id;
          const isContUnlocked = isContinentUnlocked(c.id, reclaimedContinents, terravoraUnlocked);
          return (
            <React.Fragment key={c.id}>
              <div
                ref={(el) => {
                  labelsRef.current[c.id] = el;
                }}
                style={{ opacity: 0 }}
                className="absolute top-0 left-0 transition-opacity duration-150"
              >
                <button
                  type="button"
                  onClick={() => handleSelectContinent(c)}
                  className="px-2 py-0.5 whitespace-nowrap group flex flex-col items-center"
                >
                  <div
                    className={`text-[11px] sm:text-xs font-extrabold font-pixel tracking-[0.22em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] transition-colors flex items-center gap-1 ${
                      !isContUnlocked
                        ? 'text-slate-300/80 group-hover:text-white'
                        : isSel
                        ? 'text-[#FEF08A]'
                        : 'text-slate-100/85 group-hover:text-white'
                    }`}
                  >
                    {!isContUnlocked && <Lock className="w-3 h-3 text-slate-300 shrink-0" />}
                    <span>{c.name}</span>
                    {isHere ? ' ★' : ''}
                  </div>
                  <div
                    className={`mt-0.5 text-[9px] font-bold font-pixel tracking-[0.2em] uppercase drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] transition-colors ${
                      !isContUnlocked
                        ? 'text-slate-400'
                        : isSel
                        ? 'text-[#FDE047]/90'
                        : 'text-sky-200/75 group-hover:text-sky-100'
                    }`}
                  >
                    {!isContUnlocked
                      ? 'Shrouded'
                      : c.id === 'water'
                      ? reclaimedContinents.includes('water')
                        ? 'Reclaimed'
                        : prologueCleared
                        ? 'Pelagos'
                        : 'Valenport Siege'
                      : c.id === 'earth'
                      ? reclaimedContinents.includes('earth')
                        ? 'Reclaimed'
                        : 'Terravora'
                      : c.id === 'air'
                      ? reclaimedContinents.includes('air')
                        ? 'Reclaimed'
                        : 'Aetheris'
                      : reclaimedContinents.includes(c.id)
                      ? 'Reclaimed'
                      : 'Frontier'}
                  </div>
                </button>
              </div>

              {c.settlements?.map((s) => {
                const isSelS = selectedId === c.id && selectedSettlementId === s.id;
                const isHiddenCompletedLoc = isCompletedActLocationHidden(
                  c.id,
                  s,
                  showCompletedActs,
                  reclaimedContinents,
                  townThreats,
                  gameState
                );
                const isAwakened = s.tier === 'shrine' && activatedShrines.includes(s.id);
                const isFreeNode = isSettlementLiberated(s, c.id);
                const isOccupied = Boolean(s.occupiedByDarkness && !isFreeNode);
                const isLiberated = Boolean(s.occupiedByDarkness && isFreeNode);
                const isMegaPerm = s.tier === 'megacamp' && isFreeNode;
                const isMegaSuppressed =
                  s.tier === 'megacamp' && (isMegaPerm || suppressedCampIds.includes(s.id));
                const isLoreDiscovered = s.tier === 'lore' && discoveredLore.includes(s.id);
                const isPoiTier =
                  s.tier === 'shrine' ||
                  s.tier === 'wreck' ||
                  s.tier === 'cove' ||
                  s.tier === 'lore' ||
                  s.tier === 'dungeon' ||
                  s.tier === 'tower' ||
                  s.id === 'terrav_mines';
                const poiGate = isPoiTier
                  ? getPoiAccessGate(s.id, {
                      reclaimedContinents,
                      liberatedNodes,
                      clearedOutposts,
                      minesHighestSubFloor: gameState.minesHighestSubFloor,
                    })
                  : null;
                const isPoiLocked = Boolean(poiGate && !poiGate.unlocked);
                const isStoryTarget =
                  (c.id === 'water' && activeCampaignStep?.settlementId === s.id) ||
                  (c.id === 'earth' && isWaterReclaimed && activeTerraStep?.settlementId === s.id) ||
                  (c.id === 'air' && aetherisUnlocked && activeAetherisStep?.settlementId === s.id);
                const sThreat = townThreats[s.id];
                const isCapturedTown = sThreat?.status === 'captured';
                const isRaidedTown = sThreat?.status === 'raid';
                const wreckCooldownLeft =
                  s.tier === 'wreck' && salvagedNodes[s.id]
                    ? Math.max(0, Math.ceil((WRECK_COOLDOWN_MS - (nowMs - salvagedNodes[s.id])) / 1000))
                    : 0;
                const isCompactPin =
                  s.tier === 'settlement' || s.tier === 'shrine' || s.tier === 'wreck';
                const matchesPinFilter =
                  isSelS ||
                  mapFilter === 'all' ||
                  (mapFilter === 'threats' &&
                    (isOccupied ||
                      isCapturedTown ||
                      isRaidedTown ||
                      Boolean(sThreat) ||
                      (s.tier === 'megacamp' && !isMegaPerm))) ||
                  (mapFilter === 'bosses' &&
                    (Boolean(s.bossName) ||
                      s.tier === 'megacamp' ||
                      s.tier === 'outpost' ||
                      s.tier === 'city' ||
                      s.tier === 'monolith' ||
                      (s.tier === 'capital' && Boolean(s.occupiedByDarkness)))) ||
                  (mapFilter === 'dungeons' &&
                    (s.tier === 'dungeon' || s.tier === 'tower' || s.tier === 'lore' || s.tier === 'cove'));
                return (
                  <div
                    key={s.id}
                    ref={(el) => {
                      settlementLabelsRef.current[s.id] = el;
                    }}
                    style={{ opacity: 0 }}
                    className={`absolute top-0 left-0 transition-opacity duration-150 ${
                      !matchesPinFilter || isHiddenCompletedLoc ? 'hidden' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectSettlement(c, s)}
                      className={`whitespace-nowrap flex items-center gap-1 transition-transform hover:scale-105 ${
                        isCapturedTown
                          ? 'ring-2 ring-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.65)]'
                          : isRaidedTown
                          ? 'ring-2 ring-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.55)]'
                          : isStoryTarget
                          ? 'ring-2 ring-amber-300/85 shadow-[0_0_10px_rgba(253,224,71,0.45)]'
                          : ''
                      } ${
                        s.tier === 'capital'
                          ? `px-2 py-0.5 rounded-sm border-2 shadow-lg text-[10px] font-extrabold font-pixel ${
                              isSelS
                                ? 'bg-[#101A2B] border-[#FEF08A] text-[#FEF08A] scale-105'
                                : 'bg-[#0F1826]/95 border-[#FEF08A]/75 text-[#FEF08A]'
                            }`
                          : s.tier === 'dungeon' || s.tier === 'lore'
                          ? `px-1.5 py-0.5 rounded-sm border shadow-lg text-[10px] font-extrabold font-pixel ${
                              isSelS
                                ? 'bg-[#0F1B2E] border-cyan-300 text-cyan-100 scale-105'
                                : isOccupied
                                ? 'bg-[#1B1020]/92 border-rose-500/80 text-rose-100'
                                : 'bg-[#0F1B2E]/92 border-cyan-500/70 text-cyan-200'
                            }`
                          : s.tier === 'megacamp'
                          ? `px-2 py-0.5 rounded-sm border-2 shadow-lg text-[10px] font-extrabold font-pixel ${
                              isMegaSuppressed
                                ? 'bg-[#0E1E1A]/95 border-emerald-500/80 text-emerald-200'
                                : s.megacampFaction === 'bandits'
                                ? isSelS
                                  ? 'bg-[#28140E] border-amber-300 text-amber-100 scale-105'
                                  : 'bg-[#22110C]/95 border-orange-500/85 text-orange-200'
                                : isSelS
                                ? 'bg-[#1E1030] border-fuchsia-300 text-fuchsia-100 scale-105'
                                : 'bg-[#190D29]/95 border-purple-500/85 text-purple-200'
                            }`
                          : s.tier === 'outpost'
                          ? `px-1.5 py-0.5 rounded-sm border shadow-md text-[9px] font-bold font-pixel ${
                              isLiberated
                                ? isSelS
                                  ? 'bg-[#10141C] border-[#B9D86A] text-[#B9D86A]'
                                  : 'bg-[#10141C]/88 border-emerald-600/70 text-emerald-300'
                                : isSelS
                                ? 'bg-[#1D1128] border-fuchsia-300 text-fuchsia-100 scale-105'
                                : 'bg-[#1D1128]/92 border-fuchsia-500/75 text-fuchsia-200'
                            }`
                          : isCompactPin
                          ? `px-1.5 py-0.5 rounded-sm border text-[9px] font-semibold ${
                              isSelS
                                ? 'bg-[#10141C] border-[#FEF08A] text-[#FEF08A]'
                                : isOccupied || isCapturedTown
                                ? 'bg-[#1C0F16]/90 border-rose-500/70 text-rose-200'
                                : isLiberated || isAwakened
                                ? 'bg-[#0F1E1A]/90 border-emerald-500/70 text-emerald-300'
                                : wreckCooldownLeft > 0
                                ? 'bg-[#10141C]/85 border-slate-800 text-slate-500'
                                : 'bg-[#10141C]/85 border-slate-700/80 text-slate-300'
                            }`
                          : `px-1.5 py-0.5 rounded-sm border shadow-md text-[10px] font-bold font-pixel ${
                              isSelS
                                ? 'bg-[#10141C] border-[#FEF08A] text-white scale-105'
                                : isOccupied || isCapturedTown
                                ? 'bg-[#1D0F18]/92 border-rose-500/80 text-rose-100'
                                : isLiberated
                                ? 'bg-[#0F1E1A]/92 border-emerald-500/75 text-emerald-200'
                                : 'bg-[#10141C]/90 border-slate-700/90 text-slate-100'
                            }`
                      }`}
                    >
                      {sThreat ? (
                        <FactionThreatLogo factionId={sThreat.factionId} size={14} />
                      ) : (
                        renderTierIcon(
                          s.tier,
                          `w-3 h-3 shrink-0 ${
                            s.tier === 'capital'
                              ? 'text-[#FEF08A]'
                              : s.tier === 'megacamp'
                              ? isMegaSuppressed
                                ? 'text-emerald-400'
                                : s.megacampFaction === 'bandits'
                                ? 'text-orange-400'
                                : 'text-purple-400'
                              : isOccupied && s.tier !== 'outpost'
                              ? 'text-rose-400'
                              : isLiberated
                              ? 'text-emerald-400'
                              : s.tier === 'city'
                              ? 'text-sky-300'
                              : s.tier === 'dungeon'
                              ? 'text-cyan-300'
                              : s.tier === 'lore'
                              ? isLoreDiscovered
                                ? 'text-emerald-300'
                                : 'text-sky-300'
                              : s.tier === 'outpost'
                              ? 'text-fuchsia-400'
                              : s.tier === 'shrine'
                              ? isAwakened
                                ? 'text-emerald-400'
                                : 'text-sky-300'
                              : s.tier === 'wreck'
                              ? 'text-amber-300'
                              : s.tier === 'cove'
                              ? 'text-pink-300'
                              : 'text-slate-300'
                          }`,
                          smugglerUnlocked
                        )
                      )}
                      <span>{s.name}</span>
                      {s.tier === 'megacamp' && (
                        <span
                          className={`ml-0.5 px-1 rounded text-[8px] font-extrabold ${
                            isMegaPerm
                              ? 'bg-emerald-400 text-[#0B0E14]'
                              : isMegaSuppressed
                              ? 'bg-emerald-500 text-[#0B0E14]'
                              : s.megacampFaction === 'bandits'
                              ? 'bg-orange-500 text-white'
                              : 'bg-purple-600 text-white'
                          }`}
                        >
                          {isMegaPerm ? 'FREE' : isMegaSuppressed ? 'SUPP' : 'HQ'}
                        </span>
                      )}
                      {s.tier === 'capital' && !sThreat && (
                        <Shield className="w-2.5 h-2.5 text-[#FEF08A] shrink-0" />
                      )}
                      {(isOccupied || isCapturedTown) &&
                        s.tier !== 'outpost' &&
                        s.tier !== 'megacamp' && (
                        <Skull className="w-2.5 h-2.5 text-rose-400 shrink-0" />
                      )}
                      {(isAwakened || isLiberated || isLoreDiscovered) &&
                        s.tier !== 'megacamp' &&
                        !sThreat && (
                        <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                      )}
                      {isPoiLocked && (
                        <Lock className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                      )}
                      {sThreat && (
                        <span className="ml-0.5 px-1 rounded bg-rose-500 text-white text-[8px] font-extrabold">
                          {isCapturedTown ? 'CAPT' : 'RAID'}
                        </span>
                      )}
                      {s.isOptionalBranch && s.branchLabel && (
                        <span className="ml-0.5 px-1 rounded bg-orange-500/90 text-[#0B0E14] text-[8px] font-extrabold tracking-wide">
                          {s.branchLabel}
                        </span>
                      )}
                      {isStoryTarget && !sThreat && (
                        <span className="ml-0.5 px-1 rounded bg-amber-300 text-[#0B0E14] text-[8px] font-extrabold tracking-wide">
                          {activeCampaignStep?.orderLabel === 'PROLOGUE' ? 'SIEGE' : 'NEXT'}
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </React.Fragment>
          );
        })}

        {/* Floating Human Mercenary Logos (1-5 active hunters patrolling or hunting across Astralis) */}
        {activeMercTrackers
          .filter((tracker) => !(gameState.defeatedMercenaries ?? []).includes(tracker.id))
          .map((tracker) => {
          const merc = getMercenaryById(tracker.id);
          if (!merc) return null;
          const isDisc = isMercenaryRevealed(merc, gameState);
          const isSelM = selectedMercId === merc.id;
          const sealShort =
            merc.sealId === 'copper_1'
              ? 'C-I'
              : merc.sealId === 'copper_2'
              ? 'C-II'
              : merc.sealId === 'copper_3'
              ? 'C-III'
              : merc.sealId === 'iron_1'
              ? 'I-I'
              : merc.sealId === 'iron_2'
              ? 'I-II'
              : 'I-III';
          return (
            <div
              key={`merc_${tracker.id}`}
              ref={(el) => {
                mercenaryLabelsRef.current[tracker.id] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 transition-opacity duration-150"
            >
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedPortal(false);
                  setSelectedId(tracker.continentId);
                  setSelectedMercId(merc.id);
                  setOverlayPanel('none');
                  setHudCollapsed(false);
                  onDiscoverMercenary?.(merc.id);
                  cameraTargetGoalRef.current = new THREE.Vector3(tracker.x, 0, tracker.z);
                  cameraDistGoalRef.current = 42;
                }}
                className={`group flex flex-col items-center gap-0.5 transition-transform hover:scale-110 ${
                  isSelM ? 'scale-110' : ''
                }`}
                title={
                  isDisc
                    ? `${merc.name} (${merc.title}) · Lv.${merc.enemyLevel} · ${formatCompact(
                        merc.recommendedCp
                      )} Power`
                    : 'Unidentified Human Mercenary'
                }
              >
                <div
                  className={`rounded-full p-0.5 ${
                    isSelM
                      ? 'ring-2 ring-[#FEF08A] bg-[#0B0E14]/90 shadow-[0_0_14px_rgba(254,240,138,0.65)]'
                      : tracker.mode === 'hunting'
                      ? 'ring-2 ring-rose-500/85 bg-[#0B0E14]/90 shadow-[0_0_12px_rgba(244,63,94,0.55)]'
                      : 'bg-[#0B0E14]/85'
                  }`}
                >
                  <MercenaryLogo
                    sealId={merc.sealId}
                    weaponStyle={merc.weaponStyle}
                    crestPrimary={merc.crestPrimary}
                    crestAccent={merc.crestAccent}
                    discovered={isDisc}
                    isHunting={tracker.mode === 'hunting'}
                    defeated={(gameState.defeatedMercenaries ?? []).includes(merc.id)}
                    size={28}
                  />
                </div>
                <span
                  className={`px-1.5 py-0.5 rounded border text-[8px] font-extrabold font-pixel whitespace-nowrap shadow ${
                    tracker.mode === 'truce'
                      ? 'bg-[#102022]/95 border-cyan-500/80 text-cyan-200'
                      : tracker.mode === 'hunting'
                      ? 'bg-[#260E16]/95 border-rose-500/85 text-rose-200'
                      : 'bg-[#17140E]/95 border-amber-500/75 text-amber-200'
                  }`}
                >
                  {isDisc ? `${merc.name.split(' ')[0]} · ${sealShort}` : `? Hunter · ${sealShort}`}
                  {(tracker.alertLevel ?? 0) >= 1 && tracker.mode === 'hunting'
                    ? ` · !${tracker.alertLevel}`
                    : ''}
                </span>
              </button>
            </div>
          );
        })}

        {/* Floating 3D Pixel-Art Pins for Deployed Army Corps */}
        {armyCorpsList.map((corps, cIdx) => {
          const isSelC = selectedCorpsId === corps.id;
          const roleMeta = ARMY_CORPS_ROLE_META[corps.role];
          const count = getCorpsTroopCount(corps);
          return (
            <div
              key={`corps_${corps.id}`}
              ref={(el) => {
                corpsLabelsRef.current[corps.id] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 transition-opacity duration-150"
            >
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSelectedPortal(false);
                  setSelectedMercId(null);
                  setSelectedCorpsId(corps.id);
                  setSelectedId(corps.continentId === 'earth' ? 'earth' : 'water');
                  setOverlayPanel('none');
                  setHudCollapsed(false);
                  let fx = 0;
                  let fz = 0;
                  let ok = false;
                  if (corps.role === 'garrison' && corps.targetSettlementId) {
                    for (const cont of visibleContinents) {
                      const st = cont.settlements?.find((x) => x.id === corps.targetSettlementId);
                      if (st) {
                        fx = st.position[0];
                        fz = st.position[1];
                        ok = true;
                        break;
                      }
                    }
                  }
                  if (!ok) {
                    const cont = visibleContinents.find(
                      (c) => c.id === (corps.continentId === 'earth' ? 'earth' : 'water')
                    );
                    if (cont) {
                      const angle = performance.now() * 0.00016 + cIdx * 1.38;
                      const rx = corps.role === 'scavenge' ? 40 : 28;
                      const rz = corps.role === 'scavenge' ? 28 : 20;
                      fx = cont.position[0] + Math.cos(angle) * rx;
                      fz = cont.position[1] + Math.sin(angle * 0.9) * rz;
                      ok = true;
                    }
                  }
                  if (ok) {
                    cameraTargetGoalRef.current = new THREE.Vector3(fx, 0, fz);
                    cameraDistGoalRef.current = 46;
                  }
                }}
                className={`group flex flex-col items-center gap-0.5 transition-transform hover:scale-110 ${
                  isSelC ? 'scale-110' : ''
                }`}
                title={`${corps.name} · ${roleMeta.label} · ${count}/${CORPS_MAX_TROOPS} Troops · ${getCorpsPower(corps)} PWR`}
              >
                <div
                  className={`rounded-md p-0.5 bg-[#0B0E14]/92 ${
                    isSelC
                      ? 'ring-2 ring-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.65)]'
                      : 'ring-1 ring-slate-600/80 shadow-md'
                  }`}
                >
                  <ArmyCorpsLogo
                    emblemColor={corps.emblemColor}
                    emblemShape={corps.emblemShape}
                    tier={corps.tier}
                    role={corps.role}
                    size={28}
                    showTier
                  />
                </div>
                <span
                  className="px-1.5 py-0.5 rounded border text-[8px] font-extrabold font-pixel whitespace-nowrap shadow bg-[#0E131D]/95"
                  style={{ borderColor: roleMeta.accent, color: roleMeta.accent }}
                >
                  {corps.shortLabel} · {roleMeta.shortLabel}
                </span>
              </button>
            </div>
          );
        })}

        {/* Always-Visible Floating 3D Pin for the Central Ocean Breach Portal */}
        <div
          ref={portalLabelRef}
          style={{ opacity: 0 }}
          className="absolute top-0 left-0 transition-opacity duration-150"
        >
          <button
            type="button"
            onClick={handleFocusPortal}
            className={`px-2.5 py-1 rounded-xl border-2 flex items-center gap-1.5 transition-transform hover:scale-105 ${
              abyssalMawErratic
                ? selectedPortal
                  ? 'bg-[#350A28] border-rose-400 text-rose-100 shadow-[0_0_22px_rgba(244,63,94,0.8)] animate-pulse'
                  : 'bg-[#250821]/95 border-rose-500 text-rose-100 shadow-[0_0_18px_rgba(232,121,249,0.75)]'
                : selectedPortal
                ? 'bg-[#2A0E38] border-[#FEF08A] text-fuchsia-100 shadow-[0_0_16px_rgba(217,70,239,0.55)]'
                : 'bg-[#170922]/95 border-fuchsia-500 text-fuchsia-200 shadow-[0_0_16px_rgba(217,70,239,0.55)]'
            }`}
          >
            <PixelGalaxyIcon size={18} />
            <div className="text-left leading-tight">
              <div className="text-[10px] font-extrabold font-pixel tracking-wider text-rose-200 flex items-center gap-1">
                <span>THE UMBRAL MAELSTROM</span>
                {abyssalMawErratic && (
                  <span className="px-1 py-0.2 rounded bg-rose-500 text-[#0B0E14] text-[8px] font-extrabold">
                    ERRATIC
                  </span>
                )}
              </div>
              <div className="text-[8px] font-bold text-fuchsia-300/90">
                {abyssalMawErratic
                  ? "10 Waves · Nyxor’s Proxies · Lv.76–92 · 750K–1.5M"
                  : 'Ocean Breach · Darkness Incursion'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Top-Left Compact Status + World Level Tier + Pelagos Liberation + Threat Alerts */}
      <div className="absolute top-2 left-2 z-20 flex flex-col gap-1.5 max-w-[215px] sm:max-w-[280px] max-h-[42%] overflow-y-auto no-scrollbar">
        <WorldLevelBadge
          heroLevel={gameState.level ?? 1}
          worldLevelOffset={gameState.worldLevelOffset ?? 0}
          onToggleWorldLevel={onToggleWorldLevel}
        />
        {/* Mobile collapsed summary pill (auto-only on phones/compact screens; zero desktop effect) */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setMobileRegionOpen((v) => !v);
          }}
          className="lg:hidden px-2 py-1 rounded-lg bg-[#10141C]/92 border-2 border-[#0B0E14] text-white shadow-md flex items-center gap-1.5 max-w-full"
        >
          <Compass className="w-3 h-3 text-[#B9D86A] shrink-0" />
          <span className="text-[10px] font-extrabold font-pixel truncate">
            {selectedContinent.name}
          </span>
          {(selectedContinent.id === 'water' || (selectedContinent.id === 'earth' && selectedContinentUnlocked)) && (
            <span className="text-[9px] font-mono-num text-[#B9D86A] shrink-0">
              {liberationPct}%
            </span>
          )}
          {mobileRegionOpen ? (
            <ChevronUp className="w-3 h-3 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
          )}
        </button>

        <div className={`${mobileRegionOpen ? 'flex' : 'hidden'} lg:flex px-2.5 py-1.5 sm:py-2 rounded-xl bg-[#10141C]/92 border-2 border-[#0B0E14] text-white shadow-md flex-col gap-1`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Compass className="w-3.5 h-3.5 text-[#B9D86A] shrink-0" />
              <span className="text-[11px] sm:text-xs font-extrabold font-pixel truncate">
                {WORLD_NAME} · {selectedContinent.name}
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono-num text-slate-300 border-l border-slate-700/80 pl-2">
              <span className="flex items-center gap-0.5" title="Darkness Camps">
                <Skull className="w-3 h-3 text-fuchsia-400" />
                <span>{clearedOutposts.filter((id) => !id.startsWith('megacamp_')).length}/4</span>
              </span>
              <span className="flex items-center gap-0.5" title="Tide Shrines">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>{activatedShrines.length}/3</span>
              </span>
            </div>
          </div>

          {(selectedContinent.id === 'water' || (selectedContinent.id === 'earth' && selectedContinentUnlocked)) && (
            <div className="pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                <span className="flex items-center gap-1 text-slate-200">
                  <Shield
                    className={`w-3 h-3 ${
                      liberationPct >= 100 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  />
                  <span>Lib</span>
                </span>
                <span className="font-mono-num text-slate-300">
                  <span
                    className={
                      liberationPct >= 100
                        ? 'text-emerald-300'
                        : liberationPct >= 50
                        ? 'text-amber-300'
                        : 'text-rose-300'
                    }
                  >
                    {liberationPct}%
                  </span>{' '}
                  <span className="text-slate-500">
                    ({liberatedCount}/{totalLiberatable})
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800/90 overflow-hidden border border-slate-950">
                <div
                  className={`h-full transition-all duration-300 ${
                    liberationPct >= 100
                      ? 'bg-emerald-400'
                      : liberationPct >= 50
                      ? 'bg-amber-400'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${Math.max(liberationPct > 0 ? 4 : 0, liberationPct)}%` }}
                />
              </div>
              {selectedContinent.id === 'water' && act1FullyLiberated && (
                <div className="mt-1.5 px-2 py-1 rounded-sm bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-sky-500/20 border border-amber-300/60 text-[9px] font-extrabold text-amber-200 flex items-center justify-between gap-1">
                  <span>✦ Pelagos Liberated · Eastern Storm-Wall Weakening</span>
                  <span className="text-emerald-300 font-mono-num">+10% HP/ATK</span>
                </div>
              )}
              {isReclaimed && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowCompletedActs((v) => !v);
                  }}
                  className={`mt-1.5 w-full px-2 py-1 rounded-sm border text-[9px] font-extrabold font-pixel flex items-center justify-between gap-1.5 transition-colors ${
                    showCompletedActs
                      ? 'bg-emerald-950/75 border-emerald-500/70 text-emerald-200 hover:bg-emerald-900/70'
                      : 'bg-[#131C2E] border-slate-600 text-slate-200 hover:border-amber-400 hover:text-amber-200'
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {showCompletedActs ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>
                      {showCompletedActs ? 'Hide Completed Locations' : 'Show Completed Locations'}
                    </span>
                  </span>
                  <span className="text-[8px] opacity-80">
                    {showCompletedActs ? 'ON' : 'HIDDEN'}
                  </span>
                </button>
              )}
              {selectedContinent.id === 'earth' && (
                <div className="mt-1 text-[9px] font-bold text-amber-200/90 flex items-center justify-between gap-1 font-mono-num">
                  <span>Deep Mines: Sub-{gameState.minesHighestSubFloor ?? 0}/100</span>
                  <span>Lv. 31–75 · Max 350K</span>
                </div>
              )}
            </div>
          )}
          {selectedContinent.id !== 'water' &&
            selectedContinent.id !== 'earth' &&
            isReclaimed && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowCompletedActs((v) => !v);
                }}
                className={`mt-1 w-full px-2 py-1 rounded-sm border text-[9px] font-extrabold font-pixel flex items-center justify-between gap-1.5 transition-colors ${
                  showCompletedActs
                    ? 'bg-emerald-950/75 border-emerald-500/70 text-emerald-200'
                    : 'bg-[#131C2E] border-slate-600 text-slate-200 hover:border-amber-400'
                }`}
              >
                <span className="flex items-center gap-1">
                  {showCompletedActs ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>
                    {showCompletedActs ? 'Hide Completed Locations' : 'Show Completed Locations'}
                  </span>
                </span>
                <span className="text-[8px] opacity-80">
                  {showCompletedActs ? 'ON' : 'HIDDEN'}
                </span>
              </button>
            )}
        </div>

        {activeThreats.length > 0 && (
          <div className="px-2 py-1 rounded-xl bg-[#1A0E16]/95 border border-rose-500/60 flex items-center justify-between gap-2">
            <span className="text-[9px] font-extrabold font-pixel text-rose-300">
              {activeThreats.length} Town Threat{activeThreats.length > 1 ? 's' : ''}
            </span>
            <button
              type="button"
              onClick={() => onBulkDistribute('auto_fill')}
              className="px-2 py-0.5 rounded bg-emerald-400 hover:bg-emerald-300 text-[#0B0E14] text-[9px] font-extrabold"
            >
              Reinforce All
            </button>
          </div>
        )}

        {/* Active Multi-Faction Raid / Captured Town Alerts */}
        {activeThreats.map((threat) => {
          const faction = RAID_FACTIONS[threat.factionId];
          const townObj = visibleContinents
            .flatMap((c) => c.settlements ?? [])
            .find((s) => s.id === threat.townId);
          if (!townObj) return null;
          const campName = getCampDisplayName(
            threat.sourceCampId ?? getSourceCampForTown(threat.townId)
          );
          const hubLv = settlementLevels[threat.townId] ?? 1;
          const reqTroops =
            threat.requiredTroops ??
            getRecaptureRequiredTroops(townObj.tier, hubLv, townObj.id, threat.factionId);
          return (
            <div
              key={threat.townId}
              className="px-2 py-1 rounded-xl border-2 bg-[#160B12]/95 flex items-center justify-between gap-2 shadow-lg"
              style={{ borderColor: faction.accentHex }}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedPortal(false);
                  setSelectedId(selectedContinent.id);
                  setSelectedSettlementId(townObj.id);
                  setViewerSettlementId(townObj.id);
                  cameraTargetGoalRef.current = new THREE.Vector3(
                    townObj.position[0],
                    getSettlementAnchorY(townObj, stateRef.current.chaosUnlocked),
                    townObj.position[1]
                  );
                  cameraDistGoalRef.current = 42;
                }}
                className="flex items-center gap-2 min-w-0 text-left hover:brightness-110 transition flex-1"
              >
                <FactionThreatLogo factionId={threat.factionId} size={22} />
                <div className="min-w-0 leading-tight">
                  <div
                    className="text-[9px] font-extrabold font-pixel truncate"
                    style={{ color: faction.accentHex }}
                  >
                    {threat.status === 'captured' ? 'CAPTURED' : 'RAID'} · {townObj.name}
                  </div>
                  <div className="text-[9px] text-slate-300 truncate">
                    {threat.status === 'captured'
                      ? `Recapture (${reqTroops} Troops) · ${campName}`
                      : `Needs ${reqTroops} Troops · ${campName}`}
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onDefendOrRecaptureTown(townObj.id)}
                className="pixel-btn shrink-0 px-2 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 border border-[#0B0E14] text-white text-[9px] font-extrabold flex items-center gap-1"
              >
                <Swords className="w-3 h-3" />
                <span>{threat.status === 'captured' ? 'Attack' : 'Defend'}</span>
              </button>
            </div>
          );
        })}

        <div className="flex items-start gap-2.5">
          {visibleContinents
            .filter(
              (c) =>
                c.id === 'water' ||
                c.id === 'earth' ||
                (c.id === 'air' && aetherisUnlocked)
            )
            .map((c) => {
              const isSelC = selectedId === c.id;
              const isHeroHere = currentContinentId === c.id;
              const isLockedC =
                c.id === 'air'
                  ? !aetherisUnlocked
                  : !isContinentUnlocked(c.id, reclaimedContinents, terravoraUnlocked);
              const activeBorder =
                c.id === 'air'
                  ? 'border-cyan-400 ring-2 ring-cyan-400/45 shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                  : c.id === 'earth'
                  ? 'border-amber-400 ring-2 ring-amber-400/45 shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                  : 'border-[#B9D86A] ring-2 ring-[#B9D86A]/45 shadow-[0_0_12px_rgba(185,216,106,0.35)]';
              return (
                <button
                  key={`jump_${c.id}`}
                  type="button"
                  onClick={() => handleSelectContinent(c)}
                  title={
                    isLockedC
                      ? `${c.name} (Veiled behind the storm-wall)`
                      : `Switch map view to ${c.name}`
                  }
                  className="group flex flex-col items-center gap-1 focus:outline-none"
                >
                  <div
                    className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border-2 transition-transform group-hover:scale-105 ${
                      isSelC
                        ? activeBorder
                        : isLockedC
                        ? 'border-slate-700 bg-[#0B0E14] opacity-80 hover:border-slate-500'
                        : 'border-slate-600 bg-[#0B0E14] hover:border-slate-300'
                    }`}
                  >
                    <ContinentPixelSprite continentId={c.id} locked={isLockedC} />
                    {isLockedC && (
                      <span className="absolute inset-0 bg-black/45 flex items-center justify-center">
                        <Lock className="w-3.5 h-3.5 text-slate-200 drop-shadow" />
                      </span>
                    )}
                    {isHeroHere && !isLockedC && (
                      <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#0B0E14]/90 border border-amber-300 text-amber-300 text-[8px] leading-none flex items-center justify-center">
                        ★
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-1.5 py-0.5 rounded-md border text-[9px] font-extrabold font-pixel leading-none transition-colors ${
                      isSelC
                        ? c.id === 'air'
                          ? 'bg-cyan-400 border-[#0B0E14] text-[#0B0E14]'
                          : c.id === 'earth'
                          ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                          : 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#10141C]/92 border-slate-700 text-slate-200 group-hover:text-white'
                    }`}
                  >
                    {c.name}
                  </span>
                </button>
              );
            })}
        </div>
      </div>

      {/* Top-Right Compact Command Dropdown + Expand */}
      <div className="absolute top-2.5 right-2.5 z-50 flex items-center gap-1.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setCommandMenuOpen((o) => !o)}
            aria-label="Open Command Menu"
            className={`pixel-btn h-9 px-3 rounded-xl border-2 text-[10px] font-extrabold font-pixel flex items-center gap-1.5 shadow-md whitespace-nowrap ${
              commandMenuOpen
                ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                : activeThreats.length > 0
                ? 'bg-[#26111B]/95 border-rose-500 text-rose-200'
                : 'bg-[#10141C]/95 border-slate-600 text-slate-100 hover:border-amber-300'
            }`}
          >
            <ListTree className="w-3.5 h-3.5" />
            <span>Command</span>
            {activeThreats.length > 0 && (
              <span className="px-1 rounded bg-rose-500 text-white text-[9px] font-mono-num">
                {activeThreats.length}
              </span>
            )}
          </button>

          {commandMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setCommandMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-[#111621] border-2 border-slate-600 shadow-2xl p-1.5 flex flex-col gap-1 z-50">
              {onOpenMercenaries && (
                <button
                  type="button"
                  onClick={() => {
                    setCommandMenuOpen(false);
                    onOpenMercenaries();
                  }}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#1A1318] hover:bg-[#261B22] border border-amber-500/40 text-amber-200 text-[10px] font-extrabold font-pixel flex items-center justify-between"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Crosshair className="w-3.5 h-3.5 text-amber-300" />
                    Mercs
                  </span>
                  <span className="font-mono-num text-rose-300">{activeMercTrackers.length}/5</span>
                </button>
              )}

              {onOpenOrder && (
                <button
                  type="button"
                  onClick={() => {
                    setCommandMenuOpen(false);
                    onOpenOrder();
                  }}
                  className="w-full px-2.5 py-2 rounded-lg bg-[#191122] hover:bg-[#241833] border border-fuchsia-500/40 text-fuchsia-200 text-[10px] font-extrabold font-pixel flex items-center gap-1.5"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-fuchsia-300" />
                  Order
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setCommandMenuOpen(false);
                  setGarrisonModalOpen(true);
                }}
                className={`w-full px-2.5 py-2 rounded-lg border text-[10px] font-extrabold font-pixel flex items-center justify-between ${
                  activeThreats.length > 0
                    ? 'bg-[#26111B] border-rose-500/60 text-rose-200'
                    : 'bg-[#161C28] hover:bg-[#1E2636] border-slate-700 text-sky-200'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  Army Corps
                </span>
                <span className="font-mono-num text-amber-300">{deployedCorpsCount}/5</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowMercenaries((v) => !v);
                }}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-[9px] font-extrabold font-pixel flex items-center justify-between ${
                  showMercenaries
                    ? 'bg-[#1A1610] border-amber-500/50 text-amber-200'
                    : 'bg-[#12161E] border-slate-700 text-slate-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {showMercenaries ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Mercs on Map
                </span>
                <span>{showMercenaries ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowArmies((v) => !v);
                }}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-[9px] font-extrabold font-pixel flex items-center justify-between ${
                  showArmies
                    ? 'bg-[#101A22] border-sky-500/50 text-sky-200'
                    : 'bg-[#12161E] border-slate-700 text-slate-400'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {showArmies ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Armies on Map
                </span>
                <span>{showArmies ? 'ON' : 'OFF'}</span>
              </button>

              {(selectedContinent.id === 'water' ||
                (selectedContinent.id === 'earth' && selectedContinentUnlocked) ||
                (selectedContinent.id === 'air' && aetherisUnlocked)) && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setCommandMenuOpen(false);
                      setOverlayPanel((cur) => (cur === 'directory' ? 'none' : 'directory'));
                    }}
                    className={`w-full px-2.5 py-2 rounded-lg border text-[10px] font-extrabold font-pixel flex items-center gap-1.5 ${
                      overlayPanel === 'directory'
                        ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#161C28] hover:bg-[#1E2636] border-slate-700 text-slate-100'
                    }`}
                  >
                    <ListTree className="w-3.5 h-3.5" />
                    Region List
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCommandMenuOpen(false);
                      setOverlayPanel((cur) => (cur === 'contracts' ? 'none' : 'contracts'));
                    }}
                    className={`w-full px-2.5 py-2 rounded-lg border text-[10px] font-extrabold font-pixel flex items-center justify-between ${
                      overlayPanel === 'contracts'
                        ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                        : 'bg-[#161C28] hover:bg-[#1E2636] border-slate-700 text-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <ScrollText className="w-3.5 h-3.5" />
                      Contracts
                    </span>
                    <span className="font-mono-num">
                      {selectedContinent.id === 'air'
                        ? `${AETHERIS_CONTRACTS.filter((c) => completedContracts.includes(c.id)).length}/${AETHERIS_CONTRACTS.length}`
                        : selectedContinent.id === 'earth'
                        ? `${TERRAVO_CONTRACTS.filter((c) => completedContracts.includes(c.id)).length}/${TERRAVO_CONTRACTS.length}`
                        : `${PELAGOS_CONTRACTS.filter((c) => completedContracts.includes(c.id)).length}/${PELAGOS_CONTRACTS.length}`}
                    </span>
                  </button>
                </>
              )}
            </div>
            </>
          )}
        </div>

        {onToggleExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={isExpanded ? 'Exit fullscreen map' : 'Expand 3D map'}
            className="pixel-btn w-9 h-9 rounded-xl bg-[#10141C]/95 border-2 border-slate-700 text-slate-200 hover:text-white flex items-center justify-center shadow-md"
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Mobile-Only Compact "Layers" Button + Popover (prevents overlapping top-left panel) */}
      <div className={`lg:hidden absolute top-13 right-2.5 ${commandMenuOpen ? 'z-10 opacity-40 pointer-events-none' : 'z-30'}`}>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setMobileFiltersOpen((v) => !v);
          }}
          className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold font-pixel shadow-lg flex items-center gap-1 ${
            mobileFiltersOpen || mapFilter !== 'all' || !showMercenaries || !showArmies
              ? 'bg-[#B9D86A] border-[#0B0E14] text-[#0B0E14]'
              : 'bg-[#10141C]/92 border-slate-700 text-slate-200'
          }`}
        >
          <Layers className="w-3 h-3" />
          <span>Layers</span>
        </button>
        {mobileFiltersOpen && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setMobileFiltersOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute right-0 mt-1.5 w-44 rounded-xl bg-[#111621] border-2 border-slate-600 shadow-2xl p-1.5 flex flex-col gap-1 z-40">
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'threats', label: 'Threats' },
                    { id: 'bosses', label: 'Bosses' },
                    { id: 'dungeons', label: 'Dungeons' },
                  ] as Array<{ id: MapPinFilter; label: string }>
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setMapFilter(chip.id);
                    }}
                    className={`px-2 py-1 rounded-md text-[9px] font-extrabold font-pixel ${
                      mapFilter === chip.id
                        ? chip.id === 'threats'
                          ? 'bg-rose-500 text-white'
                          : chip.id === 'dungeons'
                          ? 'bg-cyan-400 text-[#0B0E14]'
                          : 'bg-[#B9D86A] text-[#0B0E14]'
                        : 'bg-[#161C28] text-slate-300'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
              <div className="border-t border-slate-800 pt-1 flex flex-col gap-1">
                {reclaimedContinents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setShowCompletedActs((v) => !v);
                    }}
                    className={`w-full px-2 py-1 rounded-md border text-[9px] font-extrabold font-pixel flex items-center justify-between ${
                      showCompletedActs
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-[#151D2C] border-slate-700 text-slate-300'
                    }`}
                  >
                    <span>Completed Acts</span>
                    <span>{showCompletedActs ? 'ON' : 'OFF'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowMercenaries((v) => !v);
                  }}
                  className={`w-full px-2 py-1 rounded-md border text-[9px] font-extrabold font-pixel flex items-center justify-between ${
                    showMercenaries
                      ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                      : 'bg-[#151D2C] border-slate-700 text-slate-400'
                  }`}
                >
                  <span>Mercs</span>
                  <span>{showMercenaries ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowArmies((v) => !v);
                  }}
                  className={`w-full px-2 py-1 rounded-md border text-[9px] font-extrabold font-pixel flex items-center justify-between ${
                    showArmies
                      ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                      : 'bg-[#151D2C] border-slate-700 text-slate-400'
                  }`}
                >
                  <span>Legions</span>
                  <span>{showArmies ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Quick-Filter Map Chips + Completed Act Toggle (Desktop / Tablet unchanged) */}
      <div className={`hidden lg:flex absolute top-13 right-2.5 ${commandMenuOpen ? 'z-10 opacity-40 pointer-events-none' : 'z-20'} items-center gap-1 rounded-sm bg-[#10141C]/92 border border-slate-700/80 p-1 shadow-lg`}>
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'threats', label: 'Threats' },
            { id: 'bosses', label: 'Bosses' },
            { id: 'dungeons', label: 'Dungeons' },
          ] as Array<{ id: MapPinFilter; label: string }>
        ).map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => {
              sound.playClick();
              setMapFilter(chip.id);
            }}
            className={`px-2 py-0.5 rounded-sm text-[9px] font-extrabold font-pixel transition-colors ${
              mapFilter === chip.id
                ? chip.id === 'threats'
                  ? 'bg-rose-500 text-white'
                  : chip.id === 'dungeons'
                  ? 'bg-cyan-400 text-[#0B0E14]'
                  : 'bg-[#B9D86A] text-[#0B0E14]'
                : 'text-slate-300 hover:text-white hover:bg-slate-800'
            }`}
          >
            {chip.label}
          </button>
        ))}
        {reclaimedContinents.length > 0 && (
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowCompletedActs((v) => !v);
            }}
            title={
              showCompletedActs
                ? 'Hide locations & names in completed Acts'
                : 'Unhide locations & names in completed Acts'
            }
            className={`px-2 py-0.5 rounded-sm border text-[9px] font-extrabold font-pixel flex items-center gap-1 transition-colors ${
              showCompletedActs
                ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                : 'bg-[#151D2C] border-slate-600 text-slate-300 hover:text-white hover:border-amber-400'
            }`}
          >
            {showCompletedActs ? <EyeOff className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
            <span>{showCompletedActs ? 'Hide Done' : 'Show Done'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowMercenaries((v) => !v);
          }}
          title={showMercenaries ? 'Hide mercenaries on map' : 'Show mercenaries on map'}
          className={`px-1.5 py-0.5 rounded-sm border text-[9px] font-extrabold font-pixel flex items-center gap-1 transition-colors ${
            showMercenaries
              ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
              : 'bg-[#151D2C] border-slate-700 text-slate-500 hover:text-slate-300'
          }`}
        >
          {showMercenaries ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
          <span>Mercs</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowArmies((v) => !v);
          }}
          title={showArmies ? 'Hide Legions on map' : 'Show Legions on map'}
          className={`px-1.5 py-0.5 rounded-sm border text-[9px] font-extrabold font-pixel flex items-center gap-1 transition-colors ${
            showArmies
              ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
              : 'bg-[#151D2C] border-slate-700 text-slate-500 hover:text-slate-300'
          }`}
        >
          {showArmies ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
          <span>Legions</span>
        </button>
      </div>

      {/* Right-Edge Compact Camera Controls */}
      <div className="absolute right-2 lg:right-3 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-1 lg:gap-1.5">
        <button
          type="button"
          onClick={() => {
            zoomDeltaRef.current = -18;
          }}
          aria-label="Zoom in"
          className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-[#10141C]/90 border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-200 shadow"
        >
          <ZoomIn className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            zoomDeltaRef.current = 18;
          }}
          aria-label="Zoom out"
          className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-[#10141C]/90 border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-200 shadow"
        >
          <ZoomOut className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
        </button>
        {/* Upside-Down / Map Flip button intentionally hidden for Act I-II */}
        <button
          type="button"
          onClick={() => {
            resetCamFlagRef.current = true;
          }}
          aria-label="Reset map camera"
          className="w-7 h-7 lg:w-8 lg:h-8 rounded-lg bg-[#10141C]/90 border border-slate-700 hover:border-slate-500 flex items-center justify-center text-slate-200 shadow"
        >
          <RotateCcw className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
        </button>
      </div>

      {/* Interactive Two-Sided World Mini-Map (Acts I-VI + Giant Ocean Portal + Upside-Down Flip) */}
      <div className="absolute bottom-2 left-2 z-20 flex flex-col items-start gap-1">
        {miniMapOpen ? (
          <div
            className={`w-[216px] sm:w-[248px] rounded-xl border-2 shadow-2xl overflow-hidden transition-colors ${
              worldSide === 'dark'
                ? 'bg-[#13071E]/95 border-fuchsia-500/80'
                : 'bg-[#0B1220]/94 border-slate-700'
            }`}
          >
            <div className="px-2 py-1 border-b border-slate-800/80 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1 min-w-0">
                <Compass className={`w-3 h-3 shrink-0 ${worldSide === 'dark' ? 'text-fuchsia-400' : 'text-[#B9D86A]'}`} />
                <span className="text-[9px] font-extrabold font-pixel text-white truncate">
                  {worldSide === 'dark' ? 'UPSIDE-DOWN · DARKNESS' : 'ASTRALIS · MINI-MAP'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {/* Mini-map Upside-Down flip hidden for Act I-II */}
                <button
                  type="button"
                  onClick={() => setMiniMapOpen(false)}
                  className="text-slate-400 hover:text-white p-0.5"
                  aria-label="Minimize Mini-Map"
                >
                  <Minimize2 className="w-2.5 h-2.5" />
                </button>
              </div>
            </div>

            <PixelMiniMap
              worldSide={worldSide}
              reclaimedContinents={reclaimedContinents}
              terravoraUnlocked={terravoraUnlocked}
              chaosUnlocked={chaosUnlocked}
              cameraMarkerRef={miniMapCamMarkerRef}
              onPanToWorld={(wx, wz) => {
                sound.playClick();
                cameraTargetGoalRef.current = new THREE.Vector3(
                  wx,
                  worldSideRef.current === 'dark' ? -22 : 0,
                  wz
                );
              }}
              onFocusPortal={handleFocusPortal}
            />

            <div className="px-2 py-1 border-t border-slate-800/80 flex items-center justify-between gap-1 text-[8px] font-bold text-slate-300">
              <button
                type="button"
                onClick={handleFocusPortal}
                className="text-fuchsia-300 hover:text-white flex items-center gap-1"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                <span>Ocean Portal</span>
              </button>
              <span className="text-slate-500">Click map to pan</span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setMiniMapOpen(true)}
            className="pixel-btn px-2.5 py-1.5 rounded-xl bg-[#10141C]/95 border-2 border-slate-700 text-slate-200 hover:text-white text-[10px] font-extrabold font-pixel flex items-center gap-1.5 shadow-lg"
          >
            <Compass className="w-3.5 h-3.5 text-[#B9D86A]" />
            <span>Mini-Map</span>
          </button>
        )}
      </div>

      {travelingTo && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-xl bg-[#10141C] border-2 border-[#B9D86A] text-[#B9D86A] text-xs font-bold font-pixel shadow-lg">
          {travelingTo}
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 z-30 bg-[#0B1324] flex flex-col items-center justify-center text-white p-6 text-center">
          <div className="text-sm font-bold font-pixel">3D Map Suspended</div>
          <p className="text-xs text-slate-400 mt-1">Restoring WebGL context...</p>
        </div>
      )}

      {/* Clean Categorized Region Directory Drawer (Pelagos, Terravora & Aetheris) */}
      {overlayPanel === 'directory' &&
        (selectedContinent.id === 'water' ||
          (selectedContinent.id === 'earth' && selectedContinentUnlocked) ||
          (selectedContinent.id === 'air' && aetherisUnlocked)) && (
        <div className="absolute inset-x-3 top-14 bottom-24 sm:inset-x-auto sm:right-3 sm:w-[370px] z-30 rounded-2xl bg-[#0D1320]/96 border-2 border-slate-700 shadow-2xl flex flex-col overflow-hidden text-white">
          <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ListTree className="w-4 h-4 text-[#B9D86A]" />
              <span className="text-xs font-extrabold font-pixel">
                {selectedContinent.name} Directory
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {isReclaimed && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowCompletedActs((v) => !v);
                  }}
                  className={`px-2 py-1 rounded-sm border text-[9px] font-extrabold font-pixel flex items-center gap-1 ${
                    showCompletedActs
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-[#182236] border-amber-400/70 text-amber-200'
                  }`}
                >
                  {showCompletedActs ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{showCompletedActs ? 'Hide Done' : 'Show Done'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOverlayPanel('none')}
                aria-label="Close Directory"
                className="w-7 h-7 rounded-sm bg-[#182032] hover:bg-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {isReclaimed && !showCompletedActs && (
            <div className="px-3 py-1.5 bg-[#121928] border-b border-slate-800 text-[10px] text-slate-300 flex items-center justify-between gap-2">
              <span>Completed Act locations are hidden on the map.</span>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowCompletedActs(true);
                }}
                className="px-2 py-0.5 rounded-sm bg-amber-400 text-[#0B0E14] font-extrabold text-[9px] shrink-0"
              >
                Unhide
              </button>
            </div>
          )}

          <div className="px-3 pt-2 pb-1.5 flex items-center gap-1 border-b border-slate-800/70 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'main', label: `Landmarks (${groupedSettlements.main.length})` },
                { id: 'camps', label: `Camps (${groupedSettlements.camps.length})` },
                { id: 'towns', label: `Towns (${groupedSettlements.towns.length})` },
                { id: 'sites', label: `Sites (${groupedSettlements.sites.length})` },
              ] as Array<{ id: DirectoryFilter; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDirFilter(tab.id)}
                className={`px-2 py-1 rounded-md text-[10px] font-bold whitespace-nowrap transition-colors ${
                  dirFilter === tab.id
                    ? tab.id === 'camps'
                      ? 'bg-fuchsia-600 text-white'
                      : 'bg-[#263147] text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {(dirFilter === 'all' || dirFilter === 'main') && (
              <div>
                <div className="text-[10px] font-bold text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Crown className="w-3 h-3 text-[#FEF08A]" />
                  <span>Cities &amp; Landmarks</span>
                </div>
                <div className="space-y-1">
                  {groupedSettlements.main.map((s) => {
                    const isSelS = selectedSettlementId === s.id;
                    const isLoreDone = s.tier === 'lore' && discoveredLore.includes(s.id);
                    const isFree = isSettlementLiberated(s);
                    const isOccupied = Boolean(s.occupiedByDarkness && !isFree);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectSettlement(selectedContinent, s)}
                        className={`w-full px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors ${
                          isSelS
                            ? 'bg-[#1D283E] border-[#FEF08A]'
                            : isOccupied
                            ? 'bg-[#1C1219] hover:bg-[#261722] border-rose-900/60'
                            : s.occupiedByDarkness && isFree
                            ? 'bg-emerald-950/25 hover:bg-emerald-950/40 border-emerald-800/60'
                            : 'bg-[#141B2B] hover:bg-[#1B2438] border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {renderTierIcon(
                            s.tier,
                            `w-4 h-4 shrink-0 ${
                              s.tier === 'capital'
                                ? 'text-[#FEF08A]'
                                : isOccupied
                                ? 'text-rose-400'
                                : s.occupiedByDarkness && isFree
                                ? 'text-emerald-400'
                                : s.tier === 'dungeon'
                                ? 'text-cyan-300'
                                : s.tier === 'lore'
                                ? 'text-sky-300'
                                : 'text-sky-400'
                            }`
                          )}
                          <span className="text-xs font-bold truncate">{s.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {s.tier === 'capital' && (
                            <span className="flex items-center gap-1 text-[10px] text-[#FEF08A] font-bold">
                              <Shield className="w-3 h-3" />
                              <span>Safe</span>
                            </span>
                          )}
                          {s.tier !== 'capital' && s.bossName && isOccupied && (
                            <div className="flex items-center gap-1 text-[10px] text-rose-300 font-semibold">
                              <BossPortrait bossId={s.id} size={22} />
                              <Skull className="w-3 h-3 text-rose-400" />
                              <span>{getBossShortName(s.bossName)}</span>
                            </div>
                          )}
                          {s.tier !== 'capital' && !s.bossName && (
                            <span className="text-[10px] text-slate-400">
                              {getTierShortLabel(s.tier)}
                            </span>
                          )}
                          {(isLoreDone || (s.occupiedByDarkness && isFree)) && (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(dirFilter === 'all' || dirFilter === 'camps') && (
              <div>
                <div className="text-[10px] font-bold text-fuchsia-300 mb-1.5 flex items-center gap-1.5">
                  <Skull className="w-3 h-3 text-fuchsia-400" />
                  <span>Raid Camps &amp; Faction HQs</span>
                </div>
                <div className="space-y-1">
                  {groupedSettlements.camps.map((s) => {
                    const isSelS = selectedSettlementId === s.id;
                    const isMega = s.tier === 'megacamp';
                    const isMegaPerm = isMega && isMegaCampPermanentlyCleared(s.id, gameState);
                    const isSuppressed = isMega && (isMegaPerm || suppressedCampIds.includes(s.id));
                    const isClearedOp = !isMega && clearedOutposts.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectSettlement(selectedContinent, s)}
                        className={`w-full px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors ${
                          isSelS
                            ? 'bg-[#261835] border-[#FEF08A]'
                            : isMega
                            ? isSuppressed
                              ? 'bg-emerald-950/35 hover:bg-emerald-950/50 border-emerald-700/70'
                              : s.megacampFaction === 'bandits'
                              ? 'bg-[#24130C] hover:bg-[#311A10] border-orange-700/70'
                              : 'bg-[#1E0F2E] hover:bg-[#2A1540] border-purple-700/70'
                            : isClearedOp
                            ? 'bg-emerald-950/30 hover:bg-emerald-950/45 border-emerald-800/60'
                            : 'bg-[#191224] hover:bg-[#231833] border-fuchsia-900/50'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <BossPortrait bossId={s.id} size={28} />
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold truncate text-white flex items-center gap-1.5">
                              <span className="truncate">{s.name}</span>
                              {isMega && (
                                <span
                                  className={`px-1 rounded text-[8px] font-extrabold shrink-0 ${
                                    isMegaPerm
                                      ? 'bg-emerald-400 text-[#0B0E14]'
                                      : isSuppressed
                                      ? 'bg-emerald-500 text-[#0B0E14]'
                                      : s.megacampFaction === 'bandits'
                                      ? 'bg-orange-500 text-white'
                                      : 'bg-purple-600 text-white'
                                  }`}
                                >
                                  {isMegaPerm
                                    ? 'LIBERATED'
                                    : s.megacampFaction === 'bandits'
                                    ? 'BANDIT HQ'
                                    : 'DARKNESS HQ'}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-fuchsia-300">
                              <Skull className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{getBossShortName(s.bossName)}</span>
                            </div>
                            {isMega && (
                              <div className="text-[9px] text-slate-400 truncate">
                                {isMegaPerm
                                  ? 'Permanently Liberated · Raids Ended'
                                  : 'Raids suppressed 15m · Permanently cleared after Pelagos Continent Boss.'}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={`px-1 py-0.2 rounded border text-[9px] font-extrabold font-mono-num ${getLevelReadinessClass(
                              gameState.level,
                              s.enemyLevel ?? inferEnemyLevelFromPower(s.recommendedCp ?? 10000)
                            )}`}
                          >
                            Lv.{s.enemyLevel ?? inferEnemyLevelFromPower(s.recommendedCp ?? 10000)}
                          </span>
                          <PowerBadge
                            power={s.recommendedCp ?? 10000}
                            heroPower={combatPower}
                            iconSize={11}
                            className="text-[10px]"
                            label="Recommended Power"
                          />
                          {(isClearedOp || isSuppressed) && (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(dirFilter === 'all' || dirFilter === 'towns') && (
              <div>
                <div className="text-[10px] font-bold text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Home className="w-3 h-3 text-sky-300" />
                  <span>Towns</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {groupedSettlements.towns.map((s) => {
                    const isSelS = selectedSettlementId === s.id;
                    const isFree = isSettlementLiberated(s);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectSettlement(selectedContinent, s)}
                        className={`px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-1.5 text-left transition-colors ${
                          isSelS
                            ? 'bg-[#1D283E] border-[#FEF08A] text-white'
                            : !isFree
                            ? 'bg-[#1B1117] hover:bg-[#261620] border-rose-900/60 text-rose-100'
                            : 'bg-emerald-950/25 hover:bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Home
                            className={`w-3.5 h-3.5 shrink-0 ${
                              !isFree ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          />
                          <span className="text-[11px] font-semibold truncate">{s.name}</span>
                        </div>
                        {!isFree ? (
                          <Skull className="w-3 h-3 text-rose-400 shrink-0" />
                        ) : (
                          <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(dirFilter === 'all' || dirFilter === 'sites') && (
              <div>
                <div className="text-[10px] font-bold text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>Shrines &amp; Wrecks</span>
                </div>
                <div className="space-y-1">
                  {groupedSettlements.sites.map((s) => {
                    const isSelS = selectedSettlementId === s.id;
                    const isAwakened = s.tier === 'shrine' && activatedShrines.includes(s.id);
                    const poiGate = getPoiAccessGate(s.id, {
                      reclaimedContinents,
                      liberatedNodes,
                      clearedOutposts,
                    });
                    const lastTs = salvagedNodes[s.id] ?? 0;
                    const remSec =
                      s.tier === 'wreck' || isAwakened
                        ? Math.max(0, Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000))
                        : 0;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelectSettlement(selectedContinent, s)}
                        className={`w-full px-2.5 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-left transition-colors ${
                          isSelS
                            ? 'bg-[#1D283E] border-[#FEF08A]'
                            : 'bg-[#141B2B] hover:bg-[#1B2438] border-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {renderTierIcon(
                            s.tier,
                            `w-3.5 h-3.5 shrink-0 ${
                              !poiGate.unlocked
                                ? 'text-slate-500'
                                : s.tier === 'shrine'
                                ? isAwakened
                                  ? 'text-emerald-400'
                                  : 'text-sky-300'
                                : s.tier === 'wreck'
                                ? 'text-amber-300'
                                : 'text-pink-300'
                            }`,
                            smugglerUnlocked
                          )}
                          <span className="text-[11px] font-semibold truncate">{s.name}</span>
                        </div>
                        <span className="text-[10px] font-mono-num text-slate-400 shrink-0">
                          {!poiGate.unlocked ? (
                            <Lock className="w-3 h-3 text-slate-500" />
                          ) : remSec > 0 ? (
                            `${remSec}s`
                          ) : isAwakened ? (
                            <span className="text-emerald-300 font-bold">Gather</span>
                          ) : s.tier === 'cove' && !smugglerUnlocked ? (
                            <span className="inline-flex items-center gap-0.5 text-amber-300 font-bold">
                              <ResourceSprite kind="gold" size={10} />
                              <span>100</span>
                            </span>
                          ) : (
                            getTierShortLabel(s.tier)
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {groupedSettlements.shroudedCount > 0 && (
              <div className="px-2.5 py-2 rounded-xl bg-[#0A0F1A] border border-slate-800/80 text-[10px] text-slate-400 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>
                  {groupedSettlements.shroudedCount} frontier region
                  {groupedSettlements.shroudedCount === 1 ? '' : 's'} remain shrouded behind storm clouds.
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compact Contracts Drawer (Pelagos Harbor / Terravora Quarry / Aetheris Sky-Fleet) */}
      {overlayPanel === 'contracts' &&
        (selectedContinent.id === 'water' ||
          (selectedContinent.id === 'earth' && selectedContinentUnlocked) ||
          (selectedContinent.id === 'air' && aetherisUnlocked)) && (
        <div className="absolute inset-x-3 top-14 bottom-24 sm:inset-x-auto sm:right-3 sm:w-[370px] z-30 rounded-2xl bg-[#0D1320]/96 border-2 border-slate-700 shadow-2xl flex flex-col overflow-hidden text-white">
          <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-extrabold font-pixel">
                {selectedContinent.id === 'air'
                  ? 'Aetheris Sky-Fleet Contracts'
                  : selectedContinent.id === 'earth'
                  ? 'Terravora Order Contracts'
                  : 'Harbor Contracts'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOverlayPanel('none')}
              aria-label="Close Contracts"
              className="w-7 h-7 rounded-lg bg-[#182032] hover:bg-slate-700 flex items-center justify-center text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {/* Rotating Daily Contracts (4 fresh contracts per day/reset) */}
            {(() => {
              const effKey = getEffectiveDailyKey(gameState);
              const dailyList = getRotatingDailyContracts(
                effKey,
                gameState.level,
                selectedContinent.id === 'air'
                  ? 'air'
                  : selectedContinent.id === 'earth'
                  ? 'earth'
                  : 'water'
              );
              const doneDaily =
                gameState.dailyContractsDay === effKey
                  ? gameState.dailyContractsCompleted ?? []
                  : [];
              return (
                <div className="space-y-2 pb-2 border-b border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold font-pixel text-sky-300 uppercase tracking-wide flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>Daily Contracts ({doneDaily.filter((id) => dailyList.some((c) => c.id === id)).length}/{dailyList.length})</span>
                    </span>
                    <DailyResetChip gameState={gameState} />
                  </div>
                  {dailyList.map((contract) => {
                    const isDone = doneDaily.includes(contract.id);
                    const canAffordSupply =
                      contract.kind !== 'supply' || gold >= (contract.goldCost ?? 0);
                    const scaledLv = getScaledContractEnemyLevel(
                      contract,
                      gameState.level,
                      selectedContinent.id
                    );
                    const scaledPower =
                      contract.kind === 'supply'
                        ? contract.recommendedCp
                        : getEncounterRecommendedPower(scaledLv, {
                            waveCount: contract.kind === 'dungeon' ? 3 : 2,
                            bossTier: 'boss',
                          });
                    return (
                      <div
                        key={contract.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                          isDone
                            ? 'bg-[#111920] border-emerald-800/50 opacity-70'
                            : 'bg-[#121B2E] border-sky-500/35'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {contract.kind === 'dungeon' ? (
                              <Mountain className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                            ) : contract.kind === 'supply' ? (
                              <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            ) : (
                              <Swords className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                            )}
                            <span className="text-xs font-bold text-white truncate">
                              {contract.hubName}
                            </span>
                            <span
                              className="px-1.5 py-0.5 rounded text-[8px] font-extrabold border"
                              style={{
                                borderColor: `${contract.modifierColor}77`,
                                color: contract.modifierColor,
                                backgroundColor: '#0B0E14',
                              }}
                            >
                              {contract.modifierLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-mono-num text-amber-300 mt-1 flex-wrap">
                            <span className="inline-flex items-center gap-0.5">
                              <ResourceSprite kind="gold" size={12} />
                              <span>+{contract.rewardGold}</span>
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-orange-300">
                              <ResourceSprite kind="starShards" size={12} />
                              <span>+{contract.rewardShards}</span>
                            </span>
                            {contract.rewardOre ? (
                              <span className="inline-flex items-center gap-0.5 text-sky-300">
                                <ResourceSprite kind="ore" size={12} />
                                <span>+{contract.rewardOre}</span>
                              </span>
                            ) : null}
                            {contract.rewardEssence ? (
                              <span className="inline-flex items-center gap-0.5 text-emerald-300">
                                <ResourceSprite kind="skillEssence" size={12} />
                                <span>+{contract.rewardEssence}</span>
                              </span>
                            ) : null}
                            {contract.rewardRerollTokens ? (
                              <span className="text-cyan-300 font-bold">
                                +{contract.rewardRerollTokens} Cry
                              </span>
                            ) : null}
                            {contract.kind !== 'supply' && (
                              <>
                                <span
                                  className={`px-1 py-0.2 rounded border text-[9px] font-extrabold ${getLevelReadinessClass(
                                    gameState.level,
                                    scaledLv
                                  )}`}
                                >
                                  Lv.{scaledLv}
                                </span>
                                <PowerBadge
                                  power={scaledPower}
                                  heroPower={combatPower}
                                  iconSize={11}
                                  label="Recommended Power"
                                />
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={isDone || !canAffordSupply}
                          onClick={() => onRunContract(contract)}
                          className={`pixel-btn shrink-0 px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold whitespace-nowrap ${
                            isDone
                              ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700 cursor-default'
                              : !canAffordSupply
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : 'bg-sky-400 text-[#0B0E14] hover:brightness-105'
                          }`}
                        >
                          {isDone ? (
                            'Done'
                          ) : contract.kind === 'supply' ? (
                            <span className="inline-flex items-center gap-0.5">
                              <ResourceSprite kind="gold" size={11} />
                              <span>{contract.goldCost}</span>
                            </span>
                          ) : (
                            'Embark'
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            <div className="text-[10px] font-extrabold font-pixel text-amber-300/90 uppercase tracking-wide pt-0.5">
              Landmark Contracts
            </div>
            {(selectedContinent.id === 'air'
              ? AETHERIS_CONTRACTS
              : selectedContinent.id === 'earth'
              ? TERRAVO_CONTRACTS
              : PELAGOS_CONTRACTS
            ).map((contract) => {
              const isDone = completedContracts.includes(contract.id);
              const canAffordSupply =
                contract.kind !== 'supply' || gold >= (contract.goldCost ?? 0);
              const scaledLv = getScaledContractEnemyLevel(
                contract,
                gameState.level,
                selectedContinent.id
              );
              const scaledPower =
                contract.kind === 'supply'
                  ? contract.recommendedCp
                  : getEncounterRecommendedPower(scaledLv, {
                      waveCount: contract.kind === 'dungeon' ? 3 : 2,
                      bossTier: 'boss',
                    });
              return (
                <div
                  key={contract.id}
                  className="p-2.5 rounded-xl bg-[#141B2B] border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {contract.kind === 'dungeon' ? (
                        <Mountain className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      ) : contract.kind === 'supply' ? (
                        <Coins className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      ) : (
                        <Swords className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                      )}
                      <span className="text-xs font-bold text-white truncate">
                        {contract.hubName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-[10px] font-mono-num text-amber-300 mt-1 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <ResourceSprite kind="gold" size={13} />
                        <span>+{contract.rewardGold}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-orange-300">
                        <ResourceSprite kind="starShards" size={13} />
                        <span>+{contract.rewardShards}</span>
                      </span>
                      {contract.kind !== 'supply' && (
                        <>
                          <span
                            className={`px-1 py-0.2 rounded border text-[9px] font-extrabold ${getLevelReadinessClass(
                              gameState.level,
                              scaledLv
                            )}`}
                          >
                            Lv.{scaledLv}
                          </span>
                          <PowerBadge
                            power={scaledPower}
                            heroPower={combatPower}
                            iconSize={11}
                            label="Recommended Power"
                          />
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isDone || !canAffordSupply}
                    onClick={() => onRunContract(contract)}
                    className={`pixel-btn shrink-0 px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold whitespace-nowrap ${
                      isDone
                        ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700 cursor-default'
                        : !canAffordSupply
                        ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                        : 'bg-[#B9D86A] text-[#0B0E14] hover:brightness-105'
                    }`}
                  >
                    {isDone ? (
                      'Done'
                    ) : contract.kind === 'supply' ? (
                      <span className="inline-flex items-center gap-0.5">
                        <ResourceSprite kind="gold" size={11} />
                        <span>{contract.goldCost}</span>
                      </span>
                    ) : (
                      'Embark'
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lore Chronicle Modal (Opens on Demand for Glass-Tide Cathedral) */}
      {loreModal && (
        <div className="absolute inset-0 z-40 bg-black/55 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-[#0F1726] border-2 border-sky-500/60 p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Snowflake className="w-4 h-4 text-sky-300" />
                <span className="text-xs font-extrabold font-pixel">{loreModal.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setLoreModal(null)}
                className="w-7 h-7 rounded-lg bg-[#182236] flex items-center justify-center text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed mt-3">
              {loreModal.loreEntry ?? loreModal.description}
            </p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setLoreModal(null)}
                className="pixel-btn px-3 py-1.5 rounded-lg bg-sky-400 text-[#0B0E14] text-[10px] font-extrabold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slim, Icon-First Bottom Inspector Bar */}
      <div
        className={`absolute bottom-1.5 lg:bottom-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center ${
          deviceProfile.isMobile
            ? 'w-[min(96%,560px)] max-h-[42dvh]'
            : 'w-[min(96%,560px)] max-h-[54%]'
        }`}
      >
        <button
          type="button"
          onClick={() => setHudCollapsed((v) => !v)}
          className="px-3 py-0.5 rounded-t-lg bg-[#10141C] border-2 border-b-0 border-slate-700 text-[10px] font-bold font-pixel text-slate-300 hover:text-white flex items-center gap-1"
        >
          {hudCollapsed ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
          <span>
            {hudCollapsed
              ? selectedPortal
                ? OCEAN_PORTAL_INFO.name
                : selectedCorps?.name ??
                  selectedMercDef?.name ??
                  selectedSettlement?.name ??
                  selectedContinent.name
              : 'Hide'}
          </span>
        </button>

        {!hudCollapsed && !selectedPortal && selectedCorps && (() => {
          const roleMeta = ARMY_CORPS_ROLE_META[selectedCorps.role];
          const count = getCorpsTroopCount(selectedCorps);
          const power = getCorpsPower(selectedCorps);
          const hasSpoils =
            (selectedCorps.pendingGold ?? 0) > 0 ||
            (selectedCorps.pendingWood ?? 0) > 0 ||
            (selectedCorps.pendingStone ?? 0) > 0 ||
            (selectedCorps.pendingOre ?? 0) > 0 ||
            (selectedCorps.pendingRefinedOre ?? 0) > 0 ||
            (selectedCorps.pendingShards ?? 0) > 0 ||
            (selectedCorps.pendingCrests ?? 0) > 0;
          let targetLabel = '';
          if (selectedCorps.role === 'garrison' && selectedCorps.targetSettlementId) {
            for (const c of visibleContinents) {
              const st = c.settlements?.find((x) => x.id === selectedCorps.targetSettlementId);
              if (st) {
                targetLabel = st.name;
                break;
              }
            }
          }
          return (
            <div className="w-full rounded-2xl px-3.5 py-2.5 shadow-2xl text-white flex flex-col gap-2 border-2 bg-[#101622]/96 border-sky-400/75">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="rounded-lg p-1 bg-[#0B0E14] border border-slate-700 shrink-0">
                    <ArmyCorpsLogo
                      emblemColor={selectedCorps.emblemColor}
                      emblemShape={selectedCorps.emblemShape}
                      tier={selectedCorps.tier}
                      role={selectedCorps.role}
                      size={36}
                      showTier
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-extrabold font-pixel text-white truncate">
                        {selectedCorps.name}
                      </span>
                      <span
                        className="px-1.5 py-0.5 rounded border text-[9px] font-extrabold font-pixel inline-flex items-center gap-1"
                        style={{ borderColor: roleMeta.accent, color: roleMeta.accent }}
                      >
                        <ArmyCorpsRoleLogo role={selectedCorps.role} size={10} color={roleMeta.accent} />
                        {roleMeta.label}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono-num text-slate-300 mt-0.5">
                      T{selectedCorps.tier} · {count}/{CORPS_MAX_TROOPS} Troops ·{' '}
                      <span className="text-amber-300 font-bold">{power} PWR</span>
                      {targetLabel ? ` · Defending ${targetLabel}` : ` · ${selectedCorps.continentId === 'earth' ? 'Terravora' : 'Pelagos'}`}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCorpsId(null)}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
                  aria-label="Close Corps panel"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap pt-1.5 border-t border-slate-800">
                <div className="flex items-center gap-1 flex-wrap">
                  {TROOP_UNIT_IDS.map((uid) => (
                    <UnitLogo
                      key={uid}
                      unitId={uid}
                      size={22}
                      count={selectedCorps.troops[uid] ?? 0}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {hasSpoils && onCollectCorpsSpoils && (
                    <button
                      type="button"
                      onClick={() => onCollectCorpsSpoils(selectedCorps.id)}
                      className="pixel-btn px-2.5 py-1 rounded-lg border border-amber-400 bg-amber-500/20 text-amber-200 text-[10px] font-extrabold inline-flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Collect</span>
                    </button>
                  )}
                  {selectedCorps.role !== 'idle' && onDeployCorps && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeployCorps(selectedCorps.id, 'idle', selectedCorps.continentId, null);
                        setSelectedCorpsId(null);
                      }}
                      className="pixel-btn px-2.5 py-1 rounded-lg border border-slate-600 bg-slate-800 text-slate-200 hover:bg-slate-700 text-[10px] font-extrabold"
                    >
                      Recall
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setGarrisonModalOpen(true)}
                    className="pixel-btn px-2.5 py-1 rounded-lg border border-[#0B0E14] bg-[#B9D86A] text-[#0B0E14] text-[10px] font-extrabold"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {!hudCollapsed && !selectedPortal && !selectedCorps && selectedMercDef && (() => {
          const isDefeatedMerc = (gameState.defeatedMercenaries ?? []).includes(selectedMercDef.id);
          const isBribedMerc = isMercenaryBribed(selectedMercDef.id, gameState);
          const heat = Math.max(0, Math.min(5, Math.round(gameState.bountyHeat ?? 1)));
          const bribeCost = getMercenaryBribeCost(selectedMercDef, heat, gameState.level);
          const huntingCount = activeMercTrackers.filter((t) => t.mode === 'hunting').length;
          const scaled = getMercenaryScaledRewards(selectedMercDef, heat, huntingCount);

          return (
            <div className="w-full rounded-2xl bg-[#16121A]/96 border-2 border-amber-400/75 px-3 py-2 shadow-2xl text-white flex flex-col gap-2 max-h-[calc(100%-24px)] overflow-y-auto no-scrollbar">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <MercenaryLogo
                    sealId={selectedMercDef.sealId}
                    weaponStyle={selectedMercDef.weaponStyle}
                    crestPrimary={selectedMercDef.crestPrimary}
                    crestAccent={selectedMercDef.crestAccent}
                    discovered={true}
                    isHunting={selectedMercTracker?.mode === 'hunting'}
                    defeated={isDefeatedMerc}
                    size={40}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate">
                        {selectedMercDef.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-[9px] font-extrabold text-amber-300 whitespace-nowrap">
                        {selectedMercDef.sealId === 'copper_1'
                          ? 'Copper Seal I'
                          : selectedMercDef.sealId === 'copper_2'
                          ? 'Copper Seal II'
                          : selectedMercDef.sealId === 'copper_3'
                          ? 'Copper Seal III'
                          : selectedMercDef.sealId === 'iron_1'
                          ? 'Iron Seal I'
                          : selectedMercDef.sealId === 'iron_2'
                          ? 'Iron Seal II'
                          : 'Iron Seal III'}
                      </span>
                      {isDefeatedMerc && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-950/90 border border-rose-500/80 text-[9px] font-extrabold text-rose-200 whitespace-nowrap">
                          ✕ ELIMINATED
                        </span>
                      )}
                      {!isDefeatedMerc && isBribedMerc && (
                        <span className="px-1.5 py-0.5 rounded bg-cyan-950/90 border border-cyan-500/70 text-[9px] font-extrabold text-cyan-200 whitespace-nowrap">
                          Truce Active
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-300 truncate mt-0.5">
                      {selectedMercDef.title} · {selectedMercDef.element} ·{' '}
                      {isBribedMerc || selectedMercTracker?.mode === 'truce'
                        ? 'Truce (Non-Hostile)'
                        : selectedMercTracker?.mode === 'hunting'
                        ? 'Hunting You'
                        : 'Patrolling'}
                    </div>
                  </div>
                </div>

                <div className="text-right font-mono-num shrink-0">
                  <div className="flex items-center justify-end gap-1.5 text-xs font-extrabold">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold ${getLevelReadinessClass(
                        gameState.level,
                        selectedMercDef.enemyLevel
                      )}`}
                    >
                      Lv.{selectedMercDef.enemyLevel}
                    </span>
                    <PowerBadge
                      power={selectedMercDef.recommendedCp}
                      heroPower={combatPower}
                      iconSize={12}
                      label="Recommended Power"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2 flex-wrap text-[10px] text-amber-200 mt-0.5">
                    <span className="inline-flex items-center gap-0.5 text-amber-300">
                      <ResourceSprite kind="gold" size={12} />+{formatCompact(scaled.gold)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-orange-300">
                      <ResourceSprite kind="starShards" size={12} />+{scaled.shards}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-sky-200">
                      <ResourceSprite kind="prayerSeals" size={12} />+{scaled.seals}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-amber-200">
                      <ResourceSprite kind="ore" size={12} />+{scaled.ore}
                    </span>
                    <span className="text-slate-400">({scaled.multiplier}×)</span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-300 bg-[#0D1018] border border-slate-800 rounded-xl px-2.5 py-1.5">
                <span className="text-emerald-300 font-bold">Weakness: </span>
                {selectedMercDef.weakness}
              </div>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSelectedMercId(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#1C2332] border border-slate-700 text-slate-300 hover:text-white text-[10px] font-bold whitespace-nowrap"
                >
                  Back to Map Node
                </button>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {onOpenMercenaries && (
                    <button
                      type="button"
                      onClick={onOpenMercenaries}
                      className="pixel-btn px-2.5 py-1.5 rounded-lg border border-slate-700 bg-[#1B2234] text-amber-200 hover:border-amber-400 text-[10px] font-extrabold whitespace-nowrap"
                    >
                      Ledger
                    </button>
                  )}
                  {!isDefeatedMerc && !isBribedMerc && onBribeMercenary && (
                    <button
                      type="button"
                      disabled={gold < bribeCost}
                      onClick={() => onBribeMercenary(selectedMercDef)}
                      className="pixel-btn px-2.5 py-1.5 rounded-lg border border-cyan-500/70 bg-cyan-950/90 text-cyan-200 hover:bg-cyan-900 disabled:opacity-45 text-[10px] font-extrabold whitespace-nowrap inline-flex items-center gap-1"
                    >
                      <span>Pay Off</span>
                      <ResourceSprite kind="gold" size={11} />
                      <span>{formatCompact(bribeCost)}</span>
                    </button>
                  )}
                  {onHuntMercenary && (
                    <button
                      type="button"
                      onClick={() => onHuntMercenary(selectedMercDef)}
                      className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-[#B9D86A] text-[#0B0E14] hover:brightness-105 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>{isDefeatedMerc ? 'Rematch' : 'Intercept'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {!hudCollapsed && selectedPortal && (() => {
          const activeSurge = getAbyssalAscentSurgeDef(selectedAbyssalTier);
          const clearedTier = gameState.abyssalAscentTierCleared ?? 0;
          const nyxorBossId: CoopBossId =
            activeSurge.tier === 3
              ? 'coop_nyxor_evo2'
              : activeSurge.tier === 2
                ? 'coop_nyxor_evo1'
                : 'coop_nyxor_base';
          const cleanCode = worldCoopCode.trim().toUpperCase();
          return (
            <div
              className={`w-full rounded-2xl px-3.5 py-2.5 shadow-2xl text-white flex flex-col gap-2 border-2 ${
                abyssalMawErratic
                  ? 'bg-[#1D091E]/96 border-rose-500 shadow-[0_0_26px_rgba(244,63,94,0.35)]'
                  : 'bg-[#190B24]/96 border-fuchsia-500'
              }`}
            >
              {/* Row 1: Full-width Header + Close */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-xl bg-[#0B0418] border flex items-center justify-center shrink-0 mt-0.5 ${
                      abyssalMawErratic ? 'border-rose-400 animate-pulse' : 'border-fuchsia-500/80'
                    }`}
                  >
                    <PixelGalaxyIcon size={24} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs sm:text-sm font-extrabold font-pixel text-rose-200 flex items-center gap-2 flex-wrap">
                      <span>{OCEAN_PORTAL_INFO.name}</span>
                      {abyssalMawErratic ? (
                        <span className="px-1.5 py-0.5 rounded bg-rose-500/25 border border-rose-400/70 text-[9px] text-rose-200 uppercase">
                          Post-Act II · Erratic Breach
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-fuchsia-300">
                          · {OCEAN_PORTAL_INFO.subtitle}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                      {abyssalMawErratic
                        ? "Bramok’s fall shattered the ocean anchor! Fight through 10 waves of Chaos armies per form to shatter Nyxor’s distinct Proxy (Base Form, Evo 1, Evo 2 · Lv.76–92 · 750K–1.5M Power)."
                        : OCEAN_PORTAL_INFO.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPortal(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-[#271538] border border-slate-700 text-slate-300 hover:text-white text-[10px] font-bold shrink-0"
                >
                  Close
                </button>
              </div>

              {/* Row 2 & 3: Surges, Boss Info, and Balanced Action Footer */}
              {abyssalMawErratic && (
                <>
                  <div className="pt-1.5 border-t border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {ABYSSAL_ASCENT_SURGES.map((s) => {
                        const active = selectedAbyssalTier === s.tier;
                        const done = clearedTier >= s.tier;
                        return (
                          <button
                            key={s.tier}
                            type="button"
                            onClick={() => setSelectedAbyssalTier(s.tier)}
                            className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold font-mono-num inline-flex items-center gap-1 transition-all ${
                              active
                                ? 'bg-rose-950/90 border-rose-400 text-rose-100'
                                : 'bg-[#12071A] border-slate-700 text-slate-300 hover:border-fuchsia-400'
                            }`}
                          >
                            {done && <Check className="w-3 h-3 text-emerald-300" />}
                            <span className="inline-flex items-center gap-1">
                              <span>{s.code} · Lv.{s.enemyLevel} ·</span>
                              <SwordStaffCrestIcon size={10} />
                              <span>
                                {s.recommendedCp >= 1000000
                                  ? `${Number((s.recommendedCp / 1000000).toFixed(2))}M`
                                  : `${Math.round(s.recommendedCp / 1000)}K`}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono-num text-amber-200 flex-wrap">
                      <span className="text-fuchsia-200 font-bold">{activeSurge.bossTitle}</span>
                      <PowerBadge
                        power={activeSurge.recommendedCp}
                        heroPower={combatPower}
                        iconSize={11}
                        label="Recommended Power"
                      />
                      <span className="text-slate-300">{activeSurge.lootSummary}</span>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-rose-500/25 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] text-rose-200/80 font-mono-num">
                      Choose Solo or form a 4-Player Co-op Expedition
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {onChallengeAbyssalAscent && (
                        <button
                          type="button"
                          onClick={() => onChallengeAbyssalAscent(activeSurge.tier)}
                          className="pixel-btn px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-fuchsia-600 border-2 border-[#0B0E14] text-white text-[11px] font-extrabold font-pixel inline-flex items-center gap-1.5 shadow-[0_0_16px_rgba(244,63,94,0.45)] hover:brightness-110"
                        >
                          <Swords className="w-3.5 h-3.5" />
                          <span>Solo</span>
                        </button>
                      )}
                      {onOpenCoopLaunch && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenCoopLaunch({
                                bossId: nyxorBossId,
                                difficulty: 'normal',
                                mode: 'create',
                              })
                            }
                            className="pixel-btn px-3 py-1.5 rounded-xl bg-[#B9D86A] border-2 border-[#0B0E14] text-[#0B0E14] text-[11px] font-extrabold inline-flex items-center gap-1.5 hover:brightness-105 whitespace-nowrap"
                          >
                            <Users className="w-3.5 h-3.5 shrink-0" />
                            <span>Create Co-op</span>
                          </button>
                          <input
                            type="text"
                            maxLength={6}
                            value={worldCoopCode}
                            onChange={(e) => setWorldCoopCode(e.target.value.toUpperCase())}
                            placeholder="Code"
                            className="w-16 px-2 py-1.5 rounded-xl bg-[#101827] border border-slate-700 text-[10px] font-mono-num font-bold text-white uppercase placeholder:text-slate-500 focus:outline-none focus:border-[#B9D86A]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              onOpenCoopLaunch({
                                bossId: nyxorBossId,
                                difficulty: 'normal',
                                mode: cleanCode.length >= 4 ? 'join' : 'browse',
                                joinCode: cleanCode.length >= 4 ? cleanCode : undefined,
                              })
                            }
                            className="pixel-btn px-2.5 py-1.5 rounded-xl bg-[#1A2538] border border-slate-600 text-cyan-200 text-[10px] font-extrabold whitespace-nowrap hover:bg-[#23324B]"
                          >
                            {cleanCode.length >= 4 ? 'Join' : 'Open Hub'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })()}

        {!hudCollapsed && !selectedPortal && !selectedCorps && !selectedMercDef && !selectedContinentUnlocked && (
            <div className="w-full rounded-2xl bg-[#10141C]/96 border-2 border-slate-700 px-3.5 py-3 shadow-2xl text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                  <PixelLockCrest size={22} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold font-pixel text-slate-100 truncate">
                    {selectedContinent.id === 'earth' && isPrologueCleared(gameState)
                      ? 'Terravora · Beyond the Eastern Storm-Wall'
                      : 'Uncharted Horizon · Storm Shroud'}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {selectedContinent.id === 'earth'
                      ? isPrologueCleared(gameState)
                        ? 'Sealed behind an ancient tempest across the eastern sea. Reclaim Pelagos and forge your Vanguard strength to shatter the storm-wall.'
                        : 'Sealed behind an ancient storm-wall across the eastern sea. Break the Siege of Valenport first to chart these waters.'
                      : 'Veiled behind impassable storm clouds across the outer seas.'}
                  </div>
                </div>
              </div>
              {selectedContinent.id === 'earth' && isNearingEndOfAct1(gameState) && onOpenAct2SneakPeek && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenAct2SneakPeek();
                  }}
                  className="pixel-btn shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl border-2 border-[#0B0E14] bg-gradient-to-r from-amber-400 to-orange-400 text-[#0B0E14] hover:brightness-105 text-[11px] font-extrabold font-pixel flex items-center justify-center gap-1.5 shadow-lg whitespace-nowrap"
                >
                  <ContinentCrestLogo continent="horizon" size={16} framed={false} />
                  <span>Eastern Horizon</span>
                </button>
              )}
            </div>
        )}

        {!hudCollapsed && !selectedPortal && !selectedCorps && !selectedMercDef && selectedContinentUnlocked && (
          <div className="w-full rounded-2xl bg-[#10141C]/95 border-2 border-[#0B0E14] px-2.5 py-2 shadow-2xl text-white flex flex-col gap-1.5 max-h-[calc(100%-24px)] overflow-y-auto no-scrollbar">
            {/* COD WWII Style Campaign Frontline Advance Strip (hidden when completed Act is collapsed) */}
            {(selectedContinent.id === 'water' ||
              selectedContinent.id === 'earth' ||
              selectedContinent.id === 'air') &&
              (!isReclaimed || showCompletedActs) && (
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 border-b border-slate-800/80 shrink-0">
                {(selectedContinent.id === 'air'
                  ? AETHERIS_CAMPAIGN
                  : selectedContinent.id === 'earth'
                  ? TERRAVO_CAMPAIGN
                  : PELAGOS_CAMPAIGN
                ).map((step) => {
                  const done =
                    selectedContinent.id === 'air'
                      ? isAetherisStepDone(step)
                      : selectedContinent.id === 'earth'
                      ? isTerraStepDone(step)
                      : isCampaignStepDone(step);
                  const isActive =
                    selectedContinent.id === 'air'
                      ? activeAetherisStep?.id === step.id
                      : selectedContinent.id === 'earth'
                      ? activeTerraStep?.id === step.id
                      : activeCampaignStep?.id === step.id;
                  const targetSettlement = selectedContinent.settlements?.find(
                    (s) => s.id === step.settlementId
                  );
                  const isSelectedStep = selectedSettlementId === step.settlementId;
                  const fogHidden =
                    selectedContinent.id === 'air'
                      ? !getPoiAccessGate(step.settlementId, {
                          reclaimedContinents,
                          liberatedNodes,
                          clearedOutposts,
                        }).unlocked
                      : selectedContinent.id === 'earth'
                      ? isEarthNodeInFrontierFog(step.settlementId, terraNextIdx, {
                          reclaimedContinents,
                          liberatedNodes,
                          clearedOutposts,
                          minesHighestSubFloor: gameState.minesHighestSubFloor,
                        })
                      : isPelagosNodeInFrontierFog(step.settlementId, pelNextIdx, {
                          reclaimedContinents,
                          liberatedNodes,
                          clearedOutposts,
                        });
                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={fogHidden}
                      onClick={() => {
                        if (targetSettlement && !fogHidden) {
                          handleSelectSettlement(selectedContinent, targetSettlement);
                        }
                      }}
                      className={`shrink-0 px-2 py-1 rounded-lg border text-left transition-colors flex items-center gap-1.5 ${
                        fogHidden
                          ? 'bg-[#090D14] border-slate-900 text-slate-600 cursor-not-allowed'
                          : isActive
                          ? 'bg-[#1E2538] border-amber-300 text-white'
                          : done
                          ? 'bg-emerald-950/35 border-emerald-700/70 text-emerald-200'
                          : isSelectedStep
                          ? 'bg-[#172033] border-slate-500 text-slate-100'
                          : 'bg-[#0C1018] border-slate-800/90 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {fogHidden ? (
                        <Lock className="w-3 h-3 text-slate-600 shrink-0" />
                      ) : done ? (
                        <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                      ) : isActive ? (
                        <Swords className="w-3 h-3 text-amber-300 shrink-0" />
                      ) : (
                        <Shield className="w-3 h-3 text-slate-500 shrink-0" />
                      )}
                      <div className="leading-tight">
                        <div className="text-[8px] font-extrabold font-pixel tracking-wider opacity-80">
                          {step.orderLabel}
                        </div>
                        <div className="text-[10px] font-bold whitespace-nowrap">
                          {fogHidden ? 'Shrouded Region' : step.title}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Row 1: Location Emblem + Name + Visual Boss Badge */}
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#182032] border border-slate-700/80 flex items-center justify-center shrink-0">
                  {selectedSettlement?.tier === 'megacamp' ? (
                    <FactionLogo
                      factionId={
                        selectedSettlement.megacampFaction === 'bandits'
                          ? 'bandits'
                          : 'darkness'
                      }
                      size={24}
                      framed={false}
                    />
                  ) : selectedSettlement ? (
                    renderTierIcon(
                      selectedSettlement.tier,
                      `w-5 h-5 ${
                        selectedSettlement.tier === 'capital'
                          ? 'text-[#FEF08A]'
                          : selectedSettlement.tier === 'city'
                          ? 'text-sky-300'
                          : selectedSettlement.tier === 'dungeon'
                          ? 'text-cyan-300'
                          : selectedSettlement.tier === 'lore'
                          ? 'text-sky-300'
                          : selectedSettlement.tier === 'outpost'
                          ? 'text-fuchsia-400'
                          : selectedSettlement.tier === 'shrine'
                          ? 'text-emerald-400'
                          : selectedSettlement.tier === 'wreck'
                          ? 'text-amber-300'
                          : selectedSettlement.tier === 'cove'
                          ? 'text-pink-300'
                          : 'text-slate-200'
                      }`,
                      smugglerUnlocked
                    )
                  ) : (
                    <Compass className="w-5 h-5 text-[#B9D86A]" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate">
                    {selectedSettlement ? selectedSettlement.name : selectedContinent.name}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-400 flex items-center gap-1.5">
                    <span>
                      {selectedSettlement
                        ? getTierShortLabel(selectedSettlement.tier)
                        : selectedContinent.name}
                    </span>
                    {selectedSettlement?.tier === 'capital' && (() => {
                      const isValenport = selectedSettlement.id === 'valenport';
                      const isCapitalFree = isValenport
                        ? prologueCleared
                        : isSettlementLiberated(selectedSettlement, selectedContinent.id);
                      return (
                        <span
                          className={`font-bold ${
                            isCapitalFree ? 'text-emerald-300' : 'text-rose-400'
                          }`}
                        >
                          {isValenport
                            ? prologueCleared
                              ? '· Defended'
                              : '· Story-Locked'
                            : isCapitalFree
                            ? '· Liberated'
                            : selectedSettlement.id === 'ironroot_bastion'
                            ? '· Occupied (II-8 to II-15)'
                            : '· Occupied'}
                        </span>
                      );
                    })()}
                    {selectedSettlement?.tier === 'megacamp' && (() => {
                      const isMegaPerm = isMegaCampPermanentlyCleared(selectedSettlement.id, gameState);
                      const isSupp = suppressedCampIds.includes(selectedSettlement.id);
                      return (
                        <span
                          className={`font-bold ${
                            isMegaPerm || isSupp ? 'text-emerald-400' : 'text-orange-300'
                          }`}
                        >
                          {isMegaPerm
                            ? '· Permanently Cleared'
                            : isSupp
                            ? '· Suppressed'
                            : '· Faction HQ'}
                        </span>
                      );
                    })()}
                    {selectedSettlement?.occupiedByDarkness &&
                      selectedSettlement.tier !== 'megacamp' &&
                      (isSettlementLiberated(selectedSettlement) ? (
                        <span className="text-emerald-400 font-bold">· Free</span>
                      ) : selectedSettlement.isOptionalBranch ? (
                        <span className="text-orange-300 font-bold">
                          · Optional {selectedSettlement.branchLabel ?? 'Side'} (Liberation %)
                        </span>
                      ) : (
                        <span className="text-amber-300 font-bold">· Story-Locked</span>
                      ))}
                  </div>
                  {selectedSettlement?.tier === 'megacamp' && (
                    <div className="text-[10px] text-slate-300 mt-0.5 leading-snug">
                      {isMegaCampPermanentlyCleared(selectedSettlement.id, gameState)
                        ? 'Permanently Liberated · Raids Ended.'
                        : isWaterReclaimed
                        ? 'Pelagos Boss fallen · Next victory permanently liberates this HQ!'
                        : 'Raids suppressed 15m · Permanently cleared after Pelagos Continent Boss.'}
                    </div>
                  )}
                </div>
              </div>

              {/* Boss Visual Portrait + Boss Faction Logo + Boss Name */}
              {activeBossInfo && (
                <div className="flex items-center gap-2 pl-2 border-l border-slate-800 shrink-0">
                  <div className="w-10 h-10 rounded-xl bg-[#161E2E] border border-rose-500/40 flex items-center justify-center overflow-hidden">
                    <BossPortrait bossId={activeBossInfo.bossId} size={38} />
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1 text-[11px] font-extrabold font-pixel text-rose-300">
                      <FactionLogo
                        factionId={resolveEnemyFaction(
                          selectedSettlement?.bossName ?? activeBossInfo.name
                        )}
                        size={14}
                        framed={false}
                      />
                      <span>{activeBossInfo.name}</span>
                    </div>
                    {activeBossInfo.cp && (
                      <div className="flex items-center justify-end gap-1.5 text-[10px] font-mono-num mt-0.5">
                        <span
                          className={`px-1 py-0.2 rounded border text-[9px] font-extrabold ${getLevelReadinessClass(
                            gameState.level,
                            activeBossInfo.level
                          )}`}
                        >
                          Lv.{activeBossInfo.level}
                        </span>
                        <PowerBadge
                          power={activeBossInfo.cp}
                          heroPower={combatPower}
                          iconSize={11}
                          className="text-[10px]"
                          label="Recommended Power"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Row 2: Concise Icon-First Action Controls (NO Enterable Locations) */}
            {selectedSettlement &&
              isUpgradeableHubTier(selectedSettlement.tier) &&
              isHubConquered(selectedSettlement.id, selectedSettlement.tier, {
                liberatedNodes,
                reclaimedContinents,
              }) && (() => {
                const rank = getSettlementRank(selectedSettlement.id, selectedSettlement.tier);
                const rankMeta = SETTLEMENT_RANK_META[rank];
                const defender = getCorpsGarrisonedAt(armyCorpsList, selectedSettlement.id);
                const sThreat = townThreats[selectedSettlement.id];
                return (
                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-800/70 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold font-pixel uppercase ${rankMeta.badgeClass}`}
                      >
                        {rankMeta.label}
                      </span>
                      {defender ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCorpsId(defender.id);
                            setSelectedMercId(null);
                          }}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-emerald-500/60 bg-emerald-950/70 text-emerald-200 text-[9px] font-extrabold font-pixel hover:bg-emerald-900/70"
                        >
                          <ArmyCorpsLogo
                            emblemColor={defender.emblemColor}
                            emblemShape={defender.emblemShape}
                            tier={defender.tier}
                            size={16}
                          />
                          <span>
                            {defender.shortLabel} · {getCorpsPower(defender)} PWR
                          </span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-rose-500/50 bg-rose-950/50 text-rose-300 text-[9px] font-extrabold font-pixel">
                          <ShieldAlert className="w-3 h-3" />
                          <span>Undefended</span>
                        </span>
                      )}
                    </div>
                    {sThreat && (
                      <div className="flex items-center gap-1">
                        <FactionThreatLogo factionId={sThreat.factionId} size={20} />
                        <span className="text-[10px] font-extrabold font-pixel text-rose-300">
                          {sThreat.status === 'captured' ? 'CAPTURED' : 'RAID'} ·{' '}
                          {getCampDisplayName(
                            sThreat.sourceCampId ?? getSourceCampForTown(selectedSettlement.id)
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

            <div className="flex items-center justify-between gap-1.5 flex-wrap pt-1.5 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedContinent.id === 'water' && selectedSettlement ? (
                  <>
                    {isUpgradeableHubTier(selectedSettlement.tier) && (
                      <button
                        type="button"
                        onClick={() => setViewerSettlementId(selectedSettlement.id)}
                        className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-[#B9D86A] text-[#0B0E14] hover:brightness-105 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Town</span>
                      </button>
                    )}

                    {townThreats[selectedSettlement.id] && (() => {
                      const t = townThreats[selectedSettlement.id];
                      const isCap = t.status === 'captured';
                      const hubLv = Math.max(
                        1,
                        Math.min(MAX_HUB_UPGRADE_LEVEL, settlementLevels[selectedSettlement.id] ?? 1)
                      );
                      const reqTroops =
                        t.requiredTroops ??
                        getRecaptureRequiredTroops(
                          selectedSettlement.tier,
                          hubLv,
                          selectedSettlement.id,
                          t.factionId
                        );
                      const reserveCount = getTotalTroopCount(normalizeTroops(gameState.armyReserve));
                      const hasTroops = !isCap || reserveCount >= reqTroops;
                      return (
                        <button
                          type="button"
                          onClick={() => onDefendOrRecaptureTown(selectedSettlement.id)}
                          className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-rose-500 text-white hover:bg-rose-400 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                        >
                          <Swords className="w-3.5 h-3.5" />
                          <span>
                            {isCap
                              ? hasTroops
                                ? `Recapture (${reserveCount}/${reqTroops} Troops)`
                                : `Attack Captured (${reserveCount}/${reqTroops})`
                              : `Defend (${reqTroops} Troops Req)`}
                          </span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.id === 'valenport' && !prologueCleared && (() => {
                      const gate = getTownStoryGate('valenport');
                      return (
                        <>
                          <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                            <Lock className="w-3 h-3 text-amber-300" />
                            <span>Locked · Clear {gate?.chapterTitle ?? 'Prologue V'}</span>
                          </span>
                          {onGoToStory && gate && (
                            <button
                              type="button"
                              onClick={() => onGoToStory(gate.stageId)}
                              className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                            >
                              <Swords className="w-3.5 h-3.5" />
                              <span>Go to Story</span>
                            </button>
                          )}
                        </>
                      );
                    })()}

                    {selectedSettlement.id === 'reef_trade_city' && (() => {
                      const gate = getTownStoryGate('reef_trade_city');
                      if (!isSettlementLiberated(selectedSettlement) && !townThreats[selectedSettlement.id]) {
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {gate?.chapterTitle ?? 'Prologue V'}</span>
                            </span>
                            {onGoToStory && gate && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(gate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      if (townThreats[selectedSettlement.id]) return null;
                      return (
                        <button
                          type="button"
                          disabled={!isAtSelected || gold < 180}
                          onClick={() => onUseHubMarket(selectedSettlement)}
                          className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                            !isAtSelected || gold < 180
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : 'bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300'
                          }`}
                        >
                          <PawPrint className="w-3 h-3" />
                          <span>Forage</span>
                          <ResourceSprite kind="gold" size={11} />
                          <span>180</span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.id === 'solstice_harbor' && (() => {
                      const gate = getTownStoryGate('solstice_harbor');
                      if (!isSettlementLiberated(selectedSettlement) && !townThreats[selectedSettlement.id]) {
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {gate?.chapterTitle ?? 'Pelagos I-13'}</span>
                            </span>
                            {onGoToStory && gate && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(gate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      if (townThreats[selectedSettlement.id]) return null;
                      return (
                        <button
                          type="button"
                          disabled={!isAtSelected || gold < 150}
                          onClick={() => onUseHubMarket(selectedSettlement)}
                          className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                            !isAtSelected || gold < 150
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                          }`}
                        >
                          <Hammer className="w-3 h-3" />
                          <span>Forge</span>
                          <ResourceSprite kind="gold" size={11} />
                          <span>150</span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.tier === 'dungeon' && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onEnterDungeonDifficulty
                              ? onEnterDungeonDifficulty(selectedSettlement, 'normal')
                              : onEnterDungeon(selectedSettlement)
                          }
                          className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                            !isSettlementLiberated(selectedSettlement)
                              ? 'bg-rose-500 text-white hover:bg-rose-400'
                              : 'bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300'
                          }`}
                        >
                          <SwordStaffCrestIcon size={12} />
                          <span>Normal · Lv.20 (5K)</span>
                        </button>
                        {onEnterDungeonDifficulty && (
                          <button
                            type="button"
                            disabled={
                              !(
                                gameState.frostspireNormalCleared ||
                                liberatedNodes.includes('frostcrown_spire')
                              )
                            }
                            onClick={() => onEnterDungeonDifficulty(selectedSettlement, 'hard')}
                            className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              gameState.frostspireNormalCleared ||
                              liberatedNodes.includes('frostcrown_spire')
                                ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Flame className="w-3 h-3" />
                            <span>Hard · Lv.28 (15K)</span>
                          </button>
                        )}
                      </div>
                    )}

                    {selectedSettlement.tier === 'lore' && (() => {
                      const poiGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                      });
                      if (!poiGate.unlocked) {
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {poiGate.requirementLabel}</span>
                            </span>
                            {onGoToStory && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(poiGate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      const isRead = discoveredLore.includes(selectedSettlement.id);
                      const lastTs = salvagedNodes[selectedSettlement.id] ?? 0;
                      const remSec = Math.max(
                        0,
                        Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000)
                      );
                      return (
                        <div className="flex items-center gap-1">
                          {selectedSettlement.id === 'glass_tide_cathedral' && onOpenCathedral && (
                            <button
                              type="button"
                              onClick={onOpenCathedral}
                              className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-[#D8F274] hover:bg-[#E7FC90] text-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                            >
                              <Swords className="w-3 h-3" />
                              <span>Cathedral {gameState.cathedralHighestFloor ?? 0}/100F</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              onReadLore(selectedSettlement);
                              setLoreModal(selectedSettlement);
                            }}
                            className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              isRead
                                ? 'bg-sky-900/70 text-sky-200 border-sky-600'
                                : 'bg-sky-400 text-[#0B0E14] hover:bg-sky-300'
                            }`}
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            <span>{isRead ? 'Lore' : '+12✦'}</span>
                          </button>
                          {isRead && onGatherPoi && (() => {
                            const canEnergyGather = remSec > 0 && (gameState.energy ?? 0) >= 20;
                            const disabled = remSec > 0 && !canEnergyGather;
                            return (
                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => onGatherPoi(selectedSettlement)}
                                title={canEnergyGather ? 'Spend 20 Energy to gather immediately' : undefined}
                                className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap font-mono-num ${
                                  disabled
                                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                    : 'bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300'
                                }`}
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>{remSec > 0 ? (canEnergyGather ? `20⚡ (${remSec}s)` : `${remSec}s`) : 'Gather'}</span>
                              </button>
                            );
                          })()}
                        </div>
                      );
                    })()}

                    {selectedSettlement.tier === 'outpost' && (() => {
                      const isClearedOp = isCampCleared(selectedSettlement.id, gameState);
                      const sweepReq = getCampSweepRequirement(selectedSettlement.recommendedCp ?? 5000);
                      const reservePow = getCombinedReservePower(gameState);
                      const lastSweep = salvagedNodes[`sweep_${selectedSettlement.id}`] ?? 0;
                      const sweepRemSec = Math.max(0, Math.ceil((180_000 - (nowMs - lastSweep)) / 1000));
                      const canEnergySweep = sweepRemSec > 0 && (gameState.energy ?? 0) >= 25;
                      const canSweep =
                        isClearedOp &&
                        (sweepRemSec === 0 || canEnergySweep) &&
                        reservePow >= sweepReq.requiredTroopPower;
                      return (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => onRaidOutpost(selectedSettlement)}
                            className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              isClearedOp
                                ? 'bg-emerald-500 text-[#0B0E14] hover:bg-emerald-400'
                                : 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                            }`}
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>{isClearedOp ? 'Patrol' : 'Raid'}</span>
                          </button>
                          {isClearedOp && onSweepCampWithTroops && (
                            <button
                              type="button"
                              disabled={!canSweep}
                              onClick={() => onSweepCampWithTroops(selectedSettlement)}
                              title={`Requires ${sweepReq.requiredTroopPower} Reserve Troop Power (You: ${reservePow})${canEnergySweep ? ' · 25⚡ instant deploy' : ''}`}
                              className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold font-mono-num flex items-center gap-1 whitespace-nowrap ${
                                canSweep
                                  ? 'bg-[#B9D86A] text-[#0B0E14] hover:brightness-105'
                                  : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              <Shield className="w-3 h-3" />
                              <span>
                                {sweepRemSec > 0
                                  ? canEnergySweep
                                    ? `Sweep 25⚡`
                                    : `Sweep ${sweepRemSec}s`
                                  : `Troop Sweep (${sweepReq.requiredTroopPower} PWR)`}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {selectedSettlement.tier === 'megacamp' && (() => {
                      const factionKey = selectedSettlement.megacampFaction ?? 'bandits';
                      const isMegaPerm = isMegaCampPermanentlyCleared(selectedSettlement.id, gameState);
                      const sweepReq = getCampSweepRequirement(selectedSettlement.recommendedCp ?? 18000);
                      const reservePow = getCombinedReservePower(gameState);
                      const lastSweep = salvagedNodes[`sweep_${selectedSettlement.id}`] ?? 0;
                      const sweepRemSec = Math.max(0, Math.ceil((180_000 - (nowMs - lastSweep)) / 1000));
                      const canSweep = isMegaPerm && sweepRemSec === 0 && reservePow >= sweepReq.requiredTroopPower;
                      const remMs = Math.max(
                        0,
                        (gameState.raidSuppressionUntil?.[factionKey] ?? 0) - nowMs
                      );
                      const remMin = Math.floor(remMs / 60000);
                      const remSec = Math.floor((remMs % 60000) / 1000);
                      return (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {isMegaPerm ? (
                            <span className="px-2 py-1 rounded-lg bg-emerald-950/90 border border-emerald-400/70 text-emerald-300 text-[10px] font-bold">
                              ✓ Permanently Liberated
                            </span>
                          ) : remMs > 0 ? (
                            <span className="px-2 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500/60 text-emerald-300 text-[10px] font-mono-num font-bold">
                              Suppressed {remMin}:{String(remSec).padStart(2, '0')}
                            </span>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => onRaidOutpost(selectedSettlement)}
                            className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              isMegaPerm
                                ? 'bg-emerald-500 text-[#0B0E14] hover:bg-emerald-400'
                                : factionKey === 'bandits'
                                ? 'bg-orange-500 text-white hover:bg-orange-400'
                                : 'bg-purple-600 text-white hover:bg-purple-500'
                            }`}
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>
                              {isMegaPerm
                                ? 'Skirmish'
                                : isWaterReclaimed
                                ? 'Liberate HQ'
                                : 'Assault HQ'}
                            </span>
                          </button>
                          {isMegaPerm && onSweepCampWithTroops && (
                            <button
                              type="button"
                              disabled={!canSweep}
                              onClick={() => onSweepCampWithTroops(selectedSettlement)}
                              title={`Requires ${sweepReq.requiredTroopPower} Reserve Troop Power (You: ${reservePow})`}
                              className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold font-mono-num flex items-center gap-1 whitespace-nowrap ${
                                canSweep
                                  ? 'bg-[#B9D86A] text-[#0B0E14] hover:brightness-105'
                                  : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              <Shield className="w-3 h-3" />
                              <span>
                                {sweepRemSec > 0
                                  ? `Sweep ${sweepRemSec}s`
                                  : `Troop Sweep (${sweepReq.requiredTroopPower} PWR)`}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })()}

                    {selectedSettlement.tier === 'settlement' && (() => {
                      const isFree = isSettlementLiberated(selectedSettlement);
                      const hasThreat = Boolean(townThreats[selectedSettlement.id]);
                      if (!isFree && !hasThreat) {
                        const gate = getTownStoryGate(selectedSettlement.id);
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {gate?.chapterTitle ?? 'Story Stage'}</span>
                            </span>
                            {onGoToStory && gate && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(gate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      if (hasThreat) return null;
                      return (
                        <button
                          type="button"
                          onClick={() => onStartEscort(selectedSettlement)}
                          className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-sky-500 text-white hover:bg-sky-400 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>Escort</span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.tier === 'shrine' && (() => {
                      const poiGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                      });
                      if (!poiGate.unlocked) {
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {poiGate.requirementLabel}</span>
                            </span>
                            {onGoToStory && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(poiGate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      const isAwakened = activatedShrines.includes(selectedSettlement.id);
                      const lastTs = salvagedNodes[selectedSettlement.id] ?? 0;
                      const remSec = Math.max(
                        0,
                        Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000)
                      );
                      if (!isAwakened) {
                        return (
                          <button
                            type="button"
                            onClick={() => onActivateShrine(selectedSettlement)}
                            className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Awaken +5%</span>
                          </button>
                        );
                      }
                      const canEnergyGather = remSec > 0 && (gameState.energy ?? 0) >= 20;
                      const gatherDisabled = !onGatherPoi || (remSec > 0 && !canEnergyGather);
                      return (
                        <button
                          type="button"
                          disabled={gatherDisabled}
                          onClick={() => onGatherPoi?.(selectedSettlement)}
                          title={canEnergyGather ? 'Spend 20 Energy to gather immediately' : undefined}
                          className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap font-mono-num ${
                            gatherDisabled
                              ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700 cursor-not-allowed'
                              : 'bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {remSec > 0
                              ? canEnergyGather
                                ? `Gather 20⚡ (${remSec}s)`
                                : `Active +5% (${remSec}s)`
                              : 'Gather Mat'}
                          </span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.tier === 'wreck' && (() => {
                      const poiGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                      });
                      if (!poiGate.unlocked) {
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {poiGate.requirementLabel}</span>
                            </span>
                            {onGoToStory && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(poiGate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      const lastTs = salvagedNodes[selectedSettlement.id] ?? 0;
                      const remSec = Math.max(
                        0,
                        Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000)
                      );
                      const canEnergySalvage = remSec > 0 && (gameState.energy ?? 0) >= 20;
                      const salvageDisabled = remSec > 0 && !canEnergySalvage;
                      return (
                        <button
                          type="button"
                          disabled={salvageDisabled}
                          onClick={() => onSalvageWreck(selectedSettlement)}
                          title={canEnergySalvage ? 'Spend 20 Energy to salvage immediately' : undefined}
                          className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap font-mono-num ${
                            salvageDisabled
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                          }`}
                        >
                          <Ship className="w-3.5 h-3.5" />
                          <span>
                            {remSec > 0
                              ? canEnergySalvage
                                ? `20⚡ (${remSec}s)`
                                : `${remSec}s`
                              : 'Salvage'}
                          </span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.tier === 'cove' && (() => {
                      const poiGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                      });
                      if (!poiGate.unlocked) {
                        return (
                          <>
                            <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-amber-300" />
                              <span>Locked · Clear {poiGate.requirementLabel}</span>
                            </span>
                            {onGoToStory && (
                              <button
                                type="button"
                                onClick={() => onGoToStory(poiGate.stageId)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>Go to Story</span>
                              </button>
                            )}
                          </>
                        );
                      }
                      if (!smugglerUnlocked) {
                        return (
                          <button
                            type="button"
                            disabled={gold < 100}
                            onClick={() => onInteractSmuggler('unlock')}
                            className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              gold < 100
                                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                : 'bg-pink-400 text-[#0B0E14] hover:bg-pink-300'
                            }`}
                          >
                            <Lock className="w-3 h-3" />
                            <span>Unlock Market</span>
                            <ResourceSprite kind="gold" size={11} />
                            <span>100</span>
                          </button>
                        );
                      }
                      const { windowKey, remainingSec, offers } = getSmugglerStockWindow(nowMs);
                      const rotMin = Math.floor(remainingSec / 60);
                      const rotSec = remainingSec % 60;
                      const purchases = gameState.smugglerPurchases ?? {};
                      return (
                        <div className="flex flex-col gap-1.5 w-full">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[10px] font-bold text-pink-300 font-mono-num">
                              Black Market · Rotates {rotMin}:{String(rotSec).padStart(2, '0')}
                            </span>
                            <button
                              type="button"
                              onClick={() => onInteractSmuggler('raid')}
                              className="pixel-btn px-2.5 py-1 rounded-lg border border-[#0B0E14] bg-rose-500 text-white hover:bg-rose-400 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                            >
                              <Swords className="w-3 h-3" />
                              <span>Raid</span>
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {offers.map((offer) => {
                              const purchaseKey = `${windowKey}:${offer.id}`;
                              const sold = (purchases[purchaseKey] ?? 0) >= 1;
                              const canPay =
                                (!offer.costGold || gold >= offer.costGold) &&
                                (!offer.costShards || gameState.starShards >= offer.costShards);
                              return (
                                <button
                                  key={offer.id}
                                  type="button"
                                  disabled={sold || !canPay || !onBuySmugglerOffer}
                                  onClick={() => onBuySmugglerOffer?.(offer.id)}
                                  className={`pixel-btn px-2 py-1 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                    sold
                                      ? 'bg-slate-800/80 text-slate-500 cursor-default'
                                      : canPay
                                      ? 'bg-pink-400 text-[#0B0E14] hover:bg-pink-300'
                                      : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                  <Gem className="w-3 h-3 shrink-0" />
                                  <span>{offer.amountLabel}</span>
                                  <span className="font-mono-num opacity-90 inline-flex items-center gap-0.5">
                                    {sold ? (
                                      '· Sold'
                                    ) : offer.costGold ? (
                                      <>
                                        <span>·</span>
                                        <ResourceSprite kind="gold" size={10} />
                                        <span>{offer.costGold}</span>
                                      </>
                                    ) : (
                                      `· ${offer.costShards}✦`
                                    )}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                    {isUpgradeableHubTier(selectedSettlement.tier) &&
                      isHubConquered(selectedSettlement.id, selectedSettlement.tier, {
                        liberatedNodes,
                        reclaimedContinents,
                      }) &&
                      (() => {
                        const rank = getSettlementRank(
                          selectedSettlement.id,
                          selectedSettlement.tier
                        );
                        const rates = getHubWagonRates(
                          selectedSettlement.tier,
                          selectedSettlement.id
                        );
                        const defender = getCorpsGarrisonedAt(
                          armyCorpsList,
                          selectedSettlement.id
                        );
                        const rankMeta = SETTLEMENT_RANK_META[rank];
                        return (
                          <div className="inline-flex items-center gap-1.5 pl-1.5 border-l border-slate-700/80 flex-wrap">
                            <span
                              className="text-[10px] font-mono-num font-bold text-amber-300 whitespace-nowrap inline-flex items-center gap-1"
                              title={`Fixed ${rankMeta.label} Wagon yield (uniform across all Acts)`}
                            >
                              <ResourceSprite kind="gold" size={10} />
                              <span>+{rates.goldPerMin}/m</span>
                              <ResourceSprite kind="wood" size={10} />
                              <span>+{Math.round(rates.woodPerMin * 60)}/h</span>
                              <ResourceSprite kind="stone" size={10} />
                              <span>+{Math.round(rates.stonePerMin * 60)}/h</span>
                              {rates.orePerMin > 0 && (
                                <>
                                  <ResourceSprite kind="ore" size={10} />
                                  <span>+{Math.round(rates.orePerMin * 60)}/h</span>
                                </>
                              )}
                            </span>
                            {onDeployCorps &&
                              (defender ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onDeployCorps(
                                      defender.id,
                                      'idle',
                                      defender.continentId,
                                      null
                                    )
                                  }
                                  className="px-2 py-0.5 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[9px] font-extrabold font-pixel whitespace-nowrap"
                                  title={`Recall ${defender.name} to Barracks`}
                                >
                                  Recall {defender.shortLabel}
                                </button>
                              ) : (
                                <select
                                  aria-label="Deploy Army Corps to defend settlement"
                                  defaultValue=""
                                  onChange={(e) => {
                                    const cid = e.target.value as ArmyCorpsId;
                                    if (!cid) return;
                                    onDeployCorps(
                                      cid,
                                      'garrison',
                                      selectedContinent.id === 'earth' ? 'earth' : 'water',
                                      selectedSettlement.id
                                    );
                                    e.target.value = '';
                                  }}
                                  className="px-1.5 py-0.5 rounded-lg border border-amber-500/60 bg-[#151D2C] text-amber-200 text-[9px] font-extrabold font-pixel"
                                >
                                  <option value="">+ Garrison Corps</option>
                                  {armyCorpsList.map((c) => (
                                    <option key={c.id} value={c.id}>
                                      {c.shortLabel} ({getCorpsTroopCount(c)}/{CORPS_MAX_TROOPS}
                                      {c.role === 'garrison' ? ' · DEF' : ''})
                                    </option>
                                  ))}
                                </select>
                              ))}
                          </div>
                        );
                      })()}
                  </>
                ) : selectedContinent.id === 'earth' && selectedSettlement ? (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {selectedSettlement.tier === 'tower' && (() => {
                      const minesGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                        minesHighestSubFloor: gameState.minesHighestSubFloor,
                      });
                      if (!minesGate.unlocked) {
                        return (
                          <span className="px-2.5 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                            <Lock className="w-3 h-3 text-amber-300" />
                            <span>Locked · {minesGate.requirementLabel}</span>
                          </span>
                        );
                      }
                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => onOpenMines?.()}
                            className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                          >
                            <Pickaxe className="w-3.5 h-3.5" />
                            <span>Enter Deep Mines (Sub-{gameState.minesHighestSubFloor ?? 0}/100)</span>
                          </button>
                          <span className="px-2 py-1 rounded-lg bg-[#1A1510] border border-amber-500/40 text-amber-200 text-[10px] font-bold">
                            ∞ Unlimited Tries · No Keys
                          </span>
                        </>
                      );
                    })()}

                    {selectedSettlement.tier === 'dungeon' && (() => {
                      const poiGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                        minesHighestSubFloor: gameState.minesHighestSubFloor,
                      });
                      if (!poiGate.unlocked) {
                        return (
                          <span className="px-2 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                            <Lock className="w-3 h-3 text-amber-300" />
                            <span>Locked · {poiGate.requirementLabel}</span>
                          </span>
                        );
                      }
                      const dId = selectedSettlement.id as DungeonId;
                      const dCfg = DUNGEON_CONFIGS[dId];
                      const clears =
                        gameState.dungeonClears?.[dId] ??
                        (liberatedNodes.includes(selectedSettlement.id) ? ['normal'] : []);
                      const normalDone =
                        clears.includes('normal') ||
                        clears.includes('hard') ||
                        clears.includes('insane') ||
                        liberatedNodes.includes(selectedSettlement.id);
                      const hardDone = clears.includes('hard') || clears.includes('insane');
                      return (
                        <div className="flex items-center gap-1 flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              onEnterDungeonDifficulty
                                ? onEnterDungeonDifficulty(selectedSettlement, 'normal')
                                : onEnterDungeon(selectedSettlement)
                            }
                            className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              !normalDone
                                ? 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                                : 'bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300'
                            }`}
                          >
                            <SwordStaffCrestIcon size={12} />
                            <span>
                              Normal · Lv.{dCfg?.levelByDifficulty.normal ?? 38} (
                              {formatCompact(
                                dCfg?.cpByDifficulty.normal ?? selectedSettlement.recommendedCp ?? 80000
                              )}
                              )
                            </span>
                          </button>
                          {onEnterDungeonDifficulty && (
                            <button
                              type="button"
                              disabled={!normalDone}
                              onClick={() => onEnterDungeonDifficulty(selectedSettlement, 'hard')}
                              className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                normalDone
                                  ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Flame className="w-3 h-3" />
                              <span>
                                Hard · Lv.{dCfg?.levelByDifficulty.hard ?? 48} (
                                {formatCompact(dCfg?.cpByDifficulty.hard ?? 135000)})
                              </span>
                            </button>
                          )}
                          {onEnterDungeonDifficulty && dCfg?.supportsInsane && dCfg.cpByDifficulty.insane && (
                            <button
                              type="button"
                              disabled={!hardDone}
                              onClick={() => onEnterDungeonDifficulty(selectedSettlement, 'insane')}
                              title={hardDone ? '100% Guaranteed Helion Eclipse / Solkar Colossus Mythic (Lv.75 MAX)' : 'Clear Hard difficulty first'}
                              className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                hardDone
                                  ? 'bg-rose-600 text-white hover:bg-rose-500'
                                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              }`}
                            >
                              <Skull className="w-3 h-3" />
                              <span>
                                Insane · Lv.{dCfg.levelByDifficulty.insane ?? 75} (
                                {formatCompact(dCfg.cpByDifficulty.insane)})
                              </span>
                            </button>
                          )}
                          {onOpenCoopLaunch && (() => {
                            const coopBossId: CoopBossId =
                              dId === 'sun_pyramid'
                                ? 'coop_sun_pyramid'
                                : dId === 'jade_fault_sanctum'
                                  ? 'coop_jade_fault'
                                  : 'coop_sunforge_core';
                            const effDiff: CoopDifficulty =
                              worldCoopDiff === 'insane' && !(dCfg?.supportsInsane && hardDone)
                                ? normalDone
                                  ? 'hard'
                                  : 'normal'
                                : worldCoopDiff === 'hard' && !normalDone
                                  ? 'normal'
                                  : worldCoopDiff;
                            const cleanCode = worldCoopCode.trim().toUpperCase();
                            return (
                              <div className="flex items-center gap-1.5 rounded-xl bg-[#0B101C]/90 border border-[#B9D86A]/35 px-2 py-1 flex-wrap">
                                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#B9D86A] whitespace-nowrap">
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>Co-op</span>
                                </span>
                                {(['normal', 'hard', ...(dCfg?.supportsInsane ? ['insane'] : [])] as CoopDifficulty[]).map(
                                  (diffOpt) => {
                                    const ok =
                                      diffOpt === 'normal'
                                        ? true
                                        : diffOpt === 'hard'
                                          ? normalDone
                                          : hardDone;
                                    return (
                                      <button
                                        key={diffOpt}
                                        type="button"
                                        disabled={!ok}
                                        onClick={() => setWorldCoopDiff(diffOpt)}
                                        className={`px-2 py-0.5 rounded border text-[10px] font-extrabold capitalize ${
                                          effDiff === diffOpt
                                            ? 'bg-[#B9D86A] border-[#D9F99D] text-[#0B0E14]'
                                            : 'bg-[#121A2B] border-slate-700 text-slate-300 hover:border-slate-500'
                                        } disabled:opacity-35`}
                                      >
                                        {diffOpt}
                                      </button>
                                    );
                                  }
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenCoopLaunch({
                                      bossId: coopBossId,
                                      difficulty: effDiff,
                                      mode: 'create',
                                    })
                                  }
                                  className="pixel-btn px-2.5 py-1 rounded-lg border border-[#0B0E14] bg-[#B9D86A] text-[#0B0E14] text-[10px] font-extrabold inline-flex items-center gap-1 whitespace-nowrap hover:brightness-105"
                                >
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>Create Co-op</span>
                                </button>
                                <input
                                  type="text"
                                  maxLength={6}
                                  value={worldCoopCode}
                                  onChange={(e) => setWorldCoopCode(e.target.value.toUpperCase())}
                                  placeholder="Code"
                                  className="w-16 px-2 py-1 rounded-lg bg-[#101827] border border-slate-700 text-[10px] font-mono-num font-bold text-white uppercase placeholder:text-slate-500 focus:outline-none focus:border-[#B9D86A]"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenCoopLaunch({
                                      bossId: coopBossId,
                                      difficulty: effDiff,
                                      mode: cleanCode.length >= 4 ? 'join' : 'browse',
                                      joinCode: cleanCode.length >= 4 ? cleanCode : undefined,
                                    })
                                  }
                                  className="pixel-btn px-2.5 py-1 rounded-lg border border-slate-600 bg-[#1A2538] text-cyan-200 text-[10px] font-extrabold whitespace-nowrap hover:bg-[#23324B]"
                                >
                                  {cleanCode.length >= 4 ? 'Join' : 'Open Hub'}
                                </button>
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })()}

                    {selectedSettlement.id === 'quarry_gorge_span' && (() => {
                      const isRepaired = (gameState.repairedBridges ?? []).includes('quarry_gorge_span');
                      const canRepair = stone >= 35 && (gameState.materials?.ore ?? 0) >= 20;
                      if (isRepaired) {
                        return (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-[10px] font-bold inline-flex items-center gap-1">
                            <span>✓ Gorge Bridge Repaired (+</span>
                            <ResourceSprite kind="gold" size={10} />
                            <span>25 / +35 EXP min)</span>
                          </span>
                        );
                      }
                      return (
                        <button
                          type="button"
                          disabled={!canRepair}
                          onClick={() => onRepairGorgeBridge?.(selectedSettlement)}
                          className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                            canRepair
                              ? 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                              : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <Hammer className="w-3.5 h-3.5" />
                          <span>Repair Bridge (35 Stone · 20 Ore)</span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.id === 'earthforge_altar' && (() => {
                      const canBless = stone >= 25 && (gameState.materials?.ore ?? 0) >= 15;
                      return (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            disabled={!canBless}
                            onClick={() => onUseEarthForgeAltar?.(selectedSettlement)}
                            className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              canBless
                                ? 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                                : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            <Flame className="w-3.5 h-3.5" />
                            <span>Forge Blessing (25 Stone · 15 Ore)</span>
                          </button>
                          {gameState.earthBlessing && gameState.earthBlessing.battlesRemaining > 0 && (
                            <span className="px-2 py-1 rounded-lg bg-amber-950/80 border border-amber-500/60 text-amber-200 text-[10px] font-bold">
                              +{gameState.earthBlessing.atkPct}% ATK / +{gameState.earthBlessing.defPct}% DEF ({gameState.earthBlessing.battlesRemaining} left)
                            </span>
                          )}
                        </div>
                      );
                    })()}

                    {selectedSettlement.tier === 'wreck' && (() => {
                      const lastTs = salvagedNodes[selectedSettlement.id] ?? 0;
                      const remSec = Math.max(
                        0,
                        Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000)
                      );
                      return (
                        <button
                          type="button"
                          disabled={remSec > 0}
                          onClick={() => onSalvageWreck(selectedSettlement)}
                          className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap font-mono-num ${
                            remSec > 0
                              ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                              : 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                          }`}
                        >
                          <Pickaxe className="w-3.5 h-3.5" />
                          <span>{remSec > 0 ? `${remSec}s` : 'Excavate Vein'}</span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.occupiedByDarkness &&
                      selectedSettlement.tier !== 'dungeon' &&
                      selectedSettlement.tier !== 'monolith' &&
                      !isSettlementLiberated(selectedSettlement, 'earth') && (() => {
                        if (selectedSettlement.isOptionalBranch) {
                          const optGate = getPoiAccessGate(selectedSettlement.id, {
                            reclaimedContinents,
                            liberatedNodes,
                            clearedOutposts,
                            minesHighestSubFloor: gameState.minesHighestSubFloor,
                          });
                          if (!optGate.unlocked) {
                            return (
                              <span className="px-2.5 py-1 rounded-lg bg-[#1A1320] border border-orange-500/40 text-orange-200 text-[10px] font-bold flex items-center gap-1">
                                <Lock className="w-3 h-3 text-orange-300" />
                                <span>Optional · {optGate.requirementLabel}</span>
                              </span>
                            );
                          }
                        }
                        if (selectedSettlement.id === 'ironroot_bastion' && terraNextIdx < 6) {
                          const activeTarget = activeTerraStep
                            ? selectedContinent.settlements?.find((st) => st.id === activeTerraStep.settlementId)
                            : null;
                          return (
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="px-2.5 py-1 rounded-lg bg-[#1A1320] border border-amber-500/40 text-amber-200 text-[10px] font-bold flex items-center gap-1">
                                <Lock className="w-3 h-3 text-amber-300" />
                                <span>Breach opens at II-7 Ochre Terrace</span>
                              </span>
                              {activeTarget && (
                                <button
                                  type="button"
                                  onClick={() => handleSelectSettlement(selectedContinent, activeTarget)}
                                  className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-amber-400 text-[#0B0E14] hover:bg-amber-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                                >
                                  <Compass className="w-3 h-3" />
                                  <span>Go to {activeTerraStep?.orderLabel}</span>
                                </button>
                              )}
                            </div>
                          );
                        }
                        const subSteps = TERRAVO_CAMPAIGN.filter(
                          (st) => st.settlementId === selectedSettlement.id && st.id !== 'earth_harbinger'
                        );
                        const nextSubIdx = subSteps.findIndex((st) => !isTerraStepDone(st));
                        const activeSub = nextSubIdx >= 0 ? subSteps[nextSubIdx] : null;
                        const label =
                          selectedSettlement.tier === 'outpost'
                            ? 'Raid Camp'
                            : selectedSettlement.isOptionalBranch
                            ? `Attack ${selectedSettlement.branchLabel ?? 'Side'} (Optional)`
                            : subSteps.length > 1 && activeSub
                            ? `Attack ${activeSub.orderLabel} (${nextSubIdx + 1}/${subSteps.length})`
                            : 'Liberate';
                        return (
                          <button
                            type="button"
                            onClick={() =>
                              selectedSettlement.tier === 'outpost'
                                ? onRaidOutpost(selectedSettlement)
                                : onLiberateNode(selectedSettlement)
                            }
                            className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-white text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                              selectedSettlement.isOptionalBranch
                                ? 'bg-orange-500 hover:bg-orange-400'
                                : 'bg-rose-500 hover:bg-rose-400'
                            }`}
                          >
                            <Swords className="w-3.5 h-3.5" />
                            <span>{label}</span>
                          </button>
                        );
                      })()}

                    {selectedSettlement.tier === 'monolith' && (
                      <button
                        type="button"
                        onClick={() => onBattleContinent(selectedContinent)}
                        className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                          isEarthReclaimed
                            ? 'bg-emerald-500 text-[#0B0E14] hover:bg-emerald-400'
                            : 'bg-rose-600 text-white hover:bg-rose-500'
                        }`}
                      >
                        <Swords className="w-3.5 h-3.5" />
                        <span>{isEarthReclaimed ? 'Rematch II-25 Finale' : 'Challenge II-25 Finale'}</span>
                      </button>
                    )}

                    {selectedSettlement.occupiedByDarkness &&
                      selectedSettlement.tier !== 'dungeon' &&
                      selectedSettlement.tier !== 'monolith' &&
                      isSettlementLiberated(selectedSettlement, 'earth') && (() => {
                        const isOp = selectedSettlement.tier === 'outpost';
                        const sweepReq = isOp
                          ? getCampSweepRequirement(selectedSettlement.recommendedCp ?? 40000)
                          : null;
                        const reservePow = isOp ? getCombinedReservePower(gameState) : 0;
                        const lastSweep = isOp ? (salvagedNodes[`sweep_${selectedSettlement.id}`] ?? 0) : 0;
                        const sweepRemSec = isOp ? Math.max(0, Math.ceil((180_000 - (nowMs - lastSweep)) / 1000)) : 0;
                        const canSweep = Boolean(
                          isOp &&
                            sweepReq &&
                            onSweepCampWithTroops &&
                            sweepRemSec === 0 &&
                            reservePow >= sweepReq.requiredTroopPower
                        );
                        return (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                isOp
                                  ? onRaidOutpost(selectedSettlement)
                                  : onStartEscort(selectedSettlement)
                              }
                              className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-emerald-500 text-[#0B0E14] hover:bg-emerald-400 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                            >
                              <Shield className="w-3.5 h-3.5" />
                              <span>{isOp ? 'Patrol' : 'Escort'}</span>
                            </button>
                            {isOp && sweepReq && onSweepCampWithTroops && (
                              <button
                                type="button"
                                disabled={!canSweep}
                                onClick={() => onSweepCampWithTroops(selectedSettlement)}
                                title={`Requires ${sweepReq.requiredTroopPower} Reserve Troop Power (You: ${reservePow})`}
                                className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold font-mono-num flex items-center gap-1 whitespace-nowrap ${
                                  canSweep
                                    ? 'bg-[#B9D86A] text-[#0B0E14] hover:brightness-105'
                                    : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                <Shield className="w-3 h-3" />
                                <span>
                                  {sweepRemSec > 0
                                    ? `Sweep ${sweepRemSec}s`
                                    : `Troop Sweep (${sweepReq.requiredTroopPower} PWR)`}
                                </span>
                              </button>
                            )}
                          </div>
                        );
                      })()}

                    {selectedSettlement.tier === 'shrine' && (() => {
                      const isAwakened = activatedShrines.includes(selectedSettlement.id);
                      const lastTs = salvagedNodes[selectedSettlement.id] ?? 0;
                      const remSec = Math.max(
                        0,
                        Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000)
                      );
                      const canEnergyGather = remSec > 0 && (gameState.energy ?? 0) >= 20;
                      const gatherDisabled = !onGatherPoi || (remSec > 0 && !canEnergyGather);
                      return !isAwakened ? (
                        <button
                          type="button"
                          onClick={() => onActivateShrine(selectedSettlement)}
                          className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Awaken +5%</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={gatherDisabled}
                          onClick={() => onGatherPoi?.(selectedSettlement)}
                          title={canEnergyGather ? 'Spend 20 Energy to gather immediately' : undefined}
                          className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap font-mono-num ${
                            gatherDisabled
                              ? 'bg-emerald-900/50 text-emerald-300 border-emerald-700 cursor-not-allowed'
                              : 'bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {remSec > 0
                              ? canEnergyGather
                                ? `Gather 20⚡ (${remSec}s)`
                                : `Active +5% (${remSec}s)`
                              : 'Gather Mat'}
                          </span>
                        </button>
                      );
                    })()}

                    {selectedSettlement.tier === 'lore' && (
                      <button
                        type="button"
                        onClick={() => {
                          onReadLore(selectedSettlement);
                          setLoreModal(selectedSettlement);
                        }}
                        className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-sky-400 text-[#0B0E14] hover:bg-sky-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{discoveredLore.includes(selectedSettlement.id) ? 'Lore' : '+12✦'}</span>
                      </button>
                    )}
                  </div>
                ) : selectedContinent.id === 'air' && selectedSettlement ? (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(() => {
                      const airGate = getPoiAccessGate(selectedSettlement.id, {
                        reclaimedContinents,
                        liberatedNodes,
                        clearedOutposts,
                      });
                      if (!airGate.unlocked) {
                        const activeTarget = activeAetherisStep
                          ? selectedContinent.settlements?.find(
                              (st) => st.id === activeAetherisStep.settlementId
                            )
                          : null;
                        return (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2.5 py-1 rounded-lg bg-[#1A1320] border border-cyan-500/40 text-cyan-200 text-[10px] font-bold flex items-center gap-1">
                              <Lock className="w-3 h-3 text-cyan-300" />
                              <span>Locked · {airGate.requirementLabel}</span>
                            </span>
                            {activeTarget && (
                              <button
                                type="button"
                                onClick={() => handleSelectSettlement(selectedContinent, activeTarget)}
                                className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Compass className="w-3 h-3" />
                                <span>Go to {activeAetherisStep?.orderLabel}</span>
                              </button>
                            )}
                          </div>
                        );
                      }

                      const airSteps = AETHERIS_CAMPAIGN.filter(
                        (st) => st.settlementId === selectedSettlement.id
                      );
                      const airStepIdx = airSteps.findIndex((st) => !isAetherisStepDone(st));
                      const airStep =
                        airSteps.length > 0
                          ? airSteps[airStepIdx >= 0 ? airStepIdx : airSteps.length - 1]
                          : undefined;
                      const airPartLabel =
                        airSteps.length > 1 && airStepIdx >= 0
                          ? ` (${airStepIdx + 1}/${airSteps.length})`
                          : '';
                      const isCrown = selectedSettlement.id === 'fallen_aether_crown';
                      const isLiberatedAir = isCrown
                        ? isAirReclaimed ||
                          liberatedNodes.includes('fallen_aether_crown') ||
                          liberatedNodes.includes('air_harbinger')
                        : isSettlementLiberated(selectedSettlement, 'air');
                      const mappedDungeonId: DungeonId | null =
                        selectedSettlement.id === 'cloudspire_citadel'
                          ? 'aether_cloudspire'
                          : selectedSettlement.id === 'solaris_citadel'
                          ? 'aether_solaris'
                          : selectedSettlement.id === 'tempest_eyrie'
                          ? 'aether_tempest'
                          : selectedSettlement.id === 'fallen_aether_crown'
                          ? 'aether_zephyria'
                          : null;
                      const dCfg = mappedDungeonId ? DUNGEON_CONFIGS[mappedDungeonId] : null;
                      const dClears = mappedDungeonId
                        ? gameState.dungeonClears?.[mappedDungeonId] ?? []
                        : [];
                      const dNormalDone =
                        dClears.includes('normal') ||
                        dClears.includes('hard') ||
                        dClears.includes('insane');
                      const dHardDone = dClears.includes('hard') || dClears.includes('insane');

                      return (
                        <>
                          {isCrown && (
                            <button
                              type="button"
                              onClick={() => onBattleContinent(selectedContinent)}
                              className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                isLiberatedAir
                                  ? 'bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300'
                                  : 'bg-rose-600 text-white hover:bg-rose-500'
                              }`}
                            >
                              <Swords className="w-3.5 h-3.5" />
                              <span>
                                {isLiberatedAir
                                  ? 'Rematch III-FIN Finale'
                                  : 'Challenge III-FIN Finale'}
                              </span>
                            </button>
                          )}

                          {!isCrown &&
                            selectedSettlement.occupiedByDarkness &&
                            !isLiberatedAir && (
                              <button
                                type="button"
                                onClick={() =>
                                  selectedSettlement.tier === 'outpost' ||
                                  selectedSettlement.tier === 'megacamp'
                                    ? onRaidOutpost(selectedSettlement)
                                    : onLiberateNode(selectedSettlement)
                                }
                                className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-white text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                  selectedSettlement.tier === 'megacamp'
                                    ? 'bg-fuchsia-600 hover:bg-fuchsia-500'
                                    : 'bg-rose-500 hover:bg-rose-400'
                                }`}
                              >
                                <Swords className="w-3.5 h-3.5" />
                                <span>
                                  {selectedSettlement.tier === 'megacamp'
                                    ? 'Assault Armada'
                                    : selectedSettlement.tier === 'outpost'
                                    ? `Raid ${airStep?.orderLabel ?? 'Camp'}`
                                    : airStep
                                    ? `Attack ${airStep.orderLabel}${airPartLabel}`
                                    : 'Liberate'}
                                </span>
                              </button>
                            )}

                          {!isCrown &&
                            selectedSettlement.occupiedByDarkness &&
                            isLiberatedAir &&
                            selectedSettlement.tier !== 'dungeon' && (
                              <button
                                type="button"
                                onClick={() =>
                                  selectedSettlement.tier === 'outpost'
                                    ? onRaidOutpost(selectedSettlement)
                                    : onLiberateNode(selectedSettlement)
                                }
                                className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-[#1D283A] hover:bg-[#27364F] text-cyan-200 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Swords className="w-3 h-3" />
                                <span>
                                  {airStep ? `Skirmish ${airStep.orderLabel}` : 'Skirmish'}
                                </span>
                              </button>
                            )}

                          {mappedDungeonId && dCfg && onEnterDungeonDifficulty && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onEnterDungeonDifficulty(selectedSettlement, 'normal')
                                }
                                className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                  !dNormalDone
                                    ? 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                                    : 'bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300'
                                }`}
                              >
                                <SwordStaffCrestIcon size={12} />
                                <span>
                                  {dCfg.shortTitle} · N (Lv.{dCfg.levelByDifficulty.normal})
                                </span>
                              </button>
                              <button
                                type="button"
                                disabled={!dNormalDone}
                                onClick={() =>
                                  onEnterDungeonDifficulty(selectedSettlement, 'hard')
                                }
                                className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                  dNormalDone
                                    ? 'bg-fuchsia-500 text-white hover:bg-fuchsia-400'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                }`}
                              >
                                <Flame className="w-3 h-3" />
                                <span>Hard</span>
                              </button>
                              {dCfg.supportsInsane && (
                                <button
                                  type="button"
                                  disabled={!dHardDone}
                                  onClick={() =>
                                    onEnterDungeonDifficulty(selectedSettlement, 'insane')
                                  }
                                  className={`pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap ${
                                    dHardDone
                                      ? 'bg-rose-600 text-white hover:bg-rose-500'
                                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Insane</span>
                                </button>
                              )}
                            </>
                          )}
                          {selectedSettlement.tier === 'tower' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenSkyPagoda?.()}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-cyan-400 text-[#0B0E14] hover:bg-cyan-300 text-[10px] font-extrabold flex items-center gap-1.5 whitespace-nowrap"
                              >
                                <svg
                                  viewBox="0 0 16 16"
                                  width={14}
                                  height={14}
                                  shapeRendering="crispEdges"
                                  className="shrink-0"
                                >
                                  <rect x="7" y="1" width="2" height="2" fill="#0B0E14" />
                                  <rect x="5" y="3" width="6" height="1" fill="#FBBF24" />
                                  <rect x="6" y="4" width="4" height="2" fill="#F8FAFC" />
                                  <rect x="7" y="4" width="2" height="1" fill="#0284C7" />
                                  <rect x="3" y="6" width="10" height="1" fill="#FBBF24" />
                                  <rect x="5" y="7" width="6" height="2" fill="#E0F2FE" />
                                  <rect x="7" y="7" width="2" height="1" fill="#0284C7" />
                                  <rect x="2" y="9" width="12" height="1" fill="#F59E0B" />
                                  <rect x="4" y="10" width="8" height="3" fill="#CBD5E1" />
                                  <rect x="7" y="11" width="2" height="2" fill="#0B0E14" />
                                  <rect x="1" y="13" width="14" height="2" fill="#475569" />
                                </svg>
                                <span>
                                  Enter Sky Pagoda (Tier {gameState.skyPagodaHighestTier ?? 0}/100)
                                </span>
                              </button>
                              <span className="px-2 py-1 rounded-lg bg-[#0E1E2B] border border-cyan-500/40 text-cyan-200 text-[10px] font-bold">
                                ∞ Unlimited Tries · No Keys
                              </span>
                            </>
                          )}
                          {selectedSettlement.tier === 'wreck' && (() => {
                            const lastTs = salvagedNodes[selectedSettlement.id] ?? 0;
                            const remSec = Math.max(
                              0,
                              Math.ceil((WRECK_COOLDOWN_MS - (nowMs - lastTs)) / 1000)
                            );
                            const canEnergySalvage = remSec > 0 && (gameState.energy ?? 0) >= 20;
                            const salvageDisabled = remSec > 0 && !canEnergySalvage;
                            return (
                              <button
                                type="button"
                                disabled={salvageDisabled}
                                onClick={() => onSalvageWreck(selectedSettlement)}
                                className={`pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap font-mono-num ${
                                  salvageDisabled
                                    ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                                    : 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                                }`}
                              >
                                <Ship className="w-3.5 h-3.5" />
                                <span>
                                  {remSec > 0
                                    ? canEnergySalvage
                                      ? `20⚡ (${remSec}s)`
                                      : `${remSec}s`
                                    : 'Salvage Sky-Wreck'}
                                </span>
                              </button>
                            );
                          })()}
                          {selectedSettlement.tier === 'cove' && (
                            <button
                              type="button"
                              onClick={() => onInteractSmuggler('buy')}
                              className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-fuchsia-500 text-white hover:bg-fuchsia-400 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                            >
                              <Anchor className="w-3.5 h-3.5" />
                              <span>Black Market</span>
                            </button>
                          )}
                          {selectedSettlement.tier === 'monolith' && onUseAetherForgeAltar && (
                            <>
                              <button
                                type="button"
                                onClick={() => onUseAetherForgeAltar(selectedSettlement)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-sky-400 text-[#0B0E14] hover:bg-sky-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Aetherforge Blessing (4,500G)</span>
                              </button>
                              {gameState.earthBlessing && gameState.earthBlessing.battlesRemaining > 0 && (
                                <span className="px-2 py-1 rounded-lg bg-sky-950/70 border border-sky-500/50 text-sky-200 text-[10px] font-bold">
                                  +{gameState.earthBlessing.atkPct}% ATK / +{gameState.earthBlessing.defPct}% DEF ({gameState.earthBlessing.battlesRemaining} left)
                                </span>
                              )}
                            </>
                          )}
                          {selectedSettlement.tier === 'shrine' && (() => {
                            const isAwakened = activatedShrines.includes(selectedSettlement.id);
                            return !isAwakened ? (
                              <button
                                type="button"
                                onClick={() => onActivateShrine(selectedSettlement)}
                                className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Awaken</span>
                              </button>
                            ) : (
                              <span className="px-2 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-[10px] font-bold">
                                ✓ Shrine Awakened
                              </span>
                            );
                          })()}

                          {selectedSettlement.tier === 'lore' && (
                            <button
                              type="button"
                              onClick={() => {
                                onReadLore(selectedSettlement);
                                setLoreModal(selectedSettlement);
                              }}
                              className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-sky-400 text-[#0B0E14] hover:bg-sky-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>{discoveredLore.includes(selectedSettlement.id) ? 'Lore' : '+12✦'}</span>
                            </button>
                          )}
                        </>
                      );
                    })()}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {selectedSettlement && selectedSettlement.occupiedByDarkness && !isSettlementLiberated(selectedSettlement, selectedContinent.id) && (
                      <button
                        type="button"
                        onClick={() =>
                          selectedSettlement.tier === 'outpost'
                            ? onRaidOutpost(selectedSettlement)
                            : onLiberateNode(selectedSettlement)
                        }
                        className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-rose-500 text-white hover:bg-rose-400 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                      >
                        <Swords className="w-3.5 h-3.5" />
                        <span>{selectedSettlement.tier === 'outpost' ? 'Raid Camp' : 'Liberate'}</span>
                      </button>
                    )}

                    {selectedSettlement && selectedSettlement.tier === 'shrine' && (() => {
                      const isAwakened = activatedShrines.includes(selectedSettlement.id);
                      return !isAwakened ? (
                        <button
                          type="button"
                          onClick={() => onActivateShrine(selectedSettlement)}
                          className="pixel-btn px-3 py-1.5 rounded-lg border border-[#0B0E14] bg-emerald-400 text-[#0B0E14] hover:bg-emerald-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Awaken</span>
                        </button>
                      ) : (
                        <span className="px-2 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 text-[10px] font-bold">
                          ✓ Shrine Awakened
                        </span>
                      );
                    })()}

                    {selectedSettlement && selectedSettlement.tier === 'lore' && (
                      <button
                        type="button"
                        onClick={() => {
                          onReadLore(selectedSettlement);
                          setLoreModal(selectedSettlement);
                        }}
                        className="pixel-btn px-2.5 py-1.5 rounded-lg border border-[#0B0E14] bg-sky-400 text-[#0B0E14] hover:bg-sky-300 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{discoveredLore.includes(selectedSettlement.id) ? 'Lore' : '+12✦'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                {onActivateVanguardSiege &&
                  selectedSettlement &&
                  (selectedSettlement.tier === 'outpost' ||
                    selectedSettlement.tier === 'megacamp' ||
                    selectedSettlement.tier === 'dungeon' ||
                    selectedSettlement.tier === 'monolith' ||
                    selectedSettlement.tier === 'capital' ||
                    Boolean(townThreats[selectedSettlement.id])) && (() => {
                      const hasVanguard = Boolean(gameState.siegeBuff);
                      const availT1 = getTotalTroopCount(normalizeTroops(gameState.armyReserve));
                      return (
                        <button
                          type="button"
                          disabled={!hasVanguard && availT1 < 4}
                          onClick={onActivateVanguardSiege}
                          title={
                            hasVanguard
                              ? `${gameState.siegeBuff?.label} — Click to stand down`
                              : 'Commit 4-12 T1 Reserve Troops to weaken Boss HP & Armor/Shield for 1 battle (soldiers return after battle)'
                          }
                          className={`pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#0B0E14] text-[10px] font-extrabold whitespace-nowrap ${
                            hasVanguard
                              ? 'bg-amber-400 text-[#0B0E14] hover:bg-amber-300'
                              : availT1 >= 4
                              ? 'bg-[#1D283A] border-amber-400/60 text-amber-200 hover:bg-[#27364F]'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Shield className="w-3 h-3" />
                          <span>
                            {hasVanguard
                              ? `Vanguard -${gameState.siegeBuff?.bossHpCutPct}% HP`
                              : `Vanguard (${availT1}/4)`}
                          </span>
                        </button>
                      );
                    })()}

                {!isAtSelected && (
                  <button
                    type="button"
                    onClick={handleTravel}
                    className="pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500 border border-[#0B0E14] text-white text-[10px] font-extrabold whitespace-nowrap"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Travel</span>
                  </button>
                )}

                {selectedContinent.id === 'water' &&
                  !terravoraUnlocked &&
                  isNearingEndOfAct1(gameState) &&
                  onOpenAct2SneakPeek && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onOpenAct2SneakPeek();
                      }}
                      title="Scout the Eastern Horizon beyond the Storm-Wall"
                      className="pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-orange-400 border border-[#0B0E14] text-[#0B0E14] hover:brightness-105 text-[10px] font-extrabold whitespace-nowrap"
                    >
                      <ContinentCrestLogo continent="horizon" size={14} framed={false} />
                      <span>Eastern Horizon</span>
                    </button>
                  )}

                {isReclaimed && (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setShowCompletedActs((v) => !v);
                    }}
                    className={`pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#0B0E14] text-[10px] font-extrabold whitespace-nowrap ${
                      showCompletedActs
                        ? 'bg-emerald-500/90 text-[#0B0E14]'
                        : 'bg-[#1D283A] text-amber-200 hover:bg-[#27364F]'
                    }`}
                  >
                    {showCompletedActs ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    <span>{showCompletedActs ? 'Hide Locations' : 'Show Locations'}</span>
                  </button>
                )}

                {((!selectedSettlement &&
                  selectedContinent.id !== 'earth' &&
                  selectedContinent.id !== 'air') ||
                  selectedSettlement?.id === 'valenport' ||
                  (selectedContinent.id !== 'earth' &&
                    selectedContinent.id !== 'air' &&
                    selectedSettlement?.tier === 'capital') ||
                  selectedSettlement?.id === 'split_mesa_crag') && (
                  <button
                    type="button"
                    onClick={() => onBattleContinent(selectedContinent)}
                    title={`${selectedContinent.name} Finale`}
                    className="pixel-btn flex items-center gap-1 px-2.5 py-1.5 rounded-sm bg-sky-500 border border-[#0B0E14] text-white text-[10px] font-extrabold whitespace-nowrap"
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>{isReclaimed ? 'Patrol' : 'Finale'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pixelated Town Viewing Screen (Interior + Fortified Wall + Upgrade + Garrison) */}
      {viewerTarget && (
        <TownViewerModal
          settlement={viewerTarget.settlement}
          continent={viewerTarget.continent}
          state={gameState}
          onClose={() => setViewerSettlementId(null)}
          onUpgradeSettlement={(id) => onUpgradeSettlement?.(id)}
          onDistributeTroop={onDistributeTroop}
          onOpenGarrisonDirectory={() => setGarrisonModalOpen(true)}
          onUseHubMarket={onUseHubMarket}
          onDefendPrologue={onDefendPrologue}
          onLiberateNode={onLiberateNode}
          onGoToStory={onGoToStory}
          onDefendOrRecaptureTown={onDefendOrRecaptureTown}
        />
      )}

      {/* Unified 5 Army Corps Command Console */}
      {garrisonModalOpen && (
        <BarracksModal
          state={gameState}
          initialTab="regiments"
          showTrainTab={false}
          onClose={() => setGarrisonModalOpen(false)}
          onTrainTroops={() => {}}
          onDistributeTroop={onDistributeTroop}
          onBulkDistribute={onBulkDistribute}
          onToggleAutoGarrison={onToggleAutoGarrison}
          onInspectTown={(townId) => {
            setGarrisonModalOpen(false);
            setViewerSettlementId(townId);
          }}
          onDefendOrRecaptureTown={onDefendOrRecaptureTown}
          onRecruitCorpsTroop={onRecruitCorpsTroop}
          onPromoteCorps={onPromoteCorps}
          onDeployCorps={onDeployCorps}
          onCollectCorpsSpoils={onCollectCorpsSpoils}
          onAutoDeployCorps={onAutoDeployCorps}
          onOpenOutposts={
            onOpenOutposts
              ? () => {
                  setGarrisonModalOpen(false);
                  onOpenOutposts();
                }
              : undefined
          }
        />
      )}
    </div>
  );
});
