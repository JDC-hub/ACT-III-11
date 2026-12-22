import React, { useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import {
  ArrowUpCircle,
  CheckCircle2,
  Compass,
  Eye,
  Map as MapIcon,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  ArmyCorpsId,
  ArmyCorpsRole,
  CorpsDeployPlacement,
  GameState,
  RegimentRole,
  TroopTier,
  TroopUnitId,
} from '../types/game';
import {
  SETTLEMENT_RANK_META,
  getProtectingCityForSettlement,
  getSettlementRank,
  hasAetherisUnlocked,
  hasTerravoraUnlocked,
  isDefendableSettlementRank,
} from '../data/gameData';
import { CONTINENTS } from '../data/worldMapData';
import {
  ARMY_CORPS_ROLES,
  ARMY_CORPS_ROLE_META,
  CORPS_MAX_TROOPS,
  MAX_ARMY_CORPS,
  TROOP_UNITS,
  TROOP_UNIT_IDS,
  computeCorpsHeroBonuses,
  deriveCorpsFromState,
  getAllConqueredHubs,
  getCorpsGarrisonedAt,
  getCorpsPower,
  getCorpsPromoteCost,
  getCorpsTroopCount,
  getPatrolAmbushMitigationPct,
  getTotalPendingCorpsSpoils,
  getTrainBatchCost,
  isTroopTierUnlocked,
} from '../data/troopData';
import { formatCompact } from '../utils/format';
import {
  SCAVENGE_RESOURCE_META,
  getCorpsScavengeMultipliers,
} from '../data/troopResourceZones';
import { CorpsDeployMapModal } from './CorpsDeployMapModal';
import { ResourceSprite } from './ResourceArt';
import { ArmyCorpsLogo, ArmyCorpsRoleLogo, SettlementRankLogo, UnitLogo } from './TroopArt';

export type BarracksTab = 'regiments' | 'directory' | 'train' | 'dispatches' | 'patrols';

interface BarracksModalProps {
  state: GameState;
  initialTab?: BarracksTab;
  showTrainTab?: boolean;
  onClose: () => void;
  onTrainTroops: (unitId: TroopUnitId, count: number) => void;
  onQuickTrainTroops?: (unitId: TroopUnitId, count: number) => void;
  onQuickFinishTraining?: () => void;
  onQuickTrainSquad?: (perUnitCount: number) => void;
  onDistributeTroop: (townId: string, unitId: TroopUnitId, delta: number) => void;
  onBulkDistribute: (mode: 'auto_fill' | 'split' | 'recall_all') => void;
  onInspectTown?: (townId: string) => void;
  onDefendOrRecaptureTown: (townId: string) => void;
  onAssaultCapturedTown?: (townId: string) => void;
  onToggleAutoGarrison?: () => void;
  onPromoteTroop?: (unitId: TroopUnitId, fromTier: 1 | 2, count: number) => void;
  onStartDispatch?: (defId: string, unitId: TroopUnitId, tier: TroopTier, count: number) => void;
  onClaimDispatch?: (dispatchId: string) => void;
  onAssignPatrol?: (regionId: string, unitId: TroopUnitId, delta: number) => void;
  onClaimPatrol?: (regionId: string) => void;
  onRecallPatrol?: (regionId: string) => void;
  // Legacy regiment props (kept optional for compatibility)
  onUpgradeRegiment?: (unitId: TroopUnitId, levels: 1 | 5) => void;
  onPromoteRegiment?: (unitId: TroopUnitId) => void;
  onSetRegimentRole?: (unitId: TroopUnitId, role: RegimentRole) => void;
  onLaunchRegimentExpedition?: (unitId: TroopUnitId, missionDefId: string) => void;
  onClaimRegimentExpedition?: (unitId: TroopUnitId) => void;
  onAutoAssignRegiments?: () => void;
  onClaimAllRegimentSpoils?: () => void;
  onToggleAutoRecruit?: () => void;
  // 5 Army Corps handlers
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
}

export const BarracksModal: React.FC<BarracksModalProps> = ({
  state,
  initialTab = 'regiments',
  showTrainTab = true,
  onClose,
  onDefendOrRecaptureTown,
  onInspectTown,
  onRecruitCorpsTroop,
  onPromoteCorps,
  onDeployCorps,
  onCollectCorpsSpoils,
  onAutoDeployCorps,
  onOpenOutposts,
}) => {
  const [tab, setTab] = useState<'corps' | 'directory'>(
    !showTrainTab || initialTab === 'directory' ? 'directory' : 'corps'
  );
  const [expandedCorpsId, setExpandedCorpsId] = useState<ArmyCorpsId>('corps_1');
  const [hubActFilter, setHubActFilter] = useState<'all' | 'water' | 'earth' | 'air'>('all');
  const [deployMapTarget, setDeployMapTarget] = useState<{
    corpsId: ArmyCorpsId;
    initialRole: Exclude<ArmyCorpsRole, 'idle'>;
  } | null>(null);

  const terraUnlocked = hasTerravoraUnlocked(state);
  const airUnlocked = hasAetherisUnlocked(state);
  const tier2Unlocked = isTroopTierUnlocked(2, state);
  const corpsList = deriveCorpsFromState(state);
  const bonuses = computeCorpsHeroBonuses(corpsList);
  const spoils = getTotalPendingCorpsSpoils(corpsList);
  const hasAnySpoils =
    spoils.gold > 0 ||
    spoils.wood > 0 ||
    spoils.stone > 0 ||
    spoils.ore > 0 ||
    spoils.refinedOre > 0 ||
    spoils.shards > 0 ||
    spoils.crests > 0;

  const conqueredHubs = getAllConqueredHubs(state);
  const defendedCount = corpsList.filter(
    (c) => c.role === 'garrison' && c.targetSettlementId
  ).length;
  const capturedHubs = conqueredHubs.filter(
    (h) => state.townThreats?.[h.id]?.status === 'captured'
  );
  const filteredHubs = conqueredHubs.filter((h) => {
    if (hubActFilter === 'all') return true;
    return h.continentId === hubActFilter;
  });

  const ambushMitigationPct = getPatrolAmbushMitigationPct({
    mapPatrols: state.mapPatrols,
    armyCorps: corpsList,
  });

  const wood = state.materials.wood ?? 0;
  const stone = state.materials.stone ?? 0;
  const refinedOre = state.materials.refinedOre ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92dvh] overflow-hidden rounded-2xl bg-[#141A26] border-2 border-[#0B0E14] pixel-panel text-white shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#0F141E] border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ArmyCorpsLogo
              emblemColor="#FBBF24"
              emblemShape="shield"
              role="garrison"
              size={26}
            />
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-extrabold font-pixel truncate text-amber-200">
                Legion Command ({corpsList.length}/{MAX_ARMY_CORPS})
              </h3>
              <div className="text-[10px] text-slate-400">
                Max 5 Legions · {defendedCount}/5 Settlements Defended
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenOutposts && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenOutposts();
                }}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/50 text-amber-200 hover:bg-amber-500/25 text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap"
                title="Open World Map Outposts & Dispatches"
              >
                <Compass className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Outposts &amp; Dispatches</span>
                <span className="sm:hidden">Dispatches</span>
              </button>
            )}
            <PixelGuideButton guideId="barracks" size="sm" />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-[#1A2130] text-slate-400 hover:text-white shrink-0"
              aria-label="Close Barracks"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Summary Resource Strip + Tabs */}
        <div className="px-3 sm:px-4 pt-2.5 pb-2 bg-[#111622] border-b border-slate-800 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              {showTrainTab && (
                <button
                  type="button"
                  onClick={() => setTab('corps')}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold border transition flex items-center gap-1.5 ${
                    tab === 'corps'
                      ? 'bg-amber-400 border-[#0B0E14] text-[#0B0E14]'
                      : 'bg-[#1A2233] border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5" />
                  <span>Legions (5)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setTab('directory')}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold border transition flex items-center gap-1.5 ${
                  tab === 'directory'
                    ? 'bg-sky-400 border-[#0B0E14] text-[#0B0E14]'
                    : 'bg-[#1A2233] border-slate-700 text-slate-300 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Settlements ({defendedCount}/5)</span>
                {capturedHubs.length > 0 && (
                  <span className="px-1 rounded bg-rose-500 text-white text-[9px] font-mono-num">
                    {capturedHubs.length}
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5 text-[10px] font-mono-num text-slate-300 flex-wrap">
              <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                <ResourceSprite kind="gold" size={12} />
                {formatCompact(state.gold)}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-200 font-bold">
                <ResourceSprite kind="wood" size={12} />
                {wood}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-200 font-bold">
                <ResourceSprite kind="stone" size={12} />
                {stone}
              </span>
              {tier2Unlocked && (
                <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                  <ResourceSprite kind="ore" size={12} />
                  {refinedOre} Ref.
                </span>
              )}
            </div>
          </div>

          {/* Hero Passive Stats & Global Controls */}
          <div className="p-2 rounded-xl bg-[#0D121D] border border-slate-800 flex items-center justify-between gap-2 flex-wrap">
            <div className="text-[10px] font-mono-num text-slate-300 flex items-center gap-x-2.5 gap-y-1 flex-wrap">
              <span className="text-emerald-300 font-bold">
                {bonuses.totalSoldiers}/{bonuses.commandCap} Troops
              </span>
              <span>PWR <strong className="text-amber-300">{formatCompact(bonuses.armyPower)}</strong></span>
              <span className="text-slate-500">·</span>
              <span>+{bonuses.atk} ATK</span>
              <span>+{bonuses.hp} HP</span>
              <span>+{bonuses.def} DEF</span>
              {ambushMitigationPct > 0 && (
                <span className="text-emerald-300 font-bold">-{ambushMitigationPct}% Ambush</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {onAutoDeployCorps && (
                <button
                  type="button"
                  onClick={onAutoDeployCorps}
                  className="px-2 py-1 rounded-lg bg-sky-950/90 hover:bg-sky-900 border border-sky-400/60 text-sky-200 text-[10px] font-extrabold transition"
                >
                  Auto-Deploy
                </button>
              )}
              {onCollectCorpsSpoils && hasAnySpoils && (
                <button
                  type="button"
                  onClick={() => onCollectCorpsSpoils()}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 border border-[#0B0E14] text-[#0B0E14] text-[10px] font-extrabold inline-flex items-center gap-1 transition"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Collect Spoils</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-2.5">
          {tab === 'corps' && (
            <>
              {corpsList.map((corps) => {
                const count = getCorpsTroopCount(corps);
                const power = getCorpsPower(corps);
                const roleMeta = ARMY_CORPS_ROLE_META[corps.role];
                const isExpanded = expandedCorpsId === corps.id;
                const garrisonHub = corps.targetSettlementId
                  ? conqueredHubs.find((h) => h.id === corps.targetSettlementId)
                  : null;
                const hasSpoils =
                  (corps.pendingGold ?? 0) +
                    (corps.pendingWood ?? 0) +
                    (corps.pendingStone ?? 0) +
                    (corps.pendingOre ?? 0) +
                    (corps.pendingRefinedOre ?? 0) +
                    (corps.pendingShards ?? 0) +
                    (corps.pendingCrests ?? 0) >
                  0;
                const promoteCost = getCorpsPromoteCost(corps);
                const canPromote =
                  tier2Unlocked &&
                  corps.tier === 1 &&
                  count >= promoteCost.minTroops &&
                  state.gold >= promoteCost.gold &&
                  refinedOre >= promoteCost.refinedOre;

                return (
                  <div
                    key={corps.id}
                    className="rounded-xl bg-[#101622] border-2 p-2.5 sm:p-3 space-y-2.5 transition"
                    style={{ borderColor: isExpanded ? corps.emblemColor : '#1E293B' }}
                  >
                    {/* Corps Header Row */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setExpandedCorpsId(isExpanded ? ('' as ArmyCorpsId) : corps.id)}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                      >
                        <ArmyCorpsLogo
                          emblemColor={corps.emblemColor}
                          emblemShape={corps.emblemShape}
                          tier={corps.tier}
                          role={corps.role}
                          size={38}
                          showTier
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-extrabold font-pixel text-white truncate">
                              {corps.name}
                            </span>
                            <span
                              className="px-1.5 py-0.5 rounded border text-[9px] font-extrabold inline-flex items-center gap-1"
                              style={{
                                borderColor: roleMeta.accent,
                                color: roleMeta.accent,
                                backgroundColor: '#0B0E14',
                              }}
                            >
                              <ArmyCorpsRoleLogo role={corps.role} size={10} color={roleMeta.accent} />
                              {corps.role === 'garrison' && garrisonHub && (
                                <SettlementRankLogo
                                  rank={getSettlementRank(garrisonHub.id, garrisonHub.tier)}
                                  size={11}
                                />
                              )}
                              <span>
                                {corps.role === 'garrison' && garrisonHub
                                  ? garrisonHub.name
                                  : corps.role === 'patrol' || corps.role === 'scavenge'
                                  ? corps.targetLocationLabel ??
                                    `${roleMeta.label} · ${
                                      corps.continentId === 'air'
                                        ? 'Aetheris'
                                        : corps.continentId === 'earth'
                                        ? 'Terravora'
                                        : 'Pelagos'
                                    }`
                                  : roleMeta.label}
                              </span>
                            </span>
                            {corps.role === 'scavenge' && (() => {
                              const scMult = getCorpsScavengeMultipliers(corps);
                              if (!scMult.zone || scMult.zone.richness === 'lean') return null;
                              const rm = SCAVENGE_RESOURCE_META[scMult.zone.resource];
                              return (
                                <span
                                  className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold inline-flex items-center gap-0.5 ${scMult.zone.badgeCls}`}
                                  title={scMult.zone.description}
                                >
                                  <ResourceSprite kind={rm.sprite} size={10} interactive={false} />
                                  <span>{scMult.zone.richness === 'rich' ? 'Rich' : '+'} {rm.shortLabel}</span>
                                </span>
                              );
                            })()}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap">
                            <span>
                              Troops: <strong className="text-white">{count}/{CORPS_MAX_TROOPS}</strong>
                            </span>
                            <span>
                              PWR: <strong className="text-amber-300">{formatCompact(power)}</strong>
                            </span>
                            {hasSpoils && (
                              <span className="text-emerald-300 font-bold">
                                Spoils Ready!
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                        {tier2Unlocked && corps.tier === 1 && onPromoteCorps && (
                          <button
                            type="button"
                            disabled={!canPromote}
                            onClick={() => onPromoteCorps(corps.id)}
                            className="px-2 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/70 text-cyan-200 text-[10px] font-extrabold inline-flex items-center gap-1 disabled:opacity-40"
                            title={`Promote ${corps.name} to Tier 2 (${promoteCost.gold}G · ${promoteCost.refinedOre} Refined Ore · min ${promoteCost.minTroops} troops)`}
                          >
                            <ArrowUpCircle className="w-3 h-3" />
                            <span>T2</span>
                          </button>
                        )}
                        {onCollectCorpsSpoils && hasSpoils && (
                          <button
                            type="button"
                            onClick={() => onCollectCorpsSpoils(corps.id)}
                            className="px-2 py-1 rounded-lg bg-amber-400 text-[#0B0E14] text-[10px] font-extrabold"
                          >
                            Collect
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCorpsId(isExpanded ? ('' as ArmyCorpsId) : corps.id)
                          }
                          className="px-2 py-1 rounded-lg bg-[#1A2233] border border-slate-700 text-[10px] font-bold text-slate-200"
                        >
                          {isExpanded ? 'Hide' : 'Manage'}
                        </button>
                      </div>
                    </div>

                    {/* Pending Spoils Strip */}
                    {hasSpoils && (
                      <div className="px-2 py-1 rounded-lg bg-[#0B141A] border border-emerald-500/35 flex items-center gap-2.5 flex-wrap text-[10px] font-mono-num">
                        {(corps.pendingGold ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <ResourceSprite kind="gold" size={11} />+{corps.pendingGold}
                          </span>
                        )}
                        {(corps.pendingWood ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-amber-200">
                            <ResourceSprite kind="wood" size={11} />+{corps.pendingWood}
                          </span>
                        )}
                        {(corps.pendingStone ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-slate-200">
                            <ResourceSprite kind="stone" size={11} />+{corps.pendingStone}
                          </span>
                        )}
                        {(corps.pendingOre ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-sky-300">
                            <ResourceSprite kind="ore" size={11} />+{corps.pendingOre}
                          </span>
                        )}
                        {(corps.pendingRefinedOre ?? 0) > 0 && (
                          <span className="text-cyan-200">+{corps.pendingRefinedOre} Ref.Ore</span>
                        )}
                        {(corps.pendingShards ?? 0) > 0 && (
                          <span className="inline-flex items-center gap-1 text-orange-300">
                            <ResourceSprite kind="starShards" size={11} />+{corps.pendingShards}
                          </span>
                        )}
                        {(corps.pendingCrests ?? 0) > 0 && (
                          <span className="text-fuchsia-300">+{corps.pendingCrests} Crest</span>
                        )}
                      </div>
                    )}

                    {/* Deployment Orders Bar */}
                    {onDeployCorps && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-800/80">
                        {ARMY_CORPS_ROLES.map((rk) => {
                          const rm = ARMY_CORPS_ROLE_META[rk];
                          const active = corps.role === rk;
                          return (
                            <button
                              key={rk}
                              type="button"
                              onClick={() => {
                                if (rk === 'idle') {
                                  onDeployCorps(corps.id, 'idle', corps.continentId, null, {
                                    mapX: null,
                                    mapZ: null,
                                    locationLabel: null,
                                    scavengeZoneId: null,
                                  });
                                } else {
                                  setDeployMapTarget({ corpsId: corps.id, initialRole: rk });
                                }
                              }}
                              className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border inline-flex items-center gap-1 transition ${
                                active
                                  ? 'text-[#0B0E14] border-[#0B0E14]'
                                  : 'bg-[#161D2C] border-slate-700 text-slate-300 hover:text-white'
                              }`}
                              style={active ? { backgroundColor: rm.accent } : undefined}
                              title={
                                rk === 'idle'
                                  ? 'Recall corps to Barracks'
                                  : `Open world map to place ${corps.name} for ${rm.label}`
                              }
                            >
                              <ArmyCorpsRoleLogo
                                role={rk}
                                size={11}
                                color={active ? '#0B0E14' : rm.accent}
                              />
                              <span>{rm.label}</span>
                            </button>
                          );
                        })}

                        {corps.role !== 'idle' && (
                          <button
                            type="button"
                            onClick={() =>
                              setDeployMapTarget({
                                corpsId: corps.id,
                                initialRole: corps.role as Exclude<ArmyCorpsRole, 'idle'>,
                              })
                            }
                            className="ml-auto px-2.5 py-1 rounded-lg bg-[#0B0E14] hover:bg-[#172033] border border-amber-500/60 hover:border-amber-300 text-[10px] font-extrabold text-amber-200 inline-flex items-center gap-1.5 transition max-w-full"
                            title="Open deployment world map to reposition this corps"
                          >
                            <MapPin className="w-3 h-3 shrink-0" style={{ color: roleMeta.accent }} />
                            {corps.role === 'garrison' && garrisonHub && (
                              <SettlementRankLogo
                                rank={getSettlementRank(garrisonHub.id, garrisonHub.tier)}
                                size={12}
                              />
                            )}
                            <span className="truncate max-w-[165px]">
                              {corps.role === 'garrison' && garrisonHub
                                ? `${garrisonHub.name} [${SETTLEMENT_RANK_META[getSettlementRank(garrisonHub.id, garrisonHub.tier)].label}]`
                                : corps.targetLocationLabel ??
                                  `${
                                    corps.continentId === 'air'
                                      ? 'Aetheris'
                                      : corps.continentId === 'earth'
                                      ? 'Terravora'
                                      : 'Pelagos'
                                  } (Pick Spot)`}
                            </span>
                            <MapIcon className="w-3 h-3 text-slate-400 shrink-0" />
                          </button>
                        )}
                      </div>
                    )}

                    {/* Expanded Troop Composition & Recruitment */}
                    {isExpanded && (
                      <div className="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-1.5">
                        {TROOP_UNIT_IDS.map((uid) => {
                          const def = TROOP_UNITS[uid];
                          const qty = corps.troops[uid] ?? 0;
                          const c1 = getTrainBatchCost(uid, 1);
                          const canAdd1 =
                            count < CORPS_MAX_TROOPS &&
                            state.gold >= c1.gold &&
                            wood >= c1.wood &&
                            stone >= c1.stone;
                          return (
                            <div
                              key={uid}
                              className="p-2 rounded-lg bg-[#0C111C] border border-slate-800 flex flex-col gap-1.5"
                            >
                              <div className="flex items-center gap-1.5">
                                <UnitLogo unitId={uid} size={26} count={qty} showTier={false} />
                                <div className="min-w-0 leading-tight">
                                  <div className="text-[10px] font-extrabold text-white truncate">
                                    {def.name}
                                  </div>
                                  <div className="text-[9px] font-mono-num text-slate-400">
                                    {c1.gold}G·{c1.wood}W·{c1.stone}S
                                  </div>
                                </div>
                              </div>
                              {onRecruitCorpsTroop && (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={qty <= 0}
                                    onClick={() => onRecruitCorpsTroop(corps.id, uid, -1)}
                                    className="w-6 h-6 rounded bg-[#182032] border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-35"
                                    aria-label={`Remove 1 ${def.name}`}
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!canAdd1}
                                    onClick={() => onRecruitCorpsTroop(corps.id, uid, 1)}
                                    className="flex-1 h-6 rounded bg-emerald-600/90 hover:bg-emerald-500 text-white text-[10px] font-extrabold flex items-center justify-center gap-0.5 disabled:opacity-35"
                                  >
                                    <Plus className="w-3 h-3" />1
                                  </button>
                                  <button
                                    type="button"
                                    disabled={!canAdd1}
                                    onClick={() => onRecruitCorpsTroop(corps.id, uid, 5)}
                                    className="px-1.5 h-6 rounded bg-amber-500/85 hover:bg-amber-400 text-[#0B0E14] text-[10px] font-extrabold disabled:opacity-35"
                                  >
                                    +5
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {tab === 'directory' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="text-[11px] font-bold text-slate-300">
                  Only <strong className="text-amber-300">Cities &amp; Capitals</strong> can be garrisoned.
                  Towns, villages &amp; hamlets are shielded until their nearest city falls.
                </div>
                <div className="flex items-center gap-1 flex-wrap">
                  {(['all', 'water', 'earth', ...(airUnlocked ? ['air'] : [])] as Array<
                    'all' | 'water' | 'earth' | 'air'
                  >).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setHubActFilter(f)}
                      className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${
                        hubActFilter === f
                          ? 'bg-sky-400 border-[#0B0E14] text-[#0B0E14]'
                          : 'bg-[#171F30] border-slate-700 text-slate-300'
                      }`}
                    >
                      {f === 'all'
                        ? 'All'
                        : f === 'water'
                        ? 'Pelagos'
                        : f === 'earth'
                        ? 'Terravora'
                        : 'Aetheris'}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHubs.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#0D121D] border border-slate-800 text-xs text-slate-400 text-center">
                  No conquered settlements in this region yet.
                </div>
              ) : (
                <div className="space-y-1.5">
                  {filteredHubs.map((hub) => {
                    const rank = getSettlementRank(hub.id, hub.tier);
                    const meta = SETTLEMENT_RANK_META[rank];
                    const canDefend = isDefendableSettlementRank(rank);
                    const contDef = CONTINENTS.find((c) => c.id === hub.continentId);
                    const protector = !canDefend
                      ? getProtectingCityForSettlement(hub.id, contDef?.settlements ?? [])
                      : null;
                    const protectorCaptured = protector
                      ? state.townThreats?.[protector.id]?.status === 'captured'
                      : false;
                    const threat = state.townThreats?.[hub.id];
                    const isCaptured = threat?.status === 'captured';
                    const isUnderRaid = threat?.status === 'raid';
                    const defender = getCorpsGarrisonedAt(corpsList, hub.id);

                    return (
                      <div
                        key={hub.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 flex-wrap ${
                          isCaptured
                            ? 'bg-[#261217] border-rose-500/70'
                            : isUnderRaid
                            ? 'bg-[#291B12] border-amber-400/75'
                            : defender
                            ? 'bg-[#14201C] border-emerald-500/45'
                            : 'bg-[#101622] border-slate-800'
                        }`}
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <SettlementRankLogo rank={rank} size={18} withFrame />
                            <span className="text-xs font-extrabold text-white truncate">
                              {hub.name}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold uppercase ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            {isCaptured && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-extrabold">
                                CAPTURED
                              </span>
                            )}
                            {isUnderRaid && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500 text-[#0B0E14] text-[9px] font-extrabold">
                                RAID!
                              </span>
                            )}
                            {!isCaptured && canDefend && defender && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-400/60 text-emerald-200 text-[9px] font-extrabold inline-flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                {defender.name}
                              </span>
                            )}
                            {!isCaptured && canDefend && !defender && (
                              <span className="text-[9px] font-bold text-slate-400">
                                Undefended
                              </span>
                            )}
                            {!isCaptured && !canDefend && protector && (
                              <span
                                className={`px-1.5 py-0.5 rounded border text-[9px] font-extrabold ${
                                  protectorCaptured
                                    ? 'bg-rose-950/90 border-rose-400/70 text-rose-200'
                                    : 'bg-slate-900/90 border-slate-600/80 text-slate-300'
                                }`}
                              >
                                {protectorCaptured
                                  ? `Exposed · ${protector.name} Fallen`
                                  : `Protected by ${protector.name}`}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-300 flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-0.5 text-amber-300">
                              <ResourceSprite kind="gold" size={10} />+{meta.goldPerMin}/m
                            </span>
                            <span>+{meta.expPerMin} EXP/m</span>
                            <span className="inline-flex items-center gap-0.5 text-amber-200">
                              <ResourceSprite kind="wood" size={10} />+{Math.round(meta.woodPerMin * 60)}/h
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-slate-200">
                              <ResourceSprite kind="stone" size={10} />+{Math.round(meta.stonePerMin * 60)}/h
                            </span>
                            {meta.orePerMin > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-sky-300">
                                <ResourceSprite kind="ore" size={10} />+{Math.round(meta.orePerMin * 60)}/h
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                          {isCaptured || isUnderRaid ? (
                            <button
                              type="button"
                              onClick={() => onDefendOrRecaptureTown(hub.id)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-extrabold"
                            >
                              {isCaptured ? 'Recapture' : 'Defend Now'}
                            </button>
                          ) : canDefend ? (
                            onDeployCorps && (
                              <select
                                value={defender?.id ?? ''}
                                onChange={(e) => {
                                  const nextId = e.target.value as ArmyCorpsId | '';
                                  if (!nextId && defender) {
                                    onDeployCorps(defender.id, 'idle', defender.continentId, null);
                                  } else if (nextId) {
                                    onDeployCorps(
                                      nextId,
                                      'garrison',
                                      hub.continentId === 'air'
                                        ? 'air'
                                        : hub.continentId === 'earth'
                                        ? 'earth'
                                        : 'water',
                                      hub.id
                                    );
                                  }
                                }}
                                className="px-2 py-1 rounded-lg bg-[#0B0E14] border border-slate-700 text-[10px] font-bold text-slate-200"
                              >
                                <option value="">No Corps</option>
                                {corpsList.map((c) => (
                                  <option key={c.id} value={c.id}>
                                    {c.shortLabel} ({getCorpsTroopCount(c)} tr)
                                  </option>
                                ))}
                              </select>
                            )
                          ) : (
                            <span className="px-2 py-1 rounded-lg bg-[#0B0E14] border border-slate-800 text-[9px] font-bold text-slate-400">
                              City-Shielded
                            </span>
                          )}
                          {onInspectTown && (
                            <button
                              type="button"
                              onClick={() => onInspectTown(hub.id)}
                              className="p-1.5 rounded-lg bg-[#1A2233] border border-slate-700 text-slate-300 hover:text-white"
                              title="View on World Map"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {deployMapTarget && onDeployCorps && (() => {
        const targetCorps = corpsList.find((c) => c.id === deployMapTarget.corpsId);
        if (!targetCorps) return null;
        return (
          <CorpsDeployMapModal
            state={state}
            corps={targetCorps}
            corpsList={corpsList}
            initialRole={deployMapTarget.initialRole}
            onConfirm={(role, continentId, targetSettlementId, placement) => {
              onDeployCorps(targetCorps.id, role, continentId, targetSettlementId, placement);
            }}
            onClose={() => setDeployMapTarget(null)}
          />
        );
      })()}
    </div>
  );
};
